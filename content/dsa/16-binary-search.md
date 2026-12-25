---
title: Binary search
goal: Find a boundary in ordered data and get the edges right.
min: 35
needs: dsa/big-o, dsa/arrays
---
@sim pointers {"mode":"binary"}
Find the number in as few looks as possible. You only see what you open.
== why
Each look halves what's left. A million items take 20 looks, and a billion take 30.
@end

To find a value in a list you can check the items one by one. Each look rules out **one** item, so that's O(n). In a sorted list a look can tell you far more: if the item you opened is smaller than your target, so is everything to its left.

That's the whole idea, and the trouble is in the edges: does `mid` stay or go, is it `<` or `<=`, what if the value is missing? So use **one** version every time. It finds the **first position where a yes or no question turns to yes**.

@rule First true
```py
def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid            # mid could be the answer: keep it
        else:
            lo = mid + 1        # mid is ruled out
    return lo
```

It needs the answers over the positions to be **no no no yes yes yes**. It returns the first yes, and `hi` if there's none. So `hi` starts one past the last position when "none" is possible.
@end

## Why it's right

Two facts hold before every round. Every position left of `lo` answers no. Every position from `hi` on answers yes, counting the imaginary one past the end. They're true at the start, because there's nothing on either side yet.

If `ok(mid)` is yes, everything after `mid` is yes too, so `hi = mid` keeps the second fact. If it's no, everything before `mid` is no too, so `lo = mid + 1` keeps the first. The loop ends because `mid` is at least `lo` and **strictly** below `hi`, so both moves make the stretch smaller. When `lo` equals `hi`, the noes end exactly where the yeses begin.

@viz Where does 23 belong?
Watch the part of the list that's still in question. It halves every time.
== code
def lower_bound(xs, x):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] >= x:
            hi = mid
        else:
            lo = mid + 1
    return lo
== draw
xs, x = [2, 5, 8, 12, 16, 23, 38, 56, 72], 23
lo, hi = 0, len(xs)
gone = lambda: [i for i in range(len(xs)) if i < lo or i >= hi]
show(2, array(xs, lo=lo), vars(lo=lo, hi=hi, x=x), note="The answer is some position from 0 to 9. Position 9 means \"after everything\".")
while lo < hi:
    mid = (lo + hi) // 2
    big = xs[mid] >= x
    show(4, array(xs, hi=mid, dim=gone(), lo=lo, mid=mid), vars(lo=lo, hi=hi, mid=mid), note=f"Look in the middle: `({lo} + {hi}) // 2` is {mid}, and the value there is {xs[mid]}.", ask=(f"Is {xs[mid]} big enough, and which part stays?", ["yes, so keep this one and everything left of it", "no, so throw this one away and everything left of it"] if big else ["no, so throw this one away and everything left of it", "yes, so keep this one and everything left of it"]))
    if big: hi = mid
    else: lo = mid + 1
    show(6 if big else 8, array(xs, dim=gone(), lo=lo), vars(lo=lo, hi=hi), note=f"{xs[mid]} is at least {x}, so position {mid} could be the answer. It stays: `hi = mid`." if big else f"{xs[mid]} is too small, and so is everything before it. The answer starts after it: `lo = mid + 1`.")
show(9, array(xs, ok=lo, lo=lo), vars(lo=lo, hi=hi), note=f"`lo` and `hi` have met at {lo}, so one possibility is left. Four looks were enough for ten possibilities.")
@end

For a sorted list, "is `xs[mid] >= x`?" has that shape. It finds the first item that is at least `x`, which is called the **lower bound**. Asking `> x` finds the first item that's bigger, the **upper bound**.

```text
position    0  1  2  3  4
xs          1  4  4  4  9
xs >= 4     no yes yes yes yes    first yes: 1
xs > 4      no no  no  no  yes    first yes: 4
```

The difference, 4 - 1, is how many times 4 appears. Python's `bisect` module has both: `bisect_left` is the lower bound and `bisect_right` the upper. For the **last** position where something is still no, take the first yes and subtract 1.

@fill py Builds pass until a bad change, and fail ever after. Find the first failing one.
== code
def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = [[mid]]
        else:
            lo = [[mid + 1||1 + mid]]
    return lo

builds = ["pass", "pass", "pass", "fail", "fail", "fail"]
print(first_true(0, len(builds), lambda i: builds[i] == "fail"))
== output
3
== why
No sorting happened here. The list of builds already flips once, and that's all the method needs. A version control tool can hunt down the change that broke a project this way.
@end

@quiz My binary search never ends. What's the usual cause?
+ `lo = mid` instead of `lo = mid + 1` | Right. When `hi` is `lo + 1`, `mid` equals `lo`, so a no changes nothing.
- The list is too long | Even a billion items take only 30 steps.
- `mid` isn't a whole number | `//` takes care of that.
@end

@code py Where does it belong?
Return the first position in the sorted list whose value is at least `x`, or `len(xs)` if there's none.
== starter
def lower_bound(xs, x):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        # decide which half to keep
        break
    return lo
== solution
def lower_bound(xs, x):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] >= x:
            hi = mid
        else:
            lo = mid + 1
    return lo
== tests
from bisect import bisect_left
xs = [1, 3, 3, 3, 7, 9]
check("matches the library everywhere", all(lower_bound(xs, k) == bisect_left(xs, k) for k in range(12)), True)
check("first of several equals", lower_bound(xs, 3), 1)
check("past the end", lower_bound(xs, 10), 6)
check("empty", lower_bound([], 5), 0)
== wrong
def lower_bound(xs, x):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] > x:
            hi = mid
        else:
            lo = mid + 1
    return lo
== hint
The question to ask at `mid`: "is it already big enough?" If so, the answer is here **or to the left**.
== why
`hi` starts at `len(xs)`, not one less, because "after everything" is a possible answer.
@end

@spot py This should give the first position of x, or -1. On [2, 7, 7, 7] it rightly says 1 for 7, but on [7, 7, 7] it says 1 as well. Which line is to blame?
== code
def first_position(xs, x):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:  ~~ with hi as the last position, a single item still has to be looked at
        mid = (lo + hi) // 2
        if xs[mid] == x:
            return mid  #!!
        if xs[mid] < x:
            lo = mid + 1  ~~ mid is too small, so it can go
        else:
            hi = mid - 1  ~~ mid is too big, so it can go
    return -1  ~~ reached only after every candidate is ruled out
== why
It stops at the first copy it **happens to open**, which needn't be the first copy. Finding a match tells you the answer is here or to the left, so the search has to carry on. Decide about `-1` only after the loop.
@end

@code py First and last
Return `(first, last)`, the positions of the first and last `x` in a sorted list, or `(-1, -1)`. It must stay O(log n) when almost every item is `x`.
== starter
def span_of(xs, x):
    return (-1, -1)
== solution
def span_of(xs, x):
    def first(ok):
        lo, hi = 0, len(xs)
        while lo < hi:
            mid = (lo + hi) // 2
            if ok(xs[mid]):
                hi = mid
            else:
                lo = mid + 1
        return lo

    start = first(lambda v: v >= x)
    end = first(lambda v: v > x)
    if start == end:
        return (-1, -1)
    return (start, end - 1)
== tests
check("in the middle", span_of([1, 4, 4, 4, 9], 4), (1, 3))
check("one copy", span_of([1, 4, 9], 9), (2, 2))
check("missing", span_of([1, 4, 9], 5), (-1, -1))
check("bigger than all", span_of([1, 4, 9], 12), (-1, -1))
check("empty", span_of([], 1), (-1, -1))
class Seen:
    def __init__(self): self.reads = 0
    def __len__(self): return 100000
    def __getitem__(self, i):
        self.reads += 1
        if not 0 <= i < 100000: raise IndexError
        return 5
s = Seen()
check("100,000 copies", span_of(s, 5), (0, 99999))
check("with at most 40 looks", s.reads <= 40, True)
== wrong
def span_of(xs, x):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] >= x:
            hi = mid
        else:
            lo = mid + 1
    if lo == len(xs) or xs[lo] != x:
        return (-1, -1)
    end = lo
    while end + 1 < len(xs) and xs[end + 1] == x:
        end += 1
    return (lo, end)
== hint
The last `x` sits just before the first item that is bigger than `x`.
== hint
Run the template twice, with `>= x` and with `> x`. If both give the same place, there's no `x`.
== why
Walking right from the first copy is O(n) when the copies are many. Two searches are O(log n) whatever the data.
@end

## Sorted, then rotated

Take a sorted list, cut it, and swap the two pieces: `[40, 55, 61, 8, 12, 23, 31]`. It isn't sorted, yet a question still flips once. Ask "is this item at most the **last** item?" The first piece is all bigger than the last item, and the second piece isn't.

@viz Finding 55 in a rotated list
First one search finds where the smallest item is. Then an ordinary search runs inside the right piece.
== draw
xs, x = [40, 55, 61, 8, 12, 23, 31], 55
def search(lo, hi, ok, why):
    while lo < hi:
        mid = (lo + hi) // 2
        yes = ok(xs[mid])
        show(array(xs, lo=lo, mid=mid, hi=hi, window=(lo, min(hi, len(xs) - 1))), note=why(xs[mid], yes), ask=("8 is at most 31. Can the smallest item be to the right of the 8?", ["no, it's the 8 or something left of it", "yes, it could be"]) if xs[mid] == 8 else ("So which way does the search go now?", ["right, past the 61", "left, keeping the 61"]) if xs[mid] == 61 else None)
        if yes:
            hi = mid
        else:
            lo = mid + 1
    return lo
show(array(xs), note="The smallest item starts the second piece.")
cut = search(0, len(xs), lambda v: v <= xs[-1], lambda v, yes: f"Is {v} at most {xs[-1]}, the last item? **{'Yes' if yes else 'No'}**.")
show(array(xs, ok=cut), vars(cut=cut), note=f"The second piece starts at position {cut}. Each piece is sorted by itself.")
lo, hi = (cut, len(xs)) if x <= xs[-1] else (0, cut)
show(array(xs, window=(lo, hi - 1)), note=f"{x} is bigger than the last item, {xs[-1]}, so it can only be in the first piece.")
at = search(lo, hi, lambda v: v >= x, lambda v, yes: f"Is {v} at least {x}? **{'Yes' if yes else 'No'}**.")
show(array(xs, ok=at), vars(found=at), note=f"{x} is at position {at}.")
@end

@code py Search a rotated list
Return the position of `x` in a rotated sorted list with no repeats, or -1. Use O(log n) looks.
== starter
def find(xs, x):
    return -1
== solution
def find(xs, x):
    if not xs:
        return -1

    def first(lo, hi, ok):
        while lo < hi:
            mid = (lo + hi) // 2
            if ok(xs[mid]):
                hi = mid
            else:
                lo = mid + 1
        return lo

    last = xs[len(xs) - 1]
    cut = first(0, len(xs), lambda v: v <= last)
    lo, hi = (cut, len(xs)) if x <= last else (0, cut)
    at = first(lo, hi, lambda v: v >= x)
    if at < hi and xs[at] == x:
        return at
    return -1
== tests
r = [40, 55, 61, 8, 12, 23, 31]
check("every item is found", [find(r, v) for v in r], [0, 1, 2, 3, 4, 5, 6])
check("missing values", [find(r, v) for v in [1, 35, 99]], [-1, -1, -1])
check("not rotated at all", find([1, 2, 3], 3), 2)
check("one item", find([7], 7), 0)
check("empty", find([], 7), -1)
== wrong
def find(xs, x):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] >= x:
            hi = mid
        else:
            lo = mid + 1
    return lo if lo < len(xs) and xs[lo] == x else -1
== hint
Find the position of the smallest item first. Which question is no on the left piece and yes on the right?
== hint
Compare `x` with the last item to choose a piece, then search that piece as usual.
@end

## When the answers flip more than once

A **peak** is an item bigger than its neighbours. In any list with no equal neighbours, ask "is `xs[i]` bigger than the next one?" The answers may flip many times, and the template still works: it keeps a no just left of `lo` and a yes at `hi`, so it closes in on **some** place where no turns to yes. Such a place is a peak.

@viz Climbing to a peak
Always move towards the side that goes up.
== draw
xs = [2, 9, 4, 3, 7, 11, 13, 6]
lo, hi = 0, len(xs) - 1
show(array(xs), note="There are two peaks, 9 and 13. Either one will do.")
while lo < hi:
    mid = (lo + hi) // 2
    down = xs[mid] > xs[mid + 1]
    show(array(xs, lo=lo, mid=mid, hi=hi, window=(lo, hi)), note=f"{xs[mid]} then {xs[mid + 1]}: going {'down' if down else 'up'}.", ask=("Which side is sure to hold a peak?", ["to the right of mid", "mid and everything left of it"]) if not down else None)
    if down:
        hi = mid
    else:
        lo = mid + 1
show(array(xs, ok=lo), note=f"{xs[lo]} is a peak. It went up to get here, and it goes down after.")
@end

The same template reads a grid whose rows continue one another, as if it were one long sorted list: position `mid` is at row `mid // cols`, column `mid % cols`.

## Searching for a cut

Two sorted lists, and you want the median of everything together. Merging is O(m + n). Instead, picture the answer: a **cut** through both lists that puts half of all items on the left. If you take `i` items from `a`, you must take `half - i` from `b`. Only `i` is unknown.

The cut is right when nothing on the left is bigger than anything on the right. Ask "is `a[i]` at least `b`'s last left item?" As `i` grows, `a[i]` rises and that item of `b` falls, so the answers go no, no, yes, yes.

@viz Cutting two lists so that half is on the left
Green cells are left of the cut. Six of the eleven items must be there.
== draw
a, b = [3, 8, 10, 17], [1, 4, 5, 9, 12, 14, 20]
half = (len(a) + len(b) + 1) // 2
def pic(i, **kw):
    return (array(a, name="a", ok=range(i), **kw), array(b, name="b", ok=range(half - i)))
lo, hi = 0, len(a)
show(array(a, name="a"), array(b, name="b"), vars(half=half), note="Search over `i`, how many items the shorter list gives to the left side.")
while lo < hi:
    i = (lo + hi) // 2
    j = half - i
    yes = a[i] >= b[j - 1]
    show(*pic(i), vars(i=i, j=j), note=f"Take {i} from `a` and {j} from `b`. Is a[{i}] = {a[i]} at least b[{j - 1}] = {b[j - 1]}? **{'Yes' if yes else 'No'}**.", ask=("What does a no mean?", ["a gives too few items", "a gives too many items"]) if not yes else None)
    if yes:
        hi = i
    else:
        lo = i + 1
    show(*pic(lo), vars(lo=lo, hi=hi), note=(f"{i} items from `a` is enough, and fewer might be too. " if yes else f"{i} items from `a` is too few: {a[i]} belongs on the left. ") + f"The first yes is in {lo}..{hi}.")
i, j = lo, half - lo
left = a[:i] + b[:j]
show(*pic(i), vars(i=i, j=j, median=max(left)), note=f"First yes at i = {i}. Everything green is at most everything else, and with 11 items the median is the biggest green one, {max(left)}.")
@end

Why is the other side fine at the first yes? The step before, `i - 1`, said no: `a[i - 1]` was smaller than `b[j]`. So `a`'s last left item doesn't exceed `b`'s first right one.

@code py Median of two sorted lists
Return the median of both lists together as a number, in O(log(min(m, n))). At least one list is non-empty. With an even count it's the mean of the two middle values.
== starter
def median(a, b):
    return 0
== solution
def median(a, b):
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    while lo < hi:
        i = (lo + hi) // 2
        if a[i] >= b[half - i - 1]:
            hi = i
        else:
            lo = i + 1
    i, j = lo, half - lo
    left = max(([a[i - 1]] if i else []) + ([b[j - 1]] if j else []))
    if (m + n) % 2:
        return left
    right = min(([a[i]] if i < m else []) + ([b[j]] if j < n else []))
    return (left + right) / 2
== tests
check("odd count", median([3, 8, 10, 17], [1, 4, 5, 9, 12, 14, 20]), 9)
check("even count", median([1, 2], [3, 4]), 2.5)
check("one empty", median([], [5, 9]), 7.0)
check("no overlap", median([10, 11, 12], [1]), 10.5)
class Seen:
    reads = 0
    def __init__(self, start): self.start = start
    def __len__(self): return 100000
    def __getitem__(self, i):
        if i < 0: i += 100000
        if not 0 <= i < 100000: raise IndexError
        Seen.reads += 1
        return self.start + 2 * i
check("100,000 items each", median(Seen(0), Seen(1)), 99999.5)
check("with at most 100 looks", Seen.reads <= 100, True)
== wrong
def median(a, b):
    xs = sorted(list(a) + list(b))
    k = len(xs) // 2
    return xs[k] if len(xs) % 2 else (xs[k - 1] + xs[k]) / 2
== hint
Make `a` the shorter list. Then `half - i` is always a real number of items in `b`.
== hint
Search the first `i` in `0..len(a)` where `a[i] >= b[half - i - 1]`.
== hint
The left side's biggest item and the right side's smallest give the median. Either list may give nothing to a side.
== why
The search runs over the shorter list only, so it takes O(log min(m, n)) steps.
@end

@why Why write mid as lo + (hi - lo) // 2 in some languages
In Java or C++ whole numbers have a fixed size, so `lo + hi` can pass the largest one. In Java it turns negative, and in C++ the result is undefined. Joshua Bloch wrote in 2006 that Java's own library had this bug for about nine years. It only shows with around a billion items, so tests never met it. Python's whole numbers grow as needed, so `(lo + hi) // 2` is safe here.
@end

@ask
? Does the list have to be sorted?
What's needed is a question whose answer flips once, as in the builds and the rotated list. With no such structure, halving throws away items that could be the answer.
? Should I use bisect?
Yes, when the list is sorted and you want a boundary. Note that `insort` finds the place in O(log n) and still takes O(n), because it has to shift items to make room.
? Does rotation still work with repeated values?
Not always. In `[2, 2, 2, 1, 2]` the middle item equals the last one and says nothing about which piece it's in, so the worst case drops to O(n).
@end

@card What shape does binary search need? :: A yes/no question over positions that goes no no no yes yes yes. Find the first yes.
@card In first_true, why does the loop always end? :: mid is at least lo and strictly below hi, so both hi = mid and lo = mid + 1 shrink the stretch.
@card How do you count copies of x in a sorted list in O(log n)? :: Upper bound minus lower bound: the first item above x minus the first item at least x.
