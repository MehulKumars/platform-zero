---
title: Turn the route around
pattern: Linked list
level: 1
core: yes
lesson: dsa/linked-lists
sig: turn(head:List)->List
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 0 to 2,000 stops
---
A delivery van's route is stored as a linked list: each node holds one stop number and points to the next stop. In the evening the van drives the same route home, last stop first. Turn the chain around by changing where the nodes point, and return the new first node. An empty route stays empty. A stop number can appear more than once, and every visit is kept.
== cases
[4, 8, 15, 16] => [16, 15, 8, 4]
[7, 3, 7] => [7, 3, 7]
[] => []
[9]
[1, 2]
== notes
The last stop, 16, becomes the first, and the arrows all point the other way.
The route reads the same in both directions, but the two 7s have swapped places.
There are no stops, so there is nothing to turn.
== hint
Stand at one node of the chain. Which single thing about it has to change for the route to run backwards?
== hint
Each node only needs to point at the node that was before it. Changing that arrow destroys your only way to the rest of the route, unless you've written it down first.
== hint
Keep three places: the node you came from, the node you're on, and the one after it, saved before you touch the arrow.
== solution
def turn(head):
    prev = None
    node = head
    while node:
        after = node.next
        node.next = prev
        prev = node
        node = after
    return prev
== brute
def turn(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    result = None
    for x in values:
        result = ListNode(x, result)
    return result
== gen
def gen(rng, n): return [[rng.randint(0, 5) for _ in range(rng.randint(0, n))]]
def big(rng): return [[rng.randint(0, 999) for _ in range(2000)]]
== approach
The first idea is often to take the last stop off the old chain and add it to a new one, again and again. It works, but a linked list can only be followed forwards, so finding the last node means walking the whole chain. You walk the first stop once for every node after it, which is about n² / 2 steps.

Look at what has to be true at the end. No node needs to move. Each one only has to point at its old predecessor instead of its old successor. When you walk forwards, the predecessor is the node you were on a moment ago, so you already have it.

1. Keep `prev`, the part already turned, which starts empty.
2. On the current node, save `after = node.next`. Without it the rest of the route is lost.
3. Point the node at `prev`.
4. Move on: `prev` becomes this node, `node` becomes `after`.

After every round, the chain starting at `prev` is exactly the stops seen so far in reverse order, and `node` starts the untouched rest. When nothing is left, `prev` is the whole route backwards.

Each node is visited once, so the time is O(n). You hold three references however long the route is, so the extra space is O(1).
== pitfalls
- Turning the arrow before saving the next node. On `[4, 8]`, node 4 is pointed at nothing and you can no longer reach 8, so the answer is `[4]`.
- Returning `head` at the end. It's now the last node, so `[4, 8, 15]` gives `[4]`. The new first node is `prev`.
- Starting with `prev = head`. The first node then points at itself and the chain never ends.
- A recursive version is correct but keeps one waiting call per stop. That is O(n) extra memory, and a long enough route hits the call depth limit.
== follow
Turn around only the stops from position `i` to position `j`, and leave the rest as it is.
Walk to the node just before position `i`, using an extra node in front of the head so that `i = 1` needs no special case. Run the same three-reference loop for `j - i + 1` nodes. Then connect the node before the segment to the segment's new first node, and the segment's old first node to whatever came after. It's still one pass and O(1) space.
== draw
stops = [4, 8, 15, 16, 23]
nxt = [1, 2, 3, 4, None]
prev, node = None, 0
show(3, chain(stops, next=nxt, prev=prev, node=node), note="Nothing is turned yet, so `prev` is empty and `node` is the first stop.")
while node is not None:
    after = nxt[node]
    where = "nothing" if after is None else f"stop {stops[after]}"
    show(5, chain(stops, next=nxt, hi=node, prev=prev, node=node, after=after), note=f"Save {where} in `after` before touching the arrow of stop {stops[node]}.")
    nxt[node] = prev
    target = "nothing" if prev is None else f"stop {stops[prev]}"
    show(6, chain(stops, next=nxt, ok=range(node + 1), prev=prev, node=node, after=after), note=f"Point stop {stops[node]} back at {target}. It now leads the turned part.", **({"ask": ("How can the loop still reach the rest of the route?", ["through `after`", "through the arrow of this node", "through `prev`"])} if node == 1 else {}))
    prev, node = node, after
show(9, chain(stops, next=nxt, ok=range(5), prev=prev), note="`node` ran off the end, so every arrow is turned. `prev` is the new first stop.", ask=("What does the function return?", ["`prev`", "`head`", "`node`"]))
