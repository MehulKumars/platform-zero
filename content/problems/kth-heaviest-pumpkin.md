---
title: The k-th heaviest pumpkin
pattern: Sorting
level: 2
core: yes
lesson: dsa/quick-sorting
sig: heaviest(weights:int[], k:int)->int
time: O(n) average
space: O(1)
decoys: O(n log n), O(n · k), O(n log k)
limits: 1 to 40,000 pumpkins; 1 ≤ k ≤ number of pumpkins; weights from 1 to 1,000,000
---
At a village show, prizes go down the line by weight, and the judges want to know the weight that takes place `k`. Given all the pumpkin weights in no particular order, return the k-th heaviest: with `k = 1`, the heaviest one. Equal weights each take their own place, so in `[9, 9, 4]` both the first and second heaviest are 9. There is always at least one pumpkin, and `k` never exceeds the count.

Aim to do it without sorting all the weights. You may reorder the list.
== cases
[310, 455, 120, 455, 290], 2 => 455
[310, 455, 120, 455, 290], 3 => 310
[18], 1 => 18
[5, 5, 5, 5], 3
[1, 2, 3, 4, 5], 5
[5, 4, 3, 2, 1], 1
== notes
Two pumpkins weigh 455, and they take places 1 and 2.
The next place after the two 455s goes to 310.
The only pumpkin is the heaviest.
== hint
If you pick one pumpkin and weigh all the others against it, what do you learn about its place?
== hint
Splitting the list into lighter, equal and heavier tells you which of the three groups holds the answer. The other two can be ignored.
== hint
Turn `k` into the position the answer would have in ascending order, `n - k`. Keep the `lo..hi` range that still contains that position, and split only that range around a random pivot.
== solution
import random

def heaviest(weights, k):
    target = len(weights) - k
    lo, hi = 0, len(weights) - 1
    while True:
        pivot = weights[random.randint(lo, hi)]
        less, i, more = lo, lo, hi
        while i <= more:
            if weights[i] < pivot:
                weights[less], weights[i] = weights[i], weights[less]
                less += 1
                i += 1
            elif weights[i] > pivot:
                weights[i], weights[more] = weights[more], weights[i]
                more -= 1
            else:
                i += 1
        if target < less:
            hi = less - 1
        elif target > more:
            lo = more + 1
        else:
            return pivot
== brute
def heaviest(weights, k): return sorted(weights, reverse=True)[k - 1]
== gen
def gen(rng, n):
    xs = [rng.randint(1, rng.choice([3, 50])) for _ in range(n)]; return [xs, rng.randint(1, n)]
def big(rng): return [list(range(1, 40001)), 20000]
== slow
def heaviest(weights, k):
    xs = list(weights)
    for _ in range(k - 1):
        xs.remove(max(xs))
    return max(xs)
== wrong
def heaviest(weights, k): return sorted(set(weights), reverse=True)[:k][-1]
== wrong
def heaviest(weights, k): return sorted(weights)[k - 1]
== approach
One first idea is to take out the heaviest pumpkin, then the next, `k` times. Every round reads the whole list again, so it costs O(n · k). Sorting once costs O(n log n), but it works out the exact order of every pumpkin when you only asked about one place.

Pick any weight, call it the pivot, and rearrange the list into three blocks: lighter, equal, heavier. The equal block is now exactly where it would be in a fully sorted list, because everything before it is smaller and everything after it is larger. So you can tell where the answer lies:

1. In ascending order the answer sits at position `n - k`.
2. Split the current range around a random pivot.
3. If position `n - k` is inside the equal block, the pivot is the answer.
4. Otherwise keep only the side that contains the position, and repeat.

The discarded side can't hold the answer, since no amount of sorting would move its values across the pivot block.

A random pivot usually removes a good share of the range. The rounds then cost about n, then a fraction of n, and so on, which adds up to O(n) on average. Unlucky pivots every time would give O(n²). Everything happens inside the list, so the extra space is O(1).
== pitfalls
Equal weights count separately. Removing duplicates first turns `[310, 455, 120, 455, 290], 3` into 290 instead of 310.
`k` counts from the heavy end, but positions count from the light end. Using position `k - 1` in place of `n - k` answers `[1, 2, 3, 4, 5], 5` with 5 instead of 1.
Always taking the first or last item as the pivot can make a list that's already sorted take O(n²).
Without a separate "equal" block, a list of many identical weights such as `[5, 5, 5, 5]` shrinks by only one item per round.
== follow
The weights arrive one at a time and you must report the k-th heaviest after each one. What do you use?
Keep a min-heap of the k heaviest seen so far. A new weight is pushed, and if the heap then holds more than k the smallest is popped. The top of the heap is the answer, at O(log k) per pumpkin and O(k) space.
== follow
Can you guarantee O(n) even in the worst case?
Yes, with the median of medians: take the median of each group of five, then the median of those, and use it as the pivot. It always discards a fixed share of the list, but its constant cost is high, so random pivots are the usual choice.
== draw
import random
weights = [31, 45, 12, 45, 29, 50, 18]
k = 3
target = len(weights) - k
lo, hi = 0, len(weights) - 1
out_of = lambda: [p for p in range(len(weights)) if p < lo or p > hi]
show(4, array(weights), vars(k=k, target=target), note=f"We want the {k}rd heaviest of {len(weights)}. In ascending order that is position {target}.", ask=("Which ascending position holds the 3rd heaviest of 7?", ["position 4", "position 3"]))
random.seed(3)
first = True
while True:
    pivot = weights[random.randint(lo, hi)]
    less, i, more = lo, lo, hi
    show(7, array(weights, dim=out_of(), lo=lo, hi=hi), vars(pivot=pivot, target=target), note=f"Pick a random weight from the range as the pivot: {pivot}. The range will be split into lighter, equal and heavier.")
    while i <= more:
        v = weights[i]
        if v < pivot:
            weights[less], weights[i] = weights[i], weights[less]; less += 1; i += 1
            line, why = 11, f"{v} is lighter than {pivot}, so swap it to the end of the lighter block."
        elif v > pivot:
            weights[i], weights[more] = weights[more], weights[i]; more -= 1
            line, why = 15, f"{v} is heavier, so swap it to the back. `i` stays, because the value swapped in hasn't been looked at."
        else:
            i += 1
            line, why = 18, f"{v} equals the pivot, so leave it in the middle block."
        if first:
            show(line, array(weights, dim=out_of(), less=less, i=i if i < len(weights) else None, more=more), vars(pivot=pivot), note=why)
    first = False
    block = list(range(less, more + 1))
    show(19, array(weights, dim=out_of(), hi=block), vars(pivot=pivot, less=less, more=more, target=target), note=f"Positions {less} to {more} now hold {pivot}, exactly where a full sort would put it.")
    if target < less:
        hi = less - 1
        show(20, array(weights, dim=out_of()), vars(lo=lo, hi=hi), note=f"Position {target} is left of the pivot block, so the answer is one of the lighter weights. Everything else is dropped.")
    elif target > more:
        lo = more + 1
        show(22, array(weights, dim=out_of()), vars(lo=lo, hi=hi), note=f"Position {target} is right of the pivot block, so the answer is one of the heavier weights. Everything else is dropped.")
    else:
        show(24, array(weights, ok=target, dim=out_of()), vars(answer=pivot), note=f"Position {target} is inside the pivot block, so the answer is {pivot}. The other blocks were never sorted.")
        break
