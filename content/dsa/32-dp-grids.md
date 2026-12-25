---
title: Dynamic programming on grids
goal: Fill a two-dimensional table so that every cell you read is already there.
min: 45
needs: dsa/dynamic-programming
---
A warehouse floor is a grid of squares. A cart starts in the top left corner and may only move **right** or **down**, one square at a time. How many different routes reach the bottom right?

One number can't describe where the cart is now, so the state needs two: row r and column c. The sentence is: `ways[r][c]` is the number of routes from the start to square (r, c).

The last move into a square came either from above or from the left. Every route ends in exactly one of those, so `ways[r][c] = ways[r-1][c] + ways[r][c-1]`. In the top row and the left column there's only one way to walk, straight along, so those cells are 1.

@viz Routes across a 4 by 4 floor
Orange cells are being read, the green one is being filled.
== draw
n = 4
t = [[""] * n for _ in range(n)]
for i in range(n):
    t[0][i] = t[i][0] = 1
def pic(hi=None, ok=None):
    return grid([list(r) for r in t], hi=hi, ok=ok, row_names=range(n), col_names=range(n), name="ways")
show(pic(), note="The base cases: along the top row and down the left column there is exactly one route to each square.")
for r in range(1, n):
    for c in range(1, n):
        t[r][c] = t[r - 1][c] + t[r][c - 1]
        if (r, c) == (2, 2):
            t[r][c] = ""
            show(pic(hi=[(1, 2), (2, 1)]), note="Next is row 2, column 2. Above it is 3, and to its left is 3.", ask=("What goes in this cell?", ["6", "4", "9"]))
            t[r][c] = 6
        show(pic(hi=[(r - 1, c), (r, c - 1)], ok=(r, c)), vars(r=r, c=c), note=f"{t[r - 1][c]} routes arrive through the square above, {t[r][c - 1]} through the square on the left: {t[r][c]} in all.")
show(pic(ok=(3, 3)), note="20 routes. The answer is the bottom right cell, and each of the 16 cells was filled once.")
@end

## Which order is allowed

The picture filled row by row, left to right. That works because both cells a square reads, above and left, come earlier in that order. Column by column would work too.

@rule Filling order
A cell may be filled once **every cell its formula reads** already has its final value. Any order that respects this gives the same table.

| The formula reads | A safe order |
|---|---|
| above and left | rows top to bottom, each left to right |
| below and right | rows bottom to top, each right to left |
| neighbours in all four directions | no row order works. See the end of this lesson |
@end

@fill py Finish the recurrence. This version starts every cell at 1
== code
def routes(rows, cols):
    ways = [[1] * cols for _ in range(rows)]
    for r in range(1, rows):
        for c in range(1, cols):
            ways[r][c] = ways[ [[r - 1||r-1]] ][c] + ways[r][ [[c - 1||c-1]] ]
    return ways[rows - 1][cols - 1]

print(routes(4, 4), routes(3, 7), routes(1, 5))
== output
20 28 1
== why
The loops start at 1, so row 0 and column 0 keep their 1s, and `r - 1` and `c - 1` never go below 0. In Python an index of -1 wouldn't crash. It would silently read the last row or column, which is a worse outcome.
@end

## Blocked squares

Now some squares hold shelving. No route goes through a blocked square, so its cell is 0. The rest of the formula stays as it was.

The trap is in the first row. If one square there is blocked, **every square after it** in that row is also 0, because the only way to them runs through the shelf. Writing 1 along the whole edge is now wrong. One way to get this right is to have no special edge at all: add an extra **padding** row above and column to the left, filled with 0, and put a single 1 where it feeds the start.

@code py Routes around the shelves
The floor is a list of strings, `#` for shelving and `.` for free. Return the number of right-and-down routes from the top left to the bottom right.
== starter
def routes(floor):
    return 0
== solution
def routes(floor):
    R, C = len(floor), len(floor[0])
    ways = [[0] * (C + 1) for _ in range(R + 1)]
    ways[0][1] = 1   # the only door into the start
    for r in range(R):
        for c in range(C):
            if floor[r][c] != "#":
                ways[r + 1][c + 1] = ways[r][c + 1] + ways[r + 1][c]
    return ways[R][C]
== tests
check("empty floor", routes(["...", "...", "..."]), 6)
check("shelf in the middle", routes(["...", ".#.", "..."]), 2)
check("shelf in the top row", routes([".#..", "....", "...."]), 4)
check("start blocked", routes(["#.", ".."]), 0)
check("end blocked", routes(["..", ".#"]), 0)
check("one square", routes(["."]), 1)
== wrong
def routes(floor):
    R, C = len(floor), len(floor[0])
    ways = [[1] * C for _ in range(R)]
    for r in range(R):
        for c in range(C):
            if floor[r][c] == "#":
                ways[r][c] = 0
            elif r and c:
                ways[r][c] = ways[r - 1][c] + ways[r][c - 1]
    return ways[R - 1][C - 1]
== hint
What should a blocked cell hold? What happens to the cells beyond a shelf in the top row?
== hint
Make the table one row and one column bigger, all 0. Then every real cell, edges included, uses the same formula.
== why
With padding, the floor's square (r, c) lives at `ways[r+1][c+1]`. The wrong version keeps 1s behind a shelf on the edge, counting routes that walk through it.
@end

## Cheapest route

Give every square a toll and ask for the smallest total. The last move is still from above or from the left, but now you take the **cheaper** of the two and add this square's toll: `best[r][c] = toll[r][c] + min(above, left)`.

The padding value changes with the question. Outside the floor is "impossible", which for a minimum is infinity, so it never wins.

@code py Cheapest route
Return the smallest total toll of a right-and-down route, counting both end squares. Tolls are zero or more.
== starter
def cheapest(toll):
    return 0
== solution
def cheapest(toll):
    R, C = len(toll), len(toll[0])
    best = [[float("inf")] * (C + 1) for _ in range(R + 1)]
    best[0][1] = 0
    for r in range(R):
        for c in range(C):
            best[r + 1][c + 1] = toll[r][c] + min(best[r][c + 1], best[r + 1][c])
    return best[R][C]
== tests
check("example", cheapest([[1, 3, 1], [1, 5, 1], [4, 2, 1]]), 7)
check("the cheap first step is a trap", cheapest([[1, 2, 9], [1, 9, 9], [1, 1, 1]]), 5)
check("greedy goes wrong", cheapest([[1, 1, 9], [2, 9, 9], [1, 1, 1]]), 6)
check("one row", cheapest([[2, 3, 4]]), 9)
check("one square", cheapest([[5]]), 5)
== wrong
def cheapest(toll):
    R, C = len(toll), len(toll[0])
    r = c = 0
    total = toll[0][0]
    while (r, c) != (R - 1, C - 1):
        if r == R - 1 or (c < C - 1 and toll[r][c + 1] <= toll[r + 1][c]):
            c += 1
        else:
            r += 1
        total += toll[r][c]
    return total
== hint
`best[r][c]`: the cheapest total of any route that ends on this square.
== hint
Fill the padding with infinity, except one 0 next to the start.
== why
Stepping to the cheaper neighbour commits you to a region before you've seen it. The table compares all routes while doing only one `min` per square.
@end

## Keeping one row

Row r reads only itself and row r-1, so older rows can go. In fact one list is enough, if you're careful about what it holds while you overwrite it.

@viz One row, updated in place
Before `row[c]` changes it still holds the value from the row **above**. `row[c-1]` has already been updated, so it's the value on the **left**.
== draw
C = 4
row = [1] * C
show(array(row, name="row"), note="The list starts as the top row of the floor: all 1s.")
for r in range(1, 3):
    for c in range(1, C):
        above, left = row[c], row[c - 1]
        show(array(row, name="row", hi=[c - 1, c], c=c), vars(r=r, left=left, above=above), note=f"`row[{c}]` is {above}, left over from row {r - 1}. `row[{c - 1}]` is {left}, already rewritten for row {r}.", ask=("What will row[2] become?", [str(above + left), str(above * left), str(left + left)]) if (r, c) == (1, 2) else None)
        row[c] += row[c - 1]
        show(array(row, name="row", ok=range(c + 1), c=c), vars(r=r), note=f"`row[c] += row[c-1]` makes it {row[c]}. Cells up to `c` now belong to row {r}, the ones after it still to row {r - 1}.")
@end

## The largest filled square

A solar installer has a roof plan: 1 for a usable tile, 0 for a blocked one. What's the largest **square** of usable tiles? Checking every square and every tile inside it is far too slow.

The useful state looks odd at first: `side[r][c]` is the side of the largest all-usable square whose **bottom right corner** is (r, c). If the tile is 0, so is the cell. Otherwise `side[r][c] = 1 + min(above, left, diagonal)`.

Why the minimum of three? A square of side k cornered here contains a square of side k-1 cornered above, another to the left and another on the diagonal. So all three must be at least k-1. Together with this tile, three such squares cover the whole k by k square, so that condition is also enough.

@viz The roof, tile by tile
Read the three neighbours, take the smallest, add 1.
== draw
roof = [[1, 1, 1, 0], [1, 1, 1, 1], [1, 1, 1, 1], [0, 1, 1, 1]]
n = 4
side = [[""] * n for _ in range(n)]
show(grid(roof, name="roof (1 = usable)"), note="The plan. The table below will be filled row by row.")
best = 0
for r in range(n):
    for c in range(n):
        near = [(r - 1, c), (r, c - 1), (r - 1, c - 1)] if r and c else []
        if not roof[r][c]:
            side[r][c] = 0
        elif near:
            side[r][c] = 1 + min(side[a][b] for a, b in near)
        else:
            side[r][c] = 1
        best = max(best, side[r][c])
        if r and c:
            values = [side[a][b] for a, b in near]
            ask = None
            if (r, c) == (2, 2):
                ask = ("The three neighbours are 2, 2 and 2. What goes here?", ["3", "2", "7"])
                value, side[r][c] = side[r][c], ""
                show(grid([list(x) for x in side], hi=near, name="side"), note="Row 2, column 2. The tile is usable.", ask=ask)
                side[r][c] = value
            show(grid([list(x) for x in side], hi=near, ok=(r, c), name="side"), vars(largest=best), note=f"Smallest neighbour is {min(values)}, so this corner gets {side[r][c]}." if roof[r][c] else "The tile itself is blocked, so no square can end here: 0.")
show(grid(side, ok=[(r, c) for r in range(n) for c in range(n) if side[r][c] == best], name="side"), vars(largest=best), note=f"The answer is the largest cell **anywhere** in the table, {best}, so the area is {best * best}.")
@end

@code py Largest square
Return the **area** of the largest square made only of 1s. The plan is a list of rows of 0s and 1s.
== starter
def largest_square(roof):
    return 0
== solution
def largest_square(roof):
    R, C = len(roof), len(roof[0])
    side = [[0] * (C + 1) for _ in range(R + 1)]
    best = 0
    for r in range(R):
        for c in range(C):
            if roof[r][c]:
                side[r + 1][c + 1] = 1 + min(side[r][c + 1], side[r + 1][c], side[r][c])
                best = max(best, side[r + 1][c + 1])
    return best * best
== tests
check("example", largest_square([[1, 1, 1, 0], [1, 1, 1, 1], [1, 1, 1, 1], [0, 1, 1, 1]]), 9)
check("a hole in the middle", largest_square([[1, 1, 1], [1, 0, 1], [1, 1, 1]]), 1)
check("diagonal missing", largest_square([[0, 1], [1, 1]]), 1)
check("nothing usable", largest_square([[0]]), 0)
check("a long strip", largest_square([[1, 1, 1, 1]]), 1)
== wrong
def largest_square(roof):
    R, C = len(roof), len(roof[0])
    side = [[0] * (C + 1) for _ in range(R + 1)]
    best = 0
    for r in range(R):
        for c in range(C):
            if roof[r][c]:
                side[r + 1][c + 1] = 1 + min(side[r][c + 1], side[r + 1][c])
                best = max(best, side[r + 1][c + 1])
    return best * best
== hint
`side[r][c]`: the largest square whose bottom right corner is this tile.
== hint
Three neighbours limit it. Leave one out and the corner tile diagonally opposite may be missing.
== why
One pass over the tiles, constant work each. Without the diagonal, a missing tile at the far corner of the square goes unnoticed.
@end

## Sometimes you must start at the end

A game character crosses a grid of rooms, moving right or down. A positive number is a potion that adds health, a negative one a trap that removes it. Health must stay **at least 1** in every room. What's the smallest health to start with?

Filling forwards fails here: a route with the most health so far may have dipped lower earlier. What the future depends on is the other direction. Let `need[r][c]` be the least health you must have **on entering** room (r, c) to reach the end alive.

You'll leave to whichever neighbour asks for less, so `need = max(1, min(need_down, need_right) - room)`. A potion lowers what you need, but never below 1, because you must be alive to walk in. The formula reads below and right, so fill from the bottom right.

@spot py This should return the least starting health, and it returns 1 for any grid of 2 by 2 or more. Which line is to blame?
== code
def start_health(rooms):
    R, C = len(rooms), len(rooms[0])
    inf = float("inf")
    need = [[inf] * (C + 1) for _ in range(R + 1)]
    need[R][C - 1] = 1  ~~ one "exit" cell below the last room, so the last room has something to read
    cells = [(r, c) for r in range(R) for c in range(C)]  #!!
    for r, c in cells:
        need[r][c] = max(1, min(need[r + 1][c], need[r][c + 1]) - rooms[r][c])  ~~ the recurrence is right
    return need[0][0] if need[0][0] < inf else 1
== why
The list visits rooms from the top left, but each room reads the rooms **below and to the right**, which haven't been filled. They still hold infinity, so the first room works out as infinity. Visit them in reverse, `for r, c in reversed(cells)`.
@end

@code py Least starting health
Return the smallest health to start with. It must be at least 1 and stay at least 1 after every room, the first and last included.
== starter
def start_health(rooms):
    return 1
== solution
def start_health(rooms):
    R, C = len(rooms), len(rooms[0])
    need = [[float("inf")] * (C + 1) for _ in range(R + 1)]
    need[R][C - 1] = 1
    for r in range(R - 1, -1, -1):
        for c in range(C - 1, -1, -1):
            need[r][c] = max(1, min(need[r + 1][c], need[r][c + 1]) - rooms[r][c])
    return need[0][0]
== tests
check("one trap", start_health([[-5]]), 6)
check("one potion", start_health([[5]]), 1)
check("potions only", start_health([[0, 2], [3, 1]]), 1)
check("a late potion can't save you", start_health([[-3, 10]]), 4)
check("mixed", start_health([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]), 7)
== wrong
def start_health(rooms):
    R, C = len(rooms), len(rooms[0])
    best = [[float("-inf")] * (C + 1) for _ in range(R + 1)]
    best[0][1] = 0
    for r in range(R):
        for c in range(C):
            best[r + 1][c + 1] = rooms[r][c] + max(best[r][c + 1], best[r + 1][c])
    return max(1, 1 - best[R][C])
== hint
Ask each room: how much health must I have when I walk in?
== hint
`max(1, min(below, right) - room)`, filled from the bottom right corner.
== why
The wrong version finds the route with the largest total. The total at the end says nothing about the lowest point along the way, which is what kills you.
@end

## When there's no row order

Suppose you may walk in all four directions but only to a **higher** number, and want the longest such walk. No sweep of rows works. You can still fill cells from the highest value to the lowest, or let `@cache` find the order for you:

```py
@cache
def walk(r, c):   # longest rising walk that starts here
    return 1 + max((walk(a, b) for a, b in higher_neighbours(r, c)), default=0)
```

This is allowed only because a rising walk can never come back to where it was. If the moves can go in a circle, a cell ends up waiting for itself.

@why Why any safe order works
Draw an arrow from each cell to every cell that reads it. A DP needs those arrows to form no loop, which makes them a directed acyclic graph, and any topological order of it computes every cell after its inputs. Rows top to bottom is one such order, chosen because it's two plain loops.
@end

@quiz A robot may step up, down, left or right, any number of times, and each square has a positive cost. You want the cheapest way to the far corner. What fits?
- A table filled row by row with `min(above, left)` | That ignores routes that go up or left, and those can be cheaper in a maze of costs.
+ Dijkstra's algorithm | Yes. The dependencies run in circles, so no filling order exists. With costs of zero or more, Dijkstra settles squares in order of distance.
- A memoised recursion over all four neighbours | The call for a square asks its neighbour, which asks the square again before either has an answer. It never finishes.
@end

@code py Two couriers
Two couriers both walk from the top left to the bottom right, moving right or down. Each square has some number of parcels, and a square's parcels can be collected **only once**, even if both pass through it. Return the most they can collect together.
== starter
def collect(grid):
    return 0
== solution
from functools import cache

def collect(grid):
    R, C = len(grid), len(grid[0])

    @cache
    def best(step, r1, r2):
        c1, c2 = step - r1, step - r2
        if r1 >= R or r2 >= R or c1 >= C or c2 >= C:
            return float("-inf")
        here = grid[r1][c1] + (grid[r2][c2] if r1 != r2 else 0)
        if step == R + C - 2:
            return here
        return here + max(best(step + 1, r1 + a, r2 + b) for a in (0, 1) for b in (0, 1))

    return best(0, 0, 0)
== tests
check("one row is walked twice, counted once", collect([[1, 2, 3]]), 6)
check("two ways round", collect([[0, 5], [7, 0]]), 12)
check("best route first is a mistake", collect([[1, 1, 0, 0], [0, 1, 0, 1], [1, 1, 1, 1]]), 8)
check("one square", collect([[4]]), 4)
check("20 by 20", collect([[1] * 20 for _ in range(20)]), 76)
== wrong
def collect(grid):
    R, C = len(grid), len(grid[0])
    g = [row[:] for row in grid]
    total = 0
    for _ in range(2):
        best = {}
        for r in range(R):
            for c in range(C):
                came = max((best[p] for p in ((r - 1, c), (r, c - 1)) if p in best), default=(0, []))
                best[r, c] = (came[0] + g[r][c], came[1] + [(r, c)])
        got, path = best[R - 1, C - 1]
        total += got
        for r, c in path:
            g[r][c] = 0
    return total
== hint
Choosing one route and then the other can't work, because the first choice may spoil the second. Move both couriers together.
== hint
After `step` moves, a courier in row r is in column `step - r`. So the state is `(step, r1, r2)`.
== hint
The couriers are on the same square exactly when `r1 == r2`. Count it once. There are four pairs of next moves.
== why
Moving in step makes "are they on the same square?" answerable from the state alone, since they can only meet at the same step count. States are steps × rows × rows, each with 4 choices. The wrong version takes the best single route first and leaves the second courier with scraps.
@end

@ask
? Do I always need the padding row?
No. It trades a few special cases for index shifting. Use it when the edges behave differently enough that you'd write `if r > 0` in several places.
? Can the path itself be recovered with one row?
Not from the row alone, since old values are gone. Keep the full table, or a second grid of "came from above or left".
@end

@card When may a DP cell be filled? :: Once every cell its formula reads is final. Any order that respects this works.
@card In a one-row grid DP, what does row[c] hold before and after its update? :: Before: the value from the row above. After: the value for this row.
@card Largest all-filled square: what's in a cell? :: The side of the largest square whose bottom right corner is there: 1 + min(above, left, diagonal).
