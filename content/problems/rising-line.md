---
title: Longest rising line
pattern: Dynamic programming
level: 2
core: yes
lesson: dsa/dynamic-programming
sig: rising(xs:int[])->int
time: O(n log n)
space: O(n)
decoys: O(n²), O(n), O(2ⁿ)
limits: up to 20,000 numbers
---
Cross out as many numbers as you like. How many can stay if the rest must be strictly rising, without changing their order?
== cases
[10, 9, 2, 5, 3, 7, 101, 18] => 4
[7, 7, 7] => 1
[] => 0
== notes
For example 2, 3, 7, 18.
== hint
O(n²): the best line ending at i extends the best line ending at some smaller number before it.
== hint
Faster: for each length, remember the **smallest** possible last number. That list is always sorted.
== solution
from bisect import bisect_left

def rising(xs):
    ends = []
    for x in xs:
        i = bisect_left(ends, x)
        if i == len(ends):
            ends.append(x)
        else:
            ends[i] = x
    return len(ends)
== brute
def rising(xs):
    b = []
    for i, x in enumerate(xs): b.append(1 + max([b[j] for j in range(i) if xs[j] < x] + [0]))
    return max(b + [0])
== gen
def gen(rng, n): return [[rng.randint(0, 8) for _ in range(n)]]
def big(rng): return [list(range(20000))]
== slow
def rising(xs):
    b = []
    for i, x in enumerate(xs):
        m = 0
        for j in range(i):
            if xs[j] < x and b[j] > m: m = b[j]
        b.append(m + 1)
    return max(b + [0])
== approach
A smaller last number is always at least as good, because more can follow it. So keep the best ending for each length and find the place with binary search.
== pitfalls
`ends` is **not** the line itself, only its length is right. For "never falling" instead of "strictly rising", use `bisect_right`.
== follow
Return the actual numbers.
For each number, store which one came before it, and walk back from the end.
