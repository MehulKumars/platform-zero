---
title: When does everyone know?
pattern: Graphs
level: 2
core: yes
lesson: dsa/ordering-routes
sig: last_to_hear(n:int, links:int[][], start:int)->int
time: O(E log V)
space: O(V + E)
decoys: O(V²· E), O(V + E), O(E²)
limits: up to 100 people, numbered from 0; up to 3,000 links; delays from 0
---
`[a, b, t]` means: news travels from a to b in t minutes (one way). `start` tells everyone they can reach. After how many minutes has the last person heard? Return -1 if someone never does.
== cases
3, [[0, 1, 5], [0, 2, 1], [2, 1, 2]], 0 => 3
2, [[1, 0, 4]], 0 => -1
1, [], 0 => 0
== hint
How long until each single person hears it? And then what?
== hint
Dijkstra from `start`. The answer is the largest of the shortest times.
== solution
import heapq

def last_to_hear(n, links, start):
    out = [[] for _ in range(n)]
    for a, b, t in links:
        out[a].append((b, t))
    times = {}
    heap = [(0, start)]
    while heap:
        t, p = heapq.heappop(heap)
        if p in times:
            continue
        times[p] = t
        for q, d in out[p]:
            if q not in times:
                heapq.heappush(heap, (t + d, q))
    return max(times.values()) if len(times) == n else -1
== brute
def last_to_hear(n, links, start):
    d = [10**9] * n; d[start] = 0
    for _ in range(n):
        for a, b, t in links: d[b] = min(d[b], d[a] + t)
    return max(d) if max(d) < 10**8 else -1
== gen
def gen(rng, n):
    n = min(n, 5); return [n, [[rng.randrange(n), rng.randrange(n), rng.randint(0, 9)] for _ in range(rng.randint(0, 3 * n))], rng.randrange(n)]
== approach
Dijkstra settles people in the order they hear the news. The last one settled sets the time.
== pitfalls
BFS would count links, not minutes. Skip entries for people who are already settled.
== follow
Some delays are negative?
It makes no sense for time, but it does for costs. Use Bellman-Ford, which also finds endless savings loops.
