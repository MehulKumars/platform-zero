---
title: Squeeze in a booking
pattern: Intervals
level: 2
core: no
lesson: dsa/greedy-intervals
sig: squeeze(booked:int[][], new:int[])->int[][]
time: O(n)
space: O(n)
decoys: O(n log n), O(n²), O(log n)
limits: up to 10,000 bookings, sorted, and not overlapping
---
Bookings are sorted and don't overlap. Insert a new one, and merge whatever overlaps or touches. Return the new list, still sorted.
== cases
[[1, 3], [6, 9]], [2, 5] => [[1, 5], [6, 9]]
[], [4, 8] => [[4, 8]]
[[1, 2], [5, 6]], [3, 4] => [[1, 2], [3, 4], [5, 6]]
[[1, 9]], [2, 3]
== hint
There are three groups: entirely before, overlapping, entirely after.
== hint
Let the new one grow while it overlaps.
== solution
def squeeze(booked, new):
    before, after = [], []
    lo, hi = new
    for a, b in booked:
        if b < lo:
            before.append([a, b])
        elif a > hi:
            after.append([a, b])
        else:
            lo, hi = min(lo, a), max(hi, b)
    return before + [[lo, hi]] + after
== brute
def squeeze(booked, new):
    out = []
    for a, b in sorted(booked + [new]):
        if out and a <= out[-1][1]: out[-1][1] = max(out[-1][1], b)
        else: out.append([a, b])
    return out
== gen
def gen(rng, n):
    p = sorted(rng.sample(range(40), 2 * n)); a = rng.randint(0, 40); return [[[p[i], p[i + 1]] for i in range(0, 2 * n, 2)], [a, a + rng.randint(0, 9)]]
== approach
One pass, no sorting needed, because the list already is sorted.
== pitfalls
Compare with the **grown** interval, not with the original one.
== follow
Many insertions, one after another.
A balanced tree or a sorted structure finds the place in O(log n).
