---
title: For loops
goal: Repeat work over a sequence and build an answer as you go.
min: 28
needs: py/decisions, py/strings
---
@predict py How many lines will appear, and what's on them?
for n in range(1, 4):
    print(n * n)
== options
1\n4\n9
1\n4\n9\n16
0\n1\n4\n9
== output
1
4
9
== why
Three lines. `range(1, 4)` gives 1, 2 and 3, and stops **before** 4.
@end

Without a loop, ten students' marks need ten `print` lines, and a thousand need a thousand. A `for` loop says it once: take each item, one after another, and run the same block with it.

```py
for letter in "cat":
    print(letter)
```

This prints `c`, `a` and `t`. The block is indented, like the block of an `if`.

@rule How a for loop runs
`for name in sequence:`

1. Python works out the sequence once, before the first round.
2. It binds `name` to the first item and runs the block.
3. It binds `name` to the next item and runs the block again, until no items are left.
4. Then it carries on with the first line after the block.

If there are no items, the block runs zero times. After the loop, `name` still refers to the last item. It doesn't disappear.
@end

A sequence can be a string, or a **list**, which is several values in square brackets such as `[4, 9, 2]`. Lists get their own lesson later. For now you only need to write one out and loop over it. Just as with strings, `len(marks)` counts the items and `marks[0]` is the first.

## range makes the numbers

`range` produces a run of whole numbers without you typing them.

@rule The three forms of range
| Written | Gives | |
|---|---|---|
| `range(5)` | 0, 1, 2, 3, 4 | starts at 0 |
| `range(2, 6)` | 2, 3, 4, 5 | from start, up to but not including stop |
| `range(10, 3, -2)` | 10, 8, 6, 4 | a third number is the step, and a negative one counts down |

The stop is **never** included. A step of 0 is an error. If the start is already past the stop for that step, such as `range(5, 2)`, you get no numbers at all.
@end

@predict py Here `end=" "` makes print finish with a space instead of a new line. What appears?
for i in range(4):
    print(i, end=" ")
print()
for i in range(8, 2, -3):
    print(i, end=" ")
print()
for i in range(3, 3):
    print(i)
print("end", i)
== why
The empty `print()` ends each line, so that what comes next starts on a new one.
== step 1
| i = 3
`range(4)` is 0, 1, 2, 3. Four numbers, and 4 isn't one of them.
== step 4
| i = 5
From 8, step by minus 3: 8, then 5. The next would be 2, which is the stop, so it's left out.
== step 7
From 3 up to but not including 3 is nothing. The block never runs.
== step 9
`i` was last bound by the second loop, to 5. The third loop never bound it, so it still says 5.
== output
0 1 2 3
8 5
end 5
@end

@why Why the stop is left out
It makes the arithmetic of ranges come out clean. With a step of 1, the number of items is `stop - start`, so `range(2, 6)` has 4 and `range(n)` has exactly `n`. Two ranges that share an end point, `range(0, 3)` and `range(3, 7)`, fit together with no gap and nothing counted twice. The price is that you have to write one more than the last number you want: `range(1, 11)` for 1 to 10.
@end

@fill py
Fill the blanks to print the countdown `10 8 6 4 2`, one number per line.
== code
for n in range([[10]], [[0||1]], [[-2]]):
    print(n)
== output
10
8
6
4
2
== why
To include 2, the stop has to be past it: 0 or 1. The step is negative because the numbers go down.
@end

## Building an answer as you go

Most useful loops follow one shape: **start with an answer, improve it each round, use it after the loop.** The name holding the answer so far is called an **accumulator**.

```py
total = 0                 # sum
for price in [30, 45, 10]:
    total += price

count = 0                 # how many pass a test
for letter in "banana":
    if letter == "a":
        count += 1

word = ""                 # build a string
for letter in "stop":
    word = letter + word  # ends up as "pots"
```

The starting value goes **before** the loop. Put it inside and it's reset every round.

Finding the biggest item is the same shape, with one trap in the starting value.

@walk py A running maximum
== code
temps = [-7, -3, -9]
best = temps[0]
for t in temps:
    if t > best:
        best = t
print(best)
== step 1 2
| temps = [-7, -3, -9]
| best = -7
The first item is the best seen so far.
== step 3
| t = -7
`-7 > -7` is false, so nothing changes.
== step 3
| t = -3
| ask: Will best change? :: yes, to -3 | no, -7 is bigger | yes, to 0
The second round compares -3 with the best so far.
== step 5
| best = -3
`-3 > -7`, so -3 is the new best.
== step 3
| t = -9
`-9 > -3` is false.
== step 6
| out: -3
Starting with `best = 0` would have printed 0, a temperature that isn't in the list. No item here ever beats 0.
@end

@code py Longest streak
`days` is a list of `True` and `False`, one for each day, saying whether you practised. Return the length of the longest run of `True`. Press **Step through** after running to watch your two numbers change.
== starter
def longest_streak(days):
    best = 0
    current = 0
    # walk through the days, updating both
    return best
== solution
def longest_streak(days):
    best = 0
    current = 0
    for done in days:
        if done:
            current += 1
            if current > best:
                best = current
        else:
            current = 0
    return best
== tests
check("a streak in the middle", longest_streak([False, True, True, False, True]), 2)
check("a streak that reaches the end", longest_streak([True, False, True, True, True]), 3)
check("the first streak is the longest", longest_streak([True, True, True, False, True]), 3)
check("no days at all", longest_streak([]), 0)
check("never practised", longest_streak([False, False]), 0)
== wrong
def longest_streak(days):
    best = 0
    current = 0
    for done in days:
        if done:
            current += 1
        else:
            if current > best:
                best = current
            current = 0
    return best
== wrong
def longest_streak(days):
    best = 0
    for done in days:
        if done:
            best += 1
    return best
== hint
On a `True` day the current run grows by one. On a `False` day it goes back to zero.
== hint
Compare `current` with `best` every time `current` grows. If you only do it when a run ends, you'll miss a run that reaches the last day.
== why
You need two accumulators: the run you're in, and the best run so far. One of them gets reset and the other never does.
@end

## Positions, and two lists at once

Loop over the values themselves. You rarely need their positions. When you do, `enumerate` hands you both, and `zip` walks two sequences side by side.

```py
for place, name in enumerate(["Ira", "Dev"], start=1):
    print(place, name)             # 1 Ira, then 2 Dev

for name, score in zip(["Ira", "Dev"], [71, 64]):
    print(name, score)             # Ira 71, then Dev 64
```

Each round gives a pair, and the two names before `in` take one part each. `zip` stops when the **shorter** sequence runs out, so the extra items of the longer one are dropped without any error. Write `zip(a, b, strict=True)` if different lengths should be an error.

## Changing the loop name

@predict py
for n in range(3):
    print(n)
    n = 10
print("after", n)
== options
0\n1\n2\nafter 10
0\nafter 10
0\n11\n12\nafter 13
== output
0
1
2
after 10
== why
The loop doesn't work out the next number from `n`. It keeps its own place in the range and **binds** `n` afresh each round, overwriting whatever you put there. After the last round nothing overwrites it, so 10 survives.
@end

## Loops inside loops

The inner loop runs **in full** for every single round of the outer one.

@walk py Counting a 3 by 4 grid
== code
count = 0
for row in range(3):
    for col in range(4):
        count += 1
print(count)
== step 1
| count = 0
The counter starts before both loops.
== step 2
| row = 0
The outer loop starts its first round.
== step 3 4
| col = 3
| count = 4
The inner loop goes through 0, 1, 2 and 3 while `row` stays 0.
== step 3 4
| row = 1
| col = 3
| count = 8
| ask: What will count be at the very end? :: 12 | 7 | 16
The inner loop starts again from 0, and does four more.
== step 3 4
| row = 2
| count = 12
The last round of the outer loop adds four more.
== step 5
| out: 12
3 rounds times 4 rounds is 12. With 1,000 items in each it would be a million, which is why nested loops are where programs get slow.
@end

@code py A triangle of stars
`triangle(n)` should print `n` lines: one star, then two, up to `n`. For 3:

```text
*
**
***
```

For 0 it prints nothing. The `def` line lets the tests call your code with different sizes.
== starter
def triangle(n):
    pass

triangle(3)
== solution
def triangle(n):
    for width in range(1, n + 1):
        print("*" * width)

triangle(3)
== tests
_start = len(out().splitlines())
triangle(4)
check("triangle(4)", out().splitlines()[_start:], ["*", "**", "***", "****"])
_start = len(out().splitlines())
triangle(1)
check("triangle(1)", out().splitlines()[_start:], ["*"])
_start = len(out().splitlines())
triangle(0)
check("triangle(0) prints nothing", out().splitlines()[_start:], [])
== wrong
def triangle(n):
    for width in range(n):
        print("*" * width)

triangle(3)
== hint
Each line is a string repeated: what does `"*" * 3` give?
== hint
The widths are 1, 2, up to `n`. Which `range` gives exactly those?
== why
`range(n)` starts at 0, so the first line would be empty and the widest would be one short. `range(1, n + 1)` says "1 to n".
@end

@code py Sum of the multiples
Return the sum of every number **below** `limit` that divides by 3 or by 5. Below 10 those are 3, 5, 6 and 9, which add to 23. A number that divides by both, such as 15, counts once.
== starter
def multiples_sum(limit):
    total = 0
    return total
== solution
def multiples_sum(limit):
    total = 0
    for n in range(limit):
        if n % 3 == 0 or n % 5 == 0:
            total += n
    return total
== tests
check("below 10", multiples_sum(10), 23)
check("below 3", multiples_sum(3), 0)
check("5 itself is not below 5", multiples_sum(5), 3)
check("below 16 counts 15 once", multiples_sum(16), 60)
check("below 1000", multiples_sum(1000), 233168)
== wrong
def multiples_sum(limit):
    total = 0
    for n in range(limit):
        if n % 3 == 0:
            total += n
        if n % 5 == 0:
            total += n
    return total
== wrong
def multiples_sum(limit):
    total = 0
    for n in range(limit + 1):
        if n % 3 == 0 or n % 5 == 0:
            total += n
    return total
== hint
Loop over every number below the limit and test each one with `%`.
== why
One `if` with `or` adds each number at most once. Two separate `if`s add 15 twice.
@end

@code py Every pair that makes the target
`nums` is a list of different whole numbers. Print each pair that adds up to `target`, one per line, as `a + b`, with `a` the one that comes earlier in the list. Each pair appears **once**, and a number can't pair with itself.

For `pairs([2, 8, 5, 3, 7], 10)` the lines are `2 + 8` and then `3 + 7`. Keep the order in which the first number of each pair appears.
== starter
def pairs(nums, target):
    pass

pairs([2, 8, 5, 3, 7], 10)
== solution
def pairs(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                print(f"{nums[i]} + {nums[j]}")

pairs([2, 8, 5, 3, 7], 10)
== tests
_start = len(out().splitlines())
pairs([2, 8, 5, 3, 7], 10)
check("two pairs, and 5 does not pair with itself", out().splitlines()[_start:], ["2 + 8", "3 + 7"])
_start = len(out().splitlines())
pairs([9, 1, 4, 6], 10)
check("earlier number first", out().splitlines()[_start:], ["9 + 1", "4 + 6"])
_start = len(out().splitlines())
pairs([1, 2, 3], 100)
check("no pairs", out().splitlines()[_start:], [])
_start = len(out().splitlines())
pairs([], 0)
check("empty list", out().splitlines()[_start:], [])
== wrong
def pairs(nums, target):
    for a in nums:
        for b in nums:
            if a + b == target:
                print(f"{a} + {b}")

pairs([2, 8, 5, 3, 7], 10)
== wrong
def pairs(nums, target):
    for i in range(len(nums)):
        for j in range(i, len(nums)):
            if nums[i] + nums[j] == target:
                print(f"{nums[i]} + {nums[j]}")

pairs([2, 8, 5, 3, 7], 10)
== hint
Two loops over the whole list try every pair twice, once in each order, and also pair each number with itself. How can the inner loop look only at what comes **after** the outer one?
== hint
Loop over positions: `for i in range(len(nums))`. Then `nums[i]` is the number at position `i`.
== hint
Start the inner loop at `i + 1`: `for j in range(i + 1, len(nums))`.
== why
Here positions are worth having. Starting `j` at `i + 1` means every pair of positions is visited exactly once, with the earlier one first. When `i` is the last position, the inner range is empty and does nothing.
@end

@deep The loop asks the thing for its items
`for` doesn't count positions itself. It asks the value on its right to hand over one item at a time until it says there are no more. Python added this shared way of asking in version 2.2 ([PEP 234](https://peps.python.org/pep-0234/)). That's why one kind of loop works on text, lists, ranges, files, and types you'll write yourself.

It's also why a `range` of a billion numbers takes hardly any memory: it stores only start, stop and step, and works out each number when asked. One warning that follows: don't add or remove items in a list while you're looping over it. The loop keeps its own place, so it'll skip items or see some twice.
@end

@ask
? What if I only want something done five times?
`for _ in range(5):`. The name `_` is an ordinary name that people use to say "I won't read this".
? Can I loop over a number, as in `for i in 5`?
No. A number isn't a sequence, and Python raises a `TypeError`. Write `range(5)`.
? How do I leave a loop early?
With `break`, or with `return` inside a function. The next lesson covers `break`.
@end

@card How many times does <code>for i in range(2, 7)</code> run? :: Five: 2, 3, 4, 5, 6. The stop is left out, so the count is stop minus start.
@card What is the shape of an accumulating loop? :: Set the starting value before the loop, update it inside, use it after.
@card Why is 0 a bad starting value for a maximum? :: If every item is negative, none beats 0, and the answer isn't even in the data. Start with the first item.
@card What does <code>zip</code> do when lengths differ? :: It stops at the shortest, unless you pass <code>strict=True</code>, which raises an error.
