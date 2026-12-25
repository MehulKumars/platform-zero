---
title: Walk in a spiral
pattern: Maths and geometry
level: 2
core: yes
lesson: dsa/maths-geometry
sig: spiral(m:int[][])->int[]
time: O(rows · cols)
space: O(1)
decoys: O(rows + cols), O((rows · cols)²), O(rows · cols · log n)
limits: 1 × 1 up to 20 × 20
---
`m` is a grid of numbers. Return all of them in spiral order: along the top, down the right side, back along the bottom, up the left, and inwards.

The numbers stand for plants in a rectangular garden, given row by row, and the gardener starts at the top left corner heading right. Every plant is listed exactly once. The garden has at least one row and one column, and it need not be square.
== cases
[[1, 2, 3], [4, 5, 6], [7, 8, 9]] => [1, 2, 3, 6, 9, 8, 7, 4, 5]
[[1, 2, 3]] => [1, 2, 3]
[[1], [2]] => [1, 2]
[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]] => [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]
[[7]] => [7]
== notes
Once round the outside, then the middle.
One row: walk it once and stop.
One column: the first step takes 1, then down takes 2.
== hint
After you've walked along the top row, will you ever need that row again? What does that do to the part of the garden still to visit?
== hint
The unvisited part is always a rectangle. Four numbers describe it, and each side you walk moves one of them inwards.
== hint
Keep `top`, `bottom`, `left` and `right`. After the top and the right side, check again that a row or column is left before walking the bottom or the left.
== solution
def spiral(m):
    out = []
    top, bottom, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(m[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(m[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(m[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(m[r][left])
            left += 1
    return out
== brute
def spiral(m):
    out = []
    while m: out += m[0]; m = [list(r) for r in zip(*m[1:])][::-1]
    return out
== gen
def gen(rng, n):
    C = rng.randint(1, 5); return [[[rng.randint(0, 99) for _ in range(C)] for _ in range(rng.randint(1, 5))]]
== wrong
def spiral(m):
    out = []
    top, bottom, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    while top <= bottom and left <= right:
        out += [m[top][c] for c in range(left, right + 1)]
        top += 1
        out += [m[r][right] for r in range(top, bottom + 1)]
        right -= 1
        out += [m[bottom][c] for c in range(right, left - 1, -1)]
        bottom -= 1
        out += [m[r][left] for r in range(bottom, top - 1, -1)]
        left += 1
    return out
== approach
A common first try walks one step at a time, turns on reaching a wall or a visited square, and keeps a second grid of "visited" flags. It asks of every square "have I been here?", and it stores a whole grid to answer.

You don't need to remember single squares. Once the top row is walked, the whole row is finished. The same goes for each side. So what's left is always a rectangle, and four numbers describe it: `top`, `bottom`, `left` and `right`.

1. Walk row `top` from left to right, then move `top` down.
2. Walk column `right` downwards, then move `right` in.
3. If a row is left, walk row `bottom` backwards, then move `bottom` up.
4. If a column is left, walk column `left` upwards, then move `left` in.
5. Repeat while the rectangle has a row and a column.

Each side takes exactly the edge of the current rectangle and then removes it, so nothing is listed twice and nothing is skipped. The checks in steps 3 and 4 matter because steps 1 and 2 may have used up the last row or column.

Every square is read once: O(rows · cols). Apart from the output there are only four numbers and two loop counters: O(1) space.
== pitfalls
Without the check before the bottom row, a single row is walked twice: `[[1, 2, 3]]` gives `[1, 2, 3, 2, 1]`.

Without the check before the left column, a tall strip repeats squares. `[[1], [2], [3]]` has its only column used up by the walk down.

Ranges that go backwards need a stop one past the end: `range(right, left - 1, -1)`. With `range(right, left, -1)`, the 3 × 3 garden loses the 7.
== follow
Fill an n × n square with 1, 2, 3… in a spiral.
Use the same four edges and the same order, but write the next number into each square instead of reading it. Start with a grid of zeros and count up from 1 until the rectangle is empty.
== follow
Return only the k-th number of the spiral, without walking all the squares.
Skip whole rings: a ring of height h and width w has 2 · (h + w) − 4 squares when both are at least 2. Subtract ring sizes from k until it fits, then work out which of the four sides it lands on.
== draw
m = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]
out_, done = [], []
top, bottom, left, right = 0, 2, 0, 3
def pic(line, cells, note, ask=None):
    for r, c in cells: out_.append(m[r][c])
    show(line, grid(m, hi=cells, dim=list(done)), vars(top=top, bottom=bottom, left=left, right=right), array(out_, name="out", index=False) if out_ else None, note=note, ask=ask)
    done.extend(cells)
pic(3, [], "The whole garden is unvisited: rows 0 to 2 and columns 0 to 3.")
pic(6, [(0, c) for c in range(4)], "Walk row `top` from `left` to `right`. It is the first side of the rectangle.")
top += 1
pic(7, [], "Row 0 is finished for good, so move `top` down.")
pic(9, [(r, right) for r in range(top, bottom + 1)], "Walk column `right` downwards. It starts at the new `top`, so the corner 4 isn't taken twice.")
right -= 1
pic(10, [], "Move `right` in. One row and three columns are still to do below.")
pic(13, [(bottom, c) for c in range(right, left - 1, -1)], "A row is left, so walk row `bottom` from right to left.", ask=("Which plants come next?", ["11, 10, 9", "9, 10, 11", "5, 6, 7"]))
bottom -= 1
pic(14, [], "Move `bottom` up.")
pic(17, [(r, left) for r in range(bottom, top - 1, -1)], "A column is left, so walk column `left` upwards. Only 5 is there.")
left += 1
pic(18, [], "Move `left` in. The rectangle is now row 1, columns 1 to 2.")
pic(6, [(1, 1), (1, 2)], "Second round: walk the top row of what's left, 6 and 7.")
top += 1; right -= 1
pic(11, [], "Now `top` is below `bottom`: no row is left. The check skips the walk back, which would list 6 again.", ask=("Will the bottom row be walked now?", ["no, no row is left", "yes, from 7 back to 6"]))
pic(19, [], "All 12 plants are listed once, in spiral order.")
