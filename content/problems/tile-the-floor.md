---
title: Tile the hall
pattern: Maths and geometry
level: 1
core: yes
lesson: dsa/maths-geometry
sig: tile(width:int, length:int)->int
time: O(log n)
space: O(1)
decoys: O(n), O(√n), O(n²)
limits: 1 ≤ width, length ≤ 1,000,000,000
---
A dance school is laying a new floor in a rectangular hall that is `width` by `length` centimetres. They want identical square tiles, as large as possible, covering the whole floor. No tile may be cut, overlap another or stick out, and the side of a tile is a whole number of centimetres.

Return the side length of the largest tile that works. Both measurements are at least 1, so there is always an answer.
== cases
600, 450 => 150
700, 700 => 700
13, 8 => 1
1000000000, 2 => 2
999983, 1000000 => 1
1071, 462 => 21
== notes
150 cm tiles make 4 by 3. Any larger square leaves a gap on one side.
A square hall takes one tile of its own size.
13 and 8 have no common divisor except 1.
== hint
What must be true about the tile side and the width for a whole number of tiles to fit? And the length?
== hint
If a square side divides both numbers, it also divides their difference, and so it divides the remainder of the larger by the smaller.
== hint
Keep two numbers. Replace the pair `(a, b)` with `(b, a % b)` until the second is 0. The first is the answer.
== solution
def tile(width, length):
    a, b = width, length
    while b:
        a, b = b, a % b
    return a
== brute
def tile(width, length):
    side = min(width, length)
    while width % side or length % side:
        side -= 1
    return side
== gen
def gen(rng, n):
    k = rng.randint(1, 30); return [k * rng.randint(1, n * 4), k * rng.randint(1, n * 4)]
def big(rng): return [999999937, 999999929]
== slow
def tile(width, length):
    side = min(width, length)
    while width % side or length % side:
        side -= 1
    return side
== wrong
def tile(width, length):
    a, b = max(width, length), min(width, length)
    return b if a % b == 0 else a % b
== approach
The tile side has to divide the width and the length, so you want their greatest common divisor. The first attempt tries every side from the shorter wall downwards. It tests nearly the same thing again and again, and when the answer is 1 on a hall a billion centimetres long, that's a billion tries.

Look at the floor instead. In a 1071 by 462 hall, lay 462 by 462 squares along the long side. Two fit and a 147 by 462 strip is left.

A tile side that works for the hall divides 1071 and 462, so it also divides 1071 − 2 · 462 = 147. The other way round, a side that divides 462 and 147 divides 2 · 462 + 147 = 1071. So the pairs (1071, 462) and (462, 147) have exactly the same common divisors, and the same largest one. The big problem turned into a smaller one with the same answer.

1. While `b` isn't 0, replace `(a, b)` with `(b, a % b)`.
2. When `b` is 0, every side that divides `a` works, so the largest is `a`.

This is Euclid's algorithm. After two rounds the larger number has at least halved, so the number of rounds is O(log n). Two variables give O(1) space.
== pitfalls
One remainder step isn't enough. For `1071, 462` the first remainder is 147, which doesn't divide 462. Keep going until the remainder is 0.

There's no need to swap the numbers first. For `450, 600` the first round gives `(600, 450)` by itself, because `450 % 600` is 450.

Return the side of the tile, not the number of tiles. For `600, 450` it's 150, not 12.
== follow
How many tiles are needed?
There are `width // side` along one wall and `length // side` along the other, so multiply the two. For 600 by 450 that is 4 · 3 = 12.
== draw
a, b = 1071, 462
show(2, vars(a=a, b=b), spans([(0, a, "a"), (0, b, "b")]), note="The hall is 1071 by 462. A working tile side must divide both lengths.")
while b:
    q, r = divmod(a, b)
    parts = [(k * b, (k + 1) * b, b) for k in range(q)] + ([(q * b, a, r)] if r else [])
    show(3, vars(a=a, b=b), spans(parts, hi=len(parts) - 1 if r else None), note=(f"{b} goes into {a} {q} times with {r} left over. A side dividing {a} and {b} also divides that leftover." if r else f"{b} goes into {a} exactly {q} times. Nothing is left over."), ask=("What is left over when 462 is laid into 1071?", ["147", "609", "21"]) if a == 1071 else None)
    a, b = b, r
    show(4, vars(a=a, b=b), spans([(0, a, "a")] + ([(0, b, "b")] if b else [])), note=f"The pair ({a}, {b}) has the same common divisors as the pair before, so it has the same answer and smaller numbers.")
show(5, vars(a=a, b=b), spans([(0, 1071, "1071 = 51 · 21"), (0, 462, "462 = 22 · 21")], ok=[0, 1]), note=f"With `b` at 0 the largest divisor left is `a` = {a}. It fits 51 times along 1071 and 22 times along 462.")
