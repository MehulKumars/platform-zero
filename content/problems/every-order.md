---
title: Every order
pattern: Backtracking
level: 1
core: yes
lesson: dsa/backtracking
sig: orders(xs:int[])->int[][]
cmp: set
time: O(n · n!)
space: O(n)
decoys: O(2ⁿ), O(n²), O(nⁿ)
limits: up to 6 different numbers
---
Return every possible order of the numbers. The list of orders may come in any sequence. (Space is counted without the output.)
== cases
[1, 2, 3] => [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
[7] => [[7]]
[] => [[]]
== hint
Which number comes first? Try each, then solve the rest the same way.
== hint
Remember which ones are used. Choose, explore, undo.
== solution
def orders(xs):
    out = []
    chosen = []
    used = [False] * len(xs)

    def go():
        if len(chosen) == len(xs):
            out.append(chosen[:])
            return
        for i, x in enumerate(xs):
            if not used[i]:
                used[i] = True
                chosen.append(x)
                go()
                chosen.pop()
                used[i] = False

    go()
    return out
== brute
def orders(xs):
    from itertools import permutations
    return [list(p) for p in permutations(xs)]
== gen
def gen(rng, n): return [rng.sample(range(10), min(n, 5))]
== approach
At each position, try all the numbers that aren't used yet. n! results with n numbers each.
== pitfalls
Save a copy of `chosen`, and undo **both** changes.
== follow
What if numbers can repeat?
Sort, and skip a number if its equal left neighbour is still unused.
