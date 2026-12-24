---
title: Peak of every window
pattern: Sliding window
level: 3
core: no
lesson: dsa/stack
sig: peaks(xs:int[], k:int)->int[]
time: O(n)
space: O(k)
decoys: O(n · k), O(n log n), O(n²)
limits: up to 40,000 numbers; 1 ≤ k ≤ length
---
Slide a window of `k` numbers along the list. Return the largest number in each window.
== cases
[1, 3, -1, -3, 5, 3], 3 => [3, 3, 5, 5]
[4], 1 => [4]
[9, 8, 7], 2 => [9, 8]
== hint
When a larger number arrives, which earlier ones can never be the maximum again?
== hint
Keep a deque of positions with decreasing values. The front is the maximum.
== solution
from collections import deque

def peaks(xs, k):
    q = deque()
    out = []
    for i, x in enumerate(xs):
        while q and xs[q[-1]] <= x:
            q.pop()
        q.append(i)
        if q[0] <= i - k:
            q.popleft()
        if i >= k - 1:
            out.append(xs[q[0]])
    return out
== brute
def peaks(xs, k): return [max(xs[i:i + k]) for i in range(len(xs) - k + 1)]
== gen
def gen(rng, n):
    xs = [rng.randint(-5, 5) for _ in range(n)]; return [xs, rng.randint(1, n)]
def big(rng): return [list(range(40000, 0, -1)), 20000]
== slow
def peaks(xs, k):
    out = []
    for i in range(len(xs) - k + 1):
        m = xs[i]
        for j in range(i, i + k):
            if xs[j] > m: m = xs[j]
        out.append(m)
    return out
== approach
A number that's smaller **and** older than another can never win. Throw it out, and the deque stays sorted from large to small. Each position goes in and out once.
== pitfalls
Store positions, not values, or you can't tell when the front has left the window.
== follow
Median of each window?
Two heaps with lazy deletion, or a sorted structure.
