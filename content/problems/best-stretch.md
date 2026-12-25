---
title: The best run of days
pattern: Greedy
level: 2
core: yes
lesson: dsa/greedy-intervals
sig: best_run(takings:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n³), O(n log n)
limits: up to 40,000 days; each result is from -1,000 to 1,000
---
A kayak hire stall writes down each day's result: money made, or a negative number on days when repairs and wages cost more than came in. The owner wants to show a lender the best run of consecutive days. Return the largest total of any such run. A run has at least one day, so if every day lost money the answer is the smallest loss. If there are no days at all, return 0.
== cases
[3, -5, 4, -1, 6, -8, 2] => 9
[-4, -2, -7] => -2
[] => 0
[5]
[5, -1, 5]
[8, -20, 3]
== notes
The run 4, -1, 6 makes 9.
Every run loses money, and the single day -2 loses least.
With no days there is nothing to add up.
== hint
Fix the day a run ends on. What choices are there for where it begins?
== hint
The best run ending today is either today alone, or today added to the best run ending yesterday. Nothing else can win.
== hint
Carry two numbers along the list: the best total of a run that ends here, and the best total seen anywhere.
== solution
def best_run(takings):
    if not takings:
        return 0
    best = ending = takings[0]
    for i in range(1, len(takings)):
        ending = max(takings[i], ending + takings[i])
        best = max(best, ending)
    return best
== brute
def best_run(takings):
    n = len(takings)
    return max((sum(takings[a:b]) for a in range(n) for b in range(a + 1, n + 1)), default=0)
== gen
def gen(rng, n): return [[rng.randint(-6, 6) for _ in range(n)]]
def big(rng): return [[rng.randint(-1000, 1000) for _ in range(40000)]]
== slow
def best_run(takings):
    best = takings[0]
    for a in range(len(takings)):
        total = 0
        for b in range(a, len(takings)):
            total += takings[b]
            if total > best:
                best = total
    return best
== wrong
def best_run(takings):
    best = total = 0
    for x in takings:
        total = max(0, total + x)
        best = max(best, total)
    return best
== wrong
def best_run(takings):
    return sum(x for x in takings if x > 0)
== approach
Most people start by trying every first and last day and adding up what's between. Even with a running sum that's O(n²), because the run from day 1 to day 9 and the run from day 2 to day 9 add up almost the same numbers.

Ask a narrower question: what is the best total of a run that **ends** on today? Such a run is either today alone, or a run that ended yesterday with today added. If you're extending, you want the best of yesterday's runs, since today adds the same amount to each. So:

`ending = max(today, ending + today)`

This says: keep the past only while it adds something. A past total below zero makes any run worse, so you drop it and start fresh today. No later day can want it back, for the same reason.

The answer is the largest `ending` over all days, because the best run has to end somewhere.

1. Set both numbers to the first day.
2. For each later day, update `ending`, then `best`.

One pass gives O(n) time. Only two totals are stored, so O(1) space.
== pitfalls
Starting both totals at 0 answers 0 for `[-4, -2, -7]`, which is a run with no days in it. Start from the first day.
== pitfalls
Returning `ending` in place of `best`. In `[8, -20, 3]` the run ending on the last day makes 3, but the best was 8.
== pitfalls
Dropping the past at every loss. In `[5, -1, 5]` the loss is worth carrying, because what came before it is still positive: the answer is 9.
== follow
Also report which days the best run covers.
Remember where the current run began: move that mark to today whenever you start fresh. When `best` improves, save the mark and today as the answer's two ends. The time and space don't change.
== draw
takings = [3, -5, 4, -1, 6, -8, 2]
best = ending = takings[0]; start = 0; lo = hi = 0
show(4, array(takings, i=0, window=(0, 0)), vars(ending=ending, best=best), note="The only run ending on day 0 is that day, so both totals start there and not at 0.")
for i in range(1, len(takings)):
    x = takings[i]; joined = ending + x
    ask = None
    if i == 2: ask = ("The run ending yesterday totals -2 and today made 4. What should the run ending today be?", ["4, starting today", "2, keeping yesterday"])
    if i == 4: ask = ("The past totals 3 and today made 6. Extend or start again?", ["extend, giving 9", "start again, giving 6"])
    if x >= joined: start = i
    ending = max(x, joined)
    show(6, array(takings, i=i, window=(start, i)), vars(ending=ending, best=best), note=(f"Today alone, {x}, is at least as good as {joined}: the past would only drag it down, so the run starts here." if start == i else f"Adding today to the past gives {joined}, more than {x} alone, so the run grows."), ask=ask)
    if ending > best:
        best = ending; lo, hi = start, i
        show(7, array(takings, window=(lo, hi), ok=range(lo, hi + 1)), vars(ending=ending, best=best), note=f"This beats every run seen before, so `best` becomes {best}.")
show(8, array(takings, ok=range(lo, hi + 1)), vars(best=best), note=f"Every possible last day has been considered, so {best} is the best run.")
