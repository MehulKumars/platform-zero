---
title: Across the muddy field
pattern: Grid DP
level: 2
core: yes
lesson: dsa/dp-grids
sig: cheapest(field:int[][])->int
time: O(rows · cols)
space: O(cols)
decoys: O(2^(rows + cols)), O(rows · cols · log(rows · cols)), O(rows + cols)
limits: at least 1 row and 1 column; up to 200 × 200; each patch takes 0 to 100 minutes
---
You have to cross a muddy field, mapped as a grid of patches. Each number is how many minutes it takes to get through that patch. You enter at the top left patch and leave from the bottom right one, and from a patch you may only walk to the one on its right or the one below it.

Return the smallest total number of minutes. The first and last patches count too. The field always has at least one patch, and if several routes tie, only the total matters.
== cases
[[1, 2, 9], [5, 9, 9], [1, 1, 1]] => 9
[[2, 1, 7, 3], [6, 8, 1, 2], [3, 4, 5, 1]] => 14
[[4]] => 4
[[1, 2, 3]]
[[1], [2], [3]]
[[0, 0], [0, 0]]
[[1, 100], [2, 1]]
== notes
Right, right, down, down costs 1 + 2 + 9 + 9 + 1 = 22. Down the left side and along the bottom costs 1 + 5 + 1 + 1 + 1 = 9.
2, 1, 7, 1, 2, 1.
One patch is both the way in and the way out.
== hint
Stand on any patch. Which patch did you come from?
== hint
Either the one above or the one on the left. The cheapest way to here is the cheaper of the cheapest ways to those two, plus this patch.
== hint
Work row by row and keep one row of best totals. Before you update an entry it holds the total from above, and the entry before it holds the total from the left.
== solution
def cheapest(field):
    row = [float("inf")] * len(field[0])
    row[0] = 0
    for line in field:
        row[0] += line[0]
        for c in range(1, len(line)):
            row[c] = min(row[c], row[c - 1]) + line[c]
    return row[-1]
== brute
def cheapest(field):
    def go(r, c):
        if r == len(field) - 1 and c == len(field[0]) - 1: return field[r][c]
        out = []
        if r + 1 < len(field): out.append(go(r + 1, c))
        if c + 1 < len(field[0]): out.append(go(r, c + 1))
        return field[r][c] + min(out)
    return go(0, 0)
== gen
def gen(rng, n):
    C = rng.randint(1, 5); return [[[rng.randint(0, 9) for _ in range(C)] for _ in range(rng.randint(1, 5))]]
def big(rng): return [[[rng.randint(0, 100) for _ in range(200)] for _ in range(200)]]
== slow
def cheapest(field):
    def go(r, c):
        if r == len(field) - 1 and c == len(field[0]) - 1: return field[r][c]
        out = []
        if r + 1 < len(field): out.append(go(r + 1, c))
        if c + 1 < len(field[0]): out.append(go(r, c + 1))
        return field[r][c] + min(out)
    return go(0, 0)
== wrong
def cheapest(field):
    r = c = 0; total = field[0][0]; R = len(field); C = len(field[0])
    while (r, c) != (R - 1, C - 1):
        if c == C - 1 or (r < R - 1 and field[r + 1][c] < field[r][c + 1]): r += 1
        else: c += 1
        total += field[r][c]
    return total
== approach
Many people start by walking the field: at each patch, step to whichever neighbour is quicker. That commits to a direction before seeing what lies behind it, and a cheap patch can lead into deep mud. Trying both directions everywhere is correct, but it follows every route, and works out the cheapest way onward from the same patch once for every way of arriving there.

Every route into a patch comes from above or from the left. Whatever the best route to this patch is, its earlier part must itself be the cheapest route to that neighbour. If it weren't, you could swap in the cheaper one and improve the total.

So the best total for a patch is the smaller of the two neighbours' totals, plus its own minutes.

1. The start's total is its own number.
2. The top row can only be reached from the left, the left column only from above.
3. Fill row by row. One row of totals is enough, since `row[c]` still holds the total from above when you get to it.

Each patch is visited once: O(rows · cols) time and O(cols) space.
== pitfalls
Stepping to the cheaper neighbour each time fails on [[1, 2, 9], [5, 9, 9], [1, 1, 1]]: it goes right first and pays far more than 9.

Treating a missing neighbour as 0 makes the top row look free to reach from above. In [[1, 2, 3]] the answer is 6, not 3.

Leaving out the starting patch gives 0 for [[4]].

Plain recursion without remembering results never finishes on a 200 by 200 field.
== follow
Also report which route achieves the total.
Keep the whole table of totals instead of one row. Start at the bottom right and step each time to whichever of the upper or left neighbour has the smaller total, until you're at the start. Reverse the patches you visited.
== draw
field = [[2, 1, 7, 3], [6, 8, 1, 2], [3, 4, 5, 1]]
inf = float("inf"); row = [inf] * 4; row[0] = 0
done = [["·"] * 4 for _ in range(3)]
show(3, grid(field, name="minutes per patch"), grid(done, name="cheapest total to each patch"), note="Nothing is filled yet. The start is preset so that it costs only its own minutes.")
for r, line in enumerate(field):
    for c in range(4):
        above = row[c]; left = row[c - 1] if c else inf
        if c == 0: row[0] += line[0]; at = 5; note = f"First column: the only way in is from above. {above} + {line[0]} = {row[0]}."
        else:
            row[c] = min(above, left) + line[c]; at = 7
            note = f"Top row: the only way in is from the left. {left} + {line[c]} = {row[c]}." if r == 0 else f"Above is {above}, left is {left}. The cheaper one plus this patch's {line[c]} gives {row[c]}."
        done[r][c] = row[c]
        extra = {"ask": ("What is the cheapest total here?", [str(row[c]), str(max(above, left) + line[c]), str(min(above, left))])} if (r, c) in ((1, 2), (2, 3)) else {}
        show(at, grid(field, hi=(r, c), name="minutes per patch"), grid(done, hi=(r, c), name="cheapest total to each patch"), note=note, **extra)
show(8, grid(field, ok=[(0, 0), (0, 1), (0, 2), (1, 2), (1, 3), (2, 3)], name="minutes per patch"), grid(done, ok=(2, 3), name="cheapest total to each patch"), note=f"The exit's total is {row[-1]}. The green patches are one route that costs exactly that.")
