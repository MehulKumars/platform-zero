---
title: "Checkpoint: split and conquer"
goal: Choose between sorting, searching, trees, heaps and search by the operations a task needs.
min: 45
checkpoint: yes
---
Several structures from this unit can solve the same task, and they differ in what each operation costs. So before picking one, write down two things: **which operations** the task performs, and **how often** each one happens.

@rule From what you need to what to use
| You need | Use | Cost |
|---|---|---|
| everything in order, once | sort | O(n log n) |
| the boundary where a yes or no answer flips | binary search | O(log n) checks |
| the smallest (or largest) of a changing collection, again and again | heap | O(log n) per change |
| exact lookup | dict or set | O(1) on average |
| the next larger or smaller value, while the collection changes | balanced search tree, or a sorted list with `bisect` | O(log n) per question; the list pays O(n) per insert |
| questions about beginnings of words | trie | O(length) |
| every arrangement or selection | backtracking | exponential, small inputs only |
| an answer for something nested | recursion on the parts | one visit per part, if nothing is repeated |
@end

## One task, three ways

Scores arrive one at a time, n of them in all. After each one, a screen shows the top three so far.

@walk text Three ways to keep the top three
== step
| row scores: 40 | 75 | 20 | 90
| way 1 = sort everything again
Keep a list, sort it after each arrival, show the first three. Each sort has to look at every score so far, so the total grows at least as fast as n². The order of the other scores is never shown.
== step
| way 2 = keep a sorted list
`insort` finds the place in O(log n), then shifts items to make room, O(n). That's O(n²) in the worst case, though the shifting is fast in practice. It still keeps far more than three scores.
== step
| ask: For way 3, which item must be quick to find? :: the smallest of the three kept | the largest of the three kept | the newest score
| way 3 = min-heap of size 3
A new score matters only if it beats the weakest of the three. A heap of size 3 keeps that one on top, so each arrival costs O(1) work for a fixed size, O(n) in total, with three items of memory.
== step
| if scores can be withdrawn = way 3 breaks
If a top score can be cancelled, the fourth best has to come back, and way 3 threw it away. Now you must keep everything: way 2, or heaps with lazy deletion.
@end

@viz The heap of three at work
The row of cells is the input. The heap holds only the best three.
== draw
import heapq
scores = [40, 75, 20, 90, 60, 30, 80]
h = []
for i, x in enumerate(scores):
    if len(h) < 3:
        heapq.heappush(h, x)
        text = f"There's room, so {x} goes in."
    elif x > h[0]:
        old = heapq.heapreplace(h, x)
        text = f"{x} beats the weakest kept score, {old}, and replaces it."
    else:
        text = f"{x} doesn't beat {h[0]}, the weakest kept score, so it's dropped for good."
    show(array(scores, hi=i, dim=range(i)), heap(h, name="heap of the best three"), note=text, ask=("The heap holds 40, 75 and 90, and 60 arrives. Which score leaves?", ["40", "60 is dropped", "75"]) if i == 3 else None)
@end

@sort Pick the tool each task needs
== buckets
Sort, then search or scan
Heap
Set or dict
Trie
== items
2 A hospital always treats the most urgent waiting patient, and new ones keep arriving. | The collection changes and only the top is wanted.
3 Given a million used voucher codes, decide whether each new one was used before. | Exact lookup, no order needed.
1 Given all of yesterday's call times, find the two that were closest together. | Closest values end up side by side after one sort.
4 A phone keypad narrows the contact list with every letter typed. | Every question is about a beginning.
1 Prices are fixed for the day. Answer 10,000 questions of the form "how many cost between A and B?" | Sort once, then two binary searches per question.
2 Repeatedly join the two shortest ropes until one is left. | The two smallest, from a collection that gets the joined rope back.
3 Find the first word in an essay that has appeared before. | A seen-set, filled as you read.
== why
Ask what's repeated. A repeated smallest of a changing set is a heap. Repeated questions about data that no longer changes are worth one sort.
@end

@quiz A list of n prices never changes. You'll ask q times whether some price is in it, and q is about as large as n. Which plan has the lowest total cost?
- Search the list with `in` each time | That's O(n) per question, O(nq) in total.
- Sort inside the loop, then binary search | Sorting per question costs O(n log n) every time, even worse than scanning. The sort belongs before the loop.
- Sort once, then binary search each time | A good plan at O((n + q) log n), especially if you also need neighbours. For exact questions something beats it.
+ Build a set once, then look up each time | O(n + q) on average. Exact lookup needs no order, so don't pay for one.
@end

@quiz A tree of 100,000 nodes may be one long chain. Your recursive height function raises `RecursionError` on it. What's the fix?
+ Keep your own stack in a list and use a loop | Right. A list can grow to any size, so depth stops mattering.
- Use a binary search tree instead | A search tree can be a chain too: insert sorted values into a plain one.
- Return the result of the recursive call directly, so Python can reuse the frame | Python doesn't reuse frames for tail calls, and height needs both answers before it can return anyway.
- Sort the nodes first | A chain stays a chain. Sorting values doesn't change the links.
@end

@predict py What is printed?
import heapq

h = []
for x in [8, 3, 6, 1, 9]:
    heapq.heappush(h, -x)
    if len(h) > 2:
        heapq.heappop(h)

print(-h[0], sorted(-v for v in h))
== options
8 [8, 9]
3 [1, 3]
1 [1, 3]
== output
3 [1, 3]
== why
The values are negated, so the smallest item in the heap is the **largest** number, and that's what gets popped. What stays are the two smallest numbers, with the larger of them on top. This is the mirror image of keeping the k largest.
@end

@code py Charging bays
`cars[i]` is `(arrive, leave)`. Bays are numbered from 1, and each arriving car takes the **lowest-numbered free** bay, or a new one if none is free. A bay freed at time `t` can be taken by a car arriving at `t`. Cars that arrive together choose in list order. Return each car's bay, in the order the cars are listed.
== starter
import heapq

def bays(cars):
    return []
== solution
import heapq

def bays(cars):
    order = sorted(range(len(cars)), key=lambda i: (cars[i][0], i))
    busy, free, opened = [], [], 0
    result = [0] * len(cars)
    for i in order:
        arrive, leave = cars[i]
        while busy and busy[0][0] <= arrive:
            _, bay = heapq.heappop(busy)
            heapq.heappush(free, bay)
        if free:
            bay = heapq.heappop(free)
        else:
            opened += 1
            bay = opened
        result[i] = bay
        heapq.heappush(busy, (leave, bay))
    return result
== tests
check("no overlap", bays([(1, 2), (3, 4)]), [1, 1])
check("overlap needs a second bay", bays([(1, 5), (2, 3), (4, 6)]), [1, 2, 2])
check("freed at the moment of arrival", bays([(9, 10), (10, 11)]), [1, 1])
check("lowest number, not first freed", bays([(1, 8), (2, 5), (3, 20), (9, 12)]), [1, 2, 3, 1])
check("first freed is the higher number", bays([(1, 6), (2, 4), (7, 9)]), [1, 2, 1])
check("listed out of order", bays([(5, 9), (1, 7)]), [2, 1])
check("no cars", bays([]), [])
== wrong
import heapq
def bays(cars):
    busy, opened = [], 0
    result = [0] * len(cars)
    for i in sorted(range(len(cars)), key=lambda i: (cars[i][0], i)):
        arrive, leave = cars[i]
        if busy and busy[0][0] <= arrive:
            _, bay = heapq.heappop(busy)
        else:
            opened += 1
            bay = opened
        result[i] = bay
        heapq.heappush(busy, (leave, bay))
    return result
== hint
Handle cars in arrival order. Two questions come up at each arrival: which bays have become free, and which free bay has the lowest number?
== hint
Each question is a "smallest of a changing set", so use two heaps: busy bays by leaving time, free bays by number.
== hint
Before assigning, move **every** busy bay with leaving time at most `arrive` into the free heap.
== why
One heap answers "who leaves first" and the other "which number is smallest". With only the heap of busy bays, you'd reuse the bay that was freed earliest, which isn't always the lowest. It's O(n log n).
@end

@code py Readings in a range
A search tree is keyed by day number, and each node also has `mm`, that day's rainfall. Return the total rainfall from day `first` to day `last`, both included. Don't walk into subtrees that can't contain a wanted day: the last test counts.
== starter
def total_rain(node, first, last):
    return 0
== solution
def total_rain(node, first, last):
    if node is None:
        return 0
    if node.val < first:
        return total_rain(node.right, first, last)
    if node.val > last:
        return total_rain(node.left, first, last)
    return node.mm + total_rain(node.left, first, last) + total_rain(node.right, first, last)
== tests
class Day(TreeNode):
    seen = 0
    def __init__(self, val, mm, left=None, right=None):
        super().__init__(val, left, right)
        self._mm = mm
    @property
    def mm(self):
        return self._mm
    @property
    def val(self):
        Day.seen += 1
        return self._val
    @val.setter
    def val(self, v): self._val = v
def build(lo, hi):
    if lo > hi:
        return None
    mid = (lo + hi) // 2
    return Day(mid, mid % 10, build(lo, mid - 1), build(mid + 1, hi))
root = build(1, 1023)
check("one day", total_rain(root, 7, 7), 7)
check("a stretch", total_rain(root, 98, 103), 8 + 9 + 0 + 1 + 2 + 3)
check("everything", total_rain(root, 0, 5000), sum(d % 10 for d in range(1, 1024)))
check("outside", total_rain(root, 2000, 3000), 0)
Day.seen = 0
total_rain(root, 500, 505)
check("skips what can't matter", Day.seen < 150, True)
== wrong
def total_rain(node, first, last):
    if node is None:
        return 0
    here = node.mm if first <= node.val <= last else 0
    return here + total_rain(node.left, first, last) + total_rain(node.right, first, last)
== wrong
def total_rain(node, first, last):
    if node is None:
        return 0
    if node.val < first or node.val > last:
        return 0
    return node.mm + total_rain(node.left, first, last) + total_rain(node.right, first, last)
== hint
If a node's day is before `first`, what do you know about everything in its left subtree?
== hint
A node outside the range isn't counted, but **one** of its sides may still hold wanted days.
== why
The search follows the two edges of the range down the tree and visits what lies between them. That's O(h + k) for k days found. Returning 0 at the first node outside the range loses the whole side that was still useful.
@end

@open A game has 50,000 players. Scores change many times a second. Players ask for the top ten, and for "what's my rank?". Which structures would you use, and why? Think about what a heap can't do here.
== model
A dict from player to score handles the exact lookup. Both questions need order under constant change. A heap can give the top ten only with extra work for old scores (lazy deletion), and it can't give a rank without looking at every entry, because it doesn't know how many items are above a given one.

A balanced search tree keyed by (score, player), with the size of each subtree stored in the nodes, does both: the ten largest by walking from the right end, and a rank by adding up subtree sizes along one path, each update in O(log n). Python has no such tree built in. A sorted list with `bisect` finds a rank in O(log n) and updates in O(n). At 50,000 entries that may be fast enough, and I'd measure it before writing a tree.
== rubric
- Says which operations happen: update, top ten, rank of one player.
- Points out that a heap can't answer rank.
- Proposes an ordered structure and gives the cost of an update and of a rank.
- Mentions a dict to find a player's current score.
- Is honest about what Python provides, or says when the simpler list is enough.
@end

@code py How many smaller to the right
For each item, count the items **after** it that are strictly smaller. `count_smaller([5, 2, 6, 1])` is `[2, 1, 1, 0]`. The list can have 100,000 items, so comparing every pair is too slow: the last test counts comparisons. Merge sort is the way in.
== starter
def count_smaller(xs):
    return [0] * len(xs)
== solution
def count_smaller(xs):
    counts = [0] * len(xs)

    def sort(ids):
        if len(ids) <= 1:
            return ids
        mid = len(ids) // 2
        left, right = sort(ids[:mid]), sort(ids[mid:])
        out, j = [], 0
        for i in left:
            while j < len(right) and xs[right[j]] < xs[i]:
                out.append(right[j])
                j += 1
            counts[i] += j
            out.append(i)
        return out + right[j:]

    sort(list(range(len(xs))))
    return counts
== tests
check("example", count_smaller([5, 2, 6, 1]), [2, 1, 1, 0])
check("equal items don't count", count_smaller([3, 3, 3]), [0, 0, 0])
check("falling", count_smaller([4, 3, 2, 1]), [3, 2, 1, 0])
check("ties across halves", count_smaller([2, 1, 2, 1]), [2, 0, 1, 0])
check("empty", count_smaller([]), [])
class Num:
    used = 0
    def __init__(self, v): self.v = v
    def __lt__(self, o): Num.used += 1; return self.v < o.v
    def __gt__(self, o): Num.used += 1; return self.v > o.v
    def __le__(self, o): Num.used += 1; return self.v <= o.v
    def __ge__(self, o): Num.used += 1; return self.v >= o.v
values = [(i * 7919) % 2003 for i in range(2000)]
got = count_smaller([Num(v) for v in values])
check("right on 2,000 items", got[:3], [sum(w < v for w in values[i + 1:]) for i, v in enumerate(values[:3])])
check("with fewer than 40,000 comparisons", Num.used < 40000, True)
== wrong
def count_smaller(xs):
    return [sum(1 for y in xs[i + 1:] if y < x) for i, x in enumerate(xs)]
== wrong
def count_smaller(xs):
    counts = [0] * len(xs)
    def sort(ids):
        if len(ids) <= 1:
            return ids
        mid = len(ids) // 2
        left, right = sort(ids[:mid]), sort(ids[mid:])
        out, j = [], 0
        for i in left:
            while j < len(right) and xs[right[j]] <= xs[i]:
                out.append(right[j])
                j += 1
            counts[i] += j
            out.append(i)
        return out + right[j:]
    sort(list(range(len(xs))))
    return counts
== hint
When you merge two sorted halves, everything in the right half stood **after** everything in the left half. What does it mean when a right item is placed before a left one?
== hint
Sort positions instead of values, so you know whose count to raise: compare `xs[right[j]]` with `xs[i]`.
== hint
When you place a left item, the number of right items already placed is how many it jumps over. Add that to its count.
== why
Every pair (earlier item, later item) is split between the two halves at exactly one level of the recursion, so it's counted there and nowhere else. At that merge the right items placed before a left item are exactly the strictly smaller ones, because ties take the left first. The total is O(n log n).
@end

@viz One merge, counted
Both halves are already sorted. Watch what each left item is charged when it's placed.
== draw
left, right = [5, 8, 9], [2, 6, 7]
merged, counts, j = [], [], 0
def pics(i):
    return (array(left, name="left half", hi=i, ok=range(i)), array(right, name="right half", ok=range(j), j=j if j < len(right) else None), array(merged or ["·"], name="merged", index=False), array(counts + ["·"] * (len(left) - len(counts)), name="smaller items from the right"))
show(*pics(0), note="Every item of the right half came after every item of the left half in the original list.")
for i, x in enumerate(left):
    while j < len(right) and right[j] < x:
        y = right[j]
        merged.append(y)
        j += 1
        show(*pics(i), note=f"{y} is smaller than {x}, so it goes first. It's also smaller than everything behind {x} on the left.")
    counts.append(j)
    merged.append(x)
    show(*pics(i), note=f"{x} is placed. {j} right item{'s have' if j != 1 else ' has'} gone before it, so it has {j} smaller item{'s' if j != 1 else ''} from this half.", ask=("8 is next. What will it be charged?", ["3", "2", "1"]) if x == 5 else None)
merged += right[j:]
j = len(right)
show(*pics(len(left)), note="All three left items were settled with one pass, without comparing every pair.")
@end

@ask
? A sorted list, a heap or a search tree: how do I decide quickly?
Ask whether the data changes and what you read. No changes: sort once. Changes, and you read only one end: heap. Changes, and you read neighbours, ranges or ranks: an ordered tree, or `bisect` on a list if n is modest.
? When does recursion become a problem in these solutions?
When the depth grows with n. Merge sort and balanced trees are about log n deep. A chain-shaped tree or one call per item can pass 3,000 and raise `RecursionError`, so use a loop with your own stack there.
? What if two tools both work?
Take the one with less code, unless the limits rule it out. Say what you'd gain by switching.
@end

@card Data that never changes and many order questions: what's the plan? :: Sort once, then binary search each question.
@card What can't a heap tell you? :: Anything quickly except the top: not whether a value is present, not its rank, not its neighbours.
@card How does merge sort count pairs that are out of order? :: When a left item is placed, the right items already placed are the ones in that half smaller than it, and all of them came later.
