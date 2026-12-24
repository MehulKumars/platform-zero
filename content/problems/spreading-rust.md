---
title: Spreading rust
pattern: Graphs
level: 2
core: yes
lesson: dsa/graphs
sig: rust(plate:int[][])->int
time: O(rows · cols)
space: O(rows · cols)
decoys: O((rows · cols)²), O(rows + cols), O(rows · cols · log n)
limits: up to 50 × 50
---
Cells are empty (0), clean metal (1) or rusty (2). Every day, rust spreads to clean neighbours above, below, left and right. After how many days is no clean metal left? Return -1 if that never happens.
== cases
[[2, 1, 1], [1, 1, 0], [0, 1, 1]] => 4
[[2, 0, 1]] => -1
[[0, 0]] => 0
[[1]]
== hint
All the rusty cells spread at the same time. What does that mean for the start of your search?
== hint
Put **all** of them in the queue at the beginning, with day 0.
== solution
from collections import deque

def rust(plate):
    rows, cols = len(plate), len(plate[0])
    queue = deque()
    clean = 0
    for r in range(rows):
        for c in range(cols):
            if plate[r][c] == 2:
                queue.append((r, c, 0))
            elif plate[r][c] == 1:
                clean += 1
    days = 0
    while queue:
        r, c, days = queue.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and plate[nr][nc] == 1:
                plate[nr][nc] = 2
                clean -= 1
                queue.append((nr, nc, days + 1))
    return days if clean == 0 else -1
== brute
def rust(plate):
    d = 0
    while True:
        new = [(r, c) for r in range(len(plate)) for c in range(len(plate[0])) if plate[r][c] == 1 and any(0 <= y < len(plate) and 0 <= x < len(plate[0]) and plate[y][x] == 2 for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)))]
        if not new: return -1 if any(1 in row for row in plate) else d
        for r, c in new: plate[r][c] = 2
        d += 1
== gen
def gen(rng, n):
    C = rng.randint(1, 4); return [[[rng.choice([0, 1, 1, 1, 2]) for _ in range(C)] for _ in range(rng.randint(1, 4))]]
== approach
BFS with several starting points. The rings grow from all of them together, so each cell is reached on the right day.
== pitfalls
A separate BFS from every rusty cell gives the right answer, slowly. And check at the end that nothing clean is left.
== follow
For every cell, how far is the nearest rusty one?
The same search, but write the day into the cell.
