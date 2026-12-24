---
title: The unnecessary cable
pattern: Union-find
level: 2
core: yes
lesson: dsa/ordering-routes
sig: extra(cables:int[][])->int[]
time: O(n · α(n))
space: O(n)
decoys: O(n²), O(n log n), O(2ⁿ)
limits: up to 1,000 cables; computers numbered from 1
---
Cables were laid one after another between computers. One of them was unnecessary: its two computers were already connected through others. Return it. There's exactly one. (α grows so slowly that it's never above 5 in practice.)
== cases
[[1, 2], [1, 3], [2, 3]] => [2, 3]
[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]] => [1, 4]
== hint
For each new cable: were its two ends connected before?
== hint
That's exactly what union-find answers.
== solution
def extra(cables):
    parent = list(range(len(cables) + 2))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in cables:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb
    return []
== brute
def extra(cables):
    for i, (a, b) in enumerate(cables):
        seen, ch = {a}, True
        while ch:
            ch = False
            for x, y in cables[:i]:
                if (x in seen) != (y in seen): seen |= {x, y}; ch = True
        if b in seen: return [a, b]
    return []
== gen
def gen(rng, n):
    n += 2; e = [[rng.randint(1, i - 1), i] for i in range(2, n + 1)]
    while True:
        a, b = sorted(rng.sample(range(1, n + 1), 2))
        if [a, b] not in e: break
    e.append([a, b]); rng.shuffle(e); return [e]
== approach
Merge the groups cable by cable. The first whose ends already share a leader is the unnecessary one.
== pitfalls
Compare the **leaders**, not the direct parents.
== follow
Each cable has a price. Connect everyone as cheaply as possible.
Sort by price, and take each cable that joins two separate groups. That's Kruskal's algorithm.
