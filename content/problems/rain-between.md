---
title: Rain between the blocks
pattern: Two pointers
level: 3
core: yes
lesson: dsa/two-pointers
sig: rain(h:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: up to 30,000 blocks; heights from 0
---
A roof is built from blocks of width 1 standing side by side, and block `i` is `h[i]` high. After a heavy storm, water stays wherever blocks on **both** sides hold it in, and runs off everywhere else, including over either end of the roof. A block's own space holds no water, only the space above it. Return the total amount of water left, counted in unit squares. With no blocks, the answer is 0.
== cases
[3, 0, 2, 0, 4] => 7
[0, 1, 0, 2, 1, 0, 1, 3] => 5
[1, 2, 3] => 0
[]
[4, 1, 1, 2] => 2
[5] => 0
[2, 0, 2] => 2
== notes
The three low columns hold 3, 1 and 3 squares.
Column 2 holds 1 square, column 4 holds 1, column 5 holds 2 and column 6 holds 1.
A staircase holds nothing, the water runs off the low end.
== hint
Forget about pools and look at one column only. How high can the water stand above that single block, and what decides it?
== hint
The level is the lower of two numbers: the tallest block from the left end up to here, and the tallest from here to the right end. You only need the **lower** one, so you don't always have to know both exactly.
== hint
Walk in from both ends, keeping the tallest block seen on each side. Always settle the column on the side whose current block is lower, then move that pointer inwards.
== solution
def rain(h):
    left, right = 0, len(h) - 1
    max_left = max_right = 0
    water = 0
    while left < right:
        if h[left] < h[right]:
            max_left = max(max_left, h[left])
            water += max_left - h[left]
            left += 1
        else:
            max_right = max(max_right, h[right])
            water += max_right - h[right]
            right -= 1
    return water
== brute
def rain(h):
    return sum(max(0, min(max(h[:i + 1]), max(h[i:])) - h[i]) for i in range(len(h)))
== slow
def rain(h):
    return sum(max(0, min(max(h[:i + 1]), max(h[i:])) - h[i]) for i in range(len(h)))
== gen
def gen(rng, n): return [[rng.randint(0, 5) for _ in range(n)]]
def big(rng): return [[rng.randint(0, 1000) for _ in range(30000)]]
== approach
Take one column. Water above it rises to `min(tallest on the left, tallest on the right)`, both counting the column itself, and it holds that level minus its own height.

The first program computes both maxima for every column by scanning the whole roof again each time: O(n²). Storing the maxima in two arrays fixes the time but uses O(n) space.

You only need the **smaller** maximum. Put a pointer at each end and keep the tallest block each has passed. Suppose `h[left] < h[right]`. The block that set `max_left` is either this one, lower than `h[right]`, or an earlier one that was passed because something on the right was taller. Either way, the right side has a wall at least as high as `max_left`. So this column's level is exactly `max_left`, whatever else lies in the unvisited middle.

So settle the left column and move on. In the other case, the mirror argument settles the right column. When the pointers meet, the only column left is under the tallest block, which holds nothing.

Every step settles one column, so O(n) time. Three numbers and two positions are stored, so O(1) space.
== pitfalls
Hunting for the edges of each pool leads to messy code, because a small pool can sit inside a bigger one. `[5, 1, 3, 1, 5]` is one pool, not two.
Using the taller of the two walls overfills: `[5, 0, 2]` holds 2, not 5.
Forgetting that the tallest-so-far includes the current block gives negative water on a staircase such as `[1, 2, 3]`.
== follow
The roof is now a two-dimensional grid of heights. How much water stays?
Water escapes over the lowest point of the boundary, so start with every border cell in a min-heap. Repeatedly take the lowest wall, look at its unvisited neighbours, count the water they hold up to that height, and add each as a new wall of height `max(own height, current level)`. With m cells this costs O(m log m).
== draw
h = [3, 0, 2, 0, 4, 1, 3]
left, right = 0, len(h) - 1; ml = mr = water = 0; asked = 0; done = []
show(3, array(h, left=left, right=right), vars(max_left=ml, max_right=mr, water=water), note="One pointer at each end. No wall has been passed yet, so both maxima start at 0.")
while left < right:
    side = "left" if h[left] < h[right] else "right"
    q = None
    if asked == 0 or (asked == 1 and side == "right"):
        q = ("Which column can be settled now?", [f"the {side} one", f"the {'right' if side == 'left' else 'left'} one"]); asked += 1
    at = left if side == "left" else right
    other = h[right] if side == "left" else h[left]
    if side == "left":
        ml = max(ml, h[left]); add = ml - h[left]; water += add; top = ml
    else:
        mr = max(mr, h[right]); add = mr - h[right]; water += add; top = mr
    show(8 if side == "left" else 12, array(h, left=left, right=right, hi=at, ok=done), vars(max_left=ml, max_right=mr, adds=add, water=water), note=f"The {side} block ({h[at]}) is {'lower than' if side == 'left' else 'not higher than'} the other one ({other}), so a wall of at least {top} exists across from it. Its water level is {top} and it holds {top} - {h[at]} = {add}.", ask=q)
    done.append(at)
    if side == "left": left += 1
    else: right -= 1
show(14, array(h, ok=done), vars(water=water), note=f"The pointers met on the last column, which has the tallest wall and holds nothing. The total is {water}.")
