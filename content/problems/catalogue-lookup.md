---
title: File a new accession number
pattern: Search trees
level: 1
core: yes
lesson: dsa/search-trees
sig: file_number(root:Tree, number:int)->Tree
time: O(h)
space: O(1)
decoys: O(n), O(n log n), O(1)
limits: up to 1,000 numbers; h is the tree's height
---
A museum keeps its accession numbers in a binary search tree: at every node, all numbers in the left subtree are smaller, and all in the right subtree are larger.

A new item arrives with `number`. Add it as a **new node with no children**, in the place where the tree stays ordered, and return the root. Don't move any existing node. If the number is already filed, return the tree unchanged. If the tree is empty, the new node is the root.
== cases
[50, 30, 70, 20, 40], 60 => [50, 30, 70, 20, 40, 60]
[50, 30, 70], 30 => [50, 30, 70]
[], 8 => [8]
[5], 9 => [5, null, 9]
[5], 1 => [5, 1]
[5], 5 => [5]
[10, 5, 15, null, 8], 7 => [10, 5, 15, null, 8, null, null, 7]
[1, null, 2, null, 3], 4 => [1, null, 2, null, 3, null, 4]
[0, -5, 5], -3 => [0, -5, 5, null, -3]
== notes
60 is larger than 50 and smaller than 70, so it becomes 70's left child.
30 is already in the tree.
The tree was empty, so 8 becomes the root.
== hint
Compare the new number with the root. How much of the tree have you just ruled out?
== hint
There's only one way down: left if smaller, right if larger. The first empty place you reach is where a later search for this number would look, so put it there.
== hint
Keep one node, your current position. Before stepping to a child, check whether that child exists. If it doesn't, attach the new node there.
== solution
def file_number(root, number):
    if root is None:
        return TreeNode(number)
    node = root
    while number != node.val:
        side = "left" if number < node.val else "right"
        child = getattr(node, side)
        if child is None:
            setattr(node, side, TreeNode(number))
            break
        node = child
    return root
== brute
def file_number(root, number):
    def add(node):
        if node is None:
            return TreeNode(number)
        if number < node.val:
            node.left = add(node.left)
        elif number > node.val:
            node.right = add(node.right)
        return node
    return add(root)
== gen
def gen(rng, n):
    xs = rng.sample(range(-20, 30), n - 1)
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
    number = rng.choice(xs) if xs and rng.random() < 0.3 else rng.randint(-22, 32)
    return [out, number]
def big(rng):
    t = [1]
    for i in range(2, 1000):
        t += [None, i]
    return [t, 5000]
== wrong
def file_number(root, number):
    if root is None:
        return TreeNode(number)
    node = root
    while True:
        side = "left" if number < node.val else "right"
        if getattr(node, side) is None:
            setattr(node, side, TreeNode(number))
            return root
        node = getattr(node, side)
== approach
A first idea is to read every number out of the tree, add the new one, sort, and build the tree again. That reorders what was already in order, touches all n nodes, and moves nodes you were told to leave alone.

The tree already knows where the number belongs. At the root, one comparison settles the side: a smaller number can only live on the left, a larger one only on the right. The same holds at the next node, so you follow a **single path** down and never look at the rest.

When the path runs into a missing child, that's the spot. It's exactly where a search for this number would end up, so every later search will find it. Attaching a leaf there changes no other node's side of any comparison, so the order stays true.

1. If the tree is empty, the new node is the whole tree.
2. Start at the root.
3. If the number equals this node's, stop: it's filed already.
4. Pick left or right by comparing.
5. If that child is missing, attach the new node and stop. Otherwise move to it.

The work is one step per level, O(h), where h is the height. A loop keeps one current node, so the extra space is O(1). On a balanced tree h is about log n, but numbers filed in increasing order make a chain where h is n.
== pitfalls
- Adding a number that's already there. With `[5]` and `5`, the tree must stay `[5]`.
- Walking down until the node itself is `None` and then assigning a new node to that variable. That changes a local name and attaches nothing. You need the parent in hand.
- Forgetting the empty tree: there's no parent, so return the new node.
- Returning the node you stopped at instead of the root.
== follow
Numbers often arrive already sorted. What goes wrong, and what can you do?
Each new number becomes the right child of the last one, so the tree turns into a chain and each insert costs O(n). A balanced search tree, such as an AVL or red-black tree, rearranges a few nodes after an insert to keep the height at O(log n).
== draw
T = [50, 30, 70, 20, 40, None, None]
number = 60
show(4, tree(T), vars(number=number), note="Start at the root. Each comparison will rule out one whole side.")
i = 0
while True:
    v = T[i]
    left = number < v
    child = 2 * i + (1 if left else 2)
    show(6, tree(T, hi=v), vars(number=number, at=v), note=f"{number} is {'smaller' if left else 'larger'} than {v}, so it can only go {'left' if left else 'right'}.", ask=(f"Which way from {v}?", ["left", "right"] if left else ["right", "left"]))
    other = 2 * i + (2 if left else 1)
    gone, q = [], [other]
    while q:
        k = q.pop()
        if k < len(T) and T[k] is not None:
            gone.append(T[k])
            q += [2 * k + 1, 2 * k + 2]
    if child >= len(T) or T[child] is None:
        show(8, tree(T, hi=v, dim=gone), vars(child="missing"), note=f"{v} has no {'left' if left else 'right'} child, so this is the empty place a search for {number} would reach.")
        T[child] = number
        show(9, tree(T, ok=number), vars(added=number), note=f"Attach {number} there as a leaf. No existing node has moved.")
        break
    show(11, tree(T, hi=T[child], dim=gone), vars(child=T[child]), note=f"The child {T[child]} exists, so step down to it. The faded side can't hold {number}.")
    i = child
show(12, tree(T, ok=[50, 70, 60]), note="Return the root. Only the three nodes on this path were involved.")
