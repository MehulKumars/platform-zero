---
title: One trade
pattern: Sliding window
level: 1
core: yes
lesson: dsa/sliding-window
sig: best_trade(prices:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: up to 20,000 days
---
A spice trader has the price of one lot of saffron for each day, in order. You may buy one lot on one day and sell it on a **later** day, at most once. Return the largest profit you could have made. If no such trade makes money, or there are fewer than two days, return 0. Several pairs of days may give the same profit, and only the profit matters.
== cases
[8, 2, 6, 1, 4] => 4
[5, 4, 3] => 0
[1, 9] => 8
[]
[7] => 0
[3, 10, 1, 6] => 7
[2, 8, 1, 9] => 8
== notes
Buy at 2 and sell at 6.
The price only falls, so it's best not to trade.
Buy on the first day, sell on the second.
== hint
Suppose you've decided to sell today. Which earlier day would you want to have bought on?
== hint
The best purchase for a sale today is the cheapest price so far. That number doesn't need to be searched for again each day, it can be updated from yesterday's.
== hint
Go through the days once, keeping the lowest price seen and the best profit seen. Update both on every day.
== solution
def best_trade(prices):
    lowest = float("inf")
    best = 0
    for p in prices:
        lowest = min(lowest, p)
        best = max(best, p - lowest)
    return best
== brute
def best_trade(prices):
    return max([prices[j] - prices[i] for i in range(len(prices)) for j in range(i + 1, len(prices))] + [0])
== slow
def best_trade(prices):
    best = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            best = max(best, prices[j] - prices[i])
    return best
== wrong
def best_trade(prices):
    return max(prices) - min(prices) if prices else 0
== wrong
def best_trade(prices):
    if not prices:
        return 0
    at = prices.index(min(prices))
    return max(prices[at:]) - prices[at]
== gen
def gen(rng, n): return [[rng.randint(0, 12) for _ in range(n)]]
def big(rng): return [[rng.randint(0, 10**6) for _ in range(20000)]]
== approach
The first idea is to try every buying day with every later selling day. For each selling day that looks through all the earlier prices again, about n²/2 pairs.

Turn it round and fix the **selling** day. Among all earlier days you'd want only one: the cheapest. No other purchase can beat it for this sale. So the whole history before today shrinks to a single number.

That number is cheap to keep. The cheapest price up to today is the smaller of yesterday's cheapest and today's price.

1. Start with no lowest price and a best profit of 0.
2. For each day, update the lowest price.
3. Compute what selling today would earn, today's price minus the lowest, and keep the largest.

Updating the lowest first is safe: if today is the cheapest day, the profit comes out as 0, the same as not trading.

The best trade sells on some day, and on that day the loop measures it, so it can't be missed. One pass is O(n) time, and two numbers are O(1) space.
== pitfalls
Highest price minus lowest price is wrong when the high comes first: `[9, 1, 5]` earns 4, not 8.
Buying at the cheapest day of all is wrong too. In `[3, 10, 1, 6]` the cheapest day earns 5, but buying at 3 earns 7.
Starting `lowest` at 0 makes every price look like pure profit. Start it at the first price or at infinity.
== follow
You may now trade as many times as you like, holding at most one lot.
Add up every rise from one day to the next. A long climb from 2 to 9 earns the same as buying and selling on each step, and falls are skipped by not holding. It's still O(n) time and O(1) space.
== draw
prices = [8, 3, 6, 2, 4, 9, 5]; lowest = None; best = 0
show(3, array(prices), vars(best=best), note="No day has been seen. A profit of 0 is always possible, by not trading.")
for i, p in enumerate(prices):
    new = lowest is None or p < lowest
    old = lowest
    lowest = p if new else lowest
    gain = p - lowest; before = best; best = max(best, gain)
    at = prices.index(lowest)
    q = ("Today sets a new lowest price. What would selling today earn?", ["0", str(p - old)]) if i == 3 else ("What is the best profit after today?", [str(best), str(before)]) if i == 5 else None
    if q:
        show(4, array(prices, today=i, hi=i, dim=[j for j in range(i) if j != prices.index(old)]), vars(lowest=old, best=before), note=f"The price today is {p}.", ask=q)
    why = f"{p} is the cheapest so far, so for any later sale this is the day to have bought. Selling today would earn 0." if new else f"The cheapest earlier price is {lowest}, so selling today earns {p} - {lowest} = {gain}. " + (f"That beats {before}." if gain > before else f"That doesn't beat {best}.")
    show(6, array(prices, today=i, hi=i, ok=at, dim=[j for j in range(i) if j != at]), vars(lowest=lowest, best=best), note=why)
show(7, array(prices, ok=[3, 5]), vars(best=best), note=f"Every selling day was tried with its best buying day. The answer is {best}: buy at 2, sell at 9.")
