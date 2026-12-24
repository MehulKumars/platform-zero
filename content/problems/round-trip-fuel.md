---
title: Once round the island
pattern: Greedy
level: 2
core: no
lesson: dsa/greedy-intervals
sig: start_at(fuel:int[], cost:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: up to 10,000 stations
---
Stations stand round an island. Station i gives `fuel[i]`, and driving to the next one uses `cost[i]`. Starting with an empty tank, at which station can you begin and get all the way round? Return the smallest such position, or -1.
== cases
[1, 2, 3, 4, 5], [3, 4, 5, 1, 2] => 3
[2, 3], [3, 3] => -1
[5], [5] => 0
== hint
If there's less fuel than cost in total, it's impossible. Otherwise it always works from somewhere.
== hint
If you start at a and run dry before b, no station in between works either.
== solution
def start_at(fuel, cost):
    if sum(fuel) < sum(cost):
        return -1
    start = tank = 0
    for i in range(len(fuel)):
        tank += fuel[i] - cost[i]
        if tank < 0:
            start = i + 1
            tank = 0
    return start
== brute
def start_at(fuel, cost):
    n = len(fuel)
    for s in range(n):
        t = 0
        for k in range(n):
            t += fuel[(s + k) % n] - cost[(s + k) % n]
            if t < 0: break
        else: return s
    return -1
== gen
def gen(rng, n): return [[rng.randint(0, 5) for _ in range(n)], [rng.randint(0, 5) for _ in range(n)]]
== approach
Anyone starting between a and b would reach the breakdown with **less** fuel than you, because you arrived there with something left over. So jump straight past it.
== pitfalls
Without the total check at the start, you'd return a wrong station when it's impossible.
== follow
Why does "enough in total" guarantee a start?
Begin just after the point where the running total is lowest. From there it never drops below zero.
