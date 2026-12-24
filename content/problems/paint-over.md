---
title: Longest stripe after painting
pattern: Sliding window
level: 2
core: yes
lesson: dsa/sliding-window
sig: stripe(tiles:str, k:int)->int
time: O(n)
space: O(1)
decoys: O(n²), O(26 · n²), O(n log n)
limits: up to 10,000 capital letters
---
Each letter is a tile colour. You may repaint at most `k` tiles. Return the length of the longest stretch you can make a single colour.
== cases
"AABABBA", 1 => 4
"ABAB", 2 => 4
"ABC", 0 => 1
"", 3 => 0
== hint
In a window, which tiles would you repaint? All but the most common colour.
== hint
A window is valid while `length - count of the most common ≤ k`.
== solution
def stripe(tiles, k):
    counts = {}
    left = best = 0
    for right, c in enumerate(tiles):
        counts[c] = counts.get(c, 0) + 1
        while right - left + 1 - max(counts.values()) > k:
            counts[tiles[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
== brute
def stripe(tiles, k):
    best = 0
    for i in range(len(tiles)):
        for j in range(i + 1, len(tiles) + 1):
            w = tiles[i:j]
            if len(w) - max(w.count(c) for c in w) <= k: best = max(best, j - i)
    return best
== gen
def gen(rng, n): return ["".join(rng.choice("ABC") for _ in range(n)), rng.randint(0, 3)]
== approach
Grow to the right, and shrink from the left while too many tiles would need paint. Looking up the maximum among 26 counts is constant work.
== pitfalls
Use the count inside the **window**, not in the whole string.
== follow
Can you avoid recomputing the maximum?
Yes. Never lower it: the answer only improves when a higher count appears, so a stale maximum does no harm.
