---
title: Room for the marquee
pattern: Grid DP
level: 2
core: yes
lesson: dsa/dp-grids
sig: largest(ground:int[][])->int
time: O(rows · cols)
space: O(cols)
decoys: O(rows · cols · min(rows, cols)), O((rows · cols)²), O(rows + cols)
limits: at least 1 row and 1 column; up to 300 × 300
---
You're putting up a square marquee in a park. A survey splits the ground into equal square cells: 0 means clear, 1 means something is in the way, such as a tree or a bench.

The marquee must stand on whole cells, with its sides along the grid lines, and every cell under it must be clear. Return the side length, in cells, of the largest marquee that fits. If no cell is clear, return 0. If several places fit the largest size, the answer is still that one number.
== cases
[[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 1]] => 2
[[0, 1], [1, 0]] => 1
[[1]] => 0
[[0]]
[[0, 0, 0], [0, 0, 0], [0, 0, 0]]
[[0, 0, 0, 0, 0]]
[[0, 0, 0], [0, 1, 0], [0, 0, 0]]
[[1, 0], [0, 0]]
[[0, 0, 1, 0, 0], [0, 0, 1, 0, 0], [1, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
== notes
Several 2 by 2 squares are clear, but every 3 by 3 one touches an obstacle.
Single clear cells that only touch at a corner don't make a square.
There is nowhere to stand.
== hint
Pick one cell and ask for the largest clear square that has this cell as its bottom right corner. What would the smaller squares nearby tell you?
== hint
A square of side k ends here only if squares of side k − 1 end at the cell above, the cell to the left and the cell diagonally up and left. So the answer here is 1 plus the smallest of those three.
== hint
Go row by row keeping one row of side lengths. Before overwriting an entry, save it: it's the diagonal value for the next cell.
== solution
def largest(ground):
    row = [0] * (len(ground[0]) + 1)
    best = 0
    for line in ground:
        diagonal = 0
        for c, blocked in enumerate(line, 1):
            above = row[c]
            row[c] = 0 if blocked else 1 + min(diagonal, above, row[c - 1])
            diagonal = above
            best = max(best, row[c])
    return best
== brute
def largest(ground):
    R, C = len(ground), len(ground[0]); best = 0
    for k in range(1, min(R, C) + 1):
        for r in range(R - k + 1):
            for c in range(C - k + 1):
                if not any(ground[i][j] for i in range(r, r + k) for j in range(c, c + k)): best = k
    return best
== gen
def gen(rng, n):
    C = rng.randint(1, 6); p = rng.choice([0.1, 0.25, 0.5])
    return [[[int(rng.random() < p) for _ in range(C)] for _ in range(rng.randint(1, 6))]]
def big(rng): return [[[0] * 300 for _ in range(300)]]
== slow
def largest(ground):
    R, C = len(ground), len(ground[0]); best = 0
    for r in range(R):
        for c in range(C):
            k = 0
            while r + k < R and c + k < C:
                if any(ground[r + k][j] for j in range(c, c + k + 1)) or any(ground[i][c + k] for i in range(r, r + k + 1)): break
                k += 1
            best = max(best, k)
    return best
== approach
The first solution most people write stands on each cell and grows a square from there, checking the new cells every time it gets bigger. It works, but neighbouring squares cover almost the same ground, so the same cells are inspected thousands of times on a large open field.

Describe each square by its bottom right cell, and let `side` be the largest clear square ending there. A square of side k ending at a clear cell contains three squares of side k − 1: one ending above, one ending to the left, one ending diagonally up and left. So all three neighbours need at least k − 1.

The reverse holds too. If all three reach k − 1, those three squares plus the current cell cover the whole k by k square. So:

- blocked cell: side 0
- clear cell: 1 + the smallest of the three neighbouring sides

Fill row by row and keep the largest side seen. One row of sides is enough if you save the value you're about to overwrite, which is the next cell's diagonal. That's O(rows · cols) time and O(cols) space.
== pitfalls
Looking only above and to the left misses the far corner. In [[1, 0], [0, 0]] the last cell would get side 2, though the top left is blocked.

Losing the diagonal: after `row[c]` is overwritten, the old value is gone unless you saved it first.

Forgetting to reset the diagonal to 0 at the start of each row carries a number over from the end of the previous one.

Returning the value of the last cell is wrong: the best square can end anywhere, so track the maximum.
== follow
Count every clear square of every size instead.
Add up all the side values. A cell with side k is the bottom right corner of exactly k clear squares, of sides 1 to k, so the sum counts each square once.
== draw
ground = [[0, 0, 1, 0], [0, 0, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]]
blocked_ = [(r, c) for r in range(4) for c in range(4) if ground[r][c]]
sides = [["·"] * 4 for _ in range(4)]; row = [0] * 5; best = 0
show(2, grid(ground, bad=blocked_, name="ground"), grid(sides, name="side of the largest square ending here"), vars(best=best), note="1 marks an obstacle. Each cell below will get the side of the largest clear square whose bottom right corner it is.")
for r, line in enumerate(ground):
    diag = 0
    for c, b in enumerate(line, 1):
        above = row[c]; left = row[c - 1]
        row[c] = 0 if b else 1 + min(diag, above, left)
        d, diag = diag, above; best = max(best, row[c]); sides[r][c - 1] = row[c]
        if r == 0:
            if c == 4: show(8, grid(ground, bad=blocked_, name="ground"), grid(sides, name="side of the largest square ending here"), vars(best=best), note="Top row: nothing lies above, so a clear cell can only hold side 1 and an obstacle holds 0.")
            continue
        if c == 1 and r > 0: continue
        x = c - 1
        note = f"Obstacle: no square can end here, so 0." if b else f"Diagonal {d}, above {above}, left {left}. The smallest is {min(d, above, left)}, so the side here is {row[c]}."
        marks = [(r - 1, x - 1), (r - 1, x), (r, x - 1)] if x else [(r - 1, x)]
        extra = {"ask": ("What side ends at this cell?", [str(row[c]), str(1 + max(d, above, left)), str(min(d, above, left))])} if (r, x) in ((2, 2), (3, 3)) else {}
        size = row[c]; square = [(i, j) for i in range(r - size + 1, r + 1) for j in range(x - size + 1, x + 1)]
        show(8, grid(ground, ok=square, bad=blocked_, name="ground"), grid(sides, hi=(r, x), ok=marks, name="side of the largest square ending here"), vars(best=best), note=note, **extra)
show(11, grid(ground, bad=blocked_, name="ground"), grid(sides, ok=[(r, c) for r in range(4) for c in range(4) if sides[r][c] == best], name="side of the largest square ending here"), vars(best=best), note=f"The largest number anywhere is {best}, so a marquee of side {best} fits and nothing bigger does.")
