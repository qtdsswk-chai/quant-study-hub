"""项目 A 进阶扩展（统计研二主推简历项目！）：
在只读 PyPortfolioOpt 基线上增加：
1. 滚动窗口再平衡（walk-forward，无未来信息） vs 单次切分静态持有
2. 样本协方差矩阵 vs Ledoit-Wolf 收缩协方差矩阵的【条件数】与【收缩强度 δ】诊断
3. 单边换手率、有效持股数（1/HHI）与 0 / 10 / 20 bp 显式交易成本拖累
结果写入 量化入门实战/个人实验/A_滚动再平衡结果/，绝不修改原仓库或预置 结果/。
"""
from pathlib import Path
import argparse
import sys

HERE = Path(__file__).resolve().parent
UPSTREAM = HERE / 'PyPortfolioOpt'
sys.path[:0] = [str(UPSTREAM), str(HERE.parent / '运行环境' / '.packages')]
import numpy as np
import pandas as pd
from pypfopt import EfficientFrontier, expected_returns, risk_models


def load_common_prices():
    p = pd.read_csv(UPSTREAM / 'tests/resources/stock_prices.csv', index_col='date', parse_dates=True)
    common = p.dropna(how='any')
    assert common.index.is_unique and common.index.is_monotonic_increasing
    assert (common > 0).all().all()
    return common


def fit_weights_and_diag(window_prices):
    """仅输入历史窗口价格，返回 4 组权重 + 协方差矩阵统计诊断。"""
    n_assets = window_prices.shape[1]
    sample_cov = risk_models.sample_cov(window_prices)
    cs = risk_models.CovarianceShrinkage(window_prices)
    lw_cov = cs.ledoit_wolf()
    delta = float(getattr(cs, 'delta', np.nan))
    mu = expected_returns.mean_historical_return(window_prices)

    # 条件数越小说明矩阵求逆越稳健，优化器越不容易放大估计噪声
    cond_sample = float(np.linalg.cond(sample_cov.to_numpy()))
    cond_lw = float(np.linalg.cond(lw_cov.to_numpy()))

    w = {
        '等权': pd.Series(1.0 / n_assets, index=window_prices.columns),
        '样本最小方差': pd.Series(EfficientFrontier(None, sample_cov).min_volatility()),
        'LW收缩最小方差': pd.Series(EfficientFrontier(None, lw_cov).min_volatility()),
        '最大夏普': pd.Series(EfficientFrontier(mu, sample_cov).max_sharpe()),
    }
    for name, s in w.items():
        w[name] = s.reindex(window_prices.columns, fill_value=0.0)
        assert np.isclose(w[name].sum(), 1.0, atol=1e-5), f'{name} 权重和异常'
    return w, {'收缩强度_delta': delta, '样本协方差条件数': cond_sample, 'LW协方差条件数': cond_lw}


def walk_forward(common, lookback=252, rebal_every=63, cost_rates=(0.0, 0.001, 0.002)):
    """滚动窗口回测：在调仓日收盘用过去 lookback 个交易日估计权重，次日收益起生效（严格无前视）。"""
    rets = common.pct_change(fill_method=None).dropna()
    rebal_indices = list(range(lookback, len(rets), rebal_every))
    if len(rebal_indices) < 2:
        raise ValueError('滚动调仓次数不足 2 次，请缩短 lookback 或 rebal_every。')

    strategies = ['等权', '样本最小方差', 'LW收缩最小方差', '最大夏普']
    diags = []
    # 记录每日无成本组合收益、调仓换手率、集中度
    daily_gross = {s: [] for s in strategies}
    daily_dates = []
    turnovers = {s: [] for s in strategies}
    eff_ns = {s: [] for s in strategies}
    prev_w = {s: None for s in strategies}

    for k, idx in enumerate(rebal_indices):
        end_idx = rebal_indices[k + 1] if k + 1 < len(rebal_indices) else len(rets)
        # 严格截止到 idx-1 日收盘（使用 common.iloc[idx-lookback : idx+1]，因为 rets 比 common 少 1 行）
        win_prices = common.iloc[idx - lookback: idx + 1]
        assert win_prices.index[-1] < rets.index[idx], '发现前视偏差：估计窗口包含了预测日！'
        weights, diag = fit_weights_and_diag(win_prices)
        diag['调仓日'] = str(rets.index[idx].date())
        diags.append(diag)

        period_rets = rets.iloc[idx:end_idx]
        for s in strategies:
            target = weights[s]
            if prev_w[s] is None:
                to = 0.5  # 首次单边建仓成交 100% 名义金额，配合下方 2 * to * rate 刚好计 1 次单边费率
            else:
                to = float(0.5 * (target - prev_w[s]).abs().sum())
            turnovers[s].append(to)
            eff_ns[s].append(float(1.0 / target.pow(2).sum()))

            cur_w = target.copy()
            for dt, r_row in period_rets.iterrows():
                port_r = float((cur_w * r_row).sum())
                daily_gross[s].append(port_r)
                # 权重随当日涨跌自然漂移
                vals = cur_w * (1.0 + r_row)
                cur_w = vals / vals.sum()
            prev_w[s] = cur_w
        daily_dates.extend(period_rets.index)

    gross_df = pd.DataFrame(daily_gross, index=pd.DatetimeIndex(daily_dates))
    diag_df = pd.DataFrame(diags)

    # 在不同单边成本费率下扣减调仓日费用
    rebal_dates = [rets.index[i] for i in rebal_indices]
    summary_rows = []
    nav_curves = {}
    for rate in cost_rates:
        bp = int(round(rate * 10000))
        net_nav = pd.DataFrame(index=gross_df.index, columns=strategies, dtype=float)
        for s in strategies:
            net_r = gross_df[s].copy()
            for dt, to in zip(rebal_dates, turnovers[s]):
                # 双边总成交 = 2 * 单边换手率；每次换手按单边费率 rate 计入成本：2 * to * rate
                net_r.loc[dt] -= 2.0 * to * rate
            nav = (1.0 + net_r).cumprod()
            net_nav[s] = nav
            years = len(nav) / 252.0
            ann_ret = float(nav.iloc[-1] ** (1.0 / years) - 1.0)
            ann_vol = float(net_r.std(ddof=1) * np.sqrt(252.0))
            sharpe = float(net_r.mean() / net_r.std(ddof=1) * np.sqrt(252.0))
            mdd = float((nav / nav.cummax() - 1.0).min())
            summary_rows.append({
                '单边成本bp': bp,
                '策略': s,
                '年化净收益%': ann_ret * 100,
                '年化波动%': ann_vol * 100,
                '夏普(rf=0)': sharpe,
                '最大回撤%': mdd * 100,
                '年均单边换手(倍)': float(np.mean(turnovers[s][1:]) * (252.0 / rebal_every)),
                '平均有效持股数': float(np.mean(eff_ns[s])),
            })
        nav_curves[bp] = net_nav
    return pd.DataFrame(summary_rows), diag_df, nav_curves


def main(out, lookback=252, rebal_every=63):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt

    out.mkdir(parents=True, exist_ok=True)
    common = load_common_prices()
    summary, diag, nav_curves = walk_forward(common, lookback=lookback, rebal_every=rebal_every)

    print(f'=== 项目 A 进阶：滚动再平衡（lookback={lookback}d, 每 {rebal_every}d 调仓） ===')
    print(f'共同日期样本：{common.index[0].date()} 至 {common.index[-1].date()}（{len(common)} 行，{common.shape[1]} 资产）')
    print(f'调仓次数：{len(diag)} 次 | LW 平均收缩强度 δ = {diag["收缩强度_delta"].mean():.3f}')
    print(f'协方差条件数均值：样本={diag["样本协方差条件数"].mean():.1f} vs LW收缩={diag["LW协方差条件数"].mean():.1f}')
    print(summary.round(3).to_string(index=False))

    summary.to_csv(out / '滚动再平衡汇总.csv', index=False, encoding='utf-8-sig')
    diag.to_csv(out / '协方差收缩诊断.csv', index=False, encoding='utf-8-sig')
    nav_curves[10].to_csv(out / '滚动净值_10bp.csv', encoding='utf-8-sig', index_label='日期')

    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8.8, 6.2), layout='constrained')
    colors = {'等权': '#6d7785', '样本最小方差': '#233966', 'LW收缩最小方差': '#0b8674', '最大夏普': '#c3722a'}
    for col in nav_curves[10].columns:
        ax1.plot(nav_curves[10].index, nav_curves[10][col], label=col, color=colors[col], lw=1.5)
    ax1.set(title=f'Walk-Forward Rebalance (LB={lookback}d, Step={rebal_every}d, 10bp one-way)', ylabel='NAV ($1 start)')
    ax1.legend(ncol=2, frameon=False)
    ax1.grid(alpha=0.18)

    ax2.plot(pd.to_datetime(diag['调仓日']), diag['样本协方差条件数'], marker='o', label='Sample Cov Cond#', color='#233966')
    ax2.plot(pd.to_datetime(diag['调仓日']), diag['LW协方差条件数'], marker='s', label='Ledoit-Wolf Cond#', color='#0b8674')
    ax2.set(title='Covariance Matrix Condition Number (Lower = Better Conditioned)', ylabel='Condition Number')
    ax2.legend(frameon=False)
    ax2.grid(alpha=0.18)
    fig.savefig(out / '滚动再平衡与条件数.png', dpi=165)
    plt.close(fig)

    report = [
        '# 项目 A 进阶实验简报：滚动再平衡、收缩诊断与成本拖累',
        '',
        f'- 样本：{common.index[0].date()} 至 {common.index[-1].date()}，共 {len(common)} 个共同交易日、{common.shape[1]} 只事后固定股票（仍含幸存者偏差，不可直接外推实盘）。',
        f'- 参数：估计窗口 {lookback} 日，每 {rebal_every} 日再平衡一次（严格截至前一日收盘，无未来泄漏）。',
        f'- 统计亮点：样本协方差平均条件数 **{diag["样本协方差条件数"].mean():.1f}**，Ledoit-Wolf 收缩后降至 **{diag["LW协方差条件数"].mean():.1f}**（平均收缩强度 δ = **{diag["收缩强度_delta"].mean():.3f}**）。',
        '',
        '## 各成本档位表现（已包含漂移权重与双边调仓费用）',
        '',
        '```',
        summary.round(3).to_string(index=False),
        '```',
        '',
        '![滚动再平衡与条件数](滚动再平衡与条件数.png)',
    ]
    (out / '实验简报.md').write_text('\n'.join(report) + '\n', encoding='utf-8')
    print('已输出至:', out)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', type=Path, default=HERE.parent.parent / '个人实验' / 'A_滚动再平衡结果')
    ap.add_argument('--lookback', type=int, default=252)
    ap.add_argument('--step', type=int, default=63)
    args = ap.parse_args()
    main(args.out, args.lookback, args.step)
