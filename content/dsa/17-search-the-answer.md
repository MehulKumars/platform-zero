---
title: Binary search on the answer
goal: Turn a smallest-value-that-works question into a yes or no search.
min: 35
needs: dsa/binary-search
---
A print shop has six jobs waiting, in this order, with 3, 2, 2, 4, 1 and 4 hundred pages. They must be printed in order within 3 days, and a job can't be split over two days. The printer is rented by its daily capacity. What's the smallest capacity that works?

You could try to **build** the best split directly, and it's not clear where to cut. Now turn the question round: "with a capacity of 7 a day, can it be done?" That one you can answer by hand. Fill day one until the next job doesn't fit, then day two, and count the days.

| Capacity | Days needed | Within 3? |
|---|---|---|
| 5 | 4 | no |
| 6 | 3 | yes |
| 7 | 3 | yes |
| 16 | 1 | yes |

A printer that manages with capacity 6 can follow the same plan with 7. So once the answers turn to yes they stay yes, and that's the shape `first_true` searches. You don't need a list: the positions are the **possible answers** themselves.

@rule Searching over answers
1. **Name the answer** X: here, the daily capacity.
2. **Show it flips once.** If X works, say why every larger X works too.
3. **Set the ends.** `lo` must not be above the answer. `hi` must surely work. Here one day must hold the biggest job, so `lo = 4`, and `hi = 16` prints everything in one day.
4. **Write `check(X)`**, which answers yes or no.
5. **Find the first yes.** The cost is the cost of one check, times log(hi - lo).
@end

@viz The capacities from 4 to 16
`fits` holds what we know: Y, N or not yet known. Guess before each probe.
== code
def days_needed(jobs, capacity):
    days, used = 1, 0
    for pages in jobs:
        if used + pages > capacity:
            days, used = days + 1, 0
        used += pages
    return days

def smallest(jobs, limit):
    lo, hi = max(jobs), sum(jobs)
    while lo < hi:
        mid = (lo + hi) // 2
        if days_needed(jobs, mid) <= limit:
            hi = mid
        else:
            lo = mid + 1
    return lo
== draw
jobs = [3, 2, 2, 4, 1, 4]
xs = list(range(max(jobs), sum(jobs) + 1))
lo, hi = max(jobs), sum(jobs)
known = ["?"] * len(xs)
def pic(mid=None):
    return (array(xs, name="capacity", hi=None if mid is None else mid - xs[0], dim=[x - xs[0] for x in xs if x < lo or x > hi], index=False), array(known, name="fits", index=False))
show(10, *pic(), note=f"The answer lies from {lo} to {hi}.")
while lo < hi:
    mid = (lo + hi) // 2
    plan, used = [[]], 0
    for pages in jobs:
        if used + pages > mid:
            plan.append([]); used = 0
        plan[-1].append(pages); used += pages
    yes = len(plan) <= 3
    show(13, *pic(mid), table({f"day {d + 1}": " + ".join(map(str, p)) for d, p in enumerate(plan)}, name=f"capacity {mid}"), note=f"Capacity {mid} takes {len(plan)} days: **{'yes' if yes else 'no'}**.", ask=(f"{mid} works. What does that tell you?", ["everything above it works too, so keep it and the left", "it's the answer"]) if yes and hi == sum(jobs) else (f"{mid} fails. Which capacities are ruled out?", [f"{mid} and everything below", f"only {mid}"]) if not yes else None)
    for i, x in enumerate(xs):
        if yes and x >= mid:
            known[i] = "Y"
        if not yes and x <= mid:
            known[i] = "N"
    if yes:
        hi = mid
    else:
        lo = mid + 1
    show(15 if yes else 17, *pic(), note=f"One answer settles many capacities at once. The first Y is now in {lo}..{hi}.")
show(18, *pic(lo), vars(answer=lo), note=f"The first Y is at {lo}. A capacity of {lo} is the smallest that works.")
@end

## Why the check may be greedy

`days_needed` is **greedy**: it puts as much as it can into today and never reconsiders. That needs a reason, because a wrong check gives a wrong search.

Compare it with any other valid plan. After day one, greedy has finished at least as many jobs, since it took all that fit. If it's at least as far after some day, then on the next day it starts no earlier in the queue, so it reaches at least as far again. It's never behind, so it never needs more days.

## Check that it flips once

The method is only as good as step 2. Look for "more of X can only help": a plan that was valid stays valid.

@quiz In which of these does the yes or no answer flip only once as X grows?
+ Can a van with room for X crates deliver the pile, in order, within 5 trips? | Yes. A bigger van can copy the smaller van's trips.
- Does a jump length of X land exactly on square 100, starting at 0? | 20 and 25 do, 21 to 24 don't. Longer jumps don't keep the property.
+ Can three ovens bake 500 rolls within X minutes? | Yes. With more time you still have everything you baked in less.
- At ticket price X, does the evening take at least 900 pounds? | A higher price earns more per seat but sells fewer seats. The takings can rise and then fall, so this needs another method.
@end

## The largest X that still works

"Largest gap", "longest piece" and "most per person" run the other way: yes yes yes no no. Search for the first **no**, then subtract 1. "Make the smallest of something as big as possible" (below) has this form. "Make the biggest of something as small as possible" (the print shop) goes no no yes yes, so there you take the first yes.

@code py Integer square root
Return the largest whole `x` with `x * x <= n`, for `n` up to 10**18. Don't use `math`, `**` or floats.
== starter
def isqrt(n):
    return 0
== solution
def isqrt(n):
    lo, hi = 0, n + 1
    while lo < hi:
        mid = (lo + hi) // 2
        if mid * mid > n:
            hi = mid
        else:
            lo = mid + 1
    return lo - 1
== tests
check("small numbers", [isqrt(n) for n in [0, 1, 2, 3, 4, 8, 9, 10]], [0, 1, 1, 1, 2, 2, 3, 3])
check("just below a huge square", isqrt((10**9 - 1) * (10**9 - 1) - 1), 10**9 - 2)
check("10 to the 18", isqrt(10**18), 10**9)
== wrong
def isqrt(n):
    lo, hi = 0, n // 2
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid * mid <= n:
            lo = mid
        else:
            hi = mid - 1
    return lo
== wrong
def isqrt(n):
    return int(pow(n, 0.5))
== hint
The first `x` whose square is **too big** is one past your answer.
== hint
For `hi`, pick something that surely has too big a square, even when `n` is 0 or 1.
== why
`hi = n + 1` is generous, and that costs almost nothing: the search takes about 60 steps for 10**18. A `hi` that's too small is a wrong answer, so err upwards.
@end

Many checks need "how many loads of size s does p take", which is p divided by s, rounded **up**.

@predict py Two ways to round up a division
import math
p = 10**17 + 1
s = 1
print(math.ceil(p / s))
print((p + s - 1) // s)
== output
100000000000000000
100000000000000001
== why
`/` makes a float, which keeps only about 16 digits, so the last 1 is lost before `ceil` sees it. `(p + s - 1) // s` stays in whole numbers and is exact at any size.
@end

@code py Slowest speed that finishes
You have piles of papers and `hours` to read them. Each hour you pick one pile and read up to `speed` papers from it. Return the smallest speed that gets through everything in time. There are at least as many hours as piles.
== starter
def min_speed(piles, hours):
    def enough(speed):
        return False
    return max(piles)
== solution
def min_speed(piles, hours):
    def enough(speed):
        return sum((p + speed - 1) // speed for p in piles) <= hours

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if enough(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
== tests
check("example", min_speed([3, 6, 7, 11], 8), 4)
check("one hour per pile", min_speed([30, 11, 23], 3), 30)
check("plenty of time", min_speed([5, 5], 100), 1)
check("large numbers", min_speed([10**9], 2), 500000000)
== wrong
def min_speed(piles, hours):
    return (sum(piles) + hours - 1) // hours
== hint
If speed 7 is enough, so is 8. What's a speed that surely works?
== hint
A pile of 7 at speed 3 takes 3 hours: divide and round up.
== why
You can't use what's left of an hour on another pile, so dividing the total by the hours is too hopeful. The check counts pile by pile.
@end

@code py Reading in order
You read chapters in order. On day `i` you have `hours[i]` free hours, and at `x` pages an hour you can read `x * hours[i]` pages. A chapter must be finished on the day you start it, and some days may stay empty. Return the smallest whole `x` that finishes the book. At least one day has a free hour.
== starter
def smallest_pace(pages, hours):
    return 0
== solution
def smallest_pace(pages, hours):
    def fits(x):
        i = 0
        for h in hours:
            left = x * h
            while i < len(pages) and pages[i] <= left:
                left -= pages[i]
                i += 1
        return i == len(pages)

    lo, hi = 1, sum(pages)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
== tests
check("example", smallest_pace([30, 20, 20, 40, 10], [1, 2, 1]), 40)
check("one hour for all of it", smallest_pace([10, 10, 10], [1]), 30)
check("a day with no time", smallest_pace([5, 5], [0, 3]), 4)
check("a long chapter on a long day", smallest_pace([8, 90], [1, 10]), 9)
check("huge chapters", smallest_pace([10**12, 10**12], [1, 1]), 10**12)
== wrong
def smallest_pace(pages, hours):
    def fits(x):
        i = 0
        for h in hours:
            left = x * h
            while i < len(pages) and pages[i] <= left:
                left -= pages[i]
                i += 1
        return i == len(pages)
    lo, hi = 1, max(pages)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
== wrong
def smallest_pace(pages, hours):
    return (sum(pages) + sum(hours) - 1) // sum(hours)
== hint
Write `fits(x)` first. Walk the days, and on each one take chapters while the next still fits.
== hint
What pace surely works, even if there's a single day with a single hour?
== why
`hi = max(pages)` looks natural and is too small when there are few hours. `hi` has to be a value you can **prove** works.
@end

## The largest smallest gap

Lamps can go on posts at positions 1, 2, 4, 8 and 9. Place 3 lamps so the closest two are as far apart as possible. Ask: "can they all be at least `g` apart?" If a gap of 4 is possible, so is 3, by the same placement. To check a `g`, take the first post, then each next post that is at least `g` further on.

@viz 3 lamps, asking about different gaps
Placed lamps are green.
== draw
posts, k = [1, 2, 4, 8, 9], 3
lo, hi = 1, posts[-1] - posts[0] + 1
show(array(posts, name="posts"), vars(lamps=k), note=f"Search for the first gap that **fails**, between {lo} and {hi}. {hi} is longer than the whole row, so it surely fails.")
while lo < hi:
    g = (lo + hi) // 2
    put = [0]
    for i in range(1, len(posts)):
        if posts[i] - posts[put[-1]] >= g:
            put.append(i)
    works = len(put) >= k
    show(array(posts, name="posts", ok=put), vars(g=g, placed=len(put), lo=lo, hi=hi), note=f"With a gap of {g}, taking each post as soon as it's far enough places {len(put)} lamps: **{'enough' if works else 'too few'}**.", ask=("A gap of 3 works. Is 3 the answer?", ["not yet known, a gap of 4 might work", "yes, the first gap that works is the answer"]) if g == 3 and works else None)
    if works:
        lo = g + 1
    else:
        hi = g
show(array(posts, name="posts"), vars(first_fail=lo, answer=lo - 1), note=f"The first gap that fails is {lo}, so the answer is {lo - 1}.")
@end

Why is "as soon as possible" right? Greedy's second lamp is never further right than the second lamp of any valid placement, so its third isn't either, and so on. If anyone can fit 3, greedy can.

@code py Sensors on safe ground
A pipeline has safe stretches, given as sorted, non-overlapping `(start, end)` pairs. Sensors go at whole positions inside them, ends included. Place `k >= 2` sensors so that the smallest distance between two is as large as possible, and return that distance. There's room for all `k`, and positions reach 10**18.
== starter
def widest_gap(stretches, k):
    return 0
== solution
def widest_gap(stretches, k):
    def fits(g):
        placed, last = 0, None
        for a, b in stretches:
            x = a if last is None else max(a, last + g)
            if x <= b:
                n = (b - x) // g + 1
                placed += n
                last = x + (n - 1) * g
        return placed >= k

    lo, hi = 1, stretches[-1][1] - stretches[0][0] + 1
    while lo < hi:
        mid = (lo + hi) // 2
        if not fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo - 1
== tests
check("three separate points", widest_gap([(0, 0), (10, 10), (20, 20)], 3), 10)
check("one long stretch", widest_gap([(0, 10)], 3), 5)
check("two stretches", widest_gap([(0, 4), (10, 14)], 4), 4)
check("the gap carries over", widest_gap([(0, 6), (7, 9)], 3), 4)
check("very long", widest_gap([(0, 10**18)], 10**6 + 1), 10**12)
== wrong
def widest_gap(stretches, k):
    def fits(g):
        placed = 0
        for a, b in stretches:
            placed += (b - a) // g + 1
        return placed >= k
    lo, hi = 1, stretches[-1][1] - stretches[0][0] + 1
    while lo < hi:
        mid = (lo + hi) // 2
        if not fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo - 1
== hint
For a given gap `g`, where's the leftmost place the next sensor can go? It depends on the last sensor and on where the stretch starts.
== hint
A stretch can hold millions of sensors. Count them with one division: from the first spot `x`, there are `(b - x) // g + 1`.
== hint
Remember the position of the last one placed, because it limits the next stretch too.
== why
The check costs one step per stretch, however many sensors it places, and the search adds a factor of about 60.
@end

## The k-th smallest, by counting

Here's a grid whose rows and columns are both sorted, and you want the 10th smallest value. Ask "are there at least 10 values that are at most `v`?" That's no, then yes. Counting is quick: start bottom-left, and in each column move up past values that are too big.

@viz The 10th smallest value in a sorted grid
Highlighted cells are at most `v`.
== draw
g = [[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]]
k = 10
lo, hi = g[0][0], g[-1][-1]
show(grid(g), vars(k=k, lo=lo, hi=hi), note="Search over values from the smallest to the largest, not over cells.")
while lo < hi:
    v = (lo + hi) // 2
    row, count, inside = 3, 0, []
    for c in range(4):
        while row >= 0 and g[row][c] > v:
            row -= 1
        count += row + 1
        inside += [(r, c) for r in range(row + 1)]
    show(grid(g, hi=inside), vars(v=v, count=count, lo=lo, hi=hi), note=f"{count} values are at most {v}. " + ("That's enough, so the answer is this or smaller." if count >= k else "Too few, so the answer is bigger."), ask=("v = 13 gives a count of 13. Is 13 the answer?", ["no, a smaller value may already reach 10", "yes, the count is big enough"]) if v == 13 else None)
    if count >= k:
        hi = v
    else:
        lo = v + 1
show(grid(g, hi=[(3, 0)]), vars(answer=lo), note=f"The first value with a count of at least {k} is {lo}.")
@end

The search walks over all whole numbers, so why does it end on one that's **in** the grid? At the answer the count is at least k, and one below it isn't. The count only rises at values that are in the grid.

@code py The k-th number in a times table
The `m` by `n` multiplication table holds `i * j` for `i` from 1 to `m` and `j` from 1 to `n`. Return its k-th smallest entry, repeats counted. `m` and `n` reach 30,000, too big to build the table.
== starter
def kth(m, n, k):
    return 0
== solution
def kth(m, n, k):
    lo, hi = 1, m * n
    while lo < hi:
        v = (lo + hi) // 2
        if sum(min(v // i, n) for i in range(1, m + 1)) >= k:
            hi = v
        else:
            lo = v + 1
    return lo
== tests
check("3 by 3", [kth(3, 3, k) for k in range(1, 10)], [1, 2, 2, 3, 3, 4, 6, 6, 9])
check("2 by 3", kth(2, 3, 6), 6)
check("one row", kth(1, 5, 4), 4)
check("the last of a big table", kth(30000, 30000, 900000000), 900000000)
check("the first of a big table", kth(30000, 30000, 1), 1)
== wrong
def kth(m, n, k):
    lo, hi = 1, m * n
    while lo < hi:
        v = (lo + hi) // 2
        if sum(v // i for i in range(1, m + 1)) >= k:
            hi = v
        else:
            lo = v + 1
    return lo
== hint
In row `i` the entries are `i, 2i, 3i`, and so on. How many are at most `v`?
== hint
`v // i`, but a row has only `n` entries.
== why
One count costs O(m), and there are about log(m × n) of them.
@end

## Answers that aren't whole numbers

To cut ribbons into `k` equal pieces as long as possible, the answer can be 2.3333. With floats `lo` may never exactly equal `hi`, so halve a fixed number of times:

```py
def longest(ribbons, k):
    lo, hi = 0.0, max(ribbons)
    for _ in range(100):
        mid = (lo + hi) / 2
        if sum(int(r // mid) for r in ribbons) >= k:
            lo = mid
        else:
            hi = mid
    return lo
```

After 100 halvings the gap is far below what a float can tell apart. Compare results with a tolerance, such as within 0.000001, not with `==`.

@why Why deciding is often easier than optimising
"What's the best?" asks you to compare every possibility at once. "Is 7 enough?" fixes one number, and with that number fixed there's usually an obvious way to proceed, like filling each day. The search then pays only a factor of log(range) to turn the yes or no into the best value.
@end

@ask
? How do I spot these problems?
Look for "smallest X such that", "largest X that still", "minimise the maximum" and "maximise the minimum". Large limits on the values, such as 10**9, are another sign.
? What if I can't write a fast check?
Then this method doesn't help yet. The search only multiplies the cost of the check by log(range).
? Can lo be 0?
Only if `check(0)` makes sense. A speed of 0 would divide by zero, so start at 1.
@end

@card What must be true to binary search on the answer? :: If X works, every larger X works (or every smaller one), so the answers flip once.
@card How do you find the largest X that still works? :: Find the first X that fails and subtract 1.
@card How do you round p / s up in whole numbers? :: (p + s - 1) // s
