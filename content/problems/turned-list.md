---
title: Search a turned list
pattern: Binary search
level: 2
core: yes
lesson: dsa/binary-search
sig: locate(xs:int[], x:int)->int
time: O(log n)
space: O(1)
decoys: O(n), O(n log n), O(1)
limits: up to 20,000 different numbers
---
A sorted list of different numbers was cut somewhere and the two parts swapped: `[1, 3, 6, 8, 9]` became `[6, 8, 9, 1, 3]`. The cut may also fall at the very start, which leaves the list as it was. Return the position of `x`, counting from 0, in the list as it is now. If `x` isn't there, or the list is empty, return -1. Do it in O(log n), and you aren't told where the cut was.
== cases
[6, 8, 9, 1, 3], 1 => 3
[6, 8, 9, 1, 3], 7 => -1
[1, 2], 2 => 1
[], 1
[3, 1], 1
[3, 1], 3
[1, 2, 3, 4, 5], 1
[4, 5, 1, 2, 3], 5
[3, 4, 5, 1, 2], 3
[5, 1, 2, 3, 4], 4
== notes
1 is the first number of the part that was moved to the back, at position 3.
7 isn't in the list.
This list was not turned at all, and 2 is at position 1.
== hint
If you cut the turned list at its middle, can both halves be out of order at once?
== hint
The list breaks in one place only, so at least one half is properly sorted. In a sorted half, comparing with its two ends tells you whether `x` is inside.
== hint
Keep `lo` and `hi` around the part that can still hold `x`. Use `xs[lo] <= xs[mid]` to decide which half is sorted, then keep that half if `x` is in its range and the other half if not.
== solution
def locate(xs, x):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == x:
            return mid
        if xs[lo] <= xs[mid]:
            if xs[lo] <= x < xs[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if xs[mid] < x <= xs[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
== brute
def locate(xs, x): return xs.index(x) if x in xs else -1
== gen
def gen(rng, n):
    s = sorted(rng.sample(range(20), n)); k = rng.randint(0, n - 1); return [s[k:] + s[:k], rng.randint(0, 19)]
== wrong
def locate(xs, x):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == x:
            return mid
        if xs[lo] < xs[mid]:
            if xs[lo] <= x < xs[mid]: hi = mid - 1
            else: lo = mid + 1
        else:
            if xs[mid] < x <= xs[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1
== approach
Reading the list from the front finds `x` in O(n). It ignores that the list is almost sorted: after seeing one number it moves to the next and learns nothing about the rest.

Plain binary search can't be used directly, because "the middle is smaller than `x`" no longer says that `x` is to the right. But look at where the list breaks. There is only one break, and it can't be in both halves. So cutting at `mid` always leaves at least one half in proper order.

You can tell which. If `xs[lo] <= xs[mid]`, the left half climbs from `xs[lo]` to `xs[mid]` without a break. Otherwise the break is on the left, so the right half is sorted.

A sorted half answers a question a broken one can't: `x` is in it exactly when `x` lies between its ends.

1. Look at `mid`. If it is `x`, stop.
2. Find the sorted half.
3. If `x` is within that half's range, keep it. Otherwise keep the other half.

The kept part is again a sorted list with at most one break, so the same steps apply. Each round halves the range: O(log n) time and O(1) space.
== pitfalls
Use `<=` in `xs[lo] <= xs[mid]`. With two items left, `lo` and `mid` are the same, and `<` picks the wrong half on `[3, 1], 1`.
Include the outer end of each half: `xs[lo] <= x` and `x <= xs[hi]`. With `<` instead, `[3, 4, 5, 1, 2], 3` and `[5, 1, 2, 3, 4], 4` return -1.
A list that wasn't turned must still work, such as `[1, 2, 3, 4, 5], 1`.
== follow
What if numbers can repeat?
When `xs[lo] == xs[mid] == xs[hi]` you can't tell which half is sorted, as in `[1, 1, 1, 0, 1]`. You can only move `lo` up and `hi` down by one, so the worst case becomes O(n).
== follow
Find the smallest number in a turned list.
Compare `xs[mid]` with `xs[hi]`. If `xs[mid]` is larger, the break is to the right of `mid`, so set `lo = mid + 1`. Otherwise set `hi = mid`, and stop when `lo` meets `hi`.
== draw
xs, x = [9, 11, 14, 17, 2, 4, 6, 8], 4
n = len(xs)
lo, hi = 0, n - 1
gone = lambda: [i for i in range(n) if i < lo or i > hi]
show(2, array(xs, lo=lo, hi=hi), vars(x=x), note=f"The list climbs, drops once and climbs again. We look for {x} in the whole of it.")
asked = 0
while lo <= hi:
    mid = (lo + hi) // 2
    show(4, array(xs, dim=gone(), hi=mid, lo=lo, mid=mid), vars(x=x, lo=lo, hi=hi), note=f"The middle is position {mid}, holding {xs[mid]}.")
    if xs[mid] == x:
        show(6, array(xs, ok=mid, dim=gone()), vars(answer=mid), note=f"This is {x}, so the answer is position {mid}.")
        break
    left = xs[lo] <= xs[mid]
    part = range(lo, mid + 1) if left else range(mid, hi + 1)
    asked += 1
    show(7, array(xs, dim=gone(), hi=list(part)), vars(**{"xs[lo]": xs[lo], "xs[mid]": xs[mid]}), note=f"{xs[lo]} <= {xs[mid]}, so nothing drops between them: the left half is sorted." if left else f"{xs[lo]} > {xs[mid]}, so the drop is in the left half. The right half must be sorted.", ask=("Which half is certainly sorted?", ["the left half", "the right half"] if left else ["the right half", "the left half"]) if asked == 1 else None)
    if left:
        inside = xs[lo] <= x < xs[mid]
        if inside: hi = mid - 1; line = 9
        else: lo = mid + 1; line = 11
        why = f"{x} lies in the sorted left half's range, so keep that half." if inside else f"{x} is outside the range of the sorted left half, so it can only be on the right."
    else:
        inside = xs[mid] < x <= xs[hi]
        if inside: lo = mid + 1; line = 14
        else: hi = mid - 1; line = 16
        why = f"{x} lies in the sorted right half's range, so keep that half." if inside else f"{x} is outside the range of the sorted right half, so it can only be on the left."
    show(line, array(xs, dim=gone(), lo=lo, hi=hi), vars(x=x, lo=lo, hi=hi), note=why, ask=("Which way now?", ["right", "left"] if lo > mid else ["left", "right"]) if asked == 2 else None)
