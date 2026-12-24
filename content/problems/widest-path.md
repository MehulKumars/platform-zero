---
title: Longest path in a tree
pattern: Trees
level: 2
core: yes
lesson: dsa/trees
sig: longest_path(root:Tree)->int
time: O(n)
space: O(h)
decoys: O(n²), O(n log n), O(log n)
limits: up to 1,000 nodes
---
Return the number of **steps** on the longest path between any two nodes. It doesn't have to go through the root.
== cases
[1, 2, 3, 4, 5] => 3
[1] => 0
[] => 0
[1, 2, null, 3, 4, 5, null, null, 6] => 4
== hint
At its highest node, a path goes down on the left and down on the right.
== hint
Let the function return the **depth**, and update the best path on the side.
== solution
def longest_path(root):
    best = 0

    def depth(node):
        nonlocal best
        if not node:
            return 0
        l, r = depth(node.left), depth(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)

    depth(root)
    return best
== brute
def longest_path(root):
    if not root: return 0
    adj = {}; s = [root]
    while s:
        n = s.pop(); adj.setdefault(id(n), [])
        for c in (n.left, n.right):
            if c: adj[id(n)].append(id(c)); adj.setdefault(id(c), []).append(id(n)); s.append(c)
    best = 0
    for a in adj:
        d = {a: 0}; q = [a]
        for x in q:
            for y in adj[x]:
                if y not in d: d[y] = d[x] + 1; q.append(y)
        best = max(best, max(d.values()))
    return best
== gen
def gen(rng, n):
    t = [1]; alive = 1
    while len(t) < n * 2 and alive:
        kids = [1 if rng.random() < 0.6 else None for _ in range(2)]; alive += sum(k is not None for k in kids) - 1; t += kids
    while t and t[-1] is None: t.pop()
    return [t]
== approach
What a node **returns** (its depth) differs from what you're **looking for** (left plus right). Separating the two solves a whole family of tree problems.
== pitfalls
Calling `depth` afresh at every node is O(n²). One pass can do both jobs.
== follow
The path with the largest **sum**, with negative values possible?
The same, but use `max(0, child)`: leave out a side that makes it worse.
