---
title: Split the reading
pattern: Binary search
level: 2
core: yes
lesson: dsa/search-the-answer
sig: fairest(pages:int[], days:int)->int
time: O(n log S)
space: O(1)
decoys: O(n²), O(n · days), O(2ⁿ)
limits: 1 to 1,000 chapters of 1 to 1,000,000 pages; 1 ≤ days ≤ chapters; S is the total number of pages
---
Read the chapters of a book in order, over at most `days` days. Each day you read some chapters that follow one another, and a chapter can't be split between days. You may finish early. Among all ways to do this, make the busiest day as light as possible, and return how many pages that day has. There is always at least one chapter and one day.
== cases
[7, 2, 5, 10, 8], 2 => 18
[1, 2, 3, 4], 4 => 4
[5], 1 => 5
[3, 3, 3], 2
[1, 2, 3], 1
[10, 1, 1, 1], 3
== notes
Read 7, 2, 5 (14 pages) on day one and 10, 8 (18 pages) on day two.
With a day per chapter, the busiest day is the longest chapter.
One chapter, one day.
== hint
Turn the question round: if nobody may read more than `limit` pages in a day, how many days does the book take?
== hint
If a limit is high enough to finish in time, any higher limit is too. You want the lowest one that works.
== hint
To test a limit, fill each day until the next chapter doesn't fit. Binary search the limit between the longest chapter and the total.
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
def gen(rng, n):
    m = min(n, 7); return [[rng.randint(1, 9) for _ in range(m)], rng.randint(1, m)]
def big(rng): return [[rng.randint(500000, 1000000) for _ in range(1000)], 10]
== slow
def fairest(pages, days):
    limit = max(pages)
    while True:
        used, today = 1, 0
        for p in pages:
            if today + p > limit:
                used += 1
                today = 0
            today += p
        if used <= days:
            return limit
        limit += 1
== wrong
def fairest(pages, days):
    return max(max(pages), -(-sum(pages) // days))
== approach
The direct attempt tries every way of cutting the book into days and keeps the best. The number of ways explodes with the number of chapters, and the same stretches are added up again and again.

Ask an easier question: given a limit, say 20 pages a day, can you finish in time? That's quick to answer. Keep adding chapters to today, and start a new day only when the next one doesn't fit. Stopping a day early never helps, because it only pushes more pages to later days. So this uses the fewest days possible for that limit.

Now notice that if 18 pages a day works, 19 works too. The limits read no, no, yes, yes, and the answer is the first yes, which binary search finds.

1. The limit is at least the longest chapter, or that chapter is never read.
2. It is at most the total, which reads everything in one day.
3. Test the middle. If it fits in `days`, set `hi = mid`, otherwise `lo = mid + 1`.

Using fewer days than allowed is fine, so the test is `used <= days`.

One test costs O(n), and there are about log S tests, where S is the total: O(n log S) time and O(1) space.
== pitfalls
Start `lo` at the longest chapter. With a smaller limit the greedy count puts a chapter on a day it doesn't fit, so `[10, 1, 1, 1], 3` searched from 1 returns 3 instead of 10.
The average isn't the answer: `[7, 2, 5, 10, 8], 2` averages 16, but the chapters can't be cut to reach it.
A day that reaches the limit exactly is allowed, so start a new day only when `today + p > limit`.
Count the first day: `used` starts at 1.
== follow
The chapters may be read in any order. Does the same search work?
The search over limits still does, but the greedy check doesn't. Testing a limit becomes bin packing, which is NP-hard, so no fast exact method is known.
== follow
Solve it with dynamic programming.
Let `best[d][i]` be the lightest busiest day for the first i chapters in d days: try every start j of the last day and take the smallest `max(best[d-1][j], sum of j..i-1)`. That is O(n² · days), slower, but it copes with extra rules such as a cost per day.
== draw
pages, days = [7, 2, 5, 10, 8], 2
lo, hi = max(pages), sum(pages)
show(11, array(pages, name="pages"), vars(lo=lo, hi=hi, days=days), note=f"The busiest day is at least the longest chapter, {lo}, and at most the whole book, {hi}.")
first = True
while lo < hi:
    mid = (lo + hi) // 2
    used, today, start = 1, 0, 0
    show(13, array(pages, name="pages"), vars(lo=lo, hi=hi, limit=mid), note=f"Try a limit of {mid} pages a day, the middle of {lo} to {hi}.")
    for i, p in enumerate(pages):
        new = today + p > mid
        ask = (f"Day one has {today} pages. Does the chapter of {p} fit under {mid}?", ["no, it starts a new day", "yes, add it to today"] if new else ["yes, add it to today", "no, it starts a new day"]) if first and i == 3 else None
        if new:
            used += 1; today = 0; start = i
        today += p
        if first:
            show(6 if new else 8, array(pages, name="pages", hi=i, window=(start, i), dim=range(start)), vars(limit=mid, used=used, today=today), note=f"{p} more pages would pass {mid}, so day {used} begins with this chapter." if new else f"{p} fits, and day {used} now has {today} pages.", ask=ask)
    fits = used <= days
    show(9, array(pages, name="pages"), vars(limit=mid, used=used, days=days), note=f"With a limit of {mid} the book takes {used} days, so it {'fits' if fits else 'does not fit'}.", ask=("Which limits are still possible?", [f"{mid} and below", f"above {mid}"] if fits else [f"above {mid}", f"{mid} and below"]) if not first and lo < 16 and fits is False else None)
    first = False
    if fits: hi = mid
    else: lo = mid + 1
    show(15 if fits else 17, vars(lo=lo, hi=hi), note=f"{mid} works, so no higher limit is needed: `hi = mid`." if fits else f"{mid} is too tight, and so is anything lower: `lo = mid + 1`.")
show(18, array(pages, name="pages", ok=range(len(pages))), vars(answer=lo), note=f"`lo` and `hi` met: {lo} is the lowest limit that finishes in {days} days.")
