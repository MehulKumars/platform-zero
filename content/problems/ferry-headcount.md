---
title: Seats on the shuttle
pattern: Prefix sums
level: 2
core: yes
lesson: dsa/prefix-sums
sig: fits(groups:int[][], seats:int)->bool
time: O(n + L)
space: O(L)
decoys: O(n · L), O(n²), O(L²)
limits: up to 20,000 groups; stops are numbered 0 to 100,000; L is the highest stop used
---
A shuttle drives past numbered stops in order, from stop 0 onwards. Each booking is `[people, on, off]`: that many people board at stop `on` and leave at stop `off`, with `on < off`. At any stop, those leaving get out before those boarding get in. Bookings come in no particular order. Return `true` if the number aboard never goes above `seats`, and `false` otherwise. With no bookings, return `true`.
== cases
[[2, 1, 5], [3, 3, 7]], 4 => false
[[2, 1, 3], [3, 3, 7]], 3 => true
[], 1 => true
[[4, 0, 2]], 3 => false
[[3, 0, 5]], 3 => true
[[2, 0, 4], [2, 0, 4]], 3 => false
[[1, 5, 6], [2, 0, 1], [2, 1, 2]], 2 => true
[[1, 0, 3], [5, 2, 9]], 5 => false
== notes
From stop 3 to stop 5 both groups are aboard: 5 people for 4 seats.
The first group leaves at stop 3 before the second boards there.
Nobody rides, so the seats are never exceeded.
== hint
Between two stops, can the number aboard change? Where exactly does it change?
== hint
A booking changes the headcount in two places only: `+people` at `on` and `-people` at `off`. The headcount at a stop is the sum of all changes up to and including it.
== hint
Keep a list with one slot per stop, add both changes for every booking, then walk the stops with a running total and compare it with `seats`.
== solution
def fits(groups, seats):
    last = 0
    for people, on, off in groups:
        last = max(last, off)
    change = [0] * (last + 1)
    for people, on, off in groups:
        change[on] += people
        change[off] -= people
    aboard = 0
    for delta in change:
        aboard += delta
        if aboard > seats:
            return False
    return True
== brute
def fits(groups, seats):
    last = max((off for _, _, off in groups), default=0)
    return all(sum(p for p, on, off in groups if on <= stop < off) <= seats for stop in range(last))
== gen
def gen(rng, n):
    groups = []
    for _ in range(rng.randint(0, n)):
        on = rng.randint(0, 6)
        groups.append([rng.randint(1, 4), on, on + rng.randint(1, 5)])
    return [groups, rng.randint(1, 9)]
def big(rng): return [[[1, rng.randint(0, 100), rng.randint(99900, 100000)] for _ in range(20000)], 20000]
== slow
def fits(groups, seats):
    load = {}
    for people, on, off in groups:
        for stop in range(on, off):
            load[stop] = load.get(stop, 0) + people
            if load[stop] > seats: return False
    return True
== approach
The direct way is to keep a count for every stop and, for each booking, add its people to every stop it rides through. A group travelling from stop 2 to stop 90,000 costs nearly 90,000 additions, and the next long booking walks over the same stops again. That's up to n × L work.

Look at what a booking does to the number aboard as the shuttle drives. It jumps up at `on`, stays the same, and drops at `off`. Nothing happens in between, so there's nothing to record in between.

So store the **changes** instead of the counts:

1. For each booking, add `people` to `change[on]` and subtract it from `change[off]`.
2. Walk the stops in order with `aboard` as a running total of the changes.
3. If `aboard` ever exceeds `seats`, return `false`.

The running total at a stop includes every group that has boarded and not yet left, which is exactly who's aboard. People leaving and boarding at the same stop are summed in one slot, so they're never counted together.

Each booking costs two updates and the walk visits each stop once: O(n + L) time and O(L) space.
== pitfalls
Counting a group as aboard at its `off` stop. `[[2, 1, 3], [3, 3, 7]]` with 3 seats fits, but that mistake sees 5 people at stop 3.
Writing `>=` instead of `>`. `[[3, 0, 5]]` with 3 seats is exactly full, and that's allowed.
Adding up the bookings in the order given and checking after each one. `[[1, 5, 6], [2, 0, 1], [2, 1, 2]]` has 5 people in total but never more than 2 at once.
== follow
The stops are positions up to a billion, but there are still only 20,000 bookings. What changes?
A list with a billion slots is too big, and almost all of it would be zero. Make two events per booking, `(on, +people)` and `(off, -people)`, sort them by stop with departures first at equal stops, and keep the same running total. The time becomes O(n log n) and no longer depends on the size of the stop numbers.
== draw
groups = [[2, 1, 4], [3, 2, 6], [1, 4, 7], [2, 6, 8]]; seats = 5
last = max(g[2] for g in groups); change = [0] * (last + 1)
rides = spans([(on, off, f"{p}") for p, on, off in groups], name="bookings (label = people)")
show(5, rides, array(change, name="change at each stop"), vars(seats=seats), note=f"The highest stop used is {last}, so make one slot for each stop from 0 to {last}.")
for k, (p, on, off) in enumerate(groups):
    change[on] += p; change[off] -= p
    show(7, spans([(a, b, f"{q}") for q, a, b in groups], hi=k, name="bookings (label = people)"), array(change, name="change at each stop", hi=[on, off]), note=f"{p} board at stop {on} and leave at stop {off}: +{p} and -{p}. The stops in between stay untouched.")
aboard = 0
for stop, delta in enumerate(change):
    aboard += delta
    show(11, array(change, name="change at each stop", hi=stop, ok=range(stop)), vars(stop=stop, aboard=aboard, seats=seats), note=f"Stop {stop}: the change is {delta:+d}, so {aboard} are aboard. " + ("That's every seat, which is still allowed." if aboard == seats else "That fits."), ask=("How many are aboard after stop 4?", ["4", "6"]) if stop == 3 else None)
show(14, array(change, name="change at each stop", ok=range(last + 1)), note="The count never went above 5, so the answer is `true`.")
