---
title: Poles through the awnings
pattern: Intervals
level: 3
core: no
lesson: dsa/greedy-intervals
sig: fewest_poles(awnings:int[][])->int
time: O(n log n)
space: O(1)
decoys: O(n²), O(2ⁿ), O(n)
limits: up to 20,000 awnings; positions from -100,000 to 100,000; left ≤ right
---
Awnings hang at different heights along a market wall. Each covers the stretch `[left, right]`, measured in centimetres, and they may overlap in any way. A vertical pole placed at position `x` runs the full height of the wall and holds every awning with `left ≤ x ≤ right`, so touching an edge counts. Every awning needs at least one pole. Return the fewest poles needed. With no awnings, return 0.
== cases
[[1, 6], [2, 8], [7, 12], [10, 16]] => 2
[[1, 3], [3, 5]] => 1
[] => 0
[[0, 100], [1, 2], [5, 6]]
[[1, 2], [3, 4]]
[[-9, -5], [-6, -1], [4, 4]]
== notes
A pole at 6 holds the first two, and a pole at 12 holds the other two.
A pole at 3 touches both.
No awnings need no poles.
== hint
Look at the awning whose right edge is furthest to the left. It needs a pole somewhere. Where in it is the best place?
== hint
Put that pole at its right edge. Any other awning it could have shared with starts before there and ends there or later.
== hint
Sort by right edge and remember where the last pole stands. A new pole is needed only when an awning starts past it.
== solution
def fewest_poles(awnings):
    awnings.sort(key=lambda a: a[1])
    count = 0
    pole = float("-inf")
    for left, right in awnings:
        if left > pole:
            count += 1
            pole = right
    return count
== brute
def fewest_poles(awnings):
    from itertools import combinations
    spots = sorted({r for _, r in awnings})
    for k in range(len(spots) + 1):
        for pick in combinations(spots, k):
            if all(any(l <= x <= r for x in pick) for l, r in awnings): return k
== gen
def gen(rng, n):
    out = []
    for _ in range(n):
        a = rng.randint(-12, 12); out.append([a, a + rng.randint(0, 7)])
    return [out]
def big(rng):
    out = [[-100000 + 10 * i, -100000 + 10 * i + 5] for i in range(20000)]; rng.shuffle(out); return [out]
== slow
def fewest_poles(awnings):
    left_over = awnings
    count = 0
    while left_over:
        x = min(r for _, r in left_over)
        left_over = [[l, r] for l, r in left_over if not l <= x <= r]
        count += 1
    return count
== wrong
def fewest_poles(awnings):
    awnings.sort()
    count = 0
    pole = float("-inf")
    for left, right in awnings:
        if left > pole:
            count += 1
            pole = right
    return count
== wrong
def fewest_poles(awnings):
    awnings.sort(key=lambda a: a[1])
    count = 0
    pole = 0
    for left, right in awnings:
        if count == 0 or left >= pole:
            count += 1
            pole = right
    return count
== approach
You might place a pole where the most awnings overlap, remove those, and repeat. It sounds right and isn't: the busiest spot can split awnings so that the leftovers need more poles.

Start from an awning that leaves no choice to think about: the one whose right edge comes first. It needs a pole between its left and right edges. Slide that pole rightwards, up to the right edge. Can it lose an awning on the way? Only one that ends before the right edge, and there is none. It can only gain awnings that start further along. So the right edge is at least as good as any other spot.

Remove everything that pole holds and repeat. A simple loop that filters the list each time is O(n²) when poles hold few awnings.

Sorting by right edge removes the repeated filtering:

1. Read awnings in order of right edge.
2. If `left` is at or before the last pole, that pole already holds it, since `right` is at or past the pole.
3. Otherwise add a pole at `right`.

The sort costs O(n log n) and the pass O(n). Beyond sorting in place, two numbers are kept.
== pitfalls
Sorting by left edge and putting the pole at that awning's right edge. In `[[0, 100], [1, 2], [5, 6]]` the pole goes to 100 and wrongly skips the others; the answer is 2.
== pitfalls
Using `left >= pole` for a new pole. In `[[1, 3], [3, 5]]` the pole at 3 touches both.
== pitfalls
Starting the last pole at 0. Positions can be negative, as in `[[-9, -5]]`, so start it at minus infinity.
== follow
How does this relate to the largest set of awnings where no two share any point?
They're the same number. The awnings that forced a new pole never overlap each other, so at least that many poles are needed, and the algorithm shows that many are enough. So the same loop finds both.
== draw
awnings = [[9, 14], [1, 6], [13, 18], [2, 8], [7, 12], [4, 9]]
show(1, spans(awnings), note="Six awnings. Each needs at least one pole through it.")
awnings.sort(key=lambda a: a[1])
show(2, spans(awnings), vars(count=0), note="Sorted by right edge. The top awning ends first, and its right edge is the best place for its pole.")
count = 0; pole = None; held = []; own = []
for i, (l, r) in enumerate(awnings):
    ask = None
    if i == 1: ask = ("The pole is at 6 and this awning covers 2 to 8. Does it need another pole?", ["no", "yes"])
    if i == 3: ask = ("The pole is at 6 and this awning starts at 7. Where does the new pole go?", ["at 12, its right edge", "at 7, its left edge"])
    if pole is None or l > pole:
        show(6, spans(awnings, ok=held, hi=i, at=pole), vars(count=count), note=(f"It starts at {l}, past the pole at {pole}, so nothing holds it yet." if pole is not None else "There are no poles yet, so this awning needs one."), ask=ask if i == 3 else None)
        count += 1; pole = r; held.append(i)
        show(8, spans(awnings, ok=held, at=pole), vars(count=count), note=f"Add a pole at {r}, as far right as this awning allows, to catch as many later ones as possible.")
    else:
        held.append(i)
        show(6, spans(awnings, ok=held, at=pole), vars(count=count), note=f"It starts at {l}, not past {pole}, and ends no earlier than the pole, so the pole already goes through it.", ask=ask if i == 1 else None)
show(9, spans(awnings, ok=held), vars(count=count), note=f"Every awning is held, with {count} poles.")
