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
Buy on one day and sell on a **later** day. Return the largest profit, or 0 if no trade makes money.
== cases
[8, 2, 6, 1, 4] => 4
[5, 4, 3] => 0
[1, 9] => 8
[]
== hint
If you sell today, on which earlier day should you have bought?
== hint
Remember the lowest price so far.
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
== gen
def gen(rng, n): return [[rng.randint(0, 12) for _ in range(n)]]
== approach
Every day, two facts are enough: the lowest price so far, and the best profit so far.
== pitfalls
Highest minus lowest is wrong when the high comes first.
== follow
As many trades as you like?
Add up every rise from one day to the next.
