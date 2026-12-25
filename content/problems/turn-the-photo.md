---
title: Turn the photo
pattern: Maths and geometry
level: 2
core: yes
lesson: dsa/maths-geometry
sig: turn(photo:int[][])->void
time: O(n²)
space: O(1)
decoys: O(n), O(n³), O(n log n)
limits: 1 × 1 up to 20 × 20, always square
---
Turn a square image 90 degrees clockwise, **in place**: change the grid you're given, and return nothing.

The image is a list of rows, and each number is one pixel. After the turn, the old left column, read from bottom to top, is the new top row. The grid always has at least one pixel, and you may not build a second grid.
== cases
[[1, 2], [3, 4]] => [[3, 1], [4, 2]]
[[5]] => [[5]]
[[1, 2, 3], [4, 5, 6], [7, 8, 9]] => [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]] => [[13, 9, 5, 1], [14, 10, 6, 2], [15, 11, 7, 3], [16, 12, 8, 4]]
== notes
The left column is 1, 3. Read upwards it gives the top row 3, 1.
A single pixel looks the same after a turn.
The left column 1, 4, 7 becomes the top row 7, 4, 1.
== hint
Take one pixel of a 3 × 3 grid. Where must it end up? Write its old row and column and its new ones for a few pixels and look for the rule.
== hint
The pixel at row r, column c goes to row c, column n − 1 − r. That change can be made in two mirrorings, each of which only swaps pairs.
== hint
First reverse the order of the rows. Then swap `photo[r][c]` with `photo[c][r]` for every pair below the diagonal, once each.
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
== wrong
def turn(photo):
    photo.reverse()
    for r in range(len(photo)):
        for c in range(len(photo)):
            photo[r][c], photo[c][r] = photo[c][r], photo[r][c]
== wrong
def turn(photo):
    photo = [list(row) for row in zip(*photo[::-1])]
== approach
The first solution builds a new grid and copies every pixel to its place: the pixel at row `r`, column `c` goes to row `c`, column `n - 1 - r`. It's correct, but it holds the picture twice.

You can't write straight into the old grid, because the target still holds a pixel you need. Swapping is safe, since nothing gets lost. So look for moves made only of swaps.

Two mirrorings fit. Reversing the rows sends `(r, c)` to `(n - 1 - r, c)`. Mirroring across the main diagonal, the line from top left to bottom right, swaps row and column, so that lands on `(c, n - 1 - r)`. This is exactly the target of the turn, for every pixel.

1. Reverse the order of the rows.
2. For each row `r`, swap `photo[r][c]` with `photo[c][r]` for every `c < r`.

Each pair across the diagonal is visited once, and pixels on the diagonal stay.

Every pixel is handled a constant number of times, so the time is O(n²) for an n × n image, which is the number of pixels. The swaps need no extra grid: O(1) space.
== pitfalls
Loop only over `c < r`. If `c` runs over the whole row, each pair is swapped twice, and `[[1, 2], [3, 4]]` ends up only flipped upside down.

The order matters. Mirroring across the diagonal first and reversing the rows second turns `[[1, 2], [3, 4]]` into `[[2, 4], [1, 3]]`, which is the anticlockwise turn.

Don't assign a new list to `photo` inside the function. The caller still holds the old grid, so `[[1, 2], [3, 4]]` comes back unchanged.
== follow
Turn it anticlockwise.
Mirror across the diagonal first, then reverse the order of the rows. It's the same two moves in the opposite order, because undoing a clockwise turn means undoing each mirroring from last to first.
== follow
The image isn't square. Can you still do it in place?
An r × c image becomes c × r, so the rows change length and a list of lists has to be rebuilt. With one flat array you can move the pixels along cycles, but you need a way to remember which are done, so most code allocates the new image.
== draw
photo = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
show(1, grid(photo), note="The goal is for the left column, read upwards, to become the top row: 7, 4, 1.")
show(2, grid(photo, hi=[(0, 0), (0, 1), (0, 2), (2, 0), (2, 1), (2, 2)]), note="Reversing the rows swaps the top row with the bottom row. The middle row stays.", ask=("What is the top row after reversing?", ["7 8 9", "3 2 1", "1 4 7"]))
photo.reverse()
show(2, grid(photo), note="7 8 9 is on top now. Column 0 reads 7, 4, 1 downwards, which is what the top **row** should be. Mirroring across the diagonal turns that column into the row.")
for r in range(3):
    for c in range(r):
        show(5, grid(photo, hi=[(r, c), (c, r)], dim=[(0, 0), (1, 1), (2, 2)]), vars(r=r, c=c), note=f"Row {r}, column {c} holds {photo[r][c]} and its mirror place holds {photo[c][r]}. Swap them.")
        photo[r][c], photo[c][r] = photo[c][r], photo[r][c]
        show(5, grid(photo, ok=[(r, c), (c, r)]), vars(r=r, c=c), note="Both are now where the turn wants them. This pair is never touched again, because `c` stays below `r`.", ask=("How many swaps does the whole 3 × 3 diagonal mirror need?", ["3", "6", "9"]) if (r, c) == (1, 0) else None)
show(3, grid(photo, ok=[(r, c) for r in range(3) for c in range(3)]), note="The pairs are done and the diagonal never had to move. The grid is turned clockwise, without a second grid.")
