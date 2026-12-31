"""日序量化的本地网页入口。仅监听本机，不连接券商和外部行情。"""
import csv
import io
import math
from pathlib import Path
import re
import sys
import threading
import webbrowser
from datetime import date

import pandas as pd
import plotly
from flask import Flask, request, send_file, jsonify
from werkzeug.serving import make_server

from strategy import simulate

ROOT = Path(__file__).resolve().parent
PORT = 8765
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 3_000_000
SOURCES = {'vanke': '000002.SZ.csv', 'google': 'GOOG.csv'}


def prices(source, raw):
    if source in SOURCES:
        raw = (ROOT / 'data' / SOURCES[source]).read_text(encoding='utf-8-sig')
    elif source != 'csv' or not isinstance(raw, str) or not 1 <= len(raw) <= 1_000_000:
        raise ValueError('请选择内置数据，或导入不超过 1 MB 的单标的 CSV。')
    try:
        records = csv.reader(io.StringIO(raw.lstrip('\ufeff')), strict=True)
        header = next(records)
        rows = [row for row in records if row]
    except (csv.Error, StopIteration):
        raise ValueError('CSV 无法读取。请使用逗号分隔的 UTF-8 文件。') from None
    if not 5 <= len(rows) <= 10000 or len(header) > 100:
        raise ValueError('需要 5 到 10,000 行日线数据，最多 100 列。')
    if any(len(row) != len(header) for row in rows):
        raise ValueError('有数据行与表头的列数不同，请检查多余逗号或缺少的字段。')
    df = pd.DataFrame(rows, columns=header)
    aliases = {'trade_date':'date', '日期':'date', '交易日期':'date', '开盘':'open', '开盘价':'open',
               '收盘':'close', '收盘价':'close'}
    cols = [str(c).strip().lower() for c in df.columns]
    df.columns = [aliases.get(c, c) for c in cols]
    if (not df.columns.is_unique or any(re.fullmatch(r'.+\.\d+', c) for c in cols)
            or not {'date', 'open', 'close'}.issubset(df.columns)):
        raise ValueError('请检查表头。需要且只能各有一列 date、open、close，也可用日期、开盘、收盘。')
    for col in ('ts_code', 'code', 'symbol', '股票代码', '代码'):
        if col in df and df[col].nunique() > 1:
            raise ValueError('文件里有多个标的，请先选一只股票。')
    df = df[['date', 'open', 'close']].copy()
    s = df.date.str.strip()
    if not s.str.fullmatch(r'(?:\d{8}|\d{4}[-/]\d{1,2}[-/]\d{1,2})').all():
        raise ValueError('日期请写成 2024-01-02、2024/01/02 或 20240102。')
    df['date'] = pd.to_datetime(s.str.replace('/', '-', regex=False), format='mixed', errors='coerce').dt.strftime('%Y-%m-%d')
    if df.date.isna().any() or not df.date.is_unique:
        raise ValueError('有无效或重复的交易日期。请检查 CSV，禁止同一日出现两行。')
    for field in ('open', 'close'):
        df[field] = pd.to_numeric(df[field], errors='coerce').astype(float)
        if not df[field].between(0.01, 10000000).all():
            raise ValueError('开盘价和收盘价须为 0.01 至 1000 万的数字，不能缺失。')
    return df.sort_values('date').reset_index(drop=True)


def number(x, lo, hi, integer=False):
    if (type(x) not in (float, int) or not lo <= x <= hi or not math.isfinite(x)
            or (integer and int(x) != x)):
        raise ValueError('请检查数字范围和整数参数。')
    return int(x) if integer else x


def compute(body):
    if not isinstance(body, dict) or not isinstance(body.get('params'), dict):
        raise ValueError('缺少实验参数。')
    p = body['params'].copy()
    for k, low, high in [('fast', 1, 499), ('slow', 2, 500), ('capital', 100, 1000000000),
                         ('lot', 1, 10000), ('commission', 0, 500), ('slip', 0, 500),
                         ('tax', 0, 500), ('minimum', 0, 1000)]:
        p[k] = number(p.get(k), low, high, k in ('fast','slow','lot','capital'))
    if p['fast'] >= p['slow']:
        raise ValueError('短均线必须小于长均线，例如 5 日和 20 日。')
    if p.get('period') not in ('all', 'dev', 'test'):
        raise ValueError('请选择有效区间。')
    mode = body.get('mode')
    if mode not in ('backtest', 'replay', 'forward'):
        raise ValueError('未知实验模式。')
    source = body.get('source')
    if not isinstance(source, str):
        raise ValueError('请选择行情数据。')
    df = prices(source, body.get('raw'))
    decisions = body.get('decisions', [])
    if not isinstance(decisions, list) or len(decisions) > 10000 or (mode=='backtest' and decisions):
        raise ValueError('模拟记录不符合要求。')
    bars = []
    for d in decisions:
        if not isinstance(d, dict) or d.get('action') not in ('auto','buy','sell','wait','exit'):
            raise ValueError('未知的模拟指令。')
        number(d.get('lots', 1), 1, 1000000, True)
        if mode == 'forward':
            try:
                day = date.fromisoformat(d['date']).isoformat()
            except (TypeError, ValueError, KeyError):
                raise ValueError('请填写有效的交易日期。') from None
            if day <= (bars[-1]['date'] if bars else df.date.iloc[-1]):
                raise ValueError('新行情日期必须晚于上个交易日。')
            bars.append(dict(date=day, open=number(d.get('open'), 0.01, 10000000),
                             close=number(d.get('close'), 0.01, 10000000)))
    if bars:
        df = pd.concat([df, pd.DataFrame(bars)], ignore_index=True)
    return simulate(df, p, mode, decisions)


@app.before_request
def local_only():
    if request.host not in (f'127.0.0.1:{PORT}', f'localhost:{PORT}', 'localhost'):
        return '仅限本机访问', 403
    if request.method == 'POST' and (not request.is_json or
            (request.headers.get('Origin') and request.headers['Origin'] != request.host_url.rstrip('/'))):
        return jsonify(error='仅接受本页提交的 JSON'), 403


@app.after_request
def protect(response):
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Content-Security-Policy'] = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'"
    return response


@app.get('/')
def home():
    return send_file(ROOT / 'index.html')


@app.get('/plotly.js')
def charts():
    return send_file(Path(plotly.__file__).parent / 'package_data' / 'plotly.min.js', max_age=86400)


@app.post('/run')
def run():
    try:
        return jsonify(compute(request.get_json(silent=True)))
    except ValueError as e:
        return jsonify(error=str(e)), 400


if __name__ == '__main__':
    url = f'http://127.0.0.1:{PORT}/'
    server = make_server('127.0.0.1', PORT, app, threaded=True)
    print('日序量化已启动', url, '在此窗口按 Control + C 结束。', flush=True)
    if '--no-open' not in sys.argv:
        threading.Timer(0.5, webbrowser.open, [url]).start()
    server.serve_forever()
