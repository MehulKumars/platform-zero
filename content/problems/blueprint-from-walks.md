---
title: Rebuild the tree from two surveys
pattern: Trees
level: 2
core: no
lesson: dsa/trees
sig: rebuild(preorder:int[], inorder:int[])->Tree
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(h)
limits: up to 3,000 nodes; height at most 1,000; all numbers are different; both lists describe the same tree
---
A cave system branches as a binary tree of numbered chambers, and its map got wet. Two survey lists survive.

The first surveyor wrote each chamber **before** exploring its left passage and then its right one (preorder). The second wrote each chamber **between** the two: everything on the left, then the chamber, then everything on the right (inorder).

Rebuild the tree and return its root. All chamber numbers are different. If both lists are empty, return an empty tree. (`h` is the tree's height.)
== cases
[3, 9, 20, 15, 7], [9, 3, 15, 20, 7] => [3, 9, 20, null, null, 15, 7]
[1, 2, 3], [3, 2, 1] => [1, 2, null, 3]
[], [] => []
[5], [5] => [5]
[1, 2, 3], [1, 2, 3] => [1, null, 2, null, 3]
[4, 2, 1, 3, 6], [1, 2, 3, 4, 6] => [4, 2, 6, 1, 3]
[-1, -5], [-1, -5] => [-1, null, -5]
== notes
3 comes first, so it's the root. 9 is before it in the second list, so 9 is on the left.
Everything is left of the chamber before it, so the tree is one long left branch.
There's nothing to build.
== hint
Which chamber can you name as the root without any thought, and what does the second list then tell you about all the others?
== hint
In the inorder list, everything left of the root is its left subtree and everything right of it is its right subtree. Each part is the same puzzle again, and preorder hands you the roots in the order you need them.
== hint
Store each number's position in the inorder list once. Keep a pointer to the next unused preorder value, and describe each subtree by the first and last inorder position it may use.
== solution
def rebuild(preorder, inorder):
    where = {v: i for i, v in enumerate(inorder)}
    nxt = 0

    def grow(lo, hi):
        nonlocal nxt
        if lo > hi:
            return None
        node = TreeNode(preorder[nxt])
        nxt += 1
        mid = where[node.val]
        node.left = grow(lo, mid - 1)
        node.right = grow(mid + 1, hi)
        return node

    return grow(0, len(inorder) - 1)
== brute
def rebuild(preorder, inorder):
    if not preorder:
        return None
    k = inorder.index(preorder[0])
    node = TreeNode(preorder[0])
    node.left = rebuild(preorder[1:k + 1], inorder[:k])
    node.right = rebuild(preorder[k + 1:], inorder[k + 1:])
    return node
== gen
def gen(rng, n):
    vals = rng.sample(range(-20, 40), n - 1)
    pre, ino = [], []
    def make(items):
        if not items:
            return
        k = rng.choice([0, len(items) - 1, rng.randrange(len(items))])
        pre.append(items[k])
        make_left, make_right = items[:k], items[k + 1:]
        make(make_left)
        ino.append(items[k])
        make(make_right)
    make(vals)
    return [pre, ino]
def big(rng):
    pre, ino = [], []
    def make(lo, hi):
        if lo > hi:
            return
        mid = (lo + hi) // 2
        pre.append(mid)
        make(lo, mid - 1)
        ino.append(mid)
        make(mid + 1, hi)
    make(1, 3000)
    return [pre, ino]
== wrong
def rebuild(preorder, inorder):
    where = {v: i for i, v in enumerate(inorder)}
    nxt = 0
    def grow(lo, hi):
        nonlocal nxt
        if lo > hi:
            return None
        node = TreeNode(preorder[nxt]); nxt += 1
        mid = where[node.val]
        node.right = grow(mid + 1, hi)
        node.left = grow(lo, mid - 1)
        return node
    return grow(0, len(inorder) - 1)
== approach
The first chamber in preorder is the root, because it was written before anything below it. Find it in the inorder list: what's to its left there belongs to the left subtree, what's to its right belongs to the right. Each side is the same puzzle, only smaller.

The first version of this usually slices the lists and calls `inorder.index(root)`. Both do old work again: the search reads the list from the start at every node, and slicing copies the same numbers once per level. On a one-sided tree that's O(n²).

Neither is needed. Positions never change, so record **each number's inorder position once** in a map. A subtree is then two positions, `lo` and `hi`, with no copying.

Preorder needs no splitting either. It lists the root, then the whole left subtree, then the whole right one. So if you build left before right, the next unused preorder value is always the root of the subtree you're about to build.

1. If `lo > hi`, this subtree is empty.
2. Take the next preorder value as the root.
3. Look up its position `mid`.
4. Build the left from `lo` to `mid - 1`, then the right from `mid + 1` to `hi`.

Each node costs a constant amount of work: O(n) time, and O(n) space for the map.
== pitfalls
- Building the right side before the left. Preorder gives the left subtree's roots first, so `[3, 9, 20, 15, 7]` would hang 9 on the right.
- Moving the preorder pointer for empty subtrees. Only a real node uses up a value.
- Passing the pointer down as an ordinary argument. The right side has to know how many values the left side used, so the pointer must be shared.
- Assuming small numbers go left. The tree isn't ordered by value: only positions in the lists matter.
== follow
Could you rebuild the tree from preorder and postorder instead?
Not always. A node with a single child gives the same two lists whether the child is on the left or on the right, for example preorder `1, 2` and postorder `2, 1`. If every node has zero or two children, it does work.
== draw
pre = [3, 9, 20, 15, 7]
ino = [9, 3, 15, 20, 7]
where = {v: i for i, v in enumerate(ino)}
T = [None] * 7
nxt = 0
def view(lo, hi):
    return array(ino, name="inorder", hi=range(lo, hi + 1), dim=[i for i in range(len(ino)) if not lo <= i <= hi])
def grow(slot, lo, hi):
    global nxt
    if lo > hi:
        return
    v = pre[nxt]
    mid = where[v]
    T[slot] = v
    nxt += 1
    show(9, array(pre, name="preorder", hi=nxt - 1, dim=range(nxt - 1)), view(lo, hi), tree(T, hi=v), note=f"The next unused preorder value is {v}, so it's the root of this stretch of inorder.", ask=("Which chambers go in its left subtree?", [", ".join(map(str, ino[lo:mid])) or "none", ", ".join(map(str, ino[mid + 1:hi + 1])) or "all of them"]) if v in (3, 20) else None)
    show(11, array(ino, name="inorder", ok=mid, hi=range(lo, mid), dim=[i for i in range(len(ino)) if not lo <= i <= hi]), tree(T, hi=v), vars(mid=mid, left=ino[lo:mid], right=ino[mid + 1:hi + 1]), note=f"{v} sits at position {mid}. Positions {lo} to {mid - 1} are its left side, {mid + 1} to {hi} its right side." if lo < hi else f"The stretch holds only {v}, so both of its sides are empty.")
    grow(2 * slot + 1, lo, mid - 1)
    grow(2 * slot + 2, mid + 1, hi)
show(2, array(pre, name="preorder"), array(ino, name="inorder"), table(where, name="where"), note="Record where each number sits in inorder, so finding a root there costs one lookup.")
grow(0, 0, len(ino) - 1)
show(16, tree(T), note="Every preorder value has been used once, and the tree is complete.")
