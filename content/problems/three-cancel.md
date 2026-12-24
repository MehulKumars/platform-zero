---
title: Three that cancel out
pattern: Two pointers
level: 2
core: yes
lesson: dsa/two-pointers
sig: trios(xs:int[])->int[][]
cmp: deepset
time: O(n²)
space: O(1)
decoys: O(n³), O(n log n), O(n)
limits: up to 600 numbers
---
Return every different set of three numbers from the list that adds up to zero. The same three values should appear only once, in any order. (Space is counted without sorting or output.)
== cases
[-1, 0, 1, 2, -1, -4] => [[-1, -1, 2], [-1, 0, 1]]
[0, 0, 0, 0] => [[0, 0, 0]]
[1, 2, 3] => []
[]
== hint
Fix one number. What's left is a pair with a known sum.
== hint
Sort first. Then use two pointers for the pair, and skip equal neighbours to avoid repeats.
== solution
def trios(xs):
    xs = sorted(xs)
    out = []
    for i in range(len(xs) - 2):
        if xs[i] > 0:
            break
        if i and xs[i] == xs[i - 1]:
            continue
        a, b = i + 1, len(xs) - 1
        while a < b:
            s = xs[i] + xs[a] + xs[b]
            if s < 0:
                a += 1
            elif s > 0:
                b -= 1
            else:
                out.append([xs[i], xs[a], xs[b]])
                a += 1
                while a < b and xs[a] == xs[a - 1]:
                    a += 1
    return out
== brute
def trios(xs):
    from itertools import combinations
    return [list(t) for t in {tuple(sorted(c)) for c in combinations(xs, 3) if sum(c) == 0}]
== gen
def gen(rng, n): return [[rng.randint(-4, 4) for _ in range(n)]]
def big(rng): return [[rng.randint(-10**6, 10**6) for _ in range(600)]]
== approach
Sorting costs O(n log n) and lets you do each pair search in O(n), so O(n²) in total. Because it's sorted, duplicates sit next to each other and are easy to skip.
== pitfalls
Skip repeats in **both** places: the fixed number and the pair. Collecting into a set works too, but costs memory.
== follow
Four numbers?
Fix two and use two pointers: O(n³). Or store all pair sums in a dictionary.
