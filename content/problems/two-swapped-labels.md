---
title: Two swapped labels
pattern: Search trees
level: 3
core: no
lesson: dsa/search-trees
sig: repair(root:Tree)->Tree
time: O(n)
space: O(h)
decoys: O(n²), O(n log n), O(log n)
limits: up to 10,000 shelves; height at most 1,000; labels are all different
---
A library's shelf labels form a binary search tree: smaller labels in the left subtree, larger ones in the right. Someone peeled off **two** labels and stuck each where the other had been. The two shelves can be anywhere in the tree.

Swap the two labels back and return the root. Change only labels: every shelf stays where it is. If the tree is already in order (including an empty tree or a single shelf), return it unchanged. (`h` is the tree's height.)
== cases
[4, 6, 2, 1, 3, 5, 7] => [4, 2, 6, 1, 3, 5, 7]
[2, 3, 1] => [2, 1, 3]
[3, 1, 4, null, null, 2] => [2, 1, 4, null, null, 3]
[] => []
[5] => [5]
[1, 2] => [2, 1]
[4, 2, 6] => [4, 2, 6]
[1, 3, null, null, 2] => [3, 1, null, null, 2]
[50, 80, 70, 20, 40, 60, 30] => [50, 30, 70, 20, 40, 60, 80]
[10, 5, 15, 20, 7, 12, 2] => [10, 5, 15, 2, 7, 12, 20]
== notes
2 and 6 had traded places.
1 and 3 had traded places.
2 and 3 had traded places, though they sit two levels apart.
== hint
In a correct search tree, what do you see when you visit left subtree, node, right subtree? What does one swap do to that sequence?
== hint
A sorted list with two items swapped has one or two places where a number is followed by a smaller one. The too large label is the first number of the first such place. The too small one is the second number of the last such place.
== hint
Walk in order and keep the previous node. At every drop, set the first culprit only if you haven't yet, and always set the second. After the walk, swap their labels.
== solution
def repair(root):
    stack = []
    node = root
    previous = first = second = None
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        if previous and previous.val > node.val:
            if first is None:
                first = previous
            second = node
        previous = node
        node = node.right
    if first:
        first.val, second.val = second.val, first.val
    return root
== brute
def repair(root):
    nodes = []
    def walk(n):
        if n:
            walk(n.left)
            nodes.append(n)
            walk(n.right)
    walk(root)
    for n, v in zip(nodes, sorted(n.val for n in nodes)):
        n.val = v
    return root
== gen
def gen(rng, n):
    xs = rng.sample(range(30), n)
    class N:
        def __init__(s, v):
            s.v, s.l, s.r = v, None, None
    r = N(xs[0])
    for x in xs[1:]:
        c = r
        while True:
            side = "l" if x < c.v else "r"
            if getattr(c, side) is None:
                setattr(c, side, N(x))
                break
            c = getattr(c, side)
    out, q = [], [r]
    while q:
        c = q.pop(0)
        if c is None:
            out.append(None)
            continue
        out.append(c.v)
        q += [c.l, c.r]
    while out[-1] is None:
        out.pop()
    real = [i for i, v in enumerate(out) if v is not None]
    if len(real) > 1 and rng.random() < 0.9:
        i, j = rng.sample(real, 2)
        out[i], out[j] = out[j], out[i]
    return [out]
def big(rng):
    t = list(range(10000))
    it = iter(range(10000))
    def fill(i):
        if i < len(t):
            fill(2 * i + 1)
            t[i] = next(it)
            fill(2 * i + 2)
    fill(0)
    t[-1], t[-2] = t[-2], t[-1]
    return [t]
== slow
def repair(root):
    nodes = []
    def walk(n):
        if n:
            walk(n.left)
            nodes.append(n)
            walk(n.right)
    def sorted_now():
        del nodes[:]
        walk(root)
        return all(a.val < b.val for a, b in zip(nodes, nodes[1:]))
    if sorted_now():
        return root
    every = list(nodes)
    for i, a in enumerate(every):
        for b in every[i + 1:]:
            a.val, b.val = b.val, a.val
            if sorted_now():
                return root
            a.val, b.val = b.val, a.val
    return root
== wrong
def repair(root):
    stack = []
    node = root
    previous = first = second = None
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        if previous and previous.val > node.val and first is None:
            first, second = previous, node
        previous = node
        node = node.right
    if first:
        first.val, second.val = second.val, first.val
    return root
== approach
A direct idea is to try swapping each pair of shelves and check whether the tree is now ordered. There are about n² pairs and each check reads the whole tree, the same order comparisons over and over.

Look at one walk instead. Visiting left subtree, node, right subtree (**in order**) reads a correct search tree from smallest to largest. So a damaged one reads as a sorted list with two items swapped, and you only have to repair that list.

Take `1 2 3 4 5 6` and swap 2 with 5: `1 5 3 4 2 6`. There are two **drops**, places where a number is followed by a smaller one: `5 3` and `4 2`. The label that's too large arrives early, so it's the first number of the first drop. The too small one arrives late, so it's the second number of the last drop. If the swapped labels were neighbours, `1 3 2 4`, there is one drop and it holds both.

1. Walk in order with your own stack, remembering the previous node.
2. At a drop, keep `previous` as the first culprit if there's none yet.
3. At every drop, set `node` as the second.
4. Swap the two nodes' labels.

One walk is O(n). Only the stack and three references are kept, so O(h) space.
== pitfalls
- Stopping at the first drop. In `[4, 6, 2, 1, 3, 5, 7]` the in-order list is `1 6 3 4 5 2 7`, and the second culprit is in the second drop.
- Expecting two drops every time. In `[1, 2]` the labels are neighbours in order, so there's only one.
- Updating the first culprit at the second drop. It would then point at 5 instead of 6 in the example above.
- Comparing only parents and children. A label can be wrong for an ancestor far above and fine next to its parent.
== follow
Can you do it with O(1) extra space?
Yes, with Morris traversal. Before going left, it temporarily points the rightmost node of the left subtree back to the current node, so it can return without a stack, and it removes that link on the second visit. The drop detection stays the same, the time is still O(n), and you must finish the walk so that every temporary link is removed.
== draw
T = [4, 6, 2, 1, 3, 5, 7]
order = []
def walk(i):
    if i < len(T):
        walk(2 * i + 1)
        order.append(T[i])
        walk(2 * i + 2)
walk(0)
show(1, tree(T), note="Two labels are swapped. Read the tree in order and see where the numbers stop rising.")
first = second = None
prev = None
for k, v in enumerate(order):
    drop = prev is not None and prev > v
    seen = array(order[:k + 1], name="in order", hi=[k - 1, k] if drop else k)
    if not drop:
        show(14, tree(T, hi=v, bad=[x for x in (first, second) if x]), seen, vars(first=first, second=second), note=f"Visit {v}. " + ("It's the first one, so there's nothing to compare." if prev is None else f"It's larger than {prev}, as it should be."))
    else:
        had = first
        if first is None:
            first = prev
        second = v
        show(13, tree(T, hi=v, bad=[first, second]), seen, vars(first=first, second=second), note=(f"**Drop**: {prev} is followed by {v}. Keep {prev} as the first culprit and {v} as the second, for now." if had is None else f"A second drop: {prev} is followed by {v}. The first culprit stays, and the second moves to {v}."), ask=("What becomes the second culprit?", [str(v), str(prev)]))
    prev = v
i, j = T.index(first), T.index(second)
T[i], T[j] = T[j], T[i]
show(17, tree(T, ok=[first, second]), vars(swapped=f"{first} and {second}"), note=f"Swap the labels of the two culprits. The walk now reads 1 to 7.")
