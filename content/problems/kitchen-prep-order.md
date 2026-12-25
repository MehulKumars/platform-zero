---
title: The prep list
pattern: Topological order
level: 2
core: yes
lesson: dsa/ordering-routes
sig: order(n:int, before:int[][])->int[]
time: O((V + E) log V)
space: O(V + E)
decoys: O(V + E), O(V² + E), O(V · E)
limits: up to 30,000 tasks (V) and 50,000 rules (E); tasks are numbered 0 to n - 1
---
A cook works alone through `n` prep tasks. Each rule `[a, b]` in `before` says task `a` must be done before task `b`. Tasks are numbered by where they appear on the menu card, so whenever there's a choice the head chef wants the lower number first.

Return the valid order that is smallest when compared position by position: the lowest possible first task, then the lowest possible second, and so on. Return an empty list if no order obeys all the rules, or if there are no tasks.
== cases
4, [[3, 1], [2, 1]] => [0, 2, 3, 1]
4, [[0, 3], [1, 2]] => [0, 1, 2, 3]
3, [[0, 1], [1, 0]] => []
0, [] => []
3, [] => [0, 1, 2]
4, [[3, 2], [2, 1], [1, 0]] => [3, 2, 1, 0]
3, [[2, 0], [2, 0]] => [1, 2, 0]
1, [[0, 0]] => []
5, [[4, 0], [1, 2], [2, 3], [3, 1]] => []
== notes
Task 1 has to wait for 2 and 3, so 0, 2 and 3 go first.
After 0 and 1, both 2 and 3 are free, and 2 is lower.
Each of tasks 0 and 1 must come first, and task 2 doesn't change that.
== hint
At this very moment, which tasks could the cook start, and which of them should it be?
== hint
Always taking the lowest ready task is right, because finishing a task never makes another one unready. The work is finding that lowest one quickly.
== hint
Count the unmet rules of each task, and keep the ready tasks in a min-heap. If the order ends up shorter than n, there's a circle.
== solution
import heapq

def order(n, before):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in before:
        unlocks[a].append(b)
        waiting[b] += 1
    ready = [t for t in range(n) if waiting[t] == 0]
    done = []
    while ready:
        task = heapq.heappop(ready)
        done.append(task)
        for later in unlocks[task]:
            waiting[later] -= 1
            if waiting[later] == 0:
                heapq.heappush(ready, later)
    return done if len(done) == n else []
== brute
def order(n, before):
    from itertools import permutations
    for p in permutations(range(n)):
        at = {t: i for i, t in enumerate(p)}
        if all(at[a] < at[b] for a, b in before): return list(p)
    return []
== gen
def gen(rng, n):
    n = 1 + n % 7
    perm = list(range(n))
    rng.shuffle(perm)
    before = [[perm[i], perm[j]] for i in range(n) for j in range(i + 1, n) if rng.random() < 0.25]
    if rng.random() < 0.2:
        before.append([rng.randrange(n), rng.randrange(n)])
    rng.shuffle(before)
    return [n, before]

def big(rng):
    n = 30000
    return [n, [[i, i - 1] for i in range(n - 1, 20000, -1)]]
== slow
def order(n, before):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in before:
        unlocks[a].append(b)
        waiting[b] += 1
    done, used = [], [False] * n
    for _ in range(n):
        for t in range(n):
            if not used[t] and waiting[t] == 0:
                break
        else:
            return []
        used[t] = True
        done.append(t)
        for later in unlocks[t]:
            waiting[later] -= 1
    return done
== wrong
from collections import deque

def order(n, before):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in before:
        unlocks[a].append(b)
        waiting[b] += 1
    ready = deque(t for t in range(n) if waiting[t] == 0)
    done = []
    while ready:
        task = ready.popleft()
        done.append(task)
        for later in unlocks[task]:
            waiting[later] -= 1
            if waiting[later] == 0:
                ready.append(later)
    return done if len(done) == n else []
== approach
The first version loops n times, and each time scans from task 0 for the lowest task that isn't done and has nothing unmet. It gives the right answer and rereads all the finished and blocked tasks on every round: O(V² + E).

Two ideas remove that. A task's situation changes only when one of the tasks before it is done, so keep a count of unmet rules and lower it at that moment. A task with count 0 stays ready until you do it.

So you have a changing set of ready tasks, and you keep asking for the smallest. A min-heap does that in logarithmic time.

1. Count the rules holding back each task, and list what each one unlocks.
2. Put the free tasks in the heap.
3. Pop the lowest, add it to the order, and lower the counts it unlocks. Push each task that reaches 0.
4. A shorter order than n means a circle: return an empty list.

Taking the lowest ready task is safe. Any other valid order puts a higher number in this position, so it compares as larger here, and choosing the lower one blocks nothing.

Each task is pushed and popped once and each rule is read once: O((V + E) log V) time, O(V + E) space.
== pitfalls
A first in, first out queue gives a valid order but not the smallest. For `4, [[0, 3], [1, 2]]` it returns `[0, 1, 3, 2]`.
Sorting the ready tasks only once at the start misses a low number that becomes free later, as task 0 does in `3, [[2, 0]]`.
Returning the partial order when there's a circle gives `[2]` for `3, [[0, 1], [1, 0]]`. It should be empty.
== follow
Is there only one valid order?
Run the same process and check the number of ready tasks before each pop. If there are ever two, you can swap which goes first and get a second order. If there's always exactly one and every task gets done, the order is unique.
== follow
The chef wants task 0 done as early as possible, then task 1, and so on. Is that the same order?
No. With the single rule `[2, 0]` out of 3 tasks, our answer starts with 1, but task 0 is done earliest by the order 2, 0, 1. Build the order from the back instead: repeatedly place the **highest** task that nothing remaining depends on, using a max-heap on the reversed rules.
== draw
import heapq
n = 6
before = [(0, 4), (3, 1), (5, 1), (1, 2)]
at = {0: (0, 0), 4: (1.3, 0), 3: (0, 1), 5: (0, 2), 1: (1.3, 1.5), 2: (2.6, 1.5)}
unlocks = [[] for _ in range(n)]
waiting = [0] * n
for a, b in before:
    unlocks[a].append(b); waiting[b] += 1
ready = [t for t in range(n) if waiting[t] == 0]
done = []
def pic(hi=None, path=None):
    return (graph(before, nodes=range(n), at=at, directed=True, hi=hi, ok=done, path=path, sub={t: f"waits {waiting[t]}" for t in range(n)}), heap(ready, name="ready heap") if ready else stack([], "ready heap"), array(done, name="order", index=False))
show(9, *pic(), note="Tasks 0, 3 and 5 have nothing before them, so they form the heap. The lowest is at the top.")
while ready:
    task = heapq.heappop(ready)
    done.append(task)
    extra = {"ask": ("Task 4 has this moment become free. Is it next?", ["no, task 3 is lower and ready", "yes, it was freed most recently"])} if task == 0 else {}
    show(13, *pic(hi=task), note=f"Pop {task}, the lowest ready task, and write it down. Nothing lower can legally go here.")
    for later in unlocks[task]:
        waiting[later] -= 1
        if waiting[later] == 0:
            heapq.heappush(ready, later)
            show(17, *pic(hi=later, path=[(task, later)]), note=f"Task {later} has no unmet rule left, so it goes into the heap, where it is sorted by number.", **extra)
        else:
            show(16, *pic(hi=later, path=[(task, later)]), note=f"Task {later} still waits for {waiting[later]} more, so it stays out of the heap.")
show(18, *pic(), note=f"All {n} tasks were written down, so the order {done} is the answer.")
