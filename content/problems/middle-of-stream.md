---
title: The middle of a stream
pattern: Heap
level: 3
core: yes
lesson: dsa/heaps
sig: class Middle(); add(x:int); median()->float
cmp: float
time: O(log n) per add
space: O(n)
decoys: O(n) per add, O(1) per add, O(n log n) per add
limits: up to 30,000 calls; median is never asked before the first add
---
A sensor sends whole numbers one at a time, and at any moment you may be asked for the median of everything so far. `add` records a reading. `median` returns the middle reading of the sorted readings, or, when their count is even, the average of the two middle ones. Repeated readings all count. `median` is never asked before the first `add`.
== cases
["Middle"], ["add", 5], ["median"], ["add", 1], ["median"], ["add", 9], ["median"] => [null, 5, null, 3, null, 5]
["Middle"], ["add", 2], ["add", 2], ["median"] => [null, null, 2]
["Middle"], ["add", -4], ["add", -9], ["median"], ["add", -1], ["median"] => [null, null, -6.5, null, -4]
["Middle"], ["add", 1], ["add", 2], ["add", 3], ["add", 4], ["median"] => [null, null, null, null, 2.5]
== notes
After 5 the median is 5, after 5 and 1 it's 3, after 1, 5 and 9 it's 5.
Both middle readings are 2.
The average of -9 and -4 is -6.5.
== hint
To name the median, do you need the whole sorted order, or only the values near the middle?
== hint
Split the readings into a lower half and an upper half. You only ever need the largest of the lower one and the smallest of the upper one.
== hint
Two heaps: `low` with its largest on top, `high` with its smallest on top. After every `add`, nothing in `low` exceeds anything in `high`, and `low` has the same size as `high` or one more.
== solution
import heapq

class Middle:
    def __init__(self):
        self.low = []    # negated, so the largest is on top
        self.high = []

    def add(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def median(self):
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (self.high[0] - self.low[0]) / 2
== brute
class Middle:
    def __init__(self): self.v = []
    def add(self, x): self.v.append(x)
    def median(self):
        s = sorted(self.v); n = len(s); return (s[(n - 1) // 2] + s[n // 2]) / 2
== gen
def gen(rng, n): return [["Middle"], ["add", rng.randint(-9, 9)]] + [["add", rng.randint(-9, 9)] if rng.random() < 0.6 else ["median"] for _ in range(n * 2)]
def big(rng):
    ops = [["Middle"]]
    for _ in range(15000):
        ops += [["add", rng.randint(-1000000, 1000000)], ["median"]]
    return ops
== slow
class Middle:
    def __init__(self): self.v = []
    def add(self, x): self.v.append(x)
    def median(self):
        s = sorted(self.v); n = len(s); return (s[(n - 1) // 2] + s[n // 2]) / 2
== wrong
import heapq
class Middle:
    def __init__(self):
        self.low, self.high = [], []
    def add(self, x):
        if len(self.low) <= len(self.high):
            heapq.heappush(self.low, -x)
        else:
            heapq.heappush(self.high, x)
    def median(self):
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (self.high[0] - self.low[0]) / 2
== approach
The direct solution stores every reading and sorts them whenever the median is asked. The second sort redoes all the work of the first for the sake of one new number. Keeping a sorted list is better, but inserting still shifts up to `n` items.

The median only depends on the one or two values in the middle. So split the readings into a lower half and an upper half, and keep each half in no particular order except for the one value you need: the largest of the lower half and the smallest of the upper half. A heap gives exactly that, with insertion in O(log n).

Two statements must stay true:

1. Everything in `low` is at most everything in `high`.
2. `low` holds as many readings as `high`, or one more.

To add `x`, push it into `low`, then move the largest of `low` into `high`. Wherever `x` belongs, the value that crosses is the right one, so statement 1 holds. If `high` is now bigger, move its smallest back, which gives statement 2.

With both true, the median is the top of `low`, or the average of the two tops. Each `add` is a fixed number of heap operations, O(log n), and all readings are stored, O(n).
== pitfalls
Filling the heaps in turns without moving values across. After `5` then `1`, the "lower" half holds 5 and the "upper" half holds 1.
Forgetting that `low` stores negated numbers. The average is `(high[0] - low[0]) / 2`, and `(high[0] + low[0]) / 2` gives 0 for two readings of 2.
Using `//` for the average. `-9` and `-4` must give `-6.5`.
== follow
All readings are known to lie between 0 and 100. Can you do better?
Keep an array of 101 counts and the total. `add` raises one count, and `median` walks the array until it has passed half of the total. Both take constant time, because the array never grows, and memory no longer depends on the number of readings.
== draw
import heapq
low = []; high = []
def view(*extra, hi=None):
    l = [-v for v in low]
    return [heap(l, name="low: largest on top") if l else vars(low="empty"), heap(high, name="high: smallest on top") if high else vars(high="empty"), *extra]
show(5, *view(), note="Two halves, both empty. low will hold the smaller readings, high the larger ones.")
for x in [8, 3, 10, 1, 6]:
    heapq.heappush(low, -x)
    top = -low[0]
    show(10, *view(vars(x=x)), note=f"The new reading {x} goes into low first, even if it's too big for that half.", ask=("Which value moves over to high?", [str(top)] + [str(v) for v in sorted({-v for v in low}) if v != top][:2]) if len({-v for v in low}) > 1 and x == 10 else None)
    heapq.heappush(high, -heapq.heappop(low))
    show(11, *view(vars(x=x)), note=f"The largest of low, {top}, moves to high. So nothing left in low is bigger than anything in high.")
    if len(high) > len(low):
        v = heapq.heappop(high); heapq.heappush(low, -v)
        show(13, *view(vars(x=x)), note=f"high now has more than low, so its smallest, {v}, goes back. low may be ahead by one, never behind.")
    if x in (3, 10, 6):
        m = float(-low[0]) if len(low) > len(high) else (high[0] - low[0]) / 2
        show(17 if len(low) > len(high) else 18, *view(vars(median=m)), note=("low has one more, so its top is the middle reading." if len(low) > len(high) else "Equal sizes, so the median is the average of the two tops."))
