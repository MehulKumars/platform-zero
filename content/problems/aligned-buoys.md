---
title: Buoys in a line
pattern: Maths and geometry
level: 3
core: no
lesson: dsa/maths-geometry
sig: most(buoys:int[][])->int
time: O(n²)
space: O(n)
decoys: O(n³), O(n log n), O(2ⁿ)
limits: up to 700 buoys; coordinates from -10,000 to 10,000; no two buoys at the same spot
---
A harbour chart shows each buoy as a point `[x, y]`. A captain wants to sail one perfectly straight course that passes exactly through as many buoys as possible. The course may run at any angle, including straight north or straight east, and may start anywhere.

Return the largest number of buoys that lie on one straight line. With no buoys return 0, and with one buoy return 1. No two buoys share a position.
== cases
[[0, 0], [1, 1], [2, 2], [3, 0]] => 3
[[2, 5], [2, -3], [2, 0], [4, 1], [6, 1]] => 3
[[0, 0], [4, 2], [2, 1], [-2, -1], [1, 3]] => 4
[] => 0
[[7, 7]] => 1
[[0, 0], [1, 5]] => 2
[[0, 3], [5, 3], [-8, 3], [2, 2]] => 3
[[0, 0], [10000, 9999], [9999, 9998], [-10000, -9999]] => 3
[[1, 1], [2, 3], [3, 5], [0, -1], [1, 0]] => 4
== notes
The first three lie on the diagonal. The fourth is off it.
Three buoys share x = 2, a course straight north.
All but [1, 3] lie on the line where x is twice y.
== hint
Fix one buoy that the course goes through. What must two other buoys have in common to be on the same course with it?
== hint
They need the same direction as seen from the fixed buoy. Write a direction as whole steps east and north, divided by their greatest common divisor, so that (4, 2) and (−2, −1) come out the same.
== hint
For each buoy, count the directions to the later buoys in a dictionary. Flip signs so that the east step is positive, or zero with a positive north step. A direction seen k times means k + 1 buoys.
== solution
from math import gcd

def most(buoys):
    best = min(len(buoys), 1)
    for i, (x, y) in enumerate(buoys):
        seen = {}
        for x2, y2 in buoys[i + 1:]:
            dx, dy = x2 - x, y2 - y
            step = gcd(dx, dy)
            dx, dy = dx // step, dy // step
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            seen[dx, dy] = seen.get((dx, dy), 0) + 1
            best = max(best, seen[dx, dy] + 1)
    return best
== brute
def most(buoys):
    best = min(len(buoys), 2)
    for i in range(len(buoys)):
        for j in range(i + 1, len(buoys)):
            (a, b), (c, d) = buoys[i], buoys[j]
            best = max(best, sum((c - a) * (y - b) == (d - b) * (x - a) for x, y in buoys))
    return best
== gen
def gen(rng, n):
    r = rng.choice([2, 3, 6]); spots = [[x, y] for x in range(-r, r + 1) for y in range(-r, r + 1)]
    return [rng.sample(spots, min(n - 1, len(spots)))]
def big(rng):
    seen = set()
    while len(seen) < 700: seen.add((rng.randint(-10000, 10000), rng.randint(-10000, 10000)))
    return [[list(p) for p in sorted(seen)]]
== slow
def most(buoys):
    best = min(len(buoys), 2)
    for i in range(len(buoys)):
        for j in range(i + 1, len(buoys)):
            (a, b), (c, d) = buoys[i], buoys[j]
            on = 0
            for x, y in buoys:
                if (c - a) * (y - b) == (d - b) * (x - a):
                    on += 1
            best = max(best, on)
    return best
== wrong
from math import gcd

def most(buoys):
    best = min(len(buoys), 1)
    for i, (x, y) in enumerate(buoys):
        seen = {}
        for x2, y2 in buoys[i + 1:]:
            dx, dy = x2 - x, y2 - y
            step = gcd(dx, dy)
            key = (dx // step, dy // step)
            seen[key] = seen.get(key, 0) + 1
            best = max(best, seen[key] + 1)
    return best
== approach
The first solution takes every pair of buoys, draws the line through them and counts who else is on it. That's about n² / 2 lines and n checks each. It also counts the same line again for every pair on it: a line with 10 buoys is counted 45 times.

Turn it round. Stand at one buoy and look at the others. Two of them are on a common line **through you** exactly when they lie in the same direction, or in opposite directions. So one pass that groups the others by direction finds every line through your buoy at once.

A direction is a step east `dx` and a step north `dy`. Steps (4, 2) and (6, 3) point the same way, so divide both by their greatest common divisor to get (2, 1). Opposite steps lie on the same line, so flip (−2, −1) to (2, 1). Whole numbers keep this exact, and straight north becomes (0, 1) with no division by zero.

1. For each buoy, start an empty dictionary.
2. For each later buoy, reduce the step and count it.
3. A count of k means k + 1 buoys on one line.

Looking only at later buoys is enough: the best line is found when you stand at its first buoy. That's O(n²) pairs, and the dictionary holds O(n) entries.
== pitfalls
Forgetting the opposite direction splits a line. In `[[2, 5], [2, -3], [2, 0]]`, seen from the first buoy both others are south, but from a middle one they are north and south.

A slope as `dy / dx` fails on `[[2, 5], [2, -3]]` with a division by zero. Decimals also stop being exact once coordinates grow very large, while the reduced pair of whole numbers never does.

The dictionary must be new for each buoy. Two buoys that see the same direction from **different** places can be on two parallel lines.
== follow
Why does `gcd` keep the sign safe in languages where it can return a negative number?
In Python `gcd` is never negative, so dividing keeps the signs and one flip rule finishes the job. Where the library can return a negative divisor, take its absolute value first, or apply the flip rule after dividing, which also works because the rule fixes whatever sign is left.
== draw
from math import gcd
buoys = [[0, 0], [2, 1], [4, 2], [-2, -1], [1, 3]]
names = [f"({x},{y})" for x, y in buoys]
def chart(i=None, j=None, on=()):
    pts = [(x, y, "b" if k in (i, j) else "c" if k in on else "a") for k, (x, y) in enumerate(buoys)]
    return plot(points=pts, lines=[[(buoys[i][0], buoys[i][1]), (buoys[j][0], buoys[j][1])]] if j is not None else [], box=(-3, 5, -2, 4), x="east", y="north")
best = 1
show(4, chart(), vars(best=best), note="Five buoys. Any single one already makes a line of 1.")
i = 0; seen = {}; x, y = buoys[i]
show(6, chart(i), table(seen, name="directions"), vars(best=best), note="Stand at (0,0) with an empty count. Every other buoy lies in some direction from here.")
for j in range(1, 5):
    x2, y2 = buoys[j]; dx, dy = x2 - x, y2 - y; raw = (dx, dy)
    step = gcd(dx, dy); dx, dy = dx // step, dy // step
    flipped = dx < 0 or (dx == 0 and dy < 0)
    if flipped: dx, dy = -dx, -dy
    seen[dx, dy] = seen.get((dx, dy), 0) + 1; best = max(best, seen[dx, dy] + 1)
    show(14, chart(i, j), table(seen, name="directions", hi=(dx, dy)), vars(step=str(raw), reduced=str((dx, dy)), best=best), note=f"The step to {names[j]} is {raw}. Divided by {step}" + (" and flipped to point east" if flipped else "") + f" it is ({dx}, {dy}), now seen {seen[dx, dy]} time(s).", ask=("Which key does (-2, -1) get?", ["(2, 1)", "(-2, -1)", "(1, 2)"]) if j == 3 else None)
show(5, chart(1, 2), vars(best=best), note="The next rounds stand at later buoys and only look further down the list. They find parts of the same line, never a longer one here.")
show(15, chart(3, 2, on=(0, 1)), vars(best=best), note=f"The answer is {best}: four buoys on the line where x is twice y.", ask=("How many other buoys did (0,0) see in the direction (2, 1)?", ["3", "4", "2"]))
