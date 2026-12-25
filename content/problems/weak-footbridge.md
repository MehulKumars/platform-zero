---
title: The footbridges that matter
pattern: Graphs
level: 3
core: no
lesson: dsa/graphs
sig: weak(n:int, bridges:int[][])->int[][]
time: O(V + E)
space: O(V + E)
cmp: deepset
decoys: O(E · (V + E)), O(V²), O(E log V)
limits: up to 10,000 buildings (V) and 20,000 footbridges (E); buildings are numbered 0 to n - 1
---
A campus has `n` buildings joined by footbridges, each given as `[a, b]`. A footbridge is **critical** if closing it alone would leave two buildings unable to reach each other over the bridges, although they could before.

Return every critical footbridge, in any order, with either end first. Return an empty list if there's none. The campus may already be in separate parts. Two buildings can have more than one footbridge between them, but no bridge joins a building to itself.
== cases
5, [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4]] => [[1, 3], [3, 4]]
2, [[0, 1], [0, 1]] => []
4, [[0, 1], [2, 3]] => [[0, 1], [2, 3]]
1, [] => []
0, [] => []
6, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3]] => [[2, 3]]
4, [[0, 1], [1, 2], [2, 3], [3, 0]] => []
== notes
The triangle 0, 1, 2 has a way round each side. The bridges to 3 and 4 don't.
With two footbridges side by side, closing one leaves the other.
Each bridge is the only link between its two buildings.
== hint
If you close a footbridge and can still walk from one of its ends to the other, what must the campus contain?
== hint
A bridge is critical exactly when it lies on no circle. In a depth-first walk, ask whether anything below the bridge has a second way back up.
== hint
Number buildings in the order you first reach them. For each, keep the lowest number reachable from it or its descendants without reusing the bridge you arrived by.
== solution
def weak(n, bridges):
    links = [[] for _ in range(n)]
    for i, (a, b) in enumerate(bridges):
        links[a].append((b, i))
        links[b].append((a, i))
    seen = [None] * n
    low = [0] * n
    clock = 0
    result = []
    for root in range(n):
        if seen[root] is not None:
            continue
        seen[root] = low[root] = clock
        clock += 1
        walk = [(root, -1, iter(links[root]))]
        while walk:
            here, came_by, rest = walk[-1]
            for there, i in rest:
                if i == came_by:
                    continue
                if seen[there] is None:
                    seen[there] = low[there] = clock
                    clock += 1
                    walk.append((there, i, iter(links[there])))
                    break
                low[here] = min(low[here], seen[there])
            else:
                walk.pop()
                if walk:
                    above = walk[-1][0]
                    low[above] = min(low[above], low[here])
                    if low[here] > seen[above]:
                        result.append([above, here])
    return result
== brute
def weak(n, bridges):
    out = []
    for i, (a, b) in enumerate(bridges):
        reached, changed = {a}, True
        while changed:
            changed = False
            for j, (x, y) in enumerate(bridges):
                if j != i and (x in reached) != (y in reached):
                    reached |= {x, y}
                    changed = True
        if b not in reached:
            out.append([a, b])
    return out
== gen
def gen(rng, n):
    size = rng.randint(1, 7)
    pairs = [[a, b] for a in range(size) for b in range(size) if a != b]
    return [size, [rng.choice(pairs) for _ in range(rng.randint(0, size + 2))] if pairs else []]

def big(rng):
    n = 10000
    bridges = [[i, i + 1] for i in range(n - 1)]
    bridges += [[0, 50], [100, 180]]
    return [n, bridges]
== slow
def weak(n, bridges):
    links = [[] for _ in range(n)]
    for i, (a, b) in enumerate(bridges):
        links[a].append((b, i))
        links[b].append((a, i))
    out = []
    for i, (a, b) in enumerate(bridges):
        seen, todo = {a}, [a]
        while todo:
            x = todo.pop()
            for y, j in links[x]:
                if j != i and y not in seen:
                    seen.add(y)
                    todo.append(y)
        if b not in seen:
            out.append([a, b])
    return out
== wrong
def weak(n, bridges):
    links = [[] for _ in range(n)]
    for a, b in bridges:
        links[a].append(b)
        links[b].append(a)
    seen, low, out = {}, {}, []
    def visit(x, parent):
        seen[x] = low[x] = len(seen)
        for y in links[x]:
            if y == parent:
                continue
            if y not in seen:
                visit(y, x)
                low[x] = min(low[x], low[y])
                if low[y] > seen[x]:
                    out.append([x, y])
            else:
                low[x] = min(low[x], seen[y])
    for x in range(n):
        if x not in seen:
            visit(x, -1)
    return out
== approach
The direct method closes each footbridge in turn and searches the campus to see whether its two ends still connect. That walks the same buildings once per bridge: O(E · (V + E)).

A bridge is critical exactly when it's on no circle, because a circle is another way round. One depth-first walk can answer that for every bridge at once.

Number the buildings in the order the walk first reaches them. The bridges the walk uses to reach new buildings form a tree. Every other bridge leads back to a building on the current path.

For each building keep `low`: the smallest number reachable from it, or from anything below it in the tree, using one non-tree bridge at most at the end.

1. On arrival, `low` is the building's own number.
2. A bridge to a building already seen, other than the one you came by, can lower `low` to that number.
3. When a building is finished, pass its `low` up to its parent.
4. If the child's `low` is still greater than the parent's number, nothing under the child reaches the parent or higher. The tree bridge between them is critical.

One walk touches each bridge twice, so time is O(V + E). The lists and the walk stack take O(V + E).
== pitfalls
Skipping the parent **building** instead of the bridge you came by fails with `2, [[0, 1], [0, 1]]`: the second footbridge is a real way back, and it gets ignored.
Testing `low[child] >= seen[parent]` marks bridges inside a circle. In a triangle, the far corner reaches back to exactly the parent's number, so only `>` is right.
A recursive walk breaks on a chain of 10,000 buildings. Keep your own stack.
== follow
Which **buildings** would split the campus if closed?
The same numbers answer it. A building that isn't a root is critical when some child has `low[child] >= seen[building]`, where equal now counts because the building itself disappears. A root is critical when it has two or more children in the walk.
== follow
One new footbridge is allowed. Where should it go to leave the fewest critical bridges?
Shrink each part without critical bridges into one node, which leaves a tree for each separate part, with the critical bridges as its edges. A new bridge closes a circle along the tree path between its ends, so join the two ends of the longest path in any of the trees.
== draw
bridges = [(0, 1), (1, 2), (2, 0), (1, 3), (3, 4)]
at = {0: (0, 0), 2: (0, 1.6), 1: (1.2, 0.8), 3: (2.5, 0.8), 4: (3.8, 0.8)}
n = 5
links = [[] for _ in range(n)]
for i, (a, b) in enumerate(bridges):
    links[a].append((b, i)); links[b].append((a, i))
seen = [None] * n
low = [0] * n
found, clock = [], 0
def pic(hi=None, path=None):
    return (graph(bridges, nodes=range(n), at=at, hi=hi, path=path, sub={x: "?" if seen[x] is None else f"{seen[x]} / {low[x]}" for x in range(n)}), vars(critical=found))
def go(here, came_by):
    global clock
    seen[here] = low[here] = clock
    clock += 1
    show(22 if came_by >= 0 else 13, *pic(hi=here), note=f"Reach building {here} for the first time. It gets number {seen[here]}, and `low` starts at the same value. Labels read number / low.")
    for there, i in links[here]:
        if i == came_by:
            continue
        if seen[there] is None:
            go(there, i)
            low[here] = min(low[here], low[there])
            critical = low[there] > seen[here]
            if critical:
                found.append([here, there])
            show(33 if critical else 31, *pic(hi=here, path=[(here, there)]), note=(f"Building {there} is finished with low {low[there]}, above {here}'s number {seen[here]}. Nothing under {there} gets back, so bridge {here}, {there} is critical." if critical else f"Building {there} is finished with low {low[there]}, which is not above {here}'s number {seen[here]}. There's another way round, so this bridge is safe and {here} takes low {low[here]}."), ask=(f"Is bridge {here}, {there} critical?", ["yes", "no"] if critical else ["no", "yes"]))
        elif seen[there] < low[here]:
            low[here] = seen[there]
            show(26, *pic(hi=here, path=[(here, there)]), note=f"Building {here} has a bridge back to {there}, which was seen earlier. So `low` of {here} drops to {seen[there]}.")
go(0, -1)
