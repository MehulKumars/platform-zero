---
title: Everyone else's product
pattern: Prefix
level: 2
core: yes
lesson: dsa/sliding-window
sig: others(xs:int[])->int[]
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 2 to 1,000 numbers; answers fit in 32 bits; don't use division
---
For each position, return the product of all the **other** numbers. No division. (Space is counted without the output.)
== cases
[2, 3, 4] => [12, 8, 6]
[0, 5, 2] => [10, 0, 0]
[0, 0, 7] => [0, 0, 0]
[-1, 1]
== hint
The others are everything to the left, times everything to the right.
== hint
Fill the output with left products in one pass, then multiply in the right products on the way back.
== solution
def others(xs):
    out = [1] * len(xs)
    left = 1
    for i in range(len(xs)):
        out[i] = left
        left *= xs[i]
    right = 1
    for i in range(len(xs) - 1, -1, -1):
        out[i] *= right
        right *= xs[i]
    return out
== brute
def others(xs):
    out = []
    for i in range(len(xs)):
        p = 1
        for j, x in enumerate(xs):
            if j != i: p *= x
        out.append(p)
    return out
== gen
def gen(rng, n): return [[rng.randint(-3, 3) for _ in range(n + 1)]]
== approach
A running product from the left and another from the right. Each position needs one value from each.
== pitfalls
"Multiply everything and divide" fails with zeros, which is why division is banned.
== follow
Answer many sums over ranges of a list.
Prefix sums: store running totals once, and each range is one subtraction.
