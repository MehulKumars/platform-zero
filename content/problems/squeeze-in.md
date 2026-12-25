---
title: Squeeze in a booking
pattern: Intervals
level: 2
core: yes
lesson: dsa/greedy-intervals
sig: squeeze(booked:int[][], new:int[])->int[][]
time: O(n)
space: O(n)
decoys: O(n log n), O(n²), O(log n)
limits: up to 10,000 bookings, sorted, with a gap between neighbours; start < end
---
A hall's diary lists its bookings as `[start, end]`, sorted by start, and no two overlap or touch. A new booking `new` comes in from the same club, so it is added even if it clashes: every booking it overlaps or touches is combined with it into one longer booking. One that starts exactly when another ends counts as touching. Return the new diary, sorted by start. The old diary may be empty.
== cases
[[1, 3], [6, 9]], [2, 5] => [[1, 5], [6, 9]]
[], [4, 8] => [[4, 8]]
[[1, 2], [5, 6]], [3, 4] => [[1, 2], [3, 4], [5, 6]]
[[1, 9]], [2, 3]
[[1, 3], [5, 7], [9, 11]], [3, 9]
[[5, 6]], [1, 2]
== notes
2 to 5 overlaps 1 to 3, so they become 1 to 5.
The diary is empty, so the new booking is all there is.
It fits in the gap and touches neither neighbour.
== hint
Where can an old booking sit compared with the new one? How many different places are there?
== hint
Each old booking ends before the new one starts, starts after it ends, or overlaps or touches it. The last kind gets absorbed, which can make the new one longer.
== hint
Keep two lists, `before` and `after`, plus the start and end of the growing booking.
== solution
def squeeze(booked, new):
    before, after = [], []
    lo, hi = new
    for a, b in booked:
        if b < lo:
            before.append([a, b])
        elif a > hi:
            after.append([a, b])
        else:
            lo, hi = min(lo, a), max(hi, b)
    return before + [[lo, hi]] + after
== brute
def squeeze(booked, new):
    out = []
    for a, b in sorted(booked + [new]):
        if out and a <= out[-1][1]: out[-1][1] = max(out[-1][1], b)
        else: out.append([a, b])
    return out
== gen
def gen(rng, n):
    p = sorted(rng.sample(range(40), 2 * n)); a = rng.randint(0, 40); return [[[p[i], p[i + 1]] for i in range(0, 2 * n, 2)], [a, a + rng.randint(1, 9)]]
== wrong
def squeeze(booked, new):
    before, after = [], []
    lo, hi = new
    for a, b in booked:
        if b < new[0]:
            before.append([a, b])
        elif a > new[1]:
            after.append([a, b])
        else:
            lo, hi = min(new[0], a), max(new[1], b)
    return before + [[lo, hi]] + after
== approach
You could append the new booking, sort, and merge everything. That's correct and costs O(n log n), but it sorts a list that was already sorted and may re-check every pair of neighbours that you know are apart.

Only the new booking can cause a change. Compare each old one with it, and there are three cases:

1. It ends before the new one starts (`b < lo`). It stays as it is, in front.
2. It starts after the new one ends (`a > hi`). It stays as it is, behind.
3. Otherwise they overlap or touch. Absorb it: take the smaller start and the larger end.

In case 3 the new booking grows, so later comparisons use `lo` and `hi`, not the original numbers. Growth can't upset earlier decisions: a booking put in `before` ended short of `lo`, and it also ends before the start of any booking absorbed later, because the diary has gaps between neighbours.

Glue the three parts together and the result is sorted, with no sorting step.

Each booking is looked at once, so O(n) time. The new list takes O(n) space.
== pitfalls
Comparing with the original booking when working out the new ends. In `[[1, 3], [5, 7], [9, 11]]` with `[3, 9]`, each absorbed booking must build on `lo` and `hi`, or the start 1 is lost and the answer isn't `[[1, 11]]`.
== pitfalls
Using `<=` and `>=` for the outside cases. `[1, 3]` touches `[3, 9]` and has to be combined with it.
== pitfalls
Assigning the old booking's ends to the new one. In `[[1, 9]]` with `[2, 3]` the new one sits inside, so take `min` and `max`.
== follow
The diary is huge and you only need to know how many bookings the new one would absorb.
Because the diary is sorted and has no overlaps, both the starts and the ends are increasing. Binary search for the first booking whose end is at least `lo` and the first whose start is greater than `hi`. The difference of the two positions is the answer, in O(log n).
== draw
booked = [[1, 3], [5, 7], [8, 10], [12, 14], [17, 19]]; new = [6, 13]
before, after = [], []
lo, hi = new
def pic(i=None, **kw): return [spans(booked, hi=i, name="diary"), spans([(lo, hi)], name="new booking", **kw)]
show(3, *pic(), note="The new booking is 6 to 13. Old bookings can be left of it, right of it, or hit by it.")
for i, (a, b) in enumerate(booked):
    ask = None
    if i == 2: ask = ("The new booking has grown to 5 to 13. What happens with 8 to 10?", ["it is absorbed and nothing changes", "it goes to before", "it goes to after"])
    if b < lo:
        before.append([a, b]); show(6, *pic(i), vars(before=str(before)), note=f"{a} to {b} ends before {lo}, so it keeps its place in front.")
    elif a > hi:
        after.append([a, b]); show(8, *pic(i), vars(after=str(after)), note=f"{a} to {b} starts after {hi}, so it stays behind.")
    else:
        olo, ohi = lo, hi; lo, hi = min(lo, a), max(hi, b)
        show(10, *pic(i), vars(lo=lo, hi=hi), note=f"{a} to {b} meets {olo} to {ohi}, so they become one booking, {lo} to {hi}.", ask=ask)
out_ = before + [[lo, hi]] + after
show(11, spans(out_, ok=len(before), name="diary"), note="Before, then the grown booking, then after. The order is already right, so nothing needs sorting.")
