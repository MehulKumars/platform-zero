---
title: When the renovation ends
pattern: Topological order
level: 3
core: yes
lesson: dsa/ordering-routes
sig: finish(days:int[], after:int[][])->int
time: O(V + E)
space: O(V + E)
decoys: O(V · E), O(2^V), O((V + E) log V)
limits: up to 20,000 jobs (V) and 40,000 rules (E); each job takes 1 to 1,000 days
---
A house renovation has one job per entry of `days`, where `days[i]` is how long job `i` takes. A rule `[a, b]` in `after` means job `b` can't start until job `a` is finished. You can hire as many crews as you like, so any number of jobs can run at the same time, and a job may start the moment its last requirement ends.

Return the number of days until every job is finished, or 0 if there are no jobs. The rules never go in a circle.
== cases
[3, 2, 4], [[0, 2], [1, 2]] => 7
[5, 1, 1, 1], [[1, 2], [2, 3]] => 5
[2, 2], [] => 2
[], [] => 0
[4], [] => 4
[1, 10, 1, 1], [[0, 1], [0, 2], [1, 3], [2, 3]] => 12
[1, 2, 3], [[2, 1], [1, 0]] => 6
[2, 3], [[0, 1], [0, 1]] => 5
== notes
Jobs 0 and 1 run together. Job 2 starts on day 3 and takes 4 more.
The three short jobs finish on day 3, while job 0 runs until day 5.
Nothing waits, so both run at once.
== hint
When exactly can a particular job start, if you know when the jobs before it end?
== hint
A job starts at the **latest** end among its requirements. So handle the jobs in an order where every requirement comes first.
== hint
Keep each job's earliest start and its number of unfinished requirements. When a job is processed, push its end time into the starts of the jobs after it.
== solution
def finish(days, after):
    n = len(days)
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in after:
        unlocks[a].append(b)
        waiting[b] += 1
    start = [0] * n
    ready = [j for j in range(n) if waiting[j] == 0]
    longest = 0
    for job in ready:
        end = start[job] + days[job]
        longest = max(longest, end)
        for later in unlocks[job]:
            start[later] = max(start[later], end)
            waiting[later] -= 1
            if waiting[later] == 0:
                ready.append(later)
    return longest
== brute
def finish(days, after):
    n = len(days)
    def end(j): return days[j] + max([end(a) for a, b in after if b == j], default=0)
    return max([end(j) for j in range(n)], default=0)
== gen
def gen(rng, n):
    perm = list(range(n))
    rng.shuffle(perm)
    after = [[perm[i], perm[j]] for i in range(n) for j in range(i + 1, n) if rng.random() < 0.3]
    rng.shuffle(after)
    return [[rng.randint(1, 6) for _ in range(n)], after]

def big(rng):
    n = 20000
    return [[rng.randint(1, 1000) for _ in range(n)], [[i + 1, i] for i in range(n - 1)]]
== slow
def finish(days, after):
    end = list(days)
    changed = True
    while changed:
        changed = False
        for a, b in after:
            if end[a] + days[b] > end[b]:
                end[b] = end[a] + days[b]
                changed = True
    return max(end, default=0)
== wrong
def finish(days, after):
    start = [0] * len(days)
    for a, b in after:
        start[b] = max(start[b], start[a] + days[a])
    return max((s + d for s, d in zip(start, days)), default=0)
== approach
With unlimited crews, a job starts as soon as its requirements end. So `end(job) = days[job] + the largest end among the jobs it waits for`, or `days[job]` if it waits for none. The project ends at the largest `end`.

Writing that as a plain recursive function is correct, but a job needed by many others is recalculated for each route leading to it. With jobs stacked in diamonds, the number of routes doubles at every layer.

Each job's value needs computing once, provided everything before it is already known. An order that puts requirements first guarantees that, and Kahn's algorithm builds one.

1. Count each job's requirements and list what it unlocks.
2. Put the free jobs in the ready list, with start 0.
3. For each ready job, its end is start plus duration. Raise the start of every later job to at least that end, and lower its count. At 0, it joins the list.
4. Keep the largest end seen.

A job enters the list only after every requirement has pushed its end into it, so its start is final. The answer is the length of the longest chain of jobs, measured in days.

Each job and rule is handled once: O(V + E) time and space.
== pitfalls
Adding up all the durations ignores that jobs overlap: `[2, 2], []` is 2, not 4.
Handling the rules in the order given uses a start time before it's final. `[1, 2, 3], [[1, 0], [2, 1]]` comes out as 5 instead of 6.
Taking the first requirement to finish, or the chain with the most **jobs**, is wrong. In `[5, 1, 1, 1], [[1, 2], [2, 3]]` the single job lasts longer than the chain of three.
== follow
Which jobs can't slip at all without delaying the end?
Those are the critical path. Compute the latest each job may end without moving the finish, by processing the order backwards: the smallest latest start among the jobs after it. A job whose earliest end equals its latest end has no slack.
== follow
You only have two crews.
The longest chain is now only a lower bound, as is half the total work. With a limited number of crews, finding the best schedule is NP-hard in general, so people use heuristics such as starting the job with the longest remaining chain first, or exact search for small projects.
== draw
days = [3, 2, 4, 6, 2]
after = [(0, 2), (1, 2), (1, 3), (2, 4), (3, 4)]
at = {0: (0, 0), 1: (0, 1.6), 2: (1.5, 0), 3: (1.5, 1.6), 4: (3, 0.8)}
n = 5
unlocks = [[] for _ in range(n)]
waiting = [0] * n
for a, b in after:
    unlocks[a].append(b); waiting[b] += 1
start = [0] * n
ready = [j for j in range(n) if waiting[j] == 0]
longest, done = 0, []
def pic(hi=None, path=None):
    return (graph(after, nodes=range(n), at=at, directed=True, hi=hi, ok=done, path=path, sub={j: f"{days[j]} d, from {start[j]}" for j in range(n)}), queue(ready[len(done):], "ready"), vars(longest=longest))
show(9, *pic(), note="Each job shows its length and the earliest day it can start. Jobs 0 and 1 wait for nothing.")
for job in ready:
    end = start[job] + days[job]
    longest = max(longest, end)
    show(12, *pic(hi=job), note=f"Job {job} starts on day {start[job]} and takes {days[job]}, so it ends on day {end}. Its start is final because every requirement has already reported.")
    done.append(job)
    for later in unlocks[job]:
        old = start[later]
        start[later] = max(start[later], end)
        waiting[later] -= 1
        if waiting[later] == 0:
            ready.append(later)
        extra = {"ask": ("Job 2 had start 3 from job 0. Job 1 ends on day 2. What is its start now?", ["3, the later of the two", "2, the newest value"])} if (job, later) == (1, 2) else {}
        show(15, *pic(hi=job, path=[(job, later)]), note=(f"Job {later} can't start before day {end}, so its start moves from {old} to {end}." if end > old else f"Job {later} already can't start before day {old}, which is at least {end}, so nothing moves. It needs **all** its requirements."), **extra)
show(19, *pic(), note=f"Every job is processed. The latest end is day {longest}, set by the chain 1, 3, 4.")
