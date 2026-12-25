---
title: Oil for the lantern
pattern: Grid DP
level: 3
core: no
lesson: dsa/dp-grids
sig: least_oil(cave:int[][])->int
time: O(rows · cols)
space: O(cols)
decoys: O(2^(rows + cols)), O(rows · cols · log(rows · cols)), O((rows · cols)²)
limits: at least 1 row and 1 column; up to 200 × 200; each chamber from -1,000 to 1,000
---
A caver maps a cave as a grid of chambers. She starts in the top left chamber and leaves from the bottom right one, moving only right or down. A negative number is oil her lantern burns in that chamber, a positive number is oil she can refill there.

The lantern must hold at least 1 unit at all times, including after the first and last chambers. It has no upper limit. Return the smallest amount of oil she must carry in so that some route works. The answer is never less than 1. A refill only helps after she reaches it.
== cases
[[-3, 5, -10], [-2, -4, 1], [4, -1, -6]] => 8
[[-2, -3], [-4, -1]] => 7
[[5]] => 1
[[0]]
[[-5]]
[[10, -20]]
[[-3, 10]]
[[1, 2], [3, 4]]
[[-1], [-1], [5]]
[[0, 1, -1], [-2, -2, 0], [5, 0, -3]]
== notes
Right, down, right, down works: starting with 8, the lantern holds 5, 10, 6, 7, 1.
Going right first burns 2, 3 and 1, so 7 leaves exactly 1. The other route needs 8.
The chamber only adds oil, but she still has to arrive with 1.
== hint
At the exit, how much oil must she have on arrival? Now step one chamber back and ask the same thing.
== hint
Work from the exit towards the entrance. A chamber's requirement depends on the smaller requirement among the chambers she can move to next, minus what this chamber gives, and it can never drop below 1.
== hint
Keep one row of "oil needed on arrival", filled from the bottom row upwards and from right to left.
== solution
def least_oil(cave):
    cols = len(cave[0])
    need = [float("inf")] * (cols + 1)
    need[cols - 1] = 1
    for line in reversed(cave):
        for c in range(cols - 1, -1, -1):
            need[c] = max(1, min(need[c], need[c + 1]) - line[c])
    return need[0]
== brute
def least_oil(cave):
    R, C = len(cave), len(cave[0])
    def go(r, c, total, low):
        total += cave[r][c]; low = min(low, total)
        if r == R - 1 and c == C - 1: return max(1, 1 - low)
        out = []
        if r + 1 < R: out.append(go(r + 1, c, total, low))
        if c + 1 < C: out.append(go(r, c + 1, total, low))
        return min(out)
    return go(0, 0, 0, 0)
== gen
def gen(rng, n):
    C = rng.randint(1, 5); return [[[rng.randint(-6, 5) for _ in range(C)] for _ in range(rng.randint(1, 5))]]
def big(rng): return [[[rng.randint(-1000, 1000) for _ in range(200)] for _ in range(200)]]
== slow
def least_oil(cave):
    R, C = len(cave), len(cave[0])
    def go(r, c):
        if r == R - 1 and c == C - 1: return max(1, 1 - cave[r][c])
        out = []
        if r + 1 < R: out.append(go(r + 1, c))
        if c + 1 < C: out.append(go(r, c + 1))
        return max(1, min(out) - cave[r][c])
    return go(0, 0)
== wrong
def least_oil(cave):
    R, C = len(cave), len(cave[0]); best = {}
    for r in range(R):
        for c in range(C):
            prev = [best[p] for p in ((r - 1, c), (r, c - 1)) if p in best] or [(0, 0)]
            opts = [(min(low, t + cave[r][c]), t + cave[r][c]) for low, t in prev]
            best[r, c] = max(opts)
    return max(1, 1 - best[R - 1, C - 1][0])
== approach
The natural start is to walk forward from the entrance, keeping for every route the oil balance and the lowest point it has touched. Checking all routes is correct but walks the same later chambers once for every way of reaching them. Merging routes forward doesn't work either: one route may have the better lowest point and another the better balance, and which wins depends on what comes later.

So look from the other end. Ask of each chamber: how much oil must she have when she **arrives** here to get out from here? That depends only on what lies ahead, so it has one answer.

From a chamber she picks the next one with the smaller requirement, call it `next`. After this chamber's value v she needs at least `next`, so on arrival she needs `next − v`. A large refill can make that zero or negative, but she must still have 1 on arrival, so take the larger of 1 and `next − v`. At the exit, `next` is 1.

Fill from the bottom right, keeping one row. Each chamber is handled once: O(rows · cols) time and O(cols) space.
== pitfalls
Keeping only the best balance, or only the best lowest point, while walking forward gives wrong answers, because you need both and they disagree.

Letting a requirement fall to 0 or below lets a later refill pay for an earlier burn. [[-3, 10]] needs 4, and [[10, -20]] needs 11.

Using the total of the best route forgets the dip along the way: a route can end with plenty of oil after running dry in the middle.

Treating the cells outside the grid as needing 0 makes the walls look like a free exit.
== follow
The lantern holds at most a fixed capacity T, and extra oil from a refill is lost. What changes?
Mark a chamber as impossible, with infinity, when the requirement after it or the requirement on arrival is above T. Otherwise the rule stays the same, because refills beyond what's needed were already ignored by the floor of 1. If the entrance ends up infinite, no starting amount works.
== draw
cave = [[-3, 5, -10], [-2, -4, 1], [4, -1, -6]]
inf = float("inf"); need = [inf] * 4; need[2] = 1
table_ = [["·"] * 3 for _ in range(3)]
show(4, grid(cave, name="oil gained or burned"), grid(table_, name="oil needed on arrival"), note="Work backwards. After the exit she needs 1 unit, so the row is preset with 1 under the exit and ∞ (no way) elsewhere.")
for r in (2, 1, 0):
    for c in (2, 1, 0):
        below, right = need[c], need[c + 1]
        need[c] = max(1, min(below, right) - cave[r][c])
        table_[r][c] = need[c]
        nxt = min(below, right); v = cave[r][c]
        where = f"After this chamber she needs {nxt}" + (" (to be out)" if (r, c) == (2, 2) else f" (the smaller of below {below} and right {right})")
        sign = f"burns {-v}" if v < 0 else f"gives {v}"
        note = f"{where}. The chamber {sign}, so on arrival she needs {need[c]}" + (", since it can't go below 1." if nxt - v < 1 else ".")
        extra = {"ask": ("How much must she have on arrival here?", [str(need[c]), str(nxt + v), str(max(below, right) - v)])} if (r, c) in ((1, 1), (0, 1)) else {}
        show(8, grid(cave, hi=(r, c), name="oil gained or burned"), grid(table_, hi=(r, c), name="oil needed on arrival"), note=note, **extra)
show(9, grid(cave, ok=[(0, 0), (0, 1), (1, 1), (1, 2), (2, 2)], name="oil gained or burned"), grid(table_, ok=(0, 0), name="oil needed on arrival"), note=f"The entrance needs {need[0]}. Following the smaller requirement from there gives the green route.")
