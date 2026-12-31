"""PyPortfolioOpt 的 README 示例与课程扩展。只读原仓库，结果写到旁边。"""
from pathlib import Path
import argparse
import sys

HERE = Path(__file__).resolve().parent
UPSTREAM = HERE / 'PyPortfolioOpt'
sys.path[:0] = [str(UPSTREAM), str(HERE.parent / '运行环境' / '.packages')]
import numpy as np
import pandas as pd
from pypfopt import EfficientFrontier, expected_returns, risk_models
from pypfopt.discrete_allocation import DiscreteAllocation, get_latest_prices


def prices():
    p = pd.read_csv(UPSTREAM/'tests/resources/stock_prices.csv', index_col='date', parse_dates=True)
    assert p.index.is_unique and p.index.is_monotonic_increasing and p.columns.is_unique
    assert (p.isna() | (p > 0)).all().all()
    return p


def original(p):
    """对应 README 中 max_sharpe 与 greedy_portfolio 两段。"""
    mu = expected_returns.mean_historical_return(p)
    cov = risk_models.sample_cov(p)
    ef = EfficientFrontier(mu, cov)
    raw = pd.Series(ef.max_sharpe())
    clean = ef.clean_weights()
    stats = ef.portfolio_performance()
    last = get_latest_prices(p)
    shares, left = DiscreteAllocation(clean, last, total_portfolio_value=10000).greedy_portfolio()
    table = pd.DataFrame({'原始权重': raw, '展示权重': pd.Series(clean), '最后价格': last,
                          '股数': pd.Series(shares).reindex(p.columns, fill_value=0)})
    table['金额'] = table.最后价格 * table.股数
    assert np.isclose(raw.sum(), 1) and np.isclose(table.金额.sum() + left, 10000)
    return table, stats, left


def fit(p):
    """输入只能是训练期价格。等权和三种优化组合均为只做多、全额配置。"""
    sample = risk_models.sample_cov(p)
    shrink = risk_models.CovarianceShrinkage(p).ledoit_wolf()
    mu = expected_returns.mean_historical_return(p)
    w = pd.DataFrame(index=p.columns)
    w['等权'] = 1 / p.shape[1]
    w['样本最小方差'] = pd.Series(EfficientFrontier(None, sample).min_volatility())
    w['收缩最小方差'] = pd.Series(EfficientFrontier(None, shrink).min_volatility())
    w['最大夏普'] = pd.Series(EfficientFrontier(mu, sample).max_sharpe())
    assert np.allclose(w.sum(), 1) and w.min().min() > -1e-6
    return w


def holdout(p, cut='2017-01-01'):
    # 仅取所有股票都有价格的日期。固定事后股票池，仍可能有幸存者偏差。
    common = p.dropna(how='any')
    train = common.loc[common.index < cut]
    test = common.loc[common.index >= cut]
    if min(len(train), len(test)) < 40:
        raise ValueError('分界两侧各需至少 40 个共同价格日，请调整分界。')
    w = fit(train)
    # 测试首日收盘才建仓，允许碎股。此后股数固定，权重随价格漂移。
    nav = test.div(test.iloc[0]) @ w
    daily = nav.pct_change(fill_method=None).iloc[1:]
    summary = pd.DataFrame({'累计收益': nav.iloc[-1] - 1, '年化波动': daily.std(ddof=1)*np.sqrt(252),
                            '最深回撤': (nav/nav.cummax()-1).min(), '初始最大权重': w.max(),
                            '初始有效持股数': 1/w.pow(2).sum()})
    assert train.index[-1] < test.index[0] and np.allclose(nav.iloc[0], 1)
    return train, w, nav, summary


def main(out, cut='2017-01-01'):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    p = prices()
    base, (ret, vol, sr), left = original(p)
    train, w, nav, stats = holdout(p, cut)
    out.mkdir(exist_ok=True, parents=True)
    print('A | PyPortfolioOpt 1.6.0 · README 基线')
    print(f'价格表 {p.shape}，缺失 {p.isna().sum().sum()} 个。模型年化收益 {ret:.1%}，波动 {vol:.1%}，夏普 {sr:.2f}。')
    print(f'最大权重 {base.原始权重.idxmax()} {base.原始权重.max():.4%}，整股分配后余款 {left:.2f} 美元。')
    print('扩展 | 共同日期，训练期估计，后段首日收盘买入后固定股数。未扣成本。')
    for obj, label in [(train,'训练'), (nav,'后段')]:
        print(label, obj.index[0].date(), '至', obj.index[-1].date(), len(obj), '行')
    print(stats.round(5).to_string())
    ana = pd.DataFrame({'首个有效日':p.apply(pd.Series.first_valid_index), '空值数':p.isna().sum()})
    meta = pd.DataFrame([dict(模型年化收益=ret,模型年化波动=vol,模型夏普=sr,剩余美元=left,
                     分界=cut,训练首日=train.index[0].date(),训练末日=train.index[-1].date(),
                     训练行数=len(train),后段首日=nav.index[0].date(),后段末日=nav.index[-1].date(),后段行数=len(nav))])
    for name, table in [('资产检查',ana),('原例配置',base),('参数与基线',meta),('训练权重',w),('后段净值',nav),('后段比较',stats)]:
        table.to_csv(out/(name+'.csv'),encoding='utf-8-sig',index_label='日期' if name=='后段净值' else '项目')
    fig,ax=plt.subplots(figsize=(8.3,3.6),layout='constrained')
    for col,en,color in zip(nav,['Equal weight','Min var','Min var (LW)','Max Sharpe'],['#717887','#233966','#0b8674','#c3722a']):
        ax.plot(nav.index,nav[col],label=en,color=color,lw=1.45)
    ax.set(ylabel='Value of $1',title='Frozen shares | evaluation period, before costs')
    ax.grid(alpha=.16); ax.legend(ncol=2,frameon=False); ax.spines[['top','right']].set_visible(False)
    fig.savefig(out/'后段净值.png',dpi=170)
    plt.close(fig)


if __name__ == '__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,default=HERE/'结果')
    ap.add_argument('--cut',default='2017-01-01',help='按 YYYY-MM-DD 切分训练和评价期')
    args=ap.parse_args()
    main(args.out,args.cut)
