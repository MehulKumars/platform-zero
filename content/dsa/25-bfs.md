---
title: Breadth-first search
goal: Find the fewest steps, and prove that they're the fewest.
min: 32
needs: dsa/graphs
---
Two ways of walking the same graph. Tap the nodes in the order each one would visit them.

@sim visit {"kind":"graph"}
First all neighbours of the start before anything further away, then one route as far as it goes.
== why
The second order is depth-first search from the last lesson. The first one is new. It finishes everything one edge away, then everything two edges away, and so on. That's **breadth-first search**, or BFS.
@end

## From the slow way to the fast one

You want the fewest edges from a start to a goal. A slow method that certainly works: try every path with DFS, taking your marks back on the way out, and keep the shortest. On a grid the number of paths grows exponentially, so it's hopeless beyond tiny sizes.

The waste is that it walks long paths before anyone has looked at the short ones. So ask the question in order of length. Which nodes are 0 steps away? Only the start. Which are 1 step away? Its neighbours. Which are 2 steps away? The neighbours of those, **except** the ones already listed.

Each ring is built from the ring before it. A **queue**, where you add at the back and take from the front, does this by itself: nodes leave in the order they arrived. In Python that's `collections.deque`, whose `popleft()` costs O(1).

@viz Rings spreading over a floor
S is the top left cell and `#` is a wall. A number is that cell's distance, written at the moment the cell joins the queue.
== draw
from collections import deque
rows = ["....", ".##.", "....", "#.#."]
R, C = len(rows), len(rows[0])
walls = [(r, c) for r in range(R) for c in range(C) if rows[r][c] == "#"]
d = {(0, 0): 0}
q = deque([(0, 0)])
done = []
def pic(hi=None, new=()):
    g = [["#" if rows[r][c] == "#" else d.get((r, c), "") for c in range(C)] for r in range(R)]
    return grid(g, hi=list(new) or ([hi] if hi else []), ok=done, dim=walls)
def names():
    return [f"({r},{c})" for r, c in q]
show(None, pic(new=[(0, 0)]), queue(names()), note="The start is 0 steps away. It's the only thing in the queue.")
while q:
    r, c = q.popleft()
    new = []
    for nr, nc in ((r + 1, c), (r, c + 1), (r - 1, c), (r, c - 1)):
        if 0 <= nr < R and 0 <= nc < C and rows[nr][nc] == "." and (nr, nc) not in d:
            d[(nr, nc)] = d[(r, c)] + 1
            q.append((nr, nc))
            new.append((nr, nc))
    done.append((r, c))
    what = f"adds {len(new)} cell{'s' if len(new) != 1 else ''} with distance {d[(r, c)] + 1}" if new else "has no unmarked open neighbour"
    show(None, pic(new=new), queue(names()), note=f"Take ({r},{c}), at distance {d[(r, c)]}, from the front. It {what}.", ask=(f"(0,1) is about to leave the queue. Where do its new neighbours go?", ["to the back, behind (1,0)'s neighbour", "to the front, so they're next"]) if (r, c) == (1, 0) else None)
show(None, pic(), note=f"The queue is empty. Every number is the fewest steps from S, and the far corner is {d[(3, 3)]} steps away.")
@end

@rule Breadth-first search
1. Put the start in a queue, and mark it with distance 0.
2. Take the node at the **front**.
3. For each neighbour without a mark: mark it with this distance plus 1, and add it at the **back**.
4. Repeat from 2 until the queue is empty or you've reached your goal.

Mark a node when you **add** it, not when you take it out. Every node enters the queue once, so the time is O(V + E).
@end

@why Why the first number a node gets is the smallest
At any moment the queue holds nodes of one distance d, followed by nodes of distance d + 1, and nothing else. That's true at the start, with only distance 0. Taking a d from the front can only add d + 1 at the back, so it stays true.

So nodes leave in order of distance. Suppose a node's true distance is k. Its neighbour on a shortest route has distance k − 1, leaves before any node of distance k is processed, and marks it k if nothing already has. No earlier node can give it a smaller number, or a route shorter than k would exist.
@end

@quiz A version of BFS marks a node when it takes it **out** of the queue, and skips it if it's already marked. What happens?
- The distances come out wrong | The first copy of a node to leave the queue still has the smallest distance, so the answers stay right.
+ One node can sit in the queue many times, so the queue can grow to about one entry per edge | Right. Every neighbour that's processed before the node leaves adds another copy. On a graph with many edges that wastes a lot of memory and time.
- It loops forever | Marked nodes are skipped when they leave, so their neighbours are expanded only once and the queue does empty.
@end

@code py Fewest steps through a maze
`grid` has 0 for open and 1 for wall. Return the fewest steps from the top left to the bottom right, moving up, down, left or right, or -1.
== starter
from collections import deque

def shortest(grid):
    return -1
== solution
from collections import deque

def shortest(grid):
    rows, cols = len(grid), len(grid[0])
    if grid[0][0] or grid[-1][-1]:
        return -1
    queue = deque([(0, 0, 0)])
    seen = {(0, 0)}
    while queue:
        r, c, d = queue.popleft()
        if (r, c) == (rows - 1, cols - 1):
            return d
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and not grid[nr][nc] and (nr, nc) not in seen:
                seen.add((nr, nc))
                queue.append((nr, nc, d + 1))
    return -1
== tests
check("round a wall", shortest([[0, 1, 0], [0, 1, 0], [0, 0, 0]]), 4)
check("needs to go up", shortest([[0, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 0]]), 10)
check("blocked", shortest([[0, 1], [1, 0]]), -1)
check("one cell", shortest([[0]]), 0)
check("goal is a wall", shortest([[0, 0], [0, 1]]), -1)
check("open room", shortest([[0] * 30 for _ in range(30)]), 58)
== wrong
from collections import deque
def shortest(grid):
    rows, cols = len(grid), len(grid[0])
    queue = deque([(0, 0, 0)]); seen = {(0, 0)}
    while queue:
        r, c, d = queue.pop()
        if (r, c) == (rows - 1, cols - 1): return d
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and not grid[nr][nc] and (nr, nc) not in seen:
                seen.add((nr, nc)); queue.append((nr, nc, d + 1))
    return -1
== hint
Each queue entry needs the cell and its distance. Keep a set of cells that have ever been added.
== hint
Use `popleft`. Check that a neighbour is inside the grid, open and unseen, then mark it and append it with `d + 1`.
== why
The check for walls at the two ends handles inputs where no walk can begin or finish.
@end

@predict py This takes from the back of the queue instead. The shortest route from a to d is one edge. What does it print?
near = {"a": ["d", "b"], "b": ["c"], "c": ["d"], "d": []}

todo = [("a", [])]
while todo:
    node, path = todo.pop()
    if node == "d":
        print(len(path))
        break
    for v in near[node]:
        todo.append((v, path + [node]))
== options
1
3
2
== output
3
== why
`pop()` takes the newest entry, so this is depth-first: it follows b, then c, and reaches d after three edges. The direct edge was added first and is still waiting at the bottom.
@end

## Getting the route back

Distances don't tell you which way to walk. When you mark a node, also record where you came from: `parent[v] = u`. Afterwards, start at the goal, follow parents until you reach the start, and reverse the list. The dictionary `parent` can replace the set of marks, because a node is in it exactly when it's been added.

## Several starts at once

Two fires start at the two ends of a corridor of rooms. When does each room catch? Don't run two searches and compare. Put **both** ends in the queue with distance 0.

@walk text Two fires in a corridor of 7 rooms
== step
| row rooms: 0 | . | . | . | . | . | 0
| row queue: room1 | room7
Both burning rooms are distance 0. It's as if one invisible start had an edge to each of them.
== step
| row rooms: 0 | 1 | . | . | . | 1 | 0
| row queue: room2 | room6
Each fire spreads one room.
== step
| row rooms: 0 | 1 | 2 | . | 2 | 1 | 0
| row queue: room3 | room5
| ask: Which rooms get distance 2? :: rooms 3 and 5 | only room 3 | rooms 3, 4 and 5
The queue still holds one distance, or two neighbouring ones, so the proof above still applies.
== step
| row rooms: 0 | 1 | 2 | 3 | 2 | 1 | 0
| row queue: room4
Room 4 is reached once, at distance 3, by whichever side gets to it first. Each room holds its distance to the **nearest** fire, after one pass.
@end

If you need to know when each ring ends (to count minutes, say), take the queue's length at the start of a round and handle exactly that many:

```py
minute = 0
while queue:
    for _ in range(len(queue)):   # only what was here when the minute began
        spread_from(queue.popleft())
    minute += 1
```

@code py Distance to the nearest printer
`office` is a list of equal-length strings: `P` printer, `#` wall, `.` floor. Return a grid of numbers: for each cell, the fewest steps to any printer. Walls, and cells no printer can reach, get -1.
== starter
from collections import deque

def to_printer(office):
    return []
== solution
from collections import deque

def to_printer(office):
    rows, cols = len(office), len(office[0])
    far = [[-1] * cols for _ in range(rows)]
    queue = deque()
    for r in range(rows):
        for c in range(cols):
            if office[r][c] == "P":
                far[r][c] = 0
                queue.append((r, c))
    while queue:
        r, c = queue.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and office[nr][nc] != "#" and far[nr][nc] == -1:
                far[nr][nc] = far[r][c] + 1
                queue.append((nr, nc))
    return far
== tests
check("one printer", to_printer(["P.."]), [[0, 1, 2]])
check("two printers", to_printer(["P...P"]), [[0, 1, 2, 1, 0]])
check("behind a wall", to_printer(["P#.", "##."]), [[0, -1, -1], [-1, -1, -1]])
check("walls bend the path", to_printer(["P#.", ".#.", "..."]), [[0, -1, 6], [1, -1, 5], [2, 3, 4]])
check("no printers", to_printer([".."]), [[-1, -1]])
== wrong
from collections import deque
def to_printer(office):
    rows, cols = len(office), len(office[0])
    far = [[-1] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if office[r][c] != "P": continue
            far[r][c] = 0
            queue = deque([(r, c)])
            while queue:
                y, x = queue.popleft()
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= ny < rows and 0 <= nx < cols and office[ny][nx] != "#" and far[ny][nx] == -1:
                        far[ny][nx] = far[y][x] + 1
                        queue.append((ny, nx))
    return far
== hint
Before the loop starts, what should be in the queue? All of the printers, each with distance 0.
== hint
The result grid can be your mark: -1 means not reached yet. Never step onto `#`.
== why
One search from all printers costs O(rows × cols). One search per printer costs that much **each**, and if the searches share marks the first printer claims cells that are nearer to another.
@end

## The node can be more than a place

A node is whatever you need to know to decide what can happen next. If a maze has one key and one locked door, standing on a cell **with** the key and **without** it are different situations. So the node is `(cell, has_key)`, and you mark that pair.

@code py A wall you may break once
The same maze as before, but you may walk through **at most one** wall cell. Return the fewest steps from top left to bottom right, or -1. The start and goal are open.
== starter
from collections import deque

def shortest(grid):
    return -1
== solution
from collections import deque

def shortest(grid):
    rows, cols = len(grid), len(grid[0])
    queue = deque([(0, 0, 0, 0)])
    seen = {(0, 0, 0)}
    while queue:
        r, c, broke, d = queue.popleft()
        if (r, c) == (rows - 1, cols - 1):
            return d
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols:
                used = broke + grid[nr][nc]
                if used <= 1 and (nr, nc, used) not in seen:
                    seen.add((nr, nc, used))
                    queue.append((nr, nc, used, d + 1))
    return -1
== tests
check("straight through", shortest([[0, 1, 0]]), 2)
check("two walls in a row", shortest([[0, 1, 1, 0]]), -1)
check("save the break for later", shortest([[0, 1, 0, 0, 1, 0], [0, 1, 0, 1, 1, 0], [0, 0, 0, 1, 1, 0]]), 11)
check("no walls needed", shortest([[0, 0], [0, 0]]), 2)
== wrong
from collections import deque
def shortest(grid):
    rows, cols = len(grid), len(grid[0])
    queue = deque([(0, 0, 0, 0)]); seen = {(0, 0)}
    while queue:
        r, c, broke, d = queue.popleft()
        if (r, c) == (rows - 1, cols - 1): return d
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols:
                used = broke + grid[nr][nc]
                if used <= 1 and (nr, nc) not in seen:
                    seen.add((nr, nc)); queue.append((nr, nc, used, d + 1))
    return -1
== hint
Arriving at a cell with the break still unused is better than arriving with it spent. Can one mark per cell remember both?
== hint
Mark `(row, column, walls_used)`. A step costs `grid[nr][nc]` of your allowance, and the total may not pass 1.
== why
With one mark per cell, the fast route that spends the break claims the cell first, and the slower route that still has it is thrown away. The state graph is at most twice the size of the grid.
@end

## When the neighbours aren't listed

In a word puzzle, two words are neighbours if they differ in one letter. Comparing every pair of n words costs O(n² × L) for length L. Instead, file each word under its patterns with one letter blanked: `cat` goes under `*at`, `c*t` and `ca*`. A word's neighbours are the words sharing a pattern.

@code py Show the chain
Return a shortest chain of words from `start` to `goal`, where each word differs from the one before in exactly one letter and every word after `start` is in `words`. Return `[]` if there's none.
== starter
from collections import deque

def chain(start, goal, words):
    return []
== solution
from collections import deque

def chain(start, goal, words):
    filed = {}
    for w in words:
        for i in range(len(w)):
            filed.setdefault(w[:i] + "*" + w[i + 1:], []).append(w)
    parent = {start: None}
    queue = deque([start])
    while queue:
        word = queue.popleft()
        if word == goal:
            path = []
            while word is not None:
                path.append(word)
                word = parent[word]
            return path[::-1]
        for i in range(len(word)):
            for other in filed.get(word[:i] + "*" + word[i + 1:], []):
                if other not in parent:
                    parent[other] = word
                    queue.append(other)
    return []
== tests
def good(start, goal, words, length):
    p = chain(start, goal, words)
    return len(p) == length and p[0] == start and p[-1] == goal and all(w in words for w in p[1:]) and all(sum(x != y for x, y in zip(a, b)) == 1 for a, b in zip(p, p[1:]))
check("cold to warm", good("cold", "warm", ["cord", "card", "ward", "warm", "wold", "word"], 5), True)
check("no chain", chain("cat", "dog", ["cot", "dog"]), [])
check("already there", chain("sun", "sun", []), ["sun"])
check("goal missing from the list", chain("hit", "hot", ["hat"]), [])
check("the short way wins", good("aaa", "abb", ["baa", "bab", "bbb", "aab", "abb"], 3), True)
== wrong
def chain(start, goal, words):
    seen = {start}
    def dfs(path):
        if path[-1] == goal: return path
        for w in words:
            if w not in seen and sum(x != y for x, y in zip(w, path[-1])) == 1:
                seen.add(w)
                p = dfs(path + [w])
                if p: return p
        return []
    return dfs([start])
== hint
BFS with a `parent` dictionary: it's both the mark and the way back.
== hint
Build the pattern dictionary once. When you pop the goal, follow parents back to `start`, whose parent is `None`, then reverse.
== why
Building the patterns costs about O(n × L²) including the slicing, and each word is expanded once. A depth-first version finds **a** chain, often a long one.
@end

## Steps that cost 0 or 1

BFS counts edges. If edges have different costs, the rings no longer match the distances. One special case still works with a deque: every edge costs 0 or 1. A 0 edge leads to a node that is just as close, so put it at the **front**. A 1 edge goes to the **back**. This is **0-1 BFS**.

@viz Free rides and paid rides
The number on an edge is its cost. The number under a node is the best cost found so far.
== draw
from collections import deque
at = {"A": (0, 1), "B": (1, 0), "C": (1, 2), "D": (2, 1), "E": (3, 1)}
edges = [("A", "B", 1), ("A", "C", 0), ("C", "D", 1), ("B", "E", 1), ("D", "E", 0), ("C", "B", 0)]
near = {k: [] for k in at}
for u, v, w in edges:
    near[u].append((v, w))
dist = {k: float("inf") for k in at}
dist["A"] = 0
q = deque(["A"])
done = []
def pic(hi=None, path=None):
    return graph(edges, at=at, directed=True, sub=dict(dist), hi=hi, ok=done, path=path)
show(None, pic(), queue(q, "deque"), note="A costs 0. Everything else is unknown.")
while q:
    u = q.popleft()
    if u in done:
        show(None, pic(u), queue(q, "deque"), note=f"An older entry for {u}. {u} has already been expanded, so skip it.")
        continue
    done.append(u)
    for v, w in near[u]:
        if dist[u] + w < dist[v]:
            was = dist[v]
            dist[v] = dist[u] + w
            (q.appendleft if w == 0 else q.append)(v)
            show(None, pic(u, [(u, v)]), queue(q, "deque"), note=f"{u} → {v} costs {w}, so {v} can be had for {dist[v]}" + (f", better than {was}" if was != float("inf") else "") + f". It goes to the {'front' if w == 0 else 'back'}.", ask=("Next is C → B, which costs 0, and B already costs 1. What happens to B?", ["its cost drops to 0 and it goes to the front", "nothing, it already has a cost"]) if (u, v) == ("C", "D") else None)
show(None, pic(), note="The deque is empty. B's first cost, 1, was later beaten by a free route through C, so here a mark may improve after it's first set.")
@end

The loop keeps the same promise as before: the deque holds costs d and then d + 1. A node's cost can still drop once, so update when the new cost is **smaller**, not only when the node is unmarked. For any other weights you need the next tool, in the lesson on shortest paths.

## Searching from both ends

If each node has about b neighbours and the goal is d steps away, one search may touch about bᵈ nodes. Two searches that meet in the middle touch about 2 × b^(d/2). For b = 10 and d = 6 that's a million against two thousand. Grow one whole ring at a time, always from the side whose ring is smaller:

```py
def both_ends(a, b, neighbours):       # edges work both ways
    if a == b:
        return 0
    front, back, seen, steps = {a}, {b}, {a, b}, 0
    while front and back:
        if len(front) > len(back):
            front, back = back, front
        steps += 1
        ring = set()
        for u in front:
            for v in neighbours(u):
                if v in back:          # the two rings touch
                    return steps
                if v not in seen:
                    seen.add(v)
                    ring.add(v)
        front = ring
    return -1
```

It helps only when you know the goal in advance.

@ask
? Can't DFS find shortest paths if I keep the best distance per node?
You can, but a node has to be explored again each time its distance improves, which can happen many times. BFS gets each distance right the first time.
? Why is `list.pop(0)` a problem?
It shifts every remaining item forward, so each take costs O(n). `deque.popleft()` costs O(1).
? Does BFS work on directed graphs?
Yes. Follow edges in their direction only. The ring argument doesn't change.
@end

@card Why does BFS find the fewest steps? :: The queue holds distance d then d+1 only, so nodes leave in order of distance and each is first marked by a nearest one.
@card When do you mark a node in BFS? :: When you add it to the queue, so it can't be added twice.
@card How does one BFS find the nearest of many sources? :: Put all sources in the queue at distance 0 before the loop.
@card In 0-1 BFS, where does each neighbour go? :: A cost-0 edge to the front of the deque, a cost-1 edge to the back.
