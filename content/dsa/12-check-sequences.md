---
title: "Checkpoint: choose the move"
goal: Pick the right list technique for a problem that doesn't name one.
min: 40
needs: dsa/fast-slow, dsa/monotonic-stack, dsa/prefix-sums
checkpoint: yes
---
Until now each problem sat in a lesson that told you the method. A real question doesn't. There's nothing new to learn here: the work is choosing.

## A way to choose

Read what's asked for and what the data promises. Then check the **invariant**, the fact the method keeps true. If you can't say why it holds for this input, the method doesn't apply, however much the wording resembles an old problem.

@rule Signal, method, and the change that breaks it
| You're asked about | Method | It works because | A near miss where it fails |
|---|---|---|---|
| a neighbouring stretch, and validity is monotone | sliding window | a start that became invalid stays invalid | sums, when values can be negative |
| a neighbouring stretch with an exact sum, or negatives | prefix sums and a dictionary | a stretch is the difference of two totals | the values change between questions |
| a pair in sorted data | two pointers | each comparison rules out one item for good | unsorted data |
| a pair in unsorted data | dictionary or set | the needed partner is a known value | you need the closest value, not an exact one |
| the next greater or smaller item | monotonic stack | the items still waiting are in order | you need the greatest later item, not the first greater |
| things that nest or undo | stack | the newest open thing closes first | the oldest must be served first |
| middle, loop or k-th from the end, O(1) memory | two speeds | the gap changes by a fixed amount | you can't follow links, or memory is free and a set is clearer |
@end

## Three questions that sound alike

Take `a = [3, 1, 4, 2]` and `k = 5`.

@walk text Same list, same k, three methods
== step
| row a: 3 | 1 | 4 | 2
| k = 5
"Longest stretch with sum **at most** k." The values aren't negative, so dropping items can't raise the sum. A window works.
== step
| window = [3, 1]
| longest = 2
3 + 1 = 4 is allowed. Adding 4 gives 8, so the 3 leaves and `1, 4` remains, with sum 5. No longer window turns up.
== step
| window gone
| longest gone
| ask: "Number of stretches with sum exactly k." Which method? :: prefix totals with a dictionary of counts | the same window, counting when the sum equals k | sort, then two pointers
| row P: 0 | 3 | 4 | 8 | 10
| found = 1
Look for two totals that differ by 5: only 8 - 3. That's the stretch `1, 4`. A window could be made to work here, since every value is positive, but the dictionary keeps working when a negative value appears.
== step
| row P:
| found gone
| seen = {3, 1}
"Do two **items** add up to k?" The items don't have to be neighbours, so there's no stretch at all. When 4 arrives, its partner 1 is already in `seen`.
@end

@sort Which family fits each statement?
== buckets
A window over a stretch
Totals or values remembered in a dictionary or set
A stack, plain or monotonic
Positions or references moving along the data
== items
1 Longest run of songs with no artist twice | Neighbours, and any part of a run with no repeat has no repeat.
2 How many runs of days have a net change of exactly 0, gains and losses both | An exact sum with negatives: remember earlier totals.
3 Is every opening tag closed in the right order | Nesting.
4 For each car in a queue, the first taller car behind it | Next greater item.
4 Two prices in a sorted list that add up to a voucher | Sorted pair: move from both ends.
2 Two prices in an unsorted till roll that add up to a voucher, and their positions | The partner is a known value, and sorting would lose positions.
4 The middle node of a chain, without counting it first | Two speeds.
3 Evaluate an expression written with the operator after its numbers | The newest two numbers are used first.
1 Shortest stretch of text containing every vowel | A longer stretch that covers still covers.
2 Longest stretch with as many wins as losses | Count a win as +1 and a loss as -1, and remember where each total first appeared.
3 The largest rectangle under a row of bars | Previous and next smaller bar.
4 Remove duplicates from a sorted list in place | A read position and a write position.
== why
Keywords mislead: "longest" appears under windows and under totals. What separates them is whether validity is monotone.
@end

@quiz Each solution below is correct today. Which of these changes **breaks** it? Choose all.
+ A window finds the longest run of purchases costing at most 100 in total, and then refunds appear as negative amounts | Yes. A run that's too expensive can become affordable by growing, so dropping starts is no longer safe.
- A dictionary of totals counts runs that sum to 100, and then refunds appear | Nothing there assumed the totals only grow.
+ Two pointers find a pair with a given sum, and then the list stops arriving sorted | Yes. A sum that's too small no longer proves anything about the left item.
- A monotonic stack finds the next greater value, and then repeated values appear | With a strict comparison, equal values keep waiting, which is correct.

@end

@spot py shortest([1, -5, 4], 4) returns 0, although the single item 4 is long enough. Which line depends on something this input doesn't have?
== code
def shortest(a, k):
    best = 0
    left = total = 0  ~~ an empty window has sum 0
    for right, x in enumerate(a):
        total += x  ~~ adding the new item is right
        while total >= k:  #!!
            if best == 0 or right - left + 1 < best:  ~~ records a shorter window correctly
                best = right - left + 1
            total -= a[left]  ~~ removes exactly what leaves
            left += 1
    return best
== why
The window only drops items from the left while the sum is big enough. It assumes that otherwise every item on the left is helping. Here `1, -5` pulls the sum down and is never dropped, so the window `4` alone is never looked at. With negative values this loop is the wrong method, and the last exercise finds the right one.
@end

@code py Full boxes
A bakery fills boxes of exactly `size` rolls. `orders` lists the rolls in each order, and a cancelled batch appears as a negative number. How many runs of one or more neighbouring orders add up to a number of rolls that fills whole boxes with none left over? A total of 0 counts.
== starter
def full_box_runs(orders, size):
    return 0
== solution
def full_box_runs(orders, size):
    seen = {0: 1}
    total = found = 0
    for x in orders:
        total = (total + x) % size
        found += seen.get(total, 0)
        seen[total] = seen.get(total, 0) + 1
    return found
== tests
def slow(a, m): return sum(sum(a[i:j]) % m == 0 for i in range(len(a)) for j in range(i + 1, len(a) + 1))
check("example", full_box_runs([4, 5, 1, 2], 6), slow([4, 5, 1, 2], 6))
check("one full order", full_box_runs([12], 6), 1)
check("with cancellations", full_box_runs([3, -3, 5, -2, 6], 3), slow([3, -3, 5, -2, 6], 3))
check("nothing fits", full_box_runs([1, 1], 5), 0)
check("zeros", full_box_runs([0, 0, 0], 4), 6)
class Counted(list):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return super().__getitem__(i)
full_box_runs(Counted([1] * 600), 7)
check("one pass over the orders", Counted.reads <= 1200, True)
== wrong
def full_box_runs(orders, size):
    seen = {}
    total = found = 0
    for x in orders:
        total = (total + x) % size
        found += seen.get(total, 0)
        seen[total] = seen.get(total, 0) + 1
    return found
== wrong
def full_box_runs(orders, size):
    total = left = found = 0
    for right, x in enumerate(orders):
        total += x
        while total > size:
            total -= orders[left]
            left += 1
        if total == size:
            found += 1
    return found
== hint
A run is the difference between two running totals. When does a difference divide by `size`?
== hint
When the two totals leave the same remainder. Count remainders in a dictionary, starting with `{0: 1}`.
== why
The statement says "runs" and "add up", which might suggest a window, but no sum here is monotone. Remainders of prefix totals do it in one pass, and Python's `%` keeps negative totals in the right group.
@end

@code py The steady stretch
A lift logs the floor it's on every minute. Return the length of the longest run of minutes in which the highest and lowest floor differ by at most `spread`. The log can have 100,000 entries.
== starter
from collections import deque

def steady(floors, spread):
    return 0
== solution
from collections import deque

def steady(floors, spread):
    high, low = deque(), deque()
    left = best = 0
    for right, x in enumerate(floors):
        while high and floors[high[-1]] <= x:
            high.pop()
        while low and floors[low[-1]] >= x:
            low.pop()
        high.append(right)
        low.append(right)
        while floors[high[0]] - floors[low[0]] > spread:
            if high[0] == left:
                high.popleft()
            if low[0] == left:
                low.popleft()
            left += 1
        best = max(best, right - left + 1)
    return best
== tests
def slow(a, d): return max((j - i for i in range(len(a)) for j in range(i + 1, len(a) + 1) if max(a[i:j]) - min(a[i:j]) <= d), default=0)
log = [3, 4, 2, 2, 5, 4, 4, 1, 2, 3]
check("agrees with trying every run", [steady(log, d) for d in range(5)], [slow(log, d) for d in range(5)])
check("one minute", steady([7], 0), 1)
check("empty log", steady([], 3), 0)
check("steady climb", steady([1, 2, 3, 4, 5], 2), 3)
class Counted(list):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return super().__getitem__(i)
steady(Counted([5] * 1500), 1)
check("the highest and lowest aren't searched for each time", Counted.reads <= 15000, True)
== wrong
def steady(floors, spread):
    left = best = 0
    for right, x in enumerate(floors):
        while abs(x - floors[left]) > spread:
            left += 1
        best = max(best, right - left + 1)
    return best
== wrong
def steady(floors, spread):
    left = best = 0
    for right in range(len(floors)):
        while max(floors[left:right + 1]) - min(floors[left:right + 1]) > spread:
            left += 1
        best = max(best, right - left + 1)
    return best
== hint
Is validity monotone? A part of a run with a small spread has a spread no bigger. So there's a window. What do you need to know about its contents?
== hint
You need its maximum and its minimum while items leave. One decreasing deque and one increasing deque of positions give both.
== hint
While the two fronts differ by more than `spread`, drop `left` from whichever front holds it, then add 1 to `left`.
== why
Two ideas together: a window because validity is monotone, and monotonic deques because a maximum can't be subtracted. Every position enters and leaves each deque once, so it's O(n).
@end

@open Explain your steady-stretch solution as you would to an interviewer: what is true after each round, why no longer answer is skipped, and what it costs.
== model
After processing minute `right`, the window from `left` to `right` is the longest one ending at `right` whose spread is allowed. `high` holds the positions in the window that could still become its maximum, with values decreasing, so its front is the maximum. `low` does the same for the minimum.

No answer is skipped because `left` only passes a start whose window is already too spread out, and making that window longer can't shrink the spread.

Each position is appended to each deque once and removed at most once, and `left` moves at most n times, so the time is O(n). The deques can hold up to n positions.
== rubric
- States what the window is after each round, as a fact that stays true
- Says why the two deques' fronts are the maximum and minimum
- Gives the reason a discarded start can't return
- Counts work per item to get O(n), and states the extra memory
@end

## When two methods combine

Back to the problem that broke the window: the **shortest** stretch with a sum of at least `k`, when values can be negative. In prefix totals it reads: find the closest pair `l < r` with `P[r] - P[l] >= k`. Keep candidate starts `l` in a deque, and think about which of them are useless.

- Once some `r` satisfies `l`, you can drop `l`: a later end would only make a longer stretch.
- If `P[l] >= P[r]` for a later position `r`, drop `l`: `r` is nearer to every future end and leaves a difference at least as large.

The second rule keeps the totals in the deque increasing, so the best candidate to satisfy is at the front.

@viz Shortest stretch with sum at least 7
The deque holds positions in `P` that could still start the answer.
== draw
from collections import deque
a, k = [4, -3, 2, 5, -2, 6], 7
P = [0]
for x in a:
    P.append(P[-1] + x)
dq, best = deque(), None
def pic(**kw):
    return (array(a, name="a"), array(P, name="P", **kw), queue(list(dq), name="deque (positions in P)"), vars(best="none" if best is None else best))
asked = 0
for r, total in enumerate(P):
    while dq and total - P[dq[0]] >= k:
        l = dq.popleft()
        best = r - l if best is None else min(best, r - l)
        show(*pic(hi=r, ok=l), note=f"`P[{r}] - P[{l}]` is {total} - ({P[l]}) = {total - P[l]}, at least {k}. Length {r - l}. Position {l} can't do better later, so it leaves from the front.")
    while dq and P[dq[-1]] >= total:
        j = dq.pop()
        show(*pic(hi=r, bad=j), note=f"`P[{j}]` = {P[j]} is no smaller than `P[{r}]` = {total}, and it's further back. Remove it from the back.")
    dq.append(r)
    extra = {}
    if r == 1 and not asked:
        asked = 1
        extra = {"ask": (f"The next total is {P[2]}. What happens to position 1?", ["it's removed from the back", "it stays, and 2 joins behind it", "it's removed from the front as an answer"])}
    show(*pic(hi=r), note=f"Position {r} joins as a possible start.", **extra)
show(array(a, name="a"), vars(shortest=best), note=f"The shortest stretch with a sum of at least {k} has {best} items.")
@end

@code py Shortest stretch of at least k
Return the length of the shortest run of neighbouring items whose sum is at least `k`, or -1 if there is none. Values can be negative, `k` is at least 1, and there can be 100,000 values.
== starter
from collections import deque

def shortest_at_least(a, k):
    return -1
== solution
from collections import deque

def shortest_at_least(a, k):
    P = [0]
    for x in a:
        P.append(P[-1] + x)
    dq = deque()
    best = -1
    for r, total in enumerate(P):
        while dq and total - P[dq[0]] >= k:
            length = r - dq.popleft()
            if best == -1 or length < best:
                best = length
        while dq and P[dq[-1]] >= total:
            dq.pop()
        dq.append(r)
    return best
== tests
def slow(a, k): return min((j - i for i in range(len(a)) for j in range(i + 1, len(a) + 1) if sum(a[i:j]) >= k), default=-1)
check("the window's counterexample", shortest_at_least([1, -5, 4], 4), 1)
check("needs a negative inside", shortest_at_least([2, -1, 2], 3), 3)
check("none", shortest_at_least([1, 2], 4), -1)
check("empty", shortest_at_least([], 1), -1)
data = [4, -3, 2, 5, -2, 6, -7, 3, 3, -1, 8]
check("agrees with trying every run", [shortest_at_least(data, k) for k in range(1, 20)], [slow(data, k) for k in range(1, 20)])
class Counted(list):
    reads = 0
    def __iter__(self):
        for x in list.__iter__(self):
            Counted.reads += 1
            yield x
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return super().__getitem__(i)
shortest_at_least(Counted([1] * 600), 10**9)
check("no second loop over the values", Counted.reads <= 2400, True)
== wrong
from collections import deque

def shortest_at_least(a, k):
    P = [0]
    for x in a:
        P.append(P[-1] + x)
    dq = deque()
    best = -1
    for r, total in enumerate(P):
        while dq and total - P[dq[0]] >= k:
            length = r - dq.popleft()
            if best == -1 or length < best:
                best = length
        dq.append(r)
    return best
== wrong
def shortest_at_least(a, k):
    best = -1
    left = total = 0
    for right, x in enumerate(a):
        total += x
        while total >= k and left <= right:
            if best == -1 or right - left + 1 < best:
                best = right - left + 1
            total -= a[left]
            left += 1
    return best
== hint
Build `P`. For each `r`, first take every start from the front that already works, and record its length.
== hint
Then, before adding `r`, remove from the back every position whose total is at least `P[r]`.
== why
Each position of `P` enters the deque once and leaves at most once, so it's O(n). Without the back removal, a large old total can sit in front of a better, smaller one and hide it.
@end

@ask
? What if two methods both work?
Pick the one you can explain and code without slips, and say what the other would cost. Interviewers often ask for exactly that comparison.
? I recognised nothing. What now?
Write the slow solution and find the repeated work. Then ask what you'd need to know, in O(1), to skip it: a total, a count, a partner, a maximum. That points at the structure.
@end

@card Longest stretch with sum at most k: what must you check before using a window? :: That no value is negative, so validity is monotone.
@card Runs whose sum divides by m: which method? :: Count prefix totals by remainder, starting with {0: 1}.
@card Shortest stretch with sum at least k with negatives: which method? :: Prefix totals and a deque of starts with increasing totals.
