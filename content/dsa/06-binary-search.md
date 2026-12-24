---
title: Binary search
goal: Halve the possibilities every step, and get the edges right the first time.
min: 11
needs: dsa/big-o
---
@sim pointers {"mode":"binary"}
Find the number in as few looks as possible. You only see what you open.
== why
Each look halves what's left. A million items take 20 looks, and a billion take 30.
@end

Everyone understands the idea, and nearly everyone gets the edges wrong. So use **one** version, always the same, that finds the **first position where something becomes true**:

```py
def first_true(lo, hi, ok):     # the answer is somewhere in lo..hi
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid            # mid could be the answer: keep it
        else:
            lo = mid + 1        # mid is ruled out
    return lo
```

It works for anything shaped like **no no no yes yes yes**.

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
`hi` starts at `len(xs)`, not one less, because "nowhere" is a possible answer.
@end

Now the part that makes this pattern powerful: you can search over **answers**, without any list at all.

@code py Slowest speed that works
You have piles of papers and `hours` to read them. Each hour you pick one pile and read up to `speed` papers from it. Return the smallest speed that gets through everything in time (there are at least as many hours as piles).
== starter
def min_speed(piles, hours):
    def enough(speed):
        return False   # can you finish in time at this speed?
    return max(piles)
== solution
def min_speed(piles, hours):
    def enough(speed):
        return sum((p + speed - 1) // speed for p in piles) <= hours

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if enough(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
== tests
check("example", min_speed([3, 6, 7, 11], 8), 4)
check("one hour per pile", min_speed([30, 11, 23], 3), 30)
check("plenty of time", min_speed([5, 5], 100), 1)
check("large numbers", min_speed([10**9], 2), 500000000)
== hint
If speed 7 is enough, so is 8. So the answers go no, no, yes, yes, yes.
== hint
A pile of 7 at speed 3 takes 3 hours: divide and round **up**, which is `(p + speed - 1) // speed`.
== why
"The smallest X that works" or "the largest X that still works" nearly always means searching the answer.
@end

@quiz My binary search never ends. What's the usual cause?
+ `lo = mid` instead of `lo = mid + 1` | Right. With two items left, `mid` equals `lo`, so nothing changes.
- The list is too long | Even a billion items take only 30 steps.
- `mid` isn't a whole number | `//` takes care of that.

@end

@ask
? Does the list have to be sorted?
What it needs is a question whose answer flips only once, from no to yes. Sorted data gives you that, but so do other things, such as a rotated list or a range of speeds.
? What about `(lo + hi) // 2` overflowing?
Not in Python. In C++ or Java write `lo + (hi - lo) / 2`.
@end

@card What shape does binary search need? :: A yes/no question that flips once: no no no yes yes yes. Find the first yes.
@card "The smallest speed that still works." Which pattern? :: Binary search on the answer, with a function that checks one candidate.
