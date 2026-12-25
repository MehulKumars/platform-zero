---
title: Few handovers
pattern: Shortest paths
level: 2
core: yes
lesson: dsa/shortest-paths
sig: cheapest(n:int, legs:int[][], src:int, dst:int, k:int)->int
time: O(kE)
space: O(V)
decoys: O(E log V), O(V · E), O(2^k)
limits: 1 to 100 depots, numbered from 0; up to 3,000 legs; costs of 0 or more; k from 0 to 99
---
A parcel travels between `n` depots. A leg `[a, b, cost]` is one courier who carries it from `a` to `b`, one way. Every time the parcel passes from one courier to the next, that's a handover, and each one risks damage. Find the cheapest way from depot `src` to depot `dst` with at most `k` handovers, so at most `k + 1` legs. Return -1 if there's none, and 0 if `src` is `dst`.
== cases
5, [[0, 1, 1], [1, 2, 1], [0, 2, 5], [2, 3, 1], [3, 4, 1]], 0, 4, 2 => 7
4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 10]], 0, 3, 2 => 3
3, [[1, 0, 5]], 0, 1, 3 => -1
1, [], 0, 0, 0
4, [[0, 1, 1], [1, 2, 1], [2, 3, 1]], 0, 3, 0
3, [[0, 1, 2], [1, 2, 2]], 0, 2, 0
4, [[2, 3, 1], [1, 2, 1], [0, 1, 1]], 0, 3, 1
2, [[0, 1, 9], [0, 1, 4]], 0, 1, 0
3, [[0, 1, 0], [1, 0, 0], [1, 2, 7]], 0, 2, 5
== notes
The cheap way to depot 2 uses two legs, leaving one where two are still needed. Going there directly for 5 works.
Two handovers allow all three cheap legs.
The only leg points the wrong way.
== hint
Is the cheapest way to reach a middle depot always the best one to continue from?
== hint
Solve it by number of legs: the cheapest cost to every depot using at most 1 leg, then at most 2, and so on. Each round needs only the previous one.
== hint
Keep one list of costs from the last round and write improvements into a copy, so that a round can add only one leg to a route.
== solution
def cheapest(n, legs, src, dst, k):
    inf = float("inf")
    cost = [inf] * n
    cost[src] = 0
    for _ in range(k + 1):
        new = cost[:]
        for a, b, c in legs:
            if cost[a] + c < new[b]:
                new[b] = cost[a] + c
        cost = new
    return cost[dst] if cost[dst] < inf else -1
== brute
def cheapest(n, legs, src, dst, k):
    best = []
    def go(at, spent, used, seen):
        if at == dst: best.append(spent); return
        if used == k + 1: return
        for a, b, c in legs:
            if a == at and b not in seen: go(b, spent + c, used + 1, seen | {b})
    go(src, 0, 0, {src})
    return min(best, default=-1)
== gen
def gen(rng, n):
    n = min(n, 6); return [n, [[rng.randrange(n), rng.randrange(n), rng.randint(0, 9)] for _ in range(rng.randint(0, 2 * n + 2))], rng.randrange(n), rng.randrange(n), rng.randint(0, 5)]
def big(rng):
    legs = [[a, rng.randrange(59), rng.randint(1, 100)] for a in range(59) for _ in range(40)]
    return [60, legs + [[58, 59, 1]], 0, 59, 12]
== slow
def cheapest(n, legs, src, dst, k):
    out = [[] for _ in range(n)]
    for a, b, c in legs:
        out[a].append((b, c))
    def go(at, left):
        best = 0 if at == dst else float("inf")
        if left:
            for b, c in out[at]:
                best = min(best, c + go(b, left - 1))
        return best
    found = go(src, k + 1)
    return found if found < float("inf") else -1
== wrong
def cheapest(n, legs, src, dst, k):
    cost = [float("inf")] * n
    cost[src] = 0
    for _ in range(k + 1):
        for a, b, c in legs:
            cost[b] = min(cost[b], cost[a] + c)
    return cost[dst] if cost[dst] < float("inf") else -1
== wrong
import heapq

def cheapest(n, legs, src, dst, k):
    heap, seen = [(0, 0, src)], set()
    while heap:
        spent, used, at = heapq.heappop(heap)
        if at == dst:
            return spent
        if at in seen or used > k:
            continue
        seen.add(at)
        for a, b, c in legs:
            if a == at:
                heapq.heappush(heap, (spent + c, used + 1, b))
    return -1
== approach
The first idea is to try every route of up to k + 1 legs. Thousands of those routes begin the same way, and each one adds up that beginning again. The number of routes grows with every extra leg.

The usual shortest path search keeps one best cost per depot. That fails here: the cheapest way to a depot may have used up the legs, while a dearer one can still go on.

But order the work by **how many legs** are allowed. The cheapest route to b with at most i legs is either the one with at most i - 1 legs, or a route with at most i - 1 legs to some a, followed by one leg from a to b. Nothing else is possible, so one list of costs per round is enough.

1. Start with 0 for `src` and infinity elsewhere. That's the answer for zero legs.
2. Copy the list. For every leg, offer `old[a] + cost` to `new[b]`.
3. Do this k + 1 times, then read `dst`.

This is Bellman-Ford stopped early. Each of the k + 1 rounds looks at all E legs, so O(kE). Only two lists of depot costs exist at a time, so O(V) extra space.
== pitfalls
- Updating one list in place. With legs listed as 0 to 1, 1 to 2, 2 to 3, a single round would ride all three, so `k = 0` would act like `k = 2`.
- Dijkstra that visits each depot once. In the first example it settles depot 2 by the two-leg route and answers -1 instead of 7.
- Running `k` rounds instead of `k + 1`. With `k = 0` a direct leg is still allowed.
- Returning infinity when nothing reaches `dst`, instead of -1.
== follow
How would you also return the route itself?
Store, for every round and depot, which leg produced the improvement. Start at `dst` in the last round and walk the legs backwards, one round per step, staying put in rounds where the cost didn't change. That needs O(kV) memory instead of O(V).
== draw
legs = [(0, 1, 1), (1, 2, 1), (0, 2, 5), (2, 3, 1)]; k = 2
at = {0: (0, 1), 1: (1.3, 0), 2: (2.4, 1), 3: (3.8, 1)}
inf = float("inf"); cost = [0, inf, inf, inf]
def pic(path=None): return graph(legs, at=at, directed=True, path=path, ok=[i for i in range(4) if cost[i] < inf])
show(4, pic(), array(cost, name="cost with at most 0 legs"), note="With no legs you're still at depot 0, at cost 0. Nowhere else is reachable.")
for round_ in range(1, k + 2):
    new = cost[:]
    for a, b, c in legs:
        if cost[a] + c < new[b]:
            new[b] = cost[a] + c
            show(9, pic([(a, b)]), array(cost, name="last round", hi=a), array(new, name="this round", hi=b), note=f"Round {round_}: the leg {a} to {b} extends last round's cost at {a}, giving {cost[a]} + {c} = {new[b]} for depot {b}.")
    ask = None
    if round_ == 1: ask = ("After two legs, what will depot 2 cost?", ["2, by way of depot 1", "5, the direct leg"])
    cost = new
    show(10, pic(), array(cost, name=f"cost with at most {round_} legs", ok=[i for i in range(4) if cost[i] < inf]), note=f"Round {round_} is done. These are the cheapest costs using at most {round_} legs, which is {round_ - 1} handovers.", ask=ask)
show(11, pic(), vars(answer=cost[3]), note=f"With at most {k} handovers the parcel reaches depot 3 for {cost[3]}. With 1 handover it would have cost 6.")
