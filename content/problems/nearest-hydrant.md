---
title: Hose length for every square
pattern: Breadth-first search
level: 2
core: yes
lesson: dsa/bfs
sig: hoses(site:int[][])->int[][]
time: O(rows · cols)
space: O(rows · cols)
decoys: O((rows · cols)²), O(rows · cols · log(rows · cols)), O(rows + cols)
limits: from 1 × 1 up to 120 × 120
---
A fire officer has a site map as a grid: 0 is open ground, 1 is a hydrant and 2 is a building. A hose is laid square by square, up, down, left or right, and can't pass through a building.

Return a grid of the same size giving, for every square, the fewest steps to any hydrant. A hydrant's own square is 0. Buildings, and open squares no hydrant can reach, are -1. There may be several hydrants, or none.
== cases
[[1, 0, 0], [0, 2, 0], [0, 0, 1]] => [[0, 1, 2], [1, -1, 1], [2, 1, 0]]
[[0, 2, 1]] => [[-1, -1, 0]]
[[0, 0], [0, 0]] => [[-1, -1], [-1, -1]]
[[1]] => [[0]]
[[1, 0, 0, 0, 1]] => [[0, 1, 2, 1, 0]]
[[1, 2, 0], [0, 2, 0], [0, 0, 0]] => [[0, -1, 6], [1, -1, 5], [2, 3, 4]]
== notes
Each open square takes whichever of the two hydrants is closer.
The building blocks the only way from the left square.
With no hydrant on the site, nothing can be reached.
== hint
Searching from one open square finds its hydrant. What happens if you turn the question round and start at the hydrants?
== hint
Let every hydrant spread outwards at the same speed. Whichever wave reaches a square first came from its closest hydrant.
== hint
Start with all hydrants in one queue at distance 0. A distance of -1 means "not reached yet", so set it when you queue the square.
== solution
from collections import deque

def hoses(site):
    rows, cols = len(site), len(site[0])
    dist = [[-1] * cols for _ in range(rows)]
    queue = deque()
    for r in range(rows):
        for c in range(cols):
            if site[r][c] == 1:
                dist[r][c] = 0
                queue.append((r, c))
    while queue:
        r, c = queue.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and site[nr][nc] == 0 and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                queue.append((nr, nc))
    return dist
== brute
def hoses(site):
    rows, cols = len(site), len(site[0])
    d = [[0 if v == 1 else 10**9 for v in row] for row in site]
    changed = True
    while changed:
        changed = False
        for r in range(rows):
            for c in range(cols):
                if site[r][c] != 0: continue
                near = [d[y][x] + 1 for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)) if 0 <= y < rows and 0 <= x < cols]
                if near and min(near) < d[r][c]:
                    d[r][c] = min(near); changed = True
    return [[-1 if v >= 10**9 else v for v in row] for row in d]
== gen
def gen(rng, n):
    cols = rng.randint(1, 5)
    return [[[rng.choice([0, 0, 0, 1, 2]) for _ in range(cols)] for _ in range(rng.randint(1, 5))]]

def big(rng):
    site = [[0] * 120 for _ in range(120)]
    site[0][0] = 1
    return [site]
== slow
from collections import deque

def hoses(site):
    rows, cols = len(site), len(site[0])
    def nearest(r, c):
        if site[r][c] == 2:
            return -1
        queue, seen = deque([(r, c, 0)]), {(r, c)}
        while queue:
            y, x, d = queue.popleft()
            if site[y][x] == 1:
                return d
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < rows and 0 <= nx < cols and site[ny][nx] != 2 and (ny, nx) not in seen:
                    seen.add((ny, nx))
                    queue.append((ny, nx, d + 1))
        return -1
    return [[nearest(r, c) for c in range(cols)] for r in range(rows)]
== approach
The first idea is to search from each open square until it meets a hydrant. Each search is correct, but neighbouring squares explore almost the same ground, and that happens once per square: O((rows · cols)²).

Turn it round. A path from a square to a hydrant is also a path from the hydrant to the square, with the same length. So the hydrants can do the searching.

One search per hydrant would still repeat work. Instead, imagine an extra starting point joined to every hydrant. A breadth-first search from it reaches all the hydrants first, so you can skip it and begin with all of them in the queue.

1. Fill the answer with -1.
2. Set every hydrant to 0 and put it in the queue.
3. Take a square. Each open neighbour still at -1 gets this distance plus one and joins the queue.

The queue always holds distances in order: all the 0s, then the 1s, and so on. So a square is first reached along a shortest route, and it never needs updating.

Each square is queued at most once and looks at four neighbours, so time and space are O(rows · cols).
== pitfalls
One search per hydrant, keeping the smallest number, is right but repeats the whole map each time. A site that is half hydrants makes it quadratic.
Setting the distance when a square leaves the queue instead of when it enters lets it be added several times, as in any 2 × 2 open block next to a hydrant.
Walking through buildings gives `[[0, 2, 1]]` the answer 2 for the left square. It should be -1.
== follow
Where should one new hydrant go so that the longest hose is as short as possible?
Trying each open square means one search per square, O((rows · cols)²) in total. For each candidate, start from the current distances and only spread where the new hydrant improves them, then keep the candidate with the smallest maximum. That saves a lot in practice, though the worst case stays the same.
== follow
Moving over mud costs 2 and over paving costs 1.
The plain queue relies on every step costing the same. Use a priority queue ordered by distance, with all hydrants in it at 0, which is Dijkstra's algorithm with several sources.
== draw
site = [[1, 0, 0], [0, 2, 0], [0, 0, 1]]
rows = cols = 3
dist = [[-1] * cols for _ in range(rows)]
q = []
def pic(hi=None):
    return (grid(site, name="site", dim=[(1, 1)]), grid(dist, name="dist", hi=hi, ok=[(r, c) for r in range(rows) for c in range(cols) if dist[r][c] >= 0]), queue([f"({r},{c})" for r, c in q], "queue"))
show(5, *pic(), note="1 marks a hydrant and 2 a building. Every distance starts at -1, meaning not reached.")
for r in range(rows):
    for c in range(cols):
        if site[r][c] == 1:
            dist[r][c] = 0
            q.append((r, c))
            show(11, *pic((r, c)), note=f"Hydrant at ({r},{c}) goes in with distance 0. All hydrants go in before any searching, so they spread together.")
asked = False
while q:
    r, c = q.pop(0)
    new = []
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        if 0 <= nr < rows and 0 <= nc < cols and site[nr][nc] == 0 and dist[nr][nc] == -1:
            dist[nr][nc] = dist[r][c] + 1
            q.append((nr, nc))
            new.append((nr, nc))
    extra = {}
    if new and not asked:
        asked = True
        extra = {"ask": ("Which squares are taken from the queue next?", ["the other hydrant", "the squares added last"])}
    show(17 if new else 14, *pic(new or (r, c)), note=(f"From ({r},{c}) at distance {dist[r][c]}, the unreached neighbours {', '.join(str(s) for s in new)} get {dist[r][c] + 1}. That is their shortest, since closer squares were handled first." if new else f"({r},{c}) has no unreached neighbour. Whoever got there first already gave them a distance at least as small."), **extra)
