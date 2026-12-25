---
title: Trees and recursion
goal: Solve a tree by trusting the answers from its two halves.
min: 12
needs: dsa/stack
---
A binary tree node has a value and up to two children. The trick is to stop thinking about the whole tree and ask only: *if my children already told me their answers, what would mine be?*

@code py How deep?
Return the number of levels. An empty tree has 0.
== starter
def depth(node):
    pass
== solution
def depth(node):
    if not node:
        return 0
    return 1 + max(depth(node.left), depth(node.right))
== tests
T = TreeNode
check("empty", depth(None), 0)
check("one", depth(T(1)), 1)
check("lopsided", depth(T(1, None, T(2, T(3)))), 3)
check("bushy", depth(T(1, T(2), T(3, T(4)))), 3)
== hint
First the simplest case: no node at all.
== hint
If the left side is 2 deep and the right 5, how deep are you?
== why
Three questions for every tree function: what's the answer for nothing, what do I ask my children, and how do I combine what they say?
@end

@sim visit {"kind":"tree"}
Tap the nodes in the right order. First **in-order** (left, me, right), then **level by level**.
== why
In a binary search tree, in-order gives the values sorted. Level by level uses a queue, and depth-first uses the call stack.
@end

@code py Is it a search tree?
In a binary search tree, **everything** on the left is smaller than the node, and everything on the right is larger. Check that.
== starter
def is_bst(node):
    if not node:
        return True
    if node.left and node.left.val >= node.val:
        return False
    if node.right and node.right.val <= node.val:
        return False
    return is_bst(node.left) and is_bst(node.right)
== solution
def is_bst(node, low=float("-inf"), high=float("inf")):
    if not node:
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
check("empty", is_bst(None), True)
== hint
The starter only compares a node with its children. Where could a 9 hide, under a 5, without being caught?
== hint
Send limits down: everything to the left of 5 must be below 5, however deep. Pass `low` and `high`.
== why
This is the most common wrong answer to a tree question. Checking neighbours isn't enough, because the rule covers the **whole** side.
@end

@quiz How long does a lookup take in a search tree with n nodes?
- Always O(log n) | Only if it's balanced. Insert 1, 2, 3, 4 in order and you get a chain.
+ O(height): log n if balanced, n in the worst case | Right. Real libraries keep trees balanced (red-black trees, B-trees).

@end

@ask
? Recursion makes my head hurt. Any advice?
Don't follow the calls all the way down. Assume the call on the child is correct, and check only your own step and the empty case.
? When does recursion get too deep?
Python stops at around 1,000 levels by default. A lopsided tree of 100,000 nodes needs a loop with your own stack.
@end

@card Three questions for any tree recursion? :: What's the answer for an empty tree? What do I ask my children? How do I combine their answers?
@card Why isn't comparing a node to its children enough for a BST check? :: The rule covers whole sides. Pass down lower and upper limits.
