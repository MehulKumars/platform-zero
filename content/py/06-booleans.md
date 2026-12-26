---
title: True and false
goal: Work out any condition, and say exactly what "and" and "or" hand back.
min: 25
needs: py/numbers, py/strings
---
@predict py Guess all three lines
letter = "z"
print(5 > 3)
print(letter == "z")
print(letter == "a" or "b")
== options
True\nTrue\nFalse
True\nTrue\nb
True\nTrue\nTrue
== output
True
True
b
== why
The first two lines ask yes or no questions. The third looks like "is the letter a or b?", and Python answers `b`. By the end of this lesson you'll be able to work out why, one step at a time.
@end

A question such as `5 > 3` is an expression, like `5 + 3`. Python works it out and gets a value. The value is one of two: `True` or `False`. Their type is `bool`, short for Boolean, after the mathematician George Boole.

You can store that value, print it or pass it on like any other.

```py
age = 15
adult = age >= 18      # adult now refers to False
print(type(adult))     # <class 'bool'>
```

## The comparisons

| Written | Asks | `True` example |
|---|---|---|
| `a == b` | are the values equal? | `4 == 4.0` |
| `a != b` | are they different? | `"a" != "A"` |
| `a < b`, `a > b` | is one smaller, or bigger? | `"apple" < "banana"` |
| `a <= b`, `a >= b` | smaller or equal, bigger or equal? | `7 >= 7` |
| `a in b`, `a not in b` | is it inside, or missing? | `"ell" in "hello"` |
| `a is b`, `a is not b` | are these one and the same object? | `x is None` |

`==` with two signs asks a question. `=` with one sign binds a name, as you saw in the lesson on names.

Numbers of different types compare by their value, so `1 == 1.0` is `True`. Text and numbers are never equal: `1 == "1"` is `False`, because one is a number and the other is a string. Asking which of them is bigger makes no sense, so `1 < "1"` stops with a `TypeError`.

@predict py
typed = "10"
print(typed == 10)
print(int(typed) == 10.0)
print("10" < "9")
== output
False
True
True
== why
A string is never equal to a number, whatever characters it holds. After `int(...)` you're comparing 10 with 10.0, which are the same amount. The last line compares two strings, character by character, and `"1"` comes before `"9"`, so the answer is settled at the first character.
@end

## Chains

Python lets you write a range the way you would on paper:

```py
13 <= age < 20
```

It means `13 <= age and age < 20`, with `age` worked out only once. The chain is true when **every** link is true. It works with any comparisons, so `a == b == c` asks whether all three are equal.

@predict py
print(3 > 2 > 1)
print((3 > 2) > 1)
== output
True
False
== why
The brackets change everything, because they end the chain.
== step
| expr: 3 > 2 > 1
A chain. It means `3 > 2 and 2 > 1`.
== step
| expr: «True»
Both links hold.
== step 2
The second line has brackets, so `3 > 2` is worked out on its own first and gives `True`. Then Python asks `True > 1`. In arithmetic and comparisons `True` counts as 1, and 1 is not bigger than 1.
@end

## Joining questions with not, and, or

`not` flips a yes into a no. `and` needs both sides. `or` needs at least one. When several appear in one line, this order decides what belongs together.

@rule Which part is worked out first
| Rank | Operators | Example of what it means |
|---|---|---|
| 1 | arithmetic | `a + 1 > b` is `(a + 1) > b` |
| 2 | `== != < <= > >=`, `in`, `not in`, `is`, `is not` | these chain with each other |
| 3 | `not` | `not a == b` is `not (a == b)` |
| 4 | `and` | `a or b and c` is `a or (b and c)` |
| 5 | `or` | |

Brackets beat all of them. When you mix `and` with `or`, write the brackets even if the rank already does what you want.
@end

@quiz A library lends a book if the person is a member **and** either has no unpaid fine or is a teacher. Which lines say that?
- `member and fine == 0 or teacher` | `and` ranks above `or`, so this is `(member and fine == 0) or teacher`. A teacher who isn't a member could borrow.
+ `member and (fine == 0 or teacher)` | The brackets keep the two "either" choices together, and `member` is required whatever happens.
+ `(teacher or fine == 0) and member` | The same rule written in another order. It's correct.
- `member and fine == 0 and teacher` | This demands all three, so an ordinary member with no fine is turned away.
@end

## Every value counts as true or false

`and`, `or` and `not` accept any value, not only `True` and `False`. So does the `if` statement in the next lesson. Python needs a rule for what a string or a number means when asked "yes or no?".

@rule Truthy and falsy
These count as false. They're called **falsy**.

1. `False`
2. `None`, the value that stands for "nothing here"
3. zero: `0`, `0.0`
4. anything empty: `""`, `[]` (a list with nothing in it, such as `"".split()` gives), and other empty collections you'll meet later

Everything else counts as true and is called **truthy**. `bool(x)` shows you which side a value is on.
@end

@sort What does `bool(...)` say about each value?
== buckets
Falsy
Truthy
== items
1 0.0 | Zero is falsy in every number type.
2 -1 | Only zero is false. A negative number is truthy.
1 "" | An empty string.
2 " " | A space is a character, so this string has length 1.
2 "False" | It's a string with five characters in it. Python doesn't read the words.
2 "0" | Also text, and not empty.
1 None | Nothing counts as no.
== why
Ask two things: is it zero, or is it empty? If neither, and it isn't `False` or `None`, it's truthy.
@end

## What and and or hand back

This is the rule that explains the first puzzle. `and` and `or` don't make a new `True` or `False`. They **pick one of their two values** and give it to you as it is.

@rule and, or, not
| Expression | Step 1 | If so | Otherwise |
|---|---|---|---|
| `x or y` | look at `x` | `x` is truthy: the result is `x` | the result is `y` |
| `x and y` | look at `x` | `x` is falsy: the result is `x` | the result is `y` |
| `not x` | look at `x` | the result is always a `bool`, the opposite of `x` | |

When the left side settles the answer, the right side is **never worked out**. This is called short-circuiting.
@end

@walk py The first puzzle, step by step
== given
letter = "z"
== step
| expr: letter == "a" or "b"
`==` ranks above `or`. So the line is `(letter == "a") or "b"`. The `"b"` stands alone, with no comparison attached to it.
== step
| expr: «False» or "b"
The letter is `"z"`, so the left side is `False`.
== step
| ask: The left side of `or` is falsy. What is the result? :: the right side, "b" | False | True
| expr: «"b"»
`or` hands back the right side as it is. A non-empty string is truthy, so as a yes or no question this line says **yes for every letter**.
@end

To ask the question you meant, give each side its own comparison, `letter == "a" or letter == "b"`, or use `letter in ("a", "b")`. The brackets there make a small fixed group of values, called a tuple, and `in` checks whether the letter is one of them.

@predict py Three rounds of or
name = ""
nickname = "Sunny"
print(name or "guest")
print(0 or "" or "x")
print(nickname and len(nickname))
print(name and len(name))
print(not nickname)
== output
guest
x
5

False
== why
The fourth line prints an empty line, because the value handed back is the empty string itself.
== step 3
| name = ""
| nickname = "Sunny"
`name` is `""`, which is falsy, so `or` gives the right side, `"guest"`.
== step 4
Left to right. `0 or ""` gives `""`. Then `"" or "x"` gives `"x"`.
== step 5
`nickname` is truthy, so `and` gives the right side, the number 5.
== step 6
`name` is falsy, so `and` gives `name` itself, `""`. The right side isn't looked at.
== step 7
`not` is different. It always answers with `True` or `False`.
@end

@why Why they hand back a value, and stop early
Stopping early lets the left side protect the right. In `count != 0 and total / count > 50`, the division only happens when `count` isn't zero. If Python worked out both sides first, that line would crash in exactly the case you were guarding against.

Handing back the value itself costs nothing extra and gives a short way to write a fallback: `name or "guest"`. The price is the trap you saw. A line that looks like English can mean something else, and Python runs it without complaint.
@end

## Equal, or the same object

`==` compares values. `is` asks whether both sides are one single **object**, which is what Python calls a value as it sits in the computer's memory. Two objects can be equal and still be separate, the way two printed copies of a ticket are.

```py
a = [1, 2]        # a list: values held in order, covered later
b = [1, 2]
print(a == b)     # True: the same contents
print(a is b)     # False: two separate lists
```

Use `is` for `None`, as in `if result is None`. There's only ever one `None`, so the question is exact. For numbers and text always use `==`. Python sometimes reuses one object for equal values and sometimes doesn't, so `is` can appear to work and then fail.

@code py Can they ride?
A ride lets a person on if they are at least 120 cm tall **and** either at least 12 years old or with an adult. Write the condition.

The `def` line wraps your code so the tests can try it with different people, and `return` hands your answer back. Lesson 10 explains both. You only need to replace `False`.
== starter
def can_ride(age, height, with_adult):
    return False
== solution
def can_ride(age, height, with_adult):
    return height >= 120 and (age >= 12 or with_adult)
== tests
check("tall teenager alone", can_ride(14, 150, False), True)
check("tall child with an adult", can_ride(8, 130, True), True)
check("tall child alone", can_ride(8, 130, False), False)
check("short child with an adult", can_ride(8, 110, True), False)
check("short adult", can_ride(30, 119, True), False)
check("exactly 12 and exactly 120", can_ride(12, 120, False), True)
== wrong
def can_ride(age, height, with_adult):
    return height >= 120 and age >= 12 or with_adult
== wrong
def can_ride(age, height, with_adult):
    return height > 120 and (age > 12 or with_adult)
== hint
There are two demands. One is about height alone. The other is a choice between two things.
== hint
`with_adult` is already `True` or `False`, so you don't need to compare it with anything.
== hint
Shape: `height_is_fine and (old_enough or with_adult)`.
== why
Without the brackets, any child with an adult gets on, however short. "At least" includes the number itself, so it's `>=`.
@end

@spot py This should accept only "y" or "yes", but it accepts everything. Which line is to blame?
== code
answer = input("Continue? ")  ~~ input gives text, which is what we want to compare
answer = answer.strip().lower()  ~~ this cleans spaces and capitals, and keeps the result
agreed = answer == "y" or "yes"  #!!
print(agreed)  ~~ printing shows the problem, it doesn't cause it
== why
The third line is `(answer == "y") or "yes"`. When the comparison is false, the result is `"yes"`, which is truthy. Write `answer == "y" or answer == "yes"`, or `answer in ("y", "yes")`.
@end

@code py Leap year in one line
A year is a leap year if it divides by 4, except that years dividing by 100 are not, except that years dividing by 400 are after all. So 2024 and 2000 are leap years, and 1900 and 2026 aren't.

Return the answer as **one expression**, using `%`, comparisons, `and` and `or`. No `if`.
== starter
def is_leap(year):
    return year % 4 == 0
== solution
def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
== tests
check("2024", is_leap(2024), True)
check("2026", is_leap(2026), False)
check("1900, a century", is_leap(1900), False)
check("2000, a fourth century", is_leap(2000), True)
check("2100", is_leap(2100), False)
check("you did it without if", any(line.strip().startswith(("if ", "elif ")) for line in src.splitlines()), False)
== wrong
def is_leap(year):
    return year % 4 == 0 and year % 100 != 0
== wrong
def is_leap(year):
    return year % 4 == 0 or year % 400 == 0
== hint
`year % 4 == 0` is needed for every leap year. What else has to hold for a year that passes it?
== hint
A year that divides by 4 is fine if it does **not** divide by 100, **or** it does divide by 400.
== hint
Join the first test to a bracketed `or` with `and`.
== why
Each "except" in the English rule turns into one more part of the condition. The brackets matter: the `or` is a choice between two ways of surviving the century rule, and divisibility by 4 is required in both.
@end

@deep True is a kind of 1
`bool` is built on top of `int`. `True` behaves as 1 and `False` as 0, so `True + True` is 2 and `True == 1` is `True`. That's handy for counting: adding up the results of several comparisons tells you how many were true.

Python had no `bool` type at first, and people used 1 and 0, or defined their own names for them, each in a different way. `bool` was added in Python 2.3 ([PEP 285](https://peps.python.org/pep-0285/)). Making it a kind of `int` meant that old code expecting 0 and 1 carried on working.
@end

@ask
? Should I write `if ready == True`?
Write `if ready`. A condition is already a yes or no, so comparing it with `True` adds nothing. It can also mislead: a truthy value such as `"ok"` is not equal to `True`.
? How do I ask whether a number is between two others?
Chain it: `1 <= roll <= 6`. Include the `=` on whichever end should count.
? Why did `is` work for my numbers yesterday?
The usual Python keeps one shared object for some small numbers, so `is` happens to say `True` for them. That's a detail of how it saves memory, and it doesn't hold for all values. Use `==`.
@end

@card What does <code>x or y</code> give back? :: <code>x</code> if <code>x</code> is truthy, otherwise <code>y</code>. The value itself, and <code>y</code> isn't worked out when <code>x</code> wins.
@card Which values are falsy? :: <code>False</code>, <code>None</code>, zero, and anything empty, such as <code>""</code> and <code>[]</code>.
@card Why is <code>x == "a" or "b"</code> always truthy? :: It is <code>(x == "a") or "b"</code>, and a non-empty string is truthy.
@card <code>==</code> or <code>is</code>? :: <code>==</code> compares values. <code>is</code> asks if both are one object: use it for <code>None</code>.
