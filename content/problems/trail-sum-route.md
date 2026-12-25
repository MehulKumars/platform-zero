---
title: The exact-length trail
pattern: Trees
level: 2
core: yes
lesson: dsa/trees
sig: has_trail(root:Tree, d:int)->bool
time: O(n)
space: O(h)
decoys: O(n²), O(n log n), O(h)
limits: up to 10,000 junctions; height at most 1,000; distances from 0 to 1,000; 0 ≤ d ≤ 1,000,000
---
A forest park's paths start at the gate and only ever fork, so they form a binary tree. Each junction stores the metres of path walked to reach it from the junction before. The gate's number is the walk in from the car park.

A **trail** starts at the gate and ends at a **dead end**, a junction with no paths leading on. Return `true` if some trail's distances add up to exactly `d`, and `false` otherwise. A park with no junctions has no trail, so the answer is `false`, even for `d = 0`. (`h` is the tree's height.)
== cases
[0, 3, 5, 4, 2, null, 6], 7 => true
[0, 3, 5, 4, 2, null, 6], 3 => false
[], 0 => false
[5], 5 => true
[5], 0 => false
[1, 2], 1 => false
[0, 0, 0], 0 => true
[2, null, 3, null, 4], 9 => true
[2, null, 3, null, 4], 5 => false
[1, 2, 3], 4 => true
== notes
Gate, 3, 4 adds up to 7 and ends at a dead end.
The junction after the first 3 metres has paths leading on, so stopping there isn't a trail.
There are no junctions, so there are no trails.
== hint
You've walked the gate's metres and stepped into one of its forks. What smaller question is left to ask about that side?
== hint
"Is there a trail of length d from here" is the same as "is there a trail of length d minus this junction's distance from one of its children". Only a dead end can answer yes on its own.
== hint
Pass down one number, the metres still needed. At a dead end, compare it with that junction's distance. At a fork, ask both sides and accept either.
== solution
def has_trail(root, d):
    if root is None:
        return False
    rest = d - root.val
    if root.left is None and root.right is None:
        return rest == 0
    return has_trail(root.left, rest) or has_trail(root.right, rest)
== brute
def has_trail(root, d):
    totals = []
    todo = [(root, [])] if root else []
    while todo:
        node, path = todo.pop()
        path = path + [node.val]
        kids = [c for c in (node.left, node.right) if c]
        if not kids:
            totals.append(sum(path))
        todo += [(c, path) for c in kids]
    return d in totals
== gen
def gen(rng, n):
    t = [rng.randint(0, 3)]
    alive = 1
    while len(t) < n * 2 and alive:
        kids = [rng.randint(0, 3) if rng.random() < 0.55 else None for _ in range(2)]
        alive += sum(k is not None for k in kids) - 1
        t += kids
    while t and t[-1] is None:
        t.pop()
    if rng.random() < 0.1:
        t = []
    return [t, rng.randint(0, 3 + n)]
def big(rng):
    spine = [1]
    for _ in range(900):
        spine += [None, 1]
    return [spine + [1] * 9000, 1000000]
== wrong
def has_trail(root, d):
    if root is None:
        return d == 0
    return has_trail(root.left, d - root.val) or has_trail(root.right, d - root.val)
== wrong
def has_trail(root, d):
    if root is None:
        return False
    if d == root.val:
        return True
    return has_trail(root.left, d - root.val) or has_trail(root.right, d - root.val)
== approach
The first idea is usually to collect every trail: walk down, keep the list of distances, and at each dead end add the list up. That does the same work twice. Two trails that share their first 900 metres add those metres up again for each of them, and copy them too.

The shared part only needs to be handled once, on the way down. When you stand at a junction, everything above it is already decided, and all that matters about it is one number: **how many metres are still needed**. Subtract this junction's distance and hand the result to the children.

That works because a trail through a child is this junction's distance followed by a trail from the child. So the total is `d` exactly when the child's part is `d` minus this distance.

1. No junction: there's no trail here, so say no.
2. Subtract this junction's distance from the number you were given.
3. At a dead end (no children), say yes if nothing is left over.
4. Otherwise ask the left side, then the right. One yes is enough.

Every junction is visited at most once with one subtraction, so the time is O(n). The only memory is the chain of unfinished calls, one per level, so O(h).
== pitfalls
- Saying yes at an empty child when nothing is left. In `[1, 2]` with `d = 1`, the gate's missing right child would answer yes, but the gate isn't a dead end. The only trail is 1 + 2.
- Stopping as soon as the total is reached, at a junction with paths leading on. It gives the same wrong answer on the same input.
- Returning `true` for an empty park with `d = 0`. There's no trail to add up.
- Forgetting zero distances. In `[0, 0, 0]` with `d = 0` the answer is yes, but only at a dead end.
== follow
Return the distances along every trail that adds up to d, not only whether one exists.
Carry a list of the distances walked so far: append on the way in, pop on the way out. At a dead end with nothing left over, save a copy of the list. The walk is still O(n), and copying the answers costs O(h) for each trail found.
== draw
T = [0, 3, 5, 4, 2, None, 6]
d = 11
done = []
def walk(i, left):
    if i >= len(T) or T[i] is None:
        show(2, tree(T, hi=done and [done[-1]], dim=done, by="index"), vars(still_needed=left), note="This side has no junction, so it holds no trail.")
        return False
    rest = left - T[i]
    leaf = all(c >= len(T) or T[c] is None for c in (2 * i + 1, 2 * i + 2))
    show(4, tree(T, hi=i, dim=done, by="index"), vars(still_needed=left, rest=rest), note=f"This junction adds {T[i]}. {left} − {T[i]} leaves **{rest}** to find below it.")
    if leaf:
        done.append(i)
        show(6, tree(T, ok=i if rest == 0 else None, bad=i if rest else None, dim=done[:-1], by="index"), vars(rest=rest), note=("A dead end with nothing left over, so this trail adds up exactly." if rest == 0 else f"A dead end with {rest} left over. A trail can't go further, so this one fails."), ask=("What does this dead end report?", ["yes", "no"] if rest == 0 else ["no", "yes"]))
        return rest == 0
    ok = walk(2 * i + 1, rest) or walk(2 * i + 2, rest)
    done.append(i)
    return ok
show(1, tree(T), vars(d=d), note="Is there a gate to dead end trail of exactly 11 metres? We pass down the metres still needed.")
walk(0, d)
show(7, tree(T, ok=[0, 2, 6]), vars(answer=True), note="One side said yes, so every `or` above it is yes: 0 + 5 + 6 = 11.")
