---
title: The single sock
pattern: Bits
level: 1
core: yes
lesson: dsa/big-o
sig: single(xs:int[])->int
time: O(n)
space: O(1)
decoys: O(n log n), O(n²), O(log n)
limits: up to 10,000 numbers
---
Every number appears exactly twice, except one. Find it without extra memory.
== cases
[4, 1, 2, 1, 2] => 4
[7] => 7
[-3, 0, 0] => -3
== hint
Is there an operation in which a pair cancels itself out?
== hint
XOR: `x ^ x` is 0, `x ^ 0` is x, and the order doesn't matter.
== solution
def single(xs):
    out = 0
    for x in xs:
        out ^= x
    return out
== brute
def single(xs): return next(x for x in xs if xs.count(x) == 1)
== gen
def gen(rng, n):
    v = rng.sample(range(-20, 20), n); xs = v + v[1:]; rng.shuffle(xs); return [xs]
== approach
XOR all of them. The pairs disappear and the single one is left.
== pitfalls
A set works as well, but takes O(n) memory.
== follow
Two numbers appear once.
XOR all, take any bit in which the two differ, and split the numbers by that bit into two groups.
