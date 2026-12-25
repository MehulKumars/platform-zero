---
title: The shortest winning run
pattern: Prefix sums
level: 3
core: no
lesson: dsa/prefix-sums
sig: fewest(days:int[], k:int)->int
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(n · k)
limits: up to 40,000 days; each change is between -100,000 and 100,000; k is at least 1
---
A pruning crew's bonus pot changes every day: up when they finish extra rows, down when they have to redo some. `days` lists the changes in order. The foreman wants the quickest streak that earned at least `k`. Return the length of the shortest run of **consecutive** days whose changes add up to `k` or more. If no run does, or the list is empty, return `-1`. Only the length is returned, so ties don't matter.
== cases
[3, -2, 5], 4 => 1
[2, -1, 2], 3 => 3
[1, 2], 4 => -1
[], 1 => -1
[4], 4 => 1
[-1, -2], 1 => -1
[2, -1, 2, 2, -3, 1], 4 => 2
[1, 1, 1, 1], 3 => 3
[5, -10, 2, 2, 2], 6 => 3
== notes
The last day alone earns 5.
Only all three days together reach 3.
The whole list earns 3, which is less than 4.
== hint
If you know the pot's running total after every day, what does "a run earned at least k" say about two of those totals?
== hint
You need the closest pair `start < end` with `total[end] - total[start] >= k`. An earlier start whose total is **not lower** than a later start's total can never be the better choice.
== hint
Go through the totals keeping a queue of possible starts whose totals rise from front to back. Drop from the front once a start has reached `k`, and from the back when the new total is as low or lower.
== solution
from collections import deque

def fewest(days, k):
    total = [0]
    for change in days:
        total.append(total[-1] + change)
    best = len(days) + 1
    starts = deque()
    for end, now in enumerate(total):
        while starts and now - total[starts[0]] >= k:
            best = min(best, end - starts.popleft())
        while starts and total[starts[-1]] >= now:
            starts.pop()
        starts.append(end)
    return best if best <= len(days) else -1
== brute
def fewest(days, k):
    n = len(days)
    return min((j - i for i in range(n) for j in range(i + 1, n + 1) if sum(days[i:j]) >= k), default=-1)
== gen
def gen(rng, n): return [[rng.randint(-5, 5) for _ in range(rng.randint(0, n + 3))], rng.randint(1, 10)]
def big(rng): return [[rng.randint(-100, 100) for _ in range(40000)], 10 ** 9]
== slow
def fewest(days, k):
    best = -1
    for i in range(len(days)):
        s = 0
        for j in range(i, len(days)):
            s += days[j]
            if s >= k:
                if best < 0 or j - i + 1 < best: best = j - i + 1
                break
    return best
== wrong
def fewest(days, k):
    best, s, left = len(days) + 1, 0, 0
    for i, x in enumerate(days):
        s += x
        while left <= i and s >= k:
            best = min(best, i - left + 1)
            s -= days[left]
            left += 1
    return best if best <= len(days) else -1
== approach
Trying every start and adding forward until the sum reaches `k` re-adds the same days for every start: O(n²). A sliding window fails too, because a loss inside the window means dropping days from the left can raise the sum.

Use running totals: `total[i]` is the sum of the first `i` changes. A run from `start` to `end` earned `total[end] - total[start]`. So you want the closest pair of totals that differ by at least `k`.

Scan the ends in order and keep the starts still worth trying.

1. If the current total is at least `k` above the oldest kept start, record the length and drop that start. Any later end would make a longer run with it. Repeat.
2. Drop newer starts whose total is **not below** the current one. The current position is later (shorter runs) and no higher (easier to reach `k` from), so it beats them in every way.
3. Add the current position.

After step 2 the kept totals rise from front to back. So if the front one isn't `k` below, none behind it is, and step 1 can stop.

Each position enters and leaves the queue at most once: O(n) time, O(n) space.
== pitfalls
Using an ordinary sliding window. On `[3, -2, 5]` with `k = 4` it answers 3, although the last day alone is enough.
Leaving out the total 0 before the first day. `[4]` with `k = 4` then finds no run.
Checking only the front start once. Several old starts can qualify at the same end, and a later one gives the shorter run.
Returning 0 or `len(days) + 1` when nothing reaches `k`. `[1, 2]` with `k = 4` must give `-1`.
== follow
What if no day is ever negative?
Then the running totals never fall, and an ordinary window works: add the new day, and while the sum without the oldest day is still at least `k`, drop that day. Removing a day can't raise the sum, so you never need to go back. It takes O(n) time and O(1) space.
== draw
from collections import deque
days = [2, -1, 2, 2, -3, 4]; k = 4
total = [0]
for c in days: total.append(total[-1] + c)
starts = deque(); best = len(days) + 1
def view(end=None, extra=()):
    return [array(total, name="running total", hi=end, ok=list(starts), **dict(extra)), queue(list(starts), name="starts (positions)"), vars(k=k, best=best if best <= len(days) else "none")]
show(6, array(days, name="days"), array(total, name="running total"), vars(k=k), note="`total[i]` is the pot's change over the first `i` days. A run earns the difference of two totals, so look for the closest two that differ by 4 or more.")
for end, now in enumerate(total):
    while starts and now - total[starts[0]] >= k:
        s = starts.popleft(); best = min(best, end - s)
        show(12, *view(end), note=f"{now} - {total[s]} is at least {k}: days {s + 1} to {end} form a run of length {end - s}. Position {s} leaves, since a later end could only make a longer run with it.")
    while starts and total[starts[-1]] >= now:
        s = starts.pop()
        show(14, *view(end), note=f"Position {s} has total {total[s]}, not below {now}. Position {end} is later and no higher, so it's the better start in every case.", ask=("The new total is 1 and position 1 holds 2. Can position 1 still give the shortest run?", ["no, the new position beats it", "yes, it has been waiting longer"]) if s == 1 else None)
    starts.append(end)
    show(15, *view(end), note=f"Add position {end} (total {now}). From front to back the kept totals rise.")
show(16, array(days, name="days", ok=len(days) - 1), vars(best=best), note=f"The shortest run has length {best}: the last day earned 4 on its own.")
