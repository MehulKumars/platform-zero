---
title: Waiting for higher water
pattern: Monotonic stack and queue
level: 1
core: yes
lesson: dsa/monotonic-stack
sig: wait(levels:int[])->int[]
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(1)
limits: up to 40,000 readings; a reading can be negative
---
A river gauge is read once a day, in centimetres above or below a mark. For each day, the warden wants to know how many days passed until the gauge next read **strictly higher** than on that day. An equal reading doesn't count. Return one number per day, in order. Use 0 for a day after which the river never read higher. With no readings, return an empty list.
== cases
[3, 1, 2, 5, 4] => [3, 1, 1, 0, 0]
[2, 2, 3] => [2, 1, 0]
[] => []
[5, 4, 3] => [0, 0, 0]
[1, 2, 3] => [1, 1, 0]
[-1, -3, -2, 0] => [3, 1, 1, 0]
[7] => [0]
== notes
Day 0 reads 3 and the first higher reading is 5, three days later.
The first 2 isn't beaten by the second 2, only by the 3.
No days, no answers.
== hint
Turn it around: when today's reading arrives, which earlier days have just got their answer?
== hint
The days still waiting can't include a lower reading before a higher one, because the higher one would have answered it. So their readings never rise from oldest to newest.
== hint
Keep a stack of the positions of waiting days. While today is higher than the day on top, pop it and record the distance. Then push today.
== solution
def wait(levels):
    days = [0] * len(levels)
    waiting = []
    for today, level in enumerate(levels):
        while waiting and levels[waiting[-1]] < level:
            day = waiting.pop()
            days[day] = today - day
        waiting.append(today)
    return days
== brute
def wait(levels):
    return [next((j - i for j in range(i + 1, len(levels)) if levels[j] > x), 0) for i, x in enumerate(levels)]
== gen
def gen(rng, n): return [[rng.randint(-3, 3) for _ in range(rng.randint(0, n + 3))]]
def big(rng): return [list(range(40000, 0, -1))]
== slow
def wait(levels):
    days = [0] * len(levels)
    for i in range(len(levels)):
        for j in range(i + 1, len(levels)):
            if levels[j] > levels[i]:
                days[i] = j - i
                break
    return days
== approach
The first solution looks forward from each day until it finds a higher reading. In a long dry spell, thousands of days each scan the same later readings, and you get O(n²).

Change the question. Instead of asking each day to look ahead, let each new reading tell earlier days that their wait is over.

Which days are still waiting? If an older waiting day had a lower reading than a newer one, the newer one would already have answered it. So from oldest to newest the waiting readings never rise, and the newest is the lowest.

That means today's reading answers the newest waiting days first. When it meets one that's at least as high, everything older is at least as high too, and you can stop.

1. While the day on top of the stack reads lower than today, pop it. Its answer is `today - day`.
2. Push today.
3. Days left on the stack at the end keep their 0.

Each day is pushed once and popped at most once, so all the inner loops together do at most n steps: O(n) time. The stack and the answers take O(n) space.
== pitfalls
Popping on `<=` counts an equal reading as higher: `[2, 2, 3]` would give `[1, 1, 0]` instead of `[2, 1, 0]`.
Pushing readings instead of positions. You can't work out how many days passed, as with `[3, 1, 2, 5]`.
Using `if` instead of `while`. On `[3, 1, 2, 5]` the 5 has to answer both day 0 and day 2.
== follow
The readings repeat every year, so after the last day you carry on from the first. How long until a higher one?
Walk over the list twice, using position `i % n`, with the same stack. Push positions only during the first round, and use the second round to answer days still waiting, with the distance `i - day`. Only days with the highest reading of all keep 0, and it's still O(n).
== draw
levels = [4, 2, 3, 1, 1, 5, 2]
days = [0] * len(levels); waiting = []
def view(today):
    return [array(levels, name="readings", hi=today, dim=[i for i in range(today) if i not in waiting]), stack(waiting, name="waiting days"), array(days, name="days waited")]
show(3, array(levels, name="readings"), array(days, name="days waited"), note="Every answer starts as 0, which stays for days that are never beaten.")
for today, level in enumerate(levels):
    while waiting and levels[waiting[-1]] < level:
        day = waiting.pop(); days[day] = today - day
        show([7, 8], *view(today), note=f"Today reads {level}, more than day {day}'s {levels[day]}. Its wait is over: {today} - {day} = {today - day}.")
    waiting.append(today)
    show(9, *view(today), note=f"Day {today} (reading {level}) now waits too. From bottom to top the waiting readings never rise.", ask=("Tomorrow reads 1 as well. Does it answer day 3?", ["no, it isn't higher", "yes, it arrived later"]) if today == 3 else None)
show(10, array(levels, name="readings", ok=waiting), stack(waiting, name="waiting days"), array(days, name="days waited"), note="The readings are over. Days still on the stack were never beaten and keep 0.")
