---
title: Fold the chain
pattern: Linked list
level: 2
core: no
lesson: dsa/linked-lists
sig: fold(head:List)->List
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: up to 1,000 nodes
---
Rearrange 1 → 2 → 3 → 4 → 5 into 1 → 5 → 2 → 4 → 3: first, last, second, second last, and so on. Relink the nodes without storing them in a list. Return the head.
== cases
[1, 2, 3, 4, 5] => [1, 5, 2, 4, 3]
[1, 2, 3, 4] => [1, 4, 2, 3]
[] => []
== hint
You've seen all three parts: find the middle, reverse, merge.
== hint
Cut after the middle, reverse the second half, then take turns.
== solution
def fold(head):
    if not head:
        return None
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    back, slow.next = slow.next, None
    prev = None
    while back:
        back.next, prev, back = prev, back, back.next
    a, b = head, prev
    while b:
        a.next, a = b, a.next
        b.next, b = a, b.next
    return head
== brute
def fold(head):
    v = []
    while head: v.append(head.val); head = head.next
    out = []
    while v:
        out.append(v.pop(0))
        if v: out.append(v.pop())
    h = None
    for x in reversed(out): h = ListNode(x, h)
    return h
== gen
def gen(rng, n): return [[rng.randint(0, 9) for _ in range(n)]]
== approach
Three small, known steps instead of one clever one. That's how hard list problems are nearly always solved.
== pitfalls
Cut the first half off (`slow.next = None`), or you create a loop.
== follow
Is the list a palindrome, in O(1) space?
Same first two steps, then compare the halves.
