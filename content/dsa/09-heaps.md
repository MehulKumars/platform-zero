---
title: Heaps
goal: Always get the smallest or largest next, without sorting everything.
min: 10
needs: dsa/trees
---
**When to think of it:** "the k largest", "the next most urgent", "merge many sorted things", or a changing collection where you keep needing the minimum.

A heap keeps the smallest on top. Push and pop cost O(log n), and looking at the top costs nothing.

```py
import heapq
h = []
heapq.heappush(h, 5)
heapq.heappush(h, 2)
h[0]                  # 2
heapq.heappop(h)      # 2
```

@predict py
import heapq
h = [5, 1, 4]
heapq.heapify(h)
print(h[0])
heapq.heappush(h, 0)
print(heapq.heappop(h), heapq.heappop(h))
== output
1
0 1
== why
`heapify` arranges a list in O(n). Python's heap always gives the **smallest**. For the largest, store negative numbers.
@end

@code py The k largest
Return the `k` largest numbers, largest first. The input can be endless-ish: keep at most `k` items in memory.
== starter
import heapq

def k_largest(stream, k):
    heap = []
    for x in stream:
        pass
    return heap
== solution
import heapq

def k_largest(stream, k):
    heap = []
    for x in stream:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted(heap, reverse=True)
== tests
check("example", k_largest([3, 9, 1, 7, 8], 2), [9, 8])
check("duplicates count", k_largest([5, 5, 1], 2), [5, 5])
check("fewer than k", k_largest([2], 3), [2])
check("works on a generator", k_largest((i * 37 % 101 for i in range(1000)), 3), sorted((i * 37 % 101 for i in range(1000)), reverse=True)[:3])
== wrong
import heapq
def k_largest(stream, k):
    heap = []
    for x in stream:
        heapq.heappush(heap, -x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted((-x for x in heap), reverse=True)
== hint
Keep a club of the k best so far. Who gets thrown out when someone better arrives?
== hint
The **smallest** member leaves. So you want a heap with the smallest on top, even though you're after the largest.
== why
O(n log k) time and O(k) memory. For a billion numbers and k = 10, that's the difference between possible and impossible.
@end

@code py Fewest rooms
Meetings are `[start, end]` pairs. How many rooms do you need so that none overlap? One ending at 10 and another starting at 10 can share a room.
== starter
import heapq

def rooms(meetings):
    ends = []   # when each room in use becomes free
    return 0
== solution
import heapq

def rooms(meetings):
    ends = []
    for start, end in sorted(meetings):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)
== tests
check("overlapping", rooms([[0, 30], [5, 10], [15, 20]]), 2)
check("back to back", rooms([[9, 10], [10, 11]]), 1)
check("none", rooms([]), 0)
check("all at once", rooms([[1, 5], [1, 5], [1, 5]]), 3)
check("order doesn't matter", rooms([[15, 20], [0, 30], [5, 10]]), 2)
== wrong
import heapq
def rooms(meetings):
    ends = []
    for start, end in sorted(meetings):
        if ends and ends[0] < start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)
== hint
Go through the meetings by start time. Which room should you check first? The one that's free soonest.
== hint
If it's free by the time this meeting starts, reuse it: replace its end time. Otherwise open a new room.
@end

@quiz You need the median of numbers as they arrive. What works?
- Sort after each one | Correct, but O(n log n) every time.
+ Two heaps: the smaller half with its largest on top, the larger half with its smallest on top | Right. Keep their sizes equal, and the median is always at the tops.
- One heap | It only gives you one end.

@end

@ask
? Heap or sorted list?
A sorted list costs O(n) per insertion. A heap costs O(log n), but gives you only the smallest item, not an order.
? How do I store more than a number?
Push a tuple: `(priority, counter, item)`. The counter breaks ties, so Python never has to compare the items.
@end

@card "The k largest of a huge stream." Which structure, and which end on top? :: A heap of size k with the smallest on top: that's the one you throw out.
