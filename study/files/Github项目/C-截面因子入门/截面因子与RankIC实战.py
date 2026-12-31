"""项目 C：完全离线的 20 股截面因子与 Rank IC 实战模板。
只读复用 Github项目/A-组合优化/PyPortfolioOpt/tests/resources/stock_prices.csv。
包含：MAD去极值 -> Z-score -> 严格未来收益对齐 -> Rank IC / ICIR -> 四分位分层 -> 换手扣费 -> 前视/错配负控制反例！
"""
from pathlib import Path
import argparse
import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
PRICES_CSV = HERE.parent / 'A-组合优化/PyPortfolioOpt/tests/resources/stock_prices.csv'


def load_panel():
    p = pd.read_csv(PRICES_CSV, index_col='date', parse_dates=True)
    common = p.dropna(how='any')
    assert common.index.is_unique and common.index.is_monotonic_increasing
    assert (common > 0).all().all()
    return common


def mad_winsorize_zscore(df, n_sigma=3.0):
    """逐行（每一交易日横截面）执行 MAD 去极值 + Z-score 标准化。"""
    def _row(s):
        med = s.median()
        mad = (s - med).abs().median()
        if pd.notna(mad) and mad > 0:
            bound = n_sigma * 1.4826 * mad
            s = s.clip(lower=med - bound, upper=med + bound)
        sd = s.std(ddof=0)
        if pd.isna(sd) or sd == 0:
            return pd.Series(0.0, index=s.index)
        return (s - s.mean()) / sd
    return df.apply(_row, axis=1)


def cross_sectional_rank_ic(factor_df, fwd_ret_df):
    """按日期与股票代码严格对齐计算每日 Spearman Rank IC。"""
    f_aligned, r_aligned = factor_df.align(fwd_ret_df, join='inner')
    ics = []
    dates = []
    for dt in f_aligned.index:
        row = pd.DataFrame({'f': f_aligned.loc[dt], 'r': r_aligned.loc[dt]}).dropna()
        if len(row) < 5 or row['f'].nunique() < 2 or row['r'].nunique() < 2:
            continue
        ics.append(float(row['f'].rank(method='average').corr(row['r'].rank(method='average'))))
        dates.append(dt)
    return pd.Series(ics, index=pd.DatetimeIndex(dates))


def quantile_backtest(factor_df, next_daily_ret, rebal_every=20, n_groups=4, cost_rate=0.0015):
    """非重叠持有期的多空分层模拟（从 t 日收盘信号 -> t+1..t+rebal_every 收盘收益）。"""
    common_dates = factor_df.index.intersection(next_daily_ret.index)
    rebal_dates = common_dates[60::rebal_every]
    group_rets = {g: [] for g in range(n_groups)}
    ls_rets = []
    ls_net = []
    turnovers = []
    prev_long = set()
    prev_short = set()

    for k in range(len(rebal_dates) - 1):
        dt = rebal_dates[k]
        dt_next = rebal_dates[k + 1]
        # 信号来自 dt 收盘，持仓收益区间严格为 (dt, dt_next]
        f_row = factor_df.loc[dt].dropna()
        if len(f_row) < n_groups * 2:
            continue
        order = f_row.sort_values(kind='mergesort').index.tolist()
        chunks = np.array_split(order, n_groups)
        sub_daily = next_daily_ret.loc[(next_daily_ret.index > dt) & (next_daily_ret.index <= dt_next)]
        if sub_daily.empty:
            continue
        period_asset_ret = (1.0 + sub_daily).prod() - 1.0
        g_vals = []
        for g, syms in enumerate(chunks):
            r_g = float(period_asset_ret.reindex(syms).mean())
            group_rets[g].append(r_g)
            g_vals.append(r_g)
        long_set, short_set = set(chunks[-1]), set(chunks[0])
        if prev_long:
            to_l = 1.0 - len(long_set & prev_long) / len(long_set)
            to_s = 1.0 - len(short_set & prev_short) / len(short_set)
            to = 0.5 * (to_l + to_s)
        else:
            to = 0.5  # 首次多空建仓（0.5 多 + 0.5 空 = 1.0 名义额），配合下方 2 * to * cost_rate 刚好计 1 次单边费率
        prev_long, prev_short = long_set, short_set
        gross_ls = 0.5 * (g_vals[-1] - g_vals[0])  # 等权多空组合（各 0.5 名义）
        net_ls = gross_ls - 2.0 * to * cost_rate
        ls_rets.append(gross_ls)
        ls_net.append(net_ls)
        turnovers.append(to)

    return pd.DataFrame({
        **{f'Q{g+1}': group_rets[g] for g in range(n_groups)},
        '多空毛收益': ls_rets,
        '多空净收益': ls_net,
        '单边换手率': turnovers,
    })


def main(out=None, horizon=20, cost_rate=0.0015):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt

    if out is None:
        out = HERE.parent.parent / '个人实验' / 'C_截面因子结果'
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)

    prices = load_panel()
    daily_ret = prices.pct_change(fill_method=None)
    # 严格未来收益：t 日收盘决定 -> t+1 日收盘至 t+1+horizon 日收盘（留 1 天缓冲避开同日收盘成交假设！）
    fwd_ret = prices.shift(-(horizon + 1)) / prices.shift(-1) - 1.0

    # 1. 构建三类因子并做 MAD 去极值 + Z-score
    raw_factors = {
        'MOM_60': prices / prices.shift(60) - 1.0,
        'LOW_VOL_20': -daily_ret.rolling(20, min_periods=20).std(ddof=1),
        'REV_5': -(prices / prices.shift(5) - 1.0),
    }
    std_factors = {k: mad_winsorize_zscore(v) for k, v in raw_factors.items()}
    std_factors['COMP_EQ'] = (std_factors['MOM_60'] + std_factors['LOW_VOL_20'] + std_factors['REV_5']) / 3.0

    # 2. 逐因子计算 Rank IC / ICIR / 胜率
    rows = []
    ic_series_map = {}
    for name, fdf in std_factors.items():
        ics = cross_sectional_rank_ic(fdf, fwd_ret)
        ic_series_map[name] = ics
        ic_mean = float(ics.mean())
        ic_std = float(ics.std(ddof=1))
        icir = ic_mean / ic_std if ic_std > 0 else np.nan
        # 注意：相邻交易日的 horizon 日未来收益高度重叠，普通 t 统计量会严重虚高！
        naive_t = ic_mean / (ic_std / np.sqrt(len(ics))) if ic_std > 0 else np.nan
        rows.append({
            '因子': name,
            '有效截面日': len(ics),
            'IC均值': ic_mean,
            'IC标准差': ic_std,
            'ICIR(日度)': icir,
            'IC>0占比%': float((ics > 0).mean() * 100),
            '朴素t值(重叠虚高!)': naive_t,
        })

    # 3. 两个刻意制造的负控制反例（面试王牌！）
    rev5_leak_ic = cross_sectional_rank_ic(-(prices / prices.shift(5) - 1.0), (prices / prices.shift(5) - 1.0))
    rng = np.random.default_rng(42)
    shuffled_cols = rng.permutation(std_factors['COMP_EQ'].columns)
    misaligned = std_factors['COMP_EQ'].copy()
    misaligned.columns = shuffled_cols
    misalign_ic = cross_sectional_rank_ic(misaligned, fwd_ret)

    controls = pd.DataFrame([
        {'实验': '正常复合因子 COMP_EQ（严格未来收益）', 'IC均值': float(ic_series_map['COMP_EQ'].mean()), '说明': '合法检验基准'},
        {'实验': '负控制1：股票代码随机错配（未按 code 对齐）', 'IC均值': float(misalign_ic.mean()), '说明': '预期趋近 0'},
        {'实验': '负控制2：REV_5 偷看当期收益（严重前视偏差）', 'IC均值': float(rev5_leak_ic.mean()), '说明': '预期虚假暴跌至 -1.0'},
    ])

    summary = pd.DataFrame(rows)
    bt = quantile_backtest(std_factors['COMP_EQ'], daily_ret, rebal_every=horizon, n_groups=4, cost_rate=cost_rate)

    print(f'=== 项目 C：20 股截面因子与 Rank IC（持仓={horizon}d，单边成本={cost_rate*10000:.0f} bp） ===')
    print(f'样本：{prices.index[0].date()} 至 {prices.index[-1].date()}（{len(prices)} 行，20 股；注意小截面与幸存者偏差）')
    print('\n--- 1. 因子 Rank IC 汇总 ---')
    print(summary.round(4).to_string(index=False))
    print('\n--- 2. 负控制反例检验 ---')
    print(controls.round(4).to_string(index=False))
    print(f'\n--- 3. 复合因子 COMP_EQ 四分位分层均值（每期 {horizon} 天）---')
    print(bt[['Q1', 'Q2', 'Q3', 'Q4', '多空毛收益', '多空净收益', '单边换手率']].mean().round(5).to_string())

    summary.to_csv(out / '因子汇总.csv', index=False, encoding='utf-8-sig')
    controls.to_csv(out / '负控制反例.csv', index=False, encoding='utf-8-sig')
    bt.to_csv(out / '分层回测明细.csv', index=False, encoding='utf-8-sig')
    pd.DataFrame(ic_series_map).to_csv(out / '逐日RankIC.csv', encoding='utf-8-sig', index_label='日期')

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.2, 4.0), layout='constrained')
    q_cols = ['Q1', 'Q2', 'Q3', 'Q4']
    means = [bt[q].mean() * 100 for q in q_cols]
    ax1.bar(q_cols, means, color=['#8a99a8', '#5c7c99', '#2b9c89', '#0a6d5c'])
    ax1.axhline(0, color='grey', lw=0.8)
    ax1.set(title=f'COMP_EQ Avg Return per {horizon}d (%)', ylabel='Mean Period Return (%)')
    ax1.grid(axis='y', alpha=0.2)

    gross_nav = (1.0 + bt['多空毛收益']).cumprod()
    net_nav = (1.0 + bt['多空净收益']).cumprod()
    ax2.plot(range(len(gross_nav)), gross_nav, label='Long-Short Gross', color='#233966', lw=1.6)
    ax2.plot(range(len(net_nav)), net_nav, label=f'Long-Short Net ({cost_rate*10000:.0f}bp)', color='#0b8674', lw=1.6)
    ax2.axhline(1.0, color='grey', lw=0.8, ls='--')
    ax2.set(title='Quartile L/S Equity (Small 20-Stock Demo)', xlabel='Rebalance Period #', ylabel='NAV')
    ax2.legend(frameon=False)
    ax2.grid(alpha=0.2)
    fig.savefig(out / '截面因子分层与多空净值.png', dpi=165)
    plt.close(fig)
    print('已输出至:', out)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', type=Path, default=HERE.parent.parent / '个人实验' / 'C_截面因子结果')
    ap.add_argument('--horizon', type=int, default=20)
    ap.add_argument('--cost-rate', type=float, default=0.0015)
    args = ap.parse_args()
    main(args.out, args.horizon, args.cost_rate)
