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
limits: up to 60 × 60
---
`#` is land and `.` is water. Land cells that touch up, down, left or right belong to the same island. How many islands are there?
== cases
["##..", "#..#", "...#"] => 2
["#.#", ".#.", "#.#"] => 5
["..."] => 0
== hint
Each cell is a node. An island is one connected group.
== hint
Go through all cells. At land you haven't seen: count one, and mark the entire island.
== solution
def islands(map):
    rows, cols = len(map), len(map[0])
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
== approach
Every cell is entered once and looks at four neighbours, so it's O(rows × cols), whatever the shape.
== pitfalls
With recursion, a map full of land can break Python's limit of about 1,000 calls. Your own stack is safe.
== follow
The map is too big for memory.
Read it row by row, and join groups in neighbouring rows with union-find.
