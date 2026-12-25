---
title: Heaps
goal: Always get the smallest next, and build the structure yourself once.
min: 45
needs: dsa/trees, dsa/arrays, dsa/big-o
---
@predict py Guess the three numbers
import heapq

tasks = [5, 1, 4]
heapq.heapify(tasks)
print(tasks[0])
heapq.heappush(tasks, 0)
print(heapq.heappop(tasks), heapq.heappop(tasks))
== options
1\n0 1
5\n0 5
1\n5 1
== output
1
0 1
== why
Python's `heapq` module keeps a list arranged so that the **smallest** item is at position 0. Pushing and popping keep it that way. This lesson is about how, and why it's fast.
@end

A clinic's waiting room, a printer queue with urgent jobs, a simulation with future events: in each, items keep arriving and you keep asking for the smallest one. A sorted list answers at once but costs O(n) for each arrival. An unsorted list takes arrivals at once but costs O(n) for each search.

Both extremes do more or less than the question needs. You only ever ask for the **smallest**, so keeping the rest in full order is wasted work.

## A tree with a weaker rule

@rule What a binary heap is
1. **Shape.** A binary tree filled level by level, left to right, with no gaps. This is called a **complete** tree.
2. **Order.** Every parent is less than or equal to its children.
3. **Storage.** A list, holding the levels one after another. For the item at position `i`, the children are at `2i + 1` and `2i + 2`, and the parent is at `(i - 1) // 2`.
@end

The order rule says nothing about left and right, and nothing about cousins. It does give one firm fact: walking up from any node, values never increase, so **the root is the smallest**. Where the second smallest sits, you only know that it's one of the root's two children.

The shape rule is why no links are needed. With no gaps, position arithmetic finds every relative. It also keeps the height at about log₂ n: a million items make 20 levels.

## Push and pop

To **push**, put the new item in the first free spot, the end of the list. The shape is still right. The order can be wrong in one place only, between the new item and its parent. So swap them while the parent is bigger. This is called **sifting up**.

To **pop**, you want the root gone, but removing position 0 would leave a hole at the top. Take the **last** item off the list instead, which keeps the shape, and write it over the root. Now it may be too big, so **sift it down**: swap it with its **smaller** child until neither child is smaller.

@viz Push 2, then pop
The tree and the list are the same data. Watch both.
== draw
h = [3, 5, 8, 9, 6, 12]
def pic(i=None, **kw):
    return (heap(h, hi=i, **kw), array(h, hi=i))
show(*pic(), note="A heap of six items. Each parent is no bigger than its children.")
h.append(2)
i = len(h) - 1
show(*pic(i), note="Push 2: it goes into the first free spot, under 8.")
while i and h[(i - 1) // 2] > h[i]:
    p = (i - 1) // 2
    old = h[p]
    h[p], h[i] = h[i], h[p]
    i = p
    show(*pic(i), note=f"{old} is bigger than {h[i]}, so they swap. Below this spot everything is still in order, because {old} was already no bigger than what's under it.", ask=("2 is now under 3. What happens next?", ["It swaps with 3 and becomes the root", "It stops here"]) if i == 2 else None)
show(*pic(0, ok=None), note="2 reached the top. Two swaps, one for each level.")
top = h[0]
last = h.pop()
h[0] = last
i = 0
show(*pic(0), note=f"Pop: the smallest, {top}, is the answer. The last item, {last}, comes off the end and is written over the root.", ask=("The root's children are 5 and 3. Which one swaps with 8?", ["3, the smaller", "5, the one on the left"]))
while True:
    c = 2 * i + 1
    if c >= len(h):
        break
    if c + 1 < len(h) and h[c + 1] < h[c]:
        c += 1
    if h[i] <= h[c]:
        break
    small = h[c]
    h[i], h[c] = h[c], h[i]
    i = c
    show(*pic(i), note=f"{small} is the smaller child and is smaller than {h[i]}, so it moves up. The new parent is no bigger than the other child too.")
show(*pic(), note="The order rule holds everywhere again.")
@end

Why the **smaller** child? Whichever child moves up becomes the parent of the other one. Only the smaller of the two can be that without breaking the rule.

Each swap moves one level, so push and pop cost **O(log n)**. Looking at the smallest, `h[0]`, is **O(1)**.

@code py Write the two sifts
`sift_up(h, i)` repairs a heap where only the item at `i` may be smaller than its parent. `sift_down(h, i)` repairs one where only the item at `i` may be bigger than its children. Both change `h` in place. Don't use `heapq`.
== starter
def sift_up(h, i):
    pass

def sift_down(h, i):
    pass
== solution
def sift_up(h, i):
    while i > 0:
        parent = (i - 1) // 2
        if h[parent] <= h[i]:
            break
        h[parent], h[i] = h[i], h[parent]
        i = parent

def sift_down(h, i):
    while 2 * i + 1 < len(h):
        child = 2 * i + 1
        if child + 1 < len(h) and h[child + 1] < h[child]:
            child += 1
        if h[i] <= h[child]:
            break
        h[i], h[child] = h[child], h[i]
        i = child
== tests
def ok(h):
    return all(h[(i - 1) // 2] <= h[i] for i in range(1, len(h)))
def push(h, x):
    h.append(x)
    sift_up(h, len(h) - 1)
def pop(h):
    top, last = h[0], h.pop()
    if h:
        h[0] = last
        sift_down(h, 0)
    return top
h = []
good = True
for x in [7, 3, 9, 1, 8, 2, 5, 4, 6, 3]:
    push(h, x)
    good = good and ok(h)
check("a valid heap after every push", good, True)
check("pops come out in order", [pop(h) for _ in range(len(h))] if h and ok(h) else None, [1, 2, 3, 3, 4, 5, 6, 7, 8, 9])
a = [9, 1, 2]
sift_down(a, 0)
check("goes down to the smaller child", a, [1, 9, 2])
b = [5, 8, 3, 9]
sift_down(b, 0)
check("when the right child is smaller", b, [3, 8, 5, 9])
== wrong
def sift_up(h, i):
    while i > 0:
        parent = (i - 1) // 2
        if h[parent] <= h[i]:
            break
        h[parent], h[i] = h[i], h[parent]
        i = parent

def sift_down(h, i):
    while 2 * i + 1 < len(h):
        child = 2 * i + 1
        if h[i] <= h[child]:
            break
        h[i], h[child] = h[child], h[i]
        i = child
== hint
In `sift_up`, stop when `i` is 0 or the parent is already no bigger.
== hint
In `sift_down`, first pick which child to compare with. The right child exists only if `child + 1 < len(h)`.
== why
The wrong version only ever looks at the left child. It can lift a value above a smaller sibling, which breaks the order rule one level up.
@end

## Building a heap from a whole list

Given n items at once, you could push them one by one, for O(n log n). There's a faster way. Leaves are already tiny heaps. So go through the **parents**, from the last one back to the root, and sift each one down. When you reach a node, both of its subtrees are already heaps, which is what `sift_down` needs.

@viz Turning a list into a heap
Parents are fixed from the bottom up.
== draw
h = [9, 7, 8, 3, 2, 6, 1]
show(heap(h), array(h), note="An unordered list, read as a tree. The four leaves have nothing below them, so they're fine as they are.")
for start in range(len(h) // 2 - 1, -1, -1):
    i, moved = start, 0
    item = h[start]
    while 2 * i + 1 < len(h):
        c = 2 * i + 1
        if c + 1 < len(h) and h[c + 1] < h[c]:
            c += 1
        if h[i] <= h[c]:
            break
        h[i], h[c] = h[c], h[i]
        i = c
        moved += 1
    show(heap(h, hi=i), array(h, hi=i), note=f"Sift down {item}, from position {start}: {moved} swap{'s' if moved != 1 else ''}. The subtree starting at position {start} is now a heap.", ask=("Only the root, 9, is left to fix. Its children are now 2 and 1. How far will 9 fall?", ["two levels, to a leaf", "one level only"]) if start == 1 else None)
show(heap(h, ok=0), array(h, ok=0), note="Three calls, and the smallest is on top.")
@end

This looks like n/2 calls of O(log n) each. Count more carefully, on 15 nodes:

| Nodes | How many | Levels each can fall | Swaps at most |
|---|---|---|---|
| leaves | 8 | 0 | 0 |
| one above | 4 | 1 | 4 |
| two above | 2 | 2 | 4 |
| root | 1 | 3 | 3 |

That's 11 swaps for 15 items. Most nodes are near the bottom and have almost nowhere to fall. In general the total stays below n, so building a heap is **O(n)**. `heapq.heapify` does this.

@predict py What does the list look like after heapify?
import heapq

h = [9, 4, 7, 1, 8, 2]
heapq.heapify(h)
print(h)
== options
[1, 2, 4, 7, 8, 9]
[1, 4, 2, 9, 8, 7]
[1, 4, 7, 9, 8, 2]
== output
[1, 4, 2, 9, 8, 7]
== why
A heap is **not** a sorted list: here 9 comes before 8 and 7. Only the parent and child rule holds. Position 2 has one child, position 5, so 7 and 2 swap first. Then 4 swaps with 1. Last, 9 falls two levels. To get sorted output, pop repeatedly.
@end

## Using `heapq`

```py
heapq.heappush(h, x)     # add
heapq.heappop(h)         # remove and return the smallest
h[0]                     # look at it
heapq.heapreplace(h, x)  # pop the smallest, then push x, in one sift
```

`heapq` puts the smallest on top. For the largest, push `-x` and negate what comes out. Python 3.14 added `heappush_max`, `heappop_max` and `heapify_max`, and negation works on every version.

Items can be tuples, which compare by their first parts, then the next on a tie.

@spot py This works for days, then raises TypeError. Which line is to blame?
== code
import heapq

class Job:
    def __init__(self, urgency, text):
        self.urgency, self.text = urgency, text

queue = []
def add(job):
    heapq.heappush(queue, (job.urgency, job))  #!!

def next_job():
    return heapq.heappop(queue)[1]  ~~ it takes the job out of the pair, which is right
== why
When two jobs have the same urgency, Python compares the second parts, two `Job` objects, and they have no order. Put a number that's different every time in between: `(job.urgency, next(counter), job)`, with `counter = itertools.count()`. Ties then leave in arrival order, which a heap doesn't promise by itself.
@end

## The k largest

To find the 10 largest of a billion readings, sorting needs them all in memory. Ask instead what you must remember while reading: the 10 best so far. When a new one arrives, the one to drop is the **smallest** of those.

@code py Keep the best k
Return the `k` largest numbers from a stream, largest first. Keep at most `k` items in memory.
== starter
import heapq

def k_largest(stream, k):
    best = []
    for x in stream:
        pass
    return best
== solution
import heapq

def k_largest(stream, k):
    best = []
    for x in stream:
        heapq.heappush(best, x)
        if len(best) > k:
            heapq.heappop(best)
    return sorted(best, reverse=True)
== tests
check("example", k_largest([3, 9, 1, 7, 8], 2), [9, 8])
check("duplicates count", k_largest([5, 5, 1], 2), [5, 5])
check("fewer than k", k_largest([2], 3), [2])
check("works on a one-time stream", k_largest((i * 37 % 101 for i in range(101)), 3), [100, 99, 98])
== wrong
import heapq
def k_largest(stream, k):
    best = []
    for x in stream:
        heapq.heappush(best, -x)
        if len(best) > k:
            heapq.heappop(best)
    return sorted((-x for x in best), reverse=True)
== hint
You're keeping a club of the k best. Who leaves when someone joins and it's too full?
== hint
The smallest member leaves, so you want the smallest on top, although you're after the largest.
== why
O(n log k) time and O(k) memory. The tempting max-heap puts the biggest on top and then throws away exactly the items you wanted.
@end

@code py Merge many rosters
Each roster is an iterator that yields shift times in increasing order, and it may be very long. Write `combine(rosters)`, a generator that yields all the times from all rosters in increasing order, reading only as far as it has to. Don't use `heapq.merge`.
== starter
import heapq

def combine(rosters):
    yield from []
== solution
import heapq

def combine(rosters):
    heap = []
    for i, roster in enumerate(rosters):
        for first in roster:
            heapq.heappush(heap, (first, i))
            break
    while heap:
        time, i = heapq.heappop(heap)
        yield time
        for following in rosters[i]:
            heapq.heappush(heap, (following, i))
            break
== tests
from itertools import islice
def lists(*xs):
    return [iter(x) for x in xs]
check("three rosters", list(combine(lists([1, 7], [2, 3, 9], [4]))), [1, 2, 3, 4, 7, 9])
check("empty rosters", list(combine(lists([], [5], []))), [5])
check("no rosters", list(combine([])), [])
def long_roster(start, step):
    for n in range(1000):
        if n > 20:
            raise RuntimeError("read far more of a roster than needed")
        yield start + n * step
check("reads only what it needs", list(islice(combine([long_roster(0, 3), long_roster(1, 5)]), 6)), [0, 1, 3, 6, 6, 9])
== wrong
def combine(rosters):
    everything = []
    for roster in rosters:
        everything.extend(roster)
    yield from sorted(everything)
== hint
The next time overall is the first unread time of one of the rosters. Keep one entry per roster in a heap.
== hint
Store `(time, roster_number)`. After you pop it, pull the next time from that same roster. A `for` loop with `break` pulls one item and does nothing if there's none left.
== why
The heap never holds more than k entries, one per roster, so each output costs O(log k). Merging n times in total is O(n log k).
@end

## Two heaps facing each other

The **median** is the middle value in sorted order, or the average of the two middle ones. It isn't the smallest of anything, so one heap can't give it. But cut the data into a lower half and an upper half: the median is the **largest** of the lower and the **smallest** of the upper. A max-heap and a min-heap hold exactly those on top.

@code py Median of a stream
`add(x)` takes a new number and `median()` returns the median of all numbers so far. Keep the two halves equal in size, or the lower one larger by one.
== starter
import heapq

class Median:
    def __init__(self):
        self.low = []   # lower half, stored negated
        self.high = []  # upper half

    def add(self, x):
        pass

    def median(self):
        return 0
== solution
import heapq

class Median:
    def __init__(self):
        self.low = []
        self.high = []

    def add(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
== tests
def run(values):
    m, out = Median(), []
    for v in values:
        m.add(v)
        out.append(m.median())
    return out
check("rising", run([1, 2, 3, 4]), [1, 1.5, 2, 2.5])
check("falling", run([9, 7, 5, 3]), [9, 8.0, 7, 6.0])
check("jumping about", run([5, 100, 1, 2, 50]), [5, 52.5, 5, 3.5, 5])
check("equal values", run([4, 4, 4]), [4, 4.0, 4])
== wrong
import heapq
class Median:
    def __init__(self):
        self.low, self.high = [], []
    def add(self, x):
        if len(self.low) <= len(self.high):
            heapq.heappush(self.low, -x)
        else:
            heapq.heappush(self.high, x)
    def median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
== hint
Balancing the sizes isn't enough. Every value in `low` must also be no bigger than every value in `high`.
== hint
Push the newcomer into `low`, then move the largest of `low` across to `high`. That keeps the order right whatever the value was.
== hint
If `high` is now the larger one, move its smallest back.
== why
Passing the newcomer through `low` means the value that crosses is the true largest of the lower half. Then moving `high`'s smallest back can't break the order. Each `add` is a fixed number of O(log n) operations.
@end

## Best available now

A heap is also what you need when the choices **appear over time** and you always take the best one present.

@code py The repair bench
`jobs[i]` is `(arrival, minutes)`. One person repairs one thing at a time and never stops halfway. When free, they pick the **shortest** job that has arrived, and on a tie the lower index. If nothing is waiting, they wait for the next arrival. Return the indexes in the order repaired. There can be many jobs.
== starter
import heapq

def bench(jobs):
    return []
== solution
import heapq

def bench(jobs):
    by_arrival = sorted(range(len(jobs)), key=lambda i: jobs[i][0])
    waiting, done, now, k = [], [], 0, 0
    while len(done) < len(jobs):
        if not waiting:
            now = max(now, jobs[by_arrival[k]][0])
        while k < len(jobs) and jobs[by_arrival[k]][0] <= now:
            i = by_arrival[k]
            heapq.heappush(waiting, (jobs[i][1], i))
            k += 1
        minutes, i = heapq.heappop(waiting)
        now += minutes
        done.append(i)
    return done
== tests
check("shortest of the waiting", bench([(0, 5), (1, 4), (2, 1)]), [0, 2, 1])
check("a gap with nothing to do", bench([(0, 2), (10, 1), (10, 3)]), [0, 1, 2])
check("ties by index", bench([(0, 3), (0, 3), (0, 1)]), [2, 0, 1])
check("given out of order", bench([(7, 1), (0, 8)]), [1, 0])
check("can't pick what hasn't arrived", bench([(0, 10), (20, 1), (1, 9)]), [0, 2, 1])
check("nothing", bench([]), [])
== wrong
import heapq
def bench(jobs):
    waiting = [(m, i) for i, (a, m) in enumerate(jobs)]
    heapq.heapify(waiting)
    return [heapq.heappop(waiting)[1] for _ in range(len(jobs))]
== wrong
def bench(jobs):
    return sorted(range(len(jobs)), key=lambda i: (jobs[i][0], jobs[i][1], i))
== hint
Keep two things: the jobs not yet arrived, sorted by arrival, and a heap of the ones waiting.
== hint
Before each pick, push every job whose arrival is at most `now`. Order the heap by `(minutes, index)`.
== hint
If the heap is empty, move `now` forward to the next arrival before you push.
== why
Sorting by arrival decides **when** a job becomes a choice, and the heap decides **which** choice wins. Each job is pushed and popped once, so it's O(n log n).
@end

@why Why keep only a partial order
Full order costs work on every change, and most of it answers questions nobody asks. The parent rule is the least that keeps the smallest findable after a removal: the next one is among a few known places. The price is that a heap can't search, can't give the k-th item without popping, and doesn't keep ties in arrival order.
@end

@deep Removing or changing an item in the middle
`heapq` has no operation for that, and finding the item takes O(n). The usual answer is **lazy deletion**: leave the old entry in place, note elsewhere that it's dead, and push a new one if needed. When a dead entry reaches the top, pop it and throw it away before you read the answer. Each entry is still pushed and popped at most once. Shortest-path algorithms later in the course rely on this.
@end

@ask
? Heap or sorted list?
If you need only the smallest, or only the largest, a heap. If you need both ends, positions, or neighbours of a value, keep a sorted list and accept O(n) inserts, or use two heaps with lazy deletion.
? Can I loop over a heap in order?
Not by looping over the list. Pop until it's empty, which is O(n log n) and destroys it, or take `sorted(h)`.
? What is heapsort?
Heapify, then pop n times. It's O(n log n) without extra space when written with a max-heap inside the same list, but it isn't stable.
@end

@card In a heap stored in a list, where are the children and parent of position i? :: Children at 2i+1 and 2i+2, parent at (i-1)//2.
@card "The k largest of a huge stream." Which heap, and what size? :: A min-heap of size k: its top is the one to throw out.
@card Why is heapify O(n) and not O(n log n)? :: Most nodes are near the bottom and can only sift down a level or two.
@card How do you stop a heap from comparing your objects on a tie? :: Push <code>(priority, counter, item)</code> with a counter that never repeats.
