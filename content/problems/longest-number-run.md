---
title: Longest run of seat numbers
pattern: Hashing
level: 2
core: yes
lesson: dsa/hashing
sig: longest_run(seats:int[])->int
time: O(n)
space: O(n)
decoys: O(n log n), O(n²), O(1)
limits: up to 20,000 seats; numbers may repeat and may be negative
---
A theatre's system lists the numbers of the free seats in no particular order, sometimes with a seat listed twice. A group wants to sit on consecutive numbers. Return the length of the longest run of consecutive numbers that are all free. `[9, 1, 8, 2, 7]` contains 7, 8 and 9, so the answer is 3. A repeated number counts once, and an empty list gives 0. Aim for O(n).
== cases
[9, 1, 8, 2, 7] => 3
[] => 0
[1, 2, 2, 3] => 3
[5]
== notes
7, 8 and 9 are all free, and so are 1 and 2. The longer run has 3 seats.
No seats, so no run.
The repeated 2 counts once: 1, 2, 3.
== hint
In a block of free seats such as 7, 8, 9, which seat would you want to start counting from, and how can you recognise it?
== hint
`x` begins a run only if `x - 1` isn't free. Every other seat is in the middle of a run that gets counted from its beginning.
== hint
Put all seats in a set. From each seat without a left neighbour, count upwards while the next number is in the set, and keep the longest count.
== solution
def longest_run(seats):
    have = set(seats)
    best = 0
    for x in have:
        if x - 1 not in have:
            end = x
            while end + 1 in have:
                end += 1
            best = max(best, end - x + 1)
    return best
== brute
def longest_run(seats):
    s = sorted(set(seats)); best = cur = 0; prev = None
    for x in s:
        cur = cur + 1 if prev is not None and x == prev + 1 else 1
        best = max(best, cur); prev = x
    return best
== gen
def gen(rng, n): return [[rng.randint(-6, 8) for _ in range(rng.randint(0, n + 4))]]
def big(rng):
    xs = list(range(20000)); rng.shuffle(xs); return [xs]
== slow
def longest_run(seats):
    best = 0
    have = set(seats)
    for x in seats:
        end = x
        while end + 1 in have:
            end += 1
        best = max(best, end - x + 1)
    return best
== approach
The natural first try is to start at every seat and count upwards while the next number is free. In the run 1, 2, 3, 4 it counts 1 to 4, then 2 to 4, then 3 to 4: the same seats again and again. On one long run that's O(n²), even with a set for the lookups.

All those later counts are pointless, because a count that starts in the middle of a run is always shorter than the one from its beginning. A seat `x` is a beginning exactly when `x - 1` isn't free, and a set answers that in one step.

1. Put every seat number into a set, which also drops repeats.
2. For each number in the set, skip it if `x - 1` is in the set.
3. Otherwise count upwards while the next number is in the set.
4. Keep the longest length seen.

Every run has exactly one beginning, so each run is counted once, in full.

The loop inside a loop looks quadratic, but the inner one only walks through the run that starts at `x`, and runs don't overlap. All the inner steps together are at most `n`. With one set lookup per number for the beginning test, the time is O(n) on average. The set takes O(n) space.

Sorting and scanning also works, in O(n log n).
== pitfalls
Counting from every seat is O(n²) when all 20,000 numbers form one run.

Looping over the list instead of the set repeats a whole count for each copy of a start: many 1s followed by 2, 3, 4 and so on is slow again.

Sorting without removing repeats breaks the run: `[1, 2, 2, 3]` has a run of 3.

The empty list gives 0, so don't take a `max` of nothing.
== follow
Seats become free one at a time, and you need the longest run after each.
Store the run length at both ends of every run. A new seat reads the lengths ending just before it and starting just after it, adds 1, and writes the total at the two new ends. Each update is O(1) on average, and seats seen before are ignored.
== follow
Return the first and last seat of the longest run, choosing the lowest one on a tie.
When a count finishes, compare its length with the best and remember the start. Replace it on a longer run, or on an equal length with a smaller start. The set has no useful order, so the tie test has to be explicit.
== draw
seats = [9, 1, 8, 2, 7, 2, 10]
have = set(seats)
best = 0
order = sorted(have)
show(2, array(seats, name="seats"), array(order, name="the set, drawn in order", index=False), vars(best=best), note="The set drops the second 2. It's drawn sorted to make the runs visible, but the program never sorts it.")
for x in [8, 1, 9, 2, 7, 10]:
    k = order.index(x)
    start = x - 1 not in have
    show(5, array(order, name="the set", hi=k, index=False), vars(x=x, best=best), note=f"Is {x - 1} free? " + (f"No, so {x} begins a run." if start else f"Yes, so {x} is inside a run that another seat begins."), ask=("Do we count from here?", ["yes", "no, skip it"] if start else ["no, skip it", "yes"]) if x in (8, 7) else None)
    if not start:
        continue
    end = x
    while end + 1 in have:
        end += 1
        show(8, array(order, name="the set", hi=order.index(end), ok=range(k, order.index(end)), index=False), vars(x=x, end=end, best=best), note=f"{end} is free too, so the run reaches {end}.")
    best = max(best, end - x + 1)
    show(9, array(order, name="the set", ok=range(k, order.index(end) + 1), index=False), vars(x=x, end=end, best=best), note=f"The run from {x} to {end} has {end - x + 1} seat(s). The best so far is {best}.")
