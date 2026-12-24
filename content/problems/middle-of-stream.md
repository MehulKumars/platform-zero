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
limits: up to 1,000 calls; median is never asked before the first add
---
Numbers arrive one at a time. `median` returns the middle one, or the average of the two middle ones.
== cases
["Middle"], ["add", 5], ["median"], ["add", 1], ["median"], ["add", 9], ["median"] => [null, 5, null, 3, null, 5]
["Middle"], ["add", 2], ["add", 2], ["median"] => [null, null, 2]
== hint
You only need the numbers around the middle, not the complete order.
== hint
Two heaps: the lower half with its largest on top, the upper half with its smallest on top.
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
== approach
Pushing each number through the other heap keeps everything in `low` below everything in `high`, whatever arrives. Then only the sizes need balancing.
== pitfalls
Adding to a half by comparing with the top alone needs several cases. The "through the other heap" trick needs none.
== follow
All numbers lie between 0 and 100.
Count each value in an array of 101 cells. Every operation then takes constant time.
