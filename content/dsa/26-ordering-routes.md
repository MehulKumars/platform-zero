---
title: Topological order
goal: Order tasks that depend on each other, or prove that it can't be done.
min: 32
needs: dsa/graphs, dsa/bfs, dsa/heaps
---
@quiz You're dressing: socks must go on before shoes, trousers before shoes, and a shirt before a jumper. Which of these are valid orders? Choose all.
+ socks, trousers, shoes, shirt, jumper | Every "before" is respected.
+ shirt, socks, jumper, trousers, shoes | Also fine. The shirt and jumper have nothing to do with the legs, so they can be mixed in anywhere, as long as the shirt comes first.
- socks, shoes, trousers, shirt, jumper | Shoes come before trousers here, and that breaks a rule.
@end

Make each task a node, and draw an edge u → v when u must be done before v. A **topological order** lists all the nodes so that every edge points from earlier to later. Build tools use one to decide what to compile first, and spreadsheets use one to decide which cell to recalculate first.

If the edges contain a cycle, no order exists: each task on the cycle would have to come before itself. So only **directed acyclic graphs** (DAGs, directed graphs with no cycle) can be ordered. As the quiz shows, there are often many right answers.

## Finding the method

The slow way does what you'd do by hand. Scan all tasks, pick one whose prerequisites are all done, do it, and scan again. Each scan reads up to V tasks and E edges, and there are V scans.

The waste is that each scan counts the same unfinished prerequisites again. A task's situation only changes when one of **its own** prerequisites gets done. So keep one number per task, the count of prerequisites still missing. That's its **in-degree** in what's left of the graph. When you do a task, subtract 1 from each task it leads to. A task whose count reaches 0 goes in a queue of ready work.

@rule Kahn's algorithm
1. Count the incoming edges of every node.
2. Put every node with count 0 in a queue.
3. Take a node, add it to the order, and subtract 1 from each of its neighbours. A neighbour that drops to 0 joins the queue.
4. Repeat until the queue is empty.
5. If the order has fewer than V nodes, the graph has a cycle. There is no valid order.
@end

@viz Six jobs for a market stall
The number under a job is how many jobs it still waits for.
== draw
from collections import deque
at = {"wash": (0, 0), "buy": (0, 2), "chop": (1, 1), "cook": (2, 1), "sign": (2, 2), "open": (3, 1)}
edges = [("wash", "chop"), ("buy", "chop"), ("chop", "cook"), ("buy", "sign"), ("cook", "open"), ("sign", "open")]
out = {k: [v for u, v in edges if u == k] for k in at}
wait = {k: sum(v == k for _, v in edges) for k in at}
ready = deque(k for k in at if wait[k] == 0)
order = []
def pic(hi=None, path=None):
    return graph(edges, at=at, directed=True, sub=dict(wait), ok=order, hi=hi, path=path)
show(None, pic(list(ready)), queue(ready, "ready"), note="wash and buy wait for nothing, so they start in the queue.")
while ready:
    u = ready.popleft()
    order.append(u)
    freed = []
    for v in out[u]:
        wait[v] -= 1
        if wait[v] == 0:
            ready.append(v)
            freed.append(v)
    show(None, pic(freed, [(u, v) for v in out[u]]), queue(ready, "ready"), queue(order, "order"), note=f"Do {u}. " + (f"Lower the count of {' and '.join(out[u])}. " if out[u] else "Nothing waits for it. ") + (f"{' and '.join(freed)} reached 0: add to the queue." if freed else ""), ask=("After chop is done, which counts reach 0?", ["only cook", "cook and open"]) if u == "buy" else None)
show(None, pic(), queue(order, "order"), note="All 6 jobs are in the order, so there was no cycle.")
@end

@why Why the output is always valid
A node enters the queue only when its count is 0, which means every node with an edge into it has already been output. So every edge points forward in the output.

Could it stop early on a graph with no cycle? Suppose nodes are left over and none is ready. Then each leftover node has a leftover node before it. Keep stepping backwards: with finitely many nodes you must visit one twice, and that's a cycle. So on a DAG everything comes out, and on a graph with a cycle the cycle's nodes never reach 0.
@end

@quiz A package file says `"app": ["db"]`, meaning app needs db. You want an install order. Which edge do you add?
+ db → app | Yes. The edge points from what comes first to what comes after, so db's installation lowers app's count.
- app → db | Read as "do first → do later", this installs app first. The order comes out exactly backwards.
- Both | Two edges in opposite directions form a cycle, so no order would exist at all.
@end

@code py A valid order
`needs` holds pairs `[a, b]`: task b must be done before task a. Return a valid order of the tasks 0 to n − 1, or `[]` if it's impossible.
== starter
from collections import deque

def plan(n, needs):
    return []
== solution
from collections import deque

def plan(n, needs):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in needs:
        unlocks[b].append(a)
        waiting[a] += 1
    ready = deque(i for i in range(n) if waiting[i] == 0)
    order = []
    while ready:
        t = ready.popleft()
        order.append(t)
        for u in unlocks[t]:
            waiting[u] -= 1
            if waiting[u] == 0:
                ready.append(u)
    return order if len(order) == n else []
== tests
def valid(n, needs):
    o = plan(n, needs)
    return sorted(o) == list(range(n)) and all(o.index(b) < o.index(a) for a, b in needs)
check("a chain", plan(3, [[1, 0], [2, 1]]), [0, 1, 2])
check("a diamond", valid(4, [[1, 0], [2, 0], [3, 1], [3, 2]]), True)
check("a circle can't be done", plan(2, [[0, 1], [1, 0]]), [])
check("no rules", valid(3, []), True)
check("a circle beside free tasks", plan(3, [[1, 2], [2, 1]]), [])
== wrong
from collections import deque
def plan(n, needs):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in needs:
        unlocks[a].append(b); waiting[b] += 1
    ready = deque(i for i in range(n) if waiting[i] == 0)
    order = []
    while ready:
        t = ready.popleft(); order.append(t)
        for u in unlocks[t]:
            waiting[u] -= 1
            if waiting[u] == 0: ready.append(u)
    return order if len(order) == n else []
== hint
The pair is `[later, earlier]`. Store the edge under the earlier task and count it against the later one.
== hint
Start the queue with every task whose count is 0. At the end, compare the length of the order with `n`.
== why
O(n + e) for n tasks and e rules: each task enters the queue once and each rule is subtracted once.
@end

@spot py This returns an order even when two tasks need each other. Which line is to blame?
== code
def order_of(out, waiting):
    ready = [t for t in range(len(out)) if waiting[t] == 0]  ~~ these are the right starting tasks
    for t in ready:  ~~ Python's for loop also visits items appended during the loop, so this works as a queue
        for u in out[t]:
            waiting[u] -= 1
            if waiting[u] == 0:  ~~ a task becomes ready exactly when its last prerequisite is done
                ready.append(u)
    return ready  #!!
== why
When there's a cycle, its tasks never reach 0, so the list is short. Returning it hands the caller a partial order that looks fine. It should be `return ready if len(ready) == len(out) else []`.
@end

## The other method: depth-first search

DFS finishes a node only after it has finished everything reachable from it. So if you write each node down **as it finishes**, then reverse the list, you have a topological order.

Check it on any edge u → v. When DFS looks at this edge from u, v is either black (already written, so earlier than u), or white (explored now, and finished before u), or grey. Grey means a cycle, which a DAG doesn't have. In every allowed case v is written before u, so after reversing, u comes first.

@predict py
after = {"a": ["c"], "b": ["c", "d"], "c": ["d"], "d": []}
seen, done = set(), []

def visit(u):
    seen.add(u)
    for v in after[u]:
        if v not in seen:
            visit(v)
    done.append(u)

for u in after:
    if u not in seen:
        visit(u)
print(done[::-1])
== options
['b', 'a', 'c', 'd']
['a', 'b', 'c', 'd']
['d', 'c', 'a', 'b']
== output
['b', 'a', 'c', 'd']
== why
Starting at a, the search goes to c and then d, so they finish in the order d, c, a. Then b starts, finds everything seen, and finishes last. Reversed, b is first.
@end

## Choosing among the orders

Kahn's queue holds every task that could legally come next. If it ever holds two or more, there's more than one valid order. If it never does, and every task comes out, the order is **unique**.

To get the smallest order, where each position holds the lowest possible number, replace the queue with a heap and always take the smallest ready task. That's safe because whatever remains is still a DAG, so choosing any ready task never paints you into a corner.

@code py Smallest order first
Same input as before. Among all valid orders, return the one that's smallest at the first position, then the second, and so on. Return `[]` if there's none.
== starter
import heapq

def smallest(n, needs):
    return []
== solution
import heapq

def smallest(n, needs):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in needs:
        unlocks[b].append(a)
        waiting[a] += 1
    ready = [i for i in range(n) if waiting[i] == 0]
    order = []
    while ready:
        t = heapq.heappop(ready)
        order.append(t)
        for u in unlocks[t]:
            waiting[u] -= 1
            if waiting[u] == 0:
                heapq.heappush(ready, u)
    return order if len(order) == n else []
== tests
check("a freed small task jumps ahead", smallest(3, [[0, 2]]), [1, 2, 0])
check("no rules", smallest(4, []), [0, 1, 2, 3])
check("two chains", smallest(4, [[1, 3], [0, 2]]), [2, 0, 3, 1])
check("a circle", smallest(2, [[0, 1], [1, 0]]), [])
== wrong
from collections import deque
def smallest(n, needs):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in needs:
        unlocks[b].append(a); waiting[a] += 1
    ready = deque(i for i in range(n) if waiting[i] == 0)
    order = []
    while ready:
        t = ready.popleft(); order.append(t)
        for u in unlocks[t]:
            waiting[u] -= 1
            if waiting[u] == 0: ready.append(u)
    return order if len(order) == n else []
== hint
Sorting the finished order breaks the rules. The choice has to be made each time you pick the next task.
== hint
A heap gives you the smallest of the ready tasks, including ones that have only just become ready.
== why
O((n + e) log n). A queue serves tasks in the order they became ready, so a newly freed task 0 would wait behind larger numbers.
@end

## Computing along the order

In a topological order, everything a node depends on comes before it. So you can compute one value per node in a single pass.

Suppose each job takes some hours and you have as many helpers as you like. A job can start when its **slowest** prerequisite finishes, so its finish time is that maximum plus its own hours. The whole project takes as long as the largest finish time. The chain of jobs that produces it is the **critical path**: it's the longest path through the DAG.

@walk text Finish times for the market stall
The hours are: wash 1, buy 3, chop 2, cook 4, sign 1, open 1.
== step
| row order: wash | buy | chop | cook | sign | open
| wash = 1
| buy = 3
Nothing comes before these two, so each finishes after its own hours.
== step
| chop = 5
chop waits for wash (1) and buy (3). The later one is 3, plus 2 hours of its own.
== step
| sign = 4
| cook = 9
| ask: sign needs only buy and takes 1 hour. When does it finish? :: hour 4 | hour 1 | hour 6
sign starts when buy ends at 3 and takes 1. cook starts when chop ends at 5 and takes 4.
== step
| open = 10
open waits for cook (9) and sign (4), so it starts at 9. The critical path is buy, chop, cook, open. Speeding up sign or wash would change nothing.
@end

Counting the routes from a start to each node works the same way: a node's count is the **sum** of the counts of the nodes before it. This only works on a DAG, because with a cycle there's no order in which every input is ready.

@code py Earliest finish
`hours[i]` is how long job i takes. `needs` holds pairs `[a, b]`: b must be finished before a starts. Any number of jobs can run at once. Return the earliest time everything is done, or -1 if it's impossible.
== starter
def finish(hours, needs):
    return -1
== solution
def finish(hours, needs):
    n = len(hours)
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in needs:
        unlocks[b].append(a)
        waiting[a] += 1
    start = [0] * n
    ready = [i for i in range(n) if waiting[i] == 0]
    end = count = 0
    for t in ready:
        count += 1
        done = start[t] + hours[t]
        end = max(end, done)
        for u in unlocks[t]:
            start[u] = max(start[u], done)
            waiting[u] -= 1
            if waiting[u] == 0:
                ready.append(u)
    return end if count == n else -1
== tests
check("side by side", finish([3, 5, 2], []), 5)
check("one after another", finish([3, 5, 2], [[1, 0], [2, 1]]), 10)
check("waits for the slowest", finish([1, 3, 2, 4, 1, 1], [[2, 0], [2, 1], [3, 2], [4, 1], [5, 3], [5, 4]]), 10)
check("slow one listed first", finish([9, 1, 1], [[2, 0], [2, 1]]), 10)
check("impossible", finish([1, 1], [[0, 1], [1, 0]]), -1)
== wrong
def finish(hours, needs):
    n = len(hours)
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in needs:
        unlocks[b].append(a); waiting[a] += 1
    start = [0] * n
    ready = [i for i in range(n) if waiting[i] == 0]
    end = count = 0
    for t in ready:
        count += 1
        done = start[t] + hours[t]
        end = max(end, done)
        for u in unlocks[t]:
            start[u] = done
            waiting[u] -= 1
            if waiting[u] == 0: ready.append(u)
    return end if count == n else -1
== hint
Keep `start[i]`, the earliest time job i can begin. When a job finishes, what does it tell the jobs after it?
== hint
`start[u] = max(start[u], done)`. A later prerequisite in the queue may have finished earlier, so never overwrite with a smaller time.
== why
Kahn's order guarantees that a job's `start` is final by the time the job is taken from the queue, because all its prerequisites were taken first.
@end

## When the edges are hidden

Sometimes you have to work the edges out. A list of words is sorted by an unknown alphabet. In sorted order, two neighbouring words are ranked by their **first differing letter**, so that pair of letters gives one edge. The letters after it say nothing. If there's no differing letter, the shorter word must come first, and a longer word before its own beginning means the list is impossible.

Comparing only neighbours is enough: if the first word is before the second and the second before the third, the rest follows.

@code py The lost alphabet
`words` is sorted by an unknown alphabet. Return the letters that appear, as a string in a valid alphabet order. Where several letters could come next, take the one that's first in the usual alphabet. Return `""` if the list can't be sorted under any alphabet.
== starter
import heapq

def alphabet(words):
    return ""
== solution
import heapq

def alphabet(words):
    after = {c: set() for w in words for c in w}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                after[x].add(y)
                break
        else:
            if len(a) > len(b):
                return ""
    waiting = {c: 0 for c in after}
    for c in after:
        for d in after[c]:
            waiting[d] += 1
    ready = [c for c in after if waiting[c] == 0]
    heapq.heapify(ready)
    out = []
    while ready:
        c = heapq.heappop(ready)
        out.append(c)
        for d in after[c]:
            waiting[d] -= 1
            if waiting[d] == 0:
                heapq.heappush(ready, d)
    return "".join(out) if len(out) == len(after) else ""
== tests
check("three words", alphabet(["ba", "bc", "ac", "cab"]), "bac")
check("only the first difference counts", alphabet(["az", "ba"]), "abz")
check("a longer word before its start", alphabet(["moon", "mo"]), "")
check("contradiction", alphabet(["a", "b", "a"]), "")
check("one word", alphabet(["cab"]), "abc")
check("short before long is fine", alphabet(["y", "yx", "x"]), "yx")
== wrong
import heapq
def alphabet(words):
    after = {c: set() for w in words for c in w}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                after[x].add(y)
    waiting = {c: 0 for c in after}
    for c in after:
        for d in after[c]: waiting[d] += 1
    ready = [c for c in after if waiting[c] == 0]
    heapq.heapify(ready)
    out = []
    while ready:
        c = heapq.heappop(ready); out.append(c)
        for d in after[c]:
            waiting[d] -= 1
            if waiting[d] == 0: heapq.heappush(ready, d)
    return "".join(out) if len(out) == len(after) else ""
== hint
Every letter is a node, even one that gets no edges. Which single fact does a pair of neighbouring words give you?
== hint
Loop over `zip(a, b)` and `break` at the first difference. A `for ... else` runs the `else` part only if there was no `break`: check the lengths there.
== why
Reading letters past the first difference invents rules that the list never stated, and can create cycles that aren't there. Using a set for `after[x]` also stops the same edge being counted twice.
@end

@ask
? Kahn or DFS?
Kahn when you also want to know what's ready now, the smallest order, or times along the way. DFS is short if you already have one written for cycle detection. Both are O(V + E).
? Can an undirected graph be topologically sorted?
No. An edge needs a direction to say what comes first.
? Is finding the longest path always this easy?
Only on a DAG. In a general graph no fast method is known.
@end

@card What does Kahn's algorithm do, in one line? :: Repeatedly output a node with no missing prerequisites and lower its neighbours' counts.
@card How does Kahn's algorithm report a cycle? :: The output has fewer than V nodes, because nodes on a cycle never reach count 0.
@card How do you get a topological order from DFS? :: Record each node as it finishes, then reverse.
@card "Each job starts when all its prerequisites are done. When does everything finish?" :: Longest path in the DAG: in topological order, finish = max of prerequisites' finishes plus own time.
