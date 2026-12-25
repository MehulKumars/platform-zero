---
title: Flip the rowers in crews
pattern: Linked list
level: 3
core: yes
lesson: dsa/linked-lists
sig: flip(head:List, k:int)->List
time: O(n)
space: O(1)
decoys: O(n²), O(n · k), O(n log n)
limits: 0 to 2,000 rowers; 1 ≤ k ≤ 100,000
---
A rowing club keeps its launch order as a linked list, one rower's number per node. The coach splits it from the front into crews of `k` and wants each full crew's order reversed, while the crews themselves stay in place. If fewer than `k` rowers are left at the end, they keep their order. Relink the nodes, don't just swap the numbers, and return the new head.
== cases
[1, 2, 3, 4, 5, 6, 7, 8], 3 => [3, 2, 1, 6, 5, 4, 7, 8]
[1, 2, 3, 4], 2 => [2, 1, 4, 3]
[5, 6], 3 => [5, 6]
[], 2
[9, 8, 7], 1
[4, 5, 6], 3
[1, 2, 3, 4, 5], 2
== notes
Two crews of three are reversed. Rowers 7 and 8 are not a full crew.
Two full crews of two.
There aren't three rowers, so nothing changes.
== hint
Before you reverse anything, what do you need to know about the rowers in front of you?
== hint
One crew is an ordinary list reversal that stops after `k` nodes. The work is in the two joins: to the part before it and to the part after it.
== hint
Keep the node just before the crew. Count `k` nodes ahead to find the crew's last one, reverse the crew so that it starts out pointing at what follows, then link the node before to the new front.
== solution
def flip(head, k):
    dummy = ListNode(0, head)
    before = dummy
    while True:
        last = before
        for _ in range(k):
            last = last.next
            if not last:
                return dummy.next
        after = last.next
        prev, node = after, before.next
        while node != after:
            node.next, prev, node = prev, node, node.next
        first = before.next
        before.next = last
        before = first
== brute
def flip(head, k):
    v = []
    while head:
        v.append(head.val)
        head = head.next
    for start in range(0, len(v) - k + 1, k):
        v[start:start + k] = v[start:start + k][::-1]
    result = None
    for x in reversed(v):
        result = ListNode(x, result)
    return result
== gen
def gen(rng, n):
    xs = [rng.randint(0, 9) for _ in range(rng.randint(0, n))]
    return [xs, rng.randint(1, len(xs) + 2)]
def big(rng): return [[rng.randint(0, 999) for _ in range(2000)], 2]
== approach
A first attempt often handles crew number 0, then crew number 1, and finds each one by walking from the head. The walk to crew 10 passes all the rowers of crews 0 to 9 again, so small crews in a long list cost O(n²).

You never need to go back. When a crew is finished, you know its last node, and that's exactly the node in front of the next crew. Keep it.

For each crew:

1. From `before`, step `k` times. If the list ends first, the rest is a short tail: stop.
2. Remember `after`, the node following the crew.
3. Reverse the crew's arrows with the usual loop, but start `prev` at `after` instead of at nothing. The crew's old first rower then points to the rest of the list.
4. Link `before` to the old last rower, now the front.
5. The old first rower is now the crew's last, so it becomes the next `before`.

A placeholder node in front of the head serves as `before` for the first crew. After each crew the list is complete and correct up to `before`, which is why stopping at any short tail is safe.

Each node is counted once and turned at most once: O(n) time. Only a handful of references are kept: O(1) space.
== pitfalls
- Reversing before checking that the crew is full. On `[5, 6], 3` the two rowers get swapped.
- Starting `prev` at nothing and never reconnecting. On `[1, 2, 3, 4], 2` everything after the first crew is lost.
- Moving `before` to the node that is now the crew's front. The next crew then overlaps this one, and `[1, 2, 3, 4], 2` comes out wrong.
- A recursive call per crew keeps one call waiting for every crew, which breaks the O(1) space promise.
== follow
The short tail should be reversed too. What changes?
The counting loop no longer returns when the list ends early. Instead, take `after` as empty, reverse whatever rowers are there, link them to `before` and stop. In the current code you'd count how many nodes are available, up to `k`, and treat that as the crew's size.
== draw
rowers = [1, 2, 3, 4, 5, 6, 7, 8]
k = 3
v = ["start"] + rowers
nxt = [i + 1 for i in range(len(rowers))] + [None]
before = 0
show(3, chain(v, next=nxt, before=before), vars(k=k), note="`before` starts on a placeholder in front of the first rower.")
while True:
    last, steps = before, 0
    while steps < k and last is not None:
        last = nxt[last]
        steps += 1
    if last is None:
        break
    after = nxt[last]
    first = nxt[before]
    crew, i = [], first
    while i != after:
        crew.append(i)
        i = nxt[i]
    show(10, chain(v, next=nxt, hi=crew, before=before, last=last, after=after), note=f"Step {k} times from `before`. The crew is full, ending at rower {v[last]}.")
    prev, node = after, first
    turned = []
    while node != after:
        follow = nxt[node]
        nxt[node] = prev
        turned.append(node)
        prev, node = node, follow
        show(13, chain(v, next=nxt, hi=crew, ok=turned, before=before, prev=prev, node=node), note=f"Turn rower {v[prev]} to point at " + ("nothing." if nxt[prev] is None else f"rower {v[nxt[prev]]}."), **({"ask": ("Why does the first rower of the crew point to rower 4?", ["`prev` started at `after`", "the arrow was never changed", "`before` points there"])} if len(turned) == 1 and before == 0 else {}))
    nxt[before] = last
    before = first
    show(15, chain(v, next=nxt, ok=crew, before=before), note=f"Link the previous part to rower {v[last]}. Rower {v[first]} is now the crew's last, so it becomes `before`.")
order, i = [], nxt[0]
while i is not None:
    order.append(v[i])
    i = nxt[i]
show(9, chain(order), note="Counting from `before` runs off the end, so rowers 7 and 8 stay as they are.")
