---
title: The biggest poster
pattern: Stack
level: 3
core: no
lesson: dsa/stack
sig: poster(h:int[])->int
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(1)
limits: up to 20,000 buildings
---
Buildings of width 1 stand side by side. What's the area of the largest rectangular poster that fits on their fronts, without covering any sky?
== cases
[2, 1, 5, 6, 2, 3] => 10
[4] => 4
[2, 2, 2] => 6
[]
== hint
For each building, imagine a poster exactly as high as it. How far does it reach to each side?
== hint
It ends at the first lower building on each side. "First lower" means a monotonic stack.
== solution
def poster(h):
    stack = []
    best = 0
    for i, x in enumerate(h + [0]):
        start = i
        while stack and stack[-1][1] >= x:
            start, height = stack.pop()
            best = max(best, height * (i - start))
        stack.append((start, x))
    return best
== brute
def poster(h): return max([min(h[i:j]) * (j - i) for i in range(len(h)) for j in range(i + 1, len(h) + 1)] + [0])
== gen
def gen(rng, n): return [[rng.randint(0, 6) for _ in range(n)]]
def big(rng): return [list(range(1, 20001))]
== slow
def poster(h):
    best = 0
    for i in range(len(h)):
        low = h[i]
        for j in range(i, len(h)):
            low = min(low, h[j]); best = max(best, low * (j - i + 1))
    return best
== approach
Keep the starts of rising heights on a stack. When a lower building comes, the higher ones can't continue, so work out their areas. The lower one inherits the earliest start.
== pitfalls
Without the extra 0 at the end, buildings that are never closed off are forgotten.
== follow
The largest rectangle of ones in a grid?
Treat each row as the ground with heights above it, and run this once per row.
