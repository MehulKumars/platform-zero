---
title: Blank the broken lines
pattern: Maths and geometry
level: 2
core: no
lesson: dsa/maths-geometry
sig: blank(readings:int[][])->void
time: O(rows · cols)
space: O(1)
decoys: O(rows · cols · (rows + cols)), O(rows + cols), O((rows · cols)²)
limits: 1 × 1 up to 200 × 200; readings are from -1 to 1,000
---
A greenhouse has sensors in a rectangular grid, and `readings` lists their values row by row. A broken sensor reports -1. It also upsets the wiring, so nothing in its row or its column can be trusted.

Change the grid **in place** so that every cell in a row or column with a broken sensor holds -1. Only sensors that reported -1 at the start count: cells you blank don't spread further. Return nothing, and use only a few extra variables.
== cases
[[5, 6, 7], [8, -1, 9], [4, 3, 2]] => [[5, -1, 7], [-1, -1, -1], [4, -1, 2]]
[[1, 2, -1], [3, 4, 5]] => [[-1, -1, -1], [3, 4, -1]]
[[0, 4], [6, 2]] => [[0, 4], [6, 2]]
[[-1]] => [[-1]]
[[3]] => [[3]]
[[1, 2], [-1, 4], [5, 6]] => [[-1, 2], [-1, -1], [-1, 6]]
[[1, -1, 3, 4]] => [[-1, -1, -1, -1]]
[[-1, 2, 3], [4, 5, 6], [7, 8, 9]] => [[-1, -1, -1], [-1, 5, 6], [-1, 8, 9]]
== notes
The broken sensor in the middle blanks the middle row and the middle column.
The broken sensor is in the first row and the last column.
No sensor reports -1, so nothing changes. 0 is a normal reading.
== hint
Why is it dangerous to blank a row as soon as you find a broken sensor? What can you no longer tell afterwards?
== hint
All you need to know is which rows and which columns are broken, one yes or no each. The grid's own first row and first column have exactly that many places.
== hint
Remember in two variables whether the first row and first column were broken. Then mark in them, blank the inner cells from the marks, and blank the first row and column last.
== solution
def blank(readings):
    rows, cols = len(readings), len(readings[0])
    first_row = -1 in readings[0]
    first_col = any(row[0] == -1 for row in readings)
    for r in range(1, rows):
        for c in range(1, cols):
            if readings[r][c] == -1:
                readings[r][0] = readings[0][c] = -1
    for r in range(1, rows):
        for c in range(1, cols):
            if readings[r][0] == -1 or readings[0][c] == -1:
                readings[r][c] = -1
    if first_row:
        for c in range(cols):
            readings[0][c] = -1
    if first_col:
        for r in range(rows):
            readings[r][0] = -1
== brute
def blank(readings):
    broken = [(r, c) for r, row in enumerate(readings) for c, v in enumerate(row) if v == -1]
    for r, c in broken:
        for j in range(len(readings[0])): readings[r][j] = -1
        for i in range(len(readings)): readings[i][c] = -1
== gen
def gen(rng, n):
    rows, cols = rng.randint(1, 5), rng.randint(1, 5); p = rng.choice([0, 0.1, 0.3])
    return [[[-1 if rng.random() < p else rng.randint(0, 9) for _ in range(cols)] for _ in range(rows)]]
== wrong
def blank(readings):
    rows, cols = len(readings), len(readings[0])
    for r in range(rows):
        for c in range(cols):
            if readings[r][c] == -1:
                readings[r][0] = readings[0][c] = -1
    for r in range(1, rows):
        for c in range(1, cols):
            if readings[r][0] == -1 or readings[0][c] == -1:
                readings[r][c] = -1
    if readings[0][0] == -1:
        for c in range(cols):
            readings[0][c] = -1
        for r in range(rows):
            readings[r][0] = -1
== wrong
def blank(readings):
    for r in range(len(readings)):
        for c in range(len(readings[0])):
            if readings[r][c] == -1:
                for j in range(len(readings[0])):
                    readings[r][j] = -1
                for i in range(len(readings)):
                    readings[i][c] = -1
== approach
The usual first solution copies the grid, then for every -1 in the copy blanks a row and a column in the original. With many broken sensors in one row it blanks that same row once for each of them, and it stores the whole grid twice.

What do you need to remember? Only one yes or no per row and one per column. A cell must be blanked when its row **or** its column says yes.

The grid already has a place for each of those answers: `readings[r][0]` for row `r`, and `readings[0][c]` for column `c`. Writing -1 there loses nothing, since that cell is going to be blanked anyway.

The one problem is that the first row and column then mix two meanings. So settle them first:

1. Note whether the first row, and whether the first column, had a -1 of its own.
2. For each inner -1, mark the start of its row and of its column.
3. Blank each inner cell whose row or column is marked.
4. Blank the first row and column if step 1 said so.

The order matters: the marks are read in step 3 before step 4 overwrites them.

Every cell is visited a constant number of times, so the time is O(rows · cols), with two flags of extra space.
== pitfalls
Blanking while you search spreads without end. In `[[5, 6, 7], [8, -1, 9], [4, 3, 2]]`, the new -1 to the right of the broken sensor looks broken too.

`readings[0][0]` can't stand for both the first row and the first column. In `[[1, 2, -1], [3, 4, 5]]` only the first row is broken, so the 3 must survive. Use two separate flags.

Blank the first row and column last. Doing it early turns every mark into "yes".
== follow
Broken sensors report 0 and readings may be any number, including negative ones. What changes?
Only the value you test for and write. The marks stay safe, because a cell is only overwritten with the blank value when it is going to be blanked in the end.
== follow
The grid is too big for memory and arrives one row at a time.
Keep one flag per column and write each row's verdict as it passes: that is O(cols) memory. A second pass over the data then blanks the marked rows and columns.
== draw
g = [[5, 6, 7, 8], [9, 1, -1, 2], [3, 4, 5, 6], [-1, 7, 8, 9]]
rows, cols = 4, 4
first_row = -1 in g[0]; first_col = any(row[0] == -1 for row in g)
def pic(line, note, ask=None, **m):
    show(line, grid(g, **m), vars(first_row=first_row, first_col=first_col), note=note, ask=ask)
pic(3, "Row 0 has no -1 of its own, so `first_row` is false.", hi=[(0, c) for c in range(4)])
pic(4, "Column 0 does have one, at the bottom. Remember that now, before column 0 is used for marks.", hi=[(r, 0) for r in range(4)])
for r in range(1, rows):
    for c in range(1, cols):
        if g[r][c] == -1:
            g[r][0] = g[0][c] = -1
            pic(8, f"Row {r}, column {c} is broken. Mark the first cell of its row and the first cell of its column.", hi=[(r, c)], bad=[(r, 0), (0, c)])
pic(7, "No other inner cell holds -1. Row 3 was already marked by its own reading in column 0.", ask=("Which inner cells will be blanked?", ["those in row 1, row 3 or column 2", "only those in row 1 and column 2", "all of them"]))
for r in range(1, rows):
    hit = []
    for c in range(1, cols):
        if g[r][0] == -1 or g[0][c] == -1:
            g[r][c] = -1; hit.append((r, c))
    pic(12, f"Row {r}: " + ("its first cell is marked, so every inner cell goes." if g[r][0] == -1 else "the row isn't marked, so only the cell under the marked column goes."), bad=hit, hi=[(r, 0), (0, 2)])
pic(13, "`first_row` is false, so the rest of row 0 keeps its readings. The -1 there is column 2's own blank.", dim=[(0, 0), (0, 1), (0, 3)])
for r in range(rows): g[r][0] = -1
pic(18, "`first_col` is true, so blank column 0 last, after all its marks have been used.", bad=[(r, 0) for r in range(4)])
pic(18, "Done in place, with two flags and no copy.", ok=[(0, 1), (0, 3), (2, 1), (2, 3)])
