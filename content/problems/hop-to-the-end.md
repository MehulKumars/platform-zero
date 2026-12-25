---
title: Hop to the end
pattern: Greedy
level: 2
core: yes
lesson: dsa/greedy-intervals
sig: hops(reach:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(2ⁿ), O(n log n)
limits: up to 50,000 stones; each reach is 0 or more
---
You're on the first stone of a line across a pond. From stone `i` you can hop forward by any number of stones from 1 up to `reach[i]`.

Return the fewest hops to the last stone, or `-1` if you can't get there. A stone with reach `0` can't be hopped from. If there's only one stone, or none, you need `0` hops.
== cases
[3, 1, 4, 1, 1, 1] => 2
[2, 1, 0, 4] => -1
[5] => 0
[] => 0
[0, 1] => -1
[1, 1, 1] => 2
[2, 0, 0] => 1
[4, 1, 1, 1, 1] => 1
== notes
Hop 2 stones to the reach of 4, then to the end.
Every route gets stuck on the stone with reach 0.
You're already on the last stone.
== hint
Which stones can you reach with one hop? With at most two? What shape do those groups have?
== hint
The stones reachable within `k` hops are all the stones from the first up to some farthest one. So you only need that edge, never the route.
== hint
Walk along. Remember the edge of the current number of hops and the farthest point any stone so far can reach. On arriving at the edge, spend one more hop and move the edge there. If it can't move, give up.
== solution
def hops(reach):
    count = edge = far = 0
    for i in range(len(reach) - 1):
        far = max(far, i + reach[i])
        if i == edge:
            if far == i:
                return -1
            count += 1
            edge = far
    return count
== brute
def hops(reach):
    if not reach:
        return 0
    d = {0: 0}; q = [0]
    for i in q:
        for j in range(i + 1, min(len(reach), i + reach[i] + 1)):
            if j not in d: d[j] = d[i] + 1; q.append(j)
    return d.get(len(reach) - 1, -1)
== wrong
def hops(reach):
    at = count = 0
    while at < len(reach) - 1:
        if reach[at] == 0:
            return -1
        at += reach[at]
        count += 1
    return count
== gen
def gen(rng, n): return [[rng.choice([0, 1, 1, 2, 3]) for _ in range(n)]]
def big(rng): return [[50000] * 50000]
== slow
def hops(reach):
    n = len(reach)
    best = [float("inf")] * n
    if n:
        best[0] = 0
    for i in range(n):
        for j in range(i + 1, min(n, i + reach[i] + 1)):
            if best[i] + 1 < best[j]:
                best[j] = best[i] + 1
    return (best[-1] if best[-1] != float("inf") else -1) if n else 0
== approach
The first idea is to work out, stone by stone, the fewest hops to every stone: from each one, update all the stones it can reach. Long reaches overlap, so the same stones are updated again and again, O(n²).

Look at which stones you can get to with at most one hop: everything from the start to `reach[0]`, with no holes, because shorter hops are allowed. With at most two hops it's again one unbroken stretch, ending at the farthest `i + reach[i]` of any stone in the first stretch. This continues for every hop count.

So the fewest hops to the last stone is the number of stretches you need to cover it.

1. Walk left to right, keeping `far`, the farthest point reachable from any stone seen.
2. `edge` is where the current stretch ends.
3. On reaching `edge`, you must hop once more, and the new stretch ends at `far`.
4. If `far` isn't past the edge, no stone in reach leads on: return `-1`.
5. Stop before the last stone, since no hop is needed once you're there.

You never have to choose where to land, only count stretches. One pass and three numbers: O(n) time, O(1) space.
== pitfalls
**Always hopping as far as allowed.** On `[2, 4, 1, 1, 1, 1]` the long first hop leads to 4 hops in all. Hopping one stone, onto the reach of 4, takes 2.

**Looping over the last stone too.** When the edge is exactly the last stone, `[1, 1, 1]` would count 3 hops instead of 2.

**Forgetting the dead end.** In `[2, 1, 0, 4]` the count would keep going without ever checking that the edge moved.
== follow
Return one shortest route, not only the count.
Along with `far`, remember which stone gives it. When you extend the edge, that stone is where the previous hop should land, so record it. At the end add the last stone; it's still O(n) time, with O(hops) space for the route.
== draw
reach = [2, 3, 0, 1, 2, 1, 1]
count = edge = far = 0
show(2, array(reach), vars(count=0, edge=0, far=0), note="With 0 hops you're only on stone 0, so the edge is 0.")
for i in range(len(reach) - 1):
    far = max(far, i + reach[i])
    extra = {"ask": ("We're at the edge. What is the new edge?", [str(far), str(edge + 1), str(far + 1)])} if i == 2 else {}
    last = len(reach) - 1
    show(4, array(reach, i=i, window=(0, min(edge, last)), hi=i), vars(count=count, edge=edge, far=far), note=f"Stone {i} can reach stone {i + reach[i]}. The farthest seen is {far}.", **extra)
    if i == edge:
        count += 1
        edge = far
        show(9, array(reach, i=i, window=(0, min(edge, last)), ok=range(min(edge, last) + 1)), vars(count=count, edge=edge, far=far), note=f"That was the end of what {count - 1} hops can cover. One more hop covers everything up to stone {edge}.")
show(10, array(reach, ok=range(len(reach))), vars(count=count), note=f"The last stone is inside the stretch for {count} hops, so the answer is {count}.")
