---
title: Model it as a graph
goal: Choose the graph and the algorithm from a story.
min: 40
needs: dsa/graphs, dsa/bfs, dsa/ordering-routes, dsa/union-find, dsa/shortest-paths, dsa/spanning-trees
checkpoint: yes
---
Problems in this unit rarely mention graphs. Before choosing an algorithm, write down three things: what a **node** is, what an **edge** is, and what's being asked about them. Then count the nodes and edges, because that count is your cost.

@rule From the question to the method
| The question | Method | Cost |
|---|---|---|
| Can I get there? Which things are connected? | DFS or BFS | O(V + E) |
| Fewest steps, every step alike | BFS | O(V + E) |
| Steps cost 0 or 1 | 0-1 BFS | O(V + E) |
| Cheapest route, no negative costs | Dijkstra | O((V + E) log V) |
| Cheapest route with negative costs, or a limit on edges | Bellman-Ford | O(V × E), or O(k × E) |
| All pairs, small V | Floyd-Warshall | O(V³) |
| What order, given "before" rules? | topological sort | O(V + E) |
| Connected yet, while links are added? | union-find | nearly O(1) per operation |
| Connect everything most cheaply | minimum spanning tree | O(E log E) |
@end

@walk text One ferry network, six questions
There are 40 harbours and 90 two-way ferry lines, each with a fare and a sailing time.
== step
| question = Can you get from Kelby to Orme at all?
| model = harbour = node, line = edge
| method = DFS
Fares and times don't matter, so ignore them. One search answers it.
== step
| question = What's the trip with the fewest changes?
| method = BFS
Same graph. Every line counts as one step, so rings of equal distance work.
== step
| question = What's the cheapest trip?
| method = Dijkstra on fares
Costs differ, and none is negative.
== step
| question = The cheapest trip, using the pass once
| model = node = (harbour, used), so 80 nodes
| method = Dijkstra
| ask: A pass makes one chosen line free. What's the node now? :: (harbour, pass already used) | the line that's free | the harbour, as before
The same harbour with and without the pass has different futures, so it's two nodes.
== step
| question = Which lines must the company keep so every harbour stays reachable, at the least running cost?
| method = minimum spanning tree
This one is about the total of the chosen lines, and no particular trip.
== step
| question = Storms close lines one by one. After each closure, are Kelby and Orme still connected?
| method = union-find, backwards
The closures are known from the log, so add the lines back from last to first.
@end

@sort Choose the method for each
== buckets
BFS
Dijkstra
Topological sort
Union-find
== items
1 Fewest button presses to get a display from 1 to 100, with buttons "double" and "subtract 1" | Numbers are nodes, a press is an edge, and every press counts the same.
3 A kitchen's recipes use other recipes as ingredients. What can be made first? | "Uses" gives before and after.
4 Friendships are added all day. After each, how big is one person's circle? | Groups only merge, and questions arrive between merges.
2 The fastest way through a warehouse where some aisles are slower to cross | Different non-negative costs.
1 How many moves until a rumour placed in one seat reaches the whole hall, if each move it passes from every seat that has it to all their neighbours? | All steps alike, and the answer is the last ring.
3 Can a set of software upgrades be applied, if some must follow others? | It's possible exactly when there's no cycle.
== why
The deciding words are about costs (equal or not), direction ("must follow") and whether links arrive over time.
@end

@quiz A maze of 30 by 30 cells has 4 kinds of key. You carry every key you've picked up. At most how many nodes does the state graph have?
- 900 | That counts places only. Which keys you hold changes which doors open, so it's part of the state.
- 3,600, which is 900 × 4 | Four keys can be held in any combination, not only one at a time.
+ 14,400, which is 900 × 16 | Yes. Each key is held or not, giving 2⁴ = 16 sets, for each of 900 cells.
@end

@code py The stubborn suitcase
A lock has four wheels showing digits, starting at `"0000"`. A move turns one wheel one notch up or down, and 9 and 0 are neighbours. Codes in `jammed` must never be shown. Return the fewest moves to reach `target`, or -1.
== starter
from collections import deque

def turns(jammed, target):
    return -1
== solution
from collections import deque

def turns(jammed, target):
    bad = set(jammed)
    if "0000" in bad:
        return -1
    seen = {"0000"}
    queue = deque([("0000", 0)])
    while queue:
        code, d = queue.popleft()
        if code == target:
            return d
        for i in range(4):
            for step in (1, -1):
                nxt = code[:i] + str((int(code[i]) + step) % 10) + code[i + 1:]
                if nxt not in bad and nxt not in seen:
                    seen.add(nxt)
                    queue.append((nxt, d + 1))
    return -1
== tests
check("one notch", turns([], "0001"), 1)
check("wrapping round", turns([], "9090"), 2)
check("start is the goal", turns([], "0000"), 0)
check("go the long way", turns(["0001"], "0002"), 4)
check("walled in", turns(["1000", "9000", "0100", "0900", "0010", "0090", "0001", "0009"], "5555"), -1)
check("start jammed", turns(["0000"], "0000"), -1)
check("farthest code", turns([], "5555"), 20)
== wrong
def turns(jammed, target):
    if target in jammed or "0000" in jammed: return -1
    return sum(min(int(c), 10 - int(c)) for c in target)
== hint
The codes are the nodes. How many are there, and how many neighbours does each have?
== hint
BFS from `"0000"`. Build each neighbour when you need it, with `% 10` for the wrap, and skip jammed codes.
== why
10,000 nodes with 8 neighbours each. Nothing is built in advance, because the neighbours can be worked out from the code.
@end

@code py The delivery round
A van starts at depot 0. It must visit stops 1 to n − 1. A rule `[a, b]` means stop a must be visited before stop b. The van always goes next to the **lowest-numbered** stop whose rules are satisfied. `roads` holds two-way `[u, v, minutes]`, and driving through a stop doesn't count as visiting it. Return the total driving time, or -1 if the round can't be done.
== starter
import heapq

def round_time(n, rules, roads):
    return -1
== solution
import heapq

def round_time(n, rules, roads):
    then = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in rules:
        then[a].append(b)
        waiting[b] += 1
    ready = [i for i in range(1, n) if waiting[i] == 0]
    order = []
    while ready:
        s = heapq.heappop(ready)
        order.append(s)
        for t in then[s]:
            waiting[t] -= 1
            if waiting[t] == 0:
                heapq.heappush(ready, t)
    if len(order) < n - 1:
        return -1
    near = [[] for _ in range(n)]
    for u, v, m in roads:
        near[u].append((v, m))
        near[v].append((u, m))
    total, here = 0, 0
    for goal in order:
        dist = {here: 0}
        heap = [(0, here)]
        while heap:
            d, u = heapq.heappop(heap)
            if u == goal:
                break
            if d > dist[u]:
                continue
            for v, m in near[u]:
                if v not in dist or d + m < dist[v]:
                    dist[v] = d + m
                    heapq.heappush(heap, (d + m, v))
        if goal not in dist:
            return -1
        total += dist[goal]
        here = goal
    return total
== tests
line = [[0, 1, 2], [1, 2, 3], [2, 3, 4]]
check("in number order", round_time(4, [], line), 9)
check("a rule forces doubling back", round_time(4, [[3, 1]], line), 16)
check("one stop", round_time(2, [], [[0, 1, 9]]), 9)
check("through another stop", round_time(3, [], [[0, 1, 10], [0, 2, 1], [2, 1, 2]]), 5)
check("rules in a circle", round_time(3, [[1, 2], [2, 1]], line[:2]), -1)
check("a stop with no road", round_time(3, [], [[0, 1, 1]]), -1)
== wrong
def round_time(n, rules, roads):
    then = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in rules:
        then[a].append(b); waiting[b] += 1
    order = [i for i in range(1, n) if waiting[i] == 0]
    for s in order:
        for t in then[s]:
            waiting[t] -= 1
            if waiting[t] == 0: order.append(t)
    if len(order) < n - 1: return -1
    direct = {}
    for u, v, m in roads: direct[u, v] = direct[v, u] = m
    total, here = 0, 0
    for goal in order:
        if (here, goal) not in direct: return -1
        total += direct[here, goal]; here = goal
    return total
== hint
There are two separate questions: in what order, and how long between one stop and the next?
== hint
Kahn's algorithm with a heap gives the order. Then run Dijkstra from each stop to the following one.
== why
The order depends only on the rules, and the driving times only on the roads, so you can solve them one after the other.
@end

@open A game has a 20 by 20 board. A robot must reach the exit. Floor tiles cost 1 move. It may carry one crate at a time, and dropping a crate on a water tile makes that tile into floor for good. There are 3 crates and 10 water tiles. Before writing any code, describe the graph.
== model
A node is everything that affects the future: the robot's cell, whether it's carrying, which crates are still in their places, and which water tiles have been filled. An edge is one move: step to a side neighbour that is floor or filled water, pick up a crate on the current cell, or drop the carried crate into an adjacent water tile. Every edge costs one move, so BFS from the start state finds the fewest moves, stopping at the first state whose cell is the exit. A crate that has left its place is either in the robot's arms or used up in a water tile, and at most 3 tiles can ever be filled, so the number of states is at most about 400 × 2 × 8 crate sets × the ways to fill up to 3 of 10 tiles (176), a little over a million. That is large for Python but finite, and states are generated as they're reached rather than built first.
== rubric
- The state includes more than the robot's position
- Each kind of move is listed as an edge
- BFS is chosen because every move costs the same
- There's an estimate of how many states exist
- Neighbours are generated when needed
@end

@spot py Each corridor takes some minutes, and this should return the quickest time from room a to room b. Which line is to blame?
== code
def quickest(near, a, b):
    queue, seen = deque([(a, 0)]), {a}
    while queue:
        room, t = queue.popleft()  #!!
        if room == b:  ~~ the goal test is fine once rooms come out in the right order
            return t
        for nxt, minutes in near[room]:
            if nxt not in seen:
                seen.add(nxt)  ~~ marking here is right for BFS, and becomes wrong only because this can't stay BFS
                queue.append((nxt, t + minutes))
    return -1
== why
Taking the oldest entry processes rooms by the number of corridors, and the question is about minutes. The queue has to hand out the **smallest time**, so it must be a heap popped with `heappop`. With that change, the mark also has to move to the moment a room is popped.
@end

@code py Doors on timers
`halls` holds two-way `[a, b, walk, period]`. The door to a hall can only be entered when the clock is a multiple of `period`. Then walking takes `walk` minutes. You may wait in rooms. Starting in room `a` at minute 0, return the earliest minute you can be in room `b`, or -1.
== starter
import heapq

def arrive(n, halls, a, b):
    return -1
== solution
import heapq

def arrive(n, halls, a, b):
    near = [[] for _ in range(n)]
    for u, v, walk, period in halls:
        near[u].append((v, walk, period))
        near[v].append((u, walk, period))
    best = {a: 0}
    heap = [(0, a)]
    while heap:
        t, u = heapq.heappop(heap)
        if u == b:
            return t
        if t > best[u]:
            continue
        for v, walk, period in near[u]:
            leave = (t + period - 1) // period * period
            if v not in best or leave + walk < best[v]:
                best[v] = leave + walk
                heapq.heappush(heap, (leave + walk, v))
    return -1
== tests
check("open at once", arrive(2, [[0, 1, 4, 10]], 0, 1), 4)
check("wait for the door", arrive(3, [[0, 1, 3, 1], [1, 2, 2, 5]], 0, 2), 7)
check("the longer walk has no wait", arrive(4, [[0, 1, 1, 1], [1, 3, 1, 100], [0, 2, 5, 1], [2, 3, 5, 1]], 0, 3), 10)
check("already there", arrive(1, [], 0, 0), 0)
check("no way", arrive(3, [[0, 1, 1, 1]], 0, 2), -1)
check("both ways", arrive(2, [[1, 0, 2, 3]], 0, 1), 2)
== wrong
import heapq
def arrive(n, halls, a, b):
    near = [[] for _ in range(n)]
    for u, v, walk, period in halls:
        near[u].append((v, walk, period)); near[v].append((u, walk, period))
    heap = [(0, 0, a)]; seen = set()
    while heap:
        walked, t, u = heapq.heappop(heap)
        if u == b: return t
        if u in seen: continue
        seen.add(u)
        for v, walk, period in near[u]:
            leave = (t + period - 1) // period * period
            heapq.heappush(heap, (walked + walk, leave + walk, v))
    return -1
== hint
If you're in a room at minute t, when can you step through a door with period p?
== hint
The first multiple of p that is at least t is `(t + p - 1) // p * p`. Run Dijkstra on arrival times, using that in place of `t + walk`.
== why
Dijkstra still works because getting to a room earlier never makes you arrive later anywhere: you could always wait. The wait depends on **when** you get there, so it can't be written into the edge as a fixed length.
@end

@ask
? How do I know the state is complete?
Ask whether two visits to the same node could be allowed different moves. If they could, something is missing from the node.
? Should I build the whole graph first?
Only if it's given as a list of edges. Grids, puzzles and locks can work out neighbours as they go, and many states are never reached.
? What if two methods fit?
Take the simpler one. BFS also answers reachability, and Dijkstra also works with equal costs, but each extra feature is extra code to get wrong.
@end

@card What do you write down before choosing a graph algorithm? :: What a node is, what an edge is, what is asked, and how many nodes and edges there are.
@card When must the state be more than a position? :: When what you carry or have done changes which moves are possible.
