"""固定两种窗口，分段从现金启动，并对日收益差做配对圆形分块重采样。"""
from pathlib import Path
import sys
import warnings
import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent / "5-6周" / "公开项目复现"
sys.path.insert(0, str(PROJECT))
from 复现 import Backtest, Cross, SMA, GOOG, COST, CASH, backtesting

PERIODS = {"前段": ("2004-09-20", "2008-12-31"),
           "中段": ("2009-01-01", "2010-12-31"),
           "后段": ("2011-01-01", "2013-03-01")}
SEED = 2026


class WindowCross(Cross):
    """只替换指标窗口。交易规则仍来自第 5～6 周的 Cross.next。"""
    short = 10

    def init(self):
        self.fast = self.I(SMA, self.data.Close, self.short)
        self.slow = self.I(SMA, self.data.Close, 20)


def segment(label, short=10):
    """首个可成交日之前保留 21 行供严格穿越判断，评估从首个开盘开始。"""
    if short not in (10, 15) or label not in PERIODS:
        raise ValueError("本实验只允许预先约定的区间与窗口")
    if CASH != 10000 or COST != .002 or backtesting.__version__ != "0.6.5":
        raise ValueError("第 5～6 周的基线配置已改变，请核对源码")
    a, b = PERIODS[label]
    dates = GOOG.loc[a:b].index
    i = GOOG.index.get_loc(dates[0])
    if i < 21:
        raise ValueError("预热数据不足")
    data = GOOG.iloc[i-21:i+len(dates)].copy()
    bt = Backtest(data, WindowCross, cash=CASH, commission=COST,
                  exclusive_orders=True, trade_on_close=False, finalize_trades=False)
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", message="Some trades remain open.*")
        stats = bt.run(short=short)
    raw = stats["_equity_curve"]["Equity"]
    assert raw.iloc[:21].eq(CASH).all() and raw.iloc[21:].index.equals(dates)
    assert (stats["_trades"]["EntryTime"] >= dates[0]).all()
    # 前一收盘仅作起始锚点，保留第一个开盘到收盘的变化。
    equity = raw.iloc[20:].copy()
    entry = data.Open.iloc[21]
    qty = int(CASH // (entry * (1 + COST)))
    left = CASH - qty * entry * (1 + COST)
    bench = left + qty * data.Close.reindex(dates)
    assert left >= -1e-8 and qty > 0
    curves = pd.DataFrame({"策略": equity, "持有": bench})
    curves.iloc[0, 1] = CASH
    assert curves.notna().all().all() and curves.gt(0).all().all()
    ret = curves.iloc[-1] / CASH - 1
    dd = (curves / curves.cummax() - 1).min()
    row = dict(阶段=label, 短窗=short, 首日=str(dates[0].date()), 末日=str(dates[-1].date()),
               天数=len(dates), 策略百分比=100*ret["策略"], 持有百分比=100*ret["持有"],
               差值百分点=100*(ret["策略"]-ret["持有"]), 策略回撤百分比=100*dd["策略"],
               持有回撤百分比=100*dd["持有"], 平仓=len(stats["_trades"]),
               未平仓=len(stats["_strategy"].trades))
    return row, curves


def bootstrap(diff, block=10, repeats=2000, seed=SEED):
    """固定长度的圆形分块。输出是日均策略减持有的基点数分布。"""
    x = np.asarray(diff, dtype=float)
    n = x.size
    if x.ndim != 1 or not np.isfinite(x).all() or not 1 <= block <= n or repeats < 2:
        raise ValueError("检查日收益差序列、块长和重复次数")
    rng = np.random.default_rng(seed)
    means = np.empty(repeats)
    for j in range(repeats):
        starts = rng.integers(0, n, size=(n + block - 1) // block)
        idx = (starts[:, None] + np.arange(block)) % n
        means[j] = x[idx.ravel()[:n]].mean() * 10_000
    return means


def study():
    rows, paths = [], {}
    for label in PERIODS:
        for short in (10, 15):
            row, curve = segment(label, short)
            rows.append(row)
            paths[label, short] = curve
        assert paths[label, 10]["持有"].equals(paths[label, 15]["持有"])
    summary = pd.DataFrame(rows)
    post = paths["后段", 10].pct_change(fill_method=None).iloc[1:]
    diff = post["策略"] - post["持有"]
    bands = []
    for k in (1, 5, 10, 20):
        means = bootstrap(diff, k)
        low, high = np.quantile(means, [.025, .975])
        bands.append(dict(块长=k, 观测数=len(diff), 重复数=len(means), 随机种子=SEED,
                          日均差bp=diff.mean()*10000, 下界bp=low, 上界bp=high))
    return summary, paths, pd.DataFrame(bands)


def main():
    import matplotlib.pyplot as plt
    out = HERE / "研究结果"
    out.mkdir(exist_ok=True)
    summary, paths, bands = study()
    baseline = pd.read_csv(PROJECT/"结果"/"每日资产.csv", index_col=0, parse_dates=True)
    first = paths["前段", 10]
    assert np.allclose(first, baseline.loc[first.index, ["原参数", "同成本持有"]], rtol=0, atol=.005)
    assert np.allclose(bootstrap([.001] * 12, 5, 20), 10)
    summary.to_csv(out/"分段对照.csv", index=False, encoding="utf-8-sig")
    bands.to_csv(out/"分块区间.csv", index=False, encoding="utf-8-sig")
    pd.concat(paths, names=["阶段", "短窗", "日期"]).to_csv(out/"分段资产.csv", encoding="utf-8-sig")
    fig, axes = plt.subplots(1, 3, figsize=(12, 3.7), layout="constrained")
    for (key, ax), title in zip(zip(PERIODS, axes), ["2004-2008", "2009-2010", "2011-2013"]):
        for k, c in [(10, "#007568"), (15, "#516aa1")]:
            ax.plot(paths[key, k]["策略"]/CASH, color=c, label=f"{k}/20")
        ax.plot(paths[key, 10]["持有"]/CASH, color="#b75d1a", label="Hold", lw=1)
        ax.tick_params(axis="x", labelrotation=25, labelsize=7)
        ax.set_title(title)
        ax.grid(alpha=.18)
    axes[0].legend(fontsize=8)
    axes[0].set_ylabel("NAV, reset to 1 per period")
    fig.savefig(out/"分段净值.png", dpi=165)
    plt.close(fig)
    a, b = summary.iloc[-2], summary.iloc[-1]
    x = bands.loc[bands.块长 == 10].iloc[0]
    report = [
        "# GOOG 双均线的分段复核｜示例研究简报", "",
        "## 研究问题", "",
        "把短窗从 10 日改为 15 日，两个方案相对同成本持有的表现是否跨区间一致？",
        "这份样本已在前几周看过。以下为历史分段复核，不能当作独立样本外检验。", "",
        "## 研究设计", "",
        "使用 Backtesting.py 0.6.5 的 GOOG 教学日线。每段独立从 10,000 美元、零仓位启动，预热 21 行。"
        "严格穿越后次日开盘反向或建仓，双向、每边 20 bp 佣金、期末市值计价。"
        "基准在每段首个开盘扣入场佣金买入整股，现金留存，期末也不强平。", "",
        "![三个阶段起始净值均为 1，纵轴范围不同](分段净值.png)", "",
        "|期间|短窗|策略|持有|差值（百分点）|策略最大回撤|平仓 / 未平仓|",
        "|---|---:|---:|---:|---:|---:|---:|"]
    for z in summary.itertuples():
        report.append(f"|{z.首日} 至 {z.末日}|{z.短窗}|{z.策略百分比:.2f}%|{z.持有百分比:.2f}%|"
                      f"{z.差值百分点:+.2f}|{z.策略回撤百分比:.2f}%|{z.平仓} / {z.未平仓}|")
    report += ["", "## 后段观察与不确定性", "",
        f"后段两种窗口相对持有分别为 {a.差值百分点:+.2f}、{b.差值百分点:+.2f} 个百分点。"
        f"15 日相对 10 日变化 {b.策略百分比-a.策略百分比:+.2f} 个百分点。",
        f"后段 10/20 与持有逐日配对，日均收益差 {x.日均差bp:.2f} bp。"
        f"以 10 日为块长做 2,000 次圆形分块重采样，种子 {SEED}，均值的经验 2.5% 和 97.5% 分位数为 "
        f"{x.下界bp:.2f} 和 {x.上界bp:.2f} bp。此区间描述日均差重采样的波动，不是终值预测区间。", "",
        "## 局限与下一步", "",
        "单一历史个股、分段重置、未计融券可得性和借券费，且已查看全样本。"
        "重采样依赖时间结构近似稳定，块长与边界处理会影响结果。"
        "保留两个窗口和不利结果。下一步锁定规则、数据口径和评价指标，再收集未接触过的样本。", "",
        "输入来自同级 5-6周/公开项目复现 的本地源码和基线结果。运行上一级的“运行稳健性实验.command”可重建本目录。"]
    (out/"研究简报.md").write_text("\n".join(report)+"\n", encoding="utf-8")
    print(summary.round(3).to_string(index=False))
    print(bands.round(4).to_string(index=False))
    print("核对通过，输出在", out)


if __name__ == "__main__":
    main()
