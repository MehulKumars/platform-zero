---
title: Two clinic queues
pattern: Linked list
level: 1
core: yes
lesson: dsa/linked-lists
sig: splice(a:List, b:List)->List
time: O(n + m)
space: O(1)
decoys: O(n · m), O((n + m) log(n + m)), O((n + m)²)
limits: 0 to 1,000 patients in each queue; each queue is sorted, earliest first
---
A clinic closes one of its two desks. Each desk has a queue stored as a linked list of appointment times, in minutes after opening, already sorted from earliest to latest. Join them into one queue in time order by relinking the existing nodes, and return its first node. When two patients have the same time, the one from queue `a` goes first. Either queue, or both, may be empty.
== cases
[10, 25, 40], [15, 20, 50] => [10, 15, 20, 25, 40, 50]
[5, 30], [30, 30, 35] => [5, 30, 30, 30, 35]
[], [12] => [12]
[], []
[8, 9], []
[50, 60], [1, 2]
== notes
The next patient is always at the front of one of the two queues.
All three patients booked at 30 stay, with the one from queue `a` ahead.
Queue `a` is empty, so queue `b` is already the answer.
== hint
You're the receptionist and both queues are in order. Who can possibly be first in the joined queue?
== hint
Only the two people at the front can be next. Once you take one, the same is true of what's left.
== hint
Keep the front of each queue and the last node of the joined queue. An extra empty node at the start means the first patient needs no special case.
== solution
def splice(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next
== brute
def splice(a, b):
    values = []
    for head in (a, b):
        while head:
            values.append(head.val)
            head = head.next
    result = None
    for x in sorted(values, reverse=True):
        result = ListNode(x, result)
    return result
== gen
def gen(rng, n):
    return [sorted(rng.randint(0, 8) for _ in range(rng.randint(0, n))), sorted(rng.randint(0, 8) for _ in range(rng.randint(0, n)))]
def big(rng):
    return [sorted(rng.randint(0, 100000) for _ in range(1000)), sorted(rng.randint(0, 100000) for _ in range(1000))]
== approach
A common first try inserts the patients of `b` into `a` one at a time, searching from the front of `a` for each. The second patient of `b` is at least as late as the first, yet the search walks past all the same early times again. With n and m patients that can cost n · m steps.

Both queues are sorted, so the earliest patient still waiting is at the front of `a` or at the front of `b`. Nobody deeper in either queue can be earlier than the person ahead of them. One comparison therefore settles the next place, and it stays settled.

1. Start the joined queue with an empty placeholder node, and keep `tail`, its last node.
2. While both queues have someone, link the earlier front node after `tail`. Use `<=` so that `a` wins ties.
3. Advance that queue and move `tail`.
4. When one queue runs out, link the whole rest of the other. It's sorted and nobody in it is earlier than what's already placed.
5. Return the node after the placeholder.

Every comparison places one patient, so there are at most n + m of them: O(n + m) time. Only the arrows change and you hold a few references, so the extra space is O(1).
== pitfalls
- Stopping when one queue ends and forgetting the rest. On `[10], [15, 20]` the answer loses 15 and 20.
- Appending the leftovers one node at a time is harmless but unneeded. They're already linked, so one assignment joins them all.
- Forgetting to move `tail`. On `[10, 25], [15]` each new node overwrites the previous link and patients vanish.
- Choosing the first node with separate code and crashing on `[], [12]`. The placeholder node makes the empty queue ordinary.
== follow
There are k desks instead of two. How do you join all the queues?
Keep the front node of every queue in a min heap. Take the smallest, link it after `tail`, and push the node behind it. Each of the N patients goes through the heap once, so it takes O(N log k) time and O(k) space. Merging the queues in pairs, round after round, gets the same time.
== draw
a, b = [10, 25, 40], [15, 20, 50]
i = j = 0
done = []
def picture():
    return [chain(a[i:], name="queue a") if a[i:] else vars("queue a", a=None), chain(b[j:], name="queue b") if b[j:] else vars("queue b", b=None), chain(done, name="joined") if done else vars("joined", tail="placeholder only")]
show(2, *picture(), note="The joined queue holds only the placeholder, and both queues are waiting.")
while i < len(a) and j < len(b):
    x, y = a[i], b[j]
    show(4, *picture(), note=f"Compare the two fronts, {x} and {y}. Nobody behind them can be earlier.", **({"ask": ("Who is linked next?", [f"{y}, from queue b", f"{x}, from queue a"] if y < x else [f"{x}, from queue a", f"{y}, from queue b"])} if len(done) == 1 else {}))
    if x <= y:
        done.append(x); i += 1; show(5, *picture(), note=f"{x} is no later than {y}, so link it after `tail` and step along queue `a`.")
    else:
        done.append(y); j += 1; show(7, *picture(), note=f"{y} is earlier than {x}, so link it after `tail` and step along queue `b`.")
left = a[i:] or b[j:]
done += left; i, j = len(a), len(b)
show(9, *picture(), note=f"One queue is empty. The rest of the other ({', '.join(map(str, left))}) is already in order, so one link attaches it all.")
