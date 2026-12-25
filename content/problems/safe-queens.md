---
title: Queens that leave each other alone
pattern: Backtracking
level: 3
core: yes
lesson: dsa/backtracking
sig: queens(n:int)->int
time: O(n!)
space: O(n)
decoys: O(2ⁿ), O(n³), O(n²)
limits: 1 ≤ n ≤ 8
---
In how many ways can you place `n` queens on an n × n chessboard so that no two attack each other? A queen attacks every square in its row, its column and both of its diagonals.

Return the number of ways. The queens are identical, but two boards that are mirror images or rotations of each other count separately if the queens stand on different squares. If no placement exists, return 0.
== cases
4 => 2
1 => 1
2 => 0
8
3
5
== notes
The two boards are mirror images of each other.
A single queen has nobody to attack.
Any two squares of a 2 × 2 board share a line.
== hint
n queens stand on n rows and no two share one. What does that tell you about each row?
== hint
Every row holds exactly one queen, so go row by row and choose a column. On one kind of diagonal `row - col` is the same for all squares, and on the other kind `row + col` is.
== hint
Keep three sets: columns taken, and both diagonal numbers taken. Add to all three when you place a queen, and remove from all three when you lift it.
== solution
def queens(n):
    cols, down, up = set(), set(), set()

    def place(r):
        if r == n:
            return 1
        ways = 0
        for c in range(n):
            if c in cols or r - c in down or r + c in up:
                continue
            cols.add(c); down.add(r - c); up.add(r + c)
            ways += place(r + 1)
            cols.remove(c); down.remove(r - c); up.remove(r + c)
        return ways

    return place(0)
== brute
def queens(n):
    from itertools import permutations
    return sum(len({r - c for r, c in enumerate(p)}) == n == len({r + c for r, c in enumerate(p)}) for p in permutations(range(n)))
== gen
def gen(rng, n): return [rng.randint(1, 7)]
def big(rng): return [8]
== slow
def queens(n):
    from itertools import combinations
    ways = 0
    for spots in combinations(range(n * n), n):
        at = [divmod(s, n) for s in spots]
        if all(a[0] != b[0] and a[1] != b[1] and abs(a[0] - b[0]) != abs(a[1] - b[1]) for a, b in combinations(at, 2)):
            ways += 1
    return ways
== approach
The direct idea is to try every set of n squares and check each pair. On a normal board that's about 4.4 billion sets. Most are hopeless from the second queen on, yet all eight queens get placed before anything is checked.

Two observations cut this down. A row can't hold two queens, and n queens need n rows, so **each row holds exactly one**. And an attack can be seen the moment a queen goes down, so there's no reason to build on a bad board.

1. `place(r)` tries every column of row `r`.
2. Skip a column if it, or either diagonal through the square, is taken.
3. Otherwise record the three lines, count the ways to fill the remaining rows, and erase the three records.
4. Reaching row n means one complete board.

Why do two numbers describe diagonals? Stepping down and right adds 1 to both row and column, so `r - c` doesn't change. Stepping down and left keeps `r + c`. So each test is one set lookup.

Columns can't repeat, so row 0 has n choices, row 1 at most n - 1, and so on: O(n!). Diagonals cut many more. The sets and the waiting calls hold at most n entries: O(n).
== pitfalls
- Testing only one kind of diagonal. For `n = 2` you'd count 1 instead of 0.
- Removing the column but not the two diagonals. Old queens keep attacking, and `n = 4` gives too few.
- Using `r - c` for both diagonal sets. Squares on the rising diagonal have different `r - c`, so `n = 4` counts boards with queens attacking each other.
== follow
How would you make it faster for n around 14?
Replace the three sets with three integers used as bit masks, shifting the diagonal masks by one at each new row. The free squares of a row are then one expression, and you loop over its set bits only. A board and its mirror image also give equal counts, so you can search half of the first row and double it, counting the middle column once when `n` is odd.
== draw
n = 4
cols, down, up, at = set(), set(), set(), []
def attacked(r, c): return c in cols or r - c in down or r + c in up
def pic(row=None):
    b = [["Q" if (r, c) in at else "" for c in range(n)] for r in range(n)]
    bad = [(row, c) for c in range(n) if attacked(row, c)] if row is not None and row < n else None
    return (grid(b, ok=at, bad=bad, row_names=range(n), col_names=range(n)),)
found = [0]
show(15, *pic(), note="One queen per row. Crossed squares of the next row will show what is already attacked.")
def place(r, quiet):
    if r == n:
        found[0] += 1
        if not quiet:
            show(6, *pic(), vars(ways=found[0]), note="All four rows have a queen and none attack each other. That's one way.")
        return 1
    ways = 0
    for c in range(n):
        if attacked(r, c):
            continue
        cols.add(c); down.add(r - c); up.add(r + c); at.append((r, c))
        q = quiet or (r == 0 and c > 1)
        if not q:
            nxt = r + 1
            stuck = nxt < n and all(attacked(nxt, k) for k in range(n))
            ask = ("Is any square left in row 2?", ["no, so this queen must move", "yes, one"]) if at == [(0, 0), (1, 2)] else None
            extra = "" if ask or nxt == n else (f" Every square of row {nxt} is attacked, so this board is a dead end." if stuck else f" Row {nxt} still has a free square.")
            show(11, *pic(None if ask else nxt), vars(ways=found[0]), note=f"Queen in row {r}, column {c}." + extra, ask=ask)
        ways += place(r + 1, q)
        cols.remove(c); down.remove(r - c); up.remove(r + c); at.pop()
    return ways
total = place(0, False)
show(14, *pic(), vars(ways=total), note=f"Columns 2 and 3 of the first row mirror columns 1 and 0, so they add one more way. The total is {total}.")
