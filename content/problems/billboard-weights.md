---
title: The roadside billboard
pattern: Dynamic programming
level: 3
core: no
lesson: dsa/dynamic-programming
sig: earnings(bookings:int[][])->int
time: O(n log n)
space: O(n)
decoys: O(n²), O(n), O(2ⁿ)
limits: up to 20,000 bookings, each [start, end, fee] with 0 ≤ start < end ≤ 1,000,000,000 and 1 ≤ fee ≤ 1,000,000
---
A billboard beside the highway shows one advert at a time. Each request is `[start, end, fee]`: the advertiser wants the board from day `start` up to, but not including, day `end`, and pays `fee` for the whole stretch. You accept a request fully or not at all.

Two accepted requests may not share a day, though one may start on the day another ends. Return the largest total fee you can collect. With no requests, return 0. The list is in no particular order, and several requests may ask for the same days.
== cases
[[1, 10, 100], [1, 4, 60], [4, 7, 60]] => 120
[[2, 5, 30], [3, 8, 90], [6, 9, 30]] => 90
[[1, 3, 5], [1, 3, 9]] => 9
[]
[[0, 1, 7]]
[[5, 8, 4], [1, 5, 4]]
[[1, 9, 10], [1, 2, 3], [3, 4, 3], [5, 6, 3]]
== notes
The two shorter requests fit back to back and beat the single large one.
The middle request overlaps both others, and they only add up to 60.
Same days, so only one can be taken.
== hint
Put the requests in the order they finish and look at the last one. What are your two choices about it?
== hint
If you skip it, the answer is the best over the others. If you take it, you add its fee to the best over the requests that finish no later than its start.
== hint
Keep `best[i]`, the most you can earn using only the first i requests by finishing day. Because the finishing days are sorted, binary search finds how many of them end by a given start.
== solution
from bisect import bisect_right

def earnings(bookings):
    jobs = sorted(bookings, key=lambda job: job[1])
    ends = [job[1] for job in jobs]
    best = [0]
    for i, (start, end, fee) in enumerate(jobs):
        before = bisect_right(ends, start, 0, i)
        best.append(max(best[i], best[before] + fee))
    return best[-1]
== brute
def earnings(bookings):
    def go(left):
        if not left: return 0
        s, e, f = left[0]; rest = left[1:]
        return max(go(rest), f + go([b for b in rest if b[1] <= s or b[0] >= e]))
    return go(bookings)
== gen
def gen(rng, n):
    out = []
    for _ in range(n):
        s = rng.randint(0, 8); out.append([s, s + rng.randint(1, 5), rng.randint(1, 9)])
    return [out]
def big(rng): return [[[i, 20000 + i, rng.randint(1, 1000000)] for i in range(20000)]]
== slow
def earnings(bookings):
    jobs = sorted(bookings, key=lambda job: job[1])
    best = [0]
    for i, (start, end, fee) in enumerate(jobs):
        before = 0
        for j in range(i - 1, -1, -1):
            if jobs[j][1] <= start:
                before = j + 1
                break
        best.append(max(best[i], best[before] + fee))
    return best[-1]
== wrong
def earnings(bookings):
    taken = []; total = 0
    for s, e, f in sorted(bookings, key=lambda b: -b[2]):
        if all(e <= a or s >= b for a, b in taken):
            taken.append((s, e)); total += f
    return total
== wrong
from bisect import bisect_left
def earnings(bookings):
    jobs = sorted(bookings, key=lambda job: job[1]); ends = [j[1] for j in jobs]; best = [0]
    for i, (s, e, f) in enumerate(jobs):
        best.append(max(best[i], best[bisect_left(ends, s, 0, i)] + f))
    return best[-1]
== approach
The first idea is usually greedy: take the best paying request, then the next one that still fits. One large fee can block two medium ones that add up to more, so that fails. Trying every subset is correct, but it works out the best schedule for the same early days again for every choice made about the later ones.

Sort the requests by finishing day and consider the last one. Either you skip it, and the answer is the best over the others. Or you take it, and every other accepted request must finish by its start. In sorted order those are exactly the first few in the list. So both choices ask about a **prefix** of the list, and there are only n + 1 prefixes.

1. Set `best[0] = 0`.
2. For each request in finishing order, binary search for how many earlier ones end by its start. Call that `before`.
3. The new entry is the larger of the previous entry (skip) and `best[before] + fee` (take).

Sorting costs O(n log n), and so do the n binary searches. The lists take O(n) space.
== pitfalls
Choosing the highest fee first fails on [[1, 10, 100], [1, 4, 60], [4, 7, 60]]: it earns 100 instead of 120.

Using `bisect_left` rejects a request that starts on the day another ends. [[1, 5, 4], [5, 8, 4]] must give 8.

Sorting by start day breaks the meaning of `best`, because the requests compatible with the current one are no longer a prefix.

Scanning backwards for the last compatible request is fine on small lists, but when all 20,000 overlap it walks the whole list every time.
== follow
The advertisers can't share days, and you have two billboards instead of one. Is running this twice enough?
No. Taking the best schedule for the first board and then the best of what's left can use up requests that should have been split differently. With k identical boards, you can model the days as a line and solve it as a minimum cost flow with k units, which chooses both schedules together.
== draw
from bisect import bisect_right
jobs = sorted([[1, 4, 50], [3, 5, 20], [0, 6, 70], [4, 7, 40], [5, 9, 60], [7, 10, 30]], key=lambda j: j[1])
ends = [j[1] for j in jobs]; best = [0]
items = [(s, e, f"fee {f}") for s, e, f in jobs]
def row(**kw): return array(best + ["?"] * (7 - len(best)), name="best using the first i requests", **kw)
show(4, spans(items), row(ok=0), note="Requests sorted by finishing day. With none of them, the board earns 0.")
for i, (s, e, f) in enumerate(jobs):
    b = bisect_right(ends, s, 0, i); skip, take = best[i], best[b] + f
    extra = {"ask": ("Skip this request or take it?", ["take it", "skip it"] if take > skip else ["skip it", "take it"])} if i in (1, 3) else {}
    show(8, spans(items, hi=i, ok=range(b), dim=range(i + 1, 6)), row(ok=b, hi=i), vars(start=s, fee=f, before=b), note=f"The request for days {s} to {e} can follow the first {b} requests (green), the ones that end by day {s}.", **extra)
    best.append(max(skip, take))
    show(9, spans(items, hi=i, dim=range(i + 1, 6)), row(hi=i + 1), vars(skip=skip, take=take), note=f"Skipping keeps {skip}. Taking it gives {best[b]} + {f} = {take}. Store the larger, {best[-1]}.")
show(10, spans(items), row(ok=6), note=f"The last entry covers every request: the most the board can earn is {best[-1]}.")
