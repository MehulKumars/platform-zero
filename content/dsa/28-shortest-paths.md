---
title: Shortest paths with weights
goal: Pick the right shortest path algorithm and say why it works.
min: 40
needs: dsa/bfs, dsa/heaps, dsa/ordering-routes
---
@predict py BFS is run on a map where roads have lengths. It answers with the route that has the fewest roads. What does this print?
roads = {"home": [("park", 9), ("lane", 2)], "lane": [("hill", 2)], "hill": [("park", 2)], "park": []}

queue, seen = [("home", 0)], {"home"}
for place, km in queue:
    for nxt, d in roads[place]:
        if nxt not in seen:
            seen.add(nxt)
            queue.append((nxt, km + d))
            if nxt == "park":
                print(km + d)
== options
6
9
2
== output
9
== why
BFS reaches the park first by the single road of 9 km and marks it. The three roads through the lane total 6 km, but by then the park is taken. Fewest roads and shortest distance are different questions once roads have lengths.
@end

## One move: relaxing an edge

Keep `dist[v]`, the length of the best route to v found **so far**: 0 for the start, infinity for everything else. Now take any edge u → v of length w. If `dist[u] + w < dist[v]`, you've found a better way to v, so lower `dist[v]`. That step is called **relaxing** the edge.

Each value in `dist` is always the length of a real route (or infinity), so it's never too small. Every algorithm here relaxes edges until no value can drop. They differ in the **order**, and a good order means less repeated work.

The slowest order needs no thought: relax every edge, then do it all again until nothing changes. The waste is that an edge gets relaxed while `dist[u]` is still going to improve, so the result is thrown away later. It would be better to use an edge once, when `dist[u]` is already final. But which values are final?

## Dijkstra: the smallest one is finished

Suppose all lengths are 0 or more. Among the nodes not yet finished, take the one with the smallest `dist`. Nothing can improve it, so it's final. Relax its edges and repeat. A **heap** hands you that smallest one.

@rule Dijkstra's algorithm
1. Put `(0, start)` in a heap.
2. Pop the smallest `(d, u)`.
3. If `d > dist[u]`, the entry is **stale**: a shorter one was pushed later and has been handled. Skip it.
4. Otherwise relax every edge out of u. Each time a `dist[v]` drops, push `(dist[v], v)`.
5. Repeat until the heap is empty.

Time O((V + E) log V). Needs every length to be 0 or more.
@end

@viz Five places and two stale entries
The number under a node is its `dist`. The queue shows the heap entries, smallest first.
== draw
import heapq
at = {"S": (0, 1), "A": (1, 0), "B": (1, 2), "C": (2, 1), "D": (3, 1)}
edges = [("S", "A", 4), ("S", "B", 1), ("B", "A", 2), ("A", "C", 1), ("B", "C", 5), ("C", "D", 3)]
near = {k: [(v, w) for u, v, w in edges if u == k] for k in at}
dist = {k: float("inf") for k in at}
dist["S"] = 0
heap = [(0, "S")]
done = []
def pic(hi=None, path=None, bad=None):
    return graph(edges, at=at, directed=True, sub=dict(dist), ok=done, hi=hi, path=path, bad=bad)
def entries():
    return queue([f"({d}, {n})" for d, n in sorted(heap)], "heap")
show(None, pic(), entries(), note="Only the start has a distance.")
while heap:
    d, u = heapq.heappop(heap)
    if d > dist[u]:
        show(None, pic(bad=[u]), entries(), note=f"Pop ({d}, {u}). {u} already has {dist[u]}, which is less than {d}. This entry is stale: skip it.")
        continue
    done.append(u)
    changed = []
    for v, w in near[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(heap, (d + w, v))
            changed.append(v)
    show(None, pic(changed, [(u, v) for v, _ in near[u]]), entries(), note=f"Pop ({d}, {u}): {u} is final at {d}. " + (f"Relaxing its edges lowers {' and '.join(changed)}." if changed else "No value drops."), ask=("A now has 4. After B is popped, can A still change?", ["yes, B's edge can lower it", "no, a node's first value is final"]) if u == "S" else ("Which entry is popped next?", ["(4, A), and it's stale", "(6, C), since C was pushed later"]) if u == "A" else None)
show(None, pic(), note="Final distances. The route to D is S, B, A, C, D with length 7, although it uses the most edges.")
@end

@why Why the smallest tentative distance is final
Call the finished nodes the inside. Let u be the unfinished node with the smallest `dist`. Take **any** route from the start to u. At some point it first steps out of the inside, onto an unfinished node x.

The edge into x was relaxed when its inside end was finished, so this route already costs at least `dist[x]` by the time it reaches x. And `dist[x]` is at least `dist[u]`, because u was the smallest. The rest of the route adds 0 or more. So no route to u is shorter than `dist[u]`.
@end

@quiz Someone marks a node as finished when it's **pushed** onto the heap, so it's pushed only once. What goes wrong?
- Nothing, it saves work | On the map above, A would be locked at 4 and the better 3 through B would be refused.
+ A better route found later is refused, so some distances are too long | Yes. BFS may mark on adding because the first find is the best one. With lengths, a node is only final when it's popped.
- The heap stops being ordered | The heap orders whatever it holds. The harm is in what never gets into it.
@end

@code py Cheapest route
`roads` holds `[from, to, cost]`, one way, with no negative costs. Return the cheapest total from `a` to `b`, or -1.
== starter
import heapq

def cheapest(n, roads, a, b):
    return -1
== solution
import heapq

def cheapest(n, roads, a, b):
    out = [[] for _ in range(n)]
    for u, v, w in roads:
        out[u].append((v, w))
    dist = [float("inf")] * n
    dist[a] = 0
    heap = [(0, a)]
    while heap:
        d, u = heapq.heappop(heap)
        if u == b:
            return d
        if d > dist[u]:
            continue
        for v, w in out[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(heap, (d + w, v))
    return -1
== tests
r = [[0, 1, 10], [0, 2, 1], [2, 1, 2], [1, 3, 1]]
check("the detour is cheaper", cheapest(4, r, 0, 3), 4)
check("no way back", cheapest(4, r, 3, 0), -1)
check("already there", cheapest(4, r, 2, 2), 0)
check("free roads", cheapest(3, [[0, 1, 0], [1, 2, 0]], 0, 2), 0)
check("a direct road that's dear", cheapest(3, [[0, 2, 9], [0, 1, 2], [1, 2, 2]], 0, 2), 4)
== wrong
import heapq
def cheapest(n, roads, a, b):
    out = [[] for _ in range(n)]
    for u, v, w in roads: out[u].append((v, w))
    heap = [(0, a)]; done = {a}
    while heap:
        d, u = heapq.heappop(heap)
        if u == b: return d
        for v, w in out[u]:
            if v not in done:
                done.add(v); heapq.heappush(heap, (d + w, v))
    return -1
== hint
Each heap entry is `(cost so far, node)`, so the cheapest comes out first.
== hint
Don't stop when you first **see** `b`. Stop when you pop it.
== why
When `b` is popped, its distance is final by the argument above, so you can return without finishing the rest.
@end

@code py The last sensor to hear
A new setting is sent out from sensor `source`. `links` holds `[a, b, ms]`: a passes it to b after `ms` milliseconds, one way. Every sensor forwards it at once. After how many milliseconds does the last of the `n` sensors get it? Return -1 if one never does.
== starter
import heapq

def all_updated(n, links, source):
    return -1
== solution
import heapq

def all_updated(n, links, source):
    out = [[] for _ in range(n)]
    for a, b, ms in links:
        out[a].append((b, ms))
    dist = {source: 0}
    heap = [(0, source)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue
        for v, ms in out[u]:
            if v not in dist or d + ms < dist[v]:
                dist[v] = d + ms
                heapq.heappush(heap, (d + ms, v))
    return max(dist.values()) if len(dist) == n else -1
== tests
check("a chain", all_updated(3, [[0, 1, 4], [1, 2, 5]], 0), 9)
check("the fast way round", all_updated(3, [[0, 1, 10], [0, 2, 1], [2, 1, 1]], 0), 2)
check("one is cut off", all_updated(3, [[0, 1, 4], [2, 1, 1]], 0), -1)
check("only the source", all_updated(1, [], 0), 0)
check("starting elsewhere", all_updated(3, [[2, 0, 3], [2, 1, 7], [0, 1, 1]], 2), 4)
== wrong
def all_updated(n, links, source):
    dist = {source: 0}
    todo = [source]
    for u in todo:
        for a, b, ms in links:
            if a == u and b not in dist:
                dist[b] = dist[u] + ms
                todo.append(b)
    return max(dist.values()) if len(dist) == n else -1
== hint
Each sensor hears at the length of its shortest route from the source. Which of those is the answer?
== hint
Run Dijkstra to the end, then take the largest distance, but only if all `n` sensors have one.
== why
The messages race along every route at once, so each sensor's time is its shortest distance. The last to hear is the largest of them.
@end

## Negative lengths break it

A length can be negative: a road that earns you money, say. The proof used "the rest of the route adds 0 or more", and now it may not.

@walk text Three nodes that fool Dijkstra
The edges are S → A of 2, S → B of 5 and B → A of −4.
== step
| S = 0
| A = 2
| B = 5
Relaxing S's edges gives A 2 and B 5.
== step
| row finished: S | A
A has the smallest value, so it's popped and declared final. If A were the goal, the answer returned would be 2.
== step
| A = 1
| ask: A was popped with 2. What is the true shortest distance to A? :: 1, by way of B | 2, the value it was popped with | 5
Only now is B popped. 5 + (−4) is 1, which shows that 2 was wrong. Code that keeps a set of finished nodes refuses the change. Code with the stale check would process A again, which repairs this example but gives up both the early stop and the speed promise.
@end

## Bellman-Ford: try every edge, enough times

With negative lengths, go back to relaxing everything, and work out how many rounds are enough. A shortest route never needs to visit a node twice (repeating would mean going round a cycle that doesn't help), so it has at most V − 1 edges.

After round 1, every shortest route of 1 edge is right. After round 2, every one of up to 2 edges is right, since its first part was right already and this round relaxes its last edge. So V − 1 rounds settle everything: O(V × E).

The exception is a **negative cycle**, a loop whose lengths add to less than 0. Each lap lowers the total, so there's no shortest route. You detect it with one extra round: if anything still drops, such a cycle can be reached.

@viz Rounds over four edges
The edges are listed in an unlucky order, farthest first.
== draw
at = {"S": (0, 0), "A": (1, 0), "B": (2, 0), "C": (3, 0)}
edges = [("B", "C", 2), ("A", "B", -3), ("S", "A", 4), ("S", "B", 3)]
dist = {k: float("inf") for k in at}
dist["S"] = 0
def pic(path=None):
    return graph(edges, at=at, directed=True, sub=dict(dist), path=path)
def listing(i):
    return array([f"{u}{v}" for u, v, _ in edges], name="edges, in this order", hi=i, index=False)
show(None, pic(), note="S is 0. There are 4 nodes, so 3 rounds are always enough.")
for round_ in (1, 2, 3):
    changes = 0
    for i, (u, v, w) in enumerate(edges):
        if dist[u] + w < dist[v]:
            dist[v] = dist[u] + w
            changes += 1
            show(None, pic([(u, v)]), listing(i), vars(round=round_), note=f"Relax {u} → {v}: {v} becomes {dist[v]}.", ask=("Round 1 is over after S → B. Is C finished?", ["no, B → C was tried before B had a value", "yes, every edge has been tried"]) if (u, v) == ("S", "B") else None)
    if not changes:
        show(None, pic(), vars(round=round_), note=f"Round {round_} changes nothing, so no later round can either. Stop early.")
        break
show(None, pic([("S", "A"), ("A", "B"), ("B", "C")]), vars(rounds=3), note="Three rounds are done. The route S, A, B, C costs 4 - 3 + 2 = 3, and it has 3 edges, so it took all three rounds in this edge order.")
@end

@code py At most k flights
`flights` holds `[from, to, price]`. Return the cheapest price from `a` to `b` using **at most k** flights, or -1.
== starter
def cheapest(n, flights, a, b, k):
    return -1
== solution
def cheapest(n, flights, a, b, k):
    best = [float("inf")] * n
    best[a] = 0
    for _ in range(k):
        new = best[:]
        for u, v, price in flights:
            if best[u] + price < new[v]:
                new[v] = best[u] + price
        best = new
    return -1 if best[b] == float("inf") else best[b]
== tests
f = [[0, 1, 100], [1, 2, 100], [2, 3, 100], [0, 3, 500], [0, 2, 300]]
check("one flight only", cheapest(4, f, 0, 3, 1), 500)
check("two flights", cheapest(4, f, 0, 3, 2), 400)
check("three flights", cheapest(4, f, 0, 3, 3), 300)
check("not reachable in time", cheapest(3, [[0, 1, 5], [1, 2, 5]], 0, 2, 1), -1)
check("no flights needed", cheapest(2, [], 1, 1, 0), 0)
== wrong
def cheapest(n, flights, a, b, k):
    best = [float("inf")] * n
    best[a] = 0
    for _ in range(k):
        for u, v, price in flights:
            if best[u] + price < best[v]:
                best[v] = best[u] + price
    return -1 if best[b] == float("inf") else best[b]
== hint
One round of Bellman-Ford allows one more flight. What must a round **not** do, if it may only add one?
== hint
Copy `best` to `new`. Read from `best` and write to `new`, then swap at the end of the round.
== why
Updating in place lets a value made earlier in the same round be used again, so one round can chain several flights. That's harmless in plain Bellman-Ford and wrong when the number of flights is limited.
@end

On a graph with no cycles you need neither a heap nor rounds. Go through the nodes in topological order and relax each node's edges once. All edges into a node come from earlier nodes, so it's final when you get there, negative lengths included.

## Floyd-Warshall: every pair at once

For distances between **all** pairs of a small graph, keep a V × V table of best-known lengths. It starts with 0 from each node to itself, the edge length where there is an edge, and infinity elsewhere. Then allow the nodes, one at a time, to be used as stops on the way: for each pair i, j, is going through k shorter?

@rule Floyd-Warshall
```py
for k in range(n):          # the stop now being allowed: outermost
    for i in range(n):
        for j in range(n):
            d[i][j] = min(d[i][j], d[i][k] + d[k][j])
```
After the loop for k finishes, `d[i][j]` is the best route whose stops are all among nodes 0 to k. O(V³), fine up to a few hundred nodes in faster languages and about a hundred or two in Python. A negative value on the diagonal means a negative cycle.
@end

The order matters because each step builds on the one before: routes with stops among 0 to k are either old routes, or two old routes joined at k. Both halves must be complete for the earlier stops, which is true only if k is the outer loop.

@predict py Here k has been moved to the inside. The only route from 0 to 1 is 0 → 2 → 3 → 1.
n, INF = 4, float("inf")
d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
for u, v in [(0, 2), (2, 3), (3, 1)]:
    d[u][v] = 1
for i in range(n):
    for j in range(n):
        for k in range(n):
            d[i][j] = min(d[i][j], d[i][k] + d[k][j])
print(d[0][1], d[0][3])
== options
3 2
inf 2
inf inf
== output
inf 2
== why
The pair (0, 1) is visited once, before (0, 3) has been worked out. It never gets another chance, although the pieces exist later.
@end

## Changing what "length" or "node" means

Dijkstra needs a route's cost never to go **down** as the route gets longer, and a cheaper route to stay no dearer after the same next step. So the cost of a route can be its largest step in place of its sum: replace `d + w` with `max(d, w)`. And, as in BFS, the node can carry extra state, such as `(town, coupon used)`.

@code py The gentlest hike
`height` is a grid. A route goes from the top left to the bottom right between side neighbours, and its **effort** is the largest height difference of any single step. Return the smallest possible effort.
== starter
import heapq

def effort(height):
    return 0
== solution
import heapq

def effort(height):
    rows, cols = len(height), len(height[0])
    best = {(0, 0): 0}
    heap = [(0, 0, 0)]
    while heap:
        d, r, c = heapq.heappop(heap)
        if (r, c) == (rows - 1, cols - 1):
            return d
        if d > best[(r, c)]:
            continue
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols:
                worst = max(d, abs(height[nr][nc] - height[r][c]))
                if (nr, nc) not in best or worst < best[(nr, nc)]:
                    best[(nr, nc)] = worst
                    heapq.heappush(heap, (worst, nr, nc))
== tests
check("flat way round", effort([[1, 9, 1], [1, 9, 1], [1, 1, 1]]), 0)
check("many small steps beat one big one", effort([[1, 2, 3], [9, 9, 4], [9, 9, 5]]), 1)
check("one cell", effort([[7]]), 0)
check("must climb", effort([[1, 5]]), 4)
check("go up and left again", effort([[1, 2, 3], [8, 9, 4], [7, 6, 5], [8, 20, 20], [9, 10, 11]]), 1)
== wrong
def effort(height):
    rows, cols = len(height), len(height[0])
    best = [[10**9] * cols for _ in range(rows)]
    best[0][0] = 0
    for r in range(rows):
        for c in range(cols):
            for pr, pc in ((r - 1, c), (r, c - 1)):
                if pr >= 0 and pc >= 0:
                    best[r][c] = min(best[r][c], max(best[pr][pc], abs(height[r][c] - height[pr][pc])))
    return best[-1][-1]
== hint
What should a heap entry's first number be, if the cost of a route is its worst step so far?
== hint
The new cost is `max(d, abs(difference))`. Everything else is Dijkstra.
== why
Extending a route can't make its largest step smaller, so the proof still holds. A table filled left to right and top to bottom misses routes that go up or left.
@end

@code py One half-price ticket
`roads` holds two-way `[a, b, price]`. You have one voucher that halves the price of one road (round down). Return the cheapest total from town 0 to town n − 1, or -1.
== starter
import heapq

def cheapest(n, roads):
    return -1
== solution
import heapq

def cheapest(n, roads):
    near = [[] for _ in range(n)]
    for a, b, w in roads:
        near[a].append((b, w))
        near[b].append((a, w))
    best = {(0, 0): 0}
    heap = [(0, 0, 0)]
    while heap:
        d, u, used = heapq.heappop(heap)
        if u == n - 1:
            return d
        if d > best[(u, used)]:
            continue
        for v, w in near[u]:
            options = [(d + w, used)]
            if not used:
                options.append((d + w // 2, 1))
            for cost, flag in options:
                if (v, flag) not in best or cost < best[(v, flag)]:
                    best[(v, flag)] = cost
                    heapq.heappush(heap, (cost, v, flag))
    return -1
== tests
check("halve the only road", cheapest(2, [[0, 1, 9]]), 4)
check("the voucher changes the route", cheapest(3, [[0, 1, 6], [1, 2, 6], [0, 2, 16]]), 8)
check("save it for the big one", cheapest(4, [[0, 1, 2], [1, 3, 30], [0, 2, 10], [2, 3, 10]]), 15)
check("cut off", cheapest(3, [[0, 1, 1]]), -1)
check("already there", cheapest(1, []), 0)
== wrong
import heapq
def cheapest(n, roads):
    near = [[] for _ in range(n)]
    for a, b, w in roads:
        near[a].append((b, w)); near[b].append((a, w))
    heap = [(0, 0, [])]; done = set()
    while heap:
        d, u, taken = heapq.heappop(heap)
        if u == n - 1: return d - (max(taken, default=0) - max(taken, default=0) // 2)
        if u in done: continue
        done.add(u)
        for v, w in near[u]:
            heapq.heappush(heap, (d + w, v, taken + [w]))
    return -1
== hint
The same town with the voucher and without it are different situations.
== hint
Make the node `(town, used)`. From an unused node, each road offers two moves: full price, or half price and now used.
== why
The state graph has twice as many nodes and three times as many edges, so the cost is still O((V + E) log V). Finding the cheapest route first and discounting it afterwards can pick the wrong route.
@end

@sort Which tool fits each question?
== buckets
BFS
Dijkstra
Bellman-Ford
Floyd-Warshall
== items
1 Fewest changes of train between two stations | Every step costs the same.
2 Quickest drive, with a travel time on each road | Weights are 0 or more, one start.
3 Best chain of currency trades, where some steps count as negative cost | Negative weights rule out Dijkstra.
4 The distance between every pair of 80 depots | All pairs, and V is small.
2 The safest route, where safety is set by the worst road on it | Dijkstra with max in place of plus.
1 Fewest moves to solve a sliding puzzle | An unweighted graph of board states.
== why
Each step down this list, from BFS to Dijkstra to Bellman-Ford, assumes less about the weights and pays more for it.
@end

@ask
? Why allow stale entries at all?
Python's `heapq` can't lower the priority of an entry already inside. Pushing a new one and skipping the old one is the usual way round that.
? How do I get the route itself?
Record `parent[v] = u` every time `dist[v]` drops, then walk back from the goal.
? What about maximising instead of minimising?
"Longest route" in a general graph has no known fast method. In a graph without cycles, use topological order and take the maximum.
@end

@card Why is Dijkstra's smallest tentative distance final? :: Any other route must leave the finished set at a node that's at least as far, and the rest adds 0 or more.
@card When is a node finished in Dijkstra? :: When it's popped, not when it's pushed.
@card How many rounds does Bellman-Ford need, and what does one more tell you? :: V − 1, because a shortest route has at most V − 1 edges. A further improvement means a negative cycle.
@card Which loop is outermost in Floyd-Warshall? :: k, the node being allowed as a stop.
