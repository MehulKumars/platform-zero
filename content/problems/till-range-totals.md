---
title: Takings between two hours
pattern: Prefix sums
level: 1
core: yes
lesson: dsa/prefix-sums
sig: takings(sales:int[], asks:int[][])->int[]
time: O(n + q)
space: O(n)
decoys: O(n · q), O(q log n), O(n²)
limits: up to 30,000 hours and 30,000 questions
---
A food kiosk notes its takings for each hour in `sales`. An hour with more refunds than sales is negative. The owner asks many questions of the form "how much from hour `first` to hour `last`?". Each question in `asks` is a pair `[first, last]`, counted from 0, with both hours **included** and `0 ≤ first ≤ last < len(sales)`. Return the answers in the order asked. With no questions, return `[]`.
== cases
[5, 8, -2, 6, 3], [[1, 3], [0, 0], [0, 4]] => [12, 5, 20]
[7], [[0, 0]] => [7]
[4, -9, 2], [[1, 2], [1, 2]] => [-7, -7]
[], [] => []
[1, 2, 3], [] => []
[0, 0, 0], [[0, 2]] => [0]
[2, 4, 6, 8], [[3, 3], [0, 2]] => [8, 12]
== notes
Hours 1 to 3 give 8 - 2 + 6 = 12, hour 0 gives 5, and the whole day gives 20.
One hour, asked once.
The same question twice gets the same answer, and a total can be below zero.
== hint
Two questions that cover almost the same hours add almost the same numbers. What could you work out once, before any question arrives?
== hint
The total from `first` to `last` is everything up to `last`, minus everything before `first`.
== hint
Build a list where entry `i` is the total of the first `i` hours, starting with 0. Each answer is then one subtraction.
== solution
def takings(sales, asks):
    before = [0]
    for amount in sales:
        before.append(before[-1] + amount)
    answers = []
    for first, last in asks:
        answers.append(before[last + 1] - before[first])
    return answers
== brute
def takings(sales, asks):
    return [sum(sales[i] for i in range(first, last + 1)) for first, last in asks]
== slow
def takings(sales, asks):
    return [sum(sales[first:last + 1]) for first, last in asks]
== wrong
def takings(sales, asks):
    before = [0]
    for amount in sales:
        before.append(before[-1] + amount)
    return [before[last] - before[first] for first, last in asks]
== gen
def gen(rng, n):
    sales = [rng.randint(-5, 9) for _ in range(n - 1)]
    asks = [sorted([rng.randrange(len(sales)), rng.randrange(len(sales))]) for _ in range(rng.randint(0, 5))] if sales else []
    return [sales, asks]
def big(rng): return [[rng.randint(-20, 100) for _ in range(30000)], [[0, 29999 - i % 3] for i in range(30000)]]
== approach
The first idea is to loop from `first` to `last` for each question and add. That's right, but questions overlap, so the same hours are added thousands of times: up to n · q additions.

Add each hour **once**, ahead of time. Let `before[i]` be the total of the first `i` hours. So `before[0]` is 0, and each next entry is the previous one plus one more hour.

Now `before[last + 1]` holds hours 0 to `last`. It includes everything you want, plus the hours before `first`. Those are exactly `before[first]`, so:

`total = before[last + 1] - before[first]`

1. Build `before` in one pass.
2. For each question, subtract two entries.

This works with negative hours too, because nothing depends on the totals rising, only on the unwanted part cancelling.

Building the list costs O(n) and each question O(1), so O(n + q) time. The list has n + 1 entries, so O(n) space, not counting the answers. You pay memory once so that every later question is cheap.
== pitfalls
Using `before[last]` leaves out the last hour: `[7]` with `[0, 0]` must give 7, not 0.
Without the extra 0 at the front, a question starting at hour 0 needs a special case, and `before[-1]` silently reads the last entry in Python.
Subtracting `before[first + 1]` also drops the first hour of the range.
== follow
The kiosk may now **correct** an hour's takings between questions.
With prefix sums, one correction changes every later entry, which is O(n). A Fenwick tree (also called a binary indexed tree) stores totals of blocks whose sizes are powers of two, so both a correction and a question cost O(log n).
== draw
sales = [5, 8, -2, 6, 3]; asks = [[1, 3], [0, 0], [0, 4]]; before = [0]; answers = []
show(2, array(sales, name="sales"), array(before, name="before"), note="`before[i]` will mean the total of the first i hours. The total of no hours is 0.")
for i, a in enumerate(sales):
    q = ("What goes into before next?", [str(before[-1] + a), str(sales[i - 1] + a)]) if i == 2 else None
    if q: show(3, array(sales, name="sales", hi=i), array(before, name="before", hi=len(before) - 1), note=f"The next hour took {a}.", ask=q)
    before.append(before[-1] + a)
    show(4, array(sales, name="sales", hi=i), array(before, name="before", hi=len(before) - 1), note=f"{before[-2]} + {a} = {before[-1]}. One addition extends the total by one hour.")
for n, (first, last) in enumerate(asks):
    q = ("Which two entries answer the next question, hours 0 to 0?", ["before[1] - before[0]", "before[0] - before[0]"]) if n == 0 else None
    r = before[last + 1] - before[first]; answers.append(r)
    show(7, array(sales, name="sales", window=(first, last)), array(before, name="before", hi=[first, last + 1]), vars(answers=answers), note=f"Hours {first} to {last}: before[{last + 1}] - before[{first}] = {before[last + 1]} - {before[first]} = {r}. The hours ahead of the range are in both entries and cancel.", ask=q)
show(8, array(before, name="before"), vars(answers=answers), note="Each question cost one subtraction, however many hours it covered.")
