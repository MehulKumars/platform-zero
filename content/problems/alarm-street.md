---
title: The street with alarms
pattern: Dynamic programming
level: 1
core: yes
lesson: dsa/dynamic-programming
sig: haul(money:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(2ⁿ), O(n log n)
limits: up to 1,000 houses
---
In a board game, you collect coins from houses in a row, but taking from two neighbours sets off the alarm. What's the most you can collect?
== cases
[2, 7, 9, 3, 1] => 12
[5, 1, 1, 5] => 10
[] => 0
[4]
== hint
For the last house there are only two possibilities. Which?
== hint
`best[i] = max(best[i-1], best[i-2] + money[i])`
== solution
def haul(money):
    before, best = 0, 0
    for m in money:
        before, best = best, max(best, before + m)
    return best
== brute
def haul(money):
    n = len(money)
    return max(sum(money[i] for i in range(n) if k >> i & 1) for k in range(1 << n) if not k & k >> 1)
== gen
def gen(rng, n): return [[rng.randint(0, 9) for _ in range(n)]]
== approach
Take it or leave it. You only need the last two results, so two variables are enough.
== pitfalls
"All the even ones or all the odd ones" is wrong: in [5, 1, 1, 5] you take the first and the last.
== follow
The houses stand in a circle.
Solve it twice: once without the first house, once without the last. Take the better one.
