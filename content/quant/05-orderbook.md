---
title: How a price comes about
goal: Read an order book, and work out what a trade really costs.
min: 12
needs: py/dicts
---
There isn't *one* price. There's a list of people who want to buy, and a list of people who want to sell: the **order book**. The highest buyer is the **bid**, the lowest seller the **ask**, and the gap is the **spread**.

@sim book
Place some orders. A **limit order** says "at this price or better" and waits in the book. A **market order** takes at once whatever is there.
== why
Orders match by **price first, then time**. At the same price, whoever came first is served first. That's why speed is worth money.
@end

@code py What does it cost to buy now?
`asks` is a list of `(price, quantity)`, cheapest first. Work out the average price for buying `want` units immediately, or `None` if there aren't enough.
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
check("fits into the first level", buy_now(B, 5), 100.0)
check("reaches deeper", buy_now(B, 20), 100.5)
check("expensive", round(buy_now(B, 40), 2), 102.75)
check("not enough", buy_now(B, 500), None)
== hint
Go through the levels. At each one, take the smaller of "what I still want" and "what's there".
== why
Your own order moves the price against you. That's **slippage**. Small strategies look wonderful until you try them with ten times the money.
@end

@quiz Bid 99, ask 101. You buy with a market order, and sell again at once. What's your result?
- 0, the price didn't change | You paid the ask and got the bid.
+ −2 per unit | Right: the full spread, plus fees. A strategy that trades often must earn that every single time.
- +2 | That's what the **other side** earned.

@end

@quiz Why would anyone place a limit order and wait, instead of taking?
+ They get a better price and earn the spread, but risk being filled only when the market is moving against them | Right. That second part is called **adverse selection**, and the next station is all about it.
- It's always better | Often you're not filled, and the price runs away.

@end

@ask
? What is the mid price?
Halfway between bid and ask. Handy as a reference, but usually nobody trades there.
? What is liquidity?
How much you can trade quickly without moving the price much. You notice it most when it's gone.
@end

@card Bid, ask, spread? :: Bid: the highest price a buyer offers. Ask: the lowest a seller accepts. The spread is the gap.
@card In what order do orders match? :: Best price first. At the same price, the earliest order first.
