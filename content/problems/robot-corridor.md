---
title: Robot in the warehouse
pattern: Dynamic programming
level: 1
core: yes
lesson: dsa/dynamic-programming
sig: routes(floor:int[][])->int
time: O(rows · cols)
space: O(cols)
decoys: O(2^(rows + cols)), O(rows + cols), O((rows · cols)²)
limits: up to 15 × 15
---
A robot starts at the top left, and moves only right or down. Cells with a 1 are blocked. How many routes lead to the bottom right?
== cases
[[0, 0, 0], [0, 1, 0], [0, 0, 0]] => 2
[[0, 1], [1, 0]] => 0
[[0]] => 1
[[1]]
== hint
From where can the robot step onto a cell?
== hint
Routes to a cell = routes to the one above + routes to the one on its left.
== solution
def routes(floor):
    row = [0] * len(floor[0])
    row[0] = 1
    for line in floor:
        for c, blocked in enumerate(line):
            if blocked:
                row[c] = 0
            elif c:
                row[c] += row[c - 1]
    return row[-1]
== brute
def routes(floor):
    def go(r, c):
        if r == len(floor) or c == len(floor[0]) or floor[r][c]: return 0
        if (r, c) == (len(floor) - 1, len(floor[0]) - 1): return 1
        return go(r + 1, c) + go(r, c + 1)
    return go(0, 0)
== gen
def gen(rng, n):
    C = rng.randint(1, 5); return [[[int(rng.random() < 0.2) for _ in range(C)] for _ in range(rng.randint(1, 5))]]
== approach
One row is enough: before the update, `row[c]` holds the value from above, and `row[c - 1]` is already the one on the left.
== pitfalls
The start itself may be blocked. A wall in the first row blocks everything after it.
== follow
Each cell costs something. Find the cheapest route.
Replace "add both" with "the smaller one, plus my cost".
