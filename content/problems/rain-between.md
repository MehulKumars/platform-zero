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
limits: up to 10,000 blocks; heights from 0
---
Blocks of width 1 and height `h[i]` stand side by side. After heavy rain, how much water stays between them?
== cases
[3, 0, 2, 0, 4] => 7
[0, 1, 0, 2, 1, 0, 1, 3] => 5
[1, 2, 3] => 0
[]
== notes
3 + 1 + 3 = 7.
== hint
Look at one position only. How high can the water stand there?
== hint
Up to the lower of (highest on the left, highest on the right). Whichever side has the lower maximum is already decided.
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
== gen
def gen(rng, n): return [[rng.randint(0, 5) for _ in range(n)]]
== approach
Water above position i is `min(max left, max right) - h[i]`. Storing both maxima takes O(n) space. With two pointers, the lower side is safe to settle, because something at least as high stands on the other side.
== pitfalls
Think about **one column**, not about pools. Finding the edges of each pool leads to messy code.
== follow
And on a two-dimensional map?
Start from the border with a heap and work inwards, always from the lowest wall.
