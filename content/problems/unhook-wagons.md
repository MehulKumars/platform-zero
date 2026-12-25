---
title: Recalled wagons
pattern: Linked list
level: 1
core: yes
lesson: dsa/linked-lists
sig: unhook(head:List, code:int)->List
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: up to 2,000 wagons; re-link the existing wagons
---
A freight train is a linked list: each wagon holds a cargo code and is coupled to the next. A code has been recalled, so every wagon carrying it must be uncoupled, wherever it is, including the front. The remaining wagons stay in their order. Return the new first wagon. If the train is empty, or every wagon carries the recalled code, return the empty list. If no wagon carries it, the train is unchanged.
== cases
[3, 7, 5, 7], 7 => [3, 5]
[7, 7, 2], 7 => [2]
[], 4 => []
[4, 4], 4 => []
[1, 2, 3], 9 => [1, 2, 3]
[5, 5, 1, 5, 5], 5 => [1]
[8], 8 => []
== notes
Both wagons with code 7 go, including the last one.
The front two go, so the third wagon leads.
There's nothing to uncouple.
== hint
To take a wagon out of the chain, which other wagon has to change?
== hint
The one before it. The front wagon has none, so put a spare wagon in front of the train and it gets one.
== hint
Stand on the last wagon you're keeping. Look at the next one: if it has the code, link past it and stay; otherwise move onto it.
== solution
def unhook(head, code):
    dummy = ListNode(0, head)
    last_kept = dummy
    while last_kept.next:
        if last_kept.next.val == code:
            last_kept.next = last_kept.next.next
        else:
            last_kept = last_kept.next
    return dummy.next
== brute
def unhook(head, code):
    values = []
    while head:
        if head.val != code: values.append(head.val)
        head = head.next
    new = None
    for v in reversed(values): new = ListNode(v, new)
    return new
== gen
def gen(rng, n): return [[rng.randint(0, 3) for _ in range(rng.randint(0, n + 3))], rng.randint(0, 3)]
def big(rng): return [[1] * 1000 + [7] * 1000, 7]
== approach
A first attempt often removes one matching wagon, then starts again from the front to find the next. All the wagons before the removed one are walked again each time, so with many matches it's O(n²).

Nothing behind you changes after a removal. The wagons you've already kept are settled, so you can carry on from where you are.

In a linked list you remove a wagon by changing the link **before** it. So stand on the last wagon you've kept and judge the one after it.

The front wagon has no wagon before it, which would need separate code. A spare node (a "dummy") placed in front gives it one.

1. Start on the dummy.
2. If the next wagon has the code, set your link to the one after it. Don't move, because the new next wagon hasn't been checked.
3. Otherwise move forward one.
4. At the end, return `dummy.next`, which is the first wagon that survived.

Every round either removes a wagon or moves past one, so there are at most n rounds: O(n) time. You hold only the dummy and one pointer: O(1) space.
== pitfalls
Moving forward after removing. In `[3, 7, 7]` the second 7 is skipped and stays.
Returning `head` at the end. In `[7, 7, 2]` the old head is one of the removed wagons.
Reading `last_kept.next.val` without checking that there is a next wagon, which crashes at the end or on `[]`.
== follow
Can you do it without the dummy node?
Yes. First move `head` forward while it carries the code, and if nothing is left, return the empty list. Then run the same loop starting from `head`, which is now known to stay. It's still O(n) and O(1), with one extra special case to get wrong, which is why the dummy is the usual choice.
== draw
train = [7, 3, 7, 7, 5, 7]; code = 7
values = ["start"] + train; nx = list(range(1, len(values))) + [None]
p = 0; gone = []
def view(**kw):
    return chain(values, next=nx, dim=list(gone), kept=p, **kw)
show(3, view(), vars(code=code), note="`start` is the spare node in front of the train. `kept` always stands on the last wagon that's staying.")
while nx[p] is not None:
    c = nx[p]
    if values[c] == code:
        nx[p] = nx[c]; gone.append(c)
        show(6, view(), vars(code=code), note=f"The next wagon carries {code}. Link past it and stay where you are, because the new next wagon hasn't been checked.", ask=("Two recalled wagons stand in a row. After uncoupling the first, where should `kept` be?", ["where it is", "one step forward"]) if c == 3 else None)
    else:
        p = c
        show(8, view(), vars(code=code), note=f"The next wagon carries {values[c]}, so it stays. Move onto it.")
show(9, chain(["start", 3, 5], ok=[1, 2]), note="There's no next wagon. Return what `start` points at, the wagon with code 3.")
