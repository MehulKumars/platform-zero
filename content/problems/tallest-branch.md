---
title: Generations on the wall
pattern: Trees
level: 1
core: yes
lesson: dsa/trees
sig: generations(root:Tree)->int
time: O(n)
space: O(h)
decoys: O(n²), O(log n), O(n log n)
limits: 0 to 1,000 people; numbers are birth years or ids and may repeat
---
A museum is hanging a family tree and needs to know how many rows of portraits to leave room for. Each person in this tree has at most two recorded children, a left one and a right one. `root` is the oldest ancestor.

Return the number of generations in the longest line from the ancestor down to a descendant, counting both ends. A lone ancestor is 1 generation, and an empty tree is 0. Several lines of the same length change nothing.

(`h` is the number of generations. The tree is written row by row, with `null` for a missing child.)
== cases
[1900, 1925, 1928, null, null, 1950, 1953] => 3
[1900, 1921, null, 1944] => 3
[] => 0
[5]
[1, 2, 3, 4, null, null, null, 5]
== notes
The longest lines run through 1928 to one of its two children.
One line of three, each with a single child.
Nobody on the wall means no rows.
== hint
If you knew how many generations each child's own family has, could you answer for the parent without looking any further down?
== hint
A person's family is one row for the person, plus the taller of the two families below. A missing child is a family of 0 rows.
== hint
Let the function return one number for the person it's given. Ask it about both children and keep the larger answer.
== solution
def generations(root):
    if not root:
        return 0
    first = generations(root.left)
    second = generations(root.right)
    return 1 + max(first, second)
== brute
def generations(root):
    rows, row = 0, [root] if root else []
    while row:
        rows += 1
        row = [c for n in row for c in (n.left, n.right) if c]
    return rows
== gen
def gen(rng, n):
    kids = [[None, None] for _ in range(n - 1)]; free = [(0, 0), (0, 1)]
    for i in range(1, n - 1):
        p, s = free.pop(rng.randrange(len(free))); kids[p][s] = i; free += [(i, 0), (i, 1)]
    out, q = [], [0] if n > 1 else []
    for x in q:
        if x is None: out.append(None); continue
        out.append(rng.randint(0, 9)); q += kids[x]
    while out and out[-1] is None: out.pop()
    return [out]
== approach
A first attempt is often to list every line from the ancestor down to someone with no children, then take the longest list. Two siblings' lines start with the same ancestors, so those people are copied into one list after another. In a long family with many leaves, that's a lot of copying for one number.

You never need the lines, only their length. And a parent's longest line is the parent followed by the longest line of one child. So each child only has to report **one number**.

1. An empty spot reports 0.
2. Ask the left child for its number of generations.
3. Ask the right child.
4. Add 1 for yourself to the larger one.

This is right because every line going down from a person passes through exactly one of the two children, or ends there. The best line is therefore 1 plus the longer of the two children's best lines. If both smaller answers are right, so is this one, and the empty tree is right to begin with.

Every person is asked once and does a fixed amount of work: O(n). The calls waiting at any moment form one line of descent, so the extra space is O(h).
== pitfalls
- Counting steps instead of people. Returning 0 for a lone ancestor like `[5]` is one short.
- Handling only people with two children or none. In `[1900, 1921, null, 1944]` the code reads a child that isn't there and crashes.
- Using the **smaller** side. `[1, 2]` then answers 1 instead of 2.
- Adding the two sides. That counts people, not rows: `[1, 2, 3]` gives 3 instead of 2.
== follow
The tree can be one unbroken line of 100,000 people. Does your solution still work?
Recursion would hit Python's limit on nested calls. Walk the tree one generation at a time instead: keep the list of people in the current row, replace it with all their children, and count how many times you can do that. It's still O(n) time.
== draw
t = [1, 2, 3, 4, 5, None, 6, None, None, 7]
got = {}
def here(i): return i < len(t) and t[i] is not None
def pic(i=None): return tree(t, hi=t[i] if i is not None else None, ok=[t[k] for k in got], sub={t[k]: v for k, v in got.items()}, by="value")
show(None, pic(), note="Each person will get a number under them: the rows in their own part of the tree.")
def gen_(i):
    if not here(i):
        return 0
    a = gen_(2 * i + 1)
    b = gen_(2 * i + 2)
    got[i] = 1 + max(a, b)
    ask = ("Person 2 heard 1 from person 4 and 2 from person 5. What does 2 report?", ["3", "4", "2"]) if t[i] == 5 else None
    show(6, pic(i), vars(first=a, second=b, returns=got[i]), note=f"Person {t[i]} has {a} below on the left and {b} on the right, so reports 1 + {max(a, b)} = {got[i]}.", ask=ask)
    return got[i]
total = gen_(0)
show(6, pic(), note=f"The ancestor's number is the answer: {total} generations. Each person was visited once.")
