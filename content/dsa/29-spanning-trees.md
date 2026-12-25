---
title: Minimum spanning trees
goal: Connect everything for the least total cost, and prove the greedy choice.
min: 32
needs: dsa/union-find, dsa/heaps, dsa/shortest-paths
---
@quiz Four huts need power. A cable can join any two, at these prices: AB 1, BC 2, AC 3, CD 4, BD 6. Power can pass through a hut. What's the least you can spend?
+ 7 | AB, BC and CD: 1 + 2 + 4. Every hut is connected, and AC would only join two huts that are connected already.
- 6 | AB, BC and AC make a triangle: 1 + 2 + 3. Hut D still has no power.
- 8 | AB, AC and CD work, but BC at 2 does the same job as AC at 3.
@end

You picked cables that connect every hut with no loop. Such a set of edges is a **spanning tree**. With V nodes it has exactly V − 1 edges, because each new edge joins one more node to the connected part. The **minimum spanning tree** (MST) is the spanning tree with the smallest total weight, in an undirected graph.

## The slow way, and what it misses

Try every set of V − 1 edges, keep those that connect everything, and take the cheapest. With 30 edges and 15 nodes, that's already 145 million sets.

The waste is in trying sets that leave out an edge which clearly belongs. In the huts, AB is the cheapest cable of all. Could a best answer do without it? To decide that in general, split the nodes into any two sides. The edges with one end on each side are said to **cross** the split.

@rule The cut property
For **any** split of the nodes into two sides, a lightest edge crossing it belongs to some minimum spanning tree. The same holds after you've already chosen some edges of a minimum tree, as long as none of them crosses the split.
@end

@why The proof: swap one edge
Let e be a lightest crossing edge, and let T be a minimum tree that contains your chosen edges and not e. Add e to T. T already had a path between e's two ends, so you now have a cycle.

That cycle goes from one side to the other through e, so it must come back through another crossing edge f. Remove f. Everything is still connected, round the other way. e is no heavier than f, so the new tree costs no more than T. It's also minimal, it contains e, and it kept your chosen edges, since f crosses and they don't.
@end

So you never have to undo a choice. Taking what looks best now and never going back is called a **greedy** method. Many greedy ideas are wrong, and this one is right because of the swap.

@quiz In some network, one road is the only road out of a village, and it's the most expensive road on the whole map. Is it in the minimum spanning tree?
+ Yes, always | Put the village on one side and everything else on the other. It's the only crossing edge, so it's also the lightest one.
- No, the most expensive edge is never used | Without it the village isn't connected, so there's no spanning tree at all.
- Only if it's part of no other tree | It's part of **every** spanning tree. There's no other way in.
@end

## Kruskal: cheapest edge first

Sort the edges by weight. Take each in turn, and keep it unless its ends are already connected by edges you've kept. Union-find answers that: `union` returns `False` exactly when the edge would close a cycle.

Why is each kept edge safe? Make one side the group containing u, and the other side everything else. No kept edge crosses it. No cheaper edge crosses it either: each was kept or rejected earlier, and either way its ends are now in the same group. So u–v is a lightest crossing edge.

@viz Kruskal on six nodes
Kept edges stay marked. The list shows every edge in order of weight.
== draw
at = {"A": (0, 0), "B": (1, 1), "C": (0, 2), "D": (2, 1), "E": (3, 2), "F": (3, 0)}
edges = [("A", "B", 4), ("A", "C", 2), ("B", "C", 1), ("B", "D", 5), ("C", "D", 8), ("C", "E", 10), ("D", "E", 2), ("D", "F", 6), ("E", "F", 3)]
order = sorted(edges, key=lambda e: e[2])
p = {k: k for k in at}
def find(x):
    while p[x] != x:
        x = p[x]
    return x
kept, total = [], 0
def pic(edge=None):
    return graph(edges, at=at, seen=[(u, v) for u, v, _ in kept], path=[edge[:2]] if edge else None)
def listing(i, bad):
    return array([f"{u}{v} {w}" for u, v, w in order], hi=i, bad=bad, index=False)
rejected = []
for i, (u, v, w) in enumerate(order):
    a, b = find(u), find(v)
    if a != b:
        p[a] = b
        kept.append((u, v, w))
        total += w
        show(None, pic(), listing(i, rejected), vars(total=total), note=f"{u}{v} costs {w}. Its ends are in different groups, so keep it.", ask=("AB, at 4, is next. A and B are joined through C. Keep it?", ["no, it would close a cycle", "yes, it's the cheapest one left"]) if (u, v) == ("E", "F") else None)
    else:
        rejected.append(i)
        show(None, pic((u, v, w)), listing(i, rejected), vars(total=total), note=f"{u}{v} costs {w}, but {u} and {v} are already connected. Reject it.")
    if len(kept) == len(at) - 1:
        show(None, pic(), listing(None, rejected), vars(total=total), note=f"5 edges join 6 nodes, so stop. Total {total}. The dearer edges are never looked at.")
        break
@end

@code py Kruskal
`links` holds `[a, b, cost]` between nodes 0 to n − 1, usable both ways. Return the least total cost that connects all of them, or -1 if that's impossible.
== starter
def connect(n, links):
    return 0
== solution
def connect(n, links):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = used = 0
    for a, b, cost in sorted(links, key=lambda e: e[2]):
        x, y = find(a), find(b)
        if x != y:
            parent[x] = y
            total += cost
            used += 1
    return total if used == n - 1 else -1
== tests
check("the huts", connect(4, [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 4], [1, 3, 6]]), 7)
check("listed dearest first", connect(3, [[0, 1, 9], [1, 2, 1], [0, 2, 2]]), 3)
check("two islands", connect(4, [[0, 1, 1], [2, 3, 1]]), -1)
check("one node", connect(1, []), 0)
check("equal prices", connect(3, [[0, 1, 5], [1, 2, 5], [2, 0, 5]]), 10)
== wrong
def connect(n, links):
    seen = set()
    total = 0
    for a, b, cost in sorted(links, key=lambda e: e[2]):
        if a not in seen or b not in seen:
            seen.update((a, b)); total += cost
    return total if len(seen) == n or n == 1 else -1
== hint
Sort by cost. What tells you that an edge would close a cycle?
== hint
Union the leaders and add the cost only when they differ. Count the edges you kept: a spanning tree has n − 1.
== why
Sorting is the main cost, O(E log E). Asking only whether both ends have been "seen" rejects an edge that joins two separate pieces.
@end

With equal weights there can be several minimum trees. They all have the same total.

## Prim: grow one tree

Kruskal grows many pieces and merges them. Prim grows a single tree from any node: of all edges leaving the tree, add the cheapest. The split is now "in the tree" against "not yet", so the cut property applies at once. A heap holds the candidate edges, and you skip any whose far end has joined in the meantime. Each edge goes into the heap at most twice, so the time is O(E log E). You can stop after V − 1 edges.

@viz Prim from A on the same graph
At each step the highlighted edge is the one just taken from the heap.
== draw
import heapq
at = {"A": (0, 0), "B": (1, 1), "C": (0, 2), "D": (2, 1), "E": (3, 2), "F": (3, 0)}
edges = [("A", "B", 4), ("A", "C", 2), ("B", "C", 1), ("B", "D", 5), ("C", "D", 8), ("C", "E", 10), ("D", "E", 2), ("D", "F", 6), ("E", "F", 3)]
near = {k: [] for k in at}
for u, v, w in edges:
    near[u].append((w, u, v))
    near[v].append((w, v, u))
tree, kept, total = [], [], 0
heap = []
def pic(edge=None, bad=None):
    return graph(edges, at=at, ok=tree, seen=kept, path=[edge] if edge else None, bad=bad)
def entries():
    return queue([f"{u}{v} {w}" for w, u, v in sorted(heap)], "heap")
def join(x):
    tree.append(x)
    for e in near[x]:
        if e[2] not in tree:
            heapq.heappush(heap, e)
join("A")
show(None, pic(), entries(), note="The tree is just A. Its edges go into the heap.")
while len(tree) < len(at):
    w, u, v = heapq.heappop(heap)
    if v in tree:
        show(None, pic((u, v)), entries(), note=f"{u}{v} {w}: {v} is in the tree by now. Throw the entry away.")
        continue
    kept.append((u, v))
    total += w
    join(v)
    show(None, pic((u, v)), entries(), vars(total=total), note=f"{u}{v} {w} is the cheapest way out. {v} joins, and its edges to outside nodes are pushed.", ask=("The tree is A and C. Which edge is added next?", ["CB, at 1", "AB, at 4"]) if v == "C" else None)
show(None, pic(), vars(total=total), note=f"All 6 nodes are in. The total is {total}, the same as Kruskal's.")
@end

@spot py This Prim sometimes reports a total that's too big. Which line is to blame?
== code
def prim(near):
    seen, total, heap = set(), 0, [(0, 0)]
    while heap and len(seen) < len(near):  ~~ stopping once everyone's in is right
        cost, u = heapq.heappop(heap)
        seen.add(u)  #!!
        total += cost
        for v, w in near[u]:
            if v not in seen:  ~~ this avoids pushing edges that already point into the tree
                heapq.heappush(heap, (w, v))
    return total
== why
A node can be in the heap twice, pushed from two different tree nodes. The second copy must be skipped with `if u in seen: continue` **before** this line. Without that, the second copy adds another edge's cost for a node that's already connected.
@end

## Dense graphs: points on a map

If every pair of V points can be joined, there are about V²/2 edges. Listing and sorting them is wasteful. Prim can instead keep one number per outside node: the cheapest edge from the tree to it. Each round, scan for the smallest, add that node, and update the numbers. That's O(V²) with no heap and no edge list.

@code py Wire the sensors
`points` holds `[x, y]` positions. A cable between two points costs `|x1 - x2| + |y1 - y2|`. Return the least total cable needed to connect all points.
== starter
def wire(points):
    return 0
== solution
def wire(points):
    n = len(points)
    if n == 0:
        return 0
    cost = [float("inf")] * n
    cost[0] = 0
    out = set(range(n))
    total = 0
    while out:
        u = min(out, key=cost.__getitem__)
        out.remove(u)
        total += cost[u]
        x, y = points[u]
        for v in out:
            d = abs(x - points[v][0]) + abs(y - points[v][1])
            if d < cost[v]:
                cost[v] = d
    return total
== tests
check("a square", wire([[0, 0], [0, 2], [2, 0], [2, 2]]), 6)
check("order of the list doesn't matter", wire([[0, 0], [10, 0], [1, 0]]), 10)
check("a star", wire([[5, 5], [5, 8], [8, 5], [2, 5], [5, 2]]), 12)
check("one point", wire([[3, 3]]), 0)
check("none", wire([]), 0)
== wrong
def wire(points):
    return sum(abs(a[0] - b[0]) + abs(a[1] - b[1]) for a, b in zip(points, points[1:]))
== hint
Start with point 0 in the tree. For every other point, what's its cheapest cable to the tree so far?
== hint
After adding u, compare each outside point's number with its distance to u, and keep the smaller.
== why
`cost[v]` is the smallest crossing edge ending at v, so the smallest of those is the lightest crossing edge overall.
@end

@code py Some roads already exist
There are n towns. `built` holds pairs already joined, at no cost. `offers` holds `[a, b, price]`. Return the least you must spend to connect everything, or -1.
== starter
def spend(n, built, offers):
    return 0
== solution
def spend(n, built, offers):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    groups, total = n, 0
    def union(a, b):
        nonlocal groups
        x, y = find(a), find(b)
        if x == y:
            return False
        parent[x] = y
        groups -= 1
        return True
    for a, b in built:
        union(a, b)
    for a, b, price in sorted(offers, key=lambda e: e[2]):
        if union(a, b):
            total += price
    return total if groups <= 1 else -1
== tests
check("one gap", spend(3, [[0, 1]], [[1, 2, 7], [0, 2, 4]]), 4)
check("all done already", spend(3, [[0, 1], [1, 2]], [[0, 2, 1]]), 0)
check("built roads make a loop", spend(4, [[0, 1], [1, 2], [2, 0]], [[2, 3, 5]]), 5)
check("can't be done", spend(3, [], [[0, 1, 1]]), -1)
check("nothing built", spend(3, [], [[0, 1, 2], [1, 2, 3], [0, 2, 4]]), 5)
== wrong
def spend(n, built, offers):
    parent = list(range(n))
    def find(x):
        while parent[x] != x: x = parent[x]
        return x
    for a, b in built: parent[find(a)] = find(b)
    total, used = 0, len(built)
    for a, b, price in sorted(offers, key=lambda e: e[2]):
        if find(a) != find(b):
            parent[find(a)] = find(b); total += price; used += 1
    return total if used == n - 1 else -1
== hint
An existing road is an edge you've already paid for. What should union-find look like before you read the first offer?
== hint
Union the built pairs first. Count groups, not edges, since the built roads may contain loops.
== why
The second half of the cut property is at work: the chosen edges are fixed, and the cheapest edge between two groups is still safe.
@end

## A spanning tree doesn't give shortest routes

@quiz Huts A, B and C are joined by AB at 3, BC at 3 and AC at 4. How far is it from A to C along the minimum spanning tree?
+ 6 | The tree takes the two cheapest edges, AB and BC. The direct edge of 4 is left out, so the trip along the tree is 3 + 3.
- 4 | That's the direct edge, which isn't in the tree. Putting it in place of a 3 would raise the total from 6 to 7.
- 3 | That's one hop. A and C aren't joined directly in the tree.
@end

The tree makes the **sum of all its edges** smallest. For the shortest trip between two points, use Dijkstra.

The tree does have a second property: the route between two nodes along it has the **smallest possible largest edge**. Take the largest edge f on that route and remove it. The tree falls into two sides with your two nodes apart, and f is a lightest edge crossing them (a lighter one could replace f and give a cheaper tree). Every other route must cross too, on an edge at least as heavy.

@code py Wells or pipes
There are n villages. Digging a well in village i costs `wells[i]`. A pipe `[a, b, price]` carries water either way. Every village needs a well, or a chain of pipes to one. Return the least total cost.
== starter
def water(wells, pipes):
    return 0
== solution
def water(wells, pipes):
    n = len(wells)
    edges = list(pipes) + [[i, n, c] for i, c in enumerate(wells)]
    parent = list(range(n + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = 0
    for a, b, price in sorted(edges, key=lambda e: e[2]):
        x, y = find(a), find(b)
        if x != y:
            parent[x] = y
            total += price
    return total
== tests
check("one well, two pipes", water([1, 5, 5], [[0, 1, 2], [1, 2, 2]]), 5)
check("wells are cheaper", water([1, 1, 1], [[0, 1, 9], [1, 2, 9]]), 3)
check("two wells beat a long pipe", water([2, 2, 9], [[0, 1, 8], [1, 2, 3]]), 7)
check("no pipes", water([4, 6], []), 10)
check("cheapest well isn't enough", water([3, 3, 3, 3], [[0, 1, 1], [2, 3, 1], [1, 2, 10]]), 8)
== wrong
def water(wells, pipes):
    parent = list(range(len(wells)))
    def find(x):
        while parent[x] != x: x = parent[x]
        return x
    total = min(wells)
    for a, b, price in sorted(pipes, key=lambda e: e[2]):
        if find(a) != find(b):
            parent[find(a)] = find(b); total += price
    return total
== hint
"Dig a well here" costs money and brings water, like a pipe. A pipe from where?
== hint
Add one extra node, the water underground, with an edge to village i costing `wells[i]`. Then find a minimum spanning tree of all n + 1 nodes.
== why
A choice between two kinds of spending became one kind of edge. The tree may use several of the new edges, which is why the answer can dig several wells.
@end

@ask
? Kruskal or Prim?
Kruskal when you have an edge list, and it handles extra conditions such as existing links well. Prim when the graph is dense or edges are cheap to generate, as with points.
? Do negative weights matter?
No. The swap argument only compares two edges, and both methods work as they are.
? What if the graph isn't connected?
There's no spanning tree. Kruskal ends with fewer than V − 1 edges, and heap Prim runs out of entries with nodes left over.
@end

@card What does the cut property say? :: For any split of the nodes, a lightest edge crossing it is in some minimum spanning tree.
@card When does Kruskal keep an edge? :: Going from cheapest up, when its ends are in different union-find groups.
@card How is Prim's choice different from Dijkstra's? :: Prim compares single edge weights out of the tree. Dijkstra compares total distance from the start.
@card Does an MST give shortest paths? :: No. It minimises the total of its edges, and the largest edge on each route.
