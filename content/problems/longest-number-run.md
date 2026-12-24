---
title: Longest run of seat numbers
pattern: Hashing
level: 2
core: yes
lesson: dsa/hashing
sig: longest_run(seats:int[])->int
time: O(n)
space: O(n)
decoys: O(n log n), O(n²), O(1)
limits: up to 20,000 seats; numbers may repeat and may be negative
---
Free seats are listed in no particular order. Return the length of the longest run of consecutive seat numbers. `[9, 1, 8, 2, 7]` contains 7, 8, 9, so the answer is 3. Aim for O(n).
== cases
[9, 1, 8, 2, 7] => 3
[] => 0
[1, 2, 2, 3] => 3
[5]
== hint
Sorting gives O(n log n). To beat it, ask: which numbers can **start** a run?
== hint
`x` starts a run only if `x - 1` isn't there. Count upwards from starts only.
== solution
def longest_run(seats):
    have = set(seats)
    best = 0
    for x in have:
        if x - 1 not in have:
            end = x
            while end + 1 in have:
                end += 1
            best = max(best, end - x + 1)
    return best
== brute
def longest_run(seats):
    s = sorted(set(seats)); best = cur = 0; prev = None
    for x in s:
        cur = cur + 1 if prev is not None and x == prev + 1 else 1
        best = max(best, cur); prev = x
    return best
== gen
def gen(rng, n): return [[rng.randint(-6, 8) for _ in range(rng.randint(0, n + 4))]]
def big(rng):
    xs = list(range(20000)); rng.shuffle(xs); return [xs]
== slow
def longest_run(seats):
    best = 0
    have = set(seats)
    for x in seats:
        end = x
        while end + 1 in have:
            end += 1
        best = max(best, end - x + 1)
    return best
== approach
Put everything in a set. Counting up from *every* number would be O(n²) on one long run. Counting only from numbers with no left neighbour visits each number at most twice.
== pitfalls
Loop over the set, not the list, or repeated values repeat the work. The empty list gives 0.
== follow
Seats become free one at a time, and you need the longest run after each.
Store the run length at both ends of every run. A new seat joins its left and right neighbours in O(1).
