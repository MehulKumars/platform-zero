---
title: The biggest tank
pattern: Two pointers
level: 2
core: yes
lesson: dsa/two-pointers
sig: most_water(posts:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: up to 20,000 posts; heights from 0
---
An aquarium plan is a row of posts, 1 unit apart, with heights `posts`. You keep **two** of them as the end walls of a long tank and pull all the others out. Water can rise to the top of the shorter wall, so the tank holds `shorter height × distance between the two posts`. The posts have no thickness. Return the largest amount any pair can hold. Several pairs may tie, and only the amount matters. With fewer than two posts, return 0.
== cases
[2, 7, 3, 5, 6, 1, 4] => 20
[5, 5] => 5
[9] => 0
[] => 0
[1, 9, 9, 1] => 9
[10, 1, 1, 1, 1, 10] => 50
[0, 8, 0] => 0
[6, 2, 1] => 2
== notes
Posts 7 and 4 are 5 apart. The shorter is 4, so the tank holds 4 × 5 = 20.
The only pair is 5 units high and 1 unit long.
One post can't make a tank.
== hint
You've picked two posts. Which of the two decides how high the water stands, and what would have to change for a narrower tank to hold more?
== hint
Start with the widest pair. The shorter post of that pair can't do better with any other partner, because every other partner is closer and the water still can't pass its top.
== hint
Keep a `left` and a `right` position and the best amount so far. After measuring, move the pointer at the shorter post one step inwards.
== solution
def most_water(posts):
    left, right = 0, len(posts) - 1
    best = 0
    while left < right:
        width = right - left
        best = max(best, width * min(posts[left], posts[right]))
        if posts[left] < posts[right]:
            left += 1
        else:
            right -= 1
    return best
== brute
def most_water(posts):
    best = 0
    for i in range(len(posts)):
        for j in range(i + 1, len(posts)):
            best = max(best, (j - i) * min(posts[i], posts[j]))
    return best
== slow
def most_water(posts):
    best = 0
    for i in range(len(posts)):
        for j in range(i + 1, len(posts)):
            best = max(best, (j - i) * min(posts[i], posts[j]))
    return best
== wrong
def most_water(posts):
    left, right = 0, len(posts) - 1
    best = 0
    while left < right:
        best = max(best, (right - left) * min(posts[left], posts[right]))
        if posts[left] > posts[right]:
            left += 1
        else:
            right -= 1
    return best
== wrong
def most_water(posts):
    if len(posts) < 2:
        return 0
    a, b = sorted(range(len(posts)), key=lambda i: posts[i])[-2:]
    return abs(a - b) * min(posts[a], posts[b])
== gen
def gen(rng, n): return [[rng.randint(0, 9) for _ in range(n + rng.randint(-1, 3))]]
def big(rng): return [[rng.randint(0, 10000) for _ in range(20000)]]
== approach
The first idea is to try every pair of posts. For each left post you walk over all the right posts again, about n²/2 pairs.

Look at the widest pair, the first and last post, and say the left one is shorter. Could the left post belong to a better tank? Any other partner is **closer**, so the tank is narrower. The water still can't rise above the left post, so it's no deeper either. Every other tank using that post holds the same or less. You've already measured its best one, and you can drop it for good.

1. Put `left` on the first post and `right` on the last.
2. Measure the tank and remember the largest.
3. Move the pointer at the shorter post one step inwards.
4. Stop when the two meet.

If both posts are equally tall, the same argument works for either one, so move either.

No pair that could beat the best is ever thrown away, so the answer is right. Each step removes one post, which gives at most n − 1 steps: O(n) time. Only two positions and one number are stored, so O(1) space.
== pitfalls
Moving the **taller** post can never help: the depth stays limited by the shorter one while the width shrinks. On `[1, 8, 8]` moving the taller end gives 2 instead of 8.
Taking the two tallest posts is wrong. In `[10, 1, 1, 1, 1, 10]` it works by luck, but in `[9, 9, 1, 1, 1, 1, 8]` the two tallest stand side by side and hold 9, while the first and last hold 48.
The width is `right - left`, not the number of posts between them plus both ends. `[5, 5]` holds 5, not 10.
== follow
Now the posts you don't choose stay in, but water can pass over and around them. How much water does the whole row trap after rain?
That is a different question, because every column gets its own water level. A column is filled up to the lower of the tallest post on its left and the tallest on its right. Two pointers still work: settle the side whose wall is lower and move it inwards.
== draw
posts = [2, 7, 3, 5, 6, 1, 4]
left, right, best = 0, len(posts) - 1, 0
show(2, array(posts, left=left, right=right), vars(best=best), note="Start with the widest tank there is, the first and last post. Every later tank will be narrower, so it has to be deeper to win.")
while left < right:
    w, h = right - left, min(posts[left], posts[right])
    best = max(best, w * h)
    move = "left" if posts[left] < posts[right] else "right"
    q = None
    if (left, right) in ((0, 6), (1, 5)):
        q = ("Which pointer moves next?", [f"the {move} one", f"the {'right' if move == 'left' else 'left'} one"])
    short = posts[left] if move == "left" else posts[right]
    show(6, array(posts, left=left, right=right, hi=[left, right], dim=list(range(left)) + list(range(right + 1, len(posts)))), vars(width=w, depth=h, holds=w * h, best=best), note=f"This tank holds {h} × {w} = {w * h}. The {move} post, height {short}, sets the depth. Any closer partner gives it a narrower tank that is no deeper, so that post is finished.", ask=q)
    if move == "left": left += 1
    else: right -= 1
show(11, array(posts, dim=range(len(posts))), vars(best=best), note=f"The pointers met, so every post has been ruled out after its best chance was measured. The answer is {best}.")
