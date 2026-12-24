---
title: Queens that leave each other alone
pattern: Backtracking
level: 3
core: no
lesson: dsa/backtracking
sig: queens(n:int)->int
time: O(n!)
space: O(n)
decoys: O(2ⁿ), O(n³), O(n²)
limits: 1 ≤ n ≤ 8
---
In how many ways can you place `n` queens on an n × n chessboard so that no two attack each other (row, column or diagonal)?
== cases
4 => 2
1 => 1
2 => 0
8
== hint
Every row holds exactly one queen, so go row by row and choose a column.
== hint
On a diagonal, `row - col` stays the same. On the other kind, `row + col` does.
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
== approach
Three sets answer "is this square attacked?" in O(1). Checking all the queens placed so far costs O(n) each time.
== pitfalls
Undo all three marks. Both kinds of diagonal are needed.
== follow
Make it faster.
Use three integers as bit masks instead of sets. That's how records for large n are set.
