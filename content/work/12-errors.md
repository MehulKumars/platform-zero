---
title: Reading errors
goal: Get the kind, message, place and path out of any error.
min: 25
needs: work/terminal
---
A program stops and fills the screen with this:

```
Traceback (most recent call last):
  File "/home/sam/shop/report.py", line 11, in <module>
    daily_report(orders)
  File "/home/sam/shop/report.py", line 5, in daily_report
    print(order["id"], order_total(order))
  File "/home/sam/shop/prices.py", line 9, in order_total
    total += line_total(name, qty)
  File "/home/sam/shop/prices.py", line 4, in line_total
    return PRICES[name] * qty
KeyError: 'cocoa'
```

It looks like noise, and many beginners read the first two lines, give up and start changing code. Every line here has a job.

@quiz Which part tells you **what** went wrong?
- The first line, `Traceback (most recent call last):` | That's a heading. It appears on top of every Python error like this one and says nothing about this one.
- The first `File` line, `report.py`, line 11 | That's where the run started heading towards the problem. Nothing is wrong with that line by itself.
+ The last line, `KeyError: 'cocoa'` | Yes. It names the kind of error and the value that caused it: something was looked up under `cocoa` and isn't there.

@end

The examples here are in Python and JavaScript. You only need to follow them roughly: a **function** is a named block of code, and writing its name with brackets, such as `line_total(name, qty)`, **calls** it, which means "run that block now with these values".

## Three ways to be wrong

A **syntax error** means the text breaks the grammar of the language, such as a missing bracket. The language reads the whole file before running any of it, so one syntax error means nothing runs.

A **runtime error** happens while the program is running. Everything before it has already happened. In Python it's usually called an **exception**, and if no code catches it, the program stops there.

A **logic error** gives a wrong result and no message at all. The program did exactly what you wrote, and what you wrote wasn't what you meant.

@predict py What does this print?
print("Opening the shop")
print("Counting the till"
== options
Opening the shop\nSyntaxError: '(' was never closed
SyntaxError: '(' was never closed
Opening the shop\nCounting the till
== output
SyntaxError: '(' was never closed
== why
Line 1 is fine, and it still never runs. Python reads the whole file first, finds that the bracket on line 2 is never closed and refuses to start. If the second line had been correct text that failed while running, such as `print(1 / 0)`, you'd see `Opening the shop` first and then the error.
@end

## The four things to pull out

@rule Reading any error
1. **Kind:** the name, such as `KeyError` or `TypeError`. It tells you which family of mistake this is.
2. **Message:** the text after the kind. It often contains the exact value or name that caused trouble.
3. **Place:** the file and line number where it failed.
4. **Path:** the chain of calls that led to that place.

Python prints the **latest** call at the **bottom**, so read its last line first and then go up. JavaScript prints the latest call at the **top**, under the message, so read from the top down.
@end

That printed path is called the **call stack**, or in Python a **traceback**. When a function calls another, the computer keeps a note of where to come back to. Those notes pile up, newest on top, and the error message prints the pile.

@walk text A Python traceback, read in order
The files are the ones from the start of the lesson.
== code
Traceback (most recent call last):
  File "/home/sam/shop/report.py", line 11, in <module>
    daily_report(orders)
  File "/home/sam/shop/report.py", line 5, in daily_report
    print(order["id"], order_total(order))
  File "/home/sam/shop/prices.py", line 9, in order_total
    total += line_total(name, qty)
  File "/home/sam/shop/prices.py", line 4, in line_total
    return PRICES[name] * qty
KeyError: 'cocoa'
== step 10
| kind = KeyError
| message = 'cocoa'
Start at the bottom. A `KeyError` means a lookup by name failed, and the name asked for was `'cocoa'`.
== step 8 9
| place = prices.py, line 4
The entry just above is the place. `PRICES[name]` looks up `name` in a price list, so on this run `name` held `"cocoa"`.
== step 2 3
| row Call stack: report.py
Now follow the path from the oldest end. `<module>` means "not inside any function": line 11 of the file asked for the daily report.
== step 4 5
| row Call stack: report.py | daily_report
`daily_report` was working through the orders and asked for the total of one.
== step 6 7 8 9
| row Call stack: report.py | daily_report | order_total | line_total
| ask: Where is the mistake most likely to be? :: in the price list or in the order | on line 11 of report.py | inside Python itself
`order_total` asked for the cost of one item, and `line_total` failed. The code is doing what it was told. Either `cocoa` is missing from `PRICES`, or an order contains something the shop doesn't sell. Which one is right depends on what the shop means to do, and no traceback can tell you that.
@end

JavaScript gives you the same four things in the other order. This is the output of `node cart.js`, for a similar mistake:

@walk text A JavaScript stack trace
== code
/home/sam/shop/cart.js:4
  return PRICES[name].toFixed(0) * qty;
                      ^

TypeError: Cannot read properties of undefined (reading 'toFixed')
    at lineTotal (/home/sam/shop/cart.js:4:23)
    at orderTotal (/home/sam/shop/cart.js:10:14)
    at Object.<anonymous> (/home/sam/shop/cart.js:15:13)
    at Module._compile (node:internal/modules/cjs/loader:1781:14)
== step 5
| kind = TypeError
| message = Cannot read properties of undefined (reading 'toFixed')
The code tried to use `.toFixed` on `undefined`, JavaScript's value for "nothing here". So the thing in front of `.toFixed`, which is `PRICES[name]`, was `undefined`.
== step 6
| place = cart.js, line 4, column 23
| row Call stack: lineTotal
The first `at` line is the latest call. The two numbers at the end are the line and the column, which is the character position in that line.
== step 7 8
| row Call stack: lineTotal | orderTotal | top of cart.js
Reading down goes back in time: `orderTotal` called `lineTotal`, and line 15 of the file called `orderTotal`. `Object.<anonymous>` means code outside any function.
== step 9
The `node:internal` lines are Node's own machinery that loaded your file. They turn up in many traces and you can skip them.
@end

@why Why you get the whole path
The line that fails is often used from many places. `line_total` might be called by the report, by the checkout and by a refund. Knowing only "line 4 broke" wouldn't tell you which of them passed `cocoa`. The stack records how this particular run got there, so you can walk back to where the bad value came from. The price is a long message, most of which you don't need at first.
@end

## Find your own code

Real programs use **libraries**, which is code other people wrote. When a library fails, the latest calls are often inside the library. The useful line is the latest call that's in **your** files.

@quiz Which line should you look at first?
```
Traceback (most recent call last):
  File "/home/sam/app/main.py", line 9, in <module>
    order = load_order("")
  File "/home/sam/app/storage.py", line 4, in load_order
    return json.loads(text)
  File "/usr/lib/python3.13/json/__init__.py", line 352, in loads
    return _default_decoder.decode(s)
  File "/usr/lib/python3.13/json/decoder.py", line 345, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
  File "/usr/lib/python3.13/json/decoder.py", line 363, in raw_decode
    raise JSONDecodeError("Expecting value", s, err.value) from None
json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)
```
- `decoder.py`, line 363, because that's where it was raised | That file is part of Python. It raised the error on purpose, because it was handed text that isn't JSON. Editing it would hide the report of your mistake and break it for every other program.
+ `storage.py`, line 4 | Yes. It's the latest line that's yours, and it shows what you handed to the library. Then go one step up: `main.py` passed an empty string.
- The last line's `line 1 column 1` | That's a position in the text being read, which here is empty. It isn't a line of your code.

@end

## Where it failed and where it went wrong

The traceback shows where Python **noticed**. A bad value can be made much earlier, travel through several functions and only fail when something tries to use it.

@spot py This program raises `TypeError: can only concatenate str (not "NoneType") to str`. Which line is the **cause**?
== code
def tidy(name):
    tidied = name.strip().title()  ~~ This correctly removes outer spaces and adds capitals.
    print(tidied)  #!!

def greeting(name):
    clean = tidy(name)  ~~ Calling tidy and keeping the answer is right. The answer is what's wrong.
    return "Dear " + clean  ~~ The error is raised here, but this line only trusts what it was given.

print(greeting("  meera "))  ~~ A name with spaces is exactly what tidy is for.
== why
`tidy` shows the name on the screen and never **returns** it, meaning it hands nothing back. A Python function that returns nothing gives `None`, so `clean` is `None`, and adding it to text fails two lines later. The fix is `return tidied`. When a message complains about `None` or `undefined`, ask where that value was supposed to come from.
@end

If you see several errors, start with the **first one**. A later one is often fallout: one missing bracket or one failed load leaves the rest of the program with nothing to work on. Python sometimes prints two tracebacks joined by `During handling of the above exception, another exception occurred`. The top one happened first.

## Common kinds

| What happened | Python | JavaScript |
|---|---|---|
| The text isn't valid code | `SyntaxError`, `IndentationError` | `SyntaxError` |
| A name nobody defined, often a typo | `NameError` | `ReferenceError` |
| The wrong kind of value for the job | `TypeError` | `TypeError` |
| A list position that doesn't exist | `IndexError` | no error, you get `undefined` |
| A name that isn't in a lookup table (a missing key or property) | `KeyError` | no error until you use the `undefined` |
| The right kind of value, but unusable | `ValueError`, as in `int("ten")` | often no error, as in `Number("ten")` giving `NaN` |

The last three rows matter. JavaScript often carries on where Python stops, so in JavaScript the failure can show up far from its cause.

@predict py What does this print?
stock = {"apple": 3, "pear": "5"}
total = 0
for fruit in ["apple", "pear"]:
    total = total + stock[fruit]
    print(fruit, total)
== options
apple 3\npear 8
apple 3\n\nTypeError: unsupported operand type(s) for +: 'int' and 'str'
TypeError: unsupported operand type(s) for +: 'int' and 'str'
apple 3\nKeyError: 'pear'
== output
apple 3

TypeError: unsupported operand type(s) for +: 'int' and 'str'
== why
The first round works and prints. The second asks for 3 plus the **text** `"5"`, and Python won't guess what you want. The message names both kinds: `int`, a whole number, and `str`, text.
== step 1
| stock = {"apple": 3, "pear": "5"}
The quotes around 5 make it text.
== step 4
| total = 3
| fruit = apple
3 is added to 0.
== step 5
| out: apple 3
This has now happened and stays on the screen.
== step 4
| fruit = pear
| out: 
| out: TypeError: unsupported operand type(s) for +: 'int' and 'str'
`3 + "5"` can't be done, so the program stops before the second `print`.
@end

Errors that nobody sees on a screen, such as those on a server, go into **logs**: files or services where a running program writes what it did, usually with the time. Read them the same way, and search for the first error near the time the trouble began.

@code py Fix it from two tracebacks
A film site's `average_rating` crashed twice last night:

```
  File "ratings.py", line 4, in average_rating
    total += review["stars"]
KeyError: 'stars'
```

```
  File "ratings.py", line 5, in average_rating
    return total / len(reviews)
ZeroDivisionError: division by zero
```

A review may have only text and no stars, and it shouldn't count. When nothing has stars, return `None`.
== starter
def average_rating(reviews):
    total = 0
    for review in reviews:
        total += review["stars"]
    return total / len(reviews)
== solution
def average_rating(reviews):
    total = 0
    rated = 0
    for review in reviews:
        if "stars" in review:
            total += review["stars"]
            rated += 1
    if rated == 0:
        return None
    return total / rated
== tests
check("all reviews have stars", average_rating([{"stars": 4}, {"stars": 2}]), 3.0)
check("a review without stars doesn't count", average_rating([{"stars": 5}, {"text": "ok"}, {"stars": 3}]), 4.0)
check("no reviews", average_rating([]), None)
check("reviews, but none with stars", average_rating([{"text": "loud"}]), None)
check("zero stars is a real rating", average_rating([{"stars": 0}, {"stars": 4}]), 2.0)
== wrong
def average_rating(reviews):
    if len(reviews) == 0:
        return None
    total = 0
    for review in reviews:
        total += review.get("stars", 0)
    return total / len(reviews)
== wrong
def average_rating(reviews):
    total = 0
    for review in reviews:
        if "stars" in review:
            total += review["stars"]
    if not reviews:
        return None
    return total / len(reviews)
== hint
`"stars" in review` is `True` when the review has that key.
== hint
Dividing by the number of reviews is wrong once some are skipped. Count the ones you add up, in a second variable.
== hint
Check that count before dividing: `if rated == 0: return None`.
== why
Each traceback pointed at one line, and fixing only those lines isn't enough. Skipping the missing stars changes what you should divide by, and a list full of skipped reviews leads back to dividing by zero. An error message tells you about the run that failed. You still have to think about the other inputs.
@end

@sort Which kind of mistake is each?
== buckets
Syntax: nothing runs
Runtime: stops partway
Logic: wrong answer, no message
== items
1 A `for` line in Python with its colon missing | The grammar is broken, so Python won't start the file.
2 Asking for the tenth item of a list of three, in Python | The line is valid. It fails when it runs, with `IndexError`.
3 A sale price worked out as `price - 10` when the sale is 10 percent | It runs and charges the wrong amount.
2 Dividing by the number of guests when nobody has signed up | Valid code that fails only for that input.
3 A countdown that stops at 1 when it should show 0 as well | No error. Only someone who knows what was wanted can tell.
1 An opening quote with no closing quote | Python can't tell where the text ends, so it can't read the file.
== why
Syntax errors are the cheapest, because they show up on the first run. Logic errors are the dearest: you only find them by comparing the result with what you expected.
@end

## Asking for help

When you're stuck, the person you ask has only what you send. Send four things: what you did, what you expected, what happened (the error as **copied text**, all of it) and what you've already tried. A photo of three lines of a screen can't be searched or copied, and usually cuts off the part that matters.

Before you paste, remove passwords, **API keys** (long codes that let a program use a paid or private service) and other people's personal details. Error messages and logs can contain all of them.

@open A friend writes "my code doesn't work, help??" with a blurry photo. They were running `python3 report.py` to print today's orders, and got the `KeyError: 'cocoa'` from the top of this lesson. Write the message they should have sent.
== model
I'm running `python3 report.py` in the shop folder. I expected one line per order with its total. It printed order 1, then stopped with this:

```
(the whole traceback, pasted as text, from "Traceback" to "KeyError: 'cocoa'")
```

`prices.py` has tea and coffee in `PRICES` but no cocoa. I checked the spelling. I don't know whether cocoa should have a price or whether that order is a mistake. Who decides what we sell?
== rubric
- Says which command was run and what was expected
- Includes the full error as text
- Says what has already been checked
- Ends with a clear question
@end

@ask
? The error has no line number in my code. Now what?
Work from what you do know: what you were doing, and the message. Add a `print` near the start of the code involved and move it forward until it stops appearing. The next lesson turns that into a method.
? Should I search for the message?
Yes, after reading it. Remove your own file names and values first, and check that the answer is about the same kind of error in the same language.
? Should I catch errors so they stop appearing?
Catch an error when you know what to do next, such as asking the user to type the number again. Catching it only to silence it turns a loud runtime error into a quiet logic error.
@end

@card Which end of a traceback do you read first, in Python and in JavaScript? :: Python: the bottom, where the error and latest call are. JavaScript: the top.
@card The error was raised inside a library. Which line do you look at? :: The latest line in your own code, to see what you handed to the library.
@card What four things go in a request for help? :: What you did, what you expected, what happened (full error as text), and what you tried.
