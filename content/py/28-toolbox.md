---
title: The standard library's best tools
goal: Pick a ready-made structure instead of writing a slow or buggy one.
min: 30
needs: py/iterators, py/decorators, py/sorting
---
@predict py Counting without writing a loop
from collections import Counter

votes = ["tea", "chai", "coffee", "chai", "tea", "chai"]
tally = Counter(votes)
print(tally.most_common(2))
print(tally["water"])
== output
[('chai', 3), ('tea', 2)]
0
== why
A `Counter` is a dictionary that counts whatever you give it. `most_common(2)` returns the two highest as `(item, count)` pairs. Asking about something it never saw gives 0, where a plain dictionary would raise `KeyError`.
@end

You could write that with a dictionary, a loop and a sort, and you have. Python ships with modules that hold these patterns, already written and tested. The skill is knowing they exist and knowing what each one is good at.

## Three containers from collections

**`Counter`** counts. **`defaultdict`** is a dictionary that makes a value for a missing key by calling the function you gave it: `list` makes `[]`, `int` makes `0`. That removes the "is the key there yet?" line from grouping code.

The catch is that *reading* a missing key with square brackets also creates it.

@predict py
from collections import defaultdict

rooms = defaultdict(list)
rooms["lab"].append("Ira")
if rooms["gym"]:
    print("gym is used")
print(len(rooms))
print("hall" in rooms, rooms.get("hall"), len(rooms))
== output
2
False None 2
== why
`rooms["gym"]` was only a question, yet it put an empty list under `"gym"`, so there are two keys. `in` and `.get` ask without creating anything. Use them when you only want to look.
@end

**`deque`** (said "deck") is a queue open at both ends. A list is good at the right-hand end, but `list.pop(0)` has to move every remaining item one place to the left. A deque's `append`, `appendleft`, `pop` and `popleft` cost about the same however long it is.

A deque made with `maxlen=3` keeps at most 3 items. Adding a fourth at one end drops one from the other.

@code py The average of the latest readings
Write a generator `moving_average(readings, size)`. After each reading, yield the average of the latest `size` readings, or of all of them while there are fewer. The readings may never end, so don't collect them all.
== starter
from collections import deque

def moving_average(readings, size):
    pass
== solution
from collections import deque

def moving_average(readings, size):
    latest = deque(maxlen=size)
    for value in readings:
        latest.append(value)
        yield sum(latest) / len(latest)
== tests
check("window of 2", list(moving_average([4, 8, 6, 2], 2)), [4, 6, 7, 4])
check("window of 3", list(moving_average([3, 6, 9, 12], 3)), [3, 4.5, 6, 9])
check("no readings", list(moving_average([], 3)), [])
import itertools
g = moving_average(itertools.count(1), 2)
check("works on readings that never end", [next(g), next(g), next(g)], [1, 1.5, 2.5])
== wrong
from collections import deque
def moving_average(readings, size):
    latest = deque(maxlen=size)
    for value in readings:
        latest.append(value)
        yield sum(latest) / size
== wrong
from collections import deque
def moving_average(readings, size):
    latest = deque()
    for value in readings:
        latest.append(value)
        yield sum(latest) / len(latest)
== hint
A deque with `maxlen` forgets the oldest reading for you.
== hint
Inside the loop: append, then `yield sum(latest) / len(latest)`.
== why
Only `size` numbers are ever held, so memory stays the same after a billion readings. Divide by `len(latest)`, because at the start there are fewer than `size`.
@end

## Heaps: always know the smallest

A support desk handles the most urgent ticket first, and new tickets keep arriving. Sorting the whole list after each arrival repeats most of the work. A **heap** keeps just enough order to hand you the smallest item.

The module `heapq` treats an ordinary list as a heap. `heappush(h, x)` adds, `heappop(h)` removes and returns the smallest, and `h[0]` looks at the smallest. Push and pop stay cheap as it grows. The items are arranged as a tree, and each push or pop follows one path through it, which is only about 20 items long even when the heap holds a million.

@viz A heap is not a sorted list
The tree and the list are the same data. Watch where each new number ends up.
== code
h = []
for x in [50, 30, 40, 10, 20]:
    heapq.heappush(h, x)
heapq.heappop(h)
== draw
import heapq
h = []
show(1, array(h, name="h"), note="An empty list is an empty heap.")
for k, x in enumerate([50, 30, 40, 10, 20]):
    heapq.heappush(h, x)
    extra = {"ask": ("Where will 10 be after it's pushed?", ["at position 0", "at the end", "at position 1"])} if k == 2 else {}
    show(3, heap(h, hi=h.index(x)), array(h, name="h", hi=h.index(x)), note=f"Pushed {x}. It moved up while it was smaller than its parent, the node above it. The smallest value, **{h[0]}**, is at position 0.", **extra)
show(3, heap(h), array(h, name="h"), note=f"The list is `{h}`, which isn't sorted. The only promise is that no parent is larger than its children, so only `h[0]` is known to be the smallest.")
small = heapq.heappop(h)
show(4, heap(h, hi=0), array(h, name="h", hi=0), vars(popped=small), note=f"`heappop` returned {small}. The heap rearranged itself along one path from top to bottom, and {h[0]}, the next smallest, is now first.")
@end

@rule What a heap promises
1. For every position `k`, `h[k]` is no larger than `h[2*k + 1]` and `h[2*k + 2]`, its two children, when they exist.
2. So `h[0]` is the smallest. `h[1]` isn't necessarily the second smallest.
3. To get items in order, pop them one at a time.
4. Change the list only with `heapq` functions, or the promise breaks without any error.
@end

To queue records, push tuples, which compare left to right: `(priority, number, task)`, with the smallest priority served first. The middle number comes from `itertools.count()` and is different every time. Two tasks with equal priority are then served in arrival order, and Python never has to compare the tasks themselves, which may not support `<`.

For largest first, 3.14 added `heappush_max`, `heappop_max` and `heapify_max`. In older code you'll see numbers negated on the way in and out.

@walk py The three most ordered dishes, two ways
`Counter` can answer this alone. The second way shows what you'd do if the counts were still arriving.
== code
from collections import Counter
import heapq

orders = "dosa idli dosa vada dosa idli poha vada dosa idli".split()
tally = Counter(orders)
print(tally.most_common(3))

top = []
for dish, n in tally.items():
    heapq.heappush(top, (n, dish))
    if len(top) > 3:
        heapq.heappop(top)
print(sorted(top, reverse=True))
== step 5
| tally = dosa 4, idli 3, vada 2, poha 1
One pass over the orders builds the counts.
== step 6
| out: [('dosa', 4), ('idli', 3), ('vada', 2)]
For a finished tally, this one line is the answer.
== step 10
| top = [(4, 'dosa')]
The other way keeps a heap of the best three so far. The count goes first in the tuple, so the heap orders by count.
== step 10
| ask: top holds three dishes and (1, 'poha') arrives. After the push and pop, what's gone? :: (1, 'poha'), the smallest | (4, 'dosa'), the first one in | (2, 'vada'), the one at the end
| top = [(2, 'vada'), (4, 'dosa'), (3, 'idli')]
Three dishes are in. The smallest of them, `vada`, sits at position 0, where it's the easiest to throw out.
== step 11 12
| top = [(2, 'vada'), (4, 'dosa'), (3, 'idli')]
`poha` is pushed, becomes the smallest, and is popped straight out. The heap never grows past four.
== step 13
| out: [(4, 'dosa'), (3, 'idli'), (2, 'vada')]
A smallest-first heap is the right tool for keeping the **largest** three, because the one to discard is always on top.
@end

## Searching a sorted list

`bisect` finds a position in a list that is already sorted by checking the middle and halving what's left. `bisect_left(a, x)` gives the first position where `x` could go, and `bisect_right` the position after any equal items. `insort` inserts there.

Finding the position takes about 20 checks for a million items. Inserting is still a list insert, which shifts everything after it, so `insort` isn't cheap on a long list.

@quiz What does `bisect.bisect_left([40, 10, 30, 20], 40)` do, given that 40 is at position 0?
- Returns 0, because it finds 40 | It doesn't look at every item. It checks a middle one, decides which half to keep, and never comes back.
- Raises `ValueError`, because the list is unsorted | Nothing checks the order. Checking would mean reading the whole list, which is the work `bisect` exists to avoid.
+ Returns 4, a wrong answer with no error | Right. It compares with 30, sees 40 is larger, and drops the left half, where 40 was. Sorted input is your responsibility.
- Sorts the list first, then searches | It never changes the list.
@end

## Walking through combinations and runs

`itertools` builds iterators, so nothing is made until you ask:

| Call | Gives |
|---|---|
| `count(10)` | 10, 11, 12 and on for ever |
| `chain([1], [2, 3])` | 1, 2, 3, one after the other |
| `accumulate([5, 2, 4])` | running totals 5, 7, 11 |
| `combinations("abc", 2)` | ab, ac, bc: order doesn't matter |
| `permutations("abc", 2)` | ab, ac, ba, bc, ca, cb: order matters |
| `product("ab", "12")` | a1, a2, b1, b2: every pairing |

The one that surprises people is `groupby`.

@predict py
from itertools import groupby

days = ["sat", "sun", "sun", "sat"]
for day, run in groupby(days):
    print(day, len(list(run)))
== output
sat 1
sun 2
sat 1
== why
`groupby` groups **neighbours**. It starts a new group every time the value changes.
== step 4
| day = "sat"
The first item opens a group.
== step 4
| day = "sun"
`"sun"` differs from `"sat"`, so the first group is over, with one item. The second `"sun"` joins the new group.
== step 4
| day = "sat"
The value changes again. `groupby` doesn't remember that it saw `"sat"` before, so this is a third group. To get one group per day, pass `sorted(days)`, using the same key for sorting and grouping.
@end

From `functools` you have `cache`. It also has `partial(f, a)`, which gives a new function with `a` already filled in: `partial(int, base=2)` reads binary text. `reduce(f, items)` combines items two at a time. For sums and maximums, `sum` and `max` read better.

Two more modules to remember by name. `datetime` handles dates: `date(2026, 12, 25) - date(2026, 1, 1)` is a length of time with a `.days` attribute, so you never count month lengths by hand. `re` finds patterns in text with regular expressions, such as every run of digits with `re.findall(r"\d+", text)`.

@sort Which tool would you reach for?
== buckets
Counter
deque
heapq
bisect
== items
1 Find the word used most in a book | Counting is what it's for, and `most_common(1)` answers.
2 A print queue: jobs join at the back and leave from the front | `popleft` doesn't move the other jobs, where `list.pop(0)` would.
3 An emergency room that always sees the most serious waiting patient next | New patients keep arriving, and you only ever need the most urgent one.
4 Turn a score into a grade using the sorted cut-offs 40, 60, 75, 90 | The position of the score among the cut-offs is the grade's number.
2 Keep the last 100 lines of a log that never stops | `deque(maxlen=100)` drops the oldest by itself.
3 Run scheduled alarms, earliest first, while new alarms are added | The earliest time is always at `h[0]`.
4 Count how many of a million sorted timestamps are before noon | The position where noon would go is that count.
1 Check whether two words use the same letters the same number of times | Two counters are equal when every count matches.
== why
Ask what you need to do again and again: count, take from the front, take the smallest, or find a place in sorted data.
@end

@code py How many study rooms?
Each booking is a `(start, end)` pair of hours. Return the fewest rooms that fit all of them. A room that's freed at 11 can be used by a booking that starts at 11.
== starter
import heapq

def rooms_needed(bookings):
    pass
== solution
import heapq

def rooms_needed(bookings):
    ends = []
    for start, end in sorted(bookings):
        if ends and ends[0] <= start:
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)
== tests
check("no bookings", rooms_needed([]), 0)
check("one after another", rooms_needed([(9, 10), (10, 11)]), 1)
check("all overlap", rooms_needed([(9, 12), (10, 13), (11, 14)]), 3)
check("given out of order", rooms_needed([(13, 14), (9, 11), (10, 12)]), 2)
check("a long one and many short", rooms_needed([(9, 17), (9, 10), (10, 11), (11, 12)]), 2)
== wrong
import heapq
def rooms_needed(bookings):
    ends = []
    for start, end in bookings:
        if ends and ends[0] <= start:
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)
== wrong
import heapq
def rooms_needed(bookings):
    ends = []
    for start, end in sorted(bookings):
        if ends and ends[0] < start:
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)
== hint
Take the bookings in order of start time. For each, the only question is whether the room that frees up **earliest** is free yet.
== hint
Keep a heap of end times, one for each room. If `ends[0] <= start`, pop it before you push the new end.
== why
The heap holds one end time per room. If even the earliest is still busy, every room is, and the heap grows by one. It never shrinks, so its final length is the answer.
@end

@code py The median, as numbers arrive
The **median** is the middle value in sorted order, or the average of the two middle ones. Build `RunningMedian` with `add(x)` and `median()`. Don't sort everything on each call: keep the smaller half in a max-heap and the larger half in a min-heap.
== starter
import heapq

class RunningMedian:
    def __init__(self):
        self.low = []    # smaller half, a max-heap
        self.high = []   # larger half, a min-heap

    def add(self, x):
        pass

    def median(self):
        pass
== solution
import heapq

class RunningMedian:
    def __init__(self):
        self.low = []
        self.high = []

    def add(self, x):
        heapq.heappush_max(self.low, x)
        heapq.heappush(self.high, heapq.heappop_max(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush_max(self.low, heapq.heappop(self.high))

    def median(self):
        if len(self.low) > len(self.high):
            return self.low[0]
        return (self.low[0] + self.high[0]) / 2
== tests
m = RunningMedian()
seen = []
for x in [5, 2, 8, 1, 9]:
    m.add(x); seen.append(m.median())
check("after each number", seen, [5, 3.5, 5, 3.5, 5])
m = RunningMedian()
for x in [7, 7, 7, 1]: m.add(x)
check("repeated values", m.median(), 7)
class Item(int):
    compares = 0
    def __lt__(self, other): Item.compares += 1; return int(self) < int(other)
    def __gt__(self, other): Item.compares += 1; return int(self) > int(other)
m = RunningMedian()
for i in range(2001):
    m.add(Item((i * 733) % 2001)); m.median()
check("2001 numbers, right answer", m.median(), 1000)
check("without sorting again each time", Item.compares < 150000)
== wrong
class RunningMedian:
    def __init__(self): self.items = []
    def add(self, x): self.items.append(x)
    def median(self):
        s = sorted(self.items); n = len(s)
        return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2
== wrong
import heapq
class RunningMedian:
    def __init__(self): self.low = []; self.high = []
    def add(self, x):
        if len(self.low) <= len(self.high): heapq.heappush_max(self.low, x)
        else: heapq.heappush(self.high, x)
    def median(self):
        if len(self.low) > len(self.high): return self.low[0]
        return (self.low[0] + self.high[0]) / 2
== hint
Two things must stay true after every `add`: nothing in `low` is larger than anything in `high`, and `low` has as many items as `high`, or one more.
== hint
To keep the first true, push `x` into `low`, then move the largest of `low` across to `high`.
== hint
If `high` is now the longer one, move its smallest back. The median is then at the top of one heap, or between the two tops.
== why
The middle of the data is exactly where the two halves meet, and a heap shows you its edge for free. Each `add` is a few pushes and pops. Alternating between the heaps without moving values across fails because a small number can land in the upper half.
@end

@why Why these live in modules
A queue, a counter and "keep the best three" are written in almost every program, and hand-written versions tend to have the same bugs: a missing key, an off-by-one, a slow `pop(0)`. The library versions have been used millions of times and their names tell a reader what you meant. The price is that you have to learn the names.
@end

@ask
? Why are the built-in functions so much faster than my loop?
In the standard Python, several of these, including `deque`, the heap functions and `bisect`, are written in C, so each step costs far less than a line of Python.
? When do I use `bisect` and when a set or dictionary?
For "is this exact value here?", use a set or dictionary. `bisect` answers questions about order: the nearest value, or how many fall in a range.
? Is there a sorted list that stays sorted and is cheap to insert into?
Not in the standard library. Third-party packages offer one. A heap is enough when you only need the smallest.
@end

@card What does <code>heapq</code> promise about a list? :: <code>h[0]</code> is the smallest. The rest is not sorted.
@card Why use <code>deque</code> for a queue? :: <code>popleft()</code> costs the same at any length. <code>list.pop(0)</code> moves every remaining item.
@card What must be true before <code>groupby</code> or <code>bisect</code> gives what you expect? :: The data is sorted, by the same key.
