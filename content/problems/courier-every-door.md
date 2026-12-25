---
title: The courier's shortest round
pattern: Interval and state DP
level: 3
core: yes
lesson: dsa/dp-states
sig: shortest_round(dist:int[][])->int
time: O(2ⁿ · n²)
space: O(2ⁿ · n)
decoys: O(n!), O(n³), O(n² log n)
limits: up to 15 places; distances from 0 to 10,000
---
A courier starts at the depot, place `0`, calls at every other door exactly once and returns to the depot. `dist[a][b]` is the length of the leg from `a` to `b`. Streets are one-way in places, so `dist[b][a]` may differ. Each leg goes straight to the next call, using that number even if a detour through another door looks shorter.

Return the length of the shortest round. With no places, or only the depot, it's `0`.
== cases
[[0, 2, 9, 10], [2, 0, 6, 4], [9, 6, 0, 3], [10, 4, 3, 0]] => 18
[[0, 1, 8], [8, 0, 1], [1, 8, 0]] => 3
[] => 0
[[0]] => 0
[[0, 5], [7, 0]] => 12
[[0, 1, 2, 7], [1, 0, 1, 9], [2, 1, 0, 1], [7, 9, 1, 0]] => 10
[[0, 0, 0], [0, 0, 0], [0, 0, 0]] => 0
== notes
Depot, door 1, door 3, door 2 and back: 2 + 4 + 3 + 9.
Going one way round costs 3. The other way costs 24.
There is nowhere to go.
== hint
Halfway through a round, does the order in which you visited the earlier doors matter for what comes next?
== hint
Only two things matter: which doors are done, and where you're standing. Of all the ways to reach that situation, keep the shortest.
== hint
Write the set of visited places as the bits of a number. Keep `best[set][last]`, go through the sets in increasing order, and extend each to one unvisited place. Close the loop at the end.
== solution
def shortest_round(dist):
    n = len(dist)
    if n < 2:
        return 0
    full = 1 << n
    best = [[float("inf")] * n for _ in range(full)]
    best[1][0] = 0
    for seen in range(1, full, 2):
        for at in range(n):
            so_far = best[seen][at]
            if so_far == float("inf"):
                continue
            for to in range(n):
                if not seen & (1 << to):
                    new = seen | (1 << to)
                    best[new][to] = min(best[new][to], so_far + dist[at][to])
    return min(best[full - 1][at] + dist[at][0] for at in range(1, n))
== brute
from itertools import permutations

def shortest_round(dist):
    if len(dist) < 2:
        return 0
    lengths = []
    for order in permutations(range(1, len(dist))):
        way = (0,) + order + (0,)
        lengths.append(sum(dist[a][b] for a, b in zip(way, way[1:])))
    return min(lengths)
== wrong
def shortest_round(dist):
    if len(dist) < 2:
        return 0
    at, total, left = 0, 0, set(range(1, len(dist)))
    while left:
        to = min(left, key=lambda t: dist[at][t])
        total += dist[at][to]
        left.remove(to)
        at = to
    return total + dist[at][0]
== gen
def gen(rng, n):
    k = rng.randint(0, 6)
    return [[[0 if a == b else rng.randint(0, 9) for b in range(k)] for a in range(k)]]
def big(rng):
    return [[[0 if a == b else rng.randint(1, 10000) for b in range(15)] for a in range(15)]]
== slow
def shortest_round(dist):
    n = len(dist)
    best = [float("inf")]
    def go(at, left, total):
        if not left:
            best[0] = min(best[0], total + dist[at][0])
        for to in left:
            go(to, [x for x in left if x != to], total + dist[at][to])
    go(0, list(range(1, n)), 0)
    return best[0] if n > 1 else 0
== approach
The direct way is to try every order of the doors. With 14 doors that's more than 87 billion orders. Many of them share work: visiting 1, 2, 3 and then 4, or 2, 1, 3 and then 4, leaves you at door 4 with the same doors done.

From that moment, the best way to finish is identical for both. So only the shorter of the two beginnings can ever be part of the answer. A situation is fully described by the **set** of places visited and the **last** one.

A set of up to 15 places fits in a number: bit `k` is 1 if place `k` is in it. `seen | (1 << to)` adds a place.

1. The set `{0}`, standing at 0, has length 0. Everything else is unknown.
2. Go through sets in increasing order. Adding a place only makes the number bigger, so a set is final before it's used.
3. From each known situation, try each unvisited place and keep the smaller length.
4. For the full set, add the leg home and take the minimum.

There are 2ⁿ sets times n last places, and each tries n next places: O(2ⁿ · n²) time and O(2ⁿ · n) memory. That's still exponential, but it turns billions into a few million.
== pitfalls
**Always going to the nearest door.** An early cheap leg can force a very expensive one later.

**Forgetting the way home.** The best path that ends far from the depot may not be the best round.

**Assuming `dist[a][b] == dist[b][a]`.** In the one-way case, direction changes the total from 3 to 24.

**Storing only the set.** Without the last place you can't price the next leg.
== follow
There are 100 doors now.
The table would need more than 2¹⁰⁰ entries, and no known method finds the exact shortest round quickly in general. Use a heuristic: build a round with nearest neighbour, then keep improving it by reversing stretches (2-opt) or moving single doors. Say clearly that the result is good, not proven best.
== draw
dist = [[0, 2, 9, 10], [2, 0, 6, 4], [9, 6, 0, 3], [10, 4, 3, 0]]
n = 4
at_pos = {0: (0, 0), 1: (2, 0), 2: (0, 2), 3: (2, 2)}
edges = [(a, b, dist[a][b]) for a in range(n) for b in range(a + 1, n)]
def label(seen, at): return "{" + ",".join(str(k) for k in range(n) if seen >> k & 1) + "} at " + str(at)
best = [[float("inf")] * n for _ in range(1 << n)]
best[1][0] = 0
known = {label(1, 0): 0}
show(7, graph(edges, at=at_pos, hi=0), table(known, name="shortest way to"), note="We've visited only the depot and walked nothing.")
for size in range(1, n):
    for seen in range(1, 1 << n, 2):
        if bin(seen).count("1") != size:
            continue
        for at in range(n):
            if best[seen][at] == float("inf"):
                continue
            changed = []
            for to in range(n):
                if not seen & (1 << to):
                    new = seen | (1 << to)
                    value = best[seen][at] + dist[at][to]
                    if value < best[new][to]:
                        best[new][to] = value
                        known[label(new, to)] = value
                        changed.append(to)
            if changed:
                show(16, graph(edges, at=at_pos, hi=at, ok=[k for k in range(n) if seen >> k & 1 and k != at]), table(known, name="shortest way to", hi=label(seen, at)), note=f"Extend `{label(seen, at)}` (length {best[seen][at]}) to " + " and ".join(str(t) for t in changed) + ". Each new situation keeps the shortest way found so far.")
full = (1 << n) - 1
ends = {at: best[full][at] + dist[at][0] for at in range(1, n)}
show(17, graph(edges, at=at_pos), table(ends, name="end at: round length"), note="Every door is done. Now add the leg home from each possible last door.", ask=("What is the shortest round?", [str(min(ends.values())), str(min(best[full][1:])), str(max(ends.values()))]))
show(17, graph(edges, at=at_pos, path=[(0, 1), (1, 3), (3, 2), (2, 0)]), note=f"The shortest is {min(ends.values())}: 0, 1, 3, 2 and back.")
