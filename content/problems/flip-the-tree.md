---
title: Mirror a tree
pattern: Trees
level: 1
core: yes
lesson: dsa/trees
sig: flip(root:Tree)->Tree
time: O(n)
space: O(h)
decoys: O(n²), O(log n), O(n log n)
limits: up to 1,000 nodes
---
Return the tree as seen in a mirror: left and right swapped at every node. (`h` is the tree's height.)
== cases
[4, 2, 7, 1, 3] => [4, 7, 2, null, null, 3, 1]
[] => []
[1, 2] => [1, null, 2]
== hint
If both halves were already mirrored, what's left to do?
== hint
Swap them.
== solution
def flip(root):
    if root:
        root.left, root.right = flip(root.right), flip(root.left)
    return root
== brute
def flip(root):
    s = [root] if root else []
    while s:
        n = s.pop(); n.left, n.right = n.right, n.left; s += [c for c in (n.left, n.right) if c]
    return root
== gen
def gen(rng, n):
    t = [rng.randint(0, 9)]; i = 0; alive = 1
    while len(t) < n and alive:
        kids = [rng.randint(0, 9) if rng.random() < 0.7 else None for _ in range(2)]; alive += sum(k is not None for k in kids) - 1; t += kids
    while t and t[-1] is None: t.pop()
    return [t]
== approach
The three questions: nothing stays nothing, ask both children for their mirrored halves, and swap.
== pitfalls
In languages without double assignment, save one side before you overwrite it.
== follow
Are two trees mirror images of each other?
Compare left with right and right with left, at the same time.
