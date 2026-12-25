---
title: Wiring the lanterns
pattern: Spanning trees
level: 2
core: yes
lesson: dsa/spanning-trees
sig: least_wire(lanterns:int[][])->int
time: O(n²)
space: O(n)
decoys: O(n² log n), O(n³), O(n log n)
limits: up to 1,500 lanterns; coordinates from -100,000 to 100,000
---
A town hangs lanterns at street corners, each given as `[x, y]`. All streets run straight east or north, so a wire between two lanterns needs `|x1 - x2| + |y1 - y2|` metres. Wires join only at lanterns, and two wires along the same street are both paid for. Every lantern must be connected to every other, possibly through other lanterns. Return the least total wire. Two lanterns may share a corner. With fewer than two, return 0.
== cases
[[0, 0], [4, 0], [4, 3], [10, 3]] => 13
[[0, 0], [1, 0], [-2, 0], [3, 0]] => 5
[[7, 7]] => 0
[]
[[1, 1], [1, 1]]
[[0, 0], [10, 0], [1, 0], [11, 0]]
[[-5, -5], [5, 5]]
[[0, 0], [3, 0], [-4, 0], [8, 0], [-9, 0]]
[[0, 0], [1, 1], [2, 0], [1, -1], [1, 0]]
== notes
Wire each lantern to the next one: 4, 3 and 6 metres.
Wire (0, 0) to both of its sides, 1 and 2 metres, then (1, 0) to (3, 0) for 2 more.
A single lantern needs no wire.
== hint
If you already have some lanterns wired together, which single wire would you add next?
== hint
The shortest wire from the wired group to an unwired lantern is always safe to add. You don't need the list of all pairs to find it.
== hint
For each unwired lantern, keep its distance to the closest wired one. After wiring a new lantern, only that lantern can improve those distances.
== solution
def least_wire(lanterns):
    n = len(lanterns)
    near = [float("inf")] * n
    wired = [False] * n
    if n:
        near[0] = 0
    total = 0
    for _ in range(n):
        u = -1
        for i in range(n):
            if not wired[i] and (u < 0 or near[i] < near[u]):
                u = i
        wired[u] = True
        total += near[u]
        x, y = lanterns[u]
        for v in range(n):
            if not wired[v]:
                d = abs(x - lanterns[v][0]) + abs(y - lanterns[v][1])
                if d < near[v]:
                    near[v] = d
    return total
== brute
def least_wire(lanterns):
    from itertools import combinations
    n = len(lanterns)
    if n < 2: return 0
    wires = [(abs(lanterns[i][0] - lanterns[j][0]) + abs(lanterns[i][1] - lanterns[j][1]), i, j) for i in range(n) for j in range(i)]
    best = None
    for pick in combinations(wires, n - 1):
        group = list(range(n))
        for d, i, j in pick:
            old, new = group[i], group[j]; group = [new if g == old else g for g in group]
        if len(set(group)) == 1:
            total = sum(p[0] for p in pick)
            if best is None or total < best: best = total
    return best
== gen
def gen(rng, n):
    return [[[rng.randint(-4, 4), rng.randint(-4, 4)] for _ in range(rng.randint(0, 6))]]
def big(rng):
    return [[[rng.randint(-100000, 100000), rng.randint(-100000, 100000)] for _ in range(1500)]]
== slow
def least_wire(lanterns):
    wired, rest, total = lanterns[:1], lanterns[1:], 0
    while rest:
        d, i = min((abs(x - a) + abs(y - b), i) for a, b in wired for i, (x, y) in enumerate(rest))
        total += d
        wired.append(rest.pop(i))
    return total
== wrong
def least_wire(lanterns):
    if not lanterns:
        return 0
    at, rest, total = lanterns[0], lanterns[1:], 0
    while rest:
        d, i = min((abs(x - at[0]) + abs(y - at[1]), i) for i, (x, y) in enumerate(rest))
        total += d
        at = rest.pop(i)
    return total
== approach
You want the cheapest set of wires that connects everything, a **minimum spanning tree**. Here no wires are listed: any two lanterns can be joined.

A first version grows the network from one lantern. Each time, it compares every wired lantern with every unwired one and adds the shortest wire. That's right, because if a finished network left out the shortest wire leaving the group, you could swap it in for the longer wire that leaves the group and pay no more. But it measures the same pairs again at every step, about n³ work.

Between two steps almost nothing changes: one lantern joined the group. So remember, for each unwired lantern, the distance to its closest wired one.

1. Give the first lantern distance 0 and the rest infinity.
2. Pick the unwired lantern with the smallest distance, wire it, and add the distance.
3. Measure from it to every unwired lantern, and lower their distances if it's closer.
4. Repeat until all are wired.

This is Prim's algorithm without a heap. There are n rounds of two passes over n lanterns, so O(n²), which beats sorting all n²/2 pairs. Only two lists of length n are stored.
== pitfalls
- Walking from the last lantern added to its nearest neighbour. That builds a single line. With `[[0, 0], [1, 0], [-2, 0], [3, 0]]` that uses 8 metres, while branching at (0, 0) uses 5.
- Using straight-line distance. From (0, 0) to (2, 2) takes 4 metres of wire along the streets.
- Keeping each lantern's distance to the **first** lantern only, and never lowering it when a nearer one is wired.
- Failing on `[]` by reading `near[0]`.
== follow
There are 100,000 lanterns. What now?
n² is then 10 billion. With this kind of distance, each lantern only needs candidate wires to the nearest lantern in each of 8 directions around it, and a minimum spanning tree always exists among those. A sweep finds them in O(n log n), and Kruskal's algorithm finishes on the O(n) candidates.
== draw
pts = [(0, 1), (2, 0), (2, 2), (5, 2), (6, 0)]; names = "ABCDE"; n = len(pts)
dist = lambda i, j: abs(pts[i][0] - pts[j][0]) + abs(pts[i][1] - pts[j][1])
inf = float("inf"); near = [0] + [inf] * (n - 1); frm = [None] * n; wired = [False] * n; wires = []; total = 0
def pic(hi=None, new=None): return plot(points=[(x, y, "a" if wired[i] else "b") for i, (x, y) in enumerate(pts)], lines=[[pts[a], pts[b]] for a, b in wires], box=(0, 6, 0, 2), x="east", y="north")
def dists(hi=None): return table({f"{names[i]} at {pts[i]}": ("wired" if wired[i] else near[i]) for i in range(n)}, "distance to the wired group", hi=None if hi is None else f"{names[hi]} at {pts[hi]}")
show(6, pic(), dists(0), note="Five lanterns, none wired. The first gets distance 0 so that it's picked first.")
for step in range(n):
    u = min((i for i in range(n) if not wired[i]), key=lambda i: near[i])
    wired[u] = True; total += near[u]
    if frm[u] is not None: wires.append((frm[u], u))
    show(14, pic(), dists(u), vars(total=total), note=f"{names[u]} is the closest unwired lantern at {near[u]} metres. Wire it" + (f" to {names[frm[u]]}." if frm[u] is not None else ", as the start of the group."))
    changed = []
    for v in range(n):
        if not wired[v] and dist(u, v) < near[v]: near[v] = dist(u, v); frm[v] = u; changed.append(names[v])
    if step < n - 1:
        nxt = min((i for i in range(n) if not wired[i]), key=lambda i: near[i])
        other = max((i for i in range(n) if not wired[i]), key=lambda i: near[i])
        ask = ("Which lantern is wired next?", [names[nxt], names[other]]) if near[other] > near[nxt] and step < 2 else None
        show(20, pic(), dists(), vars(total=total), note=f"Measure from {names[u]} only. " + (f"It lowers the distance for {', '.join(changed)}." if changed else "It's no closer to anyone than what's recorded."), ask=ask)
show(21, pic(), vars(total=total), note=f"All five are connected with {total} metres of wire.")
