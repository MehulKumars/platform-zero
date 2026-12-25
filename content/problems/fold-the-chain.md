---
title: Fold the chain
pattern: Linked list
level: 2
core: yes
lesson: dsa/fast-slow
sig: fold(head:List)->List
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 0 to 2,000 nodes
---
A photographer wants a row of guests, stored as a linked list, reseated: 1 → 2 → 3 → 4 → 5 becomes 1 → 5 → 2 → 4 → 3. That's first, last, second, second last, and so on until everyone is placed. Relink the nodes without storing them in a list, and return the head. With an odd count the middle guest ends up last. An empty row stays empty.
== cases
[1, 2, 3, 4, 5] => [1, 5, 2, 4, 3]
[1, 2, 3, 4] => [1, 4, 2, 3]
[] => []
[6]
[1, 2]
[3, 3, 8, 9, 3, 1, 4]
== notes
Guests are taken in turn from the front and from the back.
With an even count the two halves are the same size.
Nobody is there to move.
== hint
The new row takes guests from the front and from the back. Which of those two directions can a linked list not walk?
== hint
If the second half pointed the other way, the back of the row would be a front, and you could take turns from two ordinary chains.
== hint
Three jobs: find the middle with a slow and a fast pointer, cut there and reverse the second half, then weave the two halves, saving each next node before you overwrite it.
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
def big(rng): return [[rng.randint(0, 9) for _ in range(2000)]]
== approach
The direct solution keeps the first guest, walks to the end to fetch the last one, moves it behind the first, and repeats with what's left. Every fetch walks the whole remaining row again to find its end, so it costs O(n²).

The walking is needed only because arrows point one way. The guests you take from the back come in the order n, n-1, n-2: that's the second half read backwards. Turn the arrows of the second half once, and every "last guest" is at the front of a chain.

1. Find the middle. Move `slow` one link and `fast` two. When `fast` can't go on, `slow` ends the first half, which gets the extra guest if the count is odd.
2. Cut after `slow`.
3. Reverse the second half.
4. Weave: take one from the first half, one from the reversed half, and repeat until the second is used up.

The second half is never longer than the first, so when it runs out, anything left of the first half is already linked in the right place.

Each step passes over the row at most once and keeps a few references: O(n) time and O(1) space.
== pitfalls
- Not cutting the first half off. On `[1, 2, 3, 4]` the old link from 2 to 3 survives the reversal, and node 3 ends up pointing at itself, a loop.
- Overwriting `a.next` before remembering it. On `[1, 2, 3]` guest 2 is no longer reachable.
- Weaving `while a` instead of `while b`. With five guests the second half ends first and you read an arrow of nothing.
- Forgetting the empty row, where `fast.next` crashes.
== follow
Is a chain of numbers the same read forwards and backwards? Use O(1) extra space.
Find the middle and reverse the second half, exactly as here. Then walk both halves side by side and compare values until the second one ends. Reverse the second half again and reattach it if the caller expects the chain unchanged.
== draw
guests = [1, 2, 3, 4, 5, 6]
nxt = [1, 2, 3, 4, 5, None]
slow = fast = 0
show(4, chain(guests, next=nxt, slow=slow, fast=fast), note="First job: find the middle. Both pointers start at the head.")
while nxt[fast] is not None and nxt[nxt[fast]] is not None:
    slow, fast = nxt[slow], nxt[nxt[fast]]
    show(6, chain(guests, next=nxt, slow=slow, fast=fast), note="`slow` moves one link and `fast` two, so `slow` stays about halfway.")
back = nxt[slow]
nxt[slow] = None
show(7, chain(guests, next=nxt, slow=slow, back=back), note=f"`fast` can't take two more links, so guest {guests[slow]} ends the first half. Cut there.")
prev = None
while back is not None:
    after = nxt[back]
    nxt[back] = prev
    prev, back = back, after
    show(10, chain(guests, next=nxt, ok=range(3, prev + 1), prev=prev, back=back), note=f"Second job: turn the arrow of guest {guests[prev]} around.")
a, b = 0, prev
show(11, chain(guests, next=nxt, a=a, b=b), note="Third job: weave. `a` is the front of the first half, `b` the front of the reversed half.", ask=("Which guest goes right after guest 1?", ["6", "2", "4"]))
def guest(i):
    return "nothing" if i is None else f"guest {guests[i]}"
placed = []
while b is not None:
    after_a = nxt[a]
    nxt[a] = b
    placed.append(a)
    a = after_a
    show(13, chain(guests, next=nxt, ok=placed, a=a, b=b), note=f"Point guest {guests[placed[-1]]} at {guest(b)}. `a` already remembers {guest(a)}.")
    after_b = nxt[b]
    nxt[b] = a
    placed.append(b)
    b = after_b
    show(14, chain(guests, next=nxt, ok=placed, a=a, b=b), note=f"Point guest {guests[placed[-1]]} back into the first half, at {guest(a)}.")
order, i = [], 0
while i is not None:
    order.append(guests[i])
    i = nxt[i]
show(15, chain(order, ok=range(6)), note="The second half is used up. Following the arrows from the head gives the folded row.")
