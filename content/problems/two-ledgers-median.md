---
title: The middle of two ledgers
pattern: Binary search
level: 3
core: yes
lesson: dsa/binary-search
sig: middle_price(a:int[], b:int[])->float
cmp: float
time: O(log min(n, m))
space: O(1)
decoys: O(n + m), O(log (n + m)²), O((n + m) log (n + m))
limits: up to 20,000 prices in each list; prices from 0 to 1,000,000, each list in increasing order
---
A buyer has price lists from two suppliers, each already sorted from cheapest to dearest. She wants the median of all the prices together. With an odd number of prices, that's the middle one. With an even number, it's the average of the two middle ones, which may end in .5. A price that appears several times counts every time. One list may be empty. If both are empty, return 0. Don't merge the lists.
== cases
[2, 8, 9], [1, 5] => 5
[1, 3], [2, 4] => 2.5
[], [7] => 7
[], []
[4, 4, 4], [4, 4]
[1, 2, 3], [10, 20, 30]
[10, 20, 30], [1, 2, 3]
[5], [1, 2, 3, 4, 6, 7]
[1, 2], []
== notes
All five in order are 1, 2, 5, 8, 9. The middle one is 5.
In order: 1, 2, 3, 4. The average of 2 and 3 is 2.5.
One list is empty, so the other one alone decides.
== hint
The median splits all prices into a cheaper half and a dearer half. How many prices from each list are in the cheaper half?
== hint
If you choose that `i` prices come from the first list, the number from the second is fixed. A choice is right when nothing in the cheaper half is dearer than anything in the other.
== hint
Binary search `i` on the shorter list. Compare the last price on each side of the cut with the first price across it, and treat a missing price as minus or plus infinity.
== solution
from math import inf

def middle_price(a, b):
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    if m + n == 0:
        return 0.0
    half = (m + n + 1) // 2
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        a_left = a[i - 1] if i > 0 else -inf
        a_right = a[i] if i < m else inf
        b_left = b[j - 1] if j > 0 else -inf
        b_right = b[j] if j < n else inf
        if a_left > b_right:
            hi = i - 1
        elif b_left > a_right:
            lo = i + 1
        else:
            left = max(a_left, b_left)
            if (m + n) % 2 == 1:
                return float(left)
            return (left + min(a_right, b_right)) / 2
== brute
def middle_price(a, b):
    s = sorted(a + b); n = len(s)
    if not n: return 0.0
    return (s[(n - 1) // 2] + s[n // 2]) / 2
== gen
def gen(rng, n):
    top = rng.choice([3, 30]); return [sorted(rng.randint(0, top) for _ in range(rng.randint(0, n))), sorted(rng.randint(0, top) for _ in range(rng.randint(0, n)))]
== wrong
def middle_price(a, b):
    def med(x): return (x[(len(x) - 1) // 2] + x[len(x) // 2]) / 2 if x else None
    parts = [v for v in (med(a), med(b)) if v is not None]
    return sum(parts) / len(parts) if parts else 0
== wrong
def middle_price(a, b):
    s = sorted(a + b)
    return s[len(s) // 2] if s else 0
== approach
Join the lists, sort, and read the middle: O((n + m) log(n + m)). Merging them as far as the middle is better, O(n + m), but it still walks past every cheap price one at a time, although only the boundary matters.

The median is decided by a cut: a cheaper half with `half = (n + m + 1) // 2` prices, and the rest. Because each list is sorted, the cheaper half takes a front piece of each. If it takes `i` prices from `a`, it must take `half - i` from `b`. So one number, `i`, describes the whole cut.

A cut is right when every price on the left is at most every price on the right. Inside one list that's already true, so only two crossings need checking:

1. If `a[i-1] > b[j]`, too many come from `a`: search smaller `i`.
2. If `b[j-1] > a[i]`, too few come from `a`: search larger `i`.
3. Otherwise the cut is right.

Raising `i` only makes the first problem worse and the second better, which is why binary search works. The median is then the largest price on the left, or its average with the smallest on the right.

Searching the shorter list keeps `j` in range and costs O(log min(n, m)) time, O(1) space.
== pitfalls
The average of the two lists' medians isn't the median: on `[5], [1, 2, 3, 4, 6, 7]` it gives 4.25, but the answer is 4.
Search the shorter list. If `a` is longer, `j = half - i` can be negative or past the end of `b`.
A cut can take nothing or everything from a list, as in `[10, 20, 30], [1, 2, 3]`. Use minus and plus infinity there.
With an even count, average the two middle prices: `[1, 3], [2, 4]` is 2.5.
== follow
Find the k-th cheapest price instead of the median.
Use the same cut with `half = k`. Search `i` between `max(0, k - n)` and `min(k, m)`, so that both pieces exist. The answer is the largest price on the left, in O(log min(k, m, n)).
== follow
There are many sorted lists, not two.
Binary search on the price instead: for a candidate price, count with `bisect_right` in every list how many prices are at most that much. The answer is the lowest price whose count reaches k, at the cost of one search per list for each step.
== draw
from math import inf
a, b = [3, 9, 14, 20, 27], [1, 2, 5, 7, 8, 11]
if len(a) > len(b): a, b = b, a
m, n = len(a), len(b)
half = (m + n + 1) // 2
lo, hi = 0, m
show(9, array(a, name="a"), array(b, name="b"), vars(half=half), note=f"There are {m + n} prices, so the cheaper half holds {half}. Some come from the front of `a` and the rest from the front of `b`.")
asked = 0
while lo <= hi:
    i = (lo + hi) // 2
    j = half - i
    al = a[i - 1] if i > 0 else -inf
    ar = a[i] if i < m else inf
    bl = b[j - 1] if j > 0 else -inf
    br = b[j] if j < n else inf
    asked += 1
    show(13, array(a, name="a", ok=range(i), hi=[p for p in (i - 1, i) if 0 <= p < m]), array(b, name="b", ok=range(j), hi=[p for p in (j - 1, j) if 0 <= p < n]), vars(lo=lo, hi=hi, i=i, j=j), note=f"Take {i} from `a`, which forces {j} from `b`. The marked front pieces are the proposed cheaper half.", ask=(f"`a` gives {i} prices. How many must `b` give?", [str(j), str(j + 1)]) if asked == 1 else None)
    if al > br:
        hi = i - 1
        show(19, vars(a_left=al, b_right=br), note=f"{al} is on the cheaper side but is dearer than {br} on the other. Too many come from `a`, so `i` must be smaller.")
    elif bl > ar:
        lo = i + 1
        show(21, vars(b_left=bl, a_right=ar), note=f"{bl} from `b` is on the cheaper side but is dearer than {ar}, still waiting in `a`. Too few come from `a`, so `i` must be larger.", ask=("Which way must i move?", ["up", "down"]) if asked == 1 else None)
    else:
        show(23, array(a, name="a", ok=range(i)), array(b, name="b", ok=range(j)), vars(a_left=al, a_right=ar, b_left=bl, b_right=br), note="Neither side crosses: every price in the cheaper half is at most every price outside it. The cut is right.")
        left = max(al, bl)
        if (m + n) % 2 == 1:
            show(26, vars(median=left), note=f"The count is odd, so the median is the dearest price of the cheaper half, {left}.")
        else:
            show(27, vars(median=(left + min(ar, br)) / 2), note="The count is even, so average the two prices next to the cut.")
        break
