---
title: Linked lists
goal: Rewire pointers without losing the rest of the list.
min: 10
needs: py/mutability
---
A linked list is a chain: each node holds a value and points to the next one. You'll rarely use one directly, but it's the clearest way to practise **moving references in the right order**.

```py
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
```

@code py Reverse the chain
Turn every arrow round and return the new first node. (`ListNode` is already defined.)
== starter
def reverse(head):
    prev = None
    node = head
    while node:
        break
    return prev
== solution
def reverse(head):
    prev = None
    node = head
    while node:
        after = node.next
        node.next = prev
        prev = node
        node = after
    return prev
== tests
def make(xs):
    h = None
    for x in reversed(xs): h = ListNode(x, h)
    return h
def read(n):
    out = []
    while n and len(out) < 50: out.append(n.val); n = n.next
    return out
check("three", read(reverse(make([1, 2, 3]))), [3, 2, 1])
check("one", read(reverse(make([1]))), [1])
check("empty", reverse(None), None)
== wrong
def reverse(head):
    prev = None
    node = head
    while node:
        node.next = prev
        prev = node
        node = node.next
    return prev
== hint
Once you change `node.next`, the way to the rest is gone. Save it first.
== hint
Four steps each round: save the next, turn the arrow, move `prev`, move `node`.
== why
Try **Step through** and watch the three names walk along together.
@end

Two tricks solve most list problems:

- A **dummy** node in front, so the first node isn't a special case.
- A **slow and a fast** pointer. When fast reaches the end, slow is in the middle. If there's a loop, fast catches slow.

@code py Merge two sorted chains
Join two sorted lists into one sorted list by relinking the nodes.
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
    h = None
    for x in reversed(xs): h = ListNode(x, h)
    return h
def read(n):
    out = []
    while n and len(out) < 50: out.append(n.val); n = n.next
    return out
check("interleaved", read(merge(make([1, 4]), make([2, 3, 9]))), [1, 2, 3, 4, 9])
check("one empty", read(merge(None, make([5]))), [5])
check("both empty", merge(None, None), None)
== hint
`tail` is the last node of the result so far. Hang the smaller of the two on it, then step forward.
== hint
When one list runs out, hang on the whole rest of the other: `tail.next = a or b`.
@end

@quiz How do you detect a loop without extra memory?
- Count the nodes | With a loop you'd count for ever.
- Store visited nodes in a set | Correct, but it takes O(n) memory.
+ Two pointers, one twice as fast: if there's a loop, they meet | Right. Once both are inside, the gap shrinks by one each step.

@end

@ask
? When is a linked list better than an array?
When you hold a node already and need to insert or remove there in O(1), as in an LRU cache. Otherwise arrays win, because their items sit side by side in memory.
? How do I avoid mistakes?
Draw three nodes and the arrows, and do each line on paper. Everyone does this.
@end

@card What do you save before changing <code>node.next</code>? :: The old <code>node.next</code>, or you lose the rest of the list.
@card What is a dummy node for? :: It sits before the head, so inserting or removing the first node isn't a special case.
