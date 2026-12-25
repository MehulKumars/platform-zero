---
title: Graphs: BFS and DFS
goal: Explore anything connected, and choose the right order to do it in.
min: 12
needs: dsa/trees
---
A graph is things and the connections between them: friends, roads, links, or cells in a grid. Problems rarely say "graph". Look for "connected", "reach", "spread" or "fewest steps".

@sim visit {"kind":"graph"}
Explore from A. First breadth-first (all neighbours before going further), then depth-first.
== why
**BFS** moves out in rings, so the first time it reaches something is by the shortest route. **DFS** follows one path to its end. Both visit each node once: O(nodes + connections).
@end

@code py Fewest steps through a maze
`grid` has 0 for open and 1 for wall. Return the fewest steps from the top left to the bottom right (up, down, left, right), or -1.
== starter
from collections import deque

def shortest(grid):
    rows, cols = len(grid), len(grid[0])
    queue = deque([(0, 0, 0)])   # row, column, steps
    seen = {(0, 0)}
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
check("needs to go up", shortest([[0, 1, 0, 0], [0, 1, 0, 1], [0, 0, 0, 0]]), 5)
check("blocked", shortest([[0, 1], [1, 0]]), -1)
check("one cell", shortest([[0]]), 0)
check("start is a wall", shortest([[1]]), -1)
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
Take from the **front** of the queue (`popleft`), and add neighbours at the back.
== hint
Mark a cell as seen when you **add** it, not when you take it out. Otherwise it gets added many times.
== why
Swap `popleft` for `pop` and you have DFS, which finds *a* way but not the shortest.
@end

@code py Count the groups
`friends` is a list of pairs, and people are numbered 0 to n − 1. How many separate groups are there? Someone with no friends is a group of one.
== starter
def groups(n, friends):
    near = {i: [] for i in range(n)}
    return 0
== solution
def groups(n, friends):
    near = {i: [] for i in range(n)}
    for a, b in friends:
        near[a].append(b)
        near[b].append(a)
    seen = set()
    count = 0
    for person in range(n):
        if person in seen:
            continue
        count += 1
        stack = [person]
        seen.add(person)
        while stack:
            for other in near[stack.pop()]:
                if other not in seen:
                    seen.add(other)
                    stack.append(other)
    return count
== tests
check("two groups", groups(5, [[0, 1], [1, 2], [3, 4]]), 2)
check("nobody knows anybody", groups(3, []), 3)
check("a circle", groups(3, [[0, 1], [1, 2], [2, 0]]), 1)
check("no people", groups(0, []), 0)
== hint
Friendship goes both ways, so record each pair twice.
== hint
Go through everyone. If they haven't been seen, that's a new group: explore all of it, then move on.
@end

@quiz Roads have different lengths. Does BFS still find the shortest route?
- Yes | BFS counts steps, not kilometres. Three short roads can beat one long one.
+ No: use Dijkstra, which always expands the nearest node next, with a heap | Right. That's the next station.

@end

@ask
? Adjacency list or matrix?
A list (`node -> neighbours`) nearly always. A matrix takes n² memory, and pays off only when almost everything is connected.
? Recursion or a stack for DFS?
Recursion is shorter. On big inputs in Python, use a stack so you don't hit the recursion limit.
@end

@card BFS or DFS for the fewest steps? :: BFS: it reaches everything by the shortest path first, as long as every step costs the same.
@card When do you mark a node as seen in BFS? :: When you add it to the queue, not when you take it out.
