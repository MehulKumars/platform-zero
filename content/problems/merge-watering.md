---
title: When the sprinklers run
pattern: Intervals
level: 2
core: yes
lesson: dsa/greedy-intervals
sig: merge_runs(runs:int[][])->int[][]
time: O(n log n)
space: O(n)
decoys: O(n²), O(n), O(log n)
limits: up to 20,000 runs; 0 ≤ start < end
---
Several timers switch one garden sprinkler system on and off. Each run is `[start, end]` in minutes after sunrise, and the runs come in no particular order. Water flows whenever at least one run is active. Return the stretches during which water flows, sorted by start. Runs that overlap, or where one starts exactly as another ends, form a single stretch. With no runs, return an empty list.
== cases
[[20, 35], [0, 10], [30, 50], [8, 15]] => [[0, 15], [20, 50]]
[[5, 10], [10, 12]] => [[5, 12]]
[] => []
[[0, 100], [10, 20], [30, 40]]
[[4, 6], [1, 2]]
[[1, 3], [1, 3]]
== notes
0 to 10 and 8 to 15 join, and so do 20 to 35 and 30 to 50.
The second run starts as the first ends, so the water never stops.
No runs means no water.
== hint
If you read the runs in the order they switch on, which earlier stretch can a new run possibly join?
== hint
Sorted by start, a new run can only join the latest stretch. Every earlier one ended before that stretch began.
== hint
Keep the list of finished stretches, and compare each new start with the end of the last one.
== solution
def merge_runs(runs):
    out = []
    for start, end in sorted(runs):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
== brute
def merge_runs(runs):
    on = set()
    for a, b in runs: on.update(range(2 * a, 2 * b + 1))
    out = []
    for t in sorted(on):
        if t - 1 not in on: first = t
        if t + 1 not in on: out.append([first // 2, t // 2])
    return out
== gen
def gen(rng, n):
    out = []
    for _ in range(n):
        a = rng.randint(0, 30); out.append([a, a + rng.randint(1, 6)])
    return [out]
def big(rng):
    out = [[3 * i, 3 * i + 1] for i in range(20000)]; rng.shuffle(out); return [out]
== slow
def merge_runs(runs):
    out = []
    for start, end in runs:
        rest = []
        for a, b in out:
            if a <= end and start <= b:
                start, end = min(a, start), max(b, end)
            else:
                rest.append([a, b])
        rest.append([start, end])
        out = rest
    return sorted(out)
== wrong
def merge_runs(runs):
    out = []
    for start, end in sorted(runs):
        if out and start <= out[-1][1]:
            out[-1][1] = end
        else:
            out.append([start, end])
    return out
== wrong
def merge_runs(runs):
    out = []
    for start, end in sorted(runs):
        if out and start < out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
== approach
A common first try takes each run and checks it against every stretch built so far, merging whatever touches. With many separate runs that's about n²/2 checks, and one new run can bridge two old stretches, which makes the code fiddly.

Both problems come from the random order. Sort the runs by start. Then each new run starts no earlier than anything you've seen. The stretches before the last one all ended before the last one began, so the new run can't reach them. Only the last stretch matters.

For each run in order:

1. If it starts at or before the end of the last stretch, the water never stopped. Move that end to the later of the two ends.
2. Otherwise there was a dry gap. No later run can fill it, since they all start at this point or after, so open a new stretch.

The later end matters: a short run can sit entirely inside a long one, and it mustn't cut the long one off.

Sorting costs O(n log n) and the pass O(n). The result can hold n stretches.
== pitfalls
Setting the last stretch's end to the new `end`. In `[[0, 100], [10, 20]]` that shrinks the stretch to end at 20. Take the larger end.
== pitfalls
Using `<` for joining. `[[5, 10], [10, 12]]` must come out as `[[5, 12]]`.
== pitfalls
Merging without sorting. `[[4, 6], [1, 2]]` must be returned in time order, and unsorted input can also hide overlaps.
== follow
How many minutes does the water flow in total, and can you do it without building the list?
Sort the same way and keep only the start and end of the current stretch. When a gap appears, add the stretch's length to a total, and add the last one after the loop. The time stays O(n log n) and the extra space beyond sorting drops to O(1).
== draw
runs = [[20, 35], [0, 10], [30, 50], [33, 40], [8, 15], [60, 70]]
show(1, spans(runs, name="runs"), note="The runs as the timers list them. In this order any run might join any other.")
order = sorted(runs)
show(3, spans(order, name="runs"), note="Sorted by start. Each new run now starts after everything already read, so it can only join the newest stretch.")
out = []
for i, (s, e) in enumerate(order):
    ask = None
    if i == 4: ask = ("The stretch runs from 20 to 50 and this run is 33 to 40. Where does the stretch end now?", ["50", "40"])
    if out and s <= out[-1][1]:
        old = out[-1][1]; out[-1][1] = max(old, e)
        show(5, spans(order, hi=i, name="runs"), spans(out, hi=len(out) - 1, name="water"), note=f"It starts at {s}, not after {old}, so the water is still on. The end becomes the later of {old} and {e}, which is {out[-1][1]}.", ask=ask)
    else:
        out.append([s, e])
        show(7, spans(order, hi=i, name="runs"), spans(out, hi=len(out) - 1, name="water"), note=(f"It starts at {s}, after the last stretch ended, so there is a dry gap that no later run can fill. Open a new stretch." if len(out) > 1 else "Nothing is open yet, so this run begins the first stretch."))
show(8, spans(out, ok=range(len(out)), name="water"), note=f"{len(out)} separate stretches of water, already in time order.")
