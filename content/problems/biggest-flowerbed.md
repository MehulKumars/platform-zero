---
title: The biggest flowerbed
pattern: Graphs
level: 2
core: yes
lesson: dsa/graphs
sig: largest_bed(plan:str[])->int
time: O(rows · cols)
space: O(rows · cols)
decoys: O(rows + cols), O((rows · cols)²), O(rows · cols · log(rows · cols))
limits: up to 200 × 200; a recursive fill would be too deep
---
A garden plan is a grid of text rows, where `*` is a planted square and `.` is path. Planted squares that share a side belong to the same flowerbed. Squares that only meet at a corner don't. Return the number of squares in the largest bed. If several beds tie, that shared size is the answer. A plan with no planted square, or no rows, gives 0.
== cases
["**.*", "*..*", "..**", "*..."] => 4
["*.*", ".*.", "*.*"] => 1
["..", ".."] => 0
[] => 0
["****"] => 4
["*.*", "***"] => 5
["**..", "....", "..**"] => 2
["*..***"] => 3
== notes
The beds have 3, 4 and 1 squares.
No two squares share a side.
Nothing is planted.
== hint
How would you count the squares of the one bed that contains a given planted square?
== hint
Spreading from a square to its planted neighbours visits exactly its bed. If you keep the marks between beds, no square is ever counted twice.
== hint
Scan the plan. At each unmarked planted square, start a size at 0, spread with a stack, add 1 for every square you take off it, and compare the size with the best.
== solution
def largest_bed(plan):
    rows = len(plan)
    cols = len(plan[0]) if rows else 0
    seen = set()
    best = 0
    for r in range(rows):
        for c in range(cols):
            if plan[r][c] != "*" or (r, c) in seen:
                continue
            seen.add((r, c))
            stack = [(r, c)]
            size = 0
            while stack:
                y, x = stack.pop()
                size += 1
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= ny < rows and 0 <= nx < cols and plan[ny][nx] == "*" and (ny, nx) not in seen:
                        seen.add((ny, nx))
                        stack.append((ny, nx))
            best = max(best, size)
    return best
== brute
def largest_bed(plan):
    L = {(r, c): (r, c) for r, row in enumerate(plan) for c, ch in enumerate(row) if ch == "*"}
    changed = True
    while changed:
        changed = False
        for (r, c) in L:
            for o in ((r + 1, c), (r, c + 1), (r - 1, c), (r, c - 1)):
                if o in L and L[o] < L[(r, c)]: L[(r, c)] = L[o]; changed = True
    v = list(L.values())
    return max((v.count(x) for x in set(v)), default=0)
== gen
def gen(rng, n):
    C = rng.randint(1, 5); return [["".join(rng.choice("**.") for _ in range(C)) for _ in range(rng.randint(1, 5))]]
def big(rng): return [["*" * 200] * 200]
== slow
def largest_bed(plan):
    land = {(r, c) for r, row in enumerate(plan) for c, ch in enumerate(row) if ch == "*"}
    best = 0
    for cell in land:
        seen, stack = {cell}, [cell]
        while stack:
            y, x = stack.pop()
            for o in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if o in land and o not in seen:
                    seen.add(o)
                    stack.append(o)
        best = max(best, len(seen))
    return best
== wrong
def largest_bed(plan):
    seen, best = set(), 0
    for r, row in enumerate(plan):
        for c, ch in enumerate(row):
            if ch != "*" or (r, c) in seen: continue
            stack, size = [(r, c)], 0
            while stack:
                y, x = stack.pop(); size += 1
                for o in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= o[0] < len(plan) and 0 <= o[1] < len(row) and plan[o[0]][o[1]] == "*" and o not in seen:
                        seen.add(o); stack.append(o)
            best = max(best, size)
    return best
== approach
The first solution many people write measures, from every planted square, the bed around it, and keeps the biggest number. The answer is right, but a bed of 1,000 squares is walked 1,000 times, once from each of its squares, and every walk gives the same size.

All squares of a bed reach each other, so measuring from one of them is enough. Mark every square the walk touches, and don't forget the marks when the walk ends. When the scan later comes to a marked square, its bed has already been measured. This is called a **flood fill**.

1. Look at every square, row by row.
2. Skip paths and marked squares.
3. Otherwise mark the square, put it on a stack and set the size to 0.
4. Take a square off, add 1, and put its unmarked planted neighbours on, marking them right away.
5. When the stack is empty, keep the larger of the size and the best.

Marking at the moment of pushing means a square can't get onto the stack twice, so it's counted once. Each square is pushed once and looks at four neighbours: O(rows · cols) time and space.
== pitfalls
Marking a square when it comes off the stack. In `["**", "**"]` one square can be pushed by two neighbours and counted twice. The starting square must be marked too, or a neighbour pushes it again: `["**"]` would give 3.
Using one size for the whole plan without resetting it. `["**..", "....", "..**"]` would give 4 instead of 2.
Joining corners: `["*.*", ".*.", "*.*"]` has beds of size 1.
Recursion on a 200 × 200 plan that's fully planted goes far too deep.
== follow
You may plant exactly one path square. How large can a bed get?
First flood every bed, writing a bed number on each square and recording each bed's size. Then for every path square, add 1 to the sizes of the different beds beside it, counting each bed number once. That's still O(rows · cols). If there's no path square, the answer is the whole plan.
== draw
plan = ["**.*", "*..*", "..**", "*..."]
rows, cols = 4, 4; seen = []; best = 0; bed = 0
def pic(hi=None, cur=()): return grid(plan, hi=hi, ok=[s for s in seen if s not in cur], dim=[(r, c) for r in range(rows) for c in range(cols) if plan[r][c] == "."])
show(5, pic(), vars(best=0), note="Scan the plan row by row, measuring each bed the first time you meet it.")
for r in range(rows):
    for c in range(cols):
        if plan[r][c] != "*" or (r, c) in seen:
            if (r, c) == (1, 0):
                show(9, pic((r, c)), vars(best=best), note="The scan reaches a planted square that is already marked. The walk over bed 1 went through it.", ask=("Should this bed be measured again?", ["no", "yes"]))
            continue
        bed += 1; seen.append((r, c)); st = [(r, c)]; size = 0
        show(11, pic((r, c)), vars(size=size, best=best), stack(st, name="to count"), note=f"An unmarked planted square starts bed {bed}. Its size begins at 0.")
        while st:
            y, x = st.pop(); size += 1; new = []
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < rows and 0 <= nx < cols and plan[ny][nx] == "*" and (ny, nx) not in seen:
                    seen.append((ny, nx)); st.append((ny, nx)); new.append((ny, nx))
            show(19, pic((y, x)), vars(size=size, best=best), stack(st, name="to count"), note=f"Count {(y, x)}. " + (f"Mark and stack its new neighbours: {', '.join(map(str, new))}." if new else "No new neighbours."))
        was = best; best = max(best, size)
        show(20, pic(), vars(size=size, best=best), note=f"Bed {bed} is measured: size {size}. " + (f"That beats {was}." if best > was else f"The best stays {best}."))
