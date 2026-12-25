---
title: Counting work from code
goal: Work out time and extra space from code, one line at a time.
min: 28
needs: dsa/attack
---
In the last lesson a limit of 5,000 allowed "about n² steps". To use that, you have to look at code and say how many steps it takes. Seconds are no help, because they change from one computer to the next. The count of steps, written in terms of the input size `n`, stays the same everywhere.

@predict py Count before you run it. How many times does the inner line run?
n = 100
count = 0
for i in range(n):
    for j in range(i + 1, n):
        count += 1
print(count)
== options
10000
4950
5050
100
== output
4950
== why
The inner loop doesn't run 100 times each round. When `i` is 0, `j` goes from 1 to 99, which is 99 runs. When `i` is 1 there are 98, and so on down to 0. The total is 99 + 98 + ... + 1 + 0 = 4950.
@end

## Where 4950 comes from

Draw every pair `(i, j)` as a square in a grid. The inner line runs once for each square where `j` is larger than `i`.

@viz The pairs fill a triangle
Each filled square is one run of the inner line.
== code
for i in range(n):
    for j in range(i + 1, n):
        count += 1
== draw
n, count, seen = 6, 0, []
board = lambda hi=(): grid([["" for j in range(n)] for i in range(n)], ok=seen, hi=list(hi), dim=[(i, j) for i in range(n) for j in range(n) if j <= i], row_names=[f"i={i}" for i in range(n)], col_names=list(range(n)))
show(1, board(), vars(n=n, count=count), note="There are 6 × 6 = 36 squares. The grey ones have `j <= i`, and the code never visits them.")
for i in range(n):
    row = [(i, j) for j in range(i + 1, n)]
    count += len(row)
    extra = {}
    if i == 1:
        extra = dict(ask=("Row 0 got 5 runs. How many does row 1 get?", ["4", "5", "6"]))
        show(2, board(), vars(i=i, count=count - len(row)), note="Now `i` is 1, so `j` starts at 2.", **extra)
    seen += row
    show(3, board(row), vars(i=i, inner_runs=len(row), count=count), note=f"With `i = {i}`, `j` runs from {i + 1} to {n - 1}: {len(row)} runs." if row else f"With `i = {i}`, `range({n}, {n})` is empty, so nothing runs.")
show(3, board(), vars(count=count, formula=f"(6*6 - 6) / 2 = {(n * n - n) // 2}"), note="36 squares, minus 6 on the diagonal, leaves 30. The half above the diagonal and the half below are the same size, so the code visits 15.")
@end

The picture works for any `n`. The grid has \(n^2\) squares and `n` of them are on the diagonal. The rest split into two equal halves, so the loop runs \(\frac{n(n-1)}{2}\) times. For `n = 100` that's 100 × 99 / 2 = 4950.

## Keep the part that grows fastest

\(\frac{n(n-1)}{2}\) is \(\frac{n^2}{2} - \frac{n}{2}\). At `n = 1000` the first part is 500,000 and the second is 500. The first part decides the size of the answer. And whatever the `1/2` in front does, ten times more input gives about a hundred times more work. So we write \(O(n^2)\), read "order n squared".

@rule Counting steps
1. A **basic step** is one that takes about the same time however big the input is: arithmetic, a comparison, reading `a[i]`, adding to a list's end.
2. Statements one after another **add**: a loop of `n`, then a loop of `m`, is `n + m`.
3. A loop **multiplies** the cost of its body by the number of rounds. Nested loops over `n` and `m` cost `n × m`.
4. A counter that is **halved or doubled** each round gives about \(\log_2 n\) rounds.
5. At the end, keep the fastest-growing term and drop constant factors: `3n² + 10n + 50` is \(O(n^2)\).
6. Give each independent input its own letter. `n` names and `m` banned words is \(O(n + m)\) or \(O(n \times m)\), never \(O(n^2)\).
@end

\(O\) is an upper bound: the work grows **no faster** than this. Say which case you mean. A loop that stops at the first match takes one step if you're lucky (the best case) and `n` if the item is last or missing (the worst case). When nobody says, people mean the worst case.

Here are three loops counted row by row for `n = 4`, `m = 3`. In each, the last total is what you're after.

| `i` | `for j in range(m)` runs, total | `for j in range(i)` runs, total | `for j in range(10)` runs, total |
|---|---|---|---|
| 0 | 3, total 3 | 0, total 0 | 10, total 10 |
| 1 | 3, total 6 | 1, total 1 | 10, total 20 |
| 2 | 3, total 9 | 2, total 3 | 10, total 30 |
| 3 | 3, total 12 | 3, total 6 | 10, total 40 |
| in general | \(n \times m\) | \(n(n-1)/2\), so \(O(n^2)\) | \(10n\), so \(O(n)\) |

The third column has two loops, one inside the other, and it's linear, because the inner one does the same 10 rounds however large `n` gets. Count rounds, not loops.

@sim growth
Drag the slider and compare the four curves. Find the size where \(n^2\) passes one second.
== why
At 10 items everything is instant. At 100,000 items, \(n^2\) is ten billion steps while \(n \log n\) is under two million.
@end

## Halving and doubling

@fill py Make this count how many times 1000 can be halved (rounding down) before it reaches 1
== code
n = 1000
steps = 0
while n > [[1]]:
    n = n [[// 2||//2]]
    steps += 1
print(steps)
== output
9
== why
1000, 500, 250, 125, 62, 31, 15, 7, 3, 1: nine halvings. A million takes 19 and a billion 29. That's \(\log_2 n\), rounded down, and it's why halving methods barely notice the size of the input.
@end

Doubling hides a surprise when there's a loop inside it. The outer loop below runs \(\log_2 n\) times and the inner one can run up to `n` times, so multiplying gives \(n \log n\). Count more carefully.

@viz All the small rounds together are smaller than twice the last one
Each bar is one run of the inner loop.
== code
size = 1
while size <= n:
    for k in range(size):
        work()
    size *= 2
== draw
n, size, sizes, total = 16, 1, [], 0
def bars(): return plot(bars=[(f"size {s}", s, "hi" if s == sizes[-1] else "ok") for s in sizes] or [("", 0)], box=(0, 1, 0, 17), y="inner rounds")
while size <= n:
    sizes.append(size); total += size
    extra = {}
    if size == 8:
        extra = dict(ask=("The total so far is 1 + 2 + 4 = 7. The next round has size 8. How does 7 compare with 8?", ["it's one less than 8", "it's far more than 8", "they're equal"]))
        show(2, plot(bars=[(f"size {s}", s, "ok") for s in sizes[:-1]], box=(0, 1, 0, 17), y="inner rounds"), vars(total=total - size), note="Three rounds are done.", **extra)
    show(3, bars(), vars(size=size, total=total), note=f"This round costs {size}. All rounds before it cost {total - size} together, one less than {size}.")
    size *= 2
show(5, bars(), vars(n=n, total=total), note=f"The total is {total}, which is less than 2 × {n}. So the whole double loop is O(n).")
@end

Why is it always one less? Start with 1 round in total, which is one less than 2. Adding the next size, 2, gives 3, one less than 4. Each time, you add a number to "that number minus 1", and get "twice that number minus 1". So when `n` is a power of 2, \(1 + 2 + 4 + \dots + n = 2n - 1\). For other `n` the total is still under \(2n\), and the loop is \(O(n)\). The rule "loops multiply" assumes every round costs the same. When the rounds differ, add them up.

## Loops you can't see

One line can contain a whole loop.

| Line | Cost | Why |
|---|---|---|
| `x in some_list` | \(O(n)\) | compares item by item |
| `x in some_set` or `some_dict` | \(O(1)\) on average | jumps to it (lesson 4 shows how) |
| `a[2:]`, `a + b` | the length copied | builds a new list |
| `sum(a)`, `min(a)`, `max(a)`, `a.count(x)` | \(O(n)\) | reads every item |
| `a.insert(0, x)`, `a.pop(0)` | \(O(n)\) | moves every other item (lesson 3) |
| `s = s + c` | the length of `s` | strings can't change, so a new one is built |

The last row matters in loops. Adding one letter at a time copies 0 letters, then 1, then 2, up to `n - 1`: the triangle again, \(O(n^2)\). CPython, the usual Python, can sometimes extend the string in place and hide this, but the language doesn't promise it. Collect the pieces in a list and call `''.join(pieces)` once, which is \(O(n)\) in total.

@spot py This builds the list of people who signed up twice. Which line makes it quadratic?
== code
def repeats(emails):
    seen = []  ~~ creating an empty list costs one step
    again = set()  ~~ a set is the right tool here
    for email in emails:  ~~ one pass, which is what we want
        if email in seen:  #!!
            again.add(email)  ~~ adding to a set is one step on average
        else:
            seen.append(email)  ~~ adding at the end of a list is one step on average
    return again
== why
`email in seen` walks the whole list, and `seen` can grow to `n` items. Making `seen = set()` (and using `add`) turns each check into one step.
@end

@sort What is each piece of code's time, for an input of size n?
== buckets
O(1)
O(log n)
O(n)
O(n²)
== items
1 `a[len(a) // 2]` | Python computes the position and reads it. No item is scanned.
1 `for i in range(1000): total += i` | 1000 rounds whatever `n` is, so it's a constant. Large, but it doesn't grow.
2 `while n > 0: n //= 10` | It removes a digit each round, so the rounds are the number of digits, which grows like a logarithm.
3 `if x in a_list:` | A hidden loop.
3 `for x in a: ...` followed by `for y in a: ...` | n + n = 2n, and the 2 is dropped.
4 `for x in a: if x in a[::-1]: ...` | Each round builds a reversed copy and searches it.
2 `i = 1` then `while i < n: i *= 3` | Tripling, so about log base 3 of `n` rounds. The base only changes a constant factor.
4 `for i in range(n): min(a[i:])` | `n`, then `n - 1`, and so on: the triangle.
== why
Two questions settle most lines: how many rounds, and what does each round cost, counting the hidden loops.
@end

## Extra space

**Extra space** is the memory your code asks for beyond the input. A few numbers are \(O(1)\). A set of up to `n` items is \(O(n)\). Memory that's freed and reused counts once, at its largest.

There's one kind you don't see. When a function calls itself (**recursion**), every unfinished call keeps its own variables until it returns. That pile of unfinished calls is the **call stack**, and its greatest depth is extra space too.

@quiz What extra space does this use? `def down(n): return 0 if n == 0 else 1 + down(n - 1)`
- O(1), it creates no list | No list, but when `down(0)` runs, `down(1)` up to `down(n)` are all still waiting for an answer.
+ O(n), for the calls waiting on the stack | Right: the depth of the recursion is `n`.
- O(n²), each call holds all the ones below | Each call holds only its own `n`. The calls sit side by side on the stack.
@end

@why Why drop the constants, when they're real
The notation is meant to compare **shapes**. A constant factor depends on the machine, the language and small choices in the code, and no constant rescues \(n^2\) from losing to \(n\) once the input is large enough. That's also the limit of the notation. For 20 items, a plain loop with \(O(n^2)\) can beat a clever \(O(n)\) method that does more work per step, and a built-in such as `sum` can beat your own loop of the same order many times over. Use the order to choose a method, and a timer to choose between two of the same order.
@end

@code py One pass for duplicates
`has_pair(xs)` says whether any two items are equal. It compares every pair. Make it \(O(n)\).
== starter
def has_pair(xs):
    for i in range(len(xs)):
        for j in range(i + 1, len(xs)):
            if xs[i] == xs[j]:
                return True
    return False
== solution
def has_pair(xs):
    seen = set()
    for x in xs:
        if x in seen:
            return True
        seen.add(x)
    return False
== tests
import random
random.seed(5)
class Ticket(int):
    used = 0
    def __eq__(self, o):
        Ticket.used += 1
        if Ticket.used > 20000: raise AssertionError("too many comparisons: this grows like n squared")
        return int(self) == int(o)
    def __lt__(self, o):
        Ticket.used += 1
        if Ticket.used > 4000: raise AssertionError("sorting costs n log n: aim for one pass")
        return int(self) < int(o)
    __hash__ = int.__hash__
check("has one", has_pair([3, 1, 3]), True)
check("has none", has_pair([1, 2, 3]), False)
check("empty", has_pair([]), False)
many = [Ticket(v) for v in random.sample(range(100000), 3000)]
Ticket.used = 0
check("3,000 different items in about one step each", has_pair(many), False)
== wrong
def has_pair(xs):
    seen = []
    for x in xs:
        if x in seen:
            return True
        seen.append(x)
    return False
== wrong
def has_pair(xs):
    xs = sorted(xs)
    return any(a == b for a, b in zip(xs, xs[1:]))
== hint
For each item you only need to know: have I seen it before? Which container answers that in one step?
== hint
Keep a set. Check the item against it, then add the item.
== why
Keeping `seen` as a list looks linear and isn't: `x in seen` is then a second loop. `len(set(xs)) < len(xs)` is also a correct \(O(n)\) answer. It uses \(O(n)\) extra space either way, which is the price of the speed.
@end

@code py Two hidden loops
`report(orders)` takes a list of `(customer, amount)` pairs and returns two lists: the customers in order of first appearance, and the running total after each order. It works, but it has to handle 200,000 orders. Rewrite it.
== starter
def report(orders):
    customers = []
    running = []
    for i, (name, amount) in enumerate(orders):
        if name not in customers:
            customers.append(name)
        running.append(sum(a for _, a in orders[:i + 1]))
    return customers, running
== solution
def report(orders):
    customers, running = [], []
    seen = set()
    total = 0
    for name, amount in orders:
        if name not in seen:
            seen.add(name)
            customers.append(name)
        total += amount
        running.append(total)
    return customers, running
== tests
class Work:
    used = 0
    @classmethod
    def add(cls):
        cls.used += 1
        if cls.used > 1500000: raise AssertionError("too slow: something here still grows like n squared")
class Name(str):
    def __eq__(self, o):
        Work.add()
        return str.__eq__(self, o)
    __hash__ = str.__hash__
class Amount(int):
    def __add__(self, o):
        Work.add()
        return int(self) + int(o)
    __radd__ = __add__
    def __iadd__(self, o): return self.__add__(o)
check("a small report", report([("ana", 5), ("bo", 2), ("ana", 1)]), (["ana", "bo"], [5, 7, 8]))
check("no orders", report([]), ([], []))
big = [(Name("c" + str(i % 50000)), Amount(1)) for i in range(200000)]
Work.used = 0
names, totals = report(big)
check("200,000 orders: the customers", (len(names), names[0], names[-1]), (50000, "c0", "c49999"))
check("200,000 orders: the running total", (totals[0], totals[-1]), (1, 200000))
== wrong
def report(orders):
    customers, running = [], []
    total = 0
    for name, amount in orders:
        if name not in customers:
            customers.append(name)
        total += amount
        running.append(total)
    return customers, running
== wrong
def report(orders):
    customers, running = [], []
    seen = set()
    for i, (name, amount) in enumerate(orders):
        if name not in seen:
            seen.add(name)
            customers.append(name)
        running.append(sum(a for _, a in orders[:i + 1]))
    return customers, running
== hint
There are two hidden loops, one on the `if` line and one on the `append` line. Fix both.
== hint
Keep a set of the names you've met, beside the list that keeps their order. Keep one running number for the total.
== why
Both fixes are the same idea: carry what you'll need forward and don't rebuild it from the start each round. The list stays for the order, the set answers "seen it?". Time goes from \(O(n^2)\) to \(O(n)\), with \(O(n)\) extra space.
@end

@deep Why the base of the logarithm doesn't matter
\(\log_3 n = \log_2 n \times \log_3 2\), and \(\log_3 2\) is a fixed number, about 0.63. So logarithms with different bases differ only by a constant factor, which \(O\) drops. That's why people write \(O(\log n)\) with no base.
@end

@ask
? Is O(2n) different from O(n)?
No. They name the same set of growth rates. Two passes over a list are still linear, and it's often clearer to write two plain loops than one crowded one.
? What if a loop's length depends on the data, not only on n?
Count the worst input of size `n`. A loop that stops early can still be forced to the end by an input with no match.
? Does the input count towards space?
Not towards **extra** space, which is what people usually mean. Say "extra space" so there's no doubt. A copy of the input, such as `a[:]` or `sorted(a)`, does count.
@end

@card A loop for j from i+1 to n sits inside a loop over i. What's the total? :: n(n-1)/2, which is O(n²).
@card An outer loop doubles a size up to n, an inner loop runs that many times. What's the total? :: Under 2n, so O(n). Add the rounds up, don't multiply.
@card What counts as extra space? :: Everything you allocate beyond the input, plus the deepest pile of unfinished recursive calls.
@card Why is building a string with s = s + c in a loop risky? :: Each + may copy the whole string, which adds up to O(n²). Collect pieces and join once.
