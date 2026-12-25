---
title: Two mushroom pickers
pattern: Grid DP
level: 3
core: no
lesson: dsa/dp-grids
sig: gather(wood:int[][])->int
time: O(n³)
space: O(n²)
decoys: O(n²), O(n⁴), O(4ⁿ)
limits: a square grid, 1 ≤ n ≤ 50; each patch holds 0 to 100 mushrooms
---
A wood is mapped as an n by n grid, and each patch holds some mushrooms. Two pickers both start in the top left patch and both finish in the bottom right one. Every step takes a picker one patch right or one patch down.

A patch can be picked only once. If both pickers visit it, at the same moment or at different times, its mushrooms still count once. Their routes may overlap. Plan both routes together and return the largest total number of mushrooms they can collect. In a 1 by 1 wood, that's the single patch.
== cases
[[0, 3, 0], [4, 4, 2], [2, 1, 0]] => 16
[[1, 1], [1, 1]] => 4
[[7]] => 7
[[0, 0], [0, 0]]
[[5, 0], [0, 5]]
[[1, 2, 3], [4, 5, 6], [7, 8, 9]]
[[9, 0, 0], [0, 0, 0], [0, 0, 9]]
[[0, 9, 9], [9, 0, 9], [9, 9, 0]]
== notes
Sending one picker along the best single route and then the other gets only 14.
One picker takes the top right patch and the other the bottom left.
Both pickers stand on the same patch, and it counts once.
== hint
If you send the pickers one after the other, what can the first one do that hurts the second? Could you move them at the same time instead?
== hint
After the same number of steps both are on the same diagonal, so they can only share a patch at the same moment. Then a state needs the step number and the two row numbers.
== hint
Keep the best total for every pair of rows at the current step. Each picker came from the same row or the row above, so there are four earlier pairs to check.
== solution
def gather(wood):
    n = len(wood)
    best = {(0, 0): wood[0][0]}
    for step in range(1, 2 * n - 1):
        low, high = max(0, step - n + 1), min(step, n - 1)
        new = {}
        for a in range(low, high + 1):
            for b in range(a, high + 1):
                gain = wood[a][step - a]
                if b != a:
                    gain += wood[b][step - b]
                new[a, b] = gain + max(best.get((p, q), -1) for p in (a - 1, a) for q in (b - 1, b))
        best = new
    return best[n - 1, n - 1]
== brute
def gather(wood):
    n = len(wood)
    def paths(r, c):
        if r == n - 1 and c == n - 1: return [[(r, c)]]
        out = []
        if r + 1 < n: out += [[(r, c)] + p for p in paths(r + 1, c)]
        if c + 1 < n: out += [[(r, c)] + p for p in paths(r, c + 1)]
        return out
    all_ = paths(0, 0)
    return max(sum(wood[r][c] for r, c in set(x) | set(y)) for x in all_ for y in all_)
== gen
def gen(rng, n):
    N = rng.randint(1, 4); return [[[rng.choice([0, 0, 1, 2, 5, 9]) for _ in range(N)] for _ in range(N)]]
def big(rng): return [[[rng.randint(0, 100) for _ in range(50)] for _ in range(50)]]
== slow
def gather(wood):
    n = len(wood)
    def go(r1, c1, r2, c2):
        gain = wood[r1][c1] + (wood[r2][c2] if (r1, c1) != (r2, c2) else 0)
        if r1 == n - 1 and c1 == n - 1: return gain
        out = 0
        for x, y in ((r1 + 1, c1), (r1, c1 + 1)):
            for u, v in ((r2 + 1, c2), (r2, c2 + 1)):
                if x < n and y < n and u < n and v < n: out = max(out, go(x, y, u, v))
        return gain + out
    return go(0, 0, 0, 0)
== wrong
def gather(wood):
    n = len(wood); g = [r[:] for r in wood]; total = 0
    for _ in range(2):
        t = [[0] * n for _ in range(n)]
        for r in range(n):
            for c in range(n):
                prev = [t[r - 1][c] if r else -1, t[r][c - 1] if c else -1]
                t[r][c] = g[r][c] + max(max(prev), 0)
        total += t[n - 1][n - 1]; r = c = n - 1
        while True:
            g[r][c] = 0
            if r == 0 and c == 0: break
            if r and (not c or t[r - 1][c] >= t[r][c - 1]): r -= 1
            else: c -= 1
    return total
== approach
The tempting plan is to solve one picker twice: find the best route, empty those patches, then find the best route again. The first route can cut through the middle and leave two rich corners that no single second route reaches. Trying every pair of routes is correct, but there are far too many, and most share long stretches.

So choose both routes together. Move the pickers in lockstep. After `step` moves each one is at a row plus column equal to `step`, so a picker's row fixes its column. The state is only (step, row a, row b).

This also settles double counting. A patch belongs to one diagonal, so the other picker can only be there at the same step, which is when a equals b. Count it once then.

1. For each step, try every pair of rows with a ≤ b (the pickers are interchangeable).
2. Add the mushrooms under them.
3. Add the best of the four pairs they could have come from: each row stayed or went up by one.

There are about 2n steps and n² pairs, so O(n³) time. Only the previous step is kept: O(n²) space.
== pitfalls
Picking the best route, then the best of what's left, gives 14 instead of 16 on [[0, 3, 0], [4, 4, 2], [2, 1, 0]].

Adding both patches when the pickers stand together counts mushrooms twice: [[7]] would give 14.

Using the four numbers (row, column, row, column) as the state works but is O(n⁴), since it forgets that the columns follow from the step.

Forbidding the routes to touch is not needed. They must both use the start and the finish.
== follow
Three pickers instead of two.
The state becomes the step and three rows, with 8 possible moves into it, and each shared patch still counts once, so add the values of the set of different rows. That's O(n⁴) time and O(n³) space. For k pickers the cost grows as n^(k+1) · 2^k, so large k needs another method, such as minimum cost flow.
== draw
wood = [[0, 3, 0], [4, 4, 2], [2, 1, 0]]; n = 3
best = {(0, 0): wood[0][0]}
def cells(step, a, b): return [(a, step - a), (b, step - b)]
def pairs(t): return table({f"rows {a} and {b}": v for (a, b), v in t.items()}, name="best total per pair of rows")
show(3, grid(wood, hi=(0, 0), name="mushrooms"), pairs(best), note="Both pickers stand on the start. Its mushrooms count once.")
for step in range(1, 2 * n - 1):
    low, high = max(0, step - n + 1), min(step, n - 1); new = {}
    diagonal = [(r, step - r) for r in range(low, high + 1)]
    for a in range(low, high + 1):
        for b in range(a, high + 1):
            gain = wood[a][step - a] + (wood[b][step - b] if b != a else 0)
            prev = max(best.get((p, q), -1) for p in (a - 1, a) for q in (b - 1, b))
            new[a, b] = gain + prev
            why = "They share a patch, so it counts once." if a == b else "Two different patches, so both count."
            extra = {"ask": ("What goes in for this pair?", [str(gain + prev), str(2 * wood[a][step - a] + prev), str(prev)])} if step == 2 and (a, b) == (1, 1) else {}
            show(13, grid(wood, hi=cells(step, a, b), ok=[d for d in diagonal if d not in cells(step, a, b)], name="mushrooms"), pairs(new), vars(step=step), note=f"Step {step}, rows {a} and {b}. {why} New: {gain}. Best pair they could come from: {prev}. Total {gain + prev}.", **extra)
    best = new
show(15, grid(wood, ok=(2, 2), name="mushrooms"), pairs(best), note=f"At the last step both pickers are on the finish, and the best total is {best[2, 2]}.")
