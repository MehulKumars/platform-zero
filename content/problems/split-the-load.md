---
title: Split the reading
pattern: Binary search
level: 3
core: no
lesson: dsa/binary-search
sig: fairest(pages:int[], days:int)->int
time: O(n log S)
space: O(1)
decoys: O(n²), O(n · days), O(2ⁿ)
limits: up to 1,000 chapters; 1 ≤ days ≤ chapters; S is the total number of pages
---
Read the chapters in order, over at most `days` days. A chapter can't be split. Make the busiest day as light as possible, and return its number of pages.
== cases
[7, 2, 5, 10, 8], 2 => 18
[1, 2, 3, 4], 4 => 4
[5], 1 => 5
== hint
Turn it round: given a limit per day, can you finish in time?
== hint
Checking one limit is a simple greedy pass. Then search for the smallest limit that works.
== solution
def fairest(pages, days):
    def fits(limit):
        used, today = 1, 0
        for p in pages:
            if today + p > limit:
                used += 1
                today = 0
            today += p
        return used <= days

    lo, hi = max(pages), sum(pages)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
== brute
def fairest(pages, days):
    from itertools import combinations
    n = len(pages); best = 10**9
    for k in range(days):
        for cuts in combinations(range(1, n), k):
            c = (0, *cuts, n); best = min(best, max(sum(pages[a:b]) for a, b in zip(c, c[1:])))
    return best
== gen
def gen(rng, n): return [[rng.randint(1, 9) for _ in range(min(n, 7))], rng.randint(1, min(n, 7))]
== approach
If a limit of 18 pages works, so does 19. That's a "no no yes yes" shape, so search the answer. The smallest sensible limit is the longest chapter.
== pitfalls
Start `lo` at the longest chapter. With a smaller limit, the greedy check gives nonsense.
== follow
Solve it with dynamic programming.
`best[d][i]` is the lightest busiest day for the first i chapters in d days: O(n² · days). Slower, but it handles odd extra rules.
