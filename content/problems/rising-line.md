---
title: Longest rising line
pattern: Dynamic programming
level: 2
core: yes
lesson: dsa/dynamic-programming
sig: rising(xs:int[])->int
time: O(n log n)
space: O(n)
decoys: O(n²), O(n), O(2ⁿ)
limits: up to 20,000 numbers
---
You have a list of readings in the order they were taken. Cross out as many numbers as you like. How many can stay if the rest must be strictly rising, without changing their order?

Equal numbers don't count as rising. An empty list gives 0.
== cases
[10, 9, 2, 5, 3, 7, 101, 18] => 4
[7, 7, 7] => 1
[] => 0
[3, 1, 2]
[5]
[-4, -2, -2, 0]
== notes
For example 2, 3, 7, 18.
Only one of the equal numbers can stay.
Nothing to keep.
== hint
When you're deciding whether a new number can go on the end of a rising selection, what do you need to know about that selection?
== hint
Only its last number and its length. Of all rising selections with the same length, the one ending in the **smallest** number is the one most numbers can follow.
== hint
Keep a list where position k holds the smallest last number of any rising selection of length k + 1. Each new number either replaces one entry or adds a new one at the end.
== solution
from bisect import bisect_left

def rising(xs):
    ends = []
    for x in xs:
        i = bisect_left(ends, x)
        if i == len(ends):
            ends.append(x)
        else:
            ends[i] = x
    return len(ends)
== brute
def rising(xs):
    b = []
    for i, x in enumerate(xs): b.append(1 + max([b[j] for j in range(i) if xs[j] < x] + [0]))
    return max(b + [0])
== gen
def gen(rng, n): return [[rng.randint(-3, 8) for _ in range(n)]]
def big(rng): return [list(range(20000))]
== slow
def rising(xs):
    b = []
    for i, x in enumerate(xs):
        m = 0
        for j in range(i):
            if xs[j] < x and b[j] > m: m = b[j]
        b.append(m + 1)
    return max(b + [0])
== approach
The usual first solution stores, for each position, the longest rising selection that ends there. To fill one in, it looks back at every earlier smaller number and takes the best. That's correct, but each new number scans all the earlier ones again: O(n²).

What does a new number x need from the past? It can extend a selection if that selection ends below x. So of all selections of length 3, only the one with the smallest last number matters. Anything that could follow the others can follow it too.

Keep `ends`, where `ends[k]` is that smallest last number for length k + 1. It's always strictly rising: a selection of length 4 contains one of length 3 that ends lower.

For each x:

1. Find the first entry that is at least x, with binary search.
2. The entries before it are below x, so x extends the longest of them. That gives a selection one longer, ending in x.
3. x is no bigger than the entry it found, so write it there. If there's no such entry, append x.

The answer is the length of `ends`. Each of the n numbers costs one binary search, so O(n log n) time, and the list takes O(n) space.
== pitfalls
`ends` is **not** a selection from the input, only its length is meaningful. On [3, 4, 1] it finishes as [1, 4], and 1 doesn't come before 4.

Using `bisect_right` lets equal numbers stack up: [7, 7, 7] would give 3 instead of 1.

Adding a number only when it beats the last entry, and never replacing, fails on [3, 1, 2]: it keeps [3] and says 1 instead of 2.

Sorting the list first destroys the order, which the question depends on.
== follow
Return the actual numbers that stay.
Store in `ends` the positions as well as the values, and for each number remember the position that sat just before it when it was placed. Start from the position in the last slot and follow those links back. Reverse what you collect.
== draw
from bisect import bisect_left
xs = [10, 9, 2, 5, 3, 7, 101, 18]; ends = []
def pic(i, slot=None): return [array(xs, name="readings", hi=i, dim=range(i)), array(ends, name="ends: smallest last number per length", hi=slot)]
show(4, array(xs, name="readings"), vars(length=0), note="`ends` starts empty: no selection has been built.")
for n, x in enumerate(xs):
    i = bisect_left(ends, x)
    extra = {}
    if x == 3: extra["ask"] = ("ends is [2, 5] and 3 arrives. What happens?", ["3 replaces 5", "3 is added at the end", "3 replaces 2"])
    if x == 101: extra["ask"] = ("101 arrives. What happens?", ["it is added at the end", "it replaces the last entry"])
    before = list(ends)
    if extra: show(6, *pic(n), vars(x=x), note=f"Find the first entry that is at least {x}.", **extra)
    if i == len(ends):
        ends.append(x)
        show(8, *pic(n, i), vars(x=x, length=len(ends)), note=(f"{x} is above every entry, so it extends the longest selection. The length grows to {len(ends)}." if before else f"{x} alone is a selection of length 1."))
    else:
        old = ends[i]; ends[i] = x
        show(10, *pic(n, i), vars(x=x, length=len(ends)), note=f"{old} is the first entry that is at least {x}. A selection of length {i + 1} can now end in {x}, which is easier to follow than {old}, so replace it.")
show(11, array(xs, name="readings"), array(ends, name="ends"), vars(length=len(ends)), note=f"`ends` has {len(ends)} entries, so {len(ends)} readings can stay, for example 2, 3, 7, 18.")
