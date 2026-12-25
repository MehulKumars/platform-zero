---
title: Water for every farm
pattern: Spanning trees
level: 2
core: yes
lesson: dsa/spanning-trees
sig: cheapest_pipes(n:int, pipes:int[][])->int
time: O(E log E)
space: O(V + E)
decoys: O(V · E), O(V + E), O(E²)
limits: up to 10,000 farms, numbered from 0; up to 30,000 possible pipes; costs from 0 to 100,000
---
A village wants all `n` farms on one water network. Each entry `[a, b, cost]` is a pipe that could be laid between farms `a` and `b`, carrying water both ways. Water passes through a farm to its other pipes. Choose pipes so that every farm is connected to every other, directly or through farms in between. Return the smallest total cost, or -1 if it can't be done. With 0 or 1 farms, nothing is needed.
== cases
4, [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 4]] => 7
3, [[0, 1, 5]] => -1
1, [] => 0
0, []
2, [[0, 1, 9], [1, 0, 2]]
4, [[0, 1, 3], [1, 2, 3], [2, 3, 3], [3, 0, 3]]
4, [[0, 1, 1], [2, 3, 1]]
3, [[0, 0, 1], [0, 1, 4], [1, 2, 4], [0, 2, 10]]
== notes
Lay the pipes costing 1, 2 and 4. The pipe costing 3 would join farms that are already connected.
Farm 2 has no pipe at all.
One farm is already a whole network.
== hint
Would a network that contains a loop of pipes ever be the cheapest one?
== hint
The cheapest pipe that joins two separate groups of farms is always safe to lay.
== hint
Go through the pipes from cheapest to dearest, keeping track of which farms are already in the same group, and count how many groups are left.
== solution
def cheapest_pipes(n, pipes):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total, groups = 0, n
    for a, b, cost in sorted(pipes, key=lambda p: p[2]):
        first, second = find(a), find(b)
        if first != second:
            parent[first] = second
            total += cost
            groups -= 1
    return total if groups <= 1 else -1
== brute
def cheapest_pipes(n, pipes):
    best = -1
    for mask in range(1 << len(pipes)):
        group = list(range(n)); cost = 0
        for i, (a, b, c) in enumerate(pipes):
            if mask >> i & 1:
                cost += c; old, new = group[a], group[b]; group = [new if g == old else g for g in group]
        if len(set(group)) <= 1 and (best < 0 or cost < best): best = cost
    return best
== gen
def gen(rng, n):
    n = min(n, 6) if rng.random() < 0.95 else 0
    return [n, [[rng.randrange(n), rng.randrange(n), rng.randint(0, 6)] for _ in range(rng.randint(0, 10))] if n else []]
def big(rng):
    order = list(range(10000)); rng.shuffle(order)
    pipes = [[order[i], order[i + 1], rng.randint(1, 100000)] for i in range(9999)]
    pipes += [[rng.randrange(10000), rng.randrange(10000), rng.randint(1, 100000)] for _ in range(20000)]
    rng.shuffle(pipes)
    return [10000, pipes]
== slow
def cheapest_pipes(n, pipes):
    joined, total = {0}, 0
    while len(joined) < n:
        best = None
        for a, b, c in pipes:
            if (a in joined) != (b in joined) and (best is None or c < best[0]):
                best = (c, a, b)
        if best is None:
            return -1
        total += best[0]
        joined.add(best[1])
        joined.add(best[2])
    return total
== wrong
def cheapest_pipes(n, pipes):
    joined, total = set(), 0
    for a, b, c in sorted(pipes, key=lambda p: p[2]):
        if a not in joined or b not in joined:
            total += c
            joined |= {a, b}
    return total if len(joined) == n or n <= 1 else -1
== approach
One natural method grows the network from farm 0: look through every pipe for the cheapest one leading to a new farm, add it, and look through every pipe again. With V farms and E pipes that's V passes over E pipes, mostly rereading pipes already judged.

Sorting once fixes that. Take pipes from cheapest to dearest, and lay a pipe if its two ends aren't connected yet.

Why is that right? Say the cheapest pipe joining two separate groups is left out of some finished network. That network still connects its ends by another path, which must leave the group through a pipe at least as expensive. Swap that pipe for ours: everything stays connected and the total doesn't go up. So laying ours never hurts.

1. Sort the pipes by cost.
2. Keep the groups in a union-find, a structure that merges groups and tells you which group a farm is in.
3. For each pipe, if its ends are in different groups, merge them and add the cost.
4. If more than one group is left at the end, return -1.

This is Kruskal's algorithm. Sorting costs O(E log E), which dominates the nearly constant group lookups. The parents and the sorted pipes take O(V + E) space.
== pitfalls
- Checking "is either farm new?" instead of "are they in different groups?". With pipes 0 to 1 and 2 to 3 costing 1, and 1 to 2 costing 5, the middle pipe joins two old farms and is needed.
- Forgetting the -1 case. `3, [[0, 1, 5]]` would otherwise return 5.
- Returning -1 for one farm or none. There's nothing to connect, so the cost is 0.
- Following `parent[x]` only once instead of up to the root, which lets loops into the network.
== follow
A few pipes are already laid and cost nothing. What changes?
Merge the groups at both ends of each existing pipe before looking at the others, and count the groups down as you do. Then run the same loop on the remaining pipes. Giving the old pipes cost 0 and sorting everything together gives the same result.
== draw
pipes = [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 5), (2, 3, 8), (3, 4, 3), (2, 4, 9)]; n = 5
at = {0: (0, 1), 1: (1.4, 0), 2: (1.4, 2), 3: (2.8, 0), 4: (3.6, 1.6)}
group = list(range(n)); laid = []; total = 0
def pic(cur=None): return graph(pipes, at=at, path=[cur] if cur else [], seen=laid, sub={i: f"group {g}" for i, g in enumerate(group)})
order = sorted(pipes, key=lambda p: p[2])
show(12, pic(), array([p[2] for p in order], name="costs, sorted"), note="Every farm starts in its own group. Pipes will be judged from cheapest to dearest.")
for i, (a, b, c) in enumerate(order):
    costs = array([p[2] for p in order], name="costs, sorted", hi=i)
    if group[a] != group[b]:
        ask = None
        if c == 3: ask = ("The next pipe costs 4 and joins farms 0 and 1. Lay it?", ["no, they're connected", "yes, it's the next cheapest"])
        old, new = group[a], group[b]; group = [new if g == old else g for g in group]; laid.append((a, b)); total += c
        show(15, pic((a, b)), costs, vars(total=total, groups=len(set(group))), note=f"Farms {a} and {b} are in different groups, so lay the pipe costing {c} and merge the groups.", ask=ask)
    else:
        show(14, pic((a, b)), costs, vars(total=total, groups=len(set(group))), note=f"Farms {a} and {b} are already connected. The pipe costing {c} would only make a loop.")
show(18, pic(), vars(answer=total), note=f"One group is left, so every farm has water. The total is {total}.")
