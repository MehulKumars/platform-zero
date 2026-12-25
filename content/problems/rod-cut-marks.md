---
title: Sawing a beam at the marks
pattern: Interval and state DP
level: 3
core: yes
lesson: dsa/dp-states
sig: saw(length:int, marks:int[])->int
time: O(m³)
space: O(m²)
decoys: O(m log m), O(m²), O(2ᵐ)
limits: length up to 1,000,000; up to 200 different marks, each strictly between 0 and length
---
A sawmill must cut a beam at every pencil mark. `marks` gives their distances from the left end, in no particular order. One cut splits one piece at one mark, and it costs as much as the **length of the piece being cut**, because the whole piece has to be hauled onto the bench.

You choose the order of the cuts. Return the smallest total cost. With no marks there's nothing to cut, so return `0`.
== cases
10, [2, 4, 7] => 20
8, [4] => 8
5, [] => 0
10, [7, 2, 4] => 20
20, [1, 2, 3, 4, 10] => 38
30, [13, 14, 15, 16] => 51
100, [25, 50, 75] => 200
9, [1] => 9
== notes
Cut at 4 (cost 10), then the piece of 4 at 2 and the piece of 6 at 7.
One cut of the whole beam.
No marks, no cuts.
== hint
Think about the **first** cut of a piece. After it, do the two halves ever affect each other again?
== hint
They don't. So the cheapest way to finish a piece is its own length plus, for the best choice of first mark, the cheapest way to finish the left part and the right part.
== hint
Sort the marks and add `0` and `length` as ends. Keep `cost[i][j]` for the piece from point `i` to point `j`, and fill short pieces (by number of points apart) before long ones.
== solution
def saw(length, marks):
    p = [0] + sorted(marks) + [length]
    m = len(p)
    cost = [[0] * m for _ in range(m)]
    for gap in range(2, m):
        for i in range(m - gap):
            j = i + gap
            cost[i][j] = p[j] - p[i] + min(cost[i][k] + cost[k][j] for k in range(i + 1, j))
    return cost[0][m - 1]
== brute
from itertools import permutations

def saw(length, marks):
    best = None
    for order in permutations(marks):
        ends, total = [0, length], 0
        for x in order:
            left = max(e for e in ends if e < x)
            right = min(e for e in ends if e > x)
            total += right - left
            ends.append(x)
        best = total if best is None else min(best, total)
    return best
== wrong
def saw(length, marks):
    def go(a, b):
        inside = [x for x in marks if a < x < b]
        if not inside:
            return 0
        x = min(inside, key=lambda x: abs(2 * x - a - b))
        return b - a + go(a, x) + go(x, b)
    return go(0, length)
== gen
def gen(rng, n):
    length = rng.randint(2, 30)
    return [length, rng.sample(range(1, length), rng.randint(0, min(6, length - 1)))]
def big(rng):
    return [1000000, rng.sample(range(1, 1000000), 200)]
== slow
def saw(length, marks):
    p = [0] + sorted(marks) + [length]
    def go(i, j):
        if j - i < 2:
            return 0
        return p[j] - p[i] + min(go(i, k) + go(k, j) for k in range(i + 1, j))
    return go(0, len(p) - 1)
== approach
Trying every order means m! orders. Cutting nearest the middle each time sounds sensible, but it isn't always cheapest.

Look at the first cut of a piece. It costs the piece's length whichever mark you choose. Afterwards you have two separate pieces, and nothing done to one changes the price of anything in the other. So each part should be finished as cheaply as possible on its own.

That means only one kind of question ever comes up: the cheapest way to finish the piece between two points, where a point is a mark or an end of the beam. Plain recursion asks each of these many times, but there are only about m²/2 of them.

1. Sort the marks and put `0` and `length` around them.
2. Neighbouring points have no mark between, so they cost 0.
3. For points further apart, try every mark `k` between them as the first cut: `cost[i][k] + cost[k][j]`, plus the piece's length.
4. Fill by distance between `i` and `j`, so both parts are always ready.
5. The answer is the piece from the first point to the last.

There are O(m²) pieces and up to m first cuts for each, so O(m³) time and O(m²) space. The beam's length doesn't matter to the running time.
== pitfalls
**Forgetting to sort.** `[7, 2, 4]` is the same job as `[2, 4, 7]`.

**Cutting nearest the middle.** With length 30 and marks `[13, 14, 15, 16]` that rule pays 62, and the best is 51.

**Filling row by row from the top.** `cost[k][j]` with `k > i` wouldn't be ready, and its 0 makes the total too small.

**Using mark positions as table indexes.** With a length of 1,000,000 the table must be indexed by points, not by distance.
== follow
Instead of cutting, you're gluing neighbouring planks back together, and each join costs the combined length. Is it the same problem?
Yes, run backwards: the last join of a stretch is the first cut of it. `cost[i][j]` is the stretch's total length plus the best split, using running sums for the length. Note that only neighbours may be joined, which is why the greedy "join the two shortest" method doesn't apply.
== draw
p = [0, 2, 4, 7, 10]
m = len(p)
cost = [[0] * m for _ in range(m)]
def pic(**marks):
    return grid([[cost[i][j] if j > i else "" for j in range(m)] for i in range(m)], row_names=p, col_names=p, **marks)
show(4, array(p, "points"), pic(), note="Rows are where a piece starts, columns where it ends. Pieces with no mark inside cost 0.")
for gap in range(2, m):
    for i in range(m - gap):
        j = i + gap
        tries = {p[k]: cost[i][k] + cost[k][j] for k in range(i + 1, j)}
        low = min(tries.values())
        cost[i][j] = p[j] - p[i] + low
        extra = {"ask": ("Which first cut is cheapest for the whole beam?", ["at 4", "at 2", "at 7"])} if gap == m - 1 else {}
        if extra:
            show(8, array(p, "points", window=(i, j)), pic(hi=(i, j)), note="The whole beam. Its own length, 10, is paid whichever mark goes first. Compare what's left over.", **extra)
        show(8, array(p, "points", window=(i, j), ok=[k for k in range(i + 1, j) if cost[i][k] + cost[k][j] == low]), pic(hi=(i, j)), table(tries, name="first cut: cost of both parts"), note=f"Piece {p[i]} to {p[j]}: its length {p[j] - p[i]} plus the cheapest split, {low}, gives {cost[i][j]}.")
show(9, pic(ok=(0, m - 1)), note=f"The piece from 0 to 10 costs {cost[0][m - 1]} at best.")
