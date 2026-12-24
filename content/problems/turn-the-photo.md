---
title: Turn the photo
pattern: Matrix
level: 2
core: no
lesson: dsa/big-o
sig: turn(photo:int[][])->void
time: O(n²)
space: O(1)
decoys: O(n), O(n³), O(n log n)
limits: up to 20 × 20, always square
---
Turn a square image 90 degrees clockwise, **in place**: change the grid you're given, and return nothing.
== cases
[[1, 2], [3, 4]] => [[3, 1], [4, 2]]
[[5]] => [[5]]
[[1, 2, 3], [4, 5, 6], [7, 8, 9]] => [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
== hint
Turning is hard. Are there two easy moves that together give a turn?
== hint
Flip upside down, then swap across the diagonal.
== solution
def turn(photo):
    photo.reverse()
    for r in range(len(photo)):
        for c in range(r):
            photo[r][c], photo[c][r] = photo[c][r], photo[r][c]
== brute
def turn(photo):
    n = len(photo); new = [[photo[n - 1 - c][r] for c in range(n)] for r in range(n)]
    for r in range(n): photo[r][:] = new[r]
== gen
def gen(rng, n):
    n = min(n, 5); return [[[rng.randint(0, 9) for _ in range(n)] for _ in range(n)]]
== approach
Two simple mirrorings make one rotation, and each works in place.
== pitfalls
In the diagonal swap, go only over `c < r`. Otherwise every pair gets swapped twice, and nothing changes.
== follow
Anticlockwise?
Swap across the diagonal first, then flip upside down.
