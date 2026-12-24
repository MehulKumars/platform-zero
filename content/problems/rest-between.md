---
title: Cooling down between tasks
pattern: Heap
level: 2
core: no
lesson: dsa/heaps
sig: total_time(tasks:str[], rest:int)->int
time: O(n)
space: O(1)
decoys: O(n · rest), O(n²), O(n log n)
limits: up to 10,000 tasks, named "A" to "Z"; 0 ≤ rest ≤ 100
---
Each task takes one minute. Between two tasks with the same name there must be at least `rest` minutes, during which you do something else or wait. Return the shortest total time.
== cases
["A", "A", "A", "B", "B", "B"], 2 => 8
["A", "B", "C"], 5 => 3
["A", "A"], 3 => 5
[], 1 => 0
== notes
A B wait A B wait A B
== hint
The most frequent task decides. Lay it out first, with gaps.
== hint
If it occurs m times, there are m − 1 gaps of `rest` minutes. Others fill the gaps.
== solution
from collections import Counter

def total_time(tasks, rest):
    if not tasks:
        return 0
    counts = Counter(tasks).values()
    most = max(counts)
    last = sum(c == most for c in counts)
    return max(len(tasks), (most - 1) * (rest + 1) + last)
== brute
def total_time(tasks, rest):
    from collections import Counter
    left, ready, t = Counter(tasks), {}, 0
    while +left:
        go = [x for x in left if left[x] > 0 and ready.get(x, 0) <= t]
        if go:
            x = max(go, key=lambda a: left[a]); left[x] -= 1; ready[x] = t + rest + 1
        t += 1
    return t
== gen
def gen(rng, n): return [[rng.choice("ABCD") for _ in range(n)], rng.randint(0, 4)]
== approach
Blocks of `rest + 1` minutes, each starting with the most frequent task. The final block holds only the tasks tied for most frequent. With many different tasks there are no waits, so the answer is at least the number of tasks.
== pitfalls
Don't forget that `max(len(tasks), …)`. The formula alone is too small when the gaps overflow.
== follow
Print an actual schedule.
Take the task with the most left from a heap each minute, and park it in a queue until it's cooled down.
