---
title: Berths at the harbour
pattern: Intervals
level: 2
core: yes
lesson: dsa/greedy-intervals
sig: berths(boats:int[][])->int
time: O(n log n)
space: O(n)
decoys: O(n²), O(n), O(log n)
limits: up to 10,000 boats; 0 ≤ arrive < leave
---
A small harbour knows tomorrow's visitors. Each boat is `[arrive, leave]` in minutes after midnight, listed in no particular order. A boat needs one berth for its whole stay, and none may wait outside. A berth freed at some minute can be taken by a boat arriving at that same minute. Return the fewest berths the harbour needs. With no boats, return 0.
== cases
[[60, 180], [90, 120], [130, 200], [200, 240]] => 2
[[10, 20], [20, 30]] => 1
[] => 0
[[0, 100], [10, 20], [30, 40]]
[[5, 9], [5, 9], [5, 9]]
[[30, 40], [0, 10]]
== notes
At most two boats are ever in at once, for example at minute 100.
The first boat leaves as the second arrives.
No boats need no berths.
== hint
At which moments can the number of boats in the harbour go up?
== hint
The answer is the largest number of boats present at once. For counting, it doesn't matter **which** boat leaves, only how many have left.
== hint
Sort the arrival times and the departure times separately. At each arrival, count off every departure that has happened by then.
== solution
def berths(boats):
    arrivals = sorted(a for a, _ in boats)
    departures = sorted(d for _, d in boats)
    used = best = gone = 0
    for t in arrivals:
        while departures[gone] <= t:
            gone += 1
            used -= 1
        used += 1
        best = max(best, used)
    return best
== brute
def berths(boats):
    return max((sum(a <= t < d for a, d in boats) for t in range(60)), default=0) if all(d < 60 for _, d in boats) else max((sum(a <= t < d for a, d in boats) for t, _ in boats), default=0)
== gen
def gen(rng, n):
    out = []
    for _ in range(n):
        a = rng.randint(0, 30); out.append([a, a + rng.randint(1, 10)])
    return [out]
def big(rng):
    out = [[i, 20000 + i] for i in range(10000)]; rng.shuffle(out); return [out]
== slow
def berths(boats):
    best = 0
    for t, _ in boats:
        here = 0
        for a, d in boats:
            if a <= t and t < d:
                here += 1
        if here > best:
            best = here
    return best
== wrong
def berths(boats):
    boats.sort()
    best = 0
    for i, (a, d) in enumerate(boats):
        best = max(best, 1 + sum(x < d and y > a for j, (x, y) in enumerate(boats) if j != i))
    return best
== wrong
def berths(boats):
    events = sorted([(a, 1) for a, _ in boats] + [(d, -1) for _, d in boats], key=lambda e: (e[0], -e[1]))
    used = best = 0
    for _, step in events:
        used += step
        best = max(best, used)
    return best
== approach
Whatever the plan, you need at least as many berths as there are boats in at the busiest moment. That many is also enough: give each arriving boat any free berth, and one exists, because the others present are fewer than the total.

So find the busiest moment. The count only rises when a boat arrives, so you only need to look at arrival times. Counting everyone present at each one costs O(n²), and it counts the same boats again and again.

Keep a running count instead. Walking forward in time, it goes up by one at an arrival and down by one at a departure. Which boat left makes no difference to the count, so the pairs can be pulled apart: sort all arrivals, and sort all departures.

For each arrival at time `t`:

1. While the earliest departure not yet counted is at or before `t`, count it off.
2. Add the new boat.
3. Update the largest count.

Each departure is counted off once, so the walk is O(n). The two sorts cost O(n log n) and two lists of n times take O(n) space.
== pitfalls
Counting how many boats overlap one boat. In `[[0, 100], [10, 20], [30, 40]]` the long boat meets two others, but they're never in together: the answer is 2.
== pitfalls
Handling an arrival before a departure at the same minute. `[[10, 20], [20, 30]]` needs 1 berth, so use `<=`.
== follow
Say which berth each boat gets.
Sort the boats by arrival and keep a min-heap of `(leave time, berth number)`. If the top has left by the new arrival, reuse its berth, and otherwise open a new one. It's still O(n log n).
== draw
boats = [[1, 6], [2, 4], [3, 8], [4, 7], [8, 10]]
arrivals = sorted(a for a, _ in boats); departures = sorted(d for _, d in boats)
used = best = gone = 0
show(1, spans(boats, name="stays"), note="Five boats. We want the most that are ever in at the same time.")
show(3, array(arrivals, name="arrivals"), array(departures, name="departures"), note="Sorted apart. For a head count it doesn't matter which boat leaves at which time.")
for k, t in enumerate(arrivals):
    while departures[gone] <= t:
        d = departures[gone]; gone += 1; used -= 1
        ask = ("The next arrival is at 4 and the earliest departure still to count is also 4. Is a new berth needed?", ["no, the freed one is reused", "yes, a fourth one"]) if d == 4 else None
        show(8, array(arrivals, name="arrivals", i=k), array(departures, name="departures", dim=range(gone)), vars(used=used, best=best), note=f"A boat left at {d}, by the arrival at {t}, so its berth is free again.", ask=ask)
    used += 1; best = max(best, used)
    show(10, array(arrivals, name="arrivals", i=k), array(departures, name="departures", dim=range(gone)), vars(used=used, best=best), note=f"The boat arriving at {t} ties up, making {used} in the harbour. The busiest so far is {best}.")
show(11, spans(boats, name="stays"), vars(best=best), note=f"The harbour needs {best} berths.")
