---
title: Prefix sums and difference arrays
goal: Answer range totals and apply range updates in constant time each.
min: 30
needs: dsa/arrays, dsa/hashing
---
A rain gauge has one reading per day. All year, people ask for totals: days 3 to 40, days 100 to 130, and so on. Adding the readings each time repeats the same additions over and over.

So do the additions once, in advance.

@predict py What does this print?
rain = [3, 1, 4, 1, 5]
P = [0]
for x in rain:
    P.append(P[-1] + x)
print(P)
print(P[4] - P[1])
== options
[0, 3, 4, 8, 9, 14]\n6
[3, 4, 8, 9, 14]\n11
[0, 3, 4, 8, 9, 14]\n9
== output
[0, 3, 4, 8, 9, 14]
6
== why
`P[4]` is the total of the first 4 readings, 3 + 1 + 4 + 1 = 9. `P[1]` is the total of the first one, 3. Taking it away leaves 1 + 4 + 1 = 6, the readings at positions 1, 2 and 3.
@end

## A list of running totals

`P[i]` holds the sum of the first `i` items. It's called a **prefix sum**, because a prefix is a beginning piece of a list. `P` has one more entry than the data: `P[0] = 0` stands for "no items yet".

@rule Reading a range from P
1. Build once: `P[0] = 0` and `P[i + 1] = P[i] + a[i]`. That's O(n).
2. The sum of `a[l:r]`, which includes position `l` and stops before `r`, is `P[r] - P[l]`. That's O(1).
3. If you're given both ends included, `first` to `last`, the sum is `P[last + 1] - P[first]`.
4. The data must not change afterwards. One changed item makes every later total wrong.
@end

The reason is cancellation. `P[r]` adds the items before position `r`, and `P[l]` adds the items before position `l`. Subtracting removes the shared beginning and leaves `a[l]` up to `a[r - 1]`.

@viz Two totals, one subtraction
`P` sits under the data and is one cell longer. Watch which part of the data each answer covers.
== draw
a = [5, -2, 4, 3, -1, 6]
P = [0]
show(array(a, name="a"), array(P, name="P"), note="`P` starts as `[0]`: the sum of nothing.")
for i, x in enumerate(a):
    P.append(P[-1] + x)
    show(array(a, name="a", hi=i), array(P, name="P", hi=i + 1, ok=i), note=f"`P[{i + 1}] = P[{i}] + a[{i}]`, which is {P[i]} + ({x}) = {P[i + 1]}.")
for n, (l, r) in enumerate([(2, 5), (0, 3)]):
    show(array(a, name="a", window=(l, r - 1)), array(P, name="P"), note=f"What is the sum of `a[{l}:{r}]`, positions {l} to {r - 1}?", ask=("Which two entries of P give it?", [f"P[{r}] - P[{l}]", f"P[{r - 1}] - P[{l}]", f"P[{r}] - P[{l + 1}]"]))
    show(array(a, name="a", window=(l, r - 1)), array(P, name="P", hi=[l, r]), vars(total=P[r] - P[l]), note=f"`P[{r}] - P[{l}]` is {P[r]} - {P[l]} = {P[r] - P[l]}. Everything before position {l} was in both, so it cancels.")
@end

@why Why subtraction works and "max" doesn't
A sum can be undone: if you know the total of 5 items and the total of the first 2, the other 3 follow. A maximum can't be undone. If the largest of the first 5 is 9 and the largest of the first 2 is 9, the largest of the other 3 could be anything up to 9. So prefix sums answer any range, and prefix maximums only answer ranges that start at the beginning. Operations that can be undone include `+`, and `^` (exclusive or, on whole numbers), and `*` as long as no item is zero.
@end

@fill py Both ends are included here. Finish the formula.
== code
rain = [3, 1, 4, 1, 5, 9]
P = [0]
for x in rain:
    P.append(P[-1] + x)

def total(first, last):
    return P[ [[last + 1||1 + last]] ] - P[ [[first]] ]

print(total(0, 0))
print(total(2, 5))
== output
3
19
== why
`total(0, 0)` is one day, so it needs `P[1] - P[0]`. Writing `P[last] - P[first]` gives 0 for a single day, which is the usual off-by-one. Test a formula on a range of length 1.
@end

@code py Many totals
`readings` is a list of numbers, and `questions` is a list of pairs `(first, last)`, both ends included. Return a list with the total for each pair. There can be 100,000 readings and 100,000 questions.
== starter
def totals(readings, questions):
    return [sum(readings[first:last + 1]) for first, last in questions]
== solution
def totals(readings, questions):
    P = [0]
    for x in readings:
        P.append(P[-1] + x)
    return [P[last + 1] - P[first] for first, last in questions]
== tests
check("example", totals([3, 1, 4, 1, 5], [(1, 3), (0, 4)]), [6, 14])
check("single days", totals([7, -2], [(0, 0), (1, 1)]), [7, -2])
check("no questions", totals([1], []), [])
class Counted(list):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return super().__getitem__(i)
totals(Counted(range(2000)), [(0, 1999)] * 500)
check("the readings aren't added again for every question", Counted.reads <= 6000, True)
== wrong
def totals(readings, questions):
    P = [0]
    for x in readings:
        P.append(P[-1] + x)
    return [P[last] - P[first] for first, last in questions]
== hint
Build `P` once, before looking at any question.
== hint
Both ends are included, so the upper entry is `P[last + 1]`.
== why
O(n + q) for `n` readings and `q` questions, against O(n × q) before. `itertools.accumulate(readings, initial=0)` builds the same list in one line.
@end

## Counting stretches with a given sum

Now a different question: **how many** stretches of a list add up to exactly `k`, when the list may contain negative numbers? A sliding window can't do it, because growing a window can make the sum go up or down.

Start from the slow way. Every stretch is a pair `l < r`, and its sum is `P[r] - P[l]`. Checking all pairs is O(n²). But look at it from one `r`: you want the number of earlier `l` with `P[r] - P[l] = k`, which is the same as `P[l] = P[r] - k`. That's a search for a known value among things you've already passed, so keep a dictionary.

@viz How many stretches add up to 3?
`seen` counts the running totals met so far. `p` is the current one.
== code
def count_sum(a, k):
    seen = {0: 1}
    p = found = 0
    for x in a:
        p += x
        found += seen.get(p - k, 0)
        seen[p] = seen.get(p, 0) + 1
    return found
== draw
a, k = [3, -1, 1, 2, -3, 3], 3
seen = {0: 1}
p = found = 0
show(2, array(a, name="a"), table(seen, name="seen"), vars(p=p, found=found), note="Before any item, the running total 0 has been seen once: the empty beginning.")
for i, x in enumerate(a):
    p += x
    hits = seen.get(p - k, 0)
    show(5, array(a, name="a", hi=i), table(seen, name="seen", hi=p - k), vars(p=p, want=p - k, found=found), note=f"The total is now {p}. A stretch ending here sums to {k} if it starts after an earlier total of {p} - {k} = {p - k}.", **({"ask": ("How many stretches ending at this item add up to 3?", [str(hits), str(hits + 1), str(max(hits - 1, 0))])} if i == 3 else {}))
    found += hits
    seen[p] = seen.get(p, 0) + 1
    show(7, array(a, name="a", hi=i), table(seen, name="seen", hi=p), vars(p=p, found=found), note=(f"`{p - k}` was seen {hits} time{'s' if hits > 1 else ''}, so {hits} more. " if hits else f"`{p - k}` hasn't been seen, so nothing new. ") + f"Then record {p}.")
show(8, array(a, name="a"), vars(found=found), note=f"{found} stretches add up to {k}.")
@end

@rule The three details that make it correct
1. Start with `seen = {0: 1}`. Without the empty beginning, stretches that start at position 0 are never counted.
2. Look up `p - k` **before** you store `p`. Otherwise, when `k` is 0, each position pairs with itself and you count empty stretches.
3. Store **counts**. Two different starts can have the same running total, and each gives its own stretch.
@end

It's correct because, when you're at position `r`, `seen` holds exactly `P[0]` to `P[r - 1]`, with how often each appears. Each stretch is counted once, at its right end. Don't sort the data first: a stretch is made of neighbours, and sorting changes who the neighbours are.

@code py Count the stretches
`changes` lists the daily changes of a bank balance, up or down. Return how many runs of one or more days have a total change of exactly `k`.
== starter
def count_runs(changes, k):
    seen = {}
    p = found = 0
    return found
== solution
def count_runs(changes, k):
    seen = {0: 1}
    p = found = 0
    for x in changes:
        p += x
        found += seen.get(p - k, 0)
        seen[p] = seen.get(p, 0) + 1
    return found
== tests
check("example", count_runs([3, -1, 1, 2, -3, 3], 3), 5)
check("from the very start", count_runs([5], 5), 1)
check("sum zero", count_runs([1, -1, 1, -1], 0), 4)
check("nothing", count_runs([1, 2], 10), 0)
check("zeros overlap", count_runs([0, 0, 0], 0), 6)
class Counted(list):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return super().__getitem__(i)
count_runs(Counted([1] * 600), 3)
check("no second loop over the days", Counted.reads <= 1200, True)
== wrong
def count_runs(changes, k):
    seen = {}
    p = found = 0
    for x in changes:
        p += x
        found += seen.get(p - k, 0)
        seen[p] = seen.get(p, 0) + 1
    return found
== wrong
def count_runs(changes, k):
    seen = {0: 1}
    p = found = 0
    for x in changes:
        p += x
        seen[p] = seen.get(p, 0) + 1
        found += seen.get(p - k, 0)
    return found
== wrong
def count_runs(changes, k):
    seen = {0}
    p = found = 0
    for x in changes:
        p += x
        if p - k in seen:
            found += 1
        seen.add(p)
    return found
== hint
Keep a running total `p`. How many earlier totals were equal to `p - k`?
== hint
The order inside the loop is: add `x`, look up `p - k`, then store `p`. And the dictionary doesn't start empty.
== why
One pass, O(n) on average, and negative numbers are no problem, because nothing here assumes the totals only grow.
@end

## The same idea with a different key

What you store in the dictionary depends on the question.

| Question | Store | A stretch qualifies when |
|---|---|---|
| sum is exactly `k` | count of each total | the earlier total is `p - k` |
| sum is divisible by `k` | count of each `p % k` | the two remainders are equal |
| longest stretch with sum 0 | **first** position of each total | the same total appears again |

Remainders work because two numbers with the same remainder differ by a multiple of `k`. In Python `p % k` is never negative for a positive `k`, so `-1 % 5` is 4, which is the right group.

The largest sum of any stretch also falls out. The best stretch ending at `r` is `P[r]` minus the **smallest earlier** total, so one variable is enough instead of a dictionary. This method is known as Kadane's algorithm, written in prefix form:

```py
p = smallest = 0
best = a[0]
for x in a:
    p += x
    best = max(best, p - smallest)
    smallest = min(smallest, p)
```

@code py Equal numbers of each
A string of `R` and `B` records red and blue cars passing. Return the length of the longest run with as many red as blue.
== starter
def longest_even(cars):
    first = {0: 0}
    p = best = 0
    return best
== solution
def longest_even(cars):
    first = {0: 0}
    p = best = 0
    for i, c in enumerate(cars, start=1):
        p += 1 if c == "R" else -1
        if p in first:
            best = max(best, i - first[p])
        else:
            first[p] = i
    return best
== tests
check("alternating", longest_even("RBRB"), 4)
check("one colour", longest_even("RRR"), 0)
check("middle part", longest_even("RRRBBR"), 4)
check("empty", longest_even(""), 0)
check("cars of each colour far apart", longest_even("RRBRRRBRRR"), 2)
== wrong
def longest_even(cars):
    first = {0: 0}
    p = best = 0
    for i, c in enumerate(cars, start=1):
        p += 1 if c == "R" else -1
        if p in first:
            best = max(best, i - first[p])
        first[p] = i
    return best
== wrong
def longest_even(cars):
    return 2 * min(cars.count("R"), cars.count("B"))
== hint
Count a red as +1 and a blue as -1. What does a run with equal numbers add up to?
== hint
A run adds to 0 when the total before it equals the total at its end. For the longest, remember where each total appeared **first**, and never overwrite it.
== why
Turning one colour into -1 changes "equal numbers" into "sum zero". Overwriting the first position would keep the latest one and give the shortest run.
@end

## Turning it around: many updates, one read

A hotel gets bookings, each one "2 more rooms busy from night 3 up to night 6". Adding 2 to every night in each booking costs O(length) per booking. A **difference array** records only where the number changes.

For an update "add `v` on `[l, r)`", do `d[l] += v` and `d[r] -= v`. At the end, one running total of `d` gives every night's value: the `+v` switches the addition on at `l`, and the `-v` switches it off at `r`.

@viz Three bookings
`d` holds changes, not totals. The totals only appear in the final pass.
== draw
n = 8
bookings = [(1, 5, 2), (3, 7, 1), (0, 3, 3)]
d = [0] * (n + 1)
show(array(d, name="d"), note="Eight nights, plus one spare cell at the end so that `d[r]` always exists.")
for k, (l, r, v) in enumerate(bookings):
    d[l] += v
    d[r] -= v
    show(array(d, name="d", hi=l, bad=r), vars(l=l, r=r, v=v), note=f"Booking: {v} rooms for nights {l} to {r - 1}. Write `+{v}` at {l} and `-{v}` at {r}.", **({"ask": ("For the next booking, rooms 1, nights 3 to 6, which cells of d change?", ["d[3] and d[7]", "d[3], d[4], d[5] and d[6]", "d[3] and d[6]"])} if k == 0 else {}))
rooms, run = [], 0
for i in range(n):
    run += d[i]
    rooms.append(run)
    show(array(d, name="d", hi=i), array(rooms + [""] * (n - len(rooms)), name="rooms", ok=i), vars(running=run), note=f"Night {i}: add `d[{i}]` = {d[i]} to the running total, giving {run}.")
@end

@code py Busy rooms
There are `nights` nights, numbered from 0. Each booking is `(arrive, leave, rooms)` and uses that many rooms on nights `arrive` up to but not including `leave`. Return a list with the rooms in use each night.
== starter
def occupancy(nights, bookings):
    d = [0] * (nights + 1)
    return d
== solution
def occupancy(nights, bookings):
    d = [0] * (nights + 1)
    for arrive, leave, rooms in bookings:
        d[arrive] += rooms
        d[leave] -= rooms
    out = []
    run = 0
    for i in range(nights):
        run += d[i]
        out.append(run)
    return out
== tests
check("one booking", occupancy(5, [(1, 4, 2)]), [0, 2, 2, 2, 0])
check("overlap", occupancy(4, [(0, 2, 1), (1, 4, 3)]), [1, 4, 3, 3])
check("until the last night", occupancy(3, [(2, 3, 5)]), [0, 0, 5])
check("back to back", occupancy(4, [(0, 2, 1), (2, 4, 1)]), [1, 1, 1, 1])
check("no bookings", occupancy(3, []), [0, 0, 0])
== wrong
def occupancy(nights, bookings):
    d = [0] * (nights + 1)
    for arrive, leave, rooms in bookings:
        d[arrive] += rooms
        d[leave - 1] -= rooms
    out = []
    run = 0
    for i in range(nights):
        run += d[i]
        out.append(run)
    return out
== hint
Two changes per booking: where it starts counting, and where it stops.
== hint
The guest leaves on night `leave`, so that's where the `-rooms` goes. Then take a running total of the first `nights` cells.
== why
O(nights + bookings). The difference array is the reverse of prefix sums: taking a running total of `d` gives the values, and the differences of neighbouring values give `d`.
@end

## Two dimensions

On a grid, let `S[r][c]` be the total of the rectangle from the top left corner that has `r` rows and `c` columns. Row 0 and column 0 of `S` are zeros. To build one cell, add the area above and the area to the left. They overlap in the area above-left, which got counted twice, so subtract it once:

```py
S[r + 1][c + 1] = grid[r][c] + S[r][c + 1] + S[r + 1][c] - S[r][c]
```

Reading a rectangle uses the same idea: take the big corner area, cut off the strip above and the strip on the left, then give back the corner that was cut twice.

@viz Four lookups for a rectangle
The wanted cells are rows 1 to 2 and columns 1 to 3.
== draw
g = [[2, 1, 3, 4], [5, 6, 1, 2], [3, 2, 4, 1]]
S = [[0] * 5 for _ in range(4)]
for r in range(3):
    for c in range(4):
        S[r + 1][c + 1] = g[r][c] + S[r][c + 1] + S[r + 1][c] - S[r][c]
rect = [(r, c) for r in (1, 2) for c in (1, 2, 3)]
show(grid(g, hi=rect, name="grid"), grid(S, name="S"), note="`S` has one extra row and column of zeros. `S[3][4]` is the total of the whole grid.")
show(grid(g, hi=[(r, c) for r in range(3) for c in range(4)], name="grid"), grid(S, hi=(3, 4), name="S"), vars(total=S[3][4]), note="Start with everything down to the rectangle's bottom right corner.")
show(grid(g, hi=[(r, c) for r in range(1, 3) for c in range(4)], bad=[(0, c) for c in range(4)], name="grid"), grid(S, bad=(1, 4), name="S"), vars(total=S[3][4] - S[1][4]), note="Take away the rows above the rectangle: `S[1][4]`.")
show(grid(g, hi=rect, bad=[(r, 0) for r in range(3)], name="grid"), grid(S, bad=(3, 1), name="S"), vars(total=S[3][4] - S[1][4] - S[3][1]), note="Take away the column on the left: `S[3][1]`.", ask=("The top left cell was in both strips. What now?", ["add it back once with S[1][1]", "subtract S[1][1] as well", "nothing, it's correct"]))
show(grid(g, ok=rect, name="grid"), grid(S, ok=(1, 1), name="S"), vars(total=S[3][4] - S[1][4] - S[3][1] + S[1][1]), note="Add `S[1][1]` back, because it was subtracted twice.")
@end

@code py Garden plots
`field` is a grid of harvest weights. Each question is `(top, left, bottom, right)`, all included. Return the total weight for each question.
== starter
def plot_totals(field, questions):
    rows, cols = len(field), len(field[0])
    S = [[0] * (cols + 1) for _ in range(rows + 1)]
    return []
== solution
def plot_totals(field, questions):
    rows, cols = len(field), len(field[0])
    S = [[0] * (cols + 1) for _ in range(rows + 1)]
    for r in range(rows):
        for c in range(cols):
            S[r + 1][c + 1] = field[r][c] + S[r][c + 1] + S[r + 1][c] - S[r][c]
    return [S[b + 1][r + 1] - S[t][r + 1] - S[b + 1][l] + S[t][l] for t, l, b, r in questions]
== tests
g = [[2, 1, 3, 4], [5, 6, 1, 2], [3, 2, 4, 1]]
check("inner rectangle", plot_totals(g, [(1, 1, 2, 3)]), [16])
check("everything", plot_totals(g, [(0, 0, 2, 3)]), [34])
check("single cells", plot_totals(g, [(0, 0, 0, 0), (2, 3, 2, 3)]), [2, 1])
check("a column", plot_totals(g, [(0, 2, 2, 2)]), [8])
== wrong
def plot_totals(field, questions):
    rows, cols = len(field), len(field[0])
    S = [[0] * (cols + 1) for _ in range(rows + 1)]
    for r in range(rows):
        for c in range(cols):
            S[r + 1][c + 1] = field[r][c] + S[r][c + 1] + S[r + 1][c] - S[r][c]
    return [S[b + 1][r + 1] - S[t][r + 1] - S[b + 1][l] for t, l, b, r in questions]
== hint
Fill `S` with the three-neighbour formula, row by row.
== hint
For a question: `S[bottom+1][right+1] - S[top][right+1] - S[bottom+1][left] + S[top][left]`.
== why
O(rows × cols) once, then O(1) per question.
@end

@quiz Which of these can prefix sums handle well? All lists hold numbers.
+ Many range totals over sales records that are finished and won't change | Yes. Build once, answer each in O(1).
- Range totals where single values keep changing between questions | Each change would mean rebuilding up to n totals. A later lesson on range trees handles this.
- The largest value in any given range | A maximum can't be subtracted away.
+ For each item of a list, the product of all the other items, without dividing | Yes. Multiply a running product from the left by a running product from the right.
@end

@ask
? Why a separate `P[0] = 0`? It looks like waste.
Without it, a range starting at position 0 needs its own `if`. One extra cell removes the special case from every question.
? Does this work with decimals?
The method does, but floats round, so `P[r] - P[l]` can differ slightly from adding the items. For money, store whole cents.
? How is this different from a sliding window?
A window needs growing it to push the sum one way, so it needs values that aren't negative. Prefix sums with a dictionary don't care about signs, and use O(n) extra memory instead of O(1).
@end

@card Half-open range sum from prefix sums :: sum of a[l:r] = P[r] - P[l], with P[0] = 0.
@card Counting stretches with sum k: what goes in the dictionary at the start, and why? :: {0: 1}, the empty prefix, so stretches that start at position 0 count.
@card Difference array: how do you add v to positions l up to r, r not included? :: d[l] += v and d[r] -= v, then one running total at the end.
@card Why can prefix sums answer any range total but prefix maximums can't? :: Subtraction undoes addition. Nothing undoes a maximum.
