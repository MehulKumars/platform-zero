---
title: Walk in a spiral
pattern: Matrix
level: 2
core: no
lesson: dsa/big-o
sig: spiral(m:int[][])->int[]
time: O(rows · cols)
space: O(1)
decoys: O(rows + cols), O((rows · cols)²), O(rows · cols · log n)
limits: up to 20 × 20
---
Return all the numbers in spiral order: along the top, down the right side, back along the bottom, up the left, and inwards.
== cases
[[1, 2, 3], [4, 5, 6], [7, 8, 9]] => [1, 2, 3, 6, 9, 8, 7, 4, 5]
[[1, 2, 3]] => [1, 2, 3]
[[1], [2]] => [1, 2]
== hint
Keep four edges, and move one inwards after each side.
== hint
Before going back along the bottom or up the left, check that there's still a row or column left.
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
== approach
Nothing clever, only care. Interviewers use it to see whether you handle edges calmly.
== pitfalls
With a single row or column, you'd walk it twice without the two checks.
== follow
Fill an n × n square with 1, 2, 3… in a spiral.
The same walk, writing instead of reading.
