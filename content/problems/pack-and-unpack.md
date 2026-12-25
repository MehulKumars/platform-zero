---
title: Mirror a saved tree
pattern: Trees
level: 3
core: yes
lesson: dsa/trees
sig: mirror_save(saved:str)->str
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(h)
limits: up to 10,000 nodes; height at most 1,000; values from -1000 to 1000; the saved text is always valid
---
A drawing app stores a binary tree as text. It writes a node's value, then the whole **left** subtree, then the whole **right** one, and writes `#` wherever a child is missing. Items are separated by commas, so an empty tree is `"#"`.

For example, `"4,2,#,#,7,#,#"` is a 4 with children 2 and 7.

A user presses "flip", which swaps left and right at every node. Given the saved text, return the text of the flipped tree in the same format. You'll need to read the tree back and write it again.
== cases
"4,2,#,#,7,#,#" => "4,7,#,#,2,#,#"
"1,2,3,#,#,#,#" => "1,#,2,#,3,#,#"
"#" => "#"
"5,#,#" => "5,#,#"
"-12,#,305,#,#" => "-12,305,#,#,#"
"1,1,#,#,#" => "1,#,1,#,#"
"8,3,9,#,#,#,5,#,7,#,#" => "8,5,7,#,#,#,3,#,9,#,#"
== notes
The two children trade places.
A chain that leaned left now leans right.
An empty tree has nothing to swap.
== hint
If you only wrote down the values, without the `#` marks, could two different trees give the same text? What do the marks tell a reader?
== hint
The text is in the order a recursive function would visit: node, left, right. So a reader that takes one item and then calls itself twice rebuilds the tree, and each call stops by itself exactly where its subtree ends.
== hint
Keep one position that only moves forward through the items, shared by all calls. Read the tree, then write it the same way, visiting the right child before the left.
== solution
def mirror_save(saved):
    items = iter(saved.split(","))

    def read():
        item = next(items)
        if item == "#":
            return None
        node = TreeNode(int(item))
        node.left = read()
        node.right = read()
        return node

    out = []

    def write(node):
        if node is None:
            out.append("#")
            return
        out.append(str(node.val))
        write(node.right)
        write(node.left)

    write(read())
    return ",".join(out)
== brute
def mirror_save(saved):
    stack = []
    for item in reversed(saved.split(",")):
        if item == "#":
            stack.append(["#"])
        else:
            left = stack.pop()
            right = stack.pop()
            stack.append([item] + right + left)
    return ",".join(stack[0])
== gen
def gen(rng, n):
    out = []
    left = [n - 1]
    def make(force=False):
        if left[0] <= 0 or (not force and rng.random() < 0.35):
            out.append("#")
            return
        left[0] -= 1
        out.append(str(rng.choice([0, 1, 1, -7, 10, 1000, -1000])))
        make()
        make()
    make(True)
    return [",".join(out)]
def big(rng):
    out = []
    def make(lo, hi):
        if lo > hi:
            out.append("#")
            return
        mid = (lo + hi) // 2
        out.append(str(mid % 1000))
        make(lo, mid - 1)
        make(mid + 1, hi)
    make(1, 10000)
    return [",".join(out)]
== wrong
def mirror_save(saved):
    return ",".join(reversed(saved.split(",")))
== wrong
def mirror_save(saved):
    xs = list(saved)
    i = 0
    def read():
        nonlocal i
        c = xs[i]
        i += 2
        if c == "#":
            return "#"
        l = read()
        r = read()
        return c + "," + r + "," + l
    return read()
== approach
The tempting shortcut is to edit the text directly: find where the left subtree's text ends, cut it out, and move it after the right one. But to find that end you have to scan through the subtree, and you scan it again for every node inside it. That's O(n²) on a tall tree.

Reading it as a tree finds every end for free. The text is in preorder: node, left, right. A function that takes **one item** and then, for a real node, calls itself for the left and for the right, consumes exactly its own subtree. When the left call returns, the next item is where the right subtree starts. Nobody has to search.

That's also why the `#` marks matter. Without them, "1 then 2" could mean 2 is on either side. With them, every call knows when to stop, so only one tree fits the text.

1. Split the text at commas.
2. `read`: take the next item. `#` means no node. Otherwise make a node, read its left, then its right.
3. `write`: the reverse, appending to a list. To flip, write the right child first.
4. Join the list with commas.

Each item is handled once when reading and once when writing: O(n) time and O(n) space.
== pitfalls
- Splitting into characters instead of at commas. `"-12,#,305,#,#"` has values longer than one character.
- Reversing the list of items. That puts values after their subtrees, which is a different format.
- Giving each call its own copy of the position. After the left call, the right one must continue where the left stopped.
- Joining strings with `+` at every level. It copies the same characters again and again. Append to one list and join once.
== follow
Could you save the tree level by level instead?
Yes: write the root, then each node's two children in queue order, with `#` for a missing one. Reading it back uses a queue of nodes still waiting for children and hands them the items two at a time. It's also O(n), and it uses no recursion, so very tall trees are safe.
== draw
items = "1,2,#,4,#,#,3,#,#".split(",")
T = [None] * 7
i = 0
def bar(k):
    return array(items, name="saved", hi=k, dim=range(k))
def read(slot):
    global i
    k = i
    i += 1
    if items[k] == "#":
        show(7, bar(k), tree(T), note="`#`: this child is missing. The call returns without reading further.")
        return
    T[slot] = int(items[k])
    show(8, bar(k), tree(T, hi=T[slot]), note=f"Item {T[slot]} is a node. Its left subtree starts at the very next item.", ask=("What must happen before the right child of 2 can be read?", ["its whole left subtree is read", "the text is searched for it"]) if T[slot] == 2 else None)
    read(2 * slot + 1)
    read(2 * slot + 2)
show(2, array(items, name="saved"), note="Split at commas. One position moves forward through the items, and every call shares it.")
read(0)
out = []
def write(slot):
    v = T[slot] if slot < 7 else None
    if v is None:
        out.append("#")
        return
    out.append(v)
    show(19, tree(T, hi=v), array(out, name="out"), note=f"Write {v}, then its **right** subtree, then its left one. That order is the flip.", ask=("Which child of 1 is written next?", ["3", "2"]) if v == 1 else None)
    write(2 * slot + 2)
    write(2 * slot + 1)
write(0)
show(24, tree(T), array(out, name="out"), note="Every node and every `#` has been written. Joined with commas, this is the flipped tree's text.")
