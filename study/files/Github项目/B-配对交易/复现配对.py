"""原仓库结果、同一笔交易的费用审计，以及隔离估计期的历史对照。"""
from pathlib import Path
import argparse
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE/'pairs-trading-research/src'))
import numpy as np
import pandas as pd
from statsmodels.tsa.stattools import adfuller, coint
from pairs.data import load_pair, PAIR_REGISTRY
from pairs.pipeline import run_pipeline, PipelineParams
from pairs.signals import static_hedge_ratio, build_spread, zscore
from pairs.backtest import run_backtest, BacktestParams


def audit(y, x, beta, trades, rate):
    """同一批已平仓交易，比较按绝对价差和按双腿成交金额收取的费用。"""
    t = trades.copy()
    if t.empty:
        return pd.DataFrame(columns=['entry_date','exit_date','side','gross_pnl','cost','net_pnl',
                                     '开仓双腿金额','平仓双腿金额','双腿费用','双腿净损益'])
    for key, col in [('entry_date','开仓双腿金额'), ('exit_date','平仓双腿金额')]:
        dates = t[key]
        t[col] = (y.loc[dates] + abs(beta)*x.loc[dates]).to_numpy()
    t['双腿费用'] = rate*(t.开仓双腿金额 + t.平仓双腿金额)
    t['双腿净损益'] = t.gross_pnl - t.双腿费用
    assert np.allclose(t.cost, rate*(t.entry_spread.abs()+t.exit_spread.abs()))
    assert np.allclose(t.net_pnl, t.gross_pnl-t.cost)
    assert (t.双腿费用 >= t.cost-1e-8).all()
    return t


def split_test(pair, cut='2025-04-01', rate=.001):
    """只用分界前数据估计固定 β。保留历史窗口，但分界后从空仓开始等信号。"""
    y,x,_ = load_pair(pair)
    pre = y.index < cut
    if pre.sum() < 60 or (~pre).sum()<2:
        raise ValueError('训练期至少 60 行，后段至少 2 行。')
    beta = static_hedge_ratio(y[pre],x[pre])
    spread = build_spread(y,x,beta)
    z = zscore(spread,60)
    bt = run_backtest(spread[~pre], z[~pre], BacktestParams(cost_per_leg=rate))
    t = audit(y,x,beta,bt['trades'],rate)
    # 用成交前持仓和上一日信号重建交易后的持仓，单独识别未平仓。
    d = bt['daily'].copy()
    old = d.position
    sig = d.zscore.shift(1)
    after = old.copy()
    after[(old != 0) & (sig.abs() < .5)] = 0
    after[(old == 0) & (sig > 2)] = -1
    after[(old == 0) & (sig < -2)] = 1
    assert np.array_equal(after.iloc[:-1], old.iloc[1:])
    d['收盘成交后仓位'] = after
    d['双腿费用'] = (after-old).abs()*rate*(y.loc[d.index]+abs(beta)*x.loc[d.index])
    d['双腿累计盯市'] = (d.mtm_pnl-d.双腿费用).cumsum()
    if after.iloc[-1] == 0:
        assert np.isclose(d.双腿累计盯市.iloc[-1],t.双腿净损益.sum())
    info = dict(配对=pair,训练行数=int(pre.sum()),后段行数=len(d),训练末日=y[pre].index[-1].date(),
                后段首日=d.index[0].date(),斜率=beta,训练协整p=coint(y[pre],x[pre],trend='c',autolag='aic')[1],
                已平仓=len(t),价差净损益=t.net_pnl.sum(),双腿净损益=t.双腿净损益.sum(),
                期末仓位=after.iloc[-1],双腿含浮盈亏=d.双腿累计盯市.iloc[-1],每腿费率=rate)
    return info, d, t


def main(out,cut='2025-04-01',rate=.001):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    if not 0 <= rate < 1:
        raise ValueError('每腿费率应为 0 至 1 之间的小数。')
    out.mkdir(exist_ok=True,parents=True)
    rows, checks, tickets, tests, paths = [], [], [], [], []
    for pair in PAIR_REGISTRY:
        for end in ['2026-01-30', None]:
            r = run_pipeline(pair,PipelineParams(end=end))
            y,x,b,s = r['leg1'],r['leg2'],r['hedge'],r['summary']
            t = audit(y,x,b,r['trades'],.001)
            assert np.isclose(t.net_pnl.sum(),s['total_pnl'])
            finish = str(y.index[-1].date())
            rows.append(dict(配对=pair,截至=finish,样本数=len(y),斜率=b,价差ADF_p=adfuller(r['spread'])[1],
                       已平仓=len(t),原版胜率百分数=s['win_rate_pct'],原版夏普字段=s['sharpe'],
                       已平仓毛损益=t.gross_pnl.sum(),价差计费=t.cost.sum(),原版净损益=s['total_pnl'],
                       双腿费用=t.双腿费用.sum(),双腿净损益=t.双腿净损益.sum(),原版含浮盈亏=r['daily'].cum_pnl.iloc[-1]))
            tickets.append(t.assign(配对=pair,截至=finish))
        info,d,t = split_test(pair,cut,rate)
        checks.append(info)
        tests.append(t.assign(配对=pair))
        paths.append(d.reset_index().assign(配对=pair))
    a,h = pd.DataFrame(rows),pd.DataFrame(checks)
    for name,table in [('原版与费用对照',a),('原版逐笔核算',pd.concat(tickets)),('前估后验',h),
                       ('后段已平仓',pd.concat(tests)),('后段逐日',pd.concat(paths))]:
        table.to_csv(out/(name+'.csv'),encoding='utf-8-sig',index=False)
    print('B | 原版 · 同一批已平仓交易按两套费用计价，单位为卢比／一单位价差')
    print(a[['配对','截至','已平仓','原版夏普字段','原版净损益','双腿净损益']].round(4).to_string(index=False))
    print('扩展 | 前段单独估计，后段空仓启动。最后一列损益包含未平仓，不强制平仓。')
    print(h[['配对','训练行数','后段行数','斜率','训练协整p','已平仓','双腿净损益','期末仓位','双腿含浮盈亏']].round(5).to_string(index=False))
    fig,ax=plt.subplots(figsize=(8.3,3.6),layout='constrained')
    for p,co in zip(paths,['#0b8674','#233966','#c3722a']):
        ax.plot(p.date,p.双腿累计盯市,label=p.配对.iloc[0],color=co,lw=1.5)
    ax.axhline(0,color='grey',lw=.8)
    ax.set(ylabel='INR per unit spread',title='Fixed training hedge | mark-to-market after both-leg costs')
    ax.legend(frameon=False); ax.grid(alpha=.15); ax.spines[['top','right']].set_visible(False)
    fig.savefig(out/'后段盯市.png',dpi=170)
    plt.close(fig)


if __name__ == '__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,default=HERE/'结果')
    ap.add_argument('--cut',default='2025-04-01')
    ap.add_argument('--rate',type=float,default=.001,help='仅修改分段实验的每腿费率，10 bp 输入 0.001')
    args=ap.parse_args()
    main(args.out,args.cut,args.rate)
