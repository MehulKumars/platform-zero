---
title: Ordering and cheapest routes
goal: Put tasks in a valid order, and find the cheapest path when steps cost different amounts.
min: 12
needs: dsa/graphs, dsa/heaps
---
**Topological order** answers "in what order can I do these, if some must come before others?" Build systems, course plans and spreadsheets all need it.

@code py A valid order
`needs` holds pairs `[a, b]`: b must be done before a. Return a valid order of tasks 0 to n − 1, or `[]` if it's impossible.
== starter
from collections import deque

def plan(n, needs):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n   # how many things each task still waits for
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
check("a circle in one corner", plan(3, [[1, 2], [2, 1]]), [])
== hint
Start with everything that waits for nothing. Finishing it may free others.
== hint
If a circle exists, its members never become ready, so your order comes out too short.
== why
This is Kahn's algorithm, and detecting circles comes free. It's how package managers spot circular dependencies.
@end

When steps have **costs**, use Dijkstra: always settle the cheapest reachable node next.

@code py Cheapest route
`roads` holds `[from, to, cost]`, one way, with no negative costs. Return the cheapest total from `a` to `b`, or -1.
== starter
import heapq

def cheapest(n, roads, a, b):
    out = [[] for _ in range(n)]
    for u, v, w in roads:
        out[u].append((v, w))
    heap = [(0, a)]   # cost so far, node
    done = set()
    return -1
== solution
import heapq

def cheapest(n, roads, a, b):
    out = [[] for _ in range(n)]
    for u, v, w in roads:
        out[u].append((v, w))
    heap = [(0, a)]
    done = set()
    while heap:
        cost, node = heapq.heappop(heap)
        if node == b:
            return cost
        if node in done:
            continue
        done.add(node)
        for v, w in out[node]:
            if v not in done:
                heapq.heappush(heap, (cost + w, v))
    return -1
== tests
r = [[0, 1, 10], [0, 2, 1], [2, 1, 2], [1, 3, 1]]
check("the detour is cheaper", cheapest(4, r, 0, 3), 4)
check("no way back", cheapest(4, r, 3, 0), -1)
check("already there", cheapest(4, r, 2, 2), 0)
== wrong
import heapq
def cheapest(n, roads, a, b):
    out = [[] for _ in range(n)]
    for u, v, w in roads: out[u].append((v, w))
    heap = [(0, a)]; done = {a}
    while heap:
        cost, node = heapq.heappop(heap)
        if node == b: return cost
        for v, w in out[node]:
            if v not in done:
                done.add(v); heapq.heappush(heap, (cost + w, v))
    return -1
== hint
Pop the cheapest entry. If that node is already settled, skip it: you found a cheaper way before.
== hint
Unlike BFS, mark a node when you take it **out**. A cheaper entry may still arrive while it waits.
== why
O(roads × log roads). It breaks with negative costs, because "settled" would no longer be final. Bellman-Ford handles those.
@end

@quiz Connections are added one at a time, and you keep being asked "are x and y connected yet?" What fits best?
- BFS for each question | It works, but walks the graph every time.
+ Union-find | Right. It merges groups and compares leaders in almost constant time.
- Topological sort | That's about order, not about groups.

@end

@code py Union-find
Write `find(x)`, which returns the leader of x's group, and `union(a, b)`, which merges two groups and returns whether they were separate.
== starter
class Groups:
    def __init__(self, n):
        self.parent = list(range(n))

    def find(self, x):
        return self.parent[x]

    def union(self, a, b):
        return False
== solution
class Groups:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True
== tests
g = Groups(6)
check("new link", g.union(0, 1), True)
g.union(2, 3); g.union(1, 3)
check("linked through others", g.find(0) == g.find(2), True)
check("already together", g.union(0, 3), False)
check("still separate", g.find(4) == g.find(0), False)
big = Groups(5000)
for i in range(4999): big.union(i, i + 1)
check("long chains stay fast", big.find(0) == big.find(4999), True)
== hint
Follow `parent` until someone is their own parent. That's the leader.
== hint
In `union`, find both leaders first, and point one leader at the other. Never point `a` directly at `b`.
== why
Two small tricks keep it flat: hang the smaller group under the larger, and shorten the path whenever you walk it.
@end

@ask
? How do I recognise a topological sort?
"Must come before", "depends on", "prerequisite". If someone asks whether it's *possible*, they're asking whether there's a circle.
? What's A*?
Dijkstra with a hint about which way the goal lies. Games use it for finding paths.
@end

@card "Some tasks must come before others. Find an order." Which algorithm? :: Topological sort: repeatedly do tasks that wait for nothing. If some never become ready, there's a circle.
@card When does Dijkstra fail? :: With negative costs.
