---
title: Is the filing tree in order?
pattern: Search trees
level: 2
core: yes
lesson: dsa/search-trees
sig: is_ordered(root:Tree)->bool
time: O(n)
space: O(h)
decoys: O(n²), O(n log n), O(log n)
limits: up to 40,000 nodes; height at most 1,000; numbers from -1,000,000,000 to 1,000,000,000
---
An archive files folders in a binary tree and searches it by going left for smaller numbers and right for larger ones. After a careless reshuffle, searches started missing folders.

Return `true` if the tree is properly ordered: for **every** node, all numbers in its whole left subtree are smaller than it, and all numbers in its whole right subtree are larger. A number that appears twice makes the tree wrong. An empty tree is in order, so return `true`. (`h` is the tree's height.)
== cases
[20, 10, 30, 5, 15] => true
[20, 10, 30, 5, 25] => false
[] => true
[7] => true
[2, 2] => false
[2, null, 2] => false
[10, 5, 15, null, null, 6, 20] => false
[0, -5, 5] => true
[5, 1, 4, null, null, 3, 6] => false
[1, null, 2, null, 3] => true
[3, null, 9, 1] => false
[1000000000, -1000000000] => true
== notes
Every node's subtrees are on the correct side of it.
25 is a fine right child for 10, but it's in the left subtree of 20 and is larger than 20.
There's nothing out of place.
== hint
Is it enough to compare each node with its two children? Look for a folder that's fine next to its parent and still wrong.
== hint
Every step down adds a promise. Going left of 20 means everything below stays under 20, however deep it is.
== hint
Pass two numbers down with each call, the lower and upper limit. A node must lie strictly between them. Going left it becomes the upper limit, going right the lower one.
== solution
def is_ordered(root):
    def check(node, low, high):
        if node is None:
            return True
        if not low < node.val < high:
            return False
        return check(node.left, low, node.val) and check(node.right, node.val, high)

    return check(root, float("-inf"), float("inf"))
== brute
def is_ordered(root):
    out = []
    def walk(n):
        if n:
            walk(n.left)
            out.append(n.val)
            walk(n.right)
    walk(root)
    return out == sorted(set(out))
== gen
def gen(rng, n):
    xs = rng.sample(range(-12, 20), n)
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
    if rng.random() < 0.5:
        i, j = rng.choice(real), rng.choice(real)
        if rng.random() < 0.5:
            out[i], out[j] = out[j], out[i]
        else:
            out[i] = out[j]
    return [out]
def big(rng):
    spine = [0]
    for i in range(1, 900):
        spine += [None, i]
    vals = list(range(900, 33900))
    bushy = [0] * len(vals)
    it = iter(vals)
    def fill(i):
        if i < len(bushy):
            fill(2 * i + 1)
            bushy[i] = next(it)
            fill(2 * i + 2)
    fill(0)
    return [spine + [None] + bushy]
== slow
def is_ordered(root):
    def values(n):
        return [] if n is None else values(n.left) + [n.val] + values(n.right)
    if root is None:
        return True
    if any(v >= root.val for v in values(root.left)) or any(v <= root.val for v in values(root.right)):
        return False
    return is_ordered(root.left) and is_ordered(root.right)
== wrong
def is_ordered(root):
    if root is None:
        return True
    if root.left and root.left.val >= root.val:
        return False
    if root.right and root.right.val <= root.val:
        return False
    return is_ordered(root.left) and is_ordered(root.right)
== approach
The first try compares each node with its two children. It passes `[20, 10, 30, 5, 25]`, which is wrong: 25 sits left of 20. The rule is about whole subtrees.

The honest fix checks, at every node, the largest number on the left and the smallest on the right. That's correct, but it reads each subtree again for every node above it, which is O(n · h).

Look at it from the node below. What must 25 satisfy? It went **left** at 20, so it has to be under 20. It went **right** at 10, so it has to be over 10. Each ancestor gives one limit, and only the tightest lower and upper limits matter. Those two numbers can be handed down instead of looked up.

1. Start with limits of minus and plus infinity.
2. An empty place is fine.
3. The node must be strictly between `low` and `high`.
4. Check the left with `high` replaced by this number, and the right with `low` replaced by it.

This is the whole rule: a node is compared with every ancestor's limit that could matter. The newest limit is always the tightest, because the node passed the older ones itself.

One visit per node gives O(n) time, and the recursion is O(h) deep.
== pitfalls
- Comparing only parent and child. `[10, 5, 15, null, null, 6, 20]` looks fine pair by pair, but 6 is right of 10.
- Allowing equal numbers. `[2, 2]` must be `false`, so both comparisons are strict.
- Starting the limits at 0, or at the smallest and largest allowed values. Then a tree holding `-1000000000` fails a strict comparison. Use infinities or "no limit".
- Ignoring the answer of one side. Both calls must be true.
== follow
Can you check it without passing limits?
Visit the tree in order: left subtree, node, right subtree. An ordered tree gives strictly increasing numbers, so keep the previous number and return false as soon as one isn't larger. It's the same O(n) time and O(h) space.
== draw
T = [20, 10, 30, 5, 25, None, None]
show(9, tree(T), note="Each call gets the open range its number must lie in. The root may be anything.")
seen = []
def check(i, low, high):
    if i >= len(T) or T[i] is None:
        return True
    v = T[i]
    good = low < v < high
    show(5, tree(T, hi=v, ok=seen), vars(low=low, high=high, value=v), note=f"{v} must lie between {vars(x=low)['v'][0][1]} and {vars(x=high)['v'][0][1]}. " + ("It does." if good else "It doesn't."), ask=(f"Is {v} allowed here?", ["yes", "no"] if good else ["no", "yes"]) if v in (5, 25) else None)
    if not good:
        show(6, tree(T, bad=v, ok=seen), vars(answer=False), note=f"{v} is a fine right child of 10, but it's in the left subtree of 20. The limit from two levels up catches it.")
        return False
    seen.append(v)
    show(7, tree(T, hi=v, ok=seen), vars(left_range=f"{vars(x=low)['v'][0][1]} to {v}", right_range=f"{v} to {vars(x=high)['v'][0][1]}"), note=f"Below {v}, the left side gets {v} as its new upper limit and the right side gets it as its new lower limit.")
    return check(2 * i + 1, low, v) and check(2 * i + 2, v, high)
check(0, float("-inf"), float("inf"))
