---
title: Level enough to hang
pattern: Trees
level: 2
core: yes
lesson: dsa/trees
sig: balanced(root:Tree)->bool
time: O(n)
space: O(h)
decoys: O(n²), O(n log n), O(log n)
limits: 0 to 1,000 junctions; numbers may repeat
---
A shelving unit is built as a tree: each junction can carry a left arm and a right arm, each ending in another junction. The height of a side is the number of junctions on its longest way down, and 0 if the arm is missing.

The unit is safe to hang if, at **every** junction, the two sides differ in height by at most 1. Return true if it is, false otherwise. An empty unit is safe. The numbers are part labels and don't affect the answer.

(The tree is written row by row, with `null` for a missing arm.)
== cases
[1, 2, 3, 4] => true
[1, 2, null, 3] => false
[] => true
[1, 2, 3, 4, null, null, 5, 6, null, null, 7]
[1, 2, 3, 4, 5, 6, null, 8]
[1, null, 2, null, 3]
[1, 2, 3, 4, null, 5, 6, 7]
== notes
The sides of the top junction have heights 2 and 1.
The top junction has height 2 on the left and nothing on the right.
There's no junction that could be uneven.
== hint
The top junction's two sides are equally tall. Is that enough to hang the unit? Draw a shape that says no.
== hint
Every junction needs the heights of its own two sides, and those heights are built from the ones further down. One walk from the bottom up can measure and check at once.
== hint
Let the function report the height of what it's given, with one special value meaning "already uneven somewhere below". Pass that value straight up.
== solution
def balanced(root):
    def height(node):
        if not node:
            return 0
        left = height(node.left)
        if left < 0:
            return -1
        right = height(node.right)
        if right < 0 or abs(left - right) > 1:
            return -1
        return 1 + max(left, right)

    return height(root) >= 0
== brute
def balanced(root):
    def rows(n):
        count, row = 0, [n] if n else []
        while row:
            count += 1
            row = [c for x in row for c in (x.left, x.right) if c]
        return count
    todo = [root] if root else []
    while todo:
        x = todo.pop()
        if abs(rows(x.left) - rows(x.right)) > 1:
            return False
        todo += [c for c in (x.left, x.right) if c]
    return True
== gen
def gen(rng, n):
    size = rng.randint(0, n + 2); kids = [[None, None] for _ in range(size)]; depth = [0] * size; free = [(0, 0), (0, 1)]
    for i in range(1, size):
        k = min(range(len(free)), key=lambda j: depth[free[j][0]] + rng.random() * 2.5); p, s = free.pop(k); kids[p][s] = i; depth[i] = depth[p] + 1; free += [(i, 0), (i, 1)]
    out, q = [], [0] if size else []
    for x in q:
        if x is None: out.append(None); continue
        out.append(rng.randint(0, 9)); q += kids[x]
    while out and out[-1] is None: out.pop()
    return [out]
== wrong
def balanced(root):
    def height(n):
        return 1 + max(height(n.left), height(n.right)) if n else 0
    return not root or abs(height(root.left) - height(root.right)) <= 1
== approach
The first version most people write checks each junction separately: measure the left side, measure the right side, compare, then do the same for both children. Measuring the top junction's sides already visits every junction below. Checking the children visits them all again, one level lower, and so on down. On a safe unit with n junctions that's about n log n visits.

But a height is computed **from the heights below it**. While measuring, each junction briefly has both numbers, and that's the moment to check it.

1. A missing arm has height 0.
2. Measure the left side. If it reports trouble, pass the trouble on.
3. Measure the right side.
4. If the right side reports trouble, or the two differ by 2 or more, report trouble.
5. Otherwise report 1 plus the taller side.

Trouble is written as -1, which no real height can be, so one return value carries both facts. One bad junction makes the whole answer false, so passing it straight up is right, and the other side needn't be measured.

Each junction is visited at most once: O(n). Only the calls along one path wait at a time, so the space is O(h).
== pitfalls
- Checking only the top junction. `[1, 2, 3, 4, null, null, 5, 6, null, null, 7]` has equal sides at the top and uneven ones below.
- Comparing the sides without testing for -1 first. In `[1, 2, null, 3, null, 4]` the top sees -1 and 0, which differ by 1, and answers true.
- Requiring equal heights. `[1, 2]` differs by 1 and is safe.
- Returning the height itself as the answer. An empty unit has height 0, which reads as false, but `[]` is safe.
== follow
Which junction is the problem? Return the label of a deepest uneven one.
The walk has to continue past trouble, so return the real height always and record separately. At each junction, if the sides differ by more than 1, compare its depth with the deepest offender so far and keep the deeper one. It's still one visit per junction.
== draw
t = [1, 2, 3, 4, None, 5, 6, 7]
done, sub = [], {}
def here(i): return i < len(t) and t[i] is not None
def pic(i=None, bad=None): return tree(t, hi=t[i] if i is not None else None, ok=done, bad=bad, sub=sub)
show(14, pic(), note="Each junction will report a height to the one above, or -1 for trouble.")
def height(i):
    if not here(i):
        return 0
    show(5, pic(i), note=f"At {t[i]}: measure the left side first.")
    left = height(2 * i + 1)
    if left < 0:
        sub[t[i]] = -1
        show(7, pic(i, bad=[2]), vars(left=left), note=f"The left side of {t[i]} reported trouble. Pass it up without looking at the right side.")
        return -1
    right = height(2 * i + 2)
    if right < 0 or abs(left - right) > 1:
        sub[t[i]] = -1
        show(10, pic(i, bad=[t[i]]), vars(left=left, right=right), note=f"At {t[i]} the sides are {left} and {right}. They differ by {left - right}, so report -1.")
        return -1
    done.append(t[i]); sub[t[i]] = 1 + max(left, right)
    ask = ("Junction 2 has this side of height 2 on the left and no right arm. What does 2 report?", ["-1", "3", "2"]) if t[i] == 4 else None
    show(11, pic(i), vars(left=left, right=right), note=f"At {t[i]} the sides are {left} and {right}, close enough. Its height is {1 + max(left, right)}.", ask=ask)
    return sub[t[i]]
height(0)
show(14, pic(bad=[2]), note="The top received -1, so the answer is false. The junctions 3, 5 and 6 were never needed.")
