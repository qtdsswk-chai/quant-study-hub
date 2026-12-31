"""项目 B 进阶扩展（统计审计副项目）：
针对原 pairs-trading-research 的 3 大核心统计/工程缺陷进行量化审计：
1. 静态训练斜率 β vs 严格滞后滚动 120 日 OLS 斜率 β（对比信号稳定度）
2. 将原版【绝对卢比损益】归一为【双腿开仓名义金额收益率 %】（让跨配对比较在数学上合法）
3. 0 / 5 / 10 / 20 / 30 bp 费率敏感性网格 + 显式【小样本统计功效不足警告】
结果写入 量化入门实战/个人实验/B_滚动斜率审计结果/，绝不修改原仓库或预置 结果/。
"""
from pathlib import Path
import argparse
import sys

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE / 'pairs-trading-research/src')]
import numpy as np
import pandas as pd
from pairs.data import load_pair, PAIR_REGISTRY
from pairs.signals import static_hedge_ratio, build_spread, zscore
from pairs.backtest import run_backtest, BacktestParams
import 复现配对 as base


def rolling_beta_oos(y, x, window=120):
    """严格只用截至 t-1 日收盘的 window 天数据估计 t 日使用的对冲比率 β，杜绝前视！"""
    betas = pd.Series(index=y.index, dtype=float)
    for i in range(window, len(y)):
        yw = y.iloc[i - window:i].to_numpy()
        xw = x.iloc[i - window:i].to_numpy()
        x_dm = xw - xw.mean()
        denom = float((x_dm ** 2).sum())
        if denom > 0:
            betas.iloc[i] = float((x_dm * (yw - yw.mean())).sum() / denom)
    return betas


def summarize_trades_capital_norm(y, x, beta_series_or_scalar, trades, rate):
    if trades.empty:
        return {'已平仓笔数': 0, '双腿净损益卢比': 0.0, '平均单笔名义收益率%': np.nan, '单笔收益中位数%': np.nan, '样本量警告': '0笔，无法推断'}
    rows = []
    for row in trades.itertuples():
        b = float(beta_series_or_scalar.loc[row.entry_date] if hasattr(beta_series_or_scalar, 'loc') else beta_series_or_scalar)
        cap_in = float(abs(y.loc[row.entry_date]) + abs(b) * abs(x.loc[row.entry_date]))
        cap_out = float(abs(y.loc[row.exit_date]) + abs(b) * abs(x.loc[row.exit_date]))
        fee = rate * (cap_in + cap_out)
        net = float(row.gross_pnl) - fee
        rows.append((net, net / cap_in))
    nets = np.array([r[0] for r in rows])
    rets = np.array([r[1] for r in rows]) * 100.0
    warn = '样本<30，不可宣称统计显著！' if len(rets) < 30 else '样本量初步达标'
    return {
        '已平仓笔数': int(len(rets)),
        '双腿净损益卢比': float(nets.sum()),
        '平均单笔名义收益率%': float(rets.mean()),
        '单笔收益中位数%': float(np.median(rets)),
        '样本量警告': warn,
    }


def main(out, cut='2025-04-01', roll_win=120):
    out.mkdir(parents=True, exist_ok=True)
    cost_rows = []
    beta_rows = []

    for pair in PAIR_REGISTRY:
        y, x, _ = load_pair(pair)
        pre = y.index < cut
        beta_static = static_hedge_ratio(y[pre], x[pre])
        rb = rolling_beta_oos(y, x, window=roll_win).loc[~pre].dropna()
        beta_rows.append({
            '配对': pair,
            '静态训练β': beta_static,
            '滚动β均值': float(rb.mean()),
            '滚动β最小': float(rb.min()),
            '滚动β最大': float(rb.max()),
            '滚动β标准差': float(rb.std(ddof=1)),
            '符号是否发生翻转': bool((rb.min() < 0) != (rb.max() < 0)),
        })

        for bp in (0, 5, 10, 20, 30):
            rate = bp / 10000.0
            info, _, closed = base.split_test(pair, cut=cut, rate=rate)
            cap_stats = summarize_trades_capital_norm(y, x, beta_static, closed, rate)
            cost_rows.append({
                '配对': pair,
                '每腿费率bp': bp,
                '已平仓笔数': cap_stats['已平仓笔数'],
                '价差口径净额卢比': info['价差净损益'],
                '双腿已平仓净额卢比': info['双腿净损益'],
                '双腿含浮盈亏卢比': info['双腿含浮盈亏'],
                '平均单笔名义收益率%': cap_stats['平均单笔名义收益率%'],
                '样本量警告': cap_stats['样本量警告'],
            })

    beta_df = pd.DataFrame(beta_rows)
    cost_df = pd.DataFrame(cost_rows)
    print('=== 1. 静态训练 β vs 严格滞后滚动 OLS β（稳定性审计） ===')
    print(beta_df.round(4).to_string(index=False))
    print('\n=== 2. 双腿费率敏感性网格（0–30 bp）与名义本金收益率 ===')
    print(cost_df.round(4).to_string(index=False))
    print('\n⚠️ 重要统计提醒：所有配对后段已平仓笔数均远小于 30，严禁据正均值宣称策略显著盈利！')

    beta_df.to_csv(out / '静态vs滚动斜率审计.csv', index=False, encoding='utf-8-sig')
    cost_df.to_csv(out / '费率敏感性与名义收益率.csv', index=False, encoding='utf-8-sig')
    print('已输出至:', out)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', type=Path, default=HERE.parent.parent / '个人实验' / 'B_滚动斜率审计结果')
    ap.add_argument('--cut', default='2025-04-01')
    ap.add_argument('--roll-win', type=int, default=120)
    args = ap.parse_args()
    main(args.out, args.cut, args.roll_win)
