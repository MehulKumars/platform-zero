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
Return the tree as seen in a mirror: left and right swapped at every node, however deep. A node with only a left child ends up with only a right child, and the other way round. Values stay with their nodes and may repeat. An empty tree stays empty.

The tree is written row by row, with `null` for a missing child. (`h` is the tree's height.)
== cases
[4, 2, 7, 1, 3] => [4, 7, 2, null, null, 3, 1]
[] => []
[1, 2] => [1, null, 2]
[5]
[1, 2, 3, 4, null, null, 5]
== notes
2 and 7 change places, and so do 1 and 3 under the 2.
There is nothing to mirror.
The only child moves from the left to the right.
== hint
Hold a sculpture's branch plan up to a mirror. What happens to a whole branch that hung on the left, including everything attached to it?
== hint
The two branches of a node change sides, and each one is itself mirrored on the way. That's the same job on a smaller tree.
== hint
An empty spot needs nothing. For a node, get both children mirrored and attach them on opposite sides, without losing either while you move them.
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
== wrong
def flip(root):
    if root:
        root.left = flip(root.right)
        root.right = flip(root.left)
    return root
== approach
A common first try works on the written list: cut it into rows and reverse each row. It fails as soon as a child is missing, because the `null`s under missing nodes aren't written, so the rows can't be cut reliably. Rebuilding the list with every gap filled in can take exponential room for a thin, deep tree.

Work on the nodes instead. In a mirror, the whole left branch moves to the right side, and inside that branch left and right are reversed too. So mirroring a tree is: **mirror both branches, then exchange them**.

1. An empty tree is its own mirror image.
2. Otherwise mirror the right branch and the left branch.
3. Attach the mirrored right branch on the left, and the mirrored left branch on the right.

Why is every node handled? A node's children are swapped by its own call, and everything deeper is handled by the calls on those children. If both smaller trees come back correctly mirrored, the whole tree is correct.

Each node is visited once with constant work: O(n). Only the calls from the root down to the current node are waiting, so the space is O(h). No new tree is built.
== pitfalls
- Assigning in two separate lines. `root.left = flip(root.right)` destroys the old left child before the second line reads it, so `[1, 2]` comes back as `[1]`.
- Swapping only at the root. `[4, 2, 7, 1, 3]` then keeps 1 before 3.
- Forgetting to return the node for an inner call. The parent attaches `None` and the branch disappears.
== follow
Are two trees mirror images of each other, without changing either one?
Walk both at once. The roots must be equal, the left branch of one must mirror the right branch of the other, and the right must mirror the left. Two empty spots match, and one empty spot against a node doesn't. It stops at the first difference.
== draw
class N:
    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r
root = N(4, N(2, N(1)), N(7, N(6), N(9)))
done = []
def flat():
    out = [None] * 7
    def put(n, i):
        if n:
            out[i] = n.val; put(n.left, 2 * i + 1); put(n.right, 2 * i + 2)
    put(root, 0)
    return out
def pic(n=None): return tree(flat(), hi=n.val if n else None, ok=done)
show(None, pic(), note="2 has only a left child, 1. In the mirror image it should be a right child.")
def flip(n):
    if n:
        ask = None
        if n is root:
            show(3, pic(n), note="The call for 4 first needs both branches mirrored. It starts with the right one, 7.")
        elif n.left:
            show(3, pic(n), note=f"The call for {n.val} waits while its branches are mirrored.")
        had = n.left or n.right
        a = flip(n.right)
        b = flip(n.left)
        n.left, n.right = a, b
        done.append(n.val)
        if n.val == 7:
            ask = ("7's branch is done. The branch of 2 is next. Where will 1 end up?", ["to the right of 2", "to the left of 2", "under 7"])
        note = f"Both branches of {n.val} are mirrored, so exchange them." if had else f"{n.val} is a leaf. Swapping two empty spots changes nothing."
        show(3, pic(n), note=note, ask=ask)
    return n
flip(root)
show(4, pic(), note="Every node has had its children exchanged once. This is the mirror image.")
