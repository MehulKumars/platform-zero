---
title: Balancing the heavy containers
pattern: Knapsack
level: 3
core: no
lesson: dsa/knapsack
sig: gap(weights:int[])->int
time: O(2^(n/2) · n)
space: O(2^(n/2))
decoys: O(2ⁿ), O(n · S), O(n log n)
limits: up to 36 containers, each from 1 to 1,000,000,000,000 kg; S is their total weight
---
A barge has two cargo holds, one on each side, and it sails best when they weigh the same. You have a short list of very heavy containers, with weights in kilograms. Every container goes into one hold or the other, and the holds may take any number of containers, including none.

Return the smallest possible difference between the two holds' total weights. If there are no containers, the difference is 0. Several loadings may reach the same difference, and only the number matters.
== cases
[23, 41, 8, 35, 17, 52] => 2
[10, 3, 3] => 4
[7] => 7
[]
[5, 5]
[1000000000000, 999999999999]
[8, 7, 6, 5, 4]
[100, 1, 1, 1]
[3, 3, 2, 2, 2]
[100, 1, 1, 50]
== notes
35 and 52 make 87, against 89 for the other four. No group makes exactly 88, half of 176.
The 10 goes alone: 10 against 6.
The other hold stays empty.
== hint
If one hold weighs h and the total is T, what is the difference? Which value of h would you love to reach?
== hint
The difference is |T − 2h|, so h should be close to T / 2. Trying all 2³⁶ groups is too slow, but each half of the list only has 2¹⁸ groups, and every group is a left part plus a right part.
== hint
List all sums of each half and sort one list. For each sum a from the other, binary search for the partner closest to T / 2 − a, and check the value on both sides of where it would go.
== solution
from bisect import bisect_left

def gap(weights):
    total = sum(weights)

    def sums(part):
        out = [0]
        for w in part:
            out += [s + w for s in out]
        return out

    half = len(weights) // 2
    left = sums(weights[:half])
    right = sorted(sums(weights[half:]))
    best = total
    for a in left:
        i = bisect_left(right, total // 2 - a)
        for b in right[max(0, i - 1):i + 1]:
            best = min(best, abs(total - 2 * (a + b)))
    return best
== brute
def gap(weights):
    n = len(weights); T = sum(weights)
    return min(abs(T - 2 * sum(w for i, w in enumerate(weights) if k >> i & 1)) for k in range(1 << n))
== gen
def gen(rng, n):
    top = rng.choice([6, 30, 1000000]); return [[rng.randint(1, top) for _ in range(n + rng.randint(0, 3))]]
def big(rng): return [[rng.randint(100000000000, 1000000000000) for _ in range(36)]]
== slow
def gap(weights):
    T = sum(weights)
    def go(i, h):
        if i == len(weights): return abs(T - 2 * h)
        return min(go(i + 1, h), go(i + 1, h + weights[i]))
    return go(0, 0)
== wrong
def gap(weights):
    a = b = 0
    for w in sorted(weights, reverse=True):
        if a <= b: a += w
        else: b += w
    return abs(a - b)
== approach
The first solution tries every container in either hold. With 36 containers that's about 69 billion loadings. The usual fix, a table of reachable sums, fails here too: the sums run into the trillions, so the table would be far too large.

Only the left hold's weight h matters, since the difference is |T − 2h|. We want h as close to T / 2 as possible.

Split the containers into two halves of 18. Every group is some group from the first half plus some group from the second, so h = a + b. Each half has only 2¹⁸ = 262,144 sums, which is quick to list. The full search paired every a with every b one by one. But for a given a, we don't need every b: we need the one closest to T / 2 − a.

1. List the sums of each half.
2. Sort the second list.
3. For each a, binary search for T // 2 − a. The best b is either there or just before it.
4. Keep the smallest |T − 2(a + b)|.

Listing and sorting cost O(2^(n/2) · n) time, the searches too. The two lists take O(2^(n/2)) space.
== pitfalls
Putting the next largest container in the lighter hold fails on [3, 3, 2, 2, 2]: it gets a difference of 2, but 3 + 3 against 2 + 2 + 2 gives 0.

Checking only the sum at or above the target misses a closer one just below it, so look at both neighbours.

A boolean array indexed by weight runs out of memory when weights are near 10¹².

Forgetting the empty group (sum 0) in either half breaks the cases where one half contributes nothing, such as [7].
== follow
Both holds must now take the same number of containers, with an even count n.
Group each half's sums by how many containers they use. A left group with k containers may only pair with right groups of n/2 − k. Sort each right group and binary search inside it as before. The cost stays about the same.
== draw
from bisect import bisect_left
weights = [23, 41, 8, 35, 17, 52]; total = sum(weights)
def sums(part):
    out = [0]
    for w in part: out += [s + w for s in out]
    return out
left = sums(weights[:3]); right = sorted(sums(weights[3:]))
best = total
W = lambda **kw: array(weights, name="weights", **kw)
show(4, W(), vars(total=total, aim=total // 2), note=f"The holds together weigh {total}, so we want one hold as near {total // 2} as possible.")
show(14, W(hi=range(3), dim=range(3, 6)), array(left, name="sums of the first half"), note="All 8 groups of the first three containers.")
show(15, W(hi=range(3, 6), dim=range(3)), array(left, name="sums of the first half"), array(right, name="sums of the second half, sorted"), note="All 8 groups of the last three, sorted so we can binary search them.")
for k, a in enumerate(left):
    want = total // 2 - a; i = bisect_left(right, want)
    near = list(range(max(0, i - 1), min(i + 1, len(right))))
    extra = {"ask": (f"a is {a}, so we look for {want}. Which sums get checked?", [" and ".join(str(right[j]) for j in near), str(right[0]) + " and " + str(right[-1])])} if k == 1 else {}
    if extra: show(18, array(left, name="sums of the first half", hi=k), array(right, name="sums of the second half, sorted"), vars(a=a, want=want), note="Binary search finds where the wanted value would sit.", **extra)
    old = best
    for j in near: best = min(best, abs(total - 2 * (a + right[j])))
    show(20, array(left, name="sums of the first half", hi=k), array(right, name="sums of the second half, sorted", hi=near), vars(a=a, want=want, best=best), note=f"Look for {want}. The neighbours {', '.join(str(right[j]) for j in near)} give differences {', '.join(str(abs(total - 2 * (a + right[j]))) for j in near)}. " + ("That improves the best." if best < old else "The best stays."))
    if best == 0: break
show(21, array(left, name="sums of the first half"), array(right, name="sums of the second half, sorted"), vars(best=best), note=f"Every left sum has found its closest partner. The smallest difference is {best}.")
