---
title: The biggest poster
pattern: Monotonic stack and queue
level: 3
core: yes
lesson: dsa/monotonic-stack
sig: poster(h:int[])->int
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(1)
limits: up to 20,000 buildings; heights are 0 or more
---
Buildings, each 1 wide, stand side by side in a street, and `h` lists their heights from left to right. An advertiser wants one rectangular poster, edges level and upright, as large as possible. It may span several neighbouring buildings but mustn't cover any sky, so it can't be taller than the lowest building behind it. Return its area. With no buildings, or only buildings of height 0, return 0.
== cases
[2, 1, 5, 6, 2, 3] => 10
[4] => 4
[2, 2, 2] => 6
[] => 0
[0, 0] => 0
[5, 4, 3, 2, 1] => 9
[1, 2, 3, 4, 5] => 9
[6, 2, 6] => 6
[3, 0, 3, 3] => 6
== notes
The buildings of height 5 and 6 carry a poster 5 high and 2 wide.
One building, fully covered.
A poster 2 high across all three.
== hint
The best poster is as tall as one of the buildings behind it. Why, and what does that leave you to find?
== hint
For a poster as high as building `i`, it stretches left and right until the first **lower** building. You need that boundary on both sides for every `i`.
== hint
Keep a stack of `(leftmost start, height)` with rising heights. A lower building ends every taller entry: score each as you pop it, and let the new one inherit the earliest popped start.
== solution
def poster(h):
    stack = []
    best = 0
    for i, x in enumerate(h + [0]):
        start = i
        while stack and stack[-1][1] >= x:
            start, height = stack.pop()
            best = max(best, height * (i - start))
        stack.append((start, x))
    return best
== brute
def poster(h): return max([min(h[i:j]) * (j - i) for i in range(len(h)) for j in range(i + 1, len(h) + 1)] + [0])
== gen
def gen(rng, n): return [[rng.randint(0, 6) for _ in range(n)]]
def big(rng): return [list(range(1, 20001))]
== slow
def poster(h):
    best = 0
    for i in range(len(h)):
        low = h[i]
        for j in range(i, len(h)):
            low = min(low, h[j]); best = max(best, low * (j - i + 1))
    return best
== approach
The first solution tries every left and right edge, tracking the lowest building between them. That's O(n²) pairs, and most are wasted: if the poster could be wider at the same height, the narrower one can't win.

So only consider posters that can't grow. Such a poster is exactly as high as some building behind it, and stops at the first lower building on each side. That's at most one candidate per building. The job is to find where each height starts and ends.

Scan left to right and keep the heights that are still open, each with the leftmost position it can reach. They rise towards the top of a stack.

1. A new building ends every entry at least as tall. Pop it: its width is `i - start`.
2. The new building can reach back as far as the last popped start, since everything there was at least as tall.
3. Push `(start, height)`.

A final building of height 0 ends everything still open.

With equal heights, the earlier one is scored and the new one takes over its start, so the full width is scored later.

Each building is pushed and popped at most once: O(n) time, O(n) space.
== pitfalls
Leaving out the closing 0. On `[1, 2, 3, 4, 5]` nothing is ever popped and the answer is 0.
Pushing the new height with start `i`. On `[2, 1, 2]` the 1 must reach back to position 0, giving width 3 and area 3.
Computing the width as `i - start + 1`. Building `i` is the lower one and isn't part of the popped poster: `[4]` would give 8.
== follow
You have a grid of 0s and 1s. What's the largest rectangle containing only 1s?
Go row by row, keeping for each column the number of 1s ending at the current row (reset to 0 at a 0). Those numbers are a street of buildings, so run this solution on each row and keep the best. For R rows and C columns that's O(R · C) time.
== draw
h = [2, 1, 5, 6, 2, 3]; ext = h + [0]
st = []; best = 0
def view(i, **kw):
    return [array(ext, name="heights (last one is the added 0)", hi=i, **kw), stack([f"from {s}: {x}" for s, x in st], name="open heights"), vars(best=best)]
show(3, array(ext, name="heights (last one is the added 0)"), vars(best=best), note="A 0 is added after the last building so that every height gets closed. The stack holds heights that can still stretch to the right.")
for i, x in enumerate(ext):
    start = i
    while st and st[-1][1] >= x:
        start, height = st.pop()
        area = height * (i - start); best = max(best, area)
        show([7, 8], *view(i, window=(start, i - 1)), note=f"{x} is not above {height}, so that height stops here. It ran from position {start} to {i - 1}: {height} × {i - start} = {area}.", ask=("Building 4 has height 2. The 6 from position 3 is popped. What area does it score?", ["6", "12"]) if height == 6 else None)
    st.append((start, x))
    show(9, *view(i), note=(f"Push height {x}. It reaches back to position {start}, because every building popped just now was at least as tall." if start < i else f"Push height {x}, starting at its own position {i}: the building to its left is lower."))
show(10, array(h, name="heights", ok=[2, 3]), vars(best=best), note="The largest closed rectangle was 5 high over buildings 2 and 3: area 10.")
