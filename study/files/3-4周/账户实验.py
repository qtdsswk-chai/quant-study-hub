"""万科 A 的账户实验。先读 BASE、run，再跟进模拟平台/strategy.py。"""
from pathlib import Path
import sys
import pandas as pd
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "模拟平台"))
from app import prices, compute
from strategy import signal, match, simulate

BASE = dict(fast=5, slow=20, capital=100000, lot=100,
            commission=3, minimum=5, tax=10, slip=5, period="dev")


def run(slip=5, period="dev"):
    """费率单位是基点。执行前沿用平台的参数与输入校验。"""
    params = dict(BASE, slip=slip, period=period)
    result = compute(dict(source="vanke", params=params, mode="backtest"))
    daily = pd.DataFrame(result["daily"]).set_index("date")
    orders = pd.DataFrame(result["orders"])
    return daily, orders


def verify(daily, orders):
    """独立重建现金、持股与资产，不调用交易引擎重新记账。"""
    if not daily.index.is_unique or not daily.index.is_monotonic_increasing:
        raise ValueError("账户日期须唯一且升序")
    signed = orders.set_index("date").copy()
    assert signed.index.is_unique
    assert (orders.signalDate < orders.date).all()
    assert signed.index.isin(daily.index).all()
    direction = signed.side.map({"买入": 1, "卖出": -1})
    assert direction.notna().all()
    assert (signed.qty % BASE["lot"] == 0).all()
    assert np.allclose(signed.amount, (signed.qty * signed.price).round(2), rtol=0, atol=.011)
    delta_cash = -direction * signed.amount - signed.fee
    cash = BASE["capital"] + delta_cash.reindex(daily.index, fill_value=0).cumsum()
    qty = (direction * signed.qty).reindex(daily.index, fill_value=0).cumsum()
    assert np.allclose(daily.cash, cash, rtol=0, atol=.005)
    assert qty.equals(daily.shares) and (qty >= 0).all() and (cash >= -1e-8).all()
    assert np.allclose(daily.equity, cash + qty * daily.close, rtol=0, atol=.005)
    assert np.allclose(daily.dd, daily.equity / daily.equity.cummax() - 1)
    return float((daily.cash - cash).abs().max())


def main():
    out = HERE / "实验结果"
    out.mkdir(exist_ok=True)
    rows = []
    for period, slip in [("dev", 5), ("dev", 10), ("test", 5)]:
        daily, orders = run(slip, period)
        verify(daily, orders)
        name = ("开发" if period == "dev" else "留出") + f"_{slip}bp"
        daily.to_csv(out / f"{name}_账户.csv", encoding="utf-8-sig")
        orders.to_csv(out / f"{name}_订单.csv", index=False, encoding="utf-8-sig")
        last = daily.iloc[-1]
        rows.append(dict(实验=name, 起始估值日=daily.index[0], 末日=daily.index[-1],
                         交易日=len(daily)-1, 期末元=last.equity, 成交数=int((orders.qty>0).sum()),
                         费用元=round(orders.fee.sum(),2), 策略百分比=100*last.ret,
                         持有百分比=100*last.hold, 差值百分点=100*(last.ret-last.hold),
                         回撤百分比=100*daily.dd.min()))
    result = pd.DataFrame(rows)
    assert result.期末元.iloc[:2].tolist() == [71524.50, 71276.52]
    assert result.末日.iloc[0] == result.起始估值日.iloc[-1]
    result.to_csv(out / "滑点与分段.csv", index=False, encoding="utf-8-sig")
    print(result.round(3).to_string(index=False))
    print("逐日核对通过。文件保存在", out)


if __name__ == "__main__":
    main()
