---
title: The k-th smallest in a search tree
pattern: Search trees
level: 2
core: yes
lesson: dsa/search-trees
sig: kth(root:Tree, k:int)->int
time: O(h + k)
space: O(h)
decoys: O(n), O(n log n), O(log k)
limits: up to 1,000 nodes; values are all different; 1 ≤ k ≤ number of nodes
---
Return the k-th smallest value in a binary search tree (k starts at 1, so `k = 1` asks for the smallest). In a binary search tree, everything in a node's left subtree is smaller than the node, and everything in its right subtree is larger. All values are different, and `k` is never larger than the number of nodes, so the tree isn't empty. Stop as soon as you know the answer.
== cases
[5, 3, 8, 1, 4], 2 => 3
[1], 1 => 1
[2, 1, 3], 3 => 3
[10, 5, 15, 3, 8, null, 20], 4 => 10
[1, null, 2, null, 3], 2 => 2
== notes
In sorted order the values are 1, 3, 4, 5, 8.
There's only one value.
The largest of three.
== hint
You don't have the values as a sorted list. Which way of walking this tree would hand them to you from smallest to largest?
== hint
Everything on a node's left is smaller and everything on its right is larger. So visit the left subtree, then the node, then the right subtree, and the values come out sorted. The k-th one you meet is the answer.
== hint
Keep your own stack of nodes whose left side you're still exploring, and count down k each time you take one off. Return the moment it reaches zero.
== solution
def kth(root, k):
    stack = []
    node = root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right
== brute
def kth(root, k):
    v = []; s = [root]
    while s:
        n = s.pop()
        if n: v.append(n.val); s += [n.left, n.right]
    return sorted(v)[k - 1]
== gen
def gen(rng, n):
    xs = rng.sample(range(30), n)
    class N:
        def __init__(s, v): s.v, s.l, s.r = v, None, None
    r = N(xs[0])
    for x in xs[1:]:
        c = r
        while True:
            side = "l" if x < c.v else "r"
            if getattr(c, side) is None: setattr(c, side, N(x)); break
            c = getattr(c, side)
    out, q = [], [r]
    while q:
        c = q.pop(0)
        if c is None: out.append(None); continue
        out.append(c.v); q += [c.l, c.r]
    while out[-1] is None: out.pop()
    return [out, rng.randint(1, n)]
== approach
The first idea is to collect every value, sort the list and take position k. Sorting works out an order that the tree **already stores**, and reads all n values even when you want the smallest one.

The search tree rule says left is smaller and right is larger, at every node. So "left subtree, then node, then right subtree" produces the values from smallest to largest. You can count them as they appear and stop at number k.

A plain recursive walk can do that, but stopping early takes an extra flag in every call. A loop with your own stack makes it one `return`:

1. From the current node, go left as far as possible, pushing each node. These nodes are waiting: something smaller comes first.
2. Pop one. Its left side is done, so it's the next smallest.
3. Lower k by one. If it's now zero, return this value.
4. Move to its right child. Those values come after this node but before the nodes still waiting below on the stack.

Going down to the smallest value costs h steps, where h is the height, and after that each of the k values costs a constant amount on average. That's O(h + k) time. The stack holds at most one path, so O(h) space.
== draw
T = [10, 5, 15, 3, 8, None, 20]
k = 4
stack_ = []
done = []
i = 0
there = lambda j: j < len(T) and T[j] is not None
show(2, tree(T), vars(k=k), note="We want the 4th smallest. The stack will hold nodes that are waiting for their left side.")
while stack_ or there(i):
    while there(i):
        stack_.append(i)
        i = 2 * i + 1
    show(6, tree(T, hi=T[stack_[-1]], dim=done), stack([T[j] for j in stack_]), vars(k=k), note=f"Go left as far as possible, pushing each node. {T[stack_[-1]]} is now on top, and nothing unvisited is smaller.")
    i = stack_.pop()
    k -= 1
    done.append(T[i])
    show(9, tree(T, hi=T[i], dim=done[:-1]), stack([T[j] for j in stack_]), vars(k=k), note=f"Pop {T[i]}. It's the next value in sorted order, so k drops to {k}.", ask=("Is this the answer?", ["no, k isn't zero yet", "yes"]) if len(done) == 2 else (("Which value is popped after 8?", ["10", "15", "20"]) if T[i] == 8 else None))
    if k == 0:
        show(11, tree(T, ok=T[i], dim=done[:-1]), vars(answer=T[i]), note=f"k is zero, so {T[i]} is the answer. 15 and 20 were never visited.")
        break
    i = 2 * i + 2
    show(12, tree(T, hi=T[i] if there(i) else None, dim=done), stack([T[j] for j in stack_]), vars(k=k), note=f"Turn to the right child, {T[i]}: those values come next." if there(i) else "There's no right child, so the next smallest is whatever waits on top of the stack.")
== pitfalls
- Collecting all values first. It's correct and O(n), but it ignores "stop as soon as you know": `k = 1` needs only the walk down the left edge.
- Counting nodes while going down. In `[5, 3, 8, 1, 4]` the first node you meet is 5, and it's the fourth smallest. Count when a node is popped.
- Looping only `while node`. After a node with no right child, `node` is empty while the stack still holds ancestors, as after 4 in that tree.
- Off by one: decrease k first and then compare with 0, so `k = 1` returns the first pop.
== follow
The tree changes often, and you're asked for the k-th smallest all the time.
Store in every node the size of its subtree, and update the sizes along the path on each insert or delete. At a node, if the left side holds at least k values, go left. If k is exactly one more than that, this node is the answer. Otherwise subtract and go right, which takes O(h) per question.
