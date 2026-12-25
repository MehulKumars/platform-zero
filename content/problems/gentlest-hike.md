---
title: The gentlest hike
pattern: Shortest paths
level: 2
core: yes
lesson: dsa/shortest-paths
sig: gentlest(heights:int[][])->int
time: O(rc log rc)
space: O(rc)
decoys: O(rc), O(rc · H), O(4^(rc))
limits: up to 100 rows and columns; heights from -1,000,000 to 1,000,000
---
A walking map is a grid of heights in metres. You start at the top left square and finish at the bottom right, stepping up, down, left or right. A route is as hard as its single biggest climb. Going downhill or level costs nothing, however steep. Return the smallest possible biggest climb over all routes. Return 0 for an empty map or a single square.
== cases
[[5, 9, 6], [4, 9, 5], [3, 2, 4]] => 2
[[9, 5, 1]] => 0
[[1, 10]] => 9
[]
[[7]]
[[1, 1, 1], [9, 9, 1], [1, 1, 1], [1, 9, 9], [1, 1, 1]]
[[10, 0], [0, 10]]
[[1, 5, 9], [9, 9, 13], [20, 17, 15]]
[[0, 3, 0], [2, 9, 0], [4, 6, 5]]
[[1, 9, 1, 1, 1], [1, 9, 1, 9, 1], [1, 1, 1, 9, 1]]
== notes
Down the left side and along the bottom, the only climb is from 2 to 4. Going across the top would mean climbing 4.
Every step goes downhill.
There's one route and it climbs 9.
== hint
Two routes climb 3 then 3 then 3, and 1 then 8. Which is harder here, and what does that say about adding the climbs up?
== hint
The difficulty of a route is the maximum of its climbs, and making a route longer never lowers it. So the easiest unfinished route can be safely finalised first.
== hint
Keep, for each square, the smallest "biggest climb" found so far, and a heap of (that value, square). The new value for a neighbour is the larger of the current value and the climb to it.
== solution
import heapq

def gentlest(heights):
    if not heights or not heights[0]:
        return 0
    rows, cols = len(heights), len(heights[0])
    best = {(0, 0): 0}
    heap = [(0, 0, 0)]
    while heap:
        worst, r, c = heapq.heappop(heap)
        if (r, c) == (rows - 1, cols - 1):
            return worst
        if worst > best[(r, c)]:
            continue
        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= nr < rows and 0 <= nc < cols:
                new = max(worst, heights[nr][nc] - heights[r][c])
                if new < best.get((nr, nc), float("inf")):
                    best[(nr, nc)] = new
                    heapq.heappush(heap, (new, nr, nc))
== brute
def gentlest(heights):
    if not heights: return 0
    rows, cols = len(heights), len(heights[0])
    d = [[10**9] * cols for _ in range(rows)]; d[0][0] = 0
    for _ in range(rows * cols):
        for r in range(rows):
            for c in range(cols):
                for a, b in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                    if 0 <= a < rows and 0 <= b < cols:
                        d[r][c] = min(d[r][c], max(d[a][b], heights[r][c] - heights[a][b]))
    return d[-1][-1]
== gen
def gen(rng, n):
    if rng.random() < 0.05: return [[]]
    rows, cols = rng.randint(1, 4), rng.randint(1, 4)
    return [[[rng.randint(-6, 9) for _ in range(cols)] for _ in range(rows)]]
def big(rng):
    g = [[rng.randint(0, 1000) for _ in range(100)] for _ in range(100)]
    g[-1][-1] = 1000000
    return [g]
== slow
def gentlest(heights):
    rows, cols = len(heights), len(heights[0])
    limit = 0
    while True:
        seen, todo = {(0, 0)}, [(0, 0)]
        for r, c in todo:
            for a, b in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                if 0 <= a < rows and 0 <= b < cols and (a, b) not in seen and heights[a][b] - heights[r][c] <= limit:
                    seen.add((a, b))
                    todo.append((a, b))
        if (rows - 1, cols - 1) in seen:
            return limit
        limit += 1
== wrong
def gentlest(heights):
    if not heights or not heights[0]:
        return 0
    rows, cols = len(heights), len(heights[0])
    d = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            ways = []
            if r: ways.append(max(d[r - 1][c], heights[r][c] - heights[r - 1][c]))
            if c: ways.append(max(d[r][c - 1], heights[r][c] - heights[r][c - 1]))
            d[r][c] = min(ways, default=0)
    return max(0, d[-1][-1])
== approach
A first idea is to pick a limit, say 0 metres, and flood out from the start using only climbs within it. If the finish isn't reached, try 1, then 2. Each try walks over the same squares again, and heights can differ by two million.

Instead of guessing the limit, let the search discover it. Give each square the smallest "biggest climb" needed to get there. A route through square A to its neighbour B needs `max(value of A, climb from A to B)`.

Now take the square with the smallest value among those reached but not finished. Can some other route get there more gently? It would have to leave through another unfinished square, whose value is already at least as large, and a maximum never shrinks as the route goes on. So the value is final. That's Dijkstra's algorithm with `max` where you'd usually add.

1. Start with value 0 on the first square, in a min-heap.
2. Pop the smallest. If it's the finish, return it.
3. For each neighbour, compute the new value. If it beats what's recorded, record and push it.

There are rc squares with four steps each, so the heap sees O(rc) entries at O(log rc) each, and the records take O(rc) space.
== pitfalls
- Only moving right and down. `[[1, 1, 1], [9, 9, 1], [1, 1, 1], [1, 9, 9], [1, 1, 1]]` has a level route that winds back to the left, so the answer is 0.
- Using the absolute difference. Downhill is free, so `[[9, 5, 1]]` is 0, not 4.
- Adding the climbs. The route's difficulty is its largest one.
- Crashing on `[]`. There's no first square to read.
== follow
You're asked this for thousands of different limits: "can I finish if I never climb more than L?"
Compute the answer once with the search above. Every question is then a comparison: yes when L is at least that number. If the start and finish also change between questions, one run isn't enough, and because climbing differs by direction you'd need a search per start.
== draw
heights = [[5, 9, 6], [4, 9, 5], [3, 2, 4]]
best, done, heap = {(0, 0): 0}, [], [(0, 0, 0)]
def pic(hi=None): return grid([[f"{h} m" for h in row] for row in heights], hi=hi, ok=[p for p in done if p != hi])
def known(): return table({f"{r},{c}": v for (r, c), v in best.items()}, "smallest biggest climb (row,col)")
show(8, pic((0, 0)), known(), note="Reaching the first square takes no climbing, so its value is 0.", ask=("The square below the start is 4 m and the start is 5 m. What value will it get?", ["0, because it's downhill", "1, the difference in height"]))
while heap:
    heap.sort(); w, r, c = heap.pop(0)
    done.append((r, c))
    if (r, c) == (2, 2):
        show(12, pic((r, c)), vars(answer=w), note=f"The finish has the smallest value left, so no gentler route can turn up. The answer is {w}.")
        break
    for a, b in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
        if 0 <= a < 3 and 0 <= b < 3:
            new = max(w, heights[a][b] - heights[r][c])
            if new < best.get((a, b), 99): best[(a, b)] = new; heap.append((new, a, b))
    show(19, pic((r, c)), known(), vars(value=w), note=f"Finish the square at row {r}, column {c} ({heights[r][c]} m, value {w}). Each neighbour gets the larger of {w} and the climb to it, if that improves on what it had.")
