---
title: The closest stops
pattern: Heap
level: 1
core: yes
lesson: dsa/heaps
sig: closest(stops:int[][], k:int)->int[][]
time: O(n log k)
space: O(k)
decoys: O(n²), O(n · k), O(k log n)
limits: up to 10,000 stops; 1 ≤ k ≤ number of stops
---
You stand at (0, 0). Return the `k` closest stops `[x, y]`, closest first. For equal distances, the smaller x comes first, then the smaller y.
== cases
[[3, 3], [1, -1], [-2, 4]], 2 => [[1, -1], [3, 3]]
[[0, 1], [1, 0]], 2 => [[0, 1], [1, 0]]
[[5, 5]], 1 => [[5, 5]]
== hint
To compare distances you don't need the square root. Why not?
== hint
`heapq.nsmallest` with a key, or a heap of size k with the farthest on top.
== solution
import heapq

def closest(stops, k):
    return heapq.nsmallest(k, stops, key=lambda p: (p[0] ** 2 + p[1] ** 2, p[0], p[1]))
== brute
def closest(stops, k): return sorted(stops, key=lambda p: ((p[0] * p[0] + p[1] * p[1]) ** 0.5, p))[:k]
== gen
def gen(rng, n): return [[[rng.randint(-3, 3), rng.randint(-3, 3)] for _ in range(n)], rng.randint(1, n)]
== approach
If a² < b², then a < b for distances, so leave out the root: it's slower and brings rounding errors. A heap of size k keeps only the best.
== pitfalls
For a heap with the **farthest** on top, store negative distances in Python.
== follow
Without the order, can you beat O(n log k)?
Yes: quickselect finds the k smallest in O(n) on average.
