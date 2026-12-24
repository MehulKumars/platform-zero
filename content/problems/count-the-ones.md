---
title: Ones in every number
pattern: Bits
level: 1
core: no
lesson: dsa/dynamic-programming
sig: ones(n:int)->int[]
time: O(n)
space: O(1)
decoys: O(n log n), O(n²), O(log n)
limits: 0 ≤ n ≤ 5,000
---
For each number from 0 to n, count the ones in its binary form. (Space is counted without the output.)
== cases
5 => [0, 1, 1, 2, 1, 2]
0 => [0]
2 => [0, 1, 1]
== hint
Write 5 (101) and 2 (10) one below the other. What do you notice?
== hint
`ones(i) = ones(i // 2) + i % 2`
== solution
def ones(n):
    out = [0] * (n + 1)
    for i in range(1, n + 1):
        out[i] = out[i >> 1] + (i & 1)
    return out
== brute
def ones(n): return [bin(i).count("1") for i in range(n + 1)]
== gen
def gen(rng, n): return [rng.randint(0, 40)]
== approach
Halving drops the last bit. The rest was already counted.
== pitfalls
`&` and `>>` have lower priority than `+`, so use brackets.
== follow
Count the ones of one number quickly.
`x & (x - 1)` removes the lowest one. Count how often you can do that.
