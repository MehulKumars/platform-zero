---
title: The unnecessary cable
pattern: Union-find
level: 2
core: yes
lesson: dsa/union-find
sig: extra(cables:int[][])->int[]
time: O(n · α(n))
space: O(n)
decoys: O(n²), O(n log n), O(2ⁿ)
limits: 2 to 20,000 cables; computers are numbered 1 to n, where n is the number of cables
---
An office wired its computers one cable at a time, listed in `cables` in the order they were laid. Exactly one cable was unnecessary when it went in: its two computers could already reach each other through earlier cables.

Return that cable, written as it appears in the list. A cable always joins two different computers, and the same pair may be cabled twice.
== cases
[[4, 2], [1, 3], [2, 1], [3, 4]] => [3, 4]
[[2, 5], [5, 1], [1, 2], [3, 4], [4, 5]] => [1, 2]
[[1, 2], [1, 2]] => [1, 2]
[[1, 2], [3, 4], [2, 3], [4, 1]] => [4, 1]
[[3, 1], [2, 3], [1, 2]] => [1, 2]
== notes
3 already reaches 4 through 1 and 2.
1 already reaches 2 through 5. The cables after it were still needed.
The second copy of the same cable adds nothing.
== hint
Look at one cable at the moment it's laid. What would make it unnecessary?
== hint
You never need the route between two computers, only whether they're in the same connected group. Groups only ever merge.
== hint
Give each group one leader. For each cable, find the leaders of both ends: if they match, that's the answer, otherwise put one leader under the other.
== solution
def extra(cables):
    parent = list(range(len(cables) + 1))
    size = [1] * (len(cables) + 1)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in cables:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        if size[ra] > size[rb]:
            ra, rb = rb, ra
        parent[ra] = rb
        size[rb] += size[ra]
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
    n += 2
    e = [[rng.randint(1, i - 1), i] for i in range(2, n + 1)]
    for pair in e:
        rng.shuffle(pair)
    rng.shuffle(e)
    a, b = rng.sample(range(1, n + 1), 2)
    e.insert(rng.randint(0, len(e)), [a, b])
    for i, (x, y) in enumerate(e):
        seen, ch = {x}, True
        while ch:
            ch = False
            for p, q in e[:i]:
                if (p in seen) != (q in seen):
                    seen |= {p, q}
                    ch = True
        if y in seen:
            return [e]

def big(rng):
    n = 20000
    e = [[i, i + 1] for i in range(1, n)]
    e.append([n, 1])
    return [e]
== slow
def extra(cables):
    links = {}
    for a, b in cables:
        seen, todo = {a}, [a]
        while todo:
            x = todo.pop()
            for y in links.get(x, []):
                if y not in seen:
                    seen.add(y)
                    todo.append(y)
        if b in seen:
            return [a, b]
        links.setdefault(a, []).append(b)
        links.setdefault(b, []).append(a)
    return []
== wrong
def extra(cables):
    parent = list(range(len(cables) + 1))
    for a, b in cables:
        if parent[a] == parent[b]:
            return [a, b]
        parent[b] = parent[a]
    return []
== approach
The direct method adds cables one at a time and, before each, searches the network from one end to see whether it already reaches the other. That's right, but it walks the same computers again for almost every cable: O(n²).

The search finds a route, and nobody asked for one. The only question is whether two computers are in the same group. Cables are never removed, so groups can only merge.

**Union-find** stores exactly that. Each computer points to a parent, and following parents ends at the group's leader. Two computers are connected precisely when they reach the same leader.

For each cable:

1. Find the leader of each end.
2. Same leader: they were already connected, so return this cable.
3. Different leaders: attach the leader of the smaller group under the other.

Two habits keep the walks short. Attaching small under large means a computer only gets deeper when its group at least doubles. While walking up, `find` also points each computer to its grandparent, which shortens the path for next time.

With both, the cost per operation is α(n), a function that stays below 5 for any input you could store. So the total is O(n · α(n)) time and O(n) space for the two arrays.
== pitfalls
Comparing direct parents instead of leaders misses connections. In `[[1, 2], [3, 4], [2, 3], [4, 1]]` computers 4 and 1 share a group but not a parent.
Attaching `a` to `b` instead of the leader of `a` to the leader of `b` cuts `a` off from its old group.
"Return the first cable whose two computers have both been seen before" is wrong: in `[[1, 2], [3, 4], [2, 3], [4, 1]]` the third cable joins two separate groups.
== follow
Each cable has a price. Connect everyone as cheaply as possible.
Sort the cables by price and take each one whose ends have different leaders. A cable skipped this way would close a circle in which it's the most expensive. That's Kruskal's algorithm.
== follow
Once everything is laid, which single cables could you remove without cutting anyone off?
Any cable on the circle that the unnecessary one closed. Build the network without that cable, find the path between its two ends, and return those cables plus the extra one.
== draw
cables = [(4, 2), (1, 3), (2, 1), (5, 6), (3, 4)]
n = 6
parent = list(range(n + 1))
size = [1] * (n + 1)
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def pic(i=None, hi=None, bad=None):
    return (array([f"{a}-{b}" for a, b in cables], name="cables", index=False, hi=i, ok=range(i) if i is not None else None), array(parent[1:], name="parent of 1 to 6", index=False, hi=hi, bad=bad), graph([(c, parent[c]) for c in range(1, n + 1) if parent[c] != c], nodes=range(1, n + 1), directed=True, hi=[h + 1 for h in (hi or [])], name="who points to whom"))
show(2, *pic(), note="Every computer starts as its own leader, so it points to itself. The picture draws an arrow only when the parent is someone else.")
for i, (a, b) in enumerate(cables):
    ra, rb = find(a), find(b)
    extra_q = {"ask": ("Are 3 and 4 already connected?", ["yes, they have the same leader", "no, their parents differ"])} if (a, b) == (3, 4) else {}
    show(12, *pic(i, hi=[a - 1, b - 1]), note=f"Cable {a}-{b}: follow the parents to find the leader of each end.", **extra_q)
    if ra == rb:
        show(14, *pic(i, hi=[ra - 1]), note=f"Both ends lead to {ra}, so {a} and {b} were already connected. This cable is the unnecessary one.")
        break
    if size[ra] > size[rb]:
        ra, rb = rb, ra
    parent[ra] = rb
    size[rb] += size[ra]
    show(17, *pic(i, hi=[ra - 1]), note=f"Different leaders, so the cable is needed. Leader {ra} goes under leader {rb}, whose group is at least as large, which keeps paths short.")
