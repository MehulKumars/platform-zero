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
limits: up to 20,000 nodes; height at most 2,000
---
Think of the nodes as junction boxes and the links as cables. Return the number of **steps** on the longest path between any two nodes, never using a link twice. It doesn't have to go through the root, and it may go up and then down.

If several paths are equally long, the answer is that one length. A single node or an empty tree gives 0. (`h` is the tree's height.)
== cases
[1, 2, 3, 4, 5] => 3
[1] => 0
[] => 0
[1, 2, null, 3, 4, 5, null, null, 6] => 4
[1, 2]
== notes
From 4 up to 2, up to 1 and down to 3 is three steps.
There's nowhere to go.
No nodes, no path.
The longest path turns at 2 and never reaches the root: 5, 3, 2, 4, 6.
== hint
Pick any path and find its highest node. What does the path look like on each side of it?
== hint
From its highest node, a path goes straight down on the left and straight down on the right. So the best path turning there is as long as the two depths added together.
== hint
Have the function return the depth below a node, which is what the parent needs. While both depths are in hand, compare their sum with the best so far.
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
    if n == 1: return [[]]
    t = [1]; alive = 1
    while len(t) < n * 2 and alive:
        kids = [1 if rng.random() < 0.6 else None for _ in range(2)]; alive += sum(k is not None for k in kids) - 1; t += kids
    while t and t[-1] is None: t.pop()
    return [t]
def big(rng):
    # a spine 1,990 long, with a tail of 9 nodes hanging from every spine node
    out, q = [], [("spine", 1990)]
    for x in q:
        if x is None: out.append(None); continue
        out.append(1); kind, k = x
        if kind == "spine": q += [("spine", k - 1) if k > 1 else None, ("tail", 9)]
        else: q += [("tail", k - 1) if k > 1 else None, None]
    while out[-1] is None: out.pop()
    return [out]
== slow
def longest_path(root):
    def height(n):
        return 1 + max(height(n.left), height(n.right)) if n else 0
    def best(n):
        return max(height(n.left) + height(n.right), best(n.left), best(n.right)) if n else 0
    return best(root)
== approach
Every path has one highest node, where it turns. There it goes down the left side and down the right, so the longest path turning at a node is the left depth plus the right depth. The answer is the largest such sum.

The direct version does that literally: for every node, call a `depth` function on both sides. But `depth` of the root already measures every node below it. Then the root's child measures most of them again, and so on. On a long thin tree that's about n²/2 visits.

Look at what `depth` holds when it's at a node: both side depths, the two numbers the path needs. So do both jobs in one walk.

1. An empty spot has depth 0.
2. Get the depth of each child.
3. Record `left + right` if it beats the best.
4. Return `1 + max(left, right)` to the parent.

What a node **returns** differs from what it **records**. A parent can extend only one side downwards, since a path can't fork. The two-sided path is finished at this node and nobody above can add to it.

Every node is the turning point exactly once, so none is missed. That's one visit each, O(n), with O(h) waiting calls.
== pitfalls
- Looking only at the root. `[1, 2, null, 3, 4, 5, null, null, 6]` has its longest path below it: the root gives 3, the answer is 4.
- Returning `1 + left + right` to the parent. That hands up a forked path: `[1, 2, null, 3, 4]` then gives 3 instead of 2.
- Counting nodes instead of steps. `[1]` must give 0, not 1.
- Calling a separate height function at every node. It's correct, and far too slow on a long thin tree.
== follow
Each node has a value, possibly negative. What's the largest **sum** along a path?
The walk is the same. A node returns its value plus the larger of its two sides, using `max(0, side)` so a side that lowers the total is left out. The recorded candidate is the value plus both clipped sides, and `best` must start below every value, because all values may be negative.
== draw
t = [1, 2, None, 4, 5, None, None, 6, None, None, 7]
done, sub = [], {}
def here(i): return i < len(t) and t[i] is not None
def pic(i=None): return tree(t, hi=t[i] if i is not None else None, ok=done, sub=sub)
show(2, pic(), vars(best=0), note="Under each node will appear its depth: the number of nodes down its longer side.")
best = 0
def depth(i):
    global best
    if not here(i):
        return 0
    l, r = depth(2 * i + 1), depth(2 * i + 2)
    was = best
    best = max(best, l + r)
    done.append(t[i]); sub[t[i]] = 1 + max(l, r)
    ask = ("The root has one child, with depth 3. Will the root raise best from 4?", ["no, its path has only 3 steps", "yes, to 5"]) if t[i] == 2 else None
    what = "a new best" if best > was else "no improvement"
    show(9, pic(i), vars(l=l, r=r, best=best), note=f"A path turning at {t[i]} has {l} + {r} = {l + r} steps, {what}. The parent is told only {1 + max(l, r)}.", ask=ask)
    return 1 + max(l, r)
depth(0)
show(13, pic(), vars(best=best), note=f"The answer is {best}: 6, 4, 2, 5, 7. It never touches the root.")
