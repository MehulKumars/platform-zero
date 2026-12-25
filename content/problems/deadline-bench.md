---
title: The repair bench
pattern: Greedy
level: 3
core: yes
lesson: dsa/greedy-intervals
sig: most_repairs(jobs:int[][])->int
time: O(n log n)
space: O(n)
decoys: O(n²), O(2ⁿ), O(n)
limits: up to 20,000 jobs; 1 ≤ hours and due ≤ 1,000,000
---
A bicycle repairer has one bench and starts work at hour 0. Each job is `[hours, due]`: it needs that many hours of bench time and must be finished by hour `due`, counted from the start. Finishing exactly on `due` is on time. Jobs are done one at a time, in any order, all are available from the start, and late jobs earn nothing, so they're turned away. Return the largest number of jobs that can be finished on time. With no jobs, return 0.
== cases
[[4, 5], [2, 6], [3, 7], [1, 8]] => 3
[[3, 2], [5, 4]] => 0
[] => 0
[[2, 2]]
[[5, 5], [1, 6], [1, 6]]
[[3, 3], [3, 3], [3, 6]]
[[1, 9], [6, 6]]
== notes
Turn away the 4 hour job. The others finish at hours 2, 5 and 6.
Each job needs longer than it has.
There is nothing to repair.
== hint
If you already knew which jobs to accept, in what order would you do them to give each the best chance?
== hint
Take jobs by due hour. When the newest one makes you late, turning away the longest accepted job keeps the count and frees the most time.
== hint
Keep the total accepted hours and a max-heap of the accepted jobs' lengths.
== solution
import heapq

def most_repairs(jobs):
    taken = []
    busy = 0
    for hours, due in sorted(jobs, key=lambda job: job[1]):
        heapq.heappush(taken, -hours)
        busy += hours
        if busy > due:
            busy += heapq.heappop(taken)
    return len(taken)
== brute
def most_repairs(jobs):
    n = len(jobs); best = 0
    for mask in range(1 << n):
        t = c = 0
        for h, d in sorted((jobs[i] for i in range(n) if mask >> i & 1), key=lambda j: j[1]):
            t += h; c += 1
            if t > d: break
        else: best = max(best, c)
    return best
== gen
def gen(rng, n): return [[[rng.randint(1, 5), rng.randint(1, 14)] for _ in range(n)]]
def big(rng):
    jobs = [[1, 10000] for _ in range(10000)] + [[5, 10001 + i % 3] for i in range(10000)]
    rng.shuffle(jobs); return [jobs]
== slow
def most_repairs(jobs):
    taken = []
    busy = 0
    for hours, due in sorted(jobs, key=lambda job: job[1]):
        taken.append(hours)
        busy += hours
        if busy > due:
            worst = 0
            for i in range(len(taken)):
                if taken[i] > taken[worst]:
                    worst = i
            busy -= taken.pop(worst)
    return len(taken)
== wrong
def most_repairs(jobs):
    busy = count = 0
    for hours, due in sorted(jobs, key=lambda job: job[1]):
        if busy + hours <= due:
            busy += hours
            count += 1
    return count
== wrong
def most_repairs(jobs):
    busy = count = 0
    for hours, due in sorted(jobs):
        if busy + hours <= due:
            busy += hours
            count += 1
    return count
== approach
Trying every subset of jobs takes 2ⁿ tries. Start with the order instead. A chosen set can be finished on time exactly when doing it by due hour works: swapping a neighbouring pair into that order never makes either one late. So sort by `due`.

The natural next step is to accept each job if it still fits. That fails on `[4, 5]`, `[2, 6]`, `[3, 7]`: the 4 hour job blocks the bench, and only one job gets done, while the last two both fit.

The fix is to allow a change of mind. Accept the job, and if the total now passes its due hour, turn away the **longest** accepted job, which may be the new one. Removing one job brings you back in time, since the longest is at least as long as the newcomer. You have as many jobs as before the newcomer, using as few hours as possible. Fewer hours used can never hurt a later job, and earlier jobs only move sooner.

A max-heap hands over the longest job without searching the whole list. Python's heap gives the smallest item, so store negative hours.

Sorting and at most n pushes and pops cost O(n log n). The heap holds up to n jobs.
== pitfalls
Skipping a job that doesn't fit without looking at what you hold. `[[4, 5], [2, 6], [3, 7]]` then gives 1 and the answer is 2.
== pitfalls
Sorting by length and taking what fits. With `[[1, 9], [6, 6]]` the short job goes first and the 6 hour job misses its hour, though doing it first gets both done.
== pitfalls
Using `>=` for late. `[[2, 2]]` finishes exactly on time and counts.
== follow
Each job now pays a different amount, and every job takes one hour.
Go by due hour again, but keep a min-heap of payments. When there are more accepted jobs than hours available, drop the one that pays least. It's the same change of mind with a different thing to give up, in O(n log n).
== draw
import heapq
jobs = [[4, 5], [2, 6], [3, 7], [1, 8], [5, 10], [2, 11]]
order = sorted(jobs, key=lambda job: job[1])
taken = []; busy = 0
def cells(**kw): return array([f"{h}h by {d}" for h, d in order], name="jobs by due hour", index=False, **kw)
def held(): return stack(sorted(-x for x in taken), name="accepted hours, longest last")
gone = []
show(6, cells(), vars(busy=busy), note="Sorted by due hour, because that is the best order for doing any set of accepted jobs.")
for i, (h, d) in enumerate(order):
    heapq.heappush(taken, -h); busy += h
    ask = None
    if i == 1: ask = ("6 hours accepted and this job is due at 6. Is anyone late?", ["no, finishing on the due hour counts", "yes, drop a job"])
    show(8, cells(i=i, bad=gone), held(), vars(busy=busy, due=d), note=f"Accept the {h} hour job for now. The bench is busy until hour {busy}" + (f", past its due hour {d}." if busy > d else f", which is within {d}."), ask=ask)
    if busy > d:
        long = -heapq.heappop(taken); busy -= long
        k = next(k for k in range(i + 1) if order[k][0] == long and k not in gone); gone.append(k)
        show(10, cells(i=i, bad=gone), held(), vars(busy=busy), note=f"Turn away the longest one, {long} hours. The count is what it was before, and the bench is free sooner for later jobs.")
show(11, cells(ok=[k for k in range(len(order)) if k not in gone], bad=gone), held(), vars(answer=len(taken)), note=f"{len(taken)} jobs are still accepted, and all of them finish on time.")
