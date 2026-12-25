---
title: Filling the lift exactly
pattern: Two pointers
level: 1
core: yes
lesson: dsa/two-pointers
sig: load_pair(weights:int[], limit:int)->int[]
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 0 to 50,000 crates, already sorted from light to heavy
---
A goods lift runs only when it carries exactly `limit` kilos. The crates stand in a row, sorted from lightest to heaviest. Return the positions `[i, j]`, with `i < j`, of two different crates whose weights add up to `limit`. If several pairs work, take the one with the smallest `i`, and among those the largest `j`. If no pair works, or there are fewer than two crates, return an empty list.
== cases
[20, 30, 45, 55, 70], 100 => [1, 4]
[10, 10, 10], 20 => [0, 2]
[40, 60, 90], 120 => []
[50], 100 => []
[], 5 => []
[1, 1, 3, 3], 4 => [0, 3]
[1, 4, 6, 9], 10 => [0, 3]
[2, 3, 8, 11], 11 => [1, 2]
== notes
30 + 70 = 100. The pair 45 and 55 also works, but starts later.
Any two work, so take the first position and the farthest partner.
120 would need the 60 twice, and there's only one.
== hint
Add the lightest and the heaviest crate. If that's too heavy, is there any crate the heaviest one could still go with?
== hint
A sum that's too big rules out the heavier crate completely. A sum that's too small rules out the lighter one.
== hint
Keep one position at each end. Move the left one right when the sum is too small, the right one left when it's too big, until they meet.
== solution
def load_pair(weights, limit):
    i, j = 0, len(weights) - 1
    while i < j:
        total = weights[i] + weights[j]
        if total == limit:
            return [i, j]
        if total < limit:
            i += 1
        else:
            j -= 1
    return []
== brute
def load_pair(weights, limit):
    for i in range(len(weights)):
        for j in range(len(weights) - 1, i, -1):
            if weights[i] + weights[j] == limit:
                return [i, j]
    return []
== gen
def gen(rng, n):
    weights = sorted(rng.randint(1, 9) for _ in range(rng.randint(0, n + 3)))
    return [weights, rng.randint(2, 18)]
def big(rng):
    weights = [2 * k for k in range(1, 40001)]
    return [weights, weights[-1] + weights[-2]]
== slow
def load_pair(weights, limit):
    for i in range(len(weights)):
        for j in range(len(weights) - 1, i, -1):
            if weights[i] + weights[j] == limit:
                return [i, j]
    return []
== wrong
def load_pair(weights, limit):
    seen = {}
    for j, w in enumerate(weights):
        if limit - w in seen:
            return [seen[limit - w], j]
        seen[w] = j
    return []
== approach
Trying every pair is the first idea. For each crate it walks through the others again, learning nothing from the last round, which is O(n²).

The sorting tells you much more from a single sum. Put a finger on the lightest and the heaviest crate that are still possible. If their sum is over the limit, the heavy one is too heavy even with the lightest partner available, so it can't be in any pair. If the sum is under, the light one is too light even with the heaviest partner, so it can't be in any pair either.

1. Set `i` to the first position and `j` to the last.
2. While `i < j`, add the two weights.
3. If the sum equals the limit, return `[i, j]`.
4. If it's too small, move `i` right. If it's too big, move `j` left.
5. If they meet, return an empty list.

Only crates that can't be part of any pair are thrown away, so a real pair survives until it's found. The same fact gives the tie rule: no smaller `i` was possible, and no `j` to the right could fit this `i`.

Each step removes one crate, so there are at most `n - 1` steps: O(n) time. Two positions are O(1) space.
== pitfalls
Using `while i <= j` can pair a crate with itself: `[40, 60, 90]` with limit 120 would answer `[1, 1]`.

A dictionary of earlier weights finds a pair, but not the one asked for. On `[1, 4, 6, 9]` with limit 10 it stops at `[1, 2]`, while the answer is `[0, 3]`. It also spends O(n) space that sorted data doesn't need.

Moving both ends after a wrong sum skips pairs: in `[2, 3, 8, 11]` with limit 10 the answer is `[0, 2]`.
== follow
Find the pair whose sum is closest to the limit without going over.
Walk the same way, and whenever the sum is at most the limit, record it if it's the best so far, then move `i` right. When it's over, move `j` left. It's still one pass.
== follow
What if the crates aren't sorted?
Either use a dictionary from weight to position, for O(n) time and O(n) space, or sort pairs of weight and original position first, for O(n log n) time. Sorting loses the positions unless you carry them along.
== draw
weights = [20, 30, 45, 55, 70, 90]
limit = 100
i, j = 0, len(weights) - 1
show(2, array(weights, i=i, j=j), vars(limit=limit), note="Start with the lightest and the heaviest crate.")
while i < j:
    total = weights[i] + weights[j]
    out_ = [*range(i), *range(j + 1, len(weights))]
    show(4, array(weights, hi=[i, j], dim=out_, i=i, j=j), vars(limit=limit, total=total), note=f"{weights[i]} + {weights[j]} = {total}.", ask=("What can be ruled out?", ["the heavier crate", "the lighter crate"] if total > limit else ["the lighter crate", "the heavier crate"]) if total != limit and (i, j) in ((0, 5), (0, 3)) else None)
    if total == limit:
        show(6, array(weights, ok=[i, j], dim=out_, i=i, j=j), vars(limit=limit, total=total), note=f"Exactly {limit}. Return positions {i} and {j}. No earlier crate could have been part of a pair.")
        break
    if total < limit:
        show(8, array(weights, bad=i, dim=out_, i=i, j=j), vars(limit=limit, total=total), note=f"Too light even with the heaviest crate left, so {weights[i]} can't be used. Move `i` right.")
        i += 1
    else:
        show(10, array(weights, bad=j, dim=out_, i=i, j=j), vars(limit=limit, total=total), note=f"Too heavy even with the lightest crate left, so {weights[j]} can't be used. Move `j` left.")
        j -= 1
