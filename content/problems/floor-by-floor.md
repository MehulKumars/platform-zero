---
title: Floor by floor
pattern: Trees
level: 1
core: yes
lesson: dsa/trees
sig: floors(root:Tree)->int[][]
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(log n)
limits: up to 1,000 nodes
---
An office tree has one person at the top, and everyone has at most two direct reports, a left one and a right one. Each node holds a badge number, and numbers may repeat.

Return the values level by level, from top to bottom, each level as its own list, from left to right. A missing report leaves no gap or placeholder in its level. An empty tree has no levels, so return `[]`.

The tree is written row by row, with `null` for a missing child.
== cases
[3, 9, 20, null, null, 15, 7] => [[3], [9, 20], [15, 7]]
[] => []
[1] => [[1]]
[1, 2, 3, 4, null, null, 5]
[1, null, 2, 3]
== notes
The top, then the two below, then the two under 20.
Nobody, so no levels at all.
One person makes one level with one number.
== hint
You've written down one whole level, in order. Where are all the people of the next level?
== hint
The next level is the children of this level, taken from left to right, and nothing else. So one level is all you need to produce the next.
== hint
Keep a list of the nodes on the current level. Record their values, then build the list of their existing children, left before right. Stop when that list is empty.
== solution
def floors(root):
    out = []
    level = [root] if root else []
    while level:
        out.append([n.val for n in level])
        level = [c for n in level for c in (n.left, n.right) if c]
    return out
== brute
def floors(root):
    out = []
    def go(n, d):
        if n:
            if d == len(out): out.append([])
            out[d].append(n.val); go(n.left, d + 1); go(n.right, d + 1)
    go(root, 0); return out
== gen
def gen(rng, n):
    if n == 1: return [[]]
    t = [rng.randint(0, 9)]; alive = 1
    while len(t) < n * 2 and alive:
        kids = [rng.randint(0, 9) if rng.random() < 0.65 else None for _ in range(2)]; alive += sum(k is not None for k in kids) - 1; t += kids
    while t and t[-1] is None: t.pop()
    return [t]
== approach
A natural first version finds the height of the tree, then for each depth walks down from the top and collects the nodes at that depth. To reach level 10 it passes through levels 1 to 9 again, after passing through them for level 9. On a tree that's one long chain, that's about n²/2 visits.

The repeat comes from starting at the top every time. When you finish a level you're holding exactly the nodes you need: the next level consists of their children.

1. The first level is the root alone, or nothing for an empty tree.
2. Record the values of the current level.
3. Make the next level: go through the current one from left to right, adding each node's left child and then its right child, if it has them.
4. Repeat until a level is empty.

The order is right because if one parent stands left of another, all its children stand left of the other's children. So a level in order produces the next level in order.

Each node is put into one level list and read once: O(n). Two neighbouring levels are held at a time, and a level can contain about half of all nodes, so the space is O(n).
== pitfalls
- Returning `[[]]` for an empty tree. `[]` has no levels, so the answer is `[]`.
- Keeping `None` children in the next level. `[1, 2]` then crashes when it reads the value of a missing right child.
- Using one queue without noting its length before each level. Children added during the loop mix into the current level, and `[1, 2, 3]` gives `[[1, 2, 3]]`.
== follow
What do you see looking at the tree from the right-hand side?
From that side only the rightmost node of each level is visible, and it hides the others. So walk level by level as before and keep the last value of each level. Following only right children is wrong, because a deeper left branch can stick out below a short right one.
== draw
t = [3, 9, 20, 4, None, 15, 7]
def here(i): return i < len(t) and t[i] is not None
done, out_ = [], []
level = [0]
def pic(hi): return (tree(t, hi=[t[i] for i in hi], ok=[t[i] for i in done]), queue([t[i] for i in level], "level"), vars(out=out_))
show(3, *pic(level), note="The first level holds the top of the tree and nothing else.")
while level:
    out_.append([t[i] for i in level])
    show(5, *pic(level), note=f"Record this level as {out_[-1]}. Its order is already left to right.")
    done += level
    nxt = [c for i in level for c in (2 * i + 1, 2 * i + 2) if here(c)]
    was = [t[i] for i in level]
    level = nxt
    ask = ("Which level comes after 9 and 20?", ["4, 15, 7", "15, 7, 4", "4, 15"]) if [t[i] for i in level] == [9, 20] else None
    if level:
        show(6, *pic(level), note=f"Replace the level with the children of {', '.join(map(str, was))}, taken left to right. Missing ones are left out.", ask=ask)
show(6, *pic([]), note="Nobody on this level had children, so the next one is empty and the loop ends.")
show(7, *pic([]), note="Each node was in exactly one level, so the whole walk touched it once.")
