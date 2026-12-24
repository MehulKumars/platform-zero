---
title: Two equal piles
pattern: Dynamic programming
level: 2
core: yes
lesson: dsa/dynamic-programming
sig: fair(xs:int[])->bool
time: O(n · S)
space: O(S)
decoys: O(2ⁿ), O(n log n), O(n²)
limits: up to 100 positive numbers, each at most 100; S is their sum
---
Can the numbers be split into two piles with the same sum?
== cases
[1, 5, 11, 5] => true
[1, 2, 5] => false
[2, 2] => true
[3]
== hint
If the total is odd: done. Otherwise, can some of them add up to half?
== hint
Go through the numbers and keep the set of all sums you can reach.
== solution
def fair(xs):
    total = sum(xs)
    if total % 2:
        return False
    half = total // 2
    reach = {0}
    for x in xs:
        reach |= {r + x for r in reach if r + x <= half}
    return half in reach
== brute
def fair(xs):
    return any(2 * sum(x for i, x in enumerate(xs) if k >> i & 1) == sum(xs) for k in range(1 << len(xs)))
== gen
def gen(rng, n): return [[rng.randint(1, 9) for _ in range(n)]]
== approach
There are 2ⁿ selections but at most S different sums. That's why the set stays small. This is the "knapsack" problem in disguise.
== pitfalls
Sorting and putting each number on the smaller pile (greedy) fails for [3, 3, 2, 2, 2].
== follow
Do it with a single integer.
Bit i means "sum i is reachable". Then each number is `bits |= bits << x`.
