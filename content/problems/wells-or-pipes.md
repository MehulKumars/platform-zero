---
title: A well or a pipe
pattern: Spanning trees
level: 3
core: no
lesson: dsa/spanning-trees
sig: cheapest_water(wells:int[], pipes:int[][])->int
time: O(E log E)
space: O(V + E)
decoys: O(V · E), O(V + E), O(2^V)
limits: up to 10,000 huts, numbered from 0; up to 30,000 pipes; costs from 0 to 100,000; E counts wells and pipes together
---
Every hut in a camp needs water. Hut `i` can dig its own well for `wells[i]`. A pipe `[a, b, cost]` can be laid between huts `a` and `b`, and carries water in either direction, on through further pipes too. A hut is served if it has a well or a chain of laid pipes leads to a hut with one. Return the smallest total cost that serves every hut. With no huts, return 0.
== cases
[5, 4, 3], [[0, 1, 1], [1, 2, 9]] => 8
[1, 1, 1], [[0, 1, 5], [1, 2, 5]] => 3
[10, 2, 10, 2], [[0, 1, 1], [2, 3, 1], [1, 2, 8]] => 6
[], []
[8], []
[6, 6], [[0, 1, 0]]
[7, 9, 9], [[0, 1, 2], [1, 2, 2], [0, 2, 1]]
[9, 9], [[0, 1, 12], [1, 0, 3]]
== notes
Dig at hut 1 for 4 and at hut 2 for 3, and pipe hut 0 from hut 1 for 1. That's one well short of three.
Wells are cheaper than any pipe, so every hut digs.
Two wells of 2, each feeding a neighbour through a pipe of 1. Joining the two pairs would be wasted money.
== hint
Where does the water come from at the very start? Could a well be seen as a kind of pipe?
== hint
Add one imaginary spring. A well at hut i is a pipe from the spring to hut i with cost wells[i].
== hint
Now every hut must be connected to the spring. Sort all the pipes, real and imaginary, and join groups from the cheapest up.
== solution
def cheapest_water(wells, pipes):
    spring = len(wells)
    edges = [(cost, a, b) for a, b, cost in pipes]
    edges += [(cost, spring, hut) for hut, cost in enumerate(wells)]
    parent = list(range(spring + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    for cost, a, b in sorted(edges):
        first, second = find(a), find(b)
        if first != second:
            parent[first] = second
            total += cost
    return total
== brute
def cheapest_water(wells, pipes):
    n = len(wells); best = None
    for mask in range(1 << len(pipes)):
        group = list(range(n)); cost = 0
        for i, (a, b, c) in enumerate(pipes):
            if mask >> i & 1:
                cost += c; old, new = group[a], group[b]; group = [new if g == old else g for g in group]
        cost += sum(min(wells[h] for h in range(n) if group[h] == g) for g in set(group))
        if best is None or cost < best: best = cost
    return best
== gen
def gen(rng, n):
    n = min(n, 6) if rng.random() < 0.95 else 0
    return [[rng.randint(0, 9) for _ in range(n)], [[rng.randrange(n), rng.randrange(n), rng.randint(0, 9)] for _ in range(rng.randint(0, 9))] if n else []]
def big(rng):
    pipes = [[i, i + 1, rng.randint(1, 1000)] for i in range(9999)]
    pipes += [[rng.randrange(10000), rng.randrange(10000), rng.randint(1, 100000)] for _ in range(20000)]
    rng.shuffle(pipes)
    return [[rng.randint(500, 100000) for _ in range(10000)], pipes]
== slow
def cheapest_water(wells, pipes):
    served, total = set(), 0
    while len(served) < len(wells):
        best = min((c, h) for h, c in enumerate(wells) if h not in served)
        for a, b, c in pipes:
            if (a in served) != (b in served) and c < best[0]:
                best = (c, b if a in served else a)
        total += best[0]
        served.add(best[1])
    return total
== wrong
def cheapest_water(wells, pipes):
    parent = list(range(len(wells)))
    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x
    total = 0
    for a, b, c in sorted(pipes, key=lambda p: p[2]):
        x, y = find(a), find(b)
        if x != y:
            parent[x] = y
            total += c
    return total + min((wells[i] for i in range(len(wells)) if find(i) == i), default=0) if len({find(i) for i in range(len(wells))}) <= 1 else total + sum(min(wells[i] for i in range(len(wells)) if find(i) == g) for g in {find(i) for i in range(len(wells))})
== approach
A first idea chooses which huts dig, then finds the cheapest pipes from those wells to everyone else. With V huts there are 2^V choices, and each recomputes much the same piping.

The trouble is that wells look like a different kind of decision. They aren't. Imagine a single spring under the camp. Digging a well at hut i is laying a pipe from the spring to hut i, at cost `wells[i]`. A hut is served exactly when a chain of chosen pipes reaches the spring.

So the question is: connect the spring and all huts as cheaply as possible. That's a minimum spanning tree, and it decides by itself how many wells to dig and where.

1. Add a node for the spring and one edge per well.
2. Sort these together with the real pipes.
3. Take each edge that joins two separate groups, and add its cost.

The result always connects, because every hut has its own edge to the spring. Taking the cheapest edge between two groups is safe by the usual swap argument: it can replace a dearer edge in any finished network.

With E counting pipes and wells, sorting costs O(E log E), and the groups and edges take O(V + E) space.
== pitfalls
- Laying the cheapest pipes to connect everyone and then digging one well. With `[1, 1, 1]` and pipes of 5 that costs 11 instead of 3.
- Choosing per hut the cheaper of its well and its cheapest pipe. With `[5, 5]` and one pipe of 1, both pick the pipe and nobody digs.
- Forgetting the extra slot in `parent` for the spring.
- Returning -1 for huts with no pipes. They can always dig.
== follow
The water board says at most one well may be dug. What changes?
Then all huts must be joined by pipes alone: build the spanning tree of the real pipes, and if it can't reach everyone the task is impossible. Add the cheapest entry of `wells` for the single well. The spring trick no longer applies, because it lets the tree use the spring as often as it likes.
== draw
wells = [6, 3, 7, 2]; pipes = [(0, 1, 2), (1, 2, 4), (2, 3, 8), (0, 3, 9)]; S = "spring"
at = {S: (1.5, 1), 0: (0, 0), 1: (3, 0), 2: (3, 2), 3: (0, 2)}
edges = [(a, b, c) for a, b, c in pipes] + [(S, i, c) for i, c in enumerate(wells)]
group = {x: x for x in [S, 0, 1, 2, 3]}; laid = []; total = 0
def pic(cur=None): return graph(edges, at=at, path=[cur] if cur else [], seen=laid, hi=[S])
show(4, pic(), note="Each well is drawn as a pipe from an imaginary spring, costing what the well costs. Now every hut has to reach the spring.")
for a, b, c in sorted(edges, key=lambda e: e[2]):
    if len(set(group.values())) == 1: break
    what = f"the well at hut {b} (cost {c})" if a == S else f"the pipe {a} to {b} (cost {c})"
    if group[a] != group[b]:
        ask = ("The well at hut 0 costs 6. Will it be dug?", ["no, hut 0 gets water another way", "yes, every hut needs its own edge to the spring"]) if c == 4 else None
        old, new = group[a], group[b]; group = {k: (new if g == old else g) for k, g in group.items()}; laid.append((a, b)); total += c
        show(19, pic((a, b)), vars(total=total, groups=len(set(group.values()))), note=f"Take {what}: its ends are in separate groups.", ask=ask)
    else:
        show(17, pic((a, b)), vars(total=total, groups=len(set(group.values()))), note=f"Skip {what}: both ends are already connected.")
show(20, pic(), vars(answer=total), note=f"Everything is connected to the spring for {total}: wells where the spring's edges were taken, pipes elsewhere.")
