"""从这里开始学。先读 signal，再读 match，最后用 simulate 串起每天的交易。"""
from math import floor, isfinite
import pandas as pd


def signal(fast, slow):
    """只读信号日收盘时已经知道的两个数。返回值代表下一日想持仓还是空仓。"""
    return fast > slow


def match(cash, shares, action, lots, opening, p):
    """以次日开盘价加减滑点撮合。返回现金、股数、成交或拒绝信息。"""
    if action == 'wait':
        return cash, shares, None
    buying = action in ('buy', 'enter')
    lot = p['lot']
    price = round(opening * (1 + (1 if buying else -1) * p['slip'] / 10000), 6)
    commission_rate = p['commission'] / 10000

    def fee(qty):
        commission = max(p['minimum'], qty * price * commission_rate) if commission_rate else 0
        tax = 0 if buying else qty * price * p['tax'] / 10000
        return round(commission + tax, 2)

    if action == 'enter':
        budget = min(cash / (1 + commission_rate), cash - (p['minimum'] if commission_rate else 0))
        qty = max(0, floor(budget / (price * lot))) * lot
        if qty and round(price * qty, 2) + fee(qty) > cash + 1e-8:
            qty -= lot
    elif action == 'exit':
        qty = shares
    else:
        qty = lots * lot

    amount = round(qty * price, 2)
    cost = fee(qty)
    reason = ''
    if buying and (not qty or amount + cost > cash + 1e-8):
        reason = '现金不足，含费用后无法买入'
    elif not buying and (not qty or qty > shares):
        reason = '可卖股数不足'
    elif not buying and cash + amount < cost:
        reason = '可用金额不足以支付费用'
    if reason:
        return cash, shares, dict(side='买入' if buying else '卖出', qty=0, price=None,
                                  fee=0, amount=0, status=reason)
    shares += qty if buying else -qty
    cash = round(cash + (-amount if buying else amount) - cost, 2)
    return cash, shares, dict(side='买入' if buying else '卖出', qty=qty, price=price,
                              fee=cost, amount=amount, status='成交')


def simulate(data, p, mode='backtest', decisions=None):
    """回测、逐日回放和手工跟踪共用同一套撮合。数据按时间从早到晚排列。"""
    decisions = decisions or []
    size = len(data)
    split = int(size * 0.7)
    start = split if p['period'] == 'test' else p['slow']
    stop = split if p['period'] == 'dev' else size
    if mode == 'forward':
        start, stop = size - len(decisions), size
    if start < p['slow'] or (stop <= start and mode != 'forward'):
        raise ValueError('当前区间不够计算长均线和下一次成交，请缩短窗口或增加数据。')
    if len(decisions) > stop - start:
        raise ValueError('已经到达最后一个交易日。')
    end = stop if mode == 'backtest' else start + len(decisions)
    # 先截断再算均线，回放中不向界面发送未来行情。
    dates = data['date'].tolist()[:end]
    closes = data['close'].tolist()[:end]
    opens = data['open'].tolist()[:end]
    fast = data['close'].iloc[:end].rolling(p['fast']).mean().tolist()
    slow = data['close'].iloc[:end].rolling(p['slow']).mean().tolist()
    cash = benchmark_cash = peak = p['capital']
    shares = benchmark_shares = 0
    daily, orders = [], []
    for i in range(start - 1, end):
        note = '起点，等待下一日开盘'
        if i >= start:
            if i == start:
                benchmark_cash, benchmark_shares, _ = match(
                    benchmark_cash, 0, 'enter', 0, opens[i], p)
            choice = decisions[i-start] if mode != 'backtest' else {'action': 'auto'}
            action = choice['action']
            if action == 'auto':
                # 今天开盘执行昨天的决策。这里绝不能用 fast[i] 或今天的收盘价。
                want = signal(fast[i-1], slow[i-1])
                action = ('enter' if not shares else 'wait') if want else ('exit' if shares else 'wait')
            cash, shares, order = match(cash, shares, action, choice.get('lots', 1), opens[i], p)
            note = '保持持仓' if shares else '空仓观察'
            if order:
                order.update(signalDate=dates[i-1], date=dates[i], opening=opens[i],
                             cash=cash, shares=shares)
                orders.append(order)
                note = order['side'] + ' ' + (str(order['qty']) + ' 股' if order['qty'] else order['status'])
        equity = round(cash + shares * closes[i], 2)
        benchmark = benchmark_cash + benchmark_shares * closes[i]
        peak = max(peak, equity)
        daily.append(dict(date=dates[i], close=closes[i], fast=round(fast[i], 6), slow=round(slow[i], 6),
                          cash=cash, shares=shares, equity=equity, ret=equity / p['capital'] - 1,
                          hold=benchmark / p['capital'] - 1, dd=equity / peak - 1, note=note))

    last = daily[-1]
    quotes = []
    for i in range(max(0, start - 1 - max(60, p['slow'])), end):
        quotes.append([dates[i], closes[i], round(fast[i], 6) if isfinite(fast[i]) else None,
                       round(slow[i], 6) if isfinite(slow[i]) else None])
    return dict(daily=daily, orders=orders, quotes=quotes,
                stats=dict(**last, drawdown=min(d['dd'] for d in daily),
                           fees=round(sum(o['fee'] for o in orders), 2),
                           trades=sum(o['qty'] > 0 for o in orders),
                           want=bool(signal(fast[-1], slow[-1])), benchmarkFilled=bool(benchmark_shares)),
                start=dates[start-1], count=end-start, total=stop-start, size=size)
