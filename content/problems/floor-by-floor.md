---
title: Floor by floor
pattern: Trees
level: 1
core: yes
lesson: dsa/graphs
sig: floors(root:Tree)->int[][]
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(log n)
limits: up to 1,000 nodes
---
Return the values level by level, from top to bottom, each level from left to right.
== cases
[3, 9, 20, null, null, 15, 7] => [[3], [9, 20], [15, 7]]
[] => []
[1] => [[1]]
== hint
Which kind of search moves outwards in rings?
== hint
Before you process a level, note how many nodes are in the queue. That's how many belong to it.
== solution
def floors(root):
    out = []
    level = [root] if root else []
    while level:
        out.append([n.val for n in level])
        level = [c for n in level for c in (n.left, n.right) if c]
    return out
== brute
def floors(root):
    out = []
    def go(n, d):
        if n:
            if d == len(out): out.append([])
            out[d].append(n.val); go(n.left, d + 1); go(n.right, d + 1)
    go(root, 0); return out
== gen
def gen(rng, n):
    t = [rng.randint(0, 9)]; alive = 1
    while len(t) < n * 2 and alive:
        kids = [rng.randint(0, 9) if rng.random() < 0.65 else None for _ in range(2)]; alive += sum(k is not None for k in kids) - 1; t += kids
    while t and t[-1] is None: t.pop()
    return [t]
== approach
Breadth-first search, one whole level at a time. Replacing the list with the next level is often clearer than a queue with a counter.
== pitfalls
An empty tree gives `[]`, not `[[]]`.
== follow
What do you see from the right-hand side?
The last value of each level.
