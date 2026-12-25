---
title: The branching orchard
pattern: Interval and state DP
level: 2
core: no
lesson: dsa/dp-states
sig: harvest(root:Tree)->int
time: O(n)
space: O(h)
decoys: O(n²), O(2ⁿ), O(n log n)
limits: up to 2,000 trees; no path down from the first tree is longer than 1,000 trees
---
An orchard's fruit trees are joined by irrigation pipes that branch like a binary tree: each tree feeds at most two others. Each value is the number of fruit on that tree.

This season, two trees joined by a pipe must not both be picked, so that one of them can seed the other. You may pick any other set of trees.

Return the most fruit you can pick. Counts are never negative. An empty orchard gives `0`.
== cases
[2, 9, 8] => 17
[10, 1, 1] => 10
[] => 0
[4, 1, null, 1, null, 7] => 11
[7] => 7
[3, 4, 5, 6, 2] => 13
[1, 10, null, 2, 3] => 10
[5, 5, 5, 5, 5, 5, 5] => 25
== notes
Skip the first tree and pick both trees it feeds.
The first tree alone beats the two below it.
There is nothing to pick.
== hint
Stand at one tree. If you pick it, what's forbidden below? If you don't, what's still allowed?
== hint
Each branch needs to report two answers: the best if its top tree is picked, and the best if it isn't. The parent can't work from a single number.
== hint
Visit children before parents. `take` is this tree's fruit plus both children's `skip`. `skip` is, for each child on its own, the larger of its two answers.
== solution
def harvest(root):
    def visit(node):
        if node is None:
            return 0, 0
        lt, ls = visit(node.left)
        rt, rs = visit(node.right)
        take = node.val + ls + rs
        skip = max(lt, ls) + max(rt, rs)
        return take, skip
    return max(visit(root))
== brute
def harvest(root):
    values, pipes = [], []
    todo = [(root, None)]
    while todo:
        node, parent = todo.pop()
        if node is None:
            continue
        me = len(values)
        values.append(node.val)
        if parent is not None:
            pipes.append((parent, me))
        todo += [(node.left, me), (node.right, me)]
    best = 0
    for pick in range(1 << len(values)):
        if all(not (pick >> a & 1 and pick >> b & 1) for a, b in pipes):
            best = max(best, sum(v for i, v in enumerate(values) if pick >> i & 1))
    return best
== wrong
def harvest(root):
    sums = [0, 0]
    def visit(node, depth):
        if node:
            sums[depth % 2] += node.val
            visit(node.left, depth + 1)
            visit(node.right, depth + 1)
    visit(root, 0)
    return max(sums)
== gen
def gen(rng, n):
    if n == 0:
        return [[]]
    out, open_places, i = [rng.randint(0, 9)], 2, 1
    while i < n and open_places:
        if rng.random() < 0.3 and open_places > 1:
            out.append(None)
        else:
            out.append(rng.randint(0, 9))
            open_places += 2
            i += 1
        open_places -= 1
    while out[-1] is None:
        out.pop()
    return [out]
def big(rng):
    out = [1]
    for _ in range(999):
        out += [rng.randint(1, 100), None]
    return [out[:-1]]
== slow
def harvest(root):
    def best(node):
        if node is None:
            return 0
        with_it = node.val
        for child in (node.left, node.right):
            if child:
                with_it += best(child.left) + best(child.right)
        return max(with_it, best(node.left) + best(node.right))
    return best(root)
== approach
The direct recursion says: pick this tree and jump to its grandchildren, or skip it and go to its children. It's correct, but the grandchildren are solved twice, once through the jump and again when the child asks for them. On a long chain the calls grow like the Fibonacci numbers.

The parent needs only one extra fact about a child: what the branch is worth **without** the child's own tree. So let every branch return a pair, and no jump is needed.

1. An empty branch returns `(0, 0)`.
2. Solve the left and right branches first.
3. `take` is this tree's fruit plus both children's `skip` values, since a picked tree rules out its children.
4. `skip` adds, for each child, the larger of its two values. Skipping this tree doesn't force the children to be picked.
5. At the top, return the larger of the pair.

This is right because the two branches share no pipe except through this tree. Once you've decided about this tree, each branch can be optimised on its own.

Every tree is visited once, so O(n) time. The only memory is the call stack, one frame per level, O(h) for height `h`.
== pitfalls
**Picking every other level.** In `[4, 1, null, 1, null, 7]` the best is the top and the bottom, 11, which is two levels with a gap of two between them.

**Forcing children to be picked when the parent is skipped.** In `[1, 10, null, 2, 3]`, `skip` at the top must be free to use whichever is larger below.

**Taking the biggest tree first.** In `[2, 9, 8]` it happens to work, but a large middle tree can block two neighbours that add up to more.
== follow
Also return which trees to pick.
Keep both numbers for every node, for example in a dictionary. Then walk down from the top: pick a tree if its parent wasn't picked and its `take` is larger than its `skip`. That adds O(n) memory and one more pass.
== draw
v = [5, 9, 2, 4, 3, None, 8]
sub, done = {}, []
def pic(at=None):
    return tree(v, by="index", hi=at, ok=done, sub=sub)
show(10, pic(), note="Under each tree we'll write `take / skip`. Children are solved before parents.")
def visit(i):
    if i >= len(v) or v[i] is None:
        return 0, 0
    lt, ls = visit(2 * i + 1)
    rt, rs = visit(2 * i + 2)
    take, skip = v[i] + ls + rs, max(lt, ls) + max(rt, rs)
    sub[i] = f"{take} / {skip}"
    if i == 1:
        show(7, pic(i), note=f"Tree 9 sits above 4 and 3. Picking it gives {v[i]} plus their `skip` values, which are 0.")
        show(8, pic(i), note=f"Skipping it gives the better of each child: {max(lt, ls)} + {max(rt, rs)} = {skip}.")
    elif i == 0:
        show(7, pic(i), note=f"Picking the top: {v[i]} + {ls} + {rs} = {take}, using only the children's `skip`.", ask=("What is `skip` at the top?", [str(skip), str(lt + rt), str(ls + rs)]))
        show(8, pic(i), note=f"Skipping the top: max({lt}, {ls}) + max({rt}, {rs}) = {skip}.")
    else:
        show(9, pic(i), note=f"Tree {v[i]} reports: {take} if picked, {skip} if not.")
    done.append(i)
    return take, skip
best = max(visit(0))
show(10, pic(), vars(best=best), note=f"The larger of the top's two numbers is the answer: {best}.")
