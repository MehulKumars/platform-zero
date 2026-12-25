---
title: How a price comes about
goal: Read an order book, apply priority and work out what a trade costs.
min: 25
needs: py/dicts
---
A made-up share shows a "price" of 100. You buy 50 and pay 101.4 on average. Nothing went wrong.

There's no single price. An exchange keeps a list of offers to buy and offers to sell, called the **order book**.

| | price | quantity |
|---|---|---|
| sell | 102 | 40 |
| sell | 101 | 30 |
| buy | 99 | 20 |
| buy | 98 | 50 |

The highest buying price, 99, is the **bid**. The lowest selling price, 101, is the **ask**. The gap, 2, is the **spread**, and the halfway point, 100, is the **mid**. The quantity waiting is the **depth**. Prices move in fixed steps called **ticks**, and some markets only take quantities in fixed bundles called **lots**.

@quiz You see a mid of 100. Where can you buy right now?
- At 100 | Nobody is offering to sell at 100. The mid is only a reference.
+ At 101, for up to 30 | Right. That's the best ask.
- At 99 | That's what a buyer is offering. You could sell there.
@end

@sim book
Place some orders and watch which ones trade and which ones wait.
== why
A new order trades if it meets a price on the other side. Otherwise it rests in the book.
@end

## Kinds of orders

A **limit order** names your worst acceptable price. A **market order** takes whatever is there, at any price. A limit order priced to trade at once is **marketable**: it's a market order with a safety cap.

| instruction | what happens to the part that can't trade now |
|---|---|
| plain limit | rests in the book |
| immediate-or-cancel | is cancelled |
| fill-or-kill | nothing trades unless **all** of it can |
| iceberg | a large order that shows only a small slice at a time |

A **stop order** waits outside the book until the price reaches a trigger, then becomes a market or limit order.

@rule Price-time priority (FIFO)
1. An incoming buy takes the **cheapest** sell orders first. An incoming sell takes the **dearest** buy orders first.
2. At the same price, the order that arrived **earlier** fills first. FIFO means first in, first out.
3. Each trade happens at the price of the order that was **already resting**.
4. It stops when the incoming order is filled, or the next price is worse than its limit.
@end

@walk text A market buy of 50
== step
| row Sells at 101: Asha 30
| row Sells at 102: Ben 25 | Chen 15
| want = 50
The book from the table, now showing who is waiting. At 102, Ben arrived before Chen.
== step
| row Sells at 101:
| want = 20
| paid = 3030
Rule 1: 101 is cheapest. Asha's 30 fill at 101, her price. 30 × 101 = 3030.
== step
| row Sells at 102: Ben 5 | Chen 15
| want = 0
| paid = 5070
| ask: Who fills the last 20 at 102? :: Ben, because he came first | Chen, or both half each | Nobody, the price moved
Rule 2: Ben is first in line, and 20 of his 25 fill. 20 × 102 = 2040.
== step
| average = 101.4
5070 / 50 = 101.4. The best ask is now 102, so the mid has moved up.
@end

The difference between what you expected (101) and what you got (101.4) is **slippage**. The way your own order moves prices is **market impact**.

@code py What does it cost to buy now?
`asks` is a list of `(price, quantity)`, cheapest first. Return the average price for buying `want` units at once, or `None` if there aren't enough.
== starter
def buy_now(asks, want):
    return asks[0][0]
== solution
def buy_now(asks, want):
    left, cost = want, 0.0
    for price, qty in asks:
        take = min(left, qty)
        cost += take * price
        left -= take
        if left == 0:
            return cost / want
    return None
== tests
B = [(100.0, 10), (101.0, 10), (105.0, 100)]
check("fits in the first level", buy_now(B, 5), 100.0)
check("reaches deeper", buy_now(B, 20), 100.5)
check("much deeper", round(buy_now(B, 40), 2), 102.75)
check("not enough", buy_now(B, 500), None)
== hint
At each level, take the smaller of what you still want and what's there.
== why
Bigger orders reach worse prices. That's why a result found with a small size may not hold for a large one.
@end

@code py A limit order arrives
Write `match_buy(asks, qty, limit)`. `asks` is a list of `[name, price, quantity]` in priority order. Return `(fills, left)`: `fills` is a list of `(name, price, quantity)` and `left` is what remains to rest in the book.
== starter
def match_buy(asks, qty, limit):
    return [], qty
== solution
def match_buy(asks, qty, limit):
    fills = []
    for name, price, have in asks:
        if qty == 0 or price > limit:
            break
        take = min(qty, have)
        fills.append((name, price, take))
        qty -= take
    return fills, qty
== tests
A = [["Asha", 101, 30], ["Ben", 102, 25], ["Chen", 102, 15]]
check("trades at the resting price", match_buy(A, 10, 105), ([("Asha", 101, 10)], 0))
check("stops at the limit", match_buy(A, 50, 101), ([("Asha", 101, 30)], 20))
check("time order", match_buy(A, 60, 102), ([("Asha", 101, 30), ("Ben", 102, 25), ("Chen", 102, 5)], 0))
check("too low to trade", match_buy(A, 5, 100), ([], 5))
== wrong
def match_buy(asks, qty, limit):
    fills = []
    for name, price, have in asks:
        if qty == 0 or price > limit:
            break
        take = min(qty, have)
        fills.append((name, limit, take))
        qty -= take
    return fills, qty
== hint
Stop when nothing is left to buy, or when the next price is above the limit.
== why
Your limit is a cap, not the price you pay. The resting order named its price first.
@end

@why Why price first, then time
Price priority rewards whoever offers the best deal, which pulls the bid and ask closer. Time priority rewards whoever commits first at a price. Without it, there'd be little reason to show an offer early, since anyone could copy it later and share the trade. The cost is a race to be first, which is one reason speed matters so much to some traders.
@end

## Other rules exist

Rules differ by exchange and product. At CME, a large US derivatives exchange, many markets use FIFO, and some futures use **pro rata**: an incoming order is shared among the orders at a price in proportion to their size. Shares are rounded down, and later steps hand out what's left over.

@code py Share it by size
`orders` is a list of `(name, quantity)` at one price. An incoming order of `qty` is no larger than their total. Give each name `qty × own quantity // total`, rounded down. Then give the leftover units, one each, to orders in list (time) order. Return a dict. (This leftover rule is ours and simpler than a real exchange's.)
== starter
def pro_rata(orders, qty):
    return {}
== solution
def pro_rata(orders, qty):
    total = sum(q for _, q in orders)
    got = {name: qty * q // total for name, q in orders}
    left = qty - sum(got.values())
    for name, q in orders:
        if left and got[name] < q:
            got[name] += 1
            left -= 1
    return got
== tests
check("exact shares", pro_rata([("a", 60), ("b", 40)], 50), {"a": 30, "b": 20})
check("one left over", pro_rata([("a", 10), ("b", 10), ("c", 10)], 10), {"a": 4, "b": 3, "c": 3})
check("size beats time", pro_rata([("a", 10), ("b", 90)], 20), {"a": 2, "b": 18})
== hint
`//` divides and rounds down.
== hint
The leftover is `qty` minus the sum of the rounded shares.
== why
Under pro rata, showing a bigger order gets you a bigger share, which changes how people quote.
@end

@quiz You're resting in a CME FIFO market. Which change sends you to the back of the queue?
+ Raising the quantity | Right. Otherwise you could hold a place with a tiny order and enlarge it later.
+ Raising the price | Right. At a new price you're a newcomer.
- Lowering the quantity | You're asking for less than before, so you keep your place.
@end

@quiz Bid 99, ask 101. You buy one with a market order and at once sell it the same way. Result?
- 0, the price never changed | You paid the ask and received the bid.
+ A loss of 2, plus fees | Right: the whole spread. Someone who trades often pays it over and over.
- A gain of 2 | That's what the resting orders on both sides earned between them.
@end

@ask
? Aren't limit orders free, then?
No. You pay no spread, but you may never fill, and you tend to fill when the price is about to move against you. Fees can apply too.
? How does a day's first price come about?
Many exchanges run an **auction** at the open and close: orders collect for a while, and one price is chosen at which the most can trade.
? Can depth be trusted?
Only for this moment. Resting orders can be cancelled, and in a panic the book can thin out quickly.
@end

@card Bid, ask, spread? :: The highest buying price, the lowest selling price, and the gap between them.
@card What order do resting orders fill in under FIFO? :: Best price first, and at one price the earliest first.
@card At what price does a trade happen? :: At the price of the order that was already resting.
