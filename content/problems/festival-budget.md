---
title: A day at the festival
pattern: Knapsack
level: 2
core: yes
lesson: dsa/knapsack
sig: joy(cost:int[], fun:int[], budget:int)->int
time: O(n · B)
space: O(B)
decoys: O(2ⁿ), O(n log n), O(n · B²)
limits: up to 100 stalls; 1 ≤ cost ≤ 10,000; 0 ≤ fun ≤ 1,000; 0 ≤ budget ≤ 10,000; B is the budget
---
You're at a street festival with `budget` coins. Stall i charges `cost[i]` coins and you've rated how much you'd enjoy it as `fun[i]`. The two lists have the same length.

Each stall is worth visiting at most once, and you can't pay part of a price. You may leave coins unspent. Return the largest total enjoyment you can get. With no stalls, or nothing affordable, the answer is 0. Several choices may tie, and only the total matters.
== cases
[6, 5, 5], [13, 10, 10], 10 => 20
[3, 4, 2], [4, 5, 3], 7 => 9
[8], [100], 5 => 0
[], [], 10
[4], [7], 4
[3], [5], 10
[2, 2, 2], [3, 3, 3], 4
[1, 2, 3], [0, 0, 0], 6
[5], [9], 0
== notes
The two cheaper stalls fit together and beat the single best one.
The stalls costing 3 and 4 use all 7 coins.
The only stall is too expensive.
== hint
Look at one stall. You either visit it or you don't. What's left to decide in each case?
== hint
If you visit it, you have its price less to spend on the other stalls. So the answer depends on two things only: which stalls are still open to choose, and how much money is left.
== hint
Keep `best[m]`, the most enjoyment for m coins using the stalls seen so far. Update it for one stall at a time, and think about which direction to walk through the amounts.
== solution
def joy(cost, fun, budget):
    best = [0] * (budget + 1)
    for price, happy in zip(cost, fun):
        for money in range(budget, price - 1, -1):
            best[money] = max(best[money], best[money - price] + happy)
    return best[budget]
== brute
def joy(cost, fun, budget):
    n = len(cost); out = 0
    for k in range(1 << n):
        if sum(cost[i] for i in range(n) if k >> i & 1) <= budget: out = max(out, sum(fun[i] for i in range(n) if k >> i & 1))
    return out
== gen
def gen(rng, n): return [[rng.randint(1, 6) for _ in range(n)], [rng.randint(0, 9) for _ in range(n)], rng.randint(0, 15)]
def big(rng): return [[rng.randint(50, 300) for _ in range(100)], [rng.randint(1, 1000) for _ in range(100)], 10000]
== slow
def joy(cost, fun, budget):
    def go(i, left):
        if i == len(cost): return 0
        out = go(i + 1, left)
        if cost[i] <= left: out = max(out, fun[i] + go(i + 1, left - cost[i]))
        return out
    return go(0, budget)
== wrong
def joy(cost, fun, budget):
    total = 0
    for i in sorted(range(len(cost)), key=lambda i: -fun[i] / cost[i]):
        if cost[i] <= budget: budget -= cost[i]; total += fun[i]
    return total
== approach
A first try is greedy: visit the stalls with the most fun per coin. It can strand coins that a different mix would have used. Trying every group of stalls is correct, but that's 2ⁿ groups, and many of them leave you in the same position: same stalls still to consider, same money left. The best you can do from there gets worked out again each time.

Those two numbers describe the position completely. So answer each one once.

Let `best[m]` be the most fun you can get with m coins from the stalls handled so far. With no stalls it's 0 for every m. A new stall with price p and fun h changes it: for m ≥ p, either skip the stall and keep `best[m]`, or visit it and take `best[m - p] + h`.

Walk m from the budget **down** to p. The entry `best[m - p]` is then still the old one, from before this stall, so the stall can't be used twice.

Each of n stalls scans at most B amounts: O(n · B) time and O(B) space.
== pitfalls
Walking the amounts upwards lets a stall be bought again and again: [3], [5] with 10 coins would give 15 instead of 5.

Choosing by fun per coin fails on [6, 5, 5], [13, 10, 10] with 10 coins: it takes 13 and can't afford anything else.

Stopping the loop at `price` instead of `price - 1` skips the amount that exactly equals the price, so [4], [7] with 4 coins gives 0.
== follow
Which stalls should you visit?
Keep, for each stall and amount, whether visiting it improved the value. Then go through the stalls from last to first with the full budget: if the flag is set, list the stall and subtract its price. This takes O(n · B) space, because the single row forgets the choices.
== draw
cost = [3, 4, 2, 5]; fun = [4, 5, 3, 8]; budget = 7
best = [0] * 8
stalls = lambda **kw: table({f"stall {i}": f"costs {c}, fun {f}" for i, (c, f) in enumerate(zip(cost, fun))}, name="stalls", **kw)
row = lambda **kw: array(best, name="best fun with m coins", **kw)
show(2, stalls(), row(), note="No stall considered yet: every amount of money buys 0 fun. The positions are the coins m.")
for i, (price, happy) in enumerate(zip(cost, fun)):
    old = list(best)
    extra = {}
    if i == 0: extra["ask"] = ("Which amounts are walked first?", ["from 7 down to 3", "from 3 up to 7"])
    show(4, stalls(hi=f"stall {i}"), row(dim=range(price)), note=f"Stall {i} costs {price} and gives {happy}. Amounts below {price} can't afford it. Walk from {budget} down to {price}, so the entries to the left are still the old ones.", **extra)
    for money in range(budget, price - 1, -1): best[money] = max(best[money], best[money - price] + happy)
    changed = [m for m in range(8) if best[m] != old[m]]
    m = budget
    extra = {"ask": ("With stall 1 allowed, what is the best for 7 coins?", ["9", "5", "13"])} if i == 1 else {}
    if extra: 
        kept = list(best); best[:] = old
        show(5, stalls(hi=f"stall {i}"), row(hi=[7, 3]), note="For 7 coins: skip stall 1 and keep 4, or pay 4 and add 5 to the best for the 3 coins left.", **extra)
        best[:] = kept
    show(5, stalls(hi=f"stall {i}"), row(hi=changed), note=(f"Updated amounts {', '.join(map(str, changed))}. For {budget} coins: the larger of {old[budget]} (skip) and {old[budget - price]} + {happy} (visit)."))
show(6, stalls(), row(ok=7), note=f"With all stalls considered, 7 coins buy at most {best[7]} fun.")
