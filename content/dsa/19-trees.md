---
title: Trees and traversals
goal: Solve a tree from the answers of its subtrees, and walk it in any order.
min: 45
needs: dsa/recursion, dsa/stack, dsa/arrays
---
@predict py A function that should find the nearest dead end. What does it print?
class Node:
    def __init__(self, left=None, right=None):
        self.left, self.right = left, right

def nearest_end(node):
    if node is None:
        return 0
    return 1 + min(nearest_end(node.left), nearest_end(node.right))

trail = Node(left=Node(left=Node()))
print(nearest_end(trail))
== options
1
3
0
== output
1
== why
`trail` is three places in a straight line, so the only dead end is the third one. The function says 1, because the top place has no right side, the missing side answers 0, and `min` picks it. A missing side isn't a dead end. You'll fix this function in a few minutes.
@end

A **binary tree** is made of **nodes**. Each node holds a value and has up to two **children**, called left and right. In code, a missing child is `None`:

```py
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
```

The one node at the top is the **root**. A node with no children at all is a **leaf**. Two measurements sound alike and point in opposite directions:

- The **depth** of a node is how many steps it takes to get **down to it from the root**. The root has depth 0.
- The **height** of a node is the number of nodes on the longest way **down from it** to a leaf. A leaf has height 1, and an empty tree has height 0.

The **height of a tree** is the height of its root.

@quiz The root A has children B and C. B has one child, D. What are B's depth and height?
+ Depth 1, height 2 | Right. One step down from the root, and two nodes (B, D) on the longest way down from B.
- Depth 2, height 1 | These are swapped. Depth looks up towards the root, height looks down towards the leaves.
- Depth 1, height 3 | Height starts counting at B itself and goes down only. A is above B, so it doesn't count.
- Depth 2, height 2 | Depth counts steps from the root, and the root is at 0, so B is at 1.
@end

## Ask the children

Take any node, and look at everything hanging under its left child. That's a tree too, smaller than the one you started with. This piece is called the left **subtree**. A tree is a node with two smaller trees, so recursion fits it.

@rule How to solve a tree from its subtrees
1. **Empty tree.** What's the answer for `None`?
2. **Ask.** Call the function on `node.left` and on `node.right`, and trust both answers.
3. **Combine.** Build this node's answer from the two answers and the node's own value.

Write one sentence first that says what the function returns for **any** subtree. All three steps must keep that promise.
@end

Why is trusting allowed? It's the induction from the recursion lesson: if the empty case is right, and a node is right whenever both smaller subtrees are right, then no smallest wrong tree can exist.

For the height the sentence is "the number of nodes on the longest way down". Nothing gives 0, and a node gives 1 plus the taller of its two sides.

@viz Heights travel upwards
Each node gets its number only after both of its subtrees have theirs.
== code
def height(node):
    if node is None:
        return 0
    left = height(node.left)
    right = height(node.right)
    return 1 + max(left, right)
== draw
t = ["A", "B", None, "D", "E", None, None, "F", None, None, "G"]
sub, done = {}, []
def pic(hi=None):
    return tree(t, hi=hi, ok=done, sub=dict(sub))
show(1, pic("A"), note="The call starts at the root A, but A can't answer yet. The calls go down until they meet `None`.")
def height(i):
    if i >= len(t) or t[i] is None:
        return 0
    left = height(2 * i + 1)
    right = height(2 * i + 2)
    h = 1 + max(left, right)
    sub[t[i]] = h
    done.append(t[i])
    show(6, pic(t[i]), vars(node=t[i], left=left, right=right, returns=h), note=f"{t[i]} heard {left} from the left and {right} from the right, so its height is 1 + {max(left, right)} = {h}.", ask=("D and E both have height 2. What is B's height?", ["3", "4", "5"]) if t[i] == "E" else None)
    return h
height(0)
show(6, pic(), note="The root's number is the height of the tree: 4. Every node was visited once.")
@end

@code py Tallest way down, shortest way down
Write `height(node)`, the number of nodes on the longest way from the node down to a leaf. Then write `shallowest(node)`, the number of nodes on the **shortest** way down to a **leaf**. Both give 0 for an empty tree.
== starter
def height(node):
    return 0

def shallowest(node):
    return 0
== solution
def height(node):
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))

def shallowest(node):
    if node is None:
        return 0
    if node.left is None:
        return 1 + shallowest(node.right)
    if node.right is None:
        return 1 + shallowest(node.left)
    return 1 + min(shallowest(node.left), shallowest(node.right))
== tests
T = TreeNode
check("height of nothing", height(None), 0)
check("height of a bushy tree", height(T(1, T(2), T(3, T(4)))), 3)
check("height of a straight line", height(T(1, None, T(2, T(3)))), 3)
check("shallowest of nothing", shallowest(None), 0)
check("a straight line has one leaf, at the end", shallowest(T(1, T(2, T(3)))), 3)
check("a leaf close to the top", shallowest(T(1, T(2), T(3, T(4, T(5))))), 2)
check("one child on each side further down", shallowest(T(1, T(2, None, T(3)), T(4, T(5, T(6))))), 3)
== wrong
def height(node):
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))

def shallowest(node):
    if node is None:
        return 0
    return 1 + min(shallowest(node.left), shallowest(node.right))
== hint
`shallowest` is about reaching a leaf. A node with one child isn't a leaf, so the way has to go on through that child.
== hint
Handle the one-child cases before you use `min`: if `node.left` is `None`, only the right side can lead to a leaf.
== why
`max` never picks a missing side's 0 when a real side exists, so `height` needs no special case. `min` picks it every time. When a question is about **leaves**, treat "one child" separately from "no child".
@end

## Two answers from one visit

A new question: how long is the longest path between any two nodes, counted in **steps** (the lines in the picture)? The path may turn around once, going up and then down.

Start slow. Every path has one highest node, where it turns. A path turning at a node goes at most `height(node.left)` steps down the left and `height(node.right)` steps down the right. So the best path turning there has `height(left) + height(right)` steps, and the answer is the largest such sum over all nodes. That argument is also the proof: every path turns somewhere, so none is missed.

Calling `height` afresh at every node measures the same subtrees again and again. On a straight line of n nodes that's about n²/2 calls. The waste points at the fix: the height function **already stands at every node holding both numbers**. Let it note down the sum while it's there.

@viz The longest path misses the root
Under each node: its height `h`, which goes up to the parent, and `p`, the best path turning here.
== code
def longest_path(root):
    best = 0
    def height(node):
        nonlocal best
        if node is None:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)
    height(root)
    return best
== draw
t = ["A", "B", None, "D", "E", None, None, "F", None, None, "G"]
sub, done, best = {}, [], 0
show(2, tree(t), vars(best=best), note="`best` remembers the longest path seen at any node. `nonlocal` lets the inner function change it.")
def height(i):
    global best
    if i >= len(t) or t[i] is None:
        return 0
    left = height(2 * i + 1)
    right = height(2 * i + 2)
    best = max(best, left + right)
    sub[t[i]] = f"h{1 + max(left, right)} p{left + right}"
    done.append(t[i])
    show(9, tree(t, hi=t[i], ok=done, sub=dict(sub)), vars(left=left, right=right, best=best), note=f"A path turning at {t[i]} has {left} + {right} = {left + right} step{'' if left + right == 1 else 's'}. The parent only hears the height, {1 + max(left, right)}.", ask=("A has only a left child, of height 3. What is the best path turning at A?", ["3 steps", "4 steps", "7 steps"]) if t[i] == "B" else None)
    return 1 + max(left, right)
height(0)
show(12, tree(t, ok=["F", "D", "B", "E", "G"], dim=["A"], sub=dict(sub)), vars(best=best), note="The answer is 4, the path F, D, B, E, G. It never touches the root.")
@end

The function **returns** one thing (height, which the parent needs) and **records** another (the path, which nobody above can extend, because it already uses both sides).

@spot py The first call gives the right answer. Later calls sometimes give too large a number. Which line is to blame?
== code
best = 0  #!!

def height(node):
    global best
    if node is None:
        return 0
    left, right = height(node.left), height(node.right)
    best = max(best, left + right)  ~~ this records the path turning here, which is right
    return 1 + max(left, right)  ~~ the parent needs the height, and this is it

def longest_path(root):
    height(root)
    return best  ~~ it hands back what was recorded, the trouble is what was in there before
== why
`best` is created once, when the file is loaded, and keeps the largest path of **every tree measured so far**. A small tree measured after a large one gets the large one's answer. Set it up inside `longest_path`, as the picture does with `nonlocal`.
@end

@code py Longest path, fast
Return the number of steps in the longest path between any two nodes. An empty tree gives 0. The last test counts how often you follow a `left` or `right` link, so visit each node a fixed number of times.
== starter
def longest_path(root):
    return 0
== solution
def longest_path(root):
    best = 0
    def height(node):
        nonlocal best
        if node is None:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)
    height(root)
    return best
== tests
T = TreeNode
check("empty", longest_path(None), 0)
check("one node", longest_path(T(1)), 0)
check("through the root", longest_path(T(1, T(2), T(3))), 2)
check("misses the root", longest_path(T(1, T(2, T(3, T(4)), T(5, None, T(6))))), 4)
check("a smaller tree afterwards", longest_path(T(1, T(2))), 1)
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
line = None
for i in range(400):
    line = Spy(i, line)
check("a line of 400 nodes", longest_path(line), 399)
check("each link is followed only a few times", Spy.reads <= 2400, True)
== wrong
def height(node):
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))

def longest_path(root):
    if root is None:
        return 0
    return max(height(root.left) + height(root.right), longest_path(root.left), longest_path(root.right))
== wrong
def longest_path(root):
    def height(node):
        if node is None:
            return 0
        return 1 + max(height(node.left), height(node.right))
    if root is None:
        return 0
    return height(root.left) + height(root.right)
== hint
Write `height` as an inner function and keep `best` in the outer one.
== hint
Inside `height`, after both calls: `best = max(best, left + right)`, with `nonlocal best` at the top.
== why
One visit per node gives O(n) time. The extra space is the deepest chain of waiting calls, which is the height of the tree, written O(h). A **balanced** tree, with both sides about equally tall everywhere, has h near log n. A straight line has h = n, and past about 3,000 nodes Python here raises `RecursionError`.
@end

Information can also go **down**, as a parameter. To ask whether some way from the root to a leaf adds up to a target, each call passes on what's still needed: `walk(child, need - node.val)`. Use a parameter for what depends on the path **above** a node, and a return value for what depends on the tree **below** it.

## Four orders

A **traversal** visits every node once. Three orders differ only in when the node itself is taken, compared with its two subtrees. The fourth goes across.

@rule The four orders
| Order | Sequence at each node | Use it when |
|---|---|---|
| preorder | node, left subtree, right subtree | the parent must be handled first: copying, writing the tree down |
| inorder | left subtree, node, right subtree | the left part belongs before the node: search trees, next lesson |
| postorder | left subtree, right subtree, node | the children must be finished first: heights, sizes, deleting |
| level order | depth 0, then depth 1, and so on, each left to right | you care about depth: nearest things first |
@end

@walk text One tree, four orders
The root is M. Its left child K has children A and R. Its right child T has children C and W.
== step
| row preorder: M | K | A | R | T | C | W
Preorder takes a node as soon as it arrives: M, then all of K's subtree (K, A, R), then all of T's.
== step
| row preorder: M | K | A | R | T | C | W
| row inorder: A | K | R | M | C | T | W
| ask: Which node comes last in postorder? :: M | W | T
Inorder takes a node between its two sides. So M sits after the whole left subtree and before the whole right one.
== step
| row postorder: A | R | K | C | W | T | M
Postorder takes a node after both sides, so the root comes last.
== step
| row level order: M | K | T | A | R | C | W
Level order reads the tree row by row.
@end

@sim visit {"kind":"tree"}
Tap the nodes in order. First inorder, then level order.
== why
For inorder, you can't take a node until its whole left side is done, so you start at the far left. Level order ignores who is whose child and reads the rows.
@end

@predict py This tree has gaps. What are the three lines?
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def walk(node, order):
    if node is None:
        return ""
    a, b = walk(node.left, order), walk(node.right, order)
    if order == "pre":
        return node.val + a + b
    if order == "in":
        return a + node.val + b
    return a + b + node.val

root = Node("S", Node("E", None, Node("A")), Node("N", Node("I")))
for order in ["pre", "in", "post"]:
    print(walk(root, order))
== options
SEANI\nEASIN\nAEINS
SEANI\nAESIN\nAEINS
SENAI\nEASIN\nAEINS
== output
SEANI
EASIN
AEINS
== why
E has no left child, so inorder takes E before A. N has only a left child, I, so inorder takes I before N. Preorder finishes all of E's side before it looks at N.
@end

Recursion keeps the unfinished nodes on Python's call stack. You can keep them in a list of your own: slide down to the far left, pushing as you go, pop one, take its value, then do the same for its right child. This inorder has no depth limit, and you can `return` in the middle of it.

```py
def inorder(root):
    stack, node, out = [], root, []
    while node or stack:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        out.append(node.val)
        node = node.right
    return out
```

This kind of recursion doesn't visit in level order, because it runs to the bottom before it goes sideways. Use a queue (`collections.deque`): take a node from the front and put its children at the back. When a level starts, the queue holds **exactly that level**, so `len(queue)` says how many nodes to take before the next level begins.

@code py Level by level
Return the values as a list of levels, top first, each level left to right. `levels(None)` is `[]`.
== starter
from collections import deque

def levels(root):
    return []
== solution
from collections import deque

def levels(root):
    out = []
    queue = deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        out.append(level)
    return out
== tests
T = TreeNode
check("empty", levels(None), [])
check("one", levels(T(5)), [[5]])
check("three levels", levels(T(3, T(9), T(20, T(15), T(7)))), [[3], [9, 20], [15, 7]])
check("gaps", levels(T(1, T(2, None, T(4)), T(3, T(5)))), [[1], [2, 3], [4, 5]])
check("zero is a value", levels(T(0, T(0))), [[0], [0]])
== wrong
from collections import deque
def levels(root):
    out = []
    queue = deque([root] if root else [])
    while queue:
        level = []
        while queue:
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        out.append(level)
    return out
== hint
`range(len(queue))` is worked out once, before the loop starts, so children added during the loop don't change it.
== hint
Outer loop: one round per level. Inner loop: exactly the nodes that were waiting when the round began.
== why
Every node enters and leaves the queue once, so it's O(n). The queue can hold a whole level, which in a full tree is about half of all nodes.
@end

@code py Mirror
Swap left and right **everywhere** in the tree, and return the root.
== starter
def mirror(node):
    return node
== solution
def mirror(node):
    if node is None:
        return None
    node.left, node.right = mirror(node.right), mirror(node.left)
    return node
== tests
T = TreeNode
def show_tree(n):
    return "." if n is None else f"{n.val}({show_tree(n.left)},{show_tree(n.right)})"
check("empty", mirror(None), None)
check("two children", show_tree(mirror(T(1, T(2), T(3)))), "1(3(.,.),2(.,.))")
check("deeper down too", show_tree(mirror(T(1, T(2, T(4)), T(3, None, T(5))))), "1(3(5(.,.),.),2(.,4(.,.)))")
== wrong
def mirror(node):
    if node is None:
        return None
    node.left = mirror(node.right)
    node.right = mirror(node.left)
    return node
== wrong
def mirror(node):
    if node is None:
        return None
    node.left, node.right = node.right, node.left
    return node
== hint
Suppose `mirror` already works on each child's subtree. Where does each mirrored result belong?
== hint
Both new values must be worked out before either link changes. One line with a comma does that.
== why
With two separate lines, the second call reads `node.left` **after** it was overwritten, so one subtree is mirrored twice and the other is lost.
@end

## Writing a tree down, and reading it back

Preorder alone doesn't fix a tree: a root 1 with a left child 2, and a root 1 with a right child 2, both give `1 2`. Write a marker `#` for every `None` and they become `1 2 # # #` and `1 # 2 # #`.

With markers there's only one way to read the line back. The first item is the root, and then come a complete left subtree and a complete right subtree. Each item tells you whether two more subtrees follow (a value) or none (`#`), so you always know where the left one ends. Turning a structure into a list or text like this is called **serialising**.

A second way uses two lists without markers. With all values different, the first preorder value is the root. Find it in the inorder list: everything before it is the left subtree, everything after it is the right one. Then repeat inside each part.

## Where two paths split

The **lowest common ancestor** of two nodes is the deepest node that has both of them in its subtree (a node counts as part of its own subtree). Walking down from the root, it's the first node where the two targets stop being on the same side below it.

@viz The meeting point of P and Q
Each call reports upwards which target it found, if any.
== code
def meet(node, p, q):
    if node is None or node.val == p or node.val == q:
        return node
    left = meet(node.left, p, q)
    right = meet(node.right, p, q)
    if left and right:
        return node
    return left or right
== draw
t = ["R", "S", "T", "U", "V", "W", None, None, None, "P", "Q"]
sub = {}
def meet(i):
    if i >= len(t) or t[i] is None:
        return None
    v = t[i]
    if v in ("P", "Q"):
        sub[v] = v
        show(3, tree(t, hi=v, sub=dict(sub)), note=f"Found {v}. It reports itself upwards without looking below: if the other target is under it, this node is the answer anyway.", ask=("V has now heard P from the left and Q from the right. What does V report?", ["V", "P", "R, the root"]) if v == "Q" else None)
        return v
    left = meet(2 * i + 1)
    right = meet(2 * i + 2)
    result = v if left and right else left or right
    sub[v] = result or "-"
    if v in ("U", "V", "S", "R"):
        show(7 if left and right else 8, tree(t, hi=v, sub=dict(sub)), vars(left=left or "nothing", right=right or "nothing"), note=(f"Both sides of {v} reported something, so the targets split here. {v} reports itself." if left and right else f"{v} got at most one report, so it passes on {result or 'nothing'}."))
    return result
meet(0)
show(8, tree(t, ok="V", sub=dict(sub)), note="Above V only one side ever reports, so V travels unchanged to the top. V is the lowest common ancestor.")
@end

This assumes both targets are in the tree. If one is missing, the function returns the other one, so check that first when you can't be sure.

## The hardest shape: forks

@code py Best path sum
Each node has a value, possibly negative. A path is a chain of connected nodes that visits none twice and may turn once. It needs at least one node, and may start and end anywhere. Return the largest sum of values on any path.

Take a root -10 with children 9 and 20, where 20 has children 15 and 7. The answer is 42, from the path 15, 20, 7.
== starter
def best_sum(root):
    return 0
== solution
def best_sum(root):
    best = float("-inf")
    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        best = max(best, node.val + left + right)
        return node.val + max(left, right)
    gain(root)
    return best
== tests
T = TreeNode
check("turns at a child of the root", best_sum(T(-10, T(9), T(20, T(15), T(7)))), 42)
check("all negative", best_sum(T(-3, T(-8), T(-2))), -2)
check("one node", best_sum(T(5)), 5)
check("leave the bad side out", best_sum(T(4, T(-9, T(100)), T(3))), 100)
check("the parent can't use both sides", best_sum(T(-1, T(5, T(6), T(7)))), 18)
check("a fork can't be extended", best_sum(T(10, T(5, T(6), T(7)))), 22)
check("a second tree starts fresh", best_sum(T(1)), 1)
== wrong
def best_sum(root):
    best = 0
    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        best = max(best, node.val + left + right)
        return node.val + max(left, right)
    gain(root)
    return best
== wrong
def best_sum(root):
    best = float("-inf")
    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        best = max(best, node.val + left + right)
        return node.val + left + right
    gain(root)
    return best
== hint
It's the longest path again. What should a node **return** to its parent, and what should it only **record**?
== hint
The parent can continue a path into one of your sides, never both. So return `node.val` plus the better side.
== hint
A side with a negative total only lowers the sum, so count it as 0. But `best` must start below every possible value.
== why
The returned number means "the best path that **starts at this node and goes down**". The recorded number means "the best path that turns here". Writing those two sentences before the code settles every line of it.
@end

@why Why recursion fits trees
A tree is defined by itself: it's empty, or a node with two trees. A function written the same way has one branch for each half of that definition, so no case gets forgotten. With a loop you keep track of the waiting subtrees by hand, which pays off only when the tree can be thousands of levels deep.
@end


@ask
? Does height count nodes or steps?
Books differ. Here height counts nodes, so an empty tree is 0 and a leaf is 1. Path lengths in this lesson count steps. Read a problem's example to see which it means.
? Can a tree node have more than two children?
Yes. A folder can hold any number of folders. The method is the same: loop over the children and combine their answers. The tries lesson uses such trees.
? When is level order better than recursion?
When the answer is about depth: the nearest leaf, the rightmost node of each row. Level order can stop at the first hit without exploring deeper.
@end

@card The three questions for a tree recursion? :: What's the answer for an empty tree? What do the two subtrees report? How do I combine that with this node?
@card In the longest-path problem, what is returned and what is recorded? :: Returned: the height, which a parent can extend. Recorded: left height plus right height, the path that turns here.
@card Preorder, inorder, postorder: where is the node? :: Before its subtrees, between them, after them.
@card How does level order know where a level ends? :: When a level starts, the queue holds exactly that level, so take <code>len(queue)</code> nodes.
