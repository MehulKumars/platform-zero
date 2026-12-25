---
title: The richest route through the caves
pattern: Trees
level: 3
core: yes
lesson: dsa/trees
sig: best_route(root:Tree)->int
time: O(n)
space: O(h)
decoys: O(n²), O(n log n), O(log n)
limits: up to 40,000 caves; height at most 1,000; scores from -1,000 to 1,000
---
In a game, caves are joined by tunnels in the shape of a binary tree, and each cave has a score, which may be negative (a trap).

A **route** starts at any cave, follows tunnels and ends at any cave, without visiting a cave twice. It may go up towards the root and then down again, and it need not pass through the root. It must contain at least one cave. Return the largest total score of a route. If there are no caves at all, return `0`. (`h` is the tree's height.)
== cases
[-10, 9, 20, null, null, 15, 7] => 42
[5, -2, 4] => 9
[-3, -8, -1] => -1
[] => 0
[7] => 7
[2, -1] => 2
[1, 2, 3] => 6
[-5, 4, 6] => 6
[10, 2, null, 20, 1] => 32
[1, 5, -9, 4, 4] => 13
== notes
The route 15, 20, 7 stays below the root: going up to -10 would only lose points.
The route 5, 4 is worth 9. Adding the -2 side would lower it.
Every cave is a trap, so the best route is the single least bad one.
== hint
Every route has one highest cave. Standing at that cave, what can the route look like below you?
== hint
From its highest cave a route goes down at most once on the left and once on the right. Each arm is the best downward walk from a child, and an arm worth less than zero is better left off.
== hint
Make the function return the best downward gain, which a parent can extend. Separately, at each cave, record left arm + cave + right arm if it beats the best so far.
== solution
def best_route(root):
    if root is None:
        return 0
    best = root.val

    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        best = max(best, left + node.val + right)
        return node.val + max(left, right)

    gain(root)
    return best
== brute
def best_route(root):
    if root is None:
        return 0
    nodes, edges = [], {}
    todo = [root]
    while todo:
        n = todo.pop()
        nodes.append(n)
        edges.setdefault(id(n), [])
        for c in (n.left, n.right):
            if c:
                edges[id(n)].append(c)
                edges.setdefault(id(c), []).append(n)
                todo.append(c)
    best = root.val
    for start in nodes:
        walk = [(start, None, start.val)]
        while walk:
            n, came, total = walk.pop()
            best = max(best, total)
            walk += [(m, n, total + m.val) for m in edges[id(n)] if m is not came]
    return best
== gen
def gen(rng, n):
    low = rng.choice([-9, -9, -9, 1])
    high = 9 if low == 1 else rng.choice([-1, 9, 9])
    t = [rng.randint(low, high)]
    alive = 1
    while len(t) < n * 2 and alive:
        kids = [rng.randint(low, high) if rng.random() < 0.6 else None for _ in range(2)]
        alive += sum(k is not None for k in kids) - 1
        t += kids
    while t and t[-1] is None:
        t.pop()
    if rng.random() < 0.05:
        t = []
    return [t]
def big(rng):
    spine = [1]
    for _ in range(899):
        spine += [None, 1]
    bushy = [rng.randint(-20, 30) for _ in range(34000)]
    return [spine + [None, 1] + bushy[1:]]
== slow
def best_route(root):
    def down(node):
        if node is None:
            return 0
        return max(0, node.val + max(down(node.left), down(node.right)))
    def through(node):
        if node is None:
            return -10**9
        here = node.val + down(node.left) + down(node.right)
        return max(here, through(node.left), through(node.right))
    return through(root) if root else 0
== wrong
def best_route(root):
    best = 0
    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        best = max(best, left + node.val + right)
        return node.val + max(left, right)
    gain(root)
    return best
== wrong
def best_route(root):
    if root is None:
        return 0
    best = root.val
    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        total = left + node.val + right
        best = max(best, total)
        return total
    gain(root)
    return best
== approach
Sort the routes by their **highest cave**. Every route has exactly one. From there it goes down at most one path on the left and at most one on the right.

The first solution follows that directly: visit every cave, work out the best downward walk into each child, and add them up. But working out a downward walk visits the whole subtree, and the same subtree is walked again for its parent, its grandparent and so on. That's O(n · h).

The repeated part is the downward walk, and a cave can build its own from its children's: its score plus the better child's walk, or nothing extra if both lose points. So each subtree needs to be visited once, if it **reports** that number upwards.

Two different numbers appear at each cave:

1. The **arms**: each child's reported gain, raised to 0 when negative, since a route may stop before going there.
2. The **route that turns here**: left arm + this cave + right arm. Compare it with the best so far. A parent can't extend it, because that would visit this cave twice.
3. The **report**: this cave + the longer arm only.

Start the best at the root's score, not 0, so that all-negative caves work. Each cave is handled once, O(n) time, with O(h) unfinished calls.
== pitfalls
- Starting the best at 0. For `[-3, -8, -1]` the answer is -1, because a route must contain a cave.
- Returning the forked total to the parent. In `[1, 5, -9, 4, 4]` the cave 5 would report 13, but a route coming from above can use only one of its two 4s, so it reports 9.
- Dropping the cave's own score when it's negative. A trap between two rich arms still has to be walked through: only **arms** can be left off.
- Calling the gain function afresh at every cave. It's correct and O(n · h).
== follow
Also return the caves on the best route, in order.
Let each call return its gain together with the list behind it, and keep the best route's list next to the best score. Copying lists costs extra, so a leaner way is to store at each cave which child its arm chose, remember the cave where the best route turns, and then follow the choices down on both sides.
== draw
T = [-10, 9, 20, None, None, 15, 7]
best = T[0]
gains = {}
def gain(i):
    global best
    if i >= len(T) or T[i] is None:
        return 0
    v = T[i]
    l = max(0, gain(2 * i + 1))
    r = max(0, gain(2 * i + 2))
    total = l + v + r
    better = total > best
    show(12, tree(T, hi=v, sub=gains), vars(left=l, right=r, turns_here=total, best=best), note=f"A route whose highest cave is {v} is worth {l} + ({v}) + {r} = **{total}**. " + (f"That beats {best}." if better else f"The best stays {best}."), ask=("What does cave 20 report to its parent?", ["35", "42"]) if v == 20 else (("Is a route turning at -10 the new best?", ["no", "yes"]) if i == 0 else None))
    best = max(best, total)
    gains[v] = v + max(l, r)
    show(13, tree(T, hi=v, sub=gains), vars(reports=v + max(l, r), best=best), note=f"Upwards it reports one arm only: {v} + {max(l, r)} = {v + max(l, r)}.")
    return gains[v]
show(4, tree(T), vars(best=best), note="The best starts at the root's score, so it's a real route even if every cave is a trap.")
gain(0)
show(16, tree(T, ok=[15, 20, 7], sub=gains), vars(best=best), note="The best route is 15, 20, 7. It turns at 20 and never touches the root.")
