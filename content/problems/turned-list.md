---
title: Search a turned list
pattern: Binary search
level: 2
core: yes
lesson: dsa/binary-search
sig: locate(xs:int[], x:int)->int
time: O(log n)
space: O(1)
decoys: O(n), O(n log n), O(1)
limits: up to 20,000 different numbers
---
A sorted list of different numbers was cut somewhere and the two parts swapped: `[6, 8, 9, 1, 3]`. Return the position of `x`, or -1, in O(log n).
== cases
[6, 8, 9, 1, 3], 1 => 3
[6, 8, 9, 1, 3], 7 => -1
[1, 2], 2 => 1
[], 1
== hint
Cut in the middle: at least one half is properly sorted. How can you tell which?
== hint
If `xs[lo] <= xs[mid]`, the left half is sorted, and it's easy to check whether x lies inside.
== solution
def locate(xs, x):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == x:
            return mid
        if xs[lo] <= xs[mid]:
            if xs[lo] <= x < xs[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if xs[mid] < x <= xs[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
== brute
def locate(xs, x): return xs.index(x) if x in xs else -1
== gen
def gen(rng, n):
    s = sorted(rng.sample(range(20), n)); k = rng.randint(0, n - 1); return [s[k:] + s[:k], rng.randint(0, 19)]
== approach
You can always decide for the sorted half with two comparisons. If x isn't in it, it must be in the other.
== pitfalls
Use `<=` in `xs[lo] <= xs[mid]`. With two items left, lo and mid are the same.
== follow
What if numbers can repeat?
Then `[1, 1, 1, 0, 1]` can hide the turn, and the worst case becomes O(n).
