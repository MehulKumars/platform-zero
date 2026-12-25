---
title: Numbers and how expressions are worked out
goal: Work out any arithmetic in Python's order, and explain why 0.1 + 0.2 isn't 0.3.
min: 28
---
@predict py Three sums. The last one surprises almost everyone.
print(2 + 3 * 4)
print(10 / 2)
print(0.1 + 0.2)
== options
14\n5.0\n0.30000000000000004
20\n5\n0.3
14\n5\n0.3
14\n5.0\n0.3
== output
14
5.0
0.30000000000000004
== why
Multiplication goes before addition, `/` answers with a decimal point even when the division is exact, and the third line is not a mistake in Python. All three have exact rules, and this lesson gives you each one.
@end

## Two kinds of number

An `int` is a whole number. In Python it can be as long as you like: `2 ** 100` gives all 31 digits, exactly.

A `float` is a number with a decimal point, such as `2.5` or `5.0`. It takes a fixed amount of space, so it can only hold about 16 significant digits. When a sum mixes the two, the `int` is turned into a `float` first, and the answer is a `float`: `3 + 0.5` is `3.5`.

## The operators

An **operator** is a sign that takes values and produces a new one. Python's arithmetic operators are these.

| Operator | Meaning | Example |
|---|---|---|
| `+` `-` `*` | add, subtract, multiply | `6 * 7` is `42` |
| `/` | divide, always giving a `float` | `7 / 2` is `3.5` |
| `//` | divide and round **down** to a whole number | `7 // 2` is `3` |
| `%` | the remainder left over by `//` | `7 % 2` is `1` |
| `**` | to the power of | `2 ** 5` is `32` |

`//` and `%` answer two questions about sharing. With 17 sweets in bags of 5, `17 // 5` is the number of full bags, 3, and `17 % 5` is how many are left over, 2.

Dividing by zero with `/`, `//` or `%` stops the program with a `ZeroDivisionError`, because there's no number that could be the answer.

@rule The order Python works in
| Goes | Operators | Between equals |
|---|---|---|
| first | `( )` parentheses, inside out | |
| then | `**` | right to left |
| then | a minus sign in front of one value, as in `-x` | |
| then | `*` `/` `//` `%` | left to right |
| last | `+` `-` | left to right |

The values themselves are fetched from left to right. The table decides which **operator** acts on them first.
@end

@walk py One long expression
At each step, find the operator that ranks highest among those left.
== step
| expr: 2 + 3 * 4 ** 2 // 5
Four operators: `+`, `*`, `**` and `//`.
== step
| expr: 2 + 3 * «16» // 5
`**` ranks highest, so `4 ** 2` goes first and becomes 16.
== step
| ask: Which goes next? :: 3 * 16 | 16 // 5 | 2 + 3
| expr: 2 + «48» // 5
`*` and `//` have the same rank, so the left one goes first: 3 times 16.
== step
| expr: 2 + «9»
`48 // 5` is 9, because 5 fits into 48 nine whole times.
== step
| expr: «11»
The `+` was written first and happens last.
@end

Two rows of the table surprise people. `**` runs right to left, and it goes before a minus sign on its left.

@predict py Use the table, not your eye
print(2 ** 3 ** 2)
print(-2 ** 2)
print((-2) ** 2)
print(100 / 10 * 2)
== options
512\n-4\n4\n20.0
64\n4\n4\n5.0
512\n4\n4\n20.0
64\n-4\n4\n20.0
== output
512
-4
4
20.0
== why
`2 ** 3 ** 2` is `2 ** (3 ** 2)`, which is 2 to the 9th. `-2 ** 2` is `-(2 ** 2)`. `/` and `*` rank equally, so the left one goes first: `10.0 * 2`, and not `100 / 20`.
@end

@fill py Put an operator in each blank so both lines come out right. Use each of `//`, `%` and `**` once.
== code
print(2 [[**]] 4 [[%]] 5)
print(17 [[//]] 3 * 3)
== output
1
15
== why
`2 ** 4` is 16, and `16 % 5` is 1. On the second line `//` and `*` rank equally, so `17 // 3` gives 5 first, then `5 * 3` is 15.
@end

## Dividing negative numbers

`//` rounds **down**. On a number line, down means towards the left, towards smaller numbers. It does not mean "towards zero" or "cut off the decimals".

@walk text -7 // 2 and -7 % 2
== step
The real quotient is -7 divided by 2, which is -3.5. On the number line it sits between -4 and -3.

| row Number line: -4 | -3.5 | -3
== step
| ask: Which way does // go from -3.5? :: down to -4 | up to -3
| -7 // 2 = -4
Down means the smaller number, and -4 is smaller than -3.
== step
| -7 % 2 = 1
The remainder is whatever is needed to get back. 2 times -4 is -8, and from -8 to -7 you add 1.
== step
| check = -4 * 2 + 1, which is -7
Quotient times divisor plus remainder always rebuilds the number you started with.
@end

@rule // and % together
For whole numbers `a` and `b`, where `b` isn't 0:

1. `a // b` is the true quotient rounded down.
2. `a % b` is `a - (a // b) * b`.
3. So `a % b` is 0 or has the **same sign as `b`**. With a positive `b`, it's always from 0 up to `b - 1`.
@end

@why Why division is like this
In Python 2, `/` between two whole numbers threw away the fraction. A formula that worked with `2.5` gave a wrong answer, with no error, when someone passed in `2`. Python 3 made two operators: `/` always divides fully, and you write `//` when you want whole steps.

`//` rounds down so that `%` with a positive divisor never goes negative. That's what clocks need. If it's 10 o'clock, then 190 hours ago it was `(10 - 190) % 12`, which is 0, the 12 o'clock mark. A negative remainder would point at no hour at all.
@end

@predict py
print(-17 // 5, -17 % 5)
print(17 // -5, 17 % -5)
== options
-4 3\n-4 -3
-3 -2\n-3 2
-4 3\n-3 2
== output
-4 3
-4 -3
== why
Both true quotients are -3.4, and down from there is -4. The remainders then rebuild the number: -4 times 5 is -20, plus 3 gives -17. And -4 times -5 is 20, plus -3 gives 17. The remainder takes the sign of the divisor, the number after `%`.
@end

@code py Hours, minutes, seconds
A stopwatch gives a total number of seconds. Set `h`, `m` and `s` to the hours, leftover minutes and leftover seconds. For 3725 that's 1, 2 and 5. The check also tries other totals.
== starter
seconds = 3725

h = 0
m = 0
s = 0
print(h, m, s)
== solution
seconds = 3725

h = seconds // 3600
m = seconds % 3600 // 60
s = seconds % 60
print(h, m, s)
== tests
import re
def run(n):
    ns = {}
    exec(re.sub(r"(?m)^seconds\s*=.*$", f"seconds = {n}", src, count=1), ns)
    return (ns.get("h"), ns.get("m"), ns.get("s"))
check("3725 seconds", run(3725), (1, 2, 5))
check("59 seconds", run(59), (0, 0, 59))
check("exactly one hour", run(3600), (1, 0, 0))
check("86399 seconds", run(86399), (23, 59, 59))
== wrong
seconds = 3725
h = seconds // 3600
m = seconds // 60
s = seconds % 60
== wrong
seconds = 3725
h = seconds / 3600
m = seconds % 3600 / 60
s = seconds % 60
== hint
An hour is 3600 seconds. How many whole hours fit?
== hint
`seconds % 3600` is what's left after the hours are taken out. Count the minutes in that.
== why
`//` counts the whole units and `%` keeps what's left for the next smaller unit. This pair turns up with money, pages and grid positions.
@end

## Why 0.1 + 0.2 isn't 0.3

The hardware stores a `float` in binary, as a whole number multiplied or divided by 2 over and over. It has 53 binary digits to work with. One half and one quarter fit exactly. One tenth doesn't: in binary it goes on for ever, the way one third does in decimal (0.3333...). So Python stores the nearest fraction that fits.

`Decimal` can show you exactly what got stored. The line `from decimal import Decimal` fetches it from the collection of extra tools that comes with Python.

@walk py What is really in 0.1
== code
from decimal import Decimal
print(Decimal(0.1))
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
== step 2
| out: 0.1000000000000000055511151231257827021181583404541015625
The stored value is a tiny bit more than one tenth. Python normally prints the short form, `0.1`.
== step 3
| out: 0.30000000000000004
0.1 and 0.2 are both stored slightly off. Their sum lands on a different stored number from the one nearest to 0.3, so it prints differently.
== step 4
| ask: What does == say about the two? :: False | True
| out: False
`==` asks whether two values are equal. They differ far down, so the answer is `False`.
@end

This comes from the number format that processors use (the IEEE 754 standard), so JavaScript, Java and C give the same result. Two habits deal with it:

- To compare floats, ask whether they're **close**: `math.isclose(0.1 + 0.2, 0.3)` is `True` (after `import math`).
- For money, count in the smallest unit with an `int`: 4999 paise, not 49.99 rupees. Or use `Decimal("0.1")`, with quotes, which holds decimal digits exactly.

`round(x, 2)` rounds to 2 decimals, and `round(x)` to a whole number. It doesn't repair comparisons, and on an exact half it picks the **even** neighbour.

@predict py
print(round(2.5), round(3.5))
print(round(0.1, 2) + round(0.2, 2) == 0.3)
== output
2 4
False
== why
2.5 is exactly halfway, so it goes to the even number, 2, and 3.5 goes to 4. Always rounding halves up would push long totals upwards. On line 2, `round(0.1, 2)` gives back the same stored 0.1, so rounding the parts changes nothing.
@end

@code py Split the bill to the last paisa
Friends share a bill, given in paise as a whole number. Everyone pays the same, except that the paise left over are added to **one** person's share, so the parts add up to the bill exactly. Set `each` to what most people pay and `first` to what that one person pays, both as `int`.
== starter
bill = 100000
people = 3

each = bill / people
first = each
print(each, first)
== solution
bill = 100000
people = 3

each = bill // people
first = each + bill % people
print(each, first)
== tests
import re
def run(b, p):
    ns = {}
    code = re.sub(r"(?m)^bill\s*=.*$", f"bill = {b}", src, count=1)
    exec(re.sub(r"(?m)^people\s*=.*$", f"people = {p}", code, count=1), ns)
    e, f = ns.get("each"), ns.get("first")
    return (e, f, type(e).__name__, type(f).__name__)
check("100000 paise between 3", run(100000, 3), (33333, 33334, "int", "int"))
check("an even split", run(9000, 4), (2250, 2250, "int", "int"))
check("100 paise between 7", run(100, 7), (14, 16, "int", "int"))
check("200 paise between 3", run(200, 3), (66, 68, "int", "int"))
== wrong
bill = 100000
people = 3
each = bill // people
first = each
== wrong
bill = 100000
people = 3
each = round(bill / people)
first = bill - each * (people - 1)
== hint
Which operator gives a whole share, and which gives what's left over?
== hint
`bill // people` for the share. Add `bill % people` to one of them.
== why
`(people - 1) * each + first` is `people * (bill // people) + bill % people`, which is the bill, by the rule for `//` and `%`. No paisa is lost, because no float was ever involved.
@end

@code py Which day will it be?
Number the weekdays 1 to 7, with Monday as 1. Today is day `today`. Set `day` to the weekday number `n` days from now, where `n` may be negative (days ago). Then set `week` to how many weeks away that day's week is: 0 for this week, 1 for next week, -1 for last week. Weeks start on Monday.
== starter
today = 3
n = -5

day = today + n
week = 0
print(day, week)
== solution
today = 3
n = -5

from_monday = today - 1 + n
day = from_monday % 7 + 1
week = from_monday // 7
print(day, week)
== tests
import re
def run(t, k):
    ns = {}
    code = re.sub(r"(?m)^today\s*=.*$", f"today = {t}", src, count=1)
    exec(re.sub(r"(?m)^n\s*=.*$", f"n = {k}", code, count=1), ns)
    return (ns.get("day"), ns.get("week"))
check("5 days before Wednesday is Friday, last week", run(3, -5), (5, -1))
check("4 days after Wednesday is Sunday, this week", run(3, 4), (7, 0))
check("1 day after Sunday is Monday, next week", run(7, 1), (1, 1))
check("1 day before Monday", run(1, -1), (7, -1))
check("100 days before Tuesday", run(2, -100), (7, -15))
check("today itself", run(7, 0), (7, 0))
== wrong
today = 3
n = -5
day = (today + n) % 7
week = (today + n) // 7
== wrong
today = 3
n = -5
day = (today - 1 + n) % 7 + 1
week = int((today - 1 + n) / 7)
== hint
`%` and `//` are happiest when counting starts at 0. Can you turn Monday into 0?
== hint
Work out how many days the target is from **this week's Monday**: `today - 1 + n`. It can be negative.
== hint
The weekday is that number `% 7`, shifted back to start at 1. The week is the same number `// 7`.
== why
Counting from this Monday, days -7 to -1 are last week and 0 to 6 are this week, which is exactly what `// 7` says, because it rounds down. The second wrong answer cuts towards zero and calls last Friday "this week". Shifting to 0, doing the arithmetic and shifting back is the standard move for anything that goes round in a circle.
@end

@ask
? Why does `6 / 3` give `2.0` and not `2`?
So that the type of the answer doesn't depend on the values. `/` always gives a `float`. Use `//` when you need an `int`.
? Are floats unreliable, then?
No. They follow their rules exactly, and they're accurate to about 16 digits, which is plenty for measurements. They're the wrong tool when every last decimal must match, as with money.
? Is there a limit on `int`?
Not on the value. Memory is the only limit. Printing a number with more than 4300 digits is refused by default, as a protection against programs being fed enormous input.
@end

@card What does <code>-7 // 2</code> give, and why? :: -4. // rounds down, towards smaller numbers, and -3.5 rounded down is -4.
@card Which way does <code>**</code> group in <code>2 ** 3 ** 2</code>? :: From the right: 2 ** 9, which is 512.
@card Why is <code>0.1 + 0.2 == 0.3</code> False? :: Floats are binary fractions, and 0.1 and 0.2 are stored slightly off. Compare with math.isclose.
