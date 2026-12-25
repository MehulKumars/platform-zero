---
title: Count the islands
pattern: Graphs
level: 2
core: yes
lesson: dsa/graphs
sig: islands(map:str[])->int
time: O(rows · cols)
space: O(rows · cols)
decoys: O(rows + cols), O((rows · cols)²), O(rows²)
limits: up to 200 × 200; a recursive fill would be too deep
---
A sea chart is a grid of text rows. `#` is land and `.` is water. Land cells that touch up, down, left or right belong to the same island, so cells that only meet at a corner don't. Cells outside the chart are water. How many islands are there? A chart with no rows, or with no land, has none.
== cases
["##..", "#..#", "...#"] => 2
["#.#", ".#.", "#.#"] => 5
["..."] => 0
[] => 0
["###", "#.#", "###"] => 1
["#.#", "###"] => 1
== notes
One island at the top left, one down the right side.
Corners don't connect, so each land cell is alone.
No land.
== hint
If you stand on a land cell and keep walking to neighbouring land, which cells can you end up on?
== hint
Those cells are one island. The first time you meet any of them, count one, then make sure none of the others is counted again.
== hint
Scan all cells. At land you haven't seen, add 1 and spread from it with a stack, marking every land cell you reach as seen.
== solution
def islands(map):
    rows, cols = len(map), len(map[0]) if map else 0
    seen = set()
    count = 0
    for r in range(rows):
        for c in range(cols):
            if map[r][c] != "#" or (r, c) in seen:
                continue
            count += 1
            stack = [(r, c)]
            seen.add((r, c))
            while stack:
                y, x = stack.pop()
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= ny < rows and 0 <= nx < cols and map[ny][nx] == "#" and (ny, nx) not in seen:
                        seen.add((ny, nx))
                        stack.append((ny, nx))
    return count
== brute
def islands(map):
    L = {(r, c): (r, c) for r in range(len(map)) for c in range(len(map[0])) if map[r][c] == "#"}
    ch = True
    while ch:
        ch = False
        for (r, c) in L:
            for o in ((r + 1, c), (r, c + 1), (r - 1, c), (r, c - 1)):
                if o in L and L[o] < L[(r, c)]: L[(r, c)] = L[o]; ch = True
    return len(set(L.values()))
== gen
def gen(rng, n):
    C = rng.randint(1, 5); return [["".join(rng.choice("##..") for _ in range(C)) for _ in range(rng.randint(1, 5))]]
def big(rng): return [["#" * 200] * 200]
== slow
def islands(map):
    land = {(r, c) for r, row in enumerate(map) for c, ch in enumerate(row) if ch == "#"}
    firsts = set()
    for cell in land:
        seen, stack = {cell}, [cell]
        while stack:
            y, x = stack.pop()
            for o in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if o in land and o not in seen:
                    seen.add(o)
                    stack.append(o)
        firsts.add(min(seen))
    return len(firsts)
== wrong
def islands(map):
    return sum(1 for r, row in enumerate(map) for c, ch in enumerate(row)
               if ch == "#" and (r == 0 or map[r - 1][c] != "#") and (c == 0 or row[c - 1] != "#"))
== approach
A first idea is to count land cells that have no land above or to the left, taking them for the top corner of an island. It fails on a U shape, which has two such cells. A correct but slow idea is to explore the whole island from every land cell and count the different islands found, which walks an island of a thousand cells a thousand times.

Each island needs to be explored only once. Exploring from any of its cells reaches all of them, because they're connected by definition. So when the scan meets land that no earlier exploration reached, it's a new island, and everything connected to it can be marked at once. This is called a **flood fill**.

1. Look at every cell, row by row.
2. Skip water and cells already marked.
3. Otherwise add 1 to the count, put the cell on a stack and mark it.
4. Pop cells and push their unmarked land neighbours, marking them as you push, until the stack is empty.

The count goes up exactly once per island: its other cells are all marked before the scan gets to them. Every cell is pushed at most once and checks four neighbours, so O(rows · cols) time, and as much space for the marks.
== pitfalls
Joining diagonal cells. `["#.#", ".#.", "#.#"]` has 5 islands, not 1.
Counting top left corners. `["#.#", "###"]` is one island with two such corners.
With recursion, a chart full of land goes thousands of calls deep and crashes. Use your own stack.
Not checking the edges. In Python `map[-1]` is the last row, so islands on opposite sides would be joined without any error.
Reading `map[0]` of an empty chart raises an error.
== follow
Land appears one cell at a time and you must report the number of islands after each. What then?
Running the fill after every change repeats nearly all the work. Use union-find: a new land cell starts as its own island, then is joined with each land neighbour, and every join that merges two different groups lowers the count by one. Each change costs almost constant time.
== draw
sea = ["##.#", "#..#", "...#", "##.."]
rows, cols = 4, 4; seen = []; count = 0
def pic(hi=None): return grid(sea, hi=hi, ok=seen, dim=[(r, c) for r in range(rows) for c in range(cols) if sea[r][c] == "."])
show(3, pic(), vars(count=0), note="Scan row by row. No cell is marked yet.")
for r in range(rows):
    for c in range(cols):
        if sea[r][c] != "#" or (r, c) in seen:
            if (r, c) == (1, 0):
                show(8, pic((r, c)), vars(count=count), note="The scan reaches land that's already marked. The fill of island 1 went through it.", ask=("Does the count go up here?", ["no", "yes"]))
            continue
        count += 1; st = [(r, c)]; seen.append((r, c))
        show(9, pic((r, c)), vars(count=count), stack(st, name="to explore"), note=f"Unmarked land at row {r}, column {c}: a new island, number {count}.")
        while st:
            y, x = st.pop(); new = []
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < rows and 0 <= nx < cols and sea[ny][nx] == "#" and (ny, nx) not in seen:
                    seen.append((ny, nx)); st.append((ny, nx)); new.append((ny, nx))
            if new:
                show(17, pic((y, x)), vars(count=count), stack(st, name="to explore"), note=f"From {(y, x)}, mark and stack the land neighbours {', '.join(map(str, new))}. They belong to island {count}.")
show(19, pic(), vars(count=count), note="The scan is over. Every land cell was marked once, and the count rose once per island.")
