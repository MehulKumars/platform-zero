---
title: What operations cost
goal: Estimate how running time grows with the input, and fix the worst part.
min: 30
needs: py/toolbox, py/recursion
---
@predict py Count the steps, not the seconds
def all_pairs(n):
    steps = 0
    for i in range(n):
        for j in range(i + 1, n):
            steps += 1
    return steps

def halving(n):
    steps = 0
    while n > 1:
        n = n // 2
        steps += 1
    return steps

print(all_pairs(10), all_pairs(20))
print(halving(10), halving(20))
== options
45 190\n3 4
45 90\n3 6
100 400\n5 10
45 190\n5 10
== output
45 190
3 4
== why
The input doubled for both. One function did about four times the work, and the other did one step more.
== step 3 4
| n = 10
For each `i`, the inner loop visits only the items after it: 9, then 8, down to 0.
== step 5
| all_pairs(10) = 45
9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 45.
== step 5
| all_pairs(20) = 190
19 + 18 + down to 1 = 190, a little over four times as much.
== step 11 12
| halving(10) = 3
10 becomes 5, then 2, then 1.
== step 11 12
| halving(20) = 4
20 becomes 10, then the same three steps follow. Doubling the input added one.
@end

A program that's quick on your 20 test items can take hours on a million real ones. You can see that coming without running it, by asking one question: **when the input gets bigger, how does the number of steps grow?**

A **step** here is any piece of work that takes about the same time however big the input is: one comparison, one addition, one item moved. `n` stands for the size of the input, such as the length of a list.

## Big O keeps the shape

`all_pairs(n)` does exactly `n*n/2 - n/2` steps. For large `n` the `n*n` part is nearly all of it, and the `/2` doesn't change how it grows: ten times the input still means about a hundred times the work. We write **O(n²)**, said "order n squared". This is **big O** notation.

@rule How to work out the big O
1. Count steps as a function of the input size.
2. Keep only the fastest-growing term: `3n + 20` becomes `n`, and `n² + n` becomes `n²`.
3. Drop the number in front: `n²/2` becomes `n²`.
4. Work done **one after another adds**, and then rule 2 applies: an O(n) loop followed by an O(n²) loop is O(n²).
5. Work done **inside a loop multiplies**: an O(n) operation inside a loop of `n` rounds is O(n²).
6. Unless someone says otherwise, take the worst input of each size.
@end

| Big O | Said | When n doubles | A common cause |
|---|---|---|---|
| O(1) | constant | no change | indexing a list, a dictionary lookup |
| O(log n) | logarithmic | one step more | halving, as `bisect` does |
| O(n) | linear | twice the work | one loop over the items |
| O(n log n) | "n log n" | a bit over twice | sorting |
| O(n²) | quadratic | four times | a loop inside a loop |
| O(2ⁿ) | exponential | the work is squared | trying every subset |

`log n` here means how many times you can halve `n` before reaching 1. It's about 10 for a thousand and 20 for a million.

The last row is different in kind. There are 2ⁿ subsets of `n` items, so **one** extra item doubles the work. Plain recursive Fibonacci from the recursion lesson grows in this exponential way too.

@sim growth
Move the slider and compare the bars. Find a size where n² is already a thousand times n, then drag to the far end.
== why
They differ by a factor of exactly `n`, so that's at 1,000 items. Past a few thousand, the shape of the curve matters far more than how fast your computer is.
@end

## What Python's own operations cost

One line of Python can hide a whole loop. These are the costs in the standard Python, for a container holding `n` items.

@rule Costs you need to know
| Operation | Cost | Why |
|---|---|---|
| `xs[i]`, `xs[i] = v`, `len(xs)` | O(1) | the position is calculated, and the length is stored |
| `xs.append(v)`, `xs.pop()` | O(1) amortised | only the end changes |
| `xs.insert(0, v)`, `xs.pop(0)` | O(n) | every other item moves over |
| `v in xs`, `xs.count(v)`, `min(xs)`, `sum(xs)` | O(n) | they look at item after item |
| `xs[a:b]` | O(k), for k items copied | a slice is a new list |
| `sorted(xs)`, `xs.sort()` | O(n log n) | at worst; already sorted input is O(n) |
| `v in s`, `d[k]`, `s.add(v)` | O(1) on average, O(n) at worst | hashing jumps to the place |
| `text + more` | O(length of both) | a new string is built |
@end

**Amortised** means averaged over many calls. A list keeps some spare room at the end. When the room runs out, one `append` has to copy everything, but it then makes so much new room that the copies, shared out over all the appends, come to a constant each.

A dictionary reaches O(n) only when many keys get the same hash. Ordinary data doesn't do that, so people plan with O(1).

The string row matters in loops. Adding a piece to a growing string can copy everything so far, each round, which is quadratic. Collect the pieces in a list and finish with `"".join(parts)`.

@sort What does each line cost, for n items?
== buckets
O(1)
O(log n)
O(n)
O(n²)
== items
1 `prices[len(prices) // 2]` | Both `len` and indexing are calculated, not searched.
3 `if code in codes_list:` | It may have to compare with every item.
1 `if code in codes_set:` | Hashing goes to the place directly, on average.
2 `bisect.bisect_left(sorted_prices, 500)` | Each check throws away half of what's left.
3 `queue.pop(0)` on a list | Every remaining item moves one place.
4 `[x for x in a if x in b]`, both lists of length n | The second `in` is a loop, run n times.
3 `total = sum(xs); top = max(xs)` | Two passes, one after the other: 2n, and the 2 is dropped.
4 `for x in xs: xs_so_far = xs[:]` | Each round copies all n items.
== why
Look for loops you can't see: `in` on a list, `pop(0)`, a slice, `sum`.
@end

## One job, three costs

Does a list contain the same value twice?

@walk py The duplicate check, for 10,000 different values
No duplicate is the worst case, because nothing lets a function stop early.
== code
def by_pairs(xs):
    for i in range(len(xs)):
        for j in range(i + 1, len(xs)):
            if xs[i] == xs[j]:
                return True
    return False

def by_sorting(xs):
    s = sorted(xs)
    return any(a == b for a, b in zip(s, s[1:]))

def by_set(xs):
    seen = set()
    for x in xs:
        if x in seen:
            return True
        seen.add(x)
    return False
== step 2 3 4
| n = 10000
| by_pairs = 49,995,000 comparisons
Every item is compared with every later one: n(n-1)/2. A loop in a loop, so O(n²).
== step 9
| ask: Sorting takes about n × log n steps, and log n is about 13 here. Roughly how many is that? :: 130,000 | 13 million | 10,013
`by_sorting` begins by sorting. Equal values will then be next to each other.
== step 9 10
| by_sorting = about 130,000 + 10,000 steps
10,000 × 13 for the sort, then one pass over neighbours. O(n log n) followed by O(n) is O(n log n).
== step 14 15 17
| by_set = 10,000 lookups
One pass. Each round does one lookup and one add, both O(1) on average, so O(n).
== step 13
| memory = a set of up to 10,000 items
The speed isn't free. The set uses O(n) extra memory, and `by_pairs` used none. `by_sorting` uses O(n) for its sorted copy.
@end

So `by_set` does thousands of times less work than `by_pairs` here. Memory is a cost too, and you count it the same way: how much **extra** space grows with `n`. Spending memory to save time is the most common trade there is.

@quiz For a list of 5 items, an O(n) function takes longer than an O(n²) one that does the same job. How can that be?
- It can't: O(n) is always faster | Big O says what happens as `n` grows. It says nothing about which is ahead at a particular small size.
+ The O(n) one has a larger fixed cost per step or for setting up | Right. Building a set and hashing 5 values can cost more than a handful of direct comparisons. At 5,000 items the order is the other way round.
- The computer runs small inputs in a different way | The same code runs. Only the balance between fixed costs and growing costs changes.
- The measurement must be wrong | It may well be right. Big O drops the constants, and at small sizes the constants are most of the time.
@end

@spot py This gets very slow on a long visit log. Which line is the cause?
== code
def regulars(visits):
    seen = []
    again = set()  ~~ a set, so adding to it is O(1)
    for name in visits:  ~~ one pass over the input has to happen
        if name in seen:  #!!
            again.add(name)
        seen.append(name)  ~~ appending to the end is O(1) amortised
    return sorted(again)  ~~ one O(n log n) sort, after the loop and not inside it
== why
`seen` is a list, so `in` walks through it, and it grows with every visit. That hidden loop inside the visible one makes the function O(n²). With `seen = set()` and `seen.add(name)` it's O(n log n), from the final sort.
@end

@why Why big O throws so much away
The number of seconds depends on the machine, the Python version and what else is running. Change any of them and the figure changes. The way the work grows stays the same, because it belongs to the method.

The price is that big O can't tell two O(n) functions apart, even if one is ten times faster. So you reason first, to rule out the wrong shape, and then measure.
@end

To measure, run the function on a large input and time it. `time.perf_counter()` reads a precise clock, and the `timeit` module repeats a snippet many times so that one unlucky run doesn't mislead you:

```py
import timeit

data = list(range(10_000))
print(timeit.timeit(lambda: by_set(data), number=100))   # seconds for 100 runs
```

Try two sizes. If ten times the input takes about a hundred times as long, you're looking at O(n²).

@code py Items in both orders
`in_both(a, b)` returns the values that appear in both lists, in the order they first appear in `a`, each once. The starter is correct, but it's O(n²). Make it O(n). The tests count comparisons, not seconds.
== starter
def in_both(a, b):
    result = []
    for x in a:
        if x in b and x not in result:
            result.append(x)
    return result
== solution
def in_both(a, b):
    wanted = set(b)
    result = []
    for x in a:
        if x in wanted:
            result.append(x)
            wanted.remove(x)
    return result
== tests
check("order of a, no repeats", in_both([3, 1, 3, 2, 5], [5, 3, 3, 9]), [3, 5])
check("nothing shared", in_both([1, 2], [3]), [])
class Item:
    compares = 0
    def __init__(self, v): self.v = v
    def __eq__(self, other): Item.compares += 1; return self.v == other.v
    def __hash__(self): return hash(self.v)
a = [Item(i) for i in range(600)]
b = [Item(i) for i in range(300, 900)]
got = in_both(a, b)
check("300 shared values found", [x.v for x in got], list(range(300, 600)))
check("comparisons grow in step with the input", Item.compares < 3000)
== wrong
def in_both(a, b):
    other = set(b)
    result = []
    for x in a:
        if x in other and x not in result:
            result.append(x)
    return result
== wrong
def in_both(a, b):
    return list(set(a) & set(b))
== hint
There are two hidden loops in the `if` line. Both are `in` on a list.
== hint
Make a set from `b` once, before the loop. How can you also avoid searching `result`?
== hint
Once a value has been taken, remove it from the set.
== why
Turning `b` into a set fixes only half: `x not in result` still walks a list that grows. `set(a) & set(b)` is O(n) but loses the order the task asked for.
@end

@code py The longest run of neighbours
Given whole numbers in any order, return the length of the longest run of consecutive values. In `[100, 4, 200, 1, 3, 2]` the run `1, 2, 3, 4` has length 4. Repeated numbers count once. Do it in O(n), so without sorting.
== starter
def longest_run(numbers):
    pass
== solution
def longest_run(numbers):
    present = set(numbers)
    best = 0
    for x in present:
        if x - 1 not in present:
            length = 1
            while x + length in present:
                length += 1
            best = max(best, length)
    return best
== tests
check("the example", longest_run([100, 4, 200, 1, 3, 2]), 4)
check("empty", longest_run([]), 0)
check("repeats count once", longest_run([1, 2, 2, 3]), 3)
check("negative numbers", longest_run([-1, 1, 0, 7]), 3)
class Num(int):
    compares = 0
    def __eq__(self, other): Num.compares += 1; return int(self) == int(other)
    def __lt__(self, other): Num.compares += 1; return int(self) < int(other)
    def __gt__(self, other): Num.compares += 1; return int(self) > int(other)
    __hash__ = int.__hash__
big = [Num((i * 733) % 1500) for i in range(1500)]
check("one run of 1500", longest_run(big), 1500)
check("work grows in step with the input", Num.compares < 7000)
import random
scattered = [Num(x) for x in random.Random(5).sample(range(10**9), 1500)]
Num.compares = 0
longest_run(scattered)
check("no sorting of scattered numbers", Num.compares < 5000)
== wrong
def longest_run(numbers):
    best = run = 0
    last = None
    for x in sorted(set(numbers)):
        run = run + 1 if last is not None and x == last + 1 else 1
        last = x
        best = max(best, run)
    return best
== wrong
def longest_run(numbers):
    present = set(numbers)
    best = 0
    for x in present:
        length = 1
        while x + length in present:
            length += 1
        best = max(best, length)
    return best
== hint
Asking "is `x + 1` there?" is cheap if the numbers are in a set.
== hint
If you walk upwards from every number, a long run gets walked again and again. Which numbers are worth starting from?
== hint
Start only where `x - 1` is **not** in the set: that's the first number of its run.
== why
There's a loop inside a loop, and it's still O(n). The `while` runs only from the start of a run, so each number is visited by it once over the whole job. Count how often the inner work happens in total, rather than counting indents.

The version that walks from every number is O(n²) on one long run.
@end

The Algorithms course builds on this: it's a set of patterns for turning a slow method into a fast one.

@ask
? Is one line one step?
No. `x in big_list`, `sorted(xs)`, `xs[:]` and `sum(xs)` are each one line and each do work that grows with the list.
? How fast is fast enough?
It depends on `n`. O(n²) on 100 items is nothing. On a million items it's a million million steps, which pure Python would grind through for hours.
? Do I count the cost of building the set?
Yes. Building it is O(n), once. That's why you build it before the loop: building it inside would make each round O(n).
? What if there are two inputs of different sizes?
Name both: looping over one for each item of the other is O(n × m).
@end

@card What does O(n) mean? :: The work grows in step with the input: twice the items, about twice the steps.
@card Cost of <code>x in</code> a list against a set? :: A list is O(n). A set is O(1) on average, O(n) at worst.
@card How do costs combine? :: One after another, add and keep the biggest. One inside another, multiply.
@card What is the cost of <code>list.pop(0)</code>, and what to use for a queue? :: O(n), because every item moves. Use <code>collections.deque</code> and <code>popleft()</code>.
