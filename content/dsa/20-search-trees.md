---
title: Binary search trees
goal: Keep and query ordered data in a tree.
min: 40
needs: dsa/trees, dsa/binary-search
---
@quiz A clinic keeps appointment times. New ones arrive all day, and it keeps asking "what's the first appointment at or after 14:10?" Which structure answers that **and** takes new times quickly?
- A Python set | Adding is fast, but a set has no order. Finding the next time after 14:10 means looking at every item.
- A sorted list, searched with `bisect` | Finding takes O(log n). Inserting shifts every later item along, which is O(n).
+ Neither of these does both quickly | Right. One is fast at adding, the other at finding. This lesson builds the structure that can do both.
- A stack | A stack only shows its newest item.
@end

The sorted list is nearly there. Its weakness is that items sit side by side, so making room moves half of them. Linked lists showed the cure for that: nodes joined by links, where inserting changes one link. But a linked list can't jump to the middle.

So keep the **decisions** of binary search as links. The middle item becomes the root. Everything smaller goes to its left, everything larger to its right, and the same again inside each side.

@rule The search tree rule
For **every** node:

1. every value in its whole left subtree is smaller than the node's value,
2. every value in its whole right subtree is larger,
3. and both subtrees follow the same rule.

This lesson's trees hold no equal values: inserting a value that's already there changes nothing. A tree that must keep duplicates can store a count in the node.
@end

A tree like this is a **binary search tree**, BST for short. To find a value, compare it with the node. If it's smaller, the rule says it can only be on the left, so the whole right side is ruled out. Inserting follows the same path until it falls off the tree, and puts the new node in that empty spot.

@viz Building a tree from 5, 3, 8, 1, 4
Watch one path light up for each new value.
== code
def insert(node, x):
    if node is None:
        return TreeNode(x)
    if x < node.val:
        node.left = insert(node.left, x)
    elif x > node.val:
        node.right = insert(node.right, x)
    return node
== draw
t = [None] * 15
def add(x):
    i, path = 0, []
    while t[i] is not None:
        path.append(t[i])
        go = "left" if x < t[i] else "right"
        show(5 if go == "left" else 7, tree(t, hi=t[i]), vars(x=x), note=f"{x} is {'smaller' if go == 'left' else 'larger'} than {t[i]}, so it belongs somewhere on the {go}.")
        i = 2 * i + (1 if go == "left" else 2)
    t[i] = x
    show(3, tree(t, ok=x, dim=None, hi=path), vars(x=x), note=f"The spot is empty, so {x} becomes a new leaf here." + (" The first value is the root." if not path else ""), ask=("Where will 4 go?", ["right child of 3", "left child of 8", "right child of 1"]) if x == 1 else None)
for x in [5, 3, 8, 1, 4]:
    add(x)
show(8, tree(t), note="Each insert touched only the nodes on one path from the root. Nothing else moved.")
@end

Each step goes one level down, so finding and inserting cost O(h), where h is the height of the tree.

@code py Find and insert
Write `contains(root, x)`, which returns `True` or `False`, and `insert(root, x)`, which returns the root of the tree with `x` added. Each should follow only one path down.
== starter
def contains(root, x):
    return False

def insert(root, x):
    return root
== solution
def contains(root, x):
    node = root
    while node:
        if x == node.val:
            return True
        node = node.left if x < node.val else node.right
    return False

def insert(root, x):
    if root is None:
        return TreeNode(x)
    if x < root.val:
        root.left = insert(root.left, x)
    elif x > root.val:
        root.right = insert(root.right, x)
    return root
== tests
def inorder(n):
    return [] if n is None else inorder(n.left) + [n.val] + inorder(n.right)
root = None
for v in [50, 30, 70, 20, 40, 60, 80]:
    root = insert(root, v)
check("the values are all there, in order", inorder(root), [20, 30, 40, 50, 60, 70, 80])
check("the first value is the root", root.val if root else None, 50)
check("finds a leaf", contains(root, 60), True)
check("says no to a missing value", contains(root, 65), False)
check("empty tree", contains(None, 1), False)
root = insert(root, 40)
check("an equal value isn't added twice", inorder(root), [20, 30, 40, 50, 60, 70, 80])
== wrong
def contains(root, x):
    node = root
    while node:
        if x == node.val:
            return True
        node = node.left if x < node.val else node.right
    return False

def insert(root, x):
    if root is None:
        return TreeNode(x)
    if x < root.val:
        insert(root.left, x)
    else:
        insert(root.right, x)
    return root
== hint
In `insert`, the call on an empty child creates a node. Something has to store that node in the parent.
== hint
`root.left = insert(root.left, x)`. For a child that already exists, the call returns it unchanged, so the assignment does no harm.
== why
If you don't assign what the call returns, the new node is thrown away and the tree never grows past its root. Returning the subtree's root and assigning it is the pattern for every change to a tree, including deletion.
@end

## Inorder comes out sorted

Inorder visits the left subtree, then the node, then the right subtree. By the rule, everything on the left is smaller and everything on the right is larger. So if each side comes out sorted (induction again), the whole thing does.

That gives you the k-th smallest value: walk inorder, count, and stop at k.

@code py The k-th smallest, without reading the rest
Return the k-th smallest value, where `k = 1` means the smallest. `k` is never larger than the tree. The last test uses a tree of 1,023 nodes and counts the links you follow, so **stop** once you have the answer.
== starter
def kth(root, k):
    return None
== solution
def kth(root, k):
    stack, node = [], root
    while True:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right
== tests
T = TreeNode
root = T(5, T(3, T(1), T(4)), T(8, T(6)))
check("the smallest", kth(root, 1), 1)
check("in the middle", kth(root, 3), 4)
check("the largest", kth(root, 6), 8)
class Spy(TreeNode):
    reads = 0
    @property
    def left(self):
        Spy.reads += 1
        return self._left
    @left.setter
    def left(self, v): self._left = v
    @property
    def right(self):
        Spy.reads += 1
        return self._right
    @right.setter
    def right(self, v): self._right = v
def build(lo, hi):
    if lo > hi:
        return None
    mid = (lo + hi) // 2
    return Spy(mid, build(lo, mid - 1), build(mid + 1, hi))
big = build(1, 1023)
Spy.reads = 0
check("3rd of 1,023", kth(big, 3), 3)
check("only a few links followed", Spy.reads < 60, True)
== wrong
def kth(root, k):
    out = []
    def walk(n):
        if n:
            walk(n.left)
            out.append(n.val)
            walk(n.right)
    walk(root)
    return out[k - 1]
== hint
The inorder loop with your own stack, from the trees lesson, can `return` in the middle.
== hint
Each time you pop a node, lower `k` by 1. When it reaches 0, that node is the answer.
== why
The work is O(h + k): h to slide down to the smallest, then about one step per value taken. Listing everything first is O(n) even when `k` is 1.
@end

## Checking the rule

Here's a function that claims to test whether a tree is a search tree. It looks reasonable, and it's the most common wrong answer to this question.

@spot py It accepts the tree 5, with left child 3, whose right child is 9. Which line should have caught the 9?
== code
def is_bst(node):
    if node is None:
        return True  ~~ an empty tree breaks no rule
    if node.left and node.left.val >= node.val:  #!!
        return False
    if node.right and node.right.val <= node.val:
        return False
    return is_bst(node.left) and is_bst(node.right)  ~~ both sides do need checking
== why
The comparison only looks at the **child**. The rule is about the whole subtree: 9 sits in the left subtree of 5, so it must be below 5, however deep it is. The line below has the same weakness on the right. Each node has to be checked against **every** ancestor, not only its parent.
@end

Checking each node against all its ancestors works, but costs O(n h). Look at what the ancestors amount to. Going left from 5 means "everything from here is below 5". Going right from 3 adds "and above 3". All of them together are one open range, `(low, high)`, which you can pass down and narrow at each step.

@walk text The range narrows on the way down
The tree is 5, with left child 3, and 9 as the right child of 3.
== step
| node = 5
| allowed = anything
The root has no ancestors, so nothing limits it.
== step
| node = 3
| allowed = below 5
Going left from 5 sets the upper limit to 5. The lower limit stays as it was.
== step
| node = 9
| ask: Which range must 9 be in? :: between 3 and 5 | above 3 | below 9
| allowed = between 3 and 5
Going right from 3 sets the lower limit to 3. The limit of 5 from higher up still holds.
== step
| result = False
9 isn't between 3 and 5, so this isn't a search tree.
@end

@code py Is it a search tree?
Return whether the whole tree follows the search tree rule. Equal values aren't allowed.
== starter
def is_bst(node):
    return True
== solution
def is_bst(node, low=float("-inf"), high=float("inf")):
    if node is None:
        return True
    if not low < node.val < high:
        return False
    return is_bst(node.left, low, node.val) and is_bst(node.right, node.val, high)
== tests
T = TreeNode
check("valid", is_bst(T(5, T(3), T(8, T(6)))), True)
check("too large, deep on the left", is_bst(T(5, T(3, None, T(9)), T(8))), False)
check("too small, deep on the right", is_bst(T(5, T(1), T(8, T(4)))), False)
check("equal values aren't allowed", is_bst(T(5, T(5))), False)
check("very large values are fine", is_bst(T(10**18, T(-10**18))), True)
check("empty", is_bst(None), True)
== wrong
def is_bst(node):
    if not node:
        return True
    if node.left and node.left.val >= node.val:
        return False
    if node.right and node.right.val <= node.val:
        return False
    return is_bst(node.left) and is_bst(node.right)
== wrong
def is_bst(node, low=float("-inf"), high=float("inf")):
    if node is None:
        return True
    if not low <= node.val <= high:
        return False
    return is_bst(node.left, low, node.val) and is_bst(node.right, node.val, high)
== hint
Give the function two more parameters with defaults: `low=float("-inf")` and `high=float("inf")`.
== hint
The left child gets the range `(low, node.val)`. The right child gets `(node.val, high)`.
== why
One visit per node, O(n). The limits are **strict** (`<`, not `<=`), because a value equal to an ancestor breaks the rule.
@end

## Deleting

Removing a node must leave the rule true. There are three cases.

@rule Deleting a value
1. **No children.** Remove the node.
2. **One child.** Put that child in the node's place.
3. **Two children.** Find the **successor**, the next larger value: the leftmost node of the right subtree. Copy its value into the node, then delete the successor from the right subtree.
@end

Case 2 is safe because the child's whole subtree already lies inside the same limits as the removed node. In case 3, the successor is larger than everything on the left, and no larger than anything else on the right, so it can stand where the old value stood. It has no left child (or that child would be smaller still), so deleting it is case 1 or 2.

@viz Deleting 3, then 5
Both have two children.
== draw
t = [5, 3, 8, 1, 4, 7, 9, None, None, None, None, 6]
show(tree(t, hi=3), note="Delete 3. It has two children, 1 and 4, so it can't be cut out.", ask=("Which value can take its place without breaking the rule?", ["4, the next larger one", "8", "5"]))
show(tree(t, hi=3, ok=4), note="The successor is the leftmost node of 3's right subtree. That's 4 itself, because 4 has no left child.")
t[1], t[4] = 4, None
show(tree(t, ok=4), note="4 is copied into the node, and the old 4, a leaf, is removed.")
show(tree(t, hi=5), note="Now delete the root, 5. Its successor is the smallest value on the right.")
show(tree(t, hi=8), note="Start at 8 and go left while you can.")
show(tree(t, hi=7), note="Next is 7, which still has a left child.")
show(tree(t, hi=5, ok=6), note="6 has no left child, so 6 is the successor of 5.")
t[0], t[11] = 6, None
show(tree(t, ok=6), note="6 is copied to the root and its old leaf is removed. Everything on the left is still smaller, everything on the right still larger.")
@end

@code py Delete a value
Return the root of the tree with `x` removed. If `x` isn't there, the tree stays as it was.
== starter
def delete(root, x):
    return root
== solution
def delete(root, x):
    if root is None:
        return None
    if x < root.val:
        root.left = delete(root.left, x)
    elif x > root.val:
        root.right = delete(root.right, x)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        next_up = root.right
        while next_up.left:
            next_up = next_up.left
        root.val = next_up.val
        root.right = delete(root.right, next_up.val)
    return root
== tests
def inorder(n):
    return [] if n is None else inorder(n.left) + [n.val] + inorder(n.right)
def make():
    T = TreeNode
    return T(5, T(3, T(1), T(4)), T(8, T(7, T(6)), T(9)))
check("a leaf", inorder(delete(make(), 1)), [3, 4, 5, 6, 7, 8, 9])
check("a node with one child keeps that child", inorder(delete(make(), 7)), [1, 3, 4, 5, 6, 8, 9])
check("two children", inorder(delete(make(), 3)), [1, 4, 5, 6, 7, 8, 9])
check("the root, with a deep successor", inorder(delete(make(), 5)), [1, 3, 4, 6, 7, 8, 9])
check("a missing value changes nothing", inorder(delete(make(), 2)), [1, 3, 4, 5, 6, 7, 8, 9])
check("the only node", delete(TreeNode(2), 2), None)
== wrong
def delete(root, x):
    if root is None:
        return None
    if x < root.val:
        root.left = delete(root.left, x)
    elif x > root.val:
        root.right = delete(root.right, x)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        next_up = root.right
        while next_up.left:
            next_up = next_up.left
        root.val = next_up.val
    return root
== wrong
def delete(root, x):
    if root is None:
        return None
    if x < root.val:
        root.left = delete(root.left, x)
    elif x > root.val:
        root.right = delete(root.right, x)
    else:
        return None
    return root
== hint
First find the node, with the same "assign what the call returns" pattern as `insert`.
== hint
When a node has one child or none, returning the other side covers both cases.
== hint
With two children, after copying the successor's value you still have to delete it: `root.right = delete(root.right, next_up.val)`.
== why
It's two walks down, both along the height, so deletion is O(h) as well.
@end

## The height is everything

@predict py Insert 1 to 6 in that order. How tall is the tree?
def insert(node, x):
    if node is None:
        return [x, None, None]
    side = 1 if x < node[0] else 2
    node[side] = insert(node[side], x)
    return node

def height(node):
    return 0 if node is None else 1 + max(height(node[1]), height(node[2]))

root = None
for x in [1, 2, 3, 4, 5, 6]:
    root = insert(root, x)
print(height(root))
root = None
for x in [3, 2, 5, 1, 4, 6]:
    root = insert(root, x)
print(height(root))
== options
6\n3
3\n3
6\n6
== output
6
3
== why
Here a node is a list: value, left, right. Sorted input sends every new value to the right, so the tree is a chain and behaves like a linked list. The same six values in another order give three levels.
@end

So O(h) means O(log n) only when the tree is **balanced**, and plain insertion promises nothing: sorted data, which is common, is the worst case. Balanced search trees repair themselves with **rotations**, which move a child up above its parent and re-hang one subtree, keeping the inorder sequence the same. Red-black trees and AVL trees are two rules for when to rotate. Java's `TreeMap` is a red-black tree. You rarely write one, but you should know it's what turns "usually fast" into "always O(log n)".

If you already have all the values sorted, build a balanced tree directly: make the middle one the root, and do the same with each half. That's binary search's order of questions again.

@why What the order buys you
On average, a hash table finds an exact key faster than a tree. It scatters keys on purpose, so it can't tell you the next larger one, the smallest, or everything between two values. A search tree keeps order, so it answers those, and it still changes in place.

Python's standard library has no balanced search tree. For small data, a sorted list with `bisect` is often the right choice, since shifting is fast in practice even though it's O(n). If you only ever need the smallest, a heap (next lesson) is simpler.
@end

@code py The first at or after
Return the smallest value in the tree that is at least `x`, or `None` if there's none. Follow one path only. This is the clinic's question.
== starter
def at_least(root, x):
    return None
== solution
def at_least(root, x):
    best, node = None, root
    while node:
        if node.val >= x:
            best = node.val
            node = node.left
        else:
            node = node.right
    return best
== tests
T = TreeNode
root = T(50, T(30, T(20), T(40)), T(70, T(60), T(80)))
check("an exact value", at_least(root, 40), 40)
check("between two values", at_least(root, 41), 50)
check("the answer is higher up than where the walk ends", at_least(root, 45), 50)
check("below everything", at_least(root, 1), 20)
check("above everything", at_least(root, 81), None)
check("empty", at_least(None, 3), None)
== wrong
def at_least(root, x):
    node = root
    while node:
        if node.val == x:
            return x
        if node.val > x:
            if node.left is None:
                return node.val
            node = node.left
        else:
            node = node.right
    return None
== hint
This is lower bound from binary search. When a node is big enough, it might be the answer, but something smaller might be too.
== hint
Remember it in `best` and go left. When a node is too small, go right and leave `best` alone.
== why
`best` holds the smallest big-enough value seen so far, and every value that could beat it is still below the current node. Without `best`, the candidate is lost once you walk past it.
@end

@code py Two values were swapped
Someone exchanged the values of exactly two nodes in a valid search tree. Put them back. Change values only, not links, and return the root. Think about what the inorder list looks like, both when the two were neighbours in order and when they weren't.
== starter
def repair(root):
    return root
== solution
def repair(root):
    first = second = prev = None
    def walk(node):
        nonlocal first, second, prev
        if node is None:
            return
        walk(node.left)
        if prev and prev.val > node.val:
            if first is None:
                first = prev
            second = node
        prev = node
        walk(node.right)
    walk(root)
    first.val, second.val = second.val, first.val
    return root
== tests
T = TreeNode
def inorder(n):
    return [] if n is None else inorder(n.left) + [n.val] + inorder(n.right)
def shape(n):
    return "." if n is None else f"({shape(n.left)}{shape(n.right)})"
a = T(5, T(8, T(1), T(4)), T(3, T(6), T(9)))
before = shape(a)
check("two values far apart", inorder(repair(a)), [1, 3, 4, 5, 6, 8, 9])
check("the links didn't change", shape(a), before)
check("neighbours in order", inorder(repair(T(3, T(2, T(1), T(4)), T(5)))), [1, 2, 3, 4, 5])
check("parent and child", inorder(repair(T(1, T(2)))), [1, 2])
== wrong
def repair(root):
    first = second = prev = None
    def walk(node):
        nonlocal first, second, prev
        if node is None:
            return
        walk(node.left)
        if prev and prev.val > node.val and first is None:
            first, second = prev, node
        prev = node
        walk(node.right)
    walk(root)
    first.val, second.val = second.val, first.val
    return root
== hint
In a correct tree, inorder only goes up. Write out `1 8 4 5 6 3 9`, where 3 and 8 were swapped. Where does it go down?
== hint
The first wrong node is the **bigger** one of the first drop. The second is the **smaller** one of the last drop.
== why
Swapping two sorted items far apart makes two drops, and swapping neighbours makes one. Recording `first` once and updating `second` at every drop handles both. You only need the previous node, so no list is required.
@end

@deep Finding the successor when there's no right subtree
If a node has a right subtree, its successor is that subtree's leftmost node. If it doesn't, the successor is the **last ancestor at which the search went left**: there the node turned out to be in the smaller part, and the deepest such turn gives the closest larger value. That's `at_least` with "strictly greater".
@end

@ask
? Should I use a BST in an interview solution in Python?
Say what operations you need first. If it's exact lookup, use a dict. If it's repeated smallest, use a heap. If you truly need order queries with updates, say that a balanced tree is the fit, and that in plain Python you'd use `bisect` on a list and accept O(n) inserts.
? Why copy the successor's value instead of moving the node?
It changes fewer links. If other code holds a reference to the node and expects its value to stay, moving the node is the safer choice.
? Could I use the predecessor instead?
Yes, the largest value of the left subtree works by the mirror argument.
@end

@card What is the search tree rule? :: For every node, the whole left subtree is smaller and the whole right subtree is larger.
@card Which traversal of a search tree gives sorted order? :: Inorder: left, node, right.
@card How do you delete a node with two children? :: Copy in its successor, the leftmost value of the right subtree, then delete the successor.
@card When is a search tree as slow as a linked list? :: When it's a chain, for example after inserting sorted values into a plain BST.
