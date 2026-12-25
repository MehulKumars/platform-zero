---
title: Linked lists
goal: Rewire node references without losing the rest of the list.
min: 35
needs: py/mutability, dsa/arrays
---
A list in Python keeps its items in slots side by side, so inserting at the front means shifting every one of them. A **linked list** makes the other trade. Each item lives in its own small object, a **node**, which holds a value and a reference to the next node.

```py
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
```

The list is known by its first node, the **head**. The last node's `next` is `None`. The exercises on this site already have `ListNode` defined. A name such as `a` doesn't hold a node, it **refers** to one, and two names can refer to the same node.

@predict py What does this print?
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

a = ListNode(5)
b = ListNode(5)
c = a
print(a.val == b.val, a is b, a is c)
c.val = 9
print(a.val, b.val)
== options
True False True\n9 5
True True True\n9 9
True False True\n5 5
== output
True False True
9 5
== why
`a` and `b` are two nodes that happen to hold equal values. `c = a` makes no new node, it gives the same one a second name, so changing `c.val` changes what `a` sees. When a problem says "the same node", compare with `is`, not by value.
@end

@rule What costs what
| Operation | Cost | Why |
|---|---|---|
| read the item at position `k` | O(k) | you follow `next` `k` times from the head |
| insert or remove **after a node you hold** | O(1) | change one or two references, nothing shifts |
| find a value | O(n) | walk the chain |
| get the length | O(n) | count the nodes |
@end

## Turning the arrows round

To reverse a list you don't move any values. You make each node's `next` point at the node before it. The danger is that `node.next` is your only way to the rest of the list. Overwrite it first and the rest is gone.

So the loop keeps three names. `prev` is the head of the part already reversed, `node` is the head of the part not yet touched, and `after` saves the way forward. That description of `prev` and `node` is the **invariant**: it's true before every round, so when `node` becomes `None`, the untouched part is empty and `prev` heads the whole reversed list.

@viz Reversing three nodes
Follow the arrows. One round saves, turns, and moves both names on.
== code
def reverse(head):
    prev, node = None, head
    while node:
        after = node.next
        node.next = prev
        prev = node
        node = after
    return prev
== draw
vals = [1, 2, 3]
nx = [1, 2, None]
prev, node, after = None, 0, None
def pic(**kw):
    return chain(vals, next=list(nx), **kw)
show(2, pic(prev=None, node=0), note="Nothing is reversed yet, so `prev` is `None` and `node` is the head.")
r = 0
while node is not None:
    after = nx[node]
    show(4, pic(prev=prev, node=node, after=after), note="**Save** the next node in `after`, because the arrow is about to change.", **({"ask": (f"The next line turns the arrow of node {vals[node]}. Where will it point?", ["to None, which is prev", "to node 2", "to itself"])} if r == 0 else {}))
    nx[node] = prev
    show(5, pic(prev=prev, node=node, after=after, hi=node), note=f"**Turn** node {vals[node]}'s arrow to `prev`, {'None' if prev is None else 'node ' + str(vals[prev])}.")
    prev = node
    node = after
    show((6, 7), pic(prev=prev, node=node, ok=list(range(prev + 1))), note="**Advance** `prev`, then `node`. The green part is reversed.", **({"ask": ("node is now None. What should be returned?", ["prev, the last node handled", "head, the node we started with", "node"])} if node is None else {}))
    r += 1
show(8, pic(prev=prev, ok=[0, 1, 2]), note="Return `prev`. `head` still refers to node 1, which is now the **last** node.")
@end

@order py Put the lines in order. The dictionary `nxt` plays the part of the arrows.
== lines
nxt, prev, node = {"a": "b", "b": "c", "c": None}, None, "a"
while node:
    after = nxt[node]
    nxt[node] = prev
    prev = node
    node = after
print(prev, nxt)
== extra
    node = nxt[node]
== output
c {'a': None, 'b': 'a', 'c': 'b'}
== why
Save, turn, move `prev`, move `node`. `node = nxt[node]` after the arrow has turned would walk back the way you came.
@end

@code py Reverse the list
Turn every arrow round and return the new head.
== starter
def reverse(head):
    prev, node = None, head
    while node:
        break
    return prev
== solution
def reverse(head):
    prev, node = None, head
    while node:
        after = node.next
        node.next = prev
        prev = node
        node = after
    return prev
== tests
def make(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def read(n):
    out = []
    while n and len(out) < 50:
        out.append(n.val); n = n.next
    return out
check("three", read(reverse(make([1, 2, 3]))), [3, 2, 1])
check("one", read(reverse(make([7]))), [7])
check("empty", reverse(None), None)
first = make([1, 2])
end = first.next
check("the same nodes, relinked", reverse(first) is end and end.next is first and first.next is None, True)
== wrong
def reverse(head):
    prev, node = None, head
    while node:
        node.next = prev
        prev = node
        node = node.next
    return prev
== wrong
def reverse(head):
    prev, node = None, head
    while node:
        after = node.next
        node.next = prev
        prev = node
        node = after
    return head
== hint
Four lines in the loop: save, turn, move `prev`, move `node`.
== why
O(n) time and O(1) extra memory. Returning `head` is the classic slip: it's now the tail, so you'd see a list of one item.
@end

## The head is a special case, until you add a dummy

To remove a node, make the node **before** it point past it: `before.next = before.next.next`. The head has no node before it, so removing it needs different code. A **dummy node** placed in front of the head gives every real node a predecessor. At the end you return `dummy.next`, which is the head, whatever it now is.

@viz Removing every 7
`prev` is the last node that's staying.
== code
def remove_all(head, target):
    dummy = ListNode(0, head)
    prev = dummy
    while prev.next:
        if prev.next.val == target:
            prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next
== draw
vals = ["dummy", 7, 3, 7, 7, 5]
nx = [1, 2, 3, 4, 5, None]
prev, gone = 0, []
def pic(**kw):
    return chain(vals, next=list(nx), prev=prev, dim=list(gone), **kw)
show(3, pic(), note="The dummy sits before the head, and `prev` starts on it.")
asked = False
while nx[prev] is not None:
    n = nx[prev]
    if vals[n] == 7:
        extra = {}
        if len(gone) == 1 and not asked:
            asked = True
            extra = {"ask": ("This 7 is followed by another 7. After removing it, does prev move?", ["no, the new next node must be checked too", "yes, one step forward"])}
        show(5, pic(bad=n), note="The node after `prev` holds 7.", **extra)
        nx[prev] = nx[n]
        gone.append(n)
        show(6, pic(), note="Point `prev` past it. `prev` stays where it is.")
    else:
        prev = n
        show(8, pic(), note=f"{vals[n]} stays, so `prev` moves onto it.")
show(9, pic(ok=[i for i in range(1, 6) if i not in gone]), note="Return `dummy.next`, the first node that stayed.")
@end

@code py Delete every match
Remove every node whose value is `target` and return the head of what's left.
== starter
def delete_all(head, target):
    dummy = ListNode(0, head)
    return dummy.next
== solution
def delete_all(head, target):
    dummy = ListNode(0, head)
    prev = dummy
    while prev.next:
        if prev.next.val == target:
            prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next
== tests
def make(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def read(n):
    out = []
    while n and len(out) < 50:
        out.append(n.val); n = n.next
    return out
check("in the middle", read(delete_all(make([1, 2, 3]), 2)), [1, 3])
check("at the head", read(delete_all(make([2, 2, 1]), 2)), [1])
check("neighbours", read(delete_all(make([1, 2, 2, 3, 2]), 2)), [1, 3])
check("everything", delete_all(make([4, 4]), 4), None)
check("empty", delete_all(None, 1), None)
== wrong
def delete_all(head, target):
    dummy = ListNode(0, head)
    prev = dummy
    while prev.next:
        if prev.next.val == target:
            prev.next = prev.next.next
        prev = prev.next
        if prev is None:
            break
    return dummy.next
== wrong
def delete_all(head, target):
    node = head
    while node and node.next:
        if node.next.val == target:
            node.next = node.next.next
        else:
            node = node.next
    return head
== hint
Look one ahead: stand on `prev` and examine `prev.next`.
== hint
Move `prev` only when you didn't remove anything.
== why
The version without a dummy can't remove the head. The version that always moves `prev` skips the node that slid into place, so two neighbouring matches leave one behind.
@end

## Building a list from others

Merging two sorted lists needs no new nodes. Keep `tail`, the last node of the sorted output. Whichever of the two front nodes is smaller gets linked after `tail`. Start the output with a dummy so the first link isn't special.

@viz Merging 1, 4, 6 with 2, 3, 9
The first list is on the left and the second on the right. Only arrows change.
== code
def merge(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next
== draw
vals = ["dummy", 1, 4, 6, 2, 3, 9]
nx = [None, 2, 3, None, 5, 6, None]
a, b, tail, done = 1, 4, 0, []
def pic(**kw):
    return chain(vals, next=list(nx), ok=list(done), a=a, b=b, tail=tail, **kw)
show(2, pic(), note="Two sorted lists and an empty output, which is only the dummy.")
r = 0
while a is not None and b is not None:
    first = vals[a] <= vals[b]
    pick = a if first else b
    extra = {"ask": (f"tail is on {vals[tail]}. The fronts are {vals[a]} and {vals[b]}. Which is linked next?", [str(vals[pick]), str(vals[b if first else a])])} if r == 2 else {}
    show(4, pic(hi=[a, b]), note=f"Compare the fronts, {vals[a]} and {vals[b]}.", **extra)
    nx[tail] = pick
    if first: a = nx[a]
    else: b = nx[b]
    tail = pick
    done.append(pick)
    show(8, pic(), note=f"Link {vals[pick]} after the output, take it off its list, and move `tail` onto it.")
    r += 1
rest = a if a is not None else b
nx[tail] = rest
while rest is not None:
    done.append(rest)
    rest = nx[rest]
show(9, chain(vals, next=list(nx), ok=done), note="One list ran out. The rest of the other is already sorted and linked, so one assignment attaches all of it.")
@end

@code py Merge two sorted lists
Join them into one sorted list by relinking the nodes.
== starter
def merge(a, b):
    dummy = tail = ListNode()
    return dummy.next
== solution
def merge(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next
== tests
def make(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def read(n):
    out = []
    while n and len(out) < 50:
        out.append(n.val); n = n.next
    return out
check("interleaved", read(merge(make([1, 4]), make([2, 3, 9]))), [1, 2, 3, 4, 9])
check("one empty", read(merge(None, make([5]))), [5])
check("both empty", merge(None, None), None)
check("equal values", read(merge(make([2, 2]), make([2]))), [2, 2, 2])
== wrong
def merge(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    return dummy.next
== hint
While both lists have nodes, link the smaller front and advance that list, then advance `tail`.
== hint
When the loop ends, `tail.next = a or b` hangs on whatever is left.
== why
O(n + m) time with no new nodes except the dummy.
@end

## Cut the last arrow

When you move nodes around, one of them ends up last, and its old `next` is still there. If it isn't set to `None`, the list may loop back into itself, and every walk along it runs for ever.

@spot py This should move the first node to the end. Printing the result never stops. Which line is wrong?
== code
def first_to_end(head):
    if head is None or head.next is None:  ~~ nothing to move with fewer than two nodes
        return head
    tail = head
    while tail.next:  ~~ this stops on the last node, which is what you want
        tail = tail.next
    new_head = head.next  ~~ saved before head.next changes
    tail.next = head  ~~ hanging the old head on the end is correct
    head.next = new_head  #!!
    return new_head
== why
The old head is now last, so its `next` has to be `None`. Pointing it at `new_head` closes a ring: the second node leads to the end, to the old head, and back to the second node.
@end

## Two longer jobs

A number can be stored as a list of digits with the **ones first**: 342 is `2 -> 4 -> 3`. That order suits addition, which starts at the ones and carries to the left.

@code py Add two numbers
`a` and `b` hold the digits of two numbers, ones first. Return their sum as a new list in the same order.
== starter
def add(a, b):
    dummy = tail = ListNode()
    carry = 0
    return dummy.next
== solution
def add(a, b):
    dummy = tail = ListNode()
    carry = 0
    while a or b or carry:
        total = carry
        if a:
            total += a.val
            a = a.next
        if b:
            total += b.val
            b = b.next
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
    return dummy.next
== tests
def make(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def read(n):
    out = []
    while n and len(out) < 50:
        out.append(n.val); n = n.next
    return out
check("342 + 465", read(add(make([2, 4, 3]), make([5, 6, 4]))), [7, 0, 8])
check("different lengths", read(add(make([9, 9]), make([1]))), [0, 0, 1])
check("zero", read(add(make([0]), make([0]))), [0])
check("carry at the end", read(add(make([5]), make([5]))), [0, 1])
== wrong
def add(a, b):
    dummy = tail = ListNode()
    carry = 0
    while a or b:
        total = carry + (a.val if a else 0) + (b.val if b else 0)
        a = a.next if a else None
        b = b.next if b else None
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
    return dummy.next
== wrong
def add(a, b):
    dummy = tail = ListNode()
    carry = 0
    while a and b:
        carry, digit = divmod(carry + a.val + b.val, 10)
        tail.next = ListNode(digit)
        tail = tail.next
        a, b = a.next, b.next
    tail.next = a or b
    return dummy.next
== hint
Keep going while there is anything left to add: a digit of `a`, a digit of `b`, or a carry.
== hint
`carry, digit = divmod(total, 10)` splits 14 into 1 and 4.
== why
The carry can outlive both numbers, as in 5 + 5. Putting it in the loop condition handles that without extra code afterwards.
@end

Reversing **part** of a list is the reversal loop plus bookkeeping at both ends. Keep the node `before` the part and the node `after` it, turn the arrows inside, then reconnect. Starting `prev` at `after` instead of `None` does one of the reconnections for free.

@viz Reversing in pairs
`k` is 2. A group that isn't complete stays as it is.
== draw
vals = ["dummy", 1, 2, 3, 4, 5]
nx = [1, 2, 3, 4, 5, None]
before, k, r = 0, 2, 0
while True:
    end = before
    for _ in range(k):
        end = nx[end] if end is not None else None
    if end is None:
        break
    after, first = nx[end], nx[before]
    group = [first, end]
    show(chain(vals, next=list(nx), before=before, end=end, after=after, hi=group), note=f"Walk {k} steps from `before` to find the end of the group. Remember `after`.")
    prev, node = after, first
    while node != after:
        nxt = nx[node]
        nx[node] = prev
        prev, node = node, nxt
    extra = {"ask": ("The arrows inside the group are turned. What must before point at now?", [str(vals[end]), str(vals[first]), str(vals[after])])} if r == 0 else {}
    show(chain(vals, next=list(nx), before=before, first=first, end=end, hi=group), note=f"Turn the group's arrows, starting with `prev = after`, so node {vals[first]} already points onwards.", **extra)
    nx[before] = end
    show(chain(vals, next=list(nx), before=before, first=first, ok=group), note=f"Point `before` at {vals[end]}, the group's new head. The old head, {vals[first]}, is the `before` of the next group.")
    before = first
    r += 1
show(chain(vals, next=list(nx), before=before), note="Only one node is left after `before`, fewer than 2, so it stays.")
@end

@code py Reverse in groups of k
Reverse the nodes `k` at a time and return the head. If fewer than `k` nodes remain at the end, leave them in order. `k` is at least 1.
== starter
def reverse_groups(head, k):
    dummy = ListNode(0, head)
    before = dummy
    return dummy.next
== solution
def reverse_groups(head, k):
    dummy = ListNode(0, head)
    before = dummy
    while True:
        end = before
        for _ in range(k):
            end = end.next
            if end is None:
                return dummy.next
        after = end.next
        first = before.next
        prev, node = after, first
        while node is not after:
            nxt = node.next
            node.next = prev
            prev = node
            node = nxt
        before.next = end
        before = first
== tests
def make(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def read(n):
    out = []
    while n and len(out) < 50:
        out.append(n.val); n = n.next
    return out
check("pairs", read(reverse_groups(make([1, 2, 3, 4, 5]), 2)), [2, 1, 4, 3, 5])
check("threes", read(reverse_groups(make([1, 2, 3, 4, 5, 6, 7]), 3)), [3, 2, 1, 6, 5, 4, 7])
check("k of one", read(reverse_groups(make([1, 2]), 1)), [1, 2])
check("too short", read(reverse_groups(make([1, 2]), 3)), [1, 2])
check("exactly k", read(reverse_groups(make([1, 2, 3]), 3)), [3, 2, 1])
== wrong
def reverse_groups(head, k):
    dummy = ListNode(0, head)
    before = dummy
    while before.next:
        prev, node = None, before.next
        first = node
        for _ in range(k):
            if node is None:
                break
            nxt = node.next
            node.next = prev
            prev = node
            node = nxt
        before.next = prev
        first.next = node
        before = first
    return dummy.next
== hint
First find the group's `end` by stepping `k` times from `before`. If you fall off the list, you're finished.
== hint
Reverse with `prev` starting at `end.next`, until `node` reaches that same node. Then set `before.next = end`, and move `before` to the old first node.
== why
Checking that the whole group exists **before** touching any arrow is what leaves a short tail alone. Each node is visited twice at most, so it's O(n) with O(1) extra memory.
@end

## Links in both directions

In a **doubly linked list** each node has `prev` as well as `next`. A node can then remove itself in O(1), without anyone walking to find its predecessor. Put a fixed, empty **sentinel** node at each end, so that every real node always has a neighbour on both sides and no operation needs an `if`:

```py
def unlink(node):
    node.prev.next = node.next
    node.next.prev = node.prev

def insert_after(left, node):
    node.prev, node.next = left, left.next
    left.next.prev = node
    left.next = node
```

@why Why learn a structure you'll rarely build
Nodes can live anywhere in memory, so inserting never shifts anything, but there's no arithmetic that finds item `k`, and following references is slower than reading neighbouring slots. In everyday Python a `list` or a `deque` is the better choice. Linked nodes earn their place inside other structures: a cache that forgets the least recently used entry keeps a dictionary from key to node, and moves that node to the front with the two functions above. Reversing and merging are also where you learn to change references in a safe order.
@end

@ask
? How do I stop getting the order of assignments wrong?
Draw three boxes with arrows. Before a line overwrites a reference, ask whether it's the last way to reach something. If it is, save it first.
? Can I copy the values into a Python list and work on that?
It gives the right values, but uses O(n) extra memory, and the question usually wants the nodes relinked. Say so in an interview before choosing it.
? Does `while node:` work if a node holds 0?
Yes. It asks whether `node` is `None`, and a node object counts as true whatever its value.
@end

@card What do you save before changing <code>node.next</code>? :: The old <code>node.next</code>, or the rest of the list is lost.
@card While reversing, what do prev and node head? :: prev heads the reversed part, node heads the untouched part.
@card What is a dummy node for? :: It gives the head a predecessor, so changing the first node needs no special case.
@card After moving nodes around, what should you check at the end? :: That the new last node's next is None, or the list may loop.
