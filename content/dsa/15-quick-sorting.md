---
title: Partitioning, selection and counting sorts
goal: Sort or select by splitting around a pivot, and sort small integers without comparing.
min: 30
needs: dsa/sorting, dsa/two-pointers, dsa/prefix-sums
---
Merge sort splits first and does its work while putting the halves back. There's a second way round: do the work while splitting, so there's nothing to put back.

Pick one value and call it the **pivot**. Rearrange the list into three stretches: smaller than the pivot, equal to it, bigger than it. That rearranging is **partitioning**. Afterwards the equal stretch is exactly where it would be in the sorted list, and nothing ever has to cross it again.

## Partitioning in one pass

While the pass is running there's a fourth stretch, the items not looked at yet. Three positions mark the borders, and this is the invariant: before `lt` all smaller, from `lt` to `i` all equal, from `i` to `gt` unknown, from `gt` on all bigger.

@viz Partition around 5
Green is smaller, highlighted is equal, red is bigger. The plain cells are still unknown.
== code
def partition(a, p):
    lt, i, gt = 0, 0, len(a)
    while i < gt:
        if a[i] < p:
            a[lt], a[i] = a[i], a[lt]
            lt += 1
            i += 1
        elif a[i] > p:
            gt -= 1
            a[i], a[gt] = a[gt], a[i]
        else:
            i += 1
    return lt, gt
== draw
a, p = [5, 9, 1, 5, 3, 8, 5, 2], 5
lt, i, gt = 0, 0, len(a)
def pic():
    return array(a, ok=range(lt), hi=range(lt, i), bad=range(gt, len(a)), lt=lt, i=i, gt=gt)
show(2, pic(), vars(pivot=p), note="Nothing has been looked at, so all three finished stretches are empty.")
while i < gt:
    x = a[i]
    if x < p:
        a[lt], a[i] = a[i], a[lt]; lt += 1; i += 1
        show(7, pic(), note=f"{x} is smaller. It swaps with the first equal item, at `lt`, and both borders move. What came back to `i` was already looked at.")
    elif x > p:
        gt -= 1; a[i], a[gt] = a[gt], a[i]
        show(10, pic(), note=f"{x} is bigger, so it swaps to the back and `gt` moves left. `i` stays: the {a[i]} that just arrived hasn't been looked at.")
    else:
        i += 1
        show(12, pic(), note=f"{x} equals the pivot. It's already next to the other equals, so only `i` moves.", ask=("Next is 9, which swaps with an unseen item from the back. Should i move on afterwards?", ["no, the item that arrives hasn't been looked at", "yes, every swap moves i"]) if i == 1 else None)
show(13, pic(), vars(lt=lt, gt=gt), note=f"Nothing is unknown. Positions {lt} to {gt - 1} hold the pivot value, and that's their final place.")
@end

Every step moves `i` right or `gt` left, so the unknown stretch shrinks by one each time and the pass is O(n). When the loop stops the unknown stretch is empty, and the invariant says what the rest is.

@spot py This partition hangs on [5, 1, 5] with pivot 5. Which line is to blame?
== code
def split(a, p):
    i, j = 0, len(a) - 1
    while i <= j:  ~~ the two ends must be allowed to meet
        while a[i] < p:  ~~ stopping at an equal item is deliberate, it keeps the halves balanced
            i += 1
        while a[j] > p:  ~~ the mirror image of the loop above
            j -= 1
        if i <= j:
            a[i], a[j] = a[j], a[i]  #!!
    return i
== why
When `a[i]` and `a[j]` both equal the pivot, they're swapped, and neither inner loop can move past them. The next round swaps them back, for ever. After the swap both positions have been dealt with, so the line needs `i += 1` and `j -= 1` after it.
@end

@code py Three groups
Rearrange `a` in place into smaller than `p`, equal, bigger. Return `(lt, gt)`, where the equal items are `a[lt:gt]`. Use no second list.
== starter
def partition3(a, p):
    lt, i, gt = 0, 0, len(a)
    return lt, gt
== solution
def partition3(a, p):
    lt, i, gt = 0, 0, len(a)
    while i < gt:
        if a[i] < p:
            a[lt], a[i] = a[i], a[lt]
            lt += 1
            i += 1
        elif a[i] > p:
            gt -= 1
            a[i], a[gt] = a[gt], a[i]
        else:
            i += 1
    return lt, gt
== tests
def good(xs, p):
    a = xs[:]
    lt, gt = partition3(a, p)
    return sorted(a) == sorted(xs) and all(x < p for x in a[:lt]) and all(x == p for x in a[lt:gt]) and all(x > p for x in a[gt:])
check("mixed", good([5, 9, 1, 5, 3, 8, 5, 2], 5), True)
check("all equal", good([4, 4, 4], 4), True)
check("pivot not in the list", good([9, 1, 7, 2], 5), True)
check("big ones first", good([9, 8, 7, 1, 2], 7), True)
check("empty", good([], 3), True)
== wrong
def partition3(a, p):
    lt, gt = 0, len(a)
    for i in range(len(a)):
        if i >= gt:
            break
        if a[i] < p:
            a[lt], a[i] = a[i], a[lt]
            lt += 1
        elif a[i] > p:
            gt -= 1
            a[i], a[gt] = a[gt], a[i]
    return lt, gt
== hint
When `a[i]` is bigger, move `gt` left first, then swap.
== hint
After a swap with the back, look at position `i` again. That rules out a `for` loop over `i`.
@end

## Quicksort

Partition, then sort the smaller stretch and the bigger stretch the same way. Watch each round settle at least one value for good.

@viz Quicksort on eight items
The window is the stretch being partitioned. Green cells are finished.
== draw
import random
rng = random.Random(3)
a = [33, 10, 55, 71, 29, 3, 18, 64]
done = set()
def sort(lo, hi):
    if hi - lo <= 1:
        if hi - lo == 1:
            done.add(lo)
        return
    p = a[rng.randrange(lo, hi)]
    lt, i, gt = lo, lo, hi
    while i < gt:
        if a[i] < p:
            a[lt], a[i] = a[i], a[lt]; lt += 1; i += 1
        elif a[i] > p:
            gt -= 1; a[i], a[gt] = a[gt], a[i]
        else:
            i += 1
    done.update(range(lt, gt))
    show(array(a, window=(lo, hi - 1), ok=done, hi=lt), note=f"Pivot {p}: smaller values are now left of it, bigger ones right. It sits at position {lt} for good.", ask=("Will any later partition move the pivot 71?", ["no, both later calls stay on one side of it", "yes, when the left side is sorted"]) if p == 71 else None)
    sort(lo, lt)
    sort(gt, hi)
show(array(a), note="Pick a random pivot, partition, then repeat on each side.")
sort(0, len(a))
show(array(a, ok=range(len(a))), note="Every stretch is down to one item or none. There was nothing to merge.")
@end

If the pivot lands near the middle, the sizes halve and there are about log n levels of n work: O(n log n). If it's always the smallest value, one side is empty and the other has n-1, so the levels are n, n-1, n-2 and so on: **O(n²)**. Taking the first item as pivot does exactly that on a list that's already sorted, which is a very common input.

So pick the pivot **at random**. No input is bad in advance then, because the bad choices depend on luck and not on the data. The average is about 2n ln n comparisons. Quicksort sorts inside the list, but it isn't stable: long swaps carry items past their equals.

## Quickselect: only one side matters

To find the 3rd smallest value you could sort and read position 2. That settles every position, and you asked about one. After a partition you know which stretch holds position 2, so drop the others.

@viz The 3rd smallest of eight
Position 2 is the target. Dimmed cells can't hold it.
== draw
import random
rng = random.Random(1)
a, t = [41, 7, 93, 25, 60, 12, 88, 34], 2
lo, hi = 0, len(a)
out_ = lambda: [i for i in range(len(a)) if i < lo or i >= hi]
asked = 0
show(array(a), vars(target=t), note="The 3rd smallest value will sit at position 2 once the list is sorted.")
while True:
    p = a[rng.randrange(lo, hi)]
    lt, i, gt = lo, lo, hi
    while i < gt:
        if a[i] < p:
            a[lt], a[i] = a[i], a[lt]; lt += 1; i += 1
        elif a[i] > p:
            gt -= 1; a[i], a[gt] = a[gt], a[i]
        else:
            i += 1
    show(array(a, hi=range(lt, gt), dim=out_(), window=(lo, hi - 1)), vars(target=t, lt=lt, gt=gt), note=f"Partition around {p}. It lands at position {lt}.", ask=None if lt <= t < gt or asked >= 2 else (f"The target is position {t}. Which side is kept?", ["left of the pivot", "right of the pivot"] if t < lt else ["right of the pivot", "left of the pivot"]))
    if t < lt:
        hi = lt
    elif t >= gt:
        lo = gt
    else:
        break
    asked += 1
    show(array(a, dim=out_()), vars(target=t, lo=lo, hi=hi), note="Position 2 is in this stretch. The rest is thrown away without ever being sorted.")
show(array(a, ok=t), vars(answer=a[t]), note=f"The pivot landed on position 2, so the answer is {a[t]}. The list as a whole is still not sorted.")
@end

Why is this O(n) on average? Half of all pivots land in the middle half of the stretch, and each of those leaves at most 3/4 of it. So on average it takes about two partitions to shrink to 3/4. The total is at most about 2 × n × (1 + 3/4 + 9/16 + …) = 8n.

@code py The k-th smallest
Return the k-th smallest value (k = 1 is the minimum) without sorting the whole list. The tests count comparisons on a list that's already in order.
== starter
def kth_smallest(items, k):
    return items[k - 1]
== solution
import random

def kth_smallest(items, k):
    a = items[:]
    lo, hi, t = 0, len(a), k - 1
    while True:
        p = a[random.randrange(lo, hi)]
        lt, i, gt = lo, lo, hi
        while i < gt:
            if a[i] < p:
                a[lt], a[i] = a[i], a[lt]
                lt += 1
                i += 1
            elif a[i] > p:
                gt -= 1
                a[i], a[gt] = a[gt], a[i]
            else:
                i += 1
        if t < lt:
            hi = lt
        elif t >= gt:
            lo = gt
        else:
            return p
== tests
check("third smallest", kth_smallest([41, 7, 93, 25, 60, 12, 88, 34], 3), 25)
check("the largest", kth_smallest([2, 9, 4], 3), 9)
check("repeats", kth_smallest([5, 1, 5, 1, 5], 3), 5)
class N:
    used = 0
    def __init__(self, v): self.v = v
    def __lt__(self, o):
        N.used += 1
        return self.v < o.v
    def __gt__(self, o): return o < self
check("middle of 3,000 ordered values", kth_smallest([N(v) for v in range(3000)], 1500).v, 1499)
check("in at most 100,000 comparisons", N.used <= 100000, True)
== wrong
def kth_smallest(items, k):
    a, t = items[:], k - 1
    while True:
        p = a[0]
        small = [x for x in a if x < p]
        big = [x for x in a if x > p]
        same = len(a) - len(small) - len(big)
        if t < len(small):
            a = small
        elif t < len(small) + same:
            return p
        else:
            t -= len(small) + same
            a = big
== hint
You need a loop that keeps a stretch `lo` to `hi` around position `k - 1`.
== hint
A fixed first pivot is the slow case on ordered data. `random.randrange(lo, hi)` picks a position.
@end

## Sorting without comparing

If the values are small whole numbers, you can use a value as a **position**. Count how often each occurs. Running totals of the counts then say where each group ends in the output.

@viz Counting sort on ages 18 to 21
`end[v]` is one past the last free slot for age v.
== draw
ages = [20, 18, 21, 18, 20, 18]
names = ["20a", "18a", "21a", "18b", "20b", "18c"]
count = [0] * 4
for x in ages:
    count[x - 18] += 1
show(array(names, name="input"), table({18 + v: c for v, c in enumerate(count)}, name="count"), note="The letters only show which of two equal ages came first. One pass counts each age.")
end, total = [], 0
for c in count:
    total += c
    end.append(total)
result = ["·"] * len(ages)
show(array(names, name="input"), table({18 + v: e for v, e in enumerate(end)}, name="end"), array(result, name="result"), note="Running totals: ages up to 18 fill the first 3 slots, up to 20 the first 5.")
for k in range(len(ages) - 1, -1, -1):
    v = ages[k] - 18
    end[v] -= 1
    result[end[v]] = names[k]
    show(array(names, name="input", hi=k), table({18 + v: e for v, e in enumerate(end)}, name="end", hi=ages[k]), array(result, name="result", hi=end[v]), note=f"Reading from the back: {names[k]} takes the last free slot of its age, {end[v]}.", ask=("Which slot will 18b get?", ["1", "0", "2"]) if names[k] == "20b" else None)
@end

It takes O(n + k) time, where k is the size of the value range. Going from the back, and filling each group from its end, puts equal values in their original order, so it's **stable**. It can beat n log n because it never compares two items.

@code py Exam results
`results` is a list of `(name, score)` with whole scores from 0 to 100. Return them ordered by score, lowest first, equal scores in their original order. Use counting, not `sort` or `sorted`.
== starter
def by_score(results):
    return results
== solution
def by_score(results):
    count = [0] * 101
    for _, score in results:
        count[score] += 1
    start, total = [0] * 101, 0
    for s in range(101):
        start[s] = total
        total += count[s]
    out = [None] * len(results)
    for item in results:
        out[start[item[1]]] = item
        start[item[1]] += 1
    return out
== tests
r = [("Ira", 70), ("Jun", 55), ("Kofi", 100), ("Lea", 55), ("Mo", 0)]
check("ordered and stable", by_score(r), [("Mo", 0), ("Jun", 55), ("Lea", 55), ("Ira", 70), ("Kofi", 100)])
check("empty", by_score([]), [])
check("one score", by_score([("a", 3), ("b", 3), ("c", 3)]), [("a", 3), ("b", 3), ("c", 3)])
== wrong
def by_score(results):
    end, total = [0] * 101, 0
    for _, score in results:
        end[score] += 1
    for s in range(101):
        total += end[s]
        end[s] = total
    out = [None] * len(results)
    for item in results:
        end[item[1]] -= 1
        out[end[item[1]]] = item
    return out
== hint
First count each score. Then work out where each score's group **starts**.
== hint
Reading the input from the front, fill a group from its start and move that start on by one.
== why
From the front you fill from the start of a group; from the back you fill from its end. Mixing the two reverses the ties.
@end

For bigger numbers, **radix sort** runs a stable counting sort once per digit, starting with the last digit.

@viz Radix sort, one digit at a time
Items are listed under the current digit, then read back in order.
== draw
a = [170, 45, 75, 90, 802, 24, 2, 66]
show(array(a), note="Three digits at most, so three rounds.")
for place, word in [(1, "last"), (10, "middle"), (100, "first")]:
    groups = {}
    for x in a:
        groups.setdefault(x // place % 10, []).append(x)
    pic = table({d: groups[d] for d in sorted(groups)}, name=f"{word} digit")
    show(pic, array(a), note=f"Put each number in the group of its {word} digit, going from left to right.")
    a = [x for d in range(10) for x in groups.get(d, [])]
    show(pic, array(a), note="Read the groups from 0 to 9. Within a group the earlier order is kept." + (" Now the list is sorted." if place == 100 else ""), ask=("802 now stands before 2, and both have middle digit 0. Which will be first after the next round?", ["802, as before", "2, being smaller"]) if place == 1 else None)
@end

It works because of stability: when two numbers have the same digit this round, they stay in the order that the lower digits gave them.

The same idea of using a number as a position finds the most frequent items without sorting. A count is at most n, so make a list of boxes numbered 0 to n.

@viz The two most common orders
The box number is how often a drink was ordered.
== draw
from collections import Counter
drinks = ["tea", "latte", "mocha", "latte", "tea", "latte"]
count = Counter()
for k, d in enumerate(drinks):
    count[d] += 1
    show(array(drinks, name="orders", hi=k), table(count, name="count", hi=d), note=f"Count the drinks first: {d} is now at {count[d]}.")
boxes = [[] for _ in range(len(drinks) + 1)]
for d, c in count.items():
    boxes[c].append(d)
pic = lambda hi=None: grid([[", ".join(b) or "·"] for b in boxes], row_names=range(len(boxes)), col_names=["drinks"], hi=hi)
show(table(count, name="count"), pic(), note="Put each drink in the box with its count. No two drinks were compared.", ask=("No count can be higher than what?", ["6, the number of orders", "3, the number of drinks"]))
top = []
for c in range(len(drinks), 0, -1):
    for d in boxes[c]:
        if len(top) < 2:
            top.append(d)
            show(pic((c, 0)), stack(top, "top"), note=f"Walking from the highest box down, the next drink is {d}, ordered {c} time{'s' if c > 1 else ''}.")
@end

@code py Top k without sorting
Return the `k` most frequent words, most frequent first. Words with equal counts come in the order they first appeared. Aim for O(n).
== starter
def top_words(words, k):
    return words[:k]
== solution
def top_words(words, k):
    count = {}
    for w in words:
        count[w] = count.get(w, 0) + 1
    boxes = [[] for _ in range(len(words) + 1)]
    for w, c in count.items():
        boxes[c].append(w)
    out = []
    for c in range(len(words), 0, -1):
        out.extend(boxes[c])
    return out[:k]
== tests
w = ["tea", "latte", "mocha", "latte", "tea", "latte"]
check("top two", top_words(w, 2), ["latte", "tea"])
check("ties by first appearance", top_words(["b", "a", "a", "b", "c"], 3), ["b", "a", "c"])
check("one word", top_words(["x", "x"], 1), ["x"])
== wrong
def top_words(words, k):
    count = {}
    for w in words:
        count[w] = count.get(w, 0) + 1
    return sorted(count, key=lambda w: (-count[w], w))[:k]
== hint
A dictionary remembers the order in which keys were first added.
== hint
Box `c` holds the words seen `c` times. Read the boxes from `len(words)` down to 1.
@end

@quiz Which of these are true?
- After quickselect has found the 3rd smallest, the list is sorted up to there | The two smallest are before it, but in any order, and nothing after it is ordered.
+ To keep equal items in their original order, merge sort is a safer choice than quicksort | Yes. Merging can prefer the left item on ties. Partitioning swaps items across long distances.
- Counting sort is a good way to sort ten 12-digit account numbers | It would need a list with a trillion counters for ten items. The range k is part of the cost.
+ Counting sort fits a million values that are all between 0 and 50 | Yes. That's a million steps plus 51 counters.
@end

@why Why anyone uses quicksort if it has a bad case
Its inner loop walks along neighbouring memory and moves nothing to a second list, so in compiled languages it's usually very fast. With random pivots the bad case needs a long run of bad luck. When a guarantee matters more than speed or memory, use merge sort.
@end

@deep Where 2n ln n comes from
Name the values by their sorted rank. Ranks i and j are compared only if one of them is the first pivot picked among ranks i to j. If a value between them is picked first, they're sent to different sides and never meet. So the chance is 2 / (j - i + 1). Adding that over all pairs gives about 2n ln n, where ln is the natural logarithm.
@end

@ask
? Does Python have quickselect built in?
No. `statistics.median` sorts. For the k smallest with small k, `heapq.nsmallest(k, a)` is handy, and the heaps lesson shows why it's cheap.
? Can counting sort handle negative numbers?
Yes. Subtract the smallest value from each one before using it as a position, as the age picture did with 18.
? Which should I name in an interview for "k-th largest"?
Say sorting is O(n log n), a heap is O(n log k), and quickselect is O(n) on average with an O(n²) worst case. Then pick the one the limits call for.
@end

@card What is known after partitioning around a pivot? :: Smaller values are before it, bigger after, so the pivot's group is in its final place.
@card Why does quickselect average O(n) while quicksort is O(n log n)? :: It carries on into only one side, so the sizes add up like n + 3n/4 + ..., a fixed multiple of n.
@card When is counting sort a good idea? :: Whole numbers from a small range k. It costs O(n + k) and is stable when done in the right direction.
