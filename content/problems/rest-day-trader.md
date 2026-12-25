---
title: The trader who rests after selling
pattern: Interval and state DP
level: 2
core: yes
lesson: dsa/dp-states
sig: trade(prices:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(2ⁿ), O(n log n)
limits: up to 30,000 days; prices from 0 to 1,000
---
A market trader knows what a crate of saffron will cost on each of the coming days. `prices[i]` is the price on day `i`, for buying or selling.

She holds at most one crate at a time and may trade as often as she likes. After selling she must sit out the next day, with no buying. She starts with no crate.

Return the largest total profit. A crate still unsold at the end counts only as money spent. With no days, or no profitable trade, return `0`.
== cases
[2, 6, 7, 1, 5] => 8
[9, 7, 4] => 0
[] => 0
[1, 5] => 4
[4] => 0
[1, 5, 1, 5] => 4
[1, 3, 0, 9] => 9
[5, 5, 5] => 0
== notes
Buy at 2, sell at 6, rest on the 7, buy at 1, sell at 5.
Prices only fall, so she never buys.
There are no days.
== hint
At the end of any day, what situations can the trader be in that change what she's allowed to do tomorrow?
== hint
There are three: holding a crate, just sold today, or empty-handed and free to buy. For each, only the best money so far matters, not the trades that got her there.
== hint
Keep three numbers and update them all from yesterday's values: free comes from free or just sold, holding comes from holding or buying while free, just sold comes from holding plus today's price.
== solution
def trade(prices):
    free, held, sold = 0, float("-inf"), 0
    for p in prices:
        free, held, sold = (
            max(free, sold),
            max(held, free - p),
            held + p,
        )
    return max(free, sold)
== brute
def trade(prices):
    def go(day, holding):
        if day >= len(prices):
            return 0
        best = go(day + 1, holding)
        if holding:
            best = max(best, prices[day] + go(day + 2, False))
        else:
            best = max(best, go(day + 1, True) - prices[day])
        return best
    return go(0, False)
== wrong
def trade(prices):
    total, i = 0, 1
    while i < len(prices):
        if prices[i] > prices[i - 1]:
            total += prices[i] - prices[i - 1]
        i += 1
    return total
== gen
def gen(rng, n): return [[rng.randint(0, 9) for _ in range(n)]]
def big(rng): return [[rng.randint(0, 1000) for _ in range(30000)]]
== slow
def trade(prices):
    best = []
    for i, p in enumerate(prices):
        top = best[i - 1] if i else 0
        for j in range(i):
            before = best[j - 2] if j >= 2 else 0
            if before + p - prices[j] > top:
                top = before + p - prices[j]
        best.append(top)
    return best[-1] if best else 0
== approach
The usual first try is recursion: each day, either do nothing or trade, and follow both. That's up to 2ⁿ paths. A better try asks, for each selling day, which earlier day was the best buy, which is O(n²) because it looks back over all days again and again.

Notice what the future depends on. Two histories that leave her holding a crate on the same evening face exactly the same choices from then on. So the one with less money can be thrown away. The same holds for the other two situations. Three numbers therefore say everything about the past.

1. `free`: no crate, may buy tomorrow. She was already free, or sold yesterday and has now rested.
2. `held`: has a crate. She kept it, or bought today from `free` (never from `sold`, which is the rest rule).
3. `sold`: sold today. That needs a crate yesterday: `held + price`.
4. All three use yesterday's values, so update them together.
5. At the end, take the better of `free` and `sold`.

`held` starts at minus infinity because holding a crate before day one is impossible.

One pass with constant work per day gives O(n) time and O(1) space.
== pitfalls
**Adding up every rise.** That ignores the rest day: `[1, 5, 1, 5]` gives 8, but the answer is 4.

**Updating one state at a time.** If `free` is changed first and `held` then uses it, she buys on the day after selling.

**Starting `held` at 0.** That's a free crate, so `[4]` would return 4.

**Returning only `free`.** In `[1, 5]` the profit is in `sold` on the last day.
== follow
Instead of a rest day, every sale costs a fee. What changes?
The `sold` state isn't needed, because you can buy straight after selling. `free` becomes the larger of `free` and `held + price - fee`, and `held` stays the larger of `held` and `free - price`. Still O(n) time and O(1) space.
== draw
prices = [2, 6, 7, 1, 5]
free, held, sold = 0, float("-inf"), 0
show(2, array(prices), vars(free=free, held=held, sold=sold), note="Before any day she's free with 0. Holding a crate is impossible, shown as minus infinity.")
for i, p in enumerate(prices):
    f, h, s = max(free, sold), max(held, free - p), held + p
    extra = {"ask": ("What does `held` become when the price is 1?", [str(h), str(sold - p), str(free - p - 1)])} if i == 3 else {}
    show(3, array(prices, hi=i, dim=range(i)), vars(free=free, held=held, sold=sold), note=f"Day {i}, price {p}. All three new values come from the three old ones shown here.", **extra)
    why = "Buying uses `free`, so money from a sale made yesterday can't be spent yet." if i == 3 else "`free` is the better of staying free or having rested, `held` of keeping or buying, `sold` is `held` plus the price."
    free, held, sold = f, h, s
    show(4, array(prices, hi=i, dim=range(i)), vars(free=free, held=held, sold=sold), note=why)
show(9, array(prices, ok=range(len(prices))), vars(best=max(free, sold)), note=f"An unsold crate is never worth keeping, so the answer is the better of `free` and `sold`: {max(free, sold)}.")
