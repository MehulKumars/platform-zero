---
title: Maths, grids and geometry
goal: Work exactly with divisors, primes, remainders, matrices and turns.
min: 55
needs: dsa/big-o, dsa/bits
---
@predict py Two different fractions, compared as floats
a = 10**17 / (10**17 + 1)
b = (10**17 + 1) / (10**17 + 2)
print(a == b)
print(10**17 * (10**17 + 2) == (10**17 + 1) * (10**17 + 1))
== options
False\nFalse
True\nFalse
True\nTrue
== output
True
False
== why
A float keeps about 16 significant digits, so both fractions round to 1.0. The second line compares the same two fractions by multiplying across, using integers, which Python keeps exactly. This lesson keeps to integers wherever it can.
@end

@why Why integers
A float keeps a fixed number of digits, so two different values can be stored as the same one, and a test such as "are these three points on a line?" can answer wrongly. Python's integers are exact at any size. The price is that you have to rephrase a question to avoid division, as the second line above did.
@end

## The greatest common divisor

The **gcd** of two numbers is the largest number that divides both. Trying every candidate costs O(min(a, b)). Notice instead that a number dividing both `a` and `b` also divides `a - b`, and so divides `a % b`, which is `a` minus some copies of `b`. It works backwards too, so the pairs `(a, b)` and `(b, a % b)` have exactly the same common divisors.

@viz gcd of 252 and 105
Every row has the same common divisors.
== code
def gcd(a, b):
    while b:
        a, b = b, a % b
    return a
== draw
a, b = 252, 105
rows = [[a, b, a % b]]
def pic(**kw): return grid(rows, col_names=["a", "b", "a % b"], **kw)
show(2, pic(), note="252 holds 105 twice, with 42 left over.", ask=("Which pair comes next?", ["105 and 42", "42 and 105", "147 and 105"]))
while b:
    a, b = b, a % b
    rows.append([a, b, a % b if b else ""])
    show(3, pic(hi=(len(rows) - 1, 0)), vars(a=a, b=b), note=f"The pair is now ({a}, {b}).")
show(4, pic(ok=(len(rows) - 1, 0)), vars(answer=a), note=f"b is 0. Every number divides 0, so the gcd of ({a}, 0) is {a}.")
@end

The remainder `a % b` is less than half of `a` whenever `b <= a`, so the numbers halve at least every two rounds: O(log). Python has `math.gcd`.

## Primes

A **prime** is a number above 1 whose only divisors are 1 and itself. To test `n`, you only need to try divisors up to \( \sqrt{n} \): if `n = a * b`, the smaller of the two can't be above the square root.

To find **all** primes up to `n`, testing one by one repeats a lot of work. Turn it round: each prime crosses out its multiples, and whatever survives is prime. This is the **sieve of Eratosthenes**.

Start crossing at `p * p`. A smaller multiple `k * p`, with `k` at least 2, has `k < p`, so it has a prime factor below `p` and is already crossed out. For the same reason you can stop once `p * p > n`.

@viz The sieve up to 50
== code
def primes(n):
    keep = [False, False] + [True] * (n - 1)
    for p in range(2, int(n**0.5) + 1):
        if keep[p]:
            for m in range(p * p, n + 1, p):
                keep[m] = False
    return [i for i in range(n + 1) if keep[i]]
== draw
n = 50
keep = [False, False] + [True] * (n - 1)
rows = [[r * 10 + c for c in range(1, 11)] for r in range(5)]
cell = lambda v: ((v - 1) // 10, (v - 1) % 10)
def pic(**kw):
    return grid(rows, dim=[cell(v) for v in range(1, n + 1) if not keep[v]], **kw)
show(2, pic(), note="1 is not a prime. Everything else is a candidate.")
for p in range(2, int(n**0.5) + 1):
    if keep[p]:
        new = [m for m in range(p * p, n + 1, p) if keep[m]]
        for m in range(p * p, n + 1, p):
            keep[m] = False
        extra = {}
        if p == 5:
            extra = {"ask": ("The next prime is 7. What does it cross out?", ["49 only", "14, 21, 28, 35, 42 and 49", "nothing"])}
        show(6, pic(hi=[cell(p)], bad=[cell(m) for m in new]), vars(p=p, start=p * p), note=f"{p} survived, so it's prime. Cross out from {p * p} in steps of {p}. Newly gone: {', '.join(map(str, new))}.", **extra)
show(7, pic(ok=[cell(v) for v in range(2, n + 1) if keep[v]]), note="7 × 7 = 49 is the last start that fits, since the next prime squared is 121. The survivors are the primes.")
@end

The inner loop runs about n/p times for each prime p, which adds up to O(n log log n). For n of ten million that's a small multiple of n.

@code py All the primes
Return every prime up to and including `n`, in order. `n` can be 1,000,000.
== starter
def primes(n):
    return []
== solution
def primes(n):
    if n < 2:
        return []
    keep = [False, False] + [True] * (n - 1)
    p = 2
    while p * p <= n:
        if keep[p]:
            for m in range(p * p, n + 1, p):
                keep[m] = False
        p += 1
    return [i for i in range(n + 1) if keep[i]]
== tests
check("up to 30", primes(30), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29])
check("a prime square at the end", primes(49)[-2:], [43, 47])
check("tiny", [primes(0), primes(1), primes(2)], [[], [], [2]])
check("how many below a million", len(primes(1_000_000)), 78498)
== wrong
def primes(n):
    if n < 2:
        return []
    keep = [False, False] + [True] * (n - 1)
    for p in range(2, int(n**0.5)):
        if keep[p]:
            for m in range(p * p, n + 1, p):
                keep[m] = False
    return [i for i in range(n + 1) if keep[i]]
== hint
Make a list of True values, one per number, and switch off multiples of each survivor.
== hint
The outer loop must include the square root itself: `while p * p <= n`.
== why
Stopping one short leaves 49 marked as prime when `n` is 49.
@end

@quiz A sieve starts crossing at `2 * p` in place of `p * p`. What happens?
+ Same answer, more work | Right. It crosses out some numbers that are already gone.
- Some primes get crossed out | `2 * p` and above are all true multiples of p, so none is prime.
- Some composites survive | It crosses out a superset of what the `p * p` version does.
@end

## Remainders and big powers

Counting problems have huge answers, so they ask for the answer **modulo** `m`: the remainder after dividing by `m`. You may take `% m` after every `+`, `-` and `*`, because dropping whole multiples of `m` from a part only changes the result by multiples of `m`. That keeps the numbers small. (In C or Java a subtraction can leave a negative remainder; Python's `%` with a positive `m` never does.)

Now compute `a` to the power `b`. Multiplying `b` times is too slow when `b` is \( 10^{18} \). Use the bits of `b`: \( a^{13} = a^8 \cdot a^4 \cdot a^1 \), since 13 is `1101`, and each of \( a^1, a^2, a^4, a^8 \) is the square of the one before.

@viz 3 to the 13, modulo 100
`base` runs through 3, 3², 3⁴, 3⁸.
== code
def power(a, b, m):
    result = 1
    while b:
        if b & 1:
            result = result * a % m
        a = a * a % m
        b >>= 1
    return result % m
== draw
a, b, m, result = 3, 13, 100, 1
show(2, vars(base=a, b=f"{b:b}", result=result), note="The exponent 13 is `1101`.")
step = 0
while b:
    used = b & 1
    if used:
        result = result * a % m
    extra = {}
    if step == 1:
        extra = {"ask": ("The next bit of b is 1. What happens to result?", ["it is multiplied by the current base", "it stays as it is", "it is squared"])}
    show(5 if used else 6, vars(base=a, b=f"{b:b}", result=result), note=f"The lowest bit of b is {used}, so this power of 3 is {'multiplied into the result' if used else 'skipped'}.", **extra)
    a = a * a % m
    b >>= 1
    step += 1
show(8, vars(result=result), note=f"Four rounds instead of thirteen multiplications. 3¹³ is {3**13}, which ends in {result}.")
@end

This is O(log b), and it's built in as `pow(a, b, m)`.

Division is the one operation you can't reduce this way. Instead you multiply by an **inverse**, a number `x` with `a * x % m == 1`. When `m` is prime and `a` isn't a multiple of it, a theorem of Fermat says \( a^{m-1} \) leaves remainder 1, so \( a^{m-2} \) is the inverse. Python also accepts `pow(a, -1, m)` (since 3.8).

@predict py Dividing under a modulus
m = 7
print((20 % m) // 2)
print((20 // 2) % m)
print((20 % m) * pow(2, m - 2, m) % m)
== output
3
3
3
== why
They agree here by luck: 20 % 7 is 6, which happens to be even. The next program shows the luck running out.
@end

@predict py
m = 7
print((30 % m) // 3)
print((30 // 3) % m)
print((30 % m) * pow(3, m - 2, m) % m)
== output
0
3
3
== why
30 % 7 is 2, and `2 // 3` is 0, which is wrong. The inverse of 3 modulo 7 is 5, because 15 % 7 is 1, and `2 * 5 % 7` gives the true 3.
@end

## Choosing k of n

`math.comb(n, k)` counts the ways to choose `k` things from `n`. To see where the numbers come from, look at the last thing: either you take it, leaving `k - 1` to choose from `n - 1`, or you don't, leaving `k` to choose from `n - 1`. So `C(n, k) = C(n-1, k-1) + C(n-1, k)`. That's **Pascal's rule**, and it needs only additions, so it works under any modulus.

@viz Pascal's triangle
Row n, column k holds the number of ways to choose k of n.
== code
C = [[1]]
for n in range(1, 6):
    row = [1]
    for k in range(1, n):
        row.append(C[n-1][k-1] + C[n-1][k])
    row.append(1)
    C.append(row)
== draw
C = [[1]]
def pic(**kw):
    return grid([[C[n][k] if n < len(C) and k < len(C[n]) else "" for k in range(6)] for n in range(6)], row_names=range(6), col_names=range(6), **kw)
show(1, pic(), note="With nothing to choose from, there's one way to choose nothing.")
for n in range(1, 6):
    C.append([1] + [C[n-1][k-1] + C[n-1][k] for k in range(1, n)] + [1])
    extra = {}
    if n == 4:
        extra = {"ask": ("What will row 5, column 2 be?", ["10", "7", "12"])}
    show(5, pic(hi=[(n, k) for k in range(n + 1)]), note=f"Row {n}. Each inner cell is the one above plus the one above and to the left.", **extra)
@end

## Matrices

To turn a square grid a quarter turn clockwise, the cell at `(r, c)` must end up at `(c, n-1-r)`. Writing to a second grid is direct. To do it in place, split the move in two: **transpose** (swap `(r, c)` with `(c, r)`), then reverse every row, which sends column `r` to column `n-1-r`.

@viz Rotating a 3 by 3 grid
== code
def rotate(g):
    n = len(g)
    for r in range(n):
        for c in range(r + 1, n):
            g[r][c], g[c][r] = g[c][r], g[r][c]
    for row in g:
        row.reverse()
== draw
g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
show(2, grid(g), note="After the turn, the top row should read 7 4 1.")
for r in range(3):
    for c in range(r + 1, 3):
        g[r][c], g[c][r] = g[c][r], g[r][c]
        show(5, grid(g, hi=[(r, c), (c, r)]), note=f"Swap ({r}, {c}) with ({c}, {r}). Only cells above the diagonal are visited, or each pair would swap back.")
for r in range(3):
    extra = {"ask": ("What will the top row be after reversing it?", ["7 4 1", "3 6 9", "1 4 7"])} if r == 0 else {}
    if extra:
        show(6, grid(g), note="The grid is transposed: rows have become columns.", **extra)
    g[r].reverse()
    show(7, grid(g, ok=[(r, c) for c in range(3)]), note=f"Reverse row {r}.")
@end

@code py Turn the photo
Rotate the square grid `g` a quarter turn clockwise **in place**, and return `g`.
== starter
def rotate(g):
    return g
== solution
def rotate(g):
    n = len(g)
    for r in range(n):
        for c in range(r + 1, n):
            g[r][c], g[c][r] = g[c][r], g[r][c]
    for row in g:
        row.reverse()
    return g
== tests
check("3 by 3", rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), [[7, 4, 1], [8, 5, 2], [9, 6, 3]])
check("2 by 2", rotate([[1, 2], [3, 4]]), [[3, 1], [4, 2]])
check("1 by 1", rotate([[5]]), [[5]])
g = [[1, 2], [3, 4]]
rotate(g)
check("changes the grid you were given", g, [[3, 1], [4, 2]])
== wrong
def rotate(g):
    n = len(g)
    for r in range(n):
        for c in range(n):
            g[r][c], g[c][r] = g[c][r], g[r][c]
    for row in g:
        row.reverse()
    return g
== wrong
def rotate(g):
    return [list(row)[::-1] for row in zip(*g)]
== hint
Do the transpose first. Which `c` values should the inner loop visit so that each pair swaps once?
== hint
`for c in range(r + 1, n)`, then `row.reverse()` for every row.
== why
If you build a new grid instead, whoever holds the old one sees no change.
@end

To read a grid in a **spiral**, keep four walls: `top`, `bottom`, `left`, `right`. The invariant is that the unread cells are exactly the rectangle inside the walls. Read one side, move that wall in, and go on.

@viz Peeling a 3 by 4 grid
Read cells are faded.
== draw
g = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]
top, bottom, left, right = 0, 2, 0, 3
out_, done = [], []
def side(cells, what):
    for r, c in cells:
        out_.append(g[r][c])
    extra = {"ask": ("One row is left between the walls, and the top side has just read it. What must the bottom side do?", ["nothing", "read the same row backwards"])} if what == "top" and top == bottom else {}
    show(grid(g, dim=done, hi=cells), queue(out_, name="output"), note=f"Read the {what} side, then move that wall inwards.", **extra)
    done.extend(cells)
while top <= bottom and left <= right:
    side([(top, c) for c in range(left, right + 1)], "top"); top += 1
    side([(r, right) for r in range(top, bottom + 1)], "right"); right -= 1
    if top <= bottom:
        side([(bottom, c) for c in range(right, left - 1, -1)], "bottom"); bottom -= 1
    if left <= right:
        side([(r, left) for r in range(bottom, top - 1, -1)], "left"); left += 1
@end

@code py Read it in a spiral
Return the cells of a rectangular grid in clockwise spiral order, starting at the top left.
== starter
def spiral(g):
    top, bottom, left, right = 0, len(g) - 1, 0, len(g[0]) - 1
    out = []
    return out
== solution
def spiral(g):
    top, bottom, left, right = 0, len(g) - 1, 0, len(g[0]) - 1
    out = []
    while top <= bottom and left <= right:
        out += [g[top][c] for c in range(left, right + 1)]
        top += 1
        out += [g[r][right] for r in range(top, bottom + 1)]
        right -= 1
        if top <= bottom:
            out += [g[bottom][c] for c in range(right, left - 1, -1)]
            bottom -= 1
        if left <= right:
            out += [g[r][left] for r in range(bottom, top - 1, -1)]
            left += 1
    return out
== tests
check("3 by 4", spiral([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]), [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7])
check("one row", spiral([[1, 2, 3]]), [1, 2, 3])
check("one column", spiral([[1], [2], [3]]), [1, 2, 3])
check("square", spiral([[1, 2], [3, 4]]), [1, 2, 4, 3])
== wrong
def spiral(g):
    top, bottom, left, right = 0, len(g) - 1, 0, len(g[0]) - 1
    out = []
    while top <= bottom and left <= right:
        out += [g[top][c] for c in range(left, right + 1)]
        top += 1
        out += [g[r][right] for r in range(top, bottom + 1)]
        right -= 1
        out += [g[bottom][c] for c in range(right, left - 1, -1)]
        bottom -= 1
        out += [g[r][left] for r in range(bottom, top - 1, -1)]
        left += 1
    return out
== hint
After reading the top and the right side, the walls may have crossed.
== hint
Guard the bottom side with `if top <= bottom` and the left side with `if left <= right`.
== why
Without the guards, a single row is read forwards and then backwards again.
@end

Another in-place trick: **if a cell is 0, blank its whole row and column**. Zeroing at once would create new zeros that spread. Remembering the rows and columns in two sets costs O(rows + cols) memory. The first row and first column of the grid can be those notes, once you have recorded separately whether they held a 0 to begin with.

@viz The grid takes its own notes
== draw
g = [[1, 2, 3, 4], [5, 0, 7, 8], [9, 1, 2, 0], [4, 5, 6, 7]]
R, C = 4, 4
row0 = 0 in g[0]
col0 = any(g[r][0] == 0 for r in range(R))
show(grid(g), vars(first_row_had_zero=row0, first_column_had_zero=col0), note="Record the first row and column before writing into them.")
for r in range(1, R):
    for c in range(1, C):
        if g[r][c] == 0:
            g[r][0] = g[0][c] = 0
            show(grid(g, hi=[(r, c)], ok=[(r, 0), (0, c)]), note=f"The 0 at ({r}, {c}) leaves a note at the start of its row and the top of its column.")
show(grid(g), note="All notes are written.", ask=("Which inner cells will become 0?", ["the ones in rows 1 and 2 or columns 1 and 3", "only the cells that are already 0", "every inner cell"]))
for r in range(1, R):
    for c in range(1, C):
        if g[r][0] == 0 or g[0][c] == 0:
            g[r][c] = 0
show(grid(g, ok=[(r, c) for r in range(1, R) for c in range(1, C) if g[r][c] == 0]), note="Each inner cell reads its two notes. The first row and column would be blanked last, only if their recorded flags say so.")
@end

@quiz Two bishops on a chessboard attack each other when they share a diagonal. Which test is complete, for squares `(r1, c1)` and `(r2, c2)`?
+ `r1 - c1 == r2 - c2 or r1 + c1 == r2 + c2` | Diagonals running down-right keep `r - c` fixed, and the others keep `r + c` fixed.
- `r1 - c1 == r2 - c2` | This misses every diagonal that runs down-left.
- `r1 + c1 == r2 + c2` | This misses every diagonal that runs down-right.
@end

## Which way do you turn?

You walk from point `a` to point `b` and then head for `c`. Is that a left turn? Angles need floats. The **cross product** doesn't:

```py
def cross(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
```

With x to the right and y upwards, positive means `c` is to the left, negative to the right, and 0 means the three are on one line. Why: let `b - a` be `(u, v)`. The direction a quarter turn to its left is `(-v, u)`, so write `c - a` as `s` steps forward plus `t` steps left: `(su - tv, sv + tu)`. Putting that in the formula leaves \( t(u^2 + v^2) \), whose sign is the sign of `t`.

@viz Three turns from the same road
The road runs from a = (0, 0) to b = (4, 2).
== draw
a, b = (0, 0), (4, 2)
cross = lambda c: (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
box = (-1, 8, -1, 6)
first = True
for c in [(3, 5), (6, 1), (6, 3)]:
    z = cross(c)
    pic = plot(points=[(*a, "a"), (*b, "a"), (*c, "c")], lines=[([a, b], "road"), ([b, c], "next", "hi")], box=box, x="x", y="y")
    if first:
        show(pic, note="Now c is (3, 5).", ask=("Which way is the turn at b?", ["left", "right", "straight on"]))
        first = False
    show(pic, vars(c=c, cross=z), note=f"4 × {c[1]} - 2 × {c[0]} = {z}: " + ("a left turn." if z > 0 else "a right turn." if z < 0 else "c is on the line through a and b."))
@end

Do two segments `ab` and `cd` cross? They do when `a` and `b` are on opposite sides of the line through `cd`, **and** `c` and `d` are on opposite sides of the line through `ab`. That is two sign tests each. If a cross product is 0, a point is on the other line, and you check that it lies between that segment's ends.

@viz Do these two walls cross?
== draw
def cross(a, b, c): return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
def look(a, b, c, d, question):
    pic = plot(points=[(*a, "a"), (*b, "a"), (*c, "c"), (*d, "c")], lines=[([a, b], "ab"), ([c, d], "cd", "hi")], box=(-1, 8, -1, 7), x="x", y="y")
    s1, s2 = cross(a, b, c), cross(a, b, d)
    s3, s4 = cross(c, d, a), cross(c, d, b)
    show(pic, vars(c_side=s1, d_side=s2), note=f"Seen from ab, c gives {s1} and d gives {s2}: " + ("opposite sides." if s1 * s2 < 0 else "the same side."))
    extra = {"ask": ("cd reaches both sides of the line through ab. Is that enough to say they cross?", ["no, ab must also reach both sides of cd's line", "yes"])} if question else {}
    if question:
        show(pic, note="So the line through ab cuts the segment cd.", **extra)
    show(pic, vars(a_side=s3, b_side=s4), note=f"Seen from cd, a gives {s3} and b gives {s4}: " + ("opposite sides, so the segments cross." if s1 * s2 < 0 and s3 * s4 < 0 else "the same side, so they don't cross."))
look((0, 0), (6, 4), (1, 4), (4, 0), False)
look((0, 0), (2, 1), (5, 6), (5, 0), True)
@end

Two more habits. To compare distances, compare \( dx^2 + dy^2 \) and skip the square root. To name a slope exactly, divide `dx` and `dy` by their gcd and pick one sign, so that `(2, 4)`, `(1, 2)` and `(-1, -2)` all become `(1, 2)`.

That gives a way to find the most points on one line. Checking every third point against every pair is O(n³). Any line with two or more points passes through some first point, so take each point as the **anchor**, and count the later points by their reduced direction from it. Equal direction from the same anchor means the same line.

@viz Directions seen from one anchor
== draw
from math import gcd
pts = [(1, 1), (2, 3), (3, 2), (3, 5), (4, 7), (5, 3)]
a = pts[0]
seen = {}
drawn = []
def pic(**kw): return plot(points=[(*p, "a" if p == a else "c") for p in pts], lines=drawn, box=(0, 6, 0, 8), x="x", y="y")
show(pic(), note="The anchor is (1, 1). Each other point is filed under its direction.")
for i, p in enumerate(pts[1:]):
    dx, dy = p[0] - a[0], p[1] - a[1]
    g = gcd(dx, dy)
    key = (dx // g, dy // g)
    if key[0] < 0 or (key[0] == 0 and key[1] < 0):
        key = (-key[0], -key[1])
    seen[key] = seen.get(key, 0) + 1
    drawn.append(([a, p], "", "hi") if key == (1, 2) else ([a, p], ""))
    extra = {"ask": ("Next is (4, 7). What is its reduced direction?", ["(1, 2)", "(3, 6)", "(2, 1)"])} if i == 2 else {}
    show(pic(), table(seen, name="direction: points", hi=key), note=f"{p} is ({dx}, {dy}) away, which reduces to {key}.", **extra)
show(pic(), table(seen, name="direction: points", hi=(1, 2)), note="Three points share (1, 2), so with the anchor that line holds 4.")
@end

@code py Most lamps on one line
Given distinct lamp positions as integer pairs, return the largest number that lie on one straight line. There can be 300.
== starter
from math import gcd

def most_on_line(lamps):
    return 0
== solution
from math import gcd

def most_on_line(lamps):
    if len(lamps) < 2:
        return len(lamps)
    best = 2
    for i, (x, y) in enumerate(lamps):
        seen = {}
        for u, v in lamps[i + 1:]:
            dx, dy = u - x, v - y
            g = gcd(dx, dy)
            dx, dy = dx // g, dy // g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            seen[dx, dy] = seen.get((dx, dy), 0) + 1
            best = max(best, seen[dx, dy] + 1)
    return best
== tests
check("example", most_on_line([(1, 1), (2, 3), (3, 2), (3, 5), (4, 7), (5, 3)]), 4)
check("vertical, listed out of order", most_on_line([(0, 5), (0, 9), (0, 1), (2, 2)]), 3)
check("anchor in the middle", most_on_line([(2, 2), (3, 3), (1, 1)]), 3)
check("nearly equal slopes", most_on_line([(0, 0), (10**17 + 1, 10**17), (10**17 + 2, 10**17 + 1)]), 2)
check("one and none", [most_on_line([(4, 4)]), most_on_line([])], [1, 0])
== wrong
def most_on_line(lamps):
    if len(lamps) < 2:
        return len(lamps)
    best = 2
    for i, (x, y) in enumerate(lamps):
        seen = {}
        for u, v in lamps[i + 1:]:
            m = None if u == x else (v - y) / (u - x)
            seen[m] = seen.get(m, 0) + 1
            best = max(best, seen[m] + 1)
    return best
== wrong
from math import gcd

def most_on_line(lamps):
    if len(lamps) < 2:
        return len(lamps)
    best = 2
    for i, (x, y) in enumerate(lamps):
        seen = {}
        for u, v in lamps[i + 1:]:
            g = gcd(u - x, v - y)
            key = ((u - x) // g, (v - y) // g)
            seen[key] = seen.get(key, 0) + 1
            best = max(best, seen[key] + 1)
    return best
== hint
Fix one lamp. How can two other lamps tell you they're on the same line through it, using only integers?
== hint
Reduce `(dx, dy)` by `gcd(dx, dy)`, then flip both signs if `dx < 0`, or if `dx == 0 and dy < 0`.
== why
Float slopes merge lines that differ far down the digits. Without a sign rule, points on both sides of the anchor get different keys.
@end

## The fence around the outside

The **convex hull** is the shape a rubber band takes around a set of points. Sort the points by x, then y. Walking the lower edge of the hull from left to right, every corner is a left turn. So keep a stack, and before adding a point, pop while the last two points and the new one don't turn left. A popped point lies on or above a straight segment between two other points, so it can't be a corner of the lower edge. Doing the same from right to left gives the upper edge.

@viz The monotone chain
== draw
pts = sorted([(0, 2), (1, 0), (2, 3), (3, 1), (4, 4), (5, 1), (6, 3)])
def cross(a, b, c): return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
done = []
def pic(chain_):
    lines = [(list(chain_), "building", "hi")] if len(chain_) > 1 else []
    if done: lines.append((done, "lower edge"))
    return plot(points=[(*p, "a" if p in chain_ else "c") for p in pts], lines=lines, box=(-1, 7, -1, 5), x="x", y="y")
asked = False
for label, order in (("lower", pts), ("upper", pts[::-1])):
    part = []
    for p in order:
        while len(part) >= 2 and cross(part[-2], part[-1], p) <= 0:
            gone = part[-1]
            show(pic(part + [p]), note=f"Going through {part[-2]}, {gone}, {p} is not a left turn, so {gone} isn't a corner. Pop it.")
            part.pop()
        part.append(p)
        extra = {}
        if not asked and p == (2, 3):
            asked = True
            extra = {"ask": ("Next is (3, 1). What happens to (2, 3)?", ["it is popped, since the path would turn right there", "it stays, since it is higher"])}
        show(pic(part), note=f"Add {p} to the {label} edge.", **extra)
    if label == "lower":
        done = list(part)
@end

@code py Fence the beehives
Given hive positions, return the corner points of the shortest fence around them all, in any order. A hive in the middle of a straight stretch is not a corner.
== starter
def cross(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def fence(hives):
    return list(hives)
== solution
def cross(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def fence(hives):
    pts = sorted(set(hives))
    if len(pts) <= 2:
        return pts

    def edge(order):
        part = []
        for p in order:
            while len(part) >= 2 and cross(part[-2], part[-1], p) <= 0:
                part.pop()
            part.append(p)
        return part[:-1]

    return edge(pts) + edge(pts[::-1])
== tests
check("square with a hive inside", sorted(fence([(0, 0), (2, 0), (2, 2), (0, 2), (1, 1)])), [(0, 0), (0, 2), (2, 0), (2, 2)])
check("hive in the middle of a side", sorted(fence([(0, 0), (1, 0), (2, 0), (1, 2)])), [(0, 0), (1, 2), (2, 0)])
check("all in a row", sorted(fence([(0, 0), (1, 1), (2, 2), (3, 3)])), [(0, 0), (3, 3)])
check("same hive twice", sorted(fence([(1, 1), (1, 1)])), [(1, 1)])
check("seven hives", sorted(fence([(0, 2), (1, 0), (2, 3), (3, 1), (4, 4), (5, 1), (6, 3)])), [(0, 2), (1, 0), (4, 4), (5, 1), (6, 3)])
== wrong
def cross(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def fence(hives):
    pts = sorted(set(hives))
    if len(pts) <= 2:
        return pts

    def edge(order):
        part = []
        for p in order:
            while len(part) >= 2 and cross(part[-2], part[-1], p) < 0:
                part.pop()
            part.append(p)
        return part[:-1]

    return list(set(edge(pts) + edge(pts[::-1])))
== hint
Sort the points. Build one chain left to right and one right to left.
== hint
Pop while `cross(part[-2], part[-1], p) <= 0`, and drop the last point of each chain, which starts the other one.
== why
`< 0` keeps points that sit on a straight side. Sorting costs O(n log n), and each point is pushed and popped at most once per chain.
@end

@ask
? When do I need floats after all?
When the answer itself is a length or an angle. Do every comparison and decision in integers first, and take the square root once at the end.
? Why do judges like the modulus 1,000,000,007?
It's a prime, so inverses exist, and the product of two remainders still fits in a 64-bit integer in C++ or Java.
? Should I write my own gcd in an interview?
Use `math.gcd`, and be ready to write the three-line loop and say why it ends.
@end

@card Why can the sieve start crossing at p * p? :: Smaller multiples of p have a smaller prime factor, so they're already crossed out.
@card How do you divide under a prime modulus m? :: Multiply by the inverse, <code>pow(a, m - 2, m)</code> or <code>pow(a, -1, m)</code>.
@card What does the sign of the cross product of b-a and c-a tell you? :: Positive: c is left of a to b. Negative: right. Zero: on the line.
@card How do you store a slope exactly? :: As (dx, dy) divided by their gcd, with one fixed sign rule.
