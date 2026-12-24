---
title: The k-th smallest in a search tree
pattern: Trees
level: 2
core: yes
lesson: dsa/trees
sig: kth(root:Tree, k:int)->int
time: O(h + k)
space: O(h)
decoys: O(n), O(n log n), O(log k)
limits: up to 1,000 nodes; 1 ≤ k ≤ number of nodes
---
Return the k-th smallest value in a binary search tree (k starts at 1). Stop as soon as you know it.
== cases
[5, 3, 8, 1, 4], 2 => 3
[1], 1 => 1
[2, 1, 3], 3 => 3
== hint
Which order of visiting gives the values sorted?
== hint
Do an in-order walk with your own stack, so you can stop at the k-th.
== solution
def kth(root, k):
    stack = []
    node = root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right
== brute
def kth(root, k):
    v = []; s = [root]
    while s:
        n = s.pop()
        if n: v.append(n.val); s += [n.left, n.right]
    return sorted(v)[k - 1]
== gen
def gen(rng, n):
    xs = rng.sample(range(30), n)
    class N:
        def __init__(s, v): s.v, s.l, s.r = v, None, None
    r = N(xs[0])
    for x in xs[1:]:
        c = r
        while True:
            side = "l" if x < c.v else "r"
            if getattr(c, side) is None: setattr(c, side, N(x)); break
            c = getattr(c, side)
    out, q = [], [r]
    while q:
        c = q.pop(0)
        if c is None: out.append(None); continue
        out.append(c.v); q += [c.l, c.r]
    while out[-1] is None: out.pop()
    return [out, rng.randint(1, n)]
== approach
Go left as far as you can, take a node, then turn right. The stack remembers the way back.
== pitfalls
Collecting all values first is O(n). It's correct, but it ignores "stop as soon as you know".
== follow
The tree changes often, and you're asked all the time.
Store the size of each subtree in its node. Then you can walk straight down in O(h).
