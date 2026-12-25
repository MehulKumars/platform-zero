---
title: Twin mobiles
pattern: Trees
level: 1
core: yes
lesson: dsa/trees
sig: twins(a:Tree, b:Tree)->bool
time: O(n)
space: O(h)
decoys: O(n²), O(n log n), O(log n)
limits: up to 1,000 shapes per mobile; colour numbers may repeat
---
A craft stall sells hanging mobiles as matching pairs. Each mobile is a tree: a coloured shape with up to two more hanging below it, one from the left hook and one from the right. `a` and `b` give the colour numbers of two mobiles.

Return true if they're identical: the same hooks are filled, and shapes in the same position have the same colour. A mirror image is not identical. Two empty mobiles are identical, and an empty one never matches a non-empty one.

(Trees are written row by row, with `null` for an empty hook.)
== cases
[5, 3, 8], [5, 3, 8] => true
[1, 2], [1, null, 2] => false
[], [] => true
[4, 6], [4, 7]
[1, 2, 3], [1, 2]
[], [0]
[7, 7, 7], [7, 7, 7]
== notes
Same hooks, same colours.
The same two colours, but the second shape hangs on different hooks.
Two empty mobiles match.
== hint
You compare the two top shapes and they match. What are the next comparisons you owe the customer?
== hint
The mobiles are identical when the top colours match, the two left branches are identical, and the two right branches are identical.
== hint
Walk both trees together, always looking at the pair in the same position. Decide what to answer when one or both of that pair are missing before reading any colour.
== solution
def twins(a, b):
    if not a or not b:
        return a is b
    if a.val != b.val:
        return False
    return twins(a.left, b.left) and twins(a.right, b.right)
== brute
def twins(a, b):
    def places(t):
        found, todo = {}, [(t, "")]
        while todo:
            n, path = todo.pop()
            if n:
                found[path] = n.val
                todo += [(n.left, path + "L"), (n.right, path + "R")]
        return found
    return places(a) == places(b)
== gen
def gen(rng, n):
    def make(size):
        kids = [[None, None] for _ in range(size)]; free = [(0, 0), (0, 1)]
        for i in range(1, size):
            p, s = free.pop(rng.randrange(len(free))); kids[p][s] = i; free += [(i, 0), (i, 1)]
        out, q = [], [0] if size else []
        for x in q:
            if x is None: out.append(None); continue
            out.append(rng.randint(0, 2)); q += kids[x]
        while out and out[-1] is None: out.pop()
        return out
    a = make(n - 1); b = list(a); how = rng.randrange(4)
    if how == 1 and b:
        i = rng.choice([k for k, x in enumerate(b) if x is not None]); b[i] = (b[i] + 1) % 3
    elif how == 2: b = make(n - 1)
    elif how == 3 and b: b.pop()
    while b and b[-1] is None: b.pop()
    return [a, b] if rng.random() < 0.5 else [b, a]
== approach
A first idea is to read the colours of each mobile into a list and compare the lists. That walks each tree and then walks both lists again, and it can give the wrong answer: a shape on the left hook and the same shape on the right hook produce the same list. You can repair it by writing a marker for every empty hook, but then you're still building two full records before you compare anything, even when the top shapes already differ.

Compare **during** the walk. Stand on the same position in both trees.

1. If either spot is empty, they match only if both are empty.
2. If the colours differ, stop with false.
3. Otherwise the answer is: left branches identical and right branches identical.

This is exactly what identical means, spelled out one level at a time. Shape is covered by step 1, colour by step 2, and every position below is reached through step 3. `and` skips the right side as soon as the left side fails.

At most every node of the smaller tree is visited once: O(n). The waiting calls follow one path down, so the space is O(h), with `h` the height.
== pitfalls
- Returning true whenever one spot is empty. `[1]` and `[1, 2]` then count as identical.
- Comparing lists of colours without markers for empty hooks. `[1, 2]` and `[1, null, 2]` look the same.
- Writing `a == b` for two nodes. That asks whether they are the same object, so two separate but equal mobiles give false.
- Reading `a.val` before checking that `a` exists. `[]` against `[0]` crashes.
== follow
Now a mobile spins freely, so at any shape the left and right branches may be swapped. When do two mobiles match?
Keep the colour and emptiness checks. Then accept either pairing: left with left and right with right, or left with right and right with left. Trying both can repeat work on deep trees, so for large ones give every branch a standard form, with its two sub-branches in a fixed order, and compare those.
== draw
a = [5, 3, 8, 1, 4]; b = [5, 3, 8, 1, 9]
done = []
def here(t, i): return i < len(t) and t[i] is not None
def pic(i=None, bad=False):
    mark = {"bad": i} if bad else {"hi": i}
    return (tree(a, name="a", by="index", ok=done, **mark), tree(b, name="b", by="index", ok=done, **mark))
show(None, *pic(), note="The two mobiles are walked together, one position at a time.")
def twins(i):
    if not here(a, i) or not here(b, i):
        return not here(a, i) and not here(b, i)
    if a[i] != b[i]:
        show(5, *pic(i, True), note=f"Same position, colours {a[i]} and {b[i]}. They differ, so false goes all the way up and nothing else is compared.")
        return False
    ask = ("Both trees have 3 here. What is compared next?", ["the two left children of the 3s", "the two 8s", "nothing, the answer is true"]) if i == 1 else None
    show(6, *pic(i), note=f"Both show {a[i]}. " + ("" if ask else "Now both branches below must match, left first."), ask=ask)
    ok = twins(2 * i + 1) and twins(2 * i + 2)
    if ok:
        done.append(i)
        show(6, *pic(i), note=f"Both branches under {a[i]} matched, so this pair is settled.")
    return ok
twins(0)
show(None, *pic(4, True), note="The answer is false. The 8s were never looked at, because one difference is enough.")
