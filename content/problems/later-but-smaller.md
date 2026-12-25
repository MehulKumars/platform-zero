---
title: Lighter parcels behind
pattern: Range queries
level: 3
core: yes
lesson: dsa/range-trees
sig: lighter(weights:int[])->int[]
time: O(n log n)
space: O(n)
decoys: O(n²), O(n), O(n log² n)
limits: up to 30,000 parcels; weights from -1,000,000,000 to 1,000,000,000 (grams against a reference parcel)
---
Parcels ride a conveyor belt in a fixed order. `weights` lists them from the front of the belt to the back, each as grams above or below a reference parcel. The loader wants to know, for every parcel, how many of the parcels **behind** it (later in the list) are strictly lighter.

Return a list of the same length, where entry `i` is that count for parcel `i`. Parcels of equal weight don't count. An empty belt gives an empty list.
== cases
[5, 2, 6, 1] => [2, 1, 1, 0]
[3, 3, 3] => [0, 0, 0]
[] => []
[7] => [0]
[1, 2, 3, 4] => [0, 0, 0, 0]
[4, 3, 2, 1] => [3, 2, 1, 0]
[-5, 1000000000, -1000000000, -5] => [1, 2, 0, 0]
[2, 1, 2, 1, 2] => [2, 0, 1, 0, 0]
== notes
Behind the 5 are 2 and 1. Behind the 2 is 1, and behind the 6 is 1.
Equal parcels are not lighter.
No parcels, no counts.
== hint
If you walk the belt from the back to the front, what do you already know when you reach a parcel?
== hint
You need "how many weights seen so far are below w", while weights keep being added. That is a prefix count over the weights in sorted order.
== hint
Replace each weight by its rank among the distinct weights. Keep a Fenwick tree of counts over ranks: ask for ranks below the current one, then add the current one.
== solution
def lighter(weights):
    rank = {w: r for r, w in enumerate(sorted(set(weights)), 1)}
    tree = [0] * (len(rank) + 1)
    counts = [0] * len(weights)
    for i in range(len(weights) - 1, -1, -1):
        node = rank[weights[i]] - 1
        while node > 0:
            counts[i] += tree[node]
            node -= node & -node
        node = rank[weights[i]]
        while node < len(tree):
            tree[node] += 1
            node += node & -node
    return counts
== brute
def lighter(weights):
    return [sum(v < w for v in weights[i + 1:]) for i, w in enumerate(weights)]
== gen
def gen(rng, n):
    r = rng.choice([2, 5, 1000000000]); return [[rng.randint(-r, r) for _ in range(rng.randint(0, n * 3))]]
def big(rng): return [[rng.randint(-1000000000, 1000000000) for _ in range(30000)]]
== slow
def lighter(weights):
    counts = []
    for i in range(len(weights)):
        c = 0
        for j in range(i + 1, len(weights)):
            if weights[j] < weights[i]:
                c += 1
        counts.append(c)
    return counts
== wrong
def lighter(weights):
    order = sorted(range(len(weights)), key=lambda i: weights[i])
    place = {i: p for p, i in enumerate(order)}
    return [max(place[i] - i, 0) for i in range(len(weights))]
== approach
The first solution looks behind each parcel and counts the lighter ones. Neighbouring parcels share almost all of what's behind them, yet it's read again each time: about n² / 2 comparisons.

Walk from the back instead. Then "everything behind me" is "everything seen so far", and it grows by one parcel per step. What you need is a container that can **add** a weight and **count** the weights below a limit, both quickly.

Picture a tally with one slot per possible weight: the count is the sum of the slots before yours. A Fenwick tree does prefix sums and additions in O(log n). Billions of possible weights are too many slots, but only their order matters. So replace each weight by its **rank** among the distinct weights: 1 for the lightest.

1. Sort the distinct weights and number them.
2. From the last parcel to the first, sum the tally for ranks below this one.
3. Then add 1 at this rank.

Asking before adding means a parcel never counts itself, and stopping at `rank - 1` leaves out equal weights.

Sorting costs O(n log n), and each parcel does two O(log n) walks. The ranks, tree and answers take O(n) space.
== pitfalls
Counting up to the parcel's own rank includes equal weights: `[3, 3, 3]` would give `[2, 1, 0]`.

Using the weight itself as a position fails for negative numbers and needs billions of slots: `[-5, 1000000000]`.

Where a parcel ends up after sorting doesn't answer the question. In `[1, 4, 2, 3]` sorting moves 2 by one place forward, but nothing behind it is lighter.
== follow
Count instead all pairs where a parcel is heavier than a later one.
Add up the answer list. This number is called the count of inversions, and it can also be found by counting during the merge step of a merge sort.
== follow
Parcels keep arriving at the front and you must answer for each as it arrives, without knowing future weights.
The walk from the back already works this way, but the ranks need all weights in advance. Use a structure that grows: a balanced search tree with subtree sizes, or a segment tree that creates nodes over the whole weight range only when first used.
== draw
weights = [5, 2, 6, 1, 2]
ordered = sorted(set(weights)); rank = {w: r for r, w in enumerate(ordered, 1)}
m = len(ordered); tree = [0] * (m + 1); counts = [0] * len(weights); tally = [0] * m
def pic(line, note, i=None, hi=(), ask=None, **kw):
    show(line, array(weights, name="weights", hi=i), array(tally, name="parcels seen, by rank", hi=list(hi)), array(tree[1:], name="Fenwick entries 1 to 4"), array(counts, name="counts"), vars(**kw), note=note, ask=ask)
pic(2, "The distinct weights 1, 2, 5, 6 get ranks 1 to 4. The tally says how many parcels of each rank have been passed.")
for i in range(len(weights) - 1, -1, -1):
    r = rank[weights[i]]; node = r - 1
    while node > 0:
        counts[i] += tree[node]; node -= node & -node
    pic(8, f"Weight {weights[i]} has rank {r}. Sum the entries for ranks below {r}: {counts[i]} parcel(s) behind it are lighter.", i=i, hi=range(r - 1), rank=r, ask=("How many lighter parcels are behind the 6?", ["2", "3", "1"]) if i == 2 else None)
    node = r
    while node < len(tree):
        tree[node] += 1; node += node & -node
    tally[r - 1] += 1
    pic(12, f"Now record this parcel, so that the ones further forward can count it.", i=i, hi=[r - 1], rank=r)
pic(14, "Every parcel was asked about once and added once.")
