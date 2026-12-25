---
title: The quiet printer
pattern: Binary search
level: 2
core: yes
lesson: dsa/search-the-answer
sig: slowest_speed(batches:int[], minutes:int)->int
time: O(n log m)
space: O(1)
decoys: O(n · m), O(n log n), O(log m)
limits: up to 1,000 batches of 1 to 1,000,000,000 leaflets; number of batches ≤ minutes ≤ 1,000,000,000,000; m is the largest batch
---
A printer must finish several leaflet batches before a shop opens in `minutes` minutes. It runs at a whole number of leaflets per minute, and slower is quieter. It prints one batch at a time, in any order. When a batch ends partway through a minute, the rest of that minute is spent changing paper, so the next batch starts on a fresh minute. Return the lowest speed, at least 1, that finishes every batch in time. With no batches, return 0.
== cases
[30, 11, 23, 4, 20], 5 => 30
[30, 11, 23, 4, 20], 8 => 15
[], 10 => 0
[10], 3
[1], 1
[5, 5, 5], 1000
[900], 2
[7, 7], 3
== notes
Five batches in five minutes means each gets one minute, so the speed must cover the largest.
At 15 the batches take 2, 1, 2, 1 and 2 minutes, 8 in all. At 14 they take 9.
There is nothing to print.
== hint
If someone tells you a speed, how would you check whether it's fast enough?
== hint
If a speed finishes in time, every higher speed does too. So the speeds read "too slow" up to some point and "fast enough" from there on.
== hint
Binary search between 1 and the largest batch. For each speed tried, add up every batch divided by the speed, rounded up, and compare with `minutes`.
== solution
def slowest_speed(batches, minutes):
    if not batches:
        return 0
    lo, hi = 1, max(batches)
    while lo < hi:
        mid = (lo + hi) // 2
        needed = sum((b + mid - 1) // mid for b in batches)
        if needed <= minutes:
            hi = mid
        else:
            lo = mid + 1
    return lo
== brute
def slowest_speed(batches, minutes):
    if not batches: return 0
    speed = 1
    while True:
        used = 0
        for b in batches:
            left = b
            while left > 0:
                left -= speed
                used += 1
        if used <= minutes: return speed
        speed += 1
== gen
def gen(rng, n):
    xs = [rng.randint(1, rng.choice([4, 40])) for _ in range(n - 1)]; return [xs, len(xs) + rng.randint(0, 2 * len(xs) + 3)]
def big(rng): return [[rng.randint(500000000, 1000000000) for _ in range(1000)], 2000]
== slow
def slowest_speed(batches, minutes):
    speed = 1
    while sum((b + speed - 1) // speed for b in batches) > minutes:
        speed += 1
    return speed
== wrong
def slowest_speed(batches, minutes):
    return -(-sum(batches) // minutes) if batches else 0
== wrong
def slowest_speed(batches, minutes):
    if not batches: return 0
    lo, hi = 1, max(batches)
    while lo < hi:
        mid = (lo + hi) // 2
        if sum(b // mid for b in batches) <= minutes: hi = mid
        else: lo = mid + 1
    return lo
== approach
There's no formula to hand: dividing all the leaflets by the minutes ignores the paper changes. The first working idea is to try speed 1, then 2, then 3, until one finishes in time. Each try is a quick sum, but with batches near a billion you may try hundreds of millions of speeds.

Look at what those tries say. A faster printer never needs more minutes for any batch. So once a speed is fast enough, every higher speed is too. Along the speeds the answers go no, no, no, yes, yes, yes, and you want the first yes. That is what binary search finds, even though there's no list here: you search the range of possible answers.

1. The lowest possible speed is 1. The largest batch is always enough, since each batch then takes one minute and there are at least as many minutes as batches.
2. Try the middle speed. It needs the sum of `ceil(batch / speed)` minutes.
3. If that fits, keep this speed and everything below it. Otherwise discard it and everything below.
4. Stop when one speed is left.

Each try costs O(n), and halving m speeds takes about log m tries, so O(n log m), with O(1) extra space.
== pitfalls
Round **each batch** up. `sum(batches) / minutes` says speed 18 for `[30, 11, 23, 4, 20], 5`, but the answer is 30.
Rounding down is wrong too: `[10], 3` needs speed 4, because 3 would take 4 minutes.
When the speed fits, set `hi = mid`, not `mid - 1`: `mid` may be the answer.
Start `lo` at 1. A speed of 0 divides by zero.
== follow
The batches must be split between two identical printers, each batch on one printer. Can you still search the speed?
Yes, "fast enough" is still no then yes. The check gets harder: you must split the per-batch minutes into two groups that each fit, a subset sum problem. The search stays the same and only the test changes.
== follow
Why not work the answer out from the total?
The total gives a lower bound, `ceil(total / minutes)`, which you may use as `lo`. The true answer can be far above it because of the rounding, so a search is still needed.
== draw
batches, minutes = [30, 11, 23, 4, 20], 8
lo, hi = 1, max(batches)
show(4, array(batches, name="batches"), vars(lo=lo, hi=hi, minutes=minutes), note=f"The answer is a speed from 1 to {hi}. At {hi} every batch takes one minute, so that certainly works.")
asked = 0
while lo < hi:
    mid = (lo + hi) // 2
    each = [(b + mid - 1) // mid for b in batches]
    needed = sum(each)
    fits = needed <= minutes
    asked += 1
    show(7, array(batches, name="batches"), array(each, name=f"minutes at speed {mid}", index=False), vars(lo=lo, hi=hi, mid=mid, needed=needed), note=f"Try speed {mid}. Each batch is divided by {mid} and rounded up, {needed} minutes in all.", ask=(f"{needed} minutes are needed and {minutes} are there. Which speeds remain?", [f"{mid} and below", f"above {mid}"] if fits else [f"above {mid}", f"{mid} and below"]) if asked <= 2 else None)
    if fits:
        hi = mid
        show(9, vars(lo=lo, hi=hi), note=f"Speed {mid} is fast enough. It stays, and faster speeds are no longer interesting: `hi = {hi}`.")
    else:
        lo = mid + 1
        show(11, vars(lo=lo, hi=hi), note=f"Speed {mid} is too slow, and so is every speed below it: `lo = {lo}`.")
show(12, array(batches, name="batches"), vars(answer=lo), note=f"One speed is left. {lo} is the slowest that finishes within {minutes} minutes.")
