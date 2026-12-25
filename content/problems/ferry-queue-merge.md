---
title: Two queues, one ferry
pattern: Two pointers
level: 1
core: yes
lesson: dsa/two-pointers
sig: board(first:int[], m:int, second:int[])->void
time: O(n + m)
space: O(1)
decoys: O((n + m) log(n + m)), O(n · m), O(log(n + m))
limits: 0 to 50,000 tickets in each queue; numbers are at least 1 and may repeat; change `first` in place
---
Two ferry queues are about to board as one, lowest ticket number first. Both are already sorted. `first` holds its `m` tickets at the front, followed by one empty slot, written 0, for every ticket in `second`. Change `first` **in place** so it holds all the tickets in ascending order, keeping repeated numbers. Return nothing. Either queue may be empty. (`n` is the length of `second`.)
== cases
[2, 5, 9, 0, 0], 3, [1, 7] => [1, 2, 5, 7, 9]
[0, 0], 0, [3, 4] => [3, 4]
[1, 6], 2, [] => [1, 6]
[4, 4, 0], 2, [4] => [4, 4, 4]
[], 0, [] => []
[8, 9, 0, 0], 2, [1, 2] => [1, 2, 8, 9]
[1, 2, 0, 0], 2, [8, 9] => [1, 2, 8, 9]
== notes
Ticket 1 goes to the very front and 7 fits between 5 and 9.
The first queue has nobody, so the second one fills the slots.
There's nothing to add.
== hint
Which slots of `first` can you write into without destroying a ticket you haven't placed yet?
== hint
The empty slots are at the back, and the back is where the largest tickets belong.
== hint
Keep three positions: the last unplaced ticket of each queue, and the slot to write. Put the larger of the two tickets in the slot and step backwards.
== solution
def board(first, m, second):
    i = m - 1
    j = len(second) - 1
    write = m + len(second) - 1
    while j >= 0:
        if i >= 0 and first[i] > second[j]:
            first[write] = first[i]
            i -= 1
        else:
            first[write] = second[j]
            j -= 1
        write -= 1
== brute
def board(first, m, second):
    first[:] = sorted(first[:m] + second)
== gen
def gen(rng, n):
    a = sorted(rng.randint(1, 8) for _ in range(rng.randint(0, n)))
    b = sorted(rng.randint(1, 8) for _ in range(rng.randint(0, n)))
    return [a + [0] * len(b), len(a), b]
def big(rng):
    return [list(range(20001, 40001)) + [0] * 20000, 20000, list(range(1, 20001))]
== slow
def board(first, m, second):
    for ticket in second:
        p = 0
        while p < m and first[p] <= ticket:
            p += 1
        for q in range(m, p, -1):
            first[q] = first[q - 1]
        first[p] = ticket
        m += 1
== wrong
def board(first, m, second):
    i, j, write = m - 1, len(second) - 1, len(first) - 1
    while i >= 0 and j >= 0:
        if first[i] > second[j]:
            first[write] = first[i]
            i -= 1
        else:
            first[write] = second[j]
            j -= 1
        write -= 1
== wrong
def board(first, m, second):
    i = j = 0
    old = first[:]
    for w in range(len(first)):
        if i < m and j < len(second):
            if old[i] < second[j]:
                first[w] = old[i]
                i += 1
            else:
                first[w] = second[j]
                j += 1
== approach
A common first attempt takes each ticket of `second`, finds its place in `first`, and shifts the later tickets back to make room. The same tickets get shifted once for every newcomer in front of them, up to O(n · m).

Merging two sorted lists is cheap when you write into an empty list: compare the two front tickets and take the smaller. Here, though, the front of `first` is occupied, so writing there would destroy tickets.

The back is free. The largest ticket of all is at the end of one of the two queues, and it belongs in the last slot. The same is then true for what remains.

1. Point `i` at the last ticket of `first`, `j` at the last of `second`, and `write` at the last slot.
2. Copy the larger of the two tickets to `write`, and step that pointer and `write` back.
3. When `first` runs out, keep copying from `second`.
4. Stop when `second` is used up. The tickets left in `first` are already in place.

Nothing is lost: `write` is always exactly `j + 1` slots ahead of `i`, so while `second` has tickets it never lands on an unread one.

Every step places one ticket, so the time is O(n + m). Three positions make the space O(1).
== pitfalls
Stopping as soon as either queue runs out leaves tickets behind: `[8, 9, 0, 0]` with `[1, 2]` still needs 1 and 2 copied.

Reading `first[i]` when `i` is -1 gets the last slot in Python, not an error. Test `i >= 0` before comparing, or `[0, 0]`, `m = 0`, `[3, 4]` goes wrong.

Using `len(first) - 1` for `i` starts on an empty 0 slot. The real tickets end at `m - 1`.

Writing from the front overwrites unread tickets: with `[2, 5, 0]` and `[1]`, the 1 lands on the 2.
== follow
There are `k` sorted queues instead of two. How would you merge them?
Keep a min-heap holding the front ticket of each queue. Take the smallest, write it to the output, and push the next ticket from the same queue. With `N` tickets in total this is O(N log k).
== follow
The result should list each ticket number only once. Can you still do it in place?
Merge as before, then walk the result with a read and a write position, copying a number only when it differs from the last one written. Clear the slots left at the end. It stays O(n + m) time and O(1) space.
== draw
first = [2, 5, 9, 0, 0, 0]
m = 3
second = [1, 5, 7]
i, j, write = m - 1, len(second) - 1, len(first) - 1
def view(**kw):
    a = {k: v for k, v in (("i", i), ("write", write)) if v >= 0}
    return (array(first, name="first", ok=range(write + 1, len(first)), **a, **kw), array(second, name="second", dim=range(j + 1, len(second)), **({"j": j} if j >= 0 else {})))
show([2, 3, 4], *view(), note="`i` and `j` point at the largest unplaced ticket of each queue. `write` starts at the last empty slot.")
while j >= 0:
    mine = i >= 0 and first[i] > second[j]
    show(6, *view(), note=f"Compare {first[i] if i >= 0 else 'nothing'} with {second[j]}. The larger one belongs in slot {write}.", ask=("Which goes in the slot?", [f"{first[i]} from first", f"{second[j]} from second"] if mine else [f"{second[j]} from second", f"{first[i]} from first"]) if write in (5, 2) else None)
    if mine:
        value = first[i]
        first[write] = value
        i -= 1
        line = [7, 8]
    else:
        value = second[j]
        first[write] = value
        j -= 1
        line = [10, 11]
    write -= 1
    show(line, *view(), note=f"{value} is placed. That pointer and `write` step left.")
show(5, array(first, ok=range(len(first))), note="`second` is used up. The ticket still at the front of `first` never needed to move.")
