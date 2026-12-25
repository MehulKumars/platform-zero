---
title: Sort the sensor log
pattern: Sorting
level: 2
core: yes
lesson: dsa/sorting
sig: sort_log(head:List)->List
time: O(n log n)
space: O(log n)
decoys: O(n²), O(n), O(n log² n)
limits: 0 to 2,000 readings, each from -1,000,000 to 1,000,000
---
A factory's sensor adds each reading to a linked list as it arrives, shift after shift. The quality team wants the whole log from lowest to highest. Sort it by relinking the nodes you were given, without copying the readings into an array or list, and return the new head. Equal readings all stay. An empty log stays empty.
== cases
[21, 4, 18, 4, 9] => [4, 4, 9, 18, 21]
[3, -7] => [-7, 3]
[] => []
[5]
[1, 2, 3, 4]
[4, 3, 2, 1]
[8, 8, 8]
[0, -1, 5, -1, 2, 5, 0]
== notes
Both readings of 4 are kept.
A reading below zero sorts before the others.
An empty log has nothing to sort.
== hint
Sorting methods that jump to position `i` are painful here. What can you do cheaply with two chains that are each already sorted?
== hint
Merging two sorted chains takes one pass and no new nodes. And a chain of one reading is already sorted.
== hint
Cut the chain in the middle with a slow and a fast pointer, sort each half by calling the function again, then merge the two results.
== solution
def sort_log(head):
    if not head or not head.next:
        return head
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    second, slow.next = slow.next, None
    a, b = sort_log(head), sort_log(second)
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
def sort_log(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    result = None
    for x in sorted(values, reverse=True):
        result = ListNode(x, result)
    return result
== gen
def gen(rng, n): return [[rng.randint(-4, 4) for _ in range(rng.randint(0, 2 * n))]]
def big(rng): return [[rng.randint(-1000000, 1000000) for _ in range(2000)]]
== approach
The usual first idea is insertion sort: take readings one at a time and walk the sorted chain to find each one's place. Every walk compares against the same small readings again, and forgets what the previous walk learned. That's O(n²).

Two chains that are already sorted can be joined in one pass, because the smallest remaining reading is always at the front of one of them. Each comparison settles one reading for good. This suits a linked list well: merging only changes arrows.

To get sorted chains, work downwards:

1. A chain of zero or one reading is sorted. Return it.
2. Otherwise find the middle: `slow` moves one link while `fast` moves two.
3. Cut after `slow`.
4. Sort both halves with the same function.
5. Merge them, behind a placeholder node.

Why it's right: if both recursive calls return sorted chains, the merge gives a sorted chain with all their readings. The smallest chains are sorted to begin with, so every level above them is too.

Halving 2,000 gives about 11 levels. Each level merges n readings in total, so the time is O(n log n). No nodes are copied. The only extra memory is the stack of waiting calls, O(log n).
== pitfalls
- Starting `fast` on `head` instead of `head.next`. With two readings, such as `[3, -7]`, `slow` moves to the second one, the first half is the whole chain, and the calls never end.
- Forgetting to cut with `slow.next = None`. The first half still runs into the second, so it never gets shorter.
- Merging by calling a function once per node. The waiting calls take O(n) memory, and a long log hits the call depth limit.
- Dropping the leftover chain after the merge loop, which loses the largest readings.
== follow
Sort it with O(1) extra space, with no recursion.
Merge from the bottom up: first join neighbouring pieces of length 1, then pieces of length 2, then 4, doubling until one piece covers the chain. Each round walks the chain, cutting off two pieces and merging them onto the end of the result. It's still O(n log n) time, and only a few references are kept.
== draw
readings = [21, 4, 18, 4, 9, -2]
def sort(xs):
    if len(xs) < 2:
        return xs
    mid = (len(xs) + 1) // 2
    left, right = xs[:mid], xs[mid:]
    show(7, chain(left, name="first half"), chain(right, name="second half"), note=f"`slow` stops on {left[-1]}. Cut after it and sort each half on its own.")
    a, b = sort(left), sort(right)
    merged, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i]); i += 1
        else:
            merged.append(b[j]); j += 1
    merged += a[i:] + b[j:]
    extra = {"ask": ("Which reading does the last merge link first?", [str(min(a[0], b[0])), str(max(a[0], b[0]))])} if len(xs) == len(readings) else {}
    if extra:
        show(10, chain(a, name="sorted a"), chain(b, name="sorted b"), note="Both halves are sorted. Only their two front readings can be the smallest.", **extra)
    show(16, chain(a, name="sorted a"), chain(b, name="sorted b"), chain(merged, name="merged"), note=f"Merge {', '.join(map(str, a))} with {', '.join(map(str, b))} by taking the smaller front each time.")
    return merged
show(1, chain(readings, name="log"), note="Six readings in arrival order.")
result = sort(readings)
show(17, chain(result, name="log", ok=range(len(result))), note="The last merge has joined everything.")
