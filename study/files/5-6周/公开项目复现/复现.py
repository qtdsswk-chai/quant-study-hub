"""在本目录运行即可。目标是复核 Backtesting.py 0.6.5 README 的双均线示例。
参考 https://github.com/kernc/backtesting.py/tree/0.6.5 ，原库及其许可证在“原版源码”。
"""
from pathlib import Path
import sys
import warnings
import math

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / '原版源码'))
import backtesting
from backtesting import Backtest, Strategy
from backtesting.lib import crossover
from backtesting.test import GOOG, SMA
import pandas as pd
import numpy as np
import bokeh
import plotly
from plotly import graph_objects as go
from plotly.subplots import make_subplots

# 第一步。先复核原版结果，做自己的实验时只改下面两个窗口并另存脚本。
FAST, SLOW = 10, 20
CASH = 10000
COST = 0.002
assert 1 <= FAST < SLOW < len(GOOG) - 2


class Cross(Strategy):
    long_only = False

    def init(self):
        # 只用收盘价计算向后看的简单移动平均。
        self.fast = self.I(SMA, self.data.Close, FAST)
        self.slow = self.I(SMA, self.data.Close, SLOW)

    def next(self):
        # 只有发生严格穿越才报单。默认在下一根日线的开盘撮合。
        if crossover(self.fast, self.slow):
            self.buy()
        elif crossover(self.slow, self.fast):
            if self.long_only:
                self.position.close()  # 对照方案，下穿后保持现金
            else:
                self.sell()           # 示例方案，下穿后开空仓


def main():
    if backtesting.__version__ != '0.6.5':
        raise RuntimeError('请使用目录内的 0.6.5 发行包。')
    prices = GOOG.copy()
    assert len(prices) == 2148 and prices.index.is_unique and prices.index.is_monotonic_increasing
    assert prices.notna().all().all() and (prices[['Open','High','Low','Close']] > 0).all().all()
    assert (prices.High >= prices[['Open', 'Close']].max(axis=1)).all()
    assert (prices.Low <= prices[['Open', 'Close']].min(axis=1)).all()
    assert (prices.Volume >= 0).all()
    out = ROOT / ('结果' if (FAST, SLOW) == (10, 20) else f'结果_{FAST}_{SLOW}')
    out.mkdir(exist_ok=True)
    prices.rename_axis('date').to_csv(out / 'GOOG_平台导入.csv', encoding='utf-8-sig')
    print('数据', prices.index[0].date(), '至', prices.index[-1].date(), len(prices), '行')
    print('Python', sys.version.split()[0], 'backtesting', backtesting.__version__,
          'pandas', pd.__version__, 'NumPy', np.__version__, 'Bokeh', bokeh.__version__,
          'Plotly', plotly.__version__)

    # 第二步。保持样本、初始资金和均线不变，逐个改变成本或持仓方向。
    runs = [('原参数', COST, 0, False), ('旧成本口径', 0, COST, False),
            ('零费用', 0, 0, False), ('只做多', COST, 0, True)]
    curves = pd.DataFrame(index=prices.index)
    summaries, closed, opened = [], [], []
    for name, commission, spread, long_only in runs:
        bt = Backtest(prices, Cross, cash=CASH, commission=commission, spread=spread,
                      exclusive_orders=True, trade_on_close=False, finalize_trades=False)
        with warnings.catch_warnings():
            # 保留原示例的期末计价方式，逐笔列出所有未结仓位。
            warnings.filterwarnings('ignore', message='Some trades remain open at the end of backtest.*',
                                    category=UserWarning)
            s = bt.run(long_only=long_only)
        curves[name] = s['_equity_curve']['Equity']
        trades = s['_trades'].copy()
        trades.insert(0, '方案', name)
        closed.append(trades)
        active = s['_strategy'].trades
        for t in active:
            opened.append({'方案':name, '入场日期':t.entry_time, '股数':t.size,
                           '入场价':t.entry_price, '末日收盘':prices.Close.iloc[-1]})
        summaries.append({'方案':name, '期末美元':s['Equity Final [$]'], '累计收益%':s['Return [%]'],
                          '最大回撤%':s['Max. Drawdown [%]'], '已平仓笔数':s['# Trades'],
                          '未平仓笔数':len(active), '已平仓胜率%':s['Win Rate [%]']})
        if name == '原参数':
            print('第一笔已平仓交易')
            print(trades[['EntryTime','ExitTime','Size','EntryPrice','ExitPrice','Commission','PnL']].head(1).to_string(index=False))
            first = trades.iloc[0]
            net = (first.ExitPrice - first.EntryPrice) * first.Size - first.Commission
            assert math.isclose(net, first.PnL, abs_tol=1e-6)
            assert math.isclose(first.EntryPrice, prices.Open.iloc[first.EntryBar])
            library_hold = s['Buy & Hold Return [%]']
        if long_only:
            assert (trades.Size > 0).all() and all(t.size > 0 for t in active)

    # 第三步。核对两个收盘价基准，并补一个同本金、整股、有佣金的可执行基准。
    full = (prices.Close.iloc[-1] / prices.Close.iloc[0] - 1) * 100
    warm = (prices.Close.iloc[-1] / prices.Close.iloc[SLOW - 1] - 1) * 100
    assert math.isclose(warm, library_hold)
    # 第 SLOW+1 行收盘首次能判断“穿越”，最早在下一行开盘成交。iloc 从 0 开始。
    i = SLOW + 1
    entry = prices.Open.iloc[i]
    qty = int(CASH // (entry * (1 + COST)))
    left = CASH - qty * entry * (1 + COST)
    hold = pd.Series(float(CASH), index=prices.index)
    hold.iloc[i:] = left + qty * prices.Close.iloc[i:]
    curves['同成本持有'] = hold
    result = pd.DataFrame(summaries).set_index('方案')
    if (FAST, SLOW) == (10, 20):
        assert round(result.loc['原参数','期末美元'], 2) == 56263.52
        assert round(result.loc['旧成本口径','累计收益%'], 2) == 589.35
        assert result.loc['原参数','已平仓笔数'] == 93 and round(full, 2) == 703.46
    print(result.round(2).to_string())
    print(f'首日收盘基准 {full:.2f}% / 预热后收盘基准 {warm:.2f}%')
    print('同成本持有', prices.index[i].date(), '开盘价', entry, '股数', qty,
          '期末', round(hold.iloc[-1],2), '收益', f'{(hold.iloc[-1]/CASH-1)*100:.2f}%')
    print('期末按收盘价估值，未强制平仓。已平仓胜率不含未平仓交易。')
    # 先算逐日收益再分年连乘，保留从上一年最后一个收盘到本年首日的涨跌。
    growth = curves.pct_change(fill_method=None).fillna(0) + 1
    annual = growth.groupby(curves.index.year).prod() - 1
    assert np.allclose((1 + annual).prod(), curves.iloc[-1] / CASH)
    (annual * 100).rename_axis('年份').to_csv(out / '分年收益百分比.csv',encoding='utf-8-sig')
    pd.DataFrame({'基准':['首日收盘','预热后收盘','同成本持有'],
                  '起点':[prices.index[0],prices.index[SLOW-1],prices.index[i]],
                  '起价':[prices.Close.iloc[0],prices.Close.iloc[SLOW-1],entry],
                  '累计收益%':[full,warm,(hold.iloc[-1]/CASH-1)*100]}).to_csv(
                      out / '基准核算.csv', index=False, encoding='utf-8-sig')
    result.to_csv(out / '对照结果.csv', encoding='utf-8-sig')
    pd.concat(closed,ignore_index=True).to_csv(out / '已平仓交易.csv', index=False,encoding='utf-8-sig')
    pd.DataFrame(opened,columns=['方案','入场日期','股数','入场价','末日收盘']).to_csv(
        out / '期末持仓.csv',index=False,encoding='utf-8-sig')
    curves.rename_axis('date').to_csv(out / '每日资产.csv',encoding='utf-8-sig')

    # 第四步。用本机 Plotly 内嵌绘图脚本，断网也能查看曲线与回撤。
    fig = make_subplots(rows=2,cols=1,shared_xaxes=True,row_heights=[0.69,0.31],vertical_spacing=.08)
    colors=['#007968','#cc7922','#7086a3','#7257a6','#183650']
    for name, color in zip(curves.columns,colors):
        equity = curves[name]
        for row, values in [(1, equity), (2, equity/equity.cummax()-1)]:
            fig.add_trace(go.Scatter(x=equity.index,y=values,name=name,legendgroup=name,showlegend=row==1,
                visible='legendonly' if name=='零费用' else True,
                line=dict(color=color,width=1.9)),row=row,col=1)
    fig.update_layout(template='plotly_white',title=f'GOOG ｜ {FAST} / {SLOW} 日双均线 · 期末不强平',
                      hovermode='x unified',legend=dict(orientation='h',y=1.06),margin=dict(t=125),
                      font=dict(family='Arial, PingFang SC, sans-serif',size=14))
    fig.update_yaxes(title='账户资产 / 美元',row=1,col=1)
    fig.update_yaxes(title='回撤',tickformat='.0%',row=2,col=1)
    fig.write_html(out / '交互曲线.html',include_plotlyjs=True,auto_open=False,
                   config={'displaylogo':False,'responsive':True})
    print('结果已写到', out)
    if '--open' in sys.argv:
        import subprocess
        subprocess.run(['/usr/bin/open', str(out)], check=True)


if __name__ == '__main__':
    main()
