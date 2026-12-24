---
title: Most played songs
pattern: Heap
level: 2
core: yes
lesson: dsa/heaps
sig: most_played(plays:int[], k:int)->int[]
time: O(n log k)
space: O(n)
decoys: O(n · k), O(n²), O(k)
limits: up to 20,000 plays; 1 ≤ k ≤ number of different songs
---
`plays` holds song ids. Return the `k` songs played most often, most played first. If two have the same count, the smaller id comes first.
== cases
[7, 3, 7, 1, 3, 7], 2 => [7, 3]
[5, 4], 2 => [4, 5]
[1], 1 => [1]
== hint
Count first. Then you have pairs of (count, song).
== hint
You don't need a full sort. What does a heap of size k give you?
== solution
import heapq
from collections import Counter

def most_played(plays, k):
    counts = Counter(plays)
    return heapq.nsmallest(k, counts, key=lambda s: (-counts[s], s))
== brute
def most_played(plays, k):
    return sorted(set(plays), key=lambda s: (-plays.count(s), s))[:k]
== gen
def gen(rng, n):
    xs = [rng.randint(0, 6) for _ in range(n + 2)]; return [xs, rng.randint(1, len(set(xs)))]
== approach
Count in one pass, then keep the best k with a heap. There's an O(n) way too: put songs into buckets by count (no count can exceed n) and read the buckets from the top.
== pitfalls
Read the tie rule. "Most played first, then smaller id" is the key `(-count, id)`.
== follow
The plays arrive as an endless stream.
Exact counts need memory for every song. Approximate methods, such as Count-Min Sketch with a small heap, use a fixed amount.
