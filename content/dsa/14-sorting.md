---
title: Sorting by inserting and merging
goal: Write insertion and merge sort, and say what stability means.
min: 30
needs: dsa/recursion, dsa/arrays
---
@predict py Two lines of output. What are they?
queue = [30, 10, 20]
result = queue.sort()
print(result)
print(queue)
== options
[10, 20, 30]\n[30, 10, 20]
[10, 20, 30]\n[10, 20, 30]
None\n[10, 20, 30]
== output
None
[10, 20, 30]
== why
`list.sort()` rearranges the list you already have and returns `None`, so that nobody mistakes it for a new list. `sorted(queue)` is the other one: it leaves `queue` alone and returns a sorted copy.
@end

Python sorts for you, and in real code you should let it. Writing two sorts yourself teaches the moves behind a large family of problems.

## Insertion sort: grow a sorted part

Use the question from recursion: suppose the first few items were **already** in order. What's left to do with the next one? Slide it left until it meets something that isn't bigger.

@viz Sorting [5, 2, 4, 6, 1]
The green part is sorted among itself. It grows by one item per round.
== code
def insertion_sort(a):
    for i in range(1, len(a)):
        item = a[i]
        j = i - 1
        while j >= 0 and a[j] > item:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = item
    return a
== draw
a = [5, 2, 4, 6, 1]
show(2, array(a, ok=range(1)), note="One item on its own is already sorted.")
for i in range(1, len(a)):
    item = a[i]
    j = i - 1
    show(3, array(a, ok=range(i), hi=i), vars(item=item), note=f"Take {item} out into `item`. Its slot is now free to be overwritten.", ask=("How many of the sorted items will shift right?", ["all four", "three", "one"]) if i == 4 else None)
    moved = 0
    while j >= 0 and a[j] > item:
        a[j + 1] = a[j]
        j -= 1
        moved += 1
    a[j + 1] = item
    show(8, array(a, ok=range(i + 1), hi=j + 1), vars(item=item, shifted=moved), note=(f"{moved} bigger item{'s' if moved > 1 else ''} shifted one place right, and {item} went into the gap." if moved else f"The item to the left isn't bigger, so {item} stays where it is. Nothing to its left can be bigger either, because that part is sorted."))
@end

Why is the result right? Before each round, `a[:i]` holds the first `i` original items, in order. It's true at the start, for one item. Each round keeps it true with one item more, so after the last round it's true of the whole list. A statement that stays true every round is called an **invariant**, and it's how you prove a loop.

The cost is in the shifts. Call two items **out of order** when the bigger one stands first. Each shift fixes exactly one such pair. A reversed list has all n(n-1)/2 pairs out of order, so the sort is O(n²). A nearly sorted list has few, so the sort is close to O(n). It works inside the list, with O(1) extra space.

@code py Insertion sort
Sort the list in place and return it. No `sort` or `sorted`. Items that compare as equal must keep their original order.
== starter
def insertion_sort(a):
    return a
== solution
def insertion_sort(a):
    for i in range(1, len(a)):
        item = a[i]
        j = i - 1
        while j >= 0 and a[j] > item:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = item
    return a
== tests
check("numbers", insertion_sort([5, 2, 4, 6, 1]), [1, 2, 4, 5, 6])
check("already sorted", insertion_sort([1, 2, 3]), [1, 2, 3])
check("empty", insertion_sort([]), [])
from functools import total_ordering
@total_ordering
class Card:
    def __init__(self, rank, suit): self.rank, self.suit = rank, suit
    def __eq__(self, o): return self.rank == o.rank
    def __lt__(self, o): return self.rank < o.rank
check("equal ranks keep their order", [c.suit for c in insertion_sort([Card(7, "a"), Card(2, "b"), Card(7, "c"), Card(2, "d")])], ["b", "d", "a", "c"])
== wrong
def insertion_sort(a):
    for i in range(1, len(a)):
        item = a[i]
        j = i - 1
        while j >= 0 and a[j] >= item:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = item
    return a
== wrong
def insertion_sort(a):
    for i in range(1, len(a)):
        j = i - 1
        while j >= 0 and a[j] > a[i]:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = a[i]
    return a
== hint
Copy `a[i]` into a name before you shift anything, because the first shift writes over that slot.
== hint
Shift while `j >= 0` and `a[j]` is **strictly** bigger than the item.
== why
`>` stops at an equal item, so the newcomer lands after it and ties keep their order. A sort with that property is called **stable**.
@end

## Merge sort: move things far in one step

Insertion sort fixes one out-of-order pair per shift, and there can be millions. To do better, items must travel a long way in one move.

Start from a lucky case: the list is two halves that are each sorted already. The smallest item overall must be at the front of one half, since everything else in a half is behind its front. So compare two fronts, take the smaller, repeat. That's **merging**.

@viz Merging two sorted lists
Only the two front items are ever compared.
== code
def merge(left, right):
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if right[j] < left[i]:
            out.append(right[j])
            j += 1
        else:
            out.append(left[i])
            i += 1
    return out + left[i:] + right[j:]
== draw
left, right = [2, 5, 9, 12], [1, 5, 6]
out_, i, j = [], 0, 0
def pics(**kw):
    return (array(left, name="left", i=i if i < len(left) else None, ok=range(i)), array(right, name="right", j=j if j < len(right) else None, ok=range(j)), array(out_ or ["·"], name="out", index=False, **kw))
show(2, *pics(), note="Both lists are sorted. `out` starts empty.")
while i < len(left) and j < len(right):
    a, b = left[i], right[j]
    tie = a == b
    if b < a:
        out_.append(b); j += 1
    else:
        out_.append(a); i += 1
    show(5 if b < a else 8, *pics(hi=len(out_) - 1), note=(f"{b} is smaller than {a}, so it comes from the right." if b < a else f"A tie at {a}. The **left** one goes first, because it stood first in the original list." if tie else f"{a} is smaller than {b}, so it comes from the left."), ask=("Both fronts are 5. Which one is taken?", ["the left one", "the right one"]) if (i < len(left) and j < len(right) and left[i] == right[j]) else None)
out_ += left[i:] + right[j:]
i, j = len(left), len(right)
show(10, *pics(), note="One side ran out. What remains on the other is already sorted and no smaller than anything taken, so it's copied over.")
@end

Where do two sorted halves come from? Ask recursion: sort each half the same way. A list of one item is sorted, which is the base case.

@viz Merge sort on eight items
The frame shows the stretch being merged. Watch how long the stretches get.
== draw
a = [38, 27, 43, 3, 9, 82, 10, 5]
def sort(lo, hi):
    if hi - lo <= 1:
        return
    mid = (lo + hi) // 2
    sort(lo, mid)
    sort(mid, hi)
    left, right = a[lo:mid], a[mid:hi]
    before = left[:], right[:]
    i = j = 0
    for k in range(lo, hi):
        if j == len(right) or (i < len(left) and left[i] <= right[j]):
            a[k] = left[i]
            i += 1
        else:
            a[k] = right[j]
            j += 1
    show(array(a, window=(lo, hi - 1), ok=range(lo, hi)), note=f"Merge {before[0]} with {before[1]}. Positions {lo} to {hi - 1} are now sorted.", ask=("Which positions get merged next?", ["4 and 5", "0 to 7"]) if (lo, hi) == (0, 4) else None)
show(array(a), note="The list is split in half again and again down to single items. Then the merging starts, left side first.")
sort(0, len(a))
@end

Every level of the recursion merges all n items once: four pairs of 1, two pairs of 2, one pair of 4. Halving n down to 1 takes about log n levels, so the total is **O(n log n)** for every input. The price is O(n) extra space for the merged output.

@code py Merge
Merge two sorted lists into a new sorted list, keeping ties stable: equal items from `a` come first. No `sort` or `sorted`.
== starter
def merge(a, b):
    out, i, j = [], 0, 0
    return out
== solution
def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if b[j] < a[i]:
            out.append(b[j])
            j += 1
        else:
            out.append(a[i])
            i += 1
    return out + a[i:] + b[j:]
== tests
check("interleaved", merge([2, 5, 9], [1, 6]), [1, 2, 5, 6, 9])
check("one side empty", merge([], [4, 8]), [4, 8])
check("leftovers", merge([1, 2], [3, 4, 5]), [1, 2, 3, 4, 5])
class Card:
    def __init__(self, rank, suit): self.rank, self.suit = rank, suit
    def __lt__(self, o): return self.rank < o.rank
    def __gt__(self, o): return self.rank > o.rank
    def __le__(self, o): return self.rank <= o.rank
    def __ge__(self, o): return self.rank >= o.rank
check("ties take from a first", [c.suit for c in merge([Card(5, "a1"), Card(5, "a2")], [Card(5, "b1")])], ["a1", "a2", "b1"])
== wrong
def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] < b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]
== wrong
def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if b[j] < a[i]:
            out.append(b[j])
            j += 1
        else:
            out.append(a[i])
            i += 1
    return out
== hint
Ask "is the right front **strictly** smaller?" Everything else takes from the left.
== hint
The loop stops when one list is used up. Something is still left in the other.
@end

@code py Merge sort
Return a new sorted list in O(n log n). `merge` is written for you.
== starter
def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if b[j] < a[i]:
            out.append(b[j])
            j += 1
        else:
            out.append(a[i])
            i += 1
    return out + a[i:] + b[j:]

def merge_sort(a):
    return a
== solution
def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if b[j] < a[i]:
            out.append(b[j])
            j += 1
        else:
            out.append(a[i])
            i += 1
    return out + a[i:] + b[j:]

def merge_sort(a):
    if len(a) <= 1:
        return a[:]
    mid = len(a) // 2
    return merge(merge_sort(a[:mid]), merge_sort(a[mid:]))
== tests
check("eight items", merge_sort([38, 27, 43, 3, 9, 82, 10, 5]), [3, 5, 9, 10, 27, 38, 43, 82])
check("empty", merge_sort([]), [])
check("repeats", merge_sort([2, 1, 2, 1]), [1, 1, 2, 2])
class N:
    used = 0
    def __init__(self, v): self.v = v
    def __lt__(self, o):
        N.used += 1
        return self.v < o.v
    def __gt__(self, o): return o < self
check("2,000 reversed items", [x.v for x in merge_sort([N(v) for v in range(2000, 0, -1)])] == list(range(1, 2001)), True)
check("in at most 25,000 comparisons", N.used <= 25000, True)
== wrong
def merge_sort(a):
    out = []
    for x in a:
        i = len(out)
        while i > 0 and x < out[i - 1]:
            i -= 1
        out.insert(i, x)
    return out
== hint
Base case: a list of 0 or 1 items.
== hint
Split at `len(a) // 2`, sort both parts with `merge_sort` itself, then merge what comes back.
@end

## Ties and stability

Stability matters when items carry more than the value you sort by. Python's `sort` and `sorted` are guaranteed stable, and `key=` says what to compare. It's called once per item.

@predict py
orders = [("Noor", 2), ("Ben", 1), ("Ada", 2), ("Cy", 1)]
by_name = sorted(orders)
for name, size in sorted(by_name, key=lambda o: o[1]):
    print(size, name)
== options
1 Ben\n1 Cy\n2 Noor\n2 Ada
1 Ben\n1 Cy\n2 Ada\n2 Noor
2 Ada\n2 Noor\n1 Ben\n1 Cy
== output
1 Ben
1 Cy
2 Ada
2 Noor
== why
The first sort puts the names in order (tuples compare their first part first). The second compares sizes only, and among equal sizes it keeps the order it was given. So sort by the **less** important key first. `sorted(orders, key=lambda o: (o[1], o[0]))` gets the same in one go.
@end

## Counting pairs out of order

The number of out-of-order pairs measures how mixed up a list is. Checking every pair is O(n²). Merging can count them for free: when an item from the right goes out first, it was out of order with **every** item still waiting on the left.

@viz Counting while merging [3, 7, 8] and [2, 4, 9]
The count goes up only when the right side wins.
== draw
left, right = [3, 7, 8], [2, 4, 9]
out_, i, j, count = [], 0, 0, 0
def pics():
    return (array(left, name="left", i=i if i < len(left) else None, ok=range(i)), array(right, name="right", j=j if j < len(right) else None, ok=range(j)), array(out_ or ["·"], name="out", index=False), vars(count=count))
show(*pics(), note="Every left item stood before every right item in the list. A pair is out of order when the right one is smaller.")
while i < len(left) and j < len(right):
    if right[j] < left[i]:
        b, waiting = right[j], left[i:]
        out_.append(b); j += 1; count += len(waiting)
        show(*pics(), note=f"{b} beats {waiting[0]}. The left side is sorted, so {b} is smaller than all of {waiting}: {len(waiting)} pairs at once.")
    else:
        a = left[i]
        out_.append(a); i += 1
        show(*pics(), note=f"{a} goes first. It stood first already, so no pair is counted.", ask=("Next, 4 is taken from the right. How much is added?", ["2", "1", "3"]) if a == 3 else None)
out_ += left[i:] + right[j:]
i, j = len(left), len(right)
show(*pics(), note=f"Between the halves there are {count} out-of-order pairs. Pairs inside one half were counted when that half was sorted.")
@end

@code py How mixed up is it?
Return the number of pairs `i < j` with `a[i] > a[j]`, in O(n log n).
== starter
def inversions(a):
    return 0
== solution
def inversions(a):
    def sort(xs):
        if len(xs) <= 1:
            return xs, 0
        mid = len(xs) // 2
        left, x = sort(xs[:mid])
        right, y = sort(xs[mid:])
        out, i, j, count = [], 0, 0, x + y
        while i < len(left) and j < len(right):
            if right[j] < left[i]:
                out.append(right[j])
                j += 1
                count += len(left) - i
            else:
                out.append(left[i])
                i += 1
        return out + left[i:] + right[j:], count
    return sort(a)[1]
== tests
check("small", inversions([3, 7, 8, 2, 4, 9]), 5)
check("sorted", inversions([1, 2, 3]), 0)
check("reversed", inversions([4, 3, 2, 1]), 6)
check("equal items are not out of order", inversions([2, 2, 2]), 0)
class N:
    used = 0
    def __init__(self, v): self.v = v
    def __lt__(self, o):
        N.used += 1
        return self.v < o.v
    def __gt__(self, o): return o < self
check("3,000 reversed items", inversions([N(v) for v in range(3000, 0, -1)]), 3000 * 2999 // 2)
check("in at most 40,000 comparisons", N.used <= 40000, True)
== wrong
def inversions(a):
    return sum(1 for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] > a[j])
== wrong
def inversions(a):
    def sort(xs):
        if len(xs) <= 1:
            return xs, 0
        mid = len(xs) // 2
        left, x = sort(xs[:mid])
        right, y = sort(xs[mid:])
        out, i, j, count = [], 0, 0, x + y
        while i < len(left) and j < len(right):
            if right[j] < left[i]:
                out.append(right[j])
                j += 1
                count += 1
            else:
                out.append(left[i])
                i += 1
        return out + left[i:] + right[j:], count
    return sort(a)[1]
== hint
Your function has to hand back two things from each half: the sorted list and its count.
== hint
The total is the left count, plus the right count, plus what the merge finds.
== hint
When `right[j]` goes out, add `len(left) - i`.
== why
Each pair is split between the two halves at exactly one level of the recursion, so it's counted exactly once.
@end

## Can any sort do better?

Suppose a sort learns about its items only by asking "is this one bigger than that one?". Then its whole run is a path of yes and no answers, and all possible runs form a tree.

@viz Insertion sort's questions on three items a, b, c
Each leaf is one answer the sort can give.
== draw
from itertools import permutations
runs = []
for values in permutations([1, 2, 3]):
    items = [(n, v) for n, v in zip("abc", values)]
    path = []
    for i in range(1, 3):
        item, j = items[i], i - 1
        while j >= 0:
            bigger = items[j][1] > item[1]
            path.append((f"{items[j][0]} > {item[0]}?", "yes" if bigger else "no"))
            if not bigger:
                break
            items[j + 1] = items[j]
            j -= 1
        items[j + 1] = item
    runs.append((path, " ".join(n for n, _ in items)))
names, edges, at, leaf = {}, [], {}, [0]
def build(prefix, depth):
    here = [r for r in runs if r[0][:len(prefix)] == prefix]
    done = len(here) == 1 and len(here[0][0]) == len(prefix)
    name = (here[0][1] if done else here[0][0][len(prefix)][0]) + "\u200b" * len(names)
    names[tuple(prefix)] = name
    if done:
        at[name] = (leaf[0] * 0.78, depth)
        leaf[0] += 1
    else:
        kids = []
        for ans in ["no", "yes"]:
            step = (here[0][0][len(prefix)][0], ans)
            kid = build(prefix + [step], depth + 1)
            edges.append((name, kid, ans))
            kids.append(kid)
        at[name] = ((at[kids[0]][0] + at[kids[1]][0]) / 2, depth)
    return name
build([], 0)
def pic(hi=None, path=None):
    return graph(edges, nodes=list(names.values()), at=at, hi=hi, path=path, directed=True)
show(pic(), note="Six leaves, one for each of the 3! = 6 orders that three items can arrive in. The answer is the order to put them in.")
values = {"a": 7, "b": 2, "c": 5}
seen, used = [], []
for step in next(p for p, o in runs if o == "b c a"):
    a, b = step[0][:-1].split(" > ")
    here = names[tuple(seen)]
    show(pic(hi=here, path=used), vars(**values), note=f"Is {a} bigger than {b}? {values[a]} against {values[b]}: **{step[1]}**.")
    seen.append(step)
    used.append((here, names[tuple(seen)]))
show(pic(hi=names[tuple(seen)], path=used), vars(**values), note="A leaf: `b c a`, which is 2, 5, 7. This input needed 3 questions, the height of the tree.", ask=("A tree of yes/no questions is 2 questions deep. How many leaves can it have at most?", ["4", "6", "2"]))
show(pic(), note="With 2 questions there are at most 4 leaves, fewer than 6. So two input orders would get the same answer, and one of them would be sorted wrongly. No method can sort three items with 2 comparisons every time.")
@end

The same count works for any n. There are n! input orders, each needs its own leaf, and h questions give at most 2^h leaves. So some input needs h ≥ log₂(n!) comparisons. The larger half of n! is n/2 factors, each at least n/2, so log₂(n!) is at least (n/2) × log₂(n/2). That grows like n log n, and merge sort is already there.

@quiz "No program can sort faster than O(n log n)." What's wrong with that sentence?
+ It only holds for sorts that learn by comparing two items | Yes. A program that knows the values are ages from 0 to 120 can count each age instead. The next lesson does that.
- Insertion sort is O(n) on sorted input, so it breaks the limit | The limit is about the worst input a method can get. Insertion sort's worst is O(n²).
- Faster computers lower the limit | A faster machine does each comparison sooner. The number of comparisons stays the same.
@end

@why Why Python's sort looks for order first
Real data often has stretches that are in order already: a log with a few late lines, a list you sorted yesterday with new items at the end. Python's sort, **Timsort**, finds these stretches, extends short ones with insertion sort (which is fast on few items) and then merges them. Already sorted input takes n-1 comparisons. It's stable, and it can use extra memory for up to half the list, which is the cost of merging.
@end

@deep How it chooses what to merge
Merging a long stretch with a tiny one wastes time, so the order of merges matters. CPython keeps the found runs on a stack and uses a rule called **powersort** to decide which neighbours to merge next. It only ever merges neighbours, which is what keeps the sort stable. The file `Objects/listsort.txt` in Python's source explains it with measurements.
@end

@ask
? Should I ever write my own sort at work?
Almost never. Use `sorted` with a `key`. Write one when the merge step itself is the point, as in counting pairs, or when the data is too big for memory and you merge sorted files.
? How do I sort by one key descending and another ascending?
For numbers, negate one: `key=lambda s: (-s.score, s.name)`. Otherwise sort twice, less important key first.
? Is insertion sort useless then?
No. For a handful of items or nearly sorted data it's fast, and Python's own sort uses a version of it for short stretches.
@end

@card What's the invariant of insertion sort? :: Before round i, a[:i] holds the first i original items in sorted order.
@card What does it mean for a sort to be stable? :: Items with equal keys keep the order they had before.
@card Why can't a comparison sort beat n log n in the worst case? :: It must tell n! input orders apart, and h yes/no answers give at most 2^h different paths.
@card How does merge sort count out-of-order pairs? :: When a right item is taken first, add the number of left items still waiting.
