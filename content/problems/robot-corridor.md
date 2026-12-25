---
title: Robot in the warehouse
pattern: Grid DP
level: 1
core: yes
lesson: dsa/dp-grids
sig: routes(floor:int[][])->int
time: O(rows · cols)
space: O(cols)
decoys: O(2^(rows + cols)), O(rows + cols), O((rows · cols)²)
limits: at least 1 row and 1 column; up to 15 × 15
---
A robot starts in the top left cell of a warehouse floor and has to reach the bottom right cell. Each move goes one cell right or one cell down. A cell marked 1 holds crates and can't be entered. A cell marked 0 is free.

How many different routes are there? If the start or the goal holds crates, or no route exists, the answer is 0. On a floor of one free cell there is 1 route: stay put.
== cases
[[0, 0, 0], [0, 1, 0], [0, 0, 0]] => 2
[[0, 1], [1, 0]] => 0
[[0]] => 1
[[1]]
[[0, 0, 1, 0]]
[[0], [0], [0]]
[[0, 0], [0, 1]]
[[0, 0, 0], [0, 0, 0], [0, 0, 0]]
== notes
Along the top and right side, or along the left side and bottom.
Both ways out of the start are blocked.
The robot is already there.
== hint
Look at one cell in the middle of the floor. From which cells can the robot have stepped onto it?
== hint
Only from above or from the left. So the number of routes to a cell is the sum of the numbers for those two, and 0 if the cell holds crates.
== hint
Fill the cells row by row. You only need one row of counts: before you update an entry it still holds the number from the row above.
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
def big(rng): return [[[0] * 15 for _ in range(15)]]
== slow
def routes(floor):
    def go(r, c):
        if r == len(floor) or c == len(floor[0]) or floor[r][c]: return 0
        if (r, c) == (len(floor) - 1, len(floor[0]) - 1): return 1
        return go(r + 1, c) + go(r, c + 1)
    return go(0, 0)
== approach
The direct solution sends the robot both ways from every cell and counts how often it arrives. It walks every route one by one. On an open 15 by 15 floor that's about 40 million routes, and the same stretch near the goal is walked again for every way of getting to it.

Turn the question round. Instead of "where can the robot go from here?", ask "how did it get here?". The last move into a cell came from above or from the left. Those two groups of routes don't overlap, because their last moves differ, and together they're all of them. So:

- routes to a cell = routes to the cell above + routes to the cell on the left
- a cell with crates has 0
- the start has 1

Fill the cells row by row, left to right, so both neighbours are ready. You don't need the whole table. Keep one row: before you update `row[c]` it still holds the value from above, and `row[c - 1]` has already been updated, so it's the one on the left.

Each cell is handled once, O(rows · cols) time, and the single row takes O(cols) space.
== pitfalls
Starting with 1 route even when the start holds crates gives wrong answers for [[1]]. The start cell has to be tested like any other.

Leaving the old number in a blocked cell, instead of writing 0, lets routes pass through it from the row above: [[0], [1], [0]] would give 1.

Filling the whole first row with ones ignores crates in it. In [[0, 0, 1, 0]] the last cell can't be reached.
== follow
Each cell now has a cost and no cell is blocked. Find the cheapest route.
Use the same order of filling. Instead of adding the two neighbours, take the smaller of them and add the cell's own cost.
== draw
floor = [[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 0, 0]]
row = [0] * 4; row[0] = 1
shown = [["×" if floor[r][c] else "·" for c in range(4)] for r in range(4)]
crates = [(r, c) for r in range(4) for c in range(4) if floor[r][c]]
show(3, grid(shown, bad=crates, name="routes to each cell"), array(row, name="row"), note="× marks crates. There is one way to be on the start, so the row begins as 1, 0, 0, 0.")
for r, line in enumerate(floor):
    for c, blocked in enumerate(line):
        above = row[c]; left = row[c - 1] if c else 0
        if blocked: row[c] = 0; at, note = 7, "Crates: no route ends here, so write 0."
        elif c: row[c] += left; at, note = 9, f"{above} from above plus {left} from the left is {row[c]}."
        else: at, note = 4, f"First column: there is no left neighbour, so the {above} from above stays."
        if not blocked: shown[r][c] = row[c]
        if (r, c) in ((0, 0), (0, 2), (1, 0), (2, 0), (2, 2), (3, 0), (3, 2)): continue
        extra = {"ask": ("How many routes reach this cell?", [str(row[c]), str(row[c] + 1), str(left)])} if (r, c) in ((1, 2), (3, 3)) else {}
        show(at, grid(shown, hi=(r, c), bad=[x for x in crates if x != (r, c)], name="routes to each cell"), array(row, name="row", hi=c), note=note, **extra)
show(10, grid(shown, ok=(3, 3), bad=crates, name="routes to each cell"), array(row, name="row", ok=3), note=f"The last entry is the goal: {row[-1]} routes.")
