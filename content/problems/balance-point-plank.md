---
title: The plank's balance spot
pattern: Prefix sums
level: 1
core: yes
lesson: dsa/prefix-sums
sig: balance(loads:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: up to 40,000 spots
---
A workshop plank has numbered spots in a row, and `loads[i]` is the weight on spot `i`. A negative value is a helium balloon tied there, pulling upwards. Find a spot where the total on all spots to its **left** equals the total on all spots to its **right**. The spot's own load counts for neither side, distance doesn't matter, and an empty side totals 0. Return the leftmost such spot, counting from 0, or -1 if there is none. An empty plank gives -1.
== cases
[3, 1, 4, 9, 2, 7, -1] => 3
[5] => 0
[1, 2, 3] => -1
[] => -1
[0, 0, 0] => 0
[2, -2, 5] => 2
[5, 2, -2] => 0
[1, 1, 1, 1] => -1
== notes
Left of spot 3 is 3 + 1 + 4 = 8, and right of it is 2 + 7 - 1 = 8.
Both sides of the only spot are empty, so both total 0.
No spot has equal sides.
== hint
If you know the weight of the whole plank and the weight left of a spot, what else do you know?
== hint
The right side is `total - left - loads[i]`. So it never has to be added up.
== hint
Add up everything once. Then walk from the left, keeping the sum of the spots already passed, and compare before adding the current spot to it.
== solution
def balance(loads):
    total = sum(loads)
    left = 0
    for i, load in enumerate(loads):
        right = total - left - load
        if left == right:
            return i
        left += load
    return -1
== brute
def balance(loads):
    for i in range(len(loads)):
        if sum(loads[:i]) == sum(loads[i + 1:]):
            return i
    return -1
== slow
def balance(loads):
    for i in range(len(loads)):
        if sum(loads[:i]) == sum(loads[i + 1:]):
            return i
    return -1
== wrong
def balance(loads):
    total = sum(loads)
    left = 0
    for i, load in enumerate(loads):
        left += load
        if left == total - left:
            return i
    return -1
== wrong
def balance(loads):
    i, j = 0, len(loads) - 1
    left = right = 0
    while i < j:
        if left <= right:
            left += loads[i]
            i += 1
        else:
            right += loads[j]
            j -= 1
    return i if loads and left == right else -1
== gen
def gen(rng, n): return [[rng.randint(-3, 3) for _ in range(n - 1)]]
def big(rng): return [[1] * 40000]
== approach
The first idea is to try each spot, add up its left side and add up its right side. Moving one spot along changes each side by a single load, yet both are added again from nothing: O(n²).

The plank's total never changes. It splits into three parts:

`total = left + loads[i] + right`

So once you know `total` and `left`, the right side is `total - left - loads[i]` without adding anything. And `left` is a running sum that grows by one load per step.

1. Add up all the loads.
2. Start with `left = 0`.
3. At each spot, work out `right` and compare.
4. If they differ, add this load to `left` and go on.

Spots are checked from left to right, so the first match is the leftmost. Balloons cause no trouble, because nothing here assumes that sums only rise. That's also why you can't stop early when `left` gets larger than `right`: it may come back down.

One pass for the total and one for the spots give O(n) time, and two running numbers give O(1) space.
== pitfalls
Adding the load to `left` **before** comparing counts the spot's own load on the left. `[3, 1, 4, 9, 2, 7, -1]` then gives -1.
Squeezing in from both ends and always adding to the lighter side fails with balloons, as in `[5, 2, -2]`, whose answer is spot 0.
Spot 0 and the last spot are allowed: one side is empty and totals 0. `[5, 2, -2]` needs this.
== follow
Now the balance should be by turning force: each load counts its weight times its distance from the spot.
Balance means the sum of `loads[i] × (i - p)` is 0, so `p = (sum of i × loads[i]) / (sum of loads)`. One pass gives both sums. A spot exists when the total weight isn't 0 and the division comes out whole and inside the plank. A total of 0 needs a separate check.
== draw
loads = [3, 1, 4, 9, 2, 7, -1]; total = sum(loads); left = 0
show(2, array(loads), vars(total=total), note=f"One pass adds up the whole plank: {total}. From now on a right side never has to be added up.")
for i, w in enumerate(loads):
    right = total - left - w
    q = ("What is the right side of this spot?", [str(right), str(total - left)]) if i == 1 else ("Do the sides match here?", ["yes", "no"]) if i == 3 else None
    if q:
        show(4, array(loads, i=i, hi=i), vars(total=total, left=left), note=f"Spot {i} carries {w}, and {left} lies to its left.", ask=q)
    show(5, array(loads, i=i, hi=i, ok=range(i) if left == right else None, dim=None if left == right else range(i)), vars(total=total, left=left, right=right), note=f"right = {total} - {left} - {w} = {right}. " + (f"Both sides are {left}, and no earlier spot matched, so the answer is {i}." if left == right else f"{left} and {right} differ."))
    if left == right: break
    left += w
    show(8, array(loads, i=i, dim=range(i + 1)), vars(total=total, left=left), note=f"Moving on, spot {i} now belongs to the left side, so add {w} to left.")
