---
title: Retire a member number
pattern: Search trees
level: 2
core: no
lesson: dsa/search-trees
sig: retire(root:Tree, number:int)->Tree
time: O(h)
space: O(h)
decoys: O(n), O(n log n), O(1)
limits: up to 1,000 members; numbers are all different; h is the tree's height
---
A club keeps member numbers in a binary search tree: smaller numbers in the left subtree, larger ones in the right. Someone leaves, so `number` has to go, and the tree must stay ordered. Return the root.

To get one exact result, follow the club's rules. A node with **no child** is removed. A node with **one child** is replaced by that child. A node with **two children** takes the smallest number from its right subtree, and the node that held that number is then removed by the same rules.

If the number isn't there, or the tree is empty, change nothing.
== cases
[50, 30, 70, 20, 40, 60, 80], 30 => [50, 40, 70, 20, null, 60, 80]
[50, 30, 70, 20], 30 => [50, 20, 70]
[5, 3, 8], 4 => [5, 3, 8]
[], 1 => []
[5], 5 => []
[5, 3, 8], 3 => [5, null, 8]
[5, null, 8], 5 => [8]
[50, 30, 70, 20, 40, 60, 80], 50 => [60, 30, 70, 20, 40, null, 80]
[10, 5, 30, null, null, 20, 40, null, 25], 10 => [20, 5, 30, null, null, 25, 40]
[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], 4 => [8, 5, 12, 2, 6, 10, 14, 1, 3, null, 7]
== notes
30 has two children, so it takes 40, the smallest number on its right.
30 has one child, and 20 moves up into its place.
4 was never a member.
== hint
Removing a node with no child or one child is a small change. What makes two children harder?
== hint
The number that takes over must be larger than everything on the left and smaller than everything else on the right. The smallest number on the right is exactly that, and it never has a left child.
== hint
Write the function to return the new root of the subtree it was given, and assign that result back to the child you came from. For two children, find the successor, copy its number, then delete that number from the right subtree.
== solution
def retire(root, number):
    if root is None:
        return None
    if number < root.val:
        root.left = retire(root.left, number)
    elif number > root.val:
        root.right = retire(root.right, number)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        successor = root.right
        while successor.left:
            successor = successor.left
        root.val = successor.val
        root.right = retire(root.right, successor.val)
    return root
== brute
def retire(root, number):
    parent, node = None, root
    while node and node.val != number:
        parent, node = node, node.left if number < node.val else node.right
    if not node:
        return root
    if node.left and node.right:
        p, s = node, node.right
        while s.left:
            p, s = s, s.left
        node.val = s.val
        parent, node = p, s
    child = node.left or node.right
    if parent is None:
        return child
    if parent.left is node:
        parent.left = child
    else:
        parent.right = child
    return root
== gen
def gen(rng, n):
    xs = rng.sample(range(30), n - 1)
    class N:
        def __init__(s, v):
            s.v, s.l, s.r = v, None, None
    out = []
    if xs:
        r = N(xs[0])
        for x in xs[1:]:
            c = r
            while True:
                side = "l" if x < c.v else "r"
                if getattr(c, side) is None:
                    setattr(c, side, N(x))
                    break
                c = getattr(c, side)
        q = [r]
        while q:
            c = q.pop(0)
            if c is None:
                out.append(None)
                continue
            out.append(c.v)
            q += [c.l, c.r]
        while out[-1] is None:
            out.pop()
    number = rng.choice(xs) if xs and rng.random() < 0.85 else rng.randint(-2, 32)
    return [out, number]
def big(rng):
    t = [1]
    for i in range(2, 1001):
        t += [None, i]
    return [t, 1000]
== wrong
def retire(root, number):
    if root is None:
        return None
    if number < root.val:
        root.left = retire(root.left, number)
    elif number > root.val:
        root.right = retire(root.right, number)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        successor = root.right
        while successor.left:
            successor = successor.left
        successor.left = root.left
        return root.right
    return root
== approach
It's tempting to read out all the numbers, drop one and build the tree again. That sorts what was already sorted and touches all n nodes, when the order only needs repair in one place.

First find the number the usual way, one comparison per level. Then count its children.

With **none or one**, the child (or nothing) can move up. Everything in that subtree was already on the correct side of every node above, so the order holds.

With **two**, the node can't vanish, because two subtrees would compete for one place. But its number can be replaced. The replacement must be larger than the whole left side and smaller than the rest of the right side. The **smallest number on the right** fits: step right once, then go left as far as you can. That node has no left child, so removing it is the simple case.

1. Return the empty tree unchanged.
2. If the number is smaller or larger than this node's, recurse on that side and store the result back in the child.
3. On a match with at most one child, return the other side.
4. With two, copy the successor's number here and delete it from the right subtree.

Every step moves down, so it's O(h) time, and the recursion uses O(h) space.
== pitfalls
- Calling the function on a child without assigning the result back. In `[5, 3, 8]`, deleting 3 would do nothing.
- Looking for the successor as the right child only. In `[10, 5, 30, null, null, 20, 40, null, 25]`, the successor of 10 is 20, two levels down.
- Losing the successor's right child. Here 25 has to move up into 20's place.
- Forgetting that the root itself can go. `[5]` with `5` leaves an empty tree, so the returned root matters.
== follow
Could you use the largest number on the left instead?
Yes. It's larger than the rest of the left side and smaller than the whole right side, so the tree stays ordered, though its shape differs. Always picking the same side can slowly unbalance a tree after many deletions, so some implementations alternate, and balanced trees rearrange nodes afterwards.
== draw
T = [50, 30, 70, None, None, 60, 80] + [None] * 8
T[3], T[4] = 20, 40
T[9] = 35
number = 30
show(1, tree(T), vars(number=number), note="Member 30 is leaving. First find the node, one comparison per level.")
show(5, tree(T, hi=50), vars(number=number), note="30 is smaller than 50, so continue on the left and store whatever comes back as 50's left child.")
show(9, tree(T, hi=30), vars(number=number), note="Found it. It has a left child and a right child, so neither shortcut applies.", ask=("Which number can take 30's place?", ["35", "20", "40"]))
show(13, tree(T, bad=30, hi=40), vars(successor=40), note="The replacement is the smallest number on the right. Step right once, to 40.")
show(15, tree(T, bad=30, hi=35), vars(successor=35), note="Then go left while there is a left child. 35 has none, so it's the smallest.")
T[1] = 35
show(16, tree(T, hi=1, bad=9, by="index"), vars(node=35), note="Copy 35 into the node. It's larger than 20 and smaller than 40, so both sides stay correct.")
show(17, tree(T, hi=4, bad=9, by="index"), vars(deleting=35), note="Now delete the old 35 from the right subtree. It's smaller than 40, so go left.")
show(9, tree(T, bad=9, by="index"), vars(deleting=35), note="It has no children, so the simple rule applies: return nothing in its place.", ask=("What does 40 get as its new left child?", ["nothing", "35"]))
T[9] = None
show(18, tree(T, ok=35), note="Each call hands its subtree's root back up, and the tree is ordered again.")
