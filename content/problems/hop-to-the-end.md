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
limits: up to 10,000 stones
---
You're on the first stone. From stone i you can hop forward by up to `reach[i]` stones. Return the fewest hops to the last stone, or -1 if you can't get there.
== cases
[2, 3, 1, 1, 4] => 2
[1, 0, 1] => -1
[0] => 0
== hint
With one hop you can get as far as X. With two hops, as far as…?
== hint
Go along, and note the farthest point reachable. When you pass the edge of the current hop, take another.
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
    d = {0: 0}; q = [0]
    for i in q:
        for j in range(i + 1, min(len(reach), i + reach[i] + 1)):
            if j not in d: d[j] = d[i] + 1; q.append(j)
    return d.get(len(reach) - 1, -1)
== gen
def gen(rng, n): return [[rng.choice([0, 1, 1, 2, 3]) for _ in range(n)]]
== approach
It's BFS without a queue: all the stones reachable with k hops form one range, and the next range starts right after it.
== pitfalls
You don't need to decide *where* to land. That's what makes it greedy, and why it's safe: a larger range includes every smaller one.
== follow
You may also hop backwards.
Then the ranges no longer work. Use a real BFS.
