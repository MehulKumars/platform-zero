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
limits: up to 1,000 numbers
---
A bookkeeper suspects some account entries cancel each other out. From the list `xs`, return every different set of three values that adds up to zero. The three must come from three different positions. A set that can be built in several ways is listed **once**: `[-1, 0, 1]` and `[1, -1, 0]` are the same set. Sets and the numbers inside them may be in any order. With no such set, or fewer than three entries, return `[]`. (Space is counted without sorting or the output.)
== cases
[-1, 0, 1, 2, -1, -4] => [[-1, -1, 2], [-1, 0, 1]]
[0, 0, 0, 0] => [[0, 0, 0]]
[1, 2, 3] => []
[]
[-2, 0, 0, 2, 2] => [[-2, 0, 2]]
[-4, 2, 2, 2] => [[-4, 2, 2]]
[0, 0]
== notes
`-1 + -1 + 2` and `-1 + 0 + 1` are zero. There are two entries of -1, so the first set is allowed.
Many choices of three zeros, but they're all the same set.
Every sum is positive.
== hint
Suppose you've decided that one particular entry is in the set. What do the other two have to add up to?
== hint
If the list is sorted, a pair with a known sum can be found from both ends. A sum that's too small means the left value can go, and too large means the right value can go. Equal values also sit next to each other.
== hint
Loop over the first value `xs[i]`, skipping one you've just used. Keep two pointers on the part after `i`, and after a hit move past every copy of the left value.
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
== slow
def trios(xs):
    from itertools import combinations
    return [list(t) for t in {tuple(sorted(c)) for c in combinations(xs, 3) if sum(c) == 0}]
== gen
def gen(rng, n): return [[rng.randint(-4, 4) for _ in range(n)]]
def big(rng): return [[rng.randint(-10**6, 10**6) for _ in range(1000)]]
== approach
The first idea is three nested loops over every group of three, then throwing away repeats. The innermost loop searches the list again and again for one exact number, and the same set is found many times.

Fix the first value. Now you need **two** others that add up to its negative. **Sort** the list and search with a pointer at each end of the part to the right:

- Sum too small: the left value is too small even with the largest partner left, so move it right.
- Sum too large: the right value is too large even with the smallest partner, so move it left.
- Sum is zero: record the set.

Each move drops a value that can't be in any remaining answer with this first value, so none is missed.

Sorting also handles repeats. Equal values are neighbours, so skip a first value equal to the previous one, and after a hit step past all copies of the left value. A new left value forces a new right value, so every recorded set is different. Once the first value is positive, all three are, and you can stop.

Sorting costs O(n log n). Each of the n first values then takes one pass of O(n), so O(n²) in total. The pointers need only O(1) extra space.
== pitfalls
Skipping repeats only for the first value still gives copies: `[-2, 0, 0, 2, 2]` reports `[-2, 0, 2]` twice.
Skipping a first value because the **next** one is equal loses sets that use it twice. In `[-1, -1, 2]` the set needs both copies of -1, so compare with the **previous** one.
Stopping at `xs[i] >= 0` instead of `> 0` loses `[0, 0, 0]`.
== follow
Find every set of **four** values with a given total.
Sort, fix two values with two loops, and run the same two pointers on the rest, which takes O(n³). Skip repeats at all four places. With a different number of values k, the same idea recurses down to the pair and costs O(n^(k-1)).
== draw
xs = sorted([-1, 0, 1, 2, -1, -4]); out = []
show(2, array(xs), note="Sorted first. Now a sum can be pushed up or down by choosing which pointer to move, and equal values sit together.")
asked = 0
for i in range(len(xs) - 2):
    if xs[i] > 0: break
    if i and xs[i] == xs[i - 1]:
        show(8, array(xs, i=i, bad=i), vars(found=out), note=f"This {xs[i]} equals the one before it. Every set starting with {xs[i]} has already been searched, so skip it.")
        continue
    a, b = i + 1, len(xs) - 1
    while a < b:
        s = xs[i] + xs[a] + xs[b]
        dim = list(range(i)) + list(range(i + 1, a)) + list(range(b + 1, len(xs)))
        if s != 0:
            q = None
            if asked == 0 or (s > 0 and asked == 1):
                q = ("The sum isn't zero. Which pointer moves?", ["a, to the right", "b, to the left"] if s < 0 else ["b, to the left", "a, to the right"]); asked += 1
            why = f"Too small, even though b holds the largest value left. So {xs[a]} can't be used, and a moves right." if s < 0 else f"Too large, even with the smallest value left at a. So {xs[b]} can't be used, and b moves left."
            show(11, array(xs, i=i, a=a, b=b, hi=[i, a, b], dim=dim), vars(sum=s, found=out), note=f"{xs[i]} + {xs[a]} + {xs[b]} = {s}. {why}", ask=q)
            if s < 0: a += 1
            else: b -= 1
        else:
            out.append([xs[i], xs[a], xs[b]])
            show(17, array(xs, i=i, a=a, b=b, ok=[i, a, b], dim=dim), vars(sum=s, found=out), note=f"{xs[i]} + {xs[a]} + {xs[b]} = 0. Record it, then move a past every copy of {xs[a]} so this set can't be built again.")
            a += 1
            while a < b and xs[a] == xs[a - 1]: a += 1
show(21, array(xs, dim=range(len(xs))), vars(found=out), note=f"Every possible first value has been tried. There are {len(out)} different sets.")
