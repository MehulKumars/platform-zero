---
title: Errors and exceptions
goal: Read a traceback, catch what you can handle and raise clear errors of your own.
min: 30
---
@predict py Which letters get printed?
try:
    print("a")
    int("four")
    print("b")
except ValueError:
    print("c")
print("d")
== options
a\nb\nc\nd
a\nc\nd
a\nc
c\nd
== output
a
c
d
== why
`int("four")` can't work, so Python leaves the `try` block at that line. `"b"` is skipped, the `except` block runs, and the program carries on below as normal.
@end

When Python can't carry out a line, it **raises an exception**: it makes an object that describes the problem and stops running the normal way. If nothing catches that object, the program ends and Python prints a report called a **traceback**.

## Reading the report

Here is a small shop program, `shop.py`, and what it prints:

```py
def line_total(item):
    return item["price"] * item["qty"]

def cart_total(cart):
    total = 0
    for item in cart:
        total += line_total(item)
    return total

print(cart_total([{"price": 40, "qty": 2}, {"price": 15}]))
```

```
Traceback (most recent call last):
  File "shop.py", line 10, in <module>
    print(cart_total([{"price": 40, "qty": 2}, {"price": 15}]))
  File "shop.py", line 7, in cart_total
    total += line_total(item)
  File "shop.py", line 2, in line_total
    return item["price"] * item["qty"]
KeyError: 'qty'
```

On your machine you'll also see `^` and `~` marks under the part of each line that was running. They're left out here.

@walk text Read it from the bottom
== step
| row Call stack: <module>
The program starts at the top level of the file, which the report calls `<module>`. Line 10 calls `cart_total`.
== step
| row Call stack: <module> | cart_total
Inside `cart_total`, line 7 calls `line_total` for each item.
== step
| row Call stack: <module> | cart_total | line_total
The first item is fine. For the second, line 2 asks for `item["qty"]`, and there is no such key.
== step
| row Call stack: <module> | cart_total
| ask: line_total has no try. Where does the KeyError go? :: to the line in cart_total that called it | back to the top of the file | nowhere, Python skips the line
The exception leaves `line_total` and arrives at line 7, the call. `cart_total` doesn't catch it either.
== step
| row Call stack: <module>
It arrives at line 10. Nothing there catches it.
== step
| row Call stack:
The program ends and prints the path, outermost call first. So the **last** line says what went wrong, and the line right above it says where.
@end

Start at the bottom line for the kind of error and its message. Then move up until you reach a line you wrote and can fix. Here the crash is on line 2, but the mistake is the incomplete cart built on line 10.

These are the exceptions you'll meet most:

| Name | It means |
|---|---|
| `NameError` | a name that nothing is bound to, often a typo |
| `TypeError` | an operation on the wrong kind of value, such as `"5" + 3` |
| `ValueError` | right kind, unusable value, such as `int("four")` |
| `KeyError` | a dictionary has no such key |
| `IndexError` | a list position that doesn't exist |
| `AttributeError` | no such method or attribute, often because something is `None` |
| `ZeroDivisionError` | division by zero |
| `FileNotFoundError` | opening a file that isn't there (next lesson) |

@sort Which exception does each line raise?
== buckets
TypeError
ValueError
KeyError
AttributeError
== items
2 int("12.5") | A string is the right kind of thing to give `int`, but these characters don't spell a whole number.
1 len(5) | A number has no length. The kind of value is wrong.
4 sorted([3, 1]).push(2) | Lists have `append`. There is no `push`.
3 {"a": 1}["A"] | Keys are case sensitive, so `"A"` isn't there.
4 [3, 1].sort().reverse() | `sort` returns `None`, and `None` has no `reverse`.
1 "total: " + 7 | `+` won't join a string and a number.
== why
The name of the exception narrows the search before you've read any code. `AttributeError` mentioning `NoneType` almost always means an earlier call gave back `None` when you expected a value.
@end

## Catching one

@rule What try does, in order
1. The `try` block runs line by line.
2. If a line raises, the rest of the block is skipped. Python checks the `except` clauses from top to bottom and runs the **first** one that matches. At most one runs.
3. `except SomeError` matches `SomeError` and every more specific kind of it.
4. `else`, if written, runs only when the `try` block finished without an exception.
5. `finally`, if written, runs in every case: after success, after a handled exception, and on the way out when nothing matched.
6. If nothing matched, the exception goes on to the caller.
@end

`except ValueError as e:` also gives the exception object a name, so you can print its message. `except (KeyError, IndexError):` matches either.

@predict py
def read(text):
    try:
        n = int(text)
    except ValueError:
        print("bad")
    else:
        print("got", n)
    finally:
        print("done")

read("7")
read("x")
== output
got 7
done
bad
done
== why
For `"7"` nothing goes wrong, so `else` runs and then `finally`. For `"x"` the `except` runs, `else` is skipped, and `finally` runs again. `finally` isn't an error branch. It's for tidying up that must happen whatever occurred.
@end

Exception types are arranged in a family tree. `KeyError` and `IndexError` are both kinds of `LookupError`, and nearly everything you'd catch is a kind of `Exception`. Because the first match wins, write the specific clause **above** the general one, or the specific one can never run.

```py
try:
    value = data[key]
except KeyError:        # specific first
    value = "no key"
except LookupError:     # would also match KeyError
    value = "not found"
```

## Catch little

A bare `except:` catches everything, including the `NameError` from your own typo and the signal sent when someone presses Ctrl+C to stop the program. `except Exception:` is narrower but still swallows typos. Name the error you expect, and keep the `try` block to the line that can raise it.

@spot py This program reports 0 for every basket, even full ones. Which line hides the reason?
== code
def total(prices):
    result = 0
    try:  ~~ starting a try block does no harm by itself
        for p in prices:
            result += p.amount  ~~ this is the bug, but Python would have told you about it
    except Exception:  #!!
        pass
    return result  ~~ returning the total is right
== why
The prices are plain numbers, so `p.amount` raises `AttributeError`. `except Exception: pass` catches it and says nothing, and the function returns the starting value. Without the `try`, the first run would have pointed at the faulty line.
@end

@code py Parse the survey
Ages arrive as text. Return the usable ones as whole numbers. Skip anything that isn't a whole number from 0 to 120.
== starter
def ages(answers):
    good = []
    for a in answers:
        good.append(int(a))
    return good
== solution
def ages(answers):
    good = []
    for a in answers:
        try:
            n = int(a)
        except ValueError:
            continue
        if 0 <= n <= 120:
            good.append(n)
    return good
== tests
check("skips words", ages(["21", "old", "35"]), [21, 35])
check("skips impossible ages", ages(["-3", "400", "0", "120"]), [0, 120])
check("skips empty answers and decimals", ages(["", "4.5"]), [])
check("catches only what you expect", "except:" not in src and "except Exception" not in src, True)
== wrong
def ages(answers):
    good = []
    try:
        for a in answers:
            n = int(a)
            if 0 <= n <= 120:
                good.append(n)
    except ValueError:
        pass
    return good
== wrong
def ages(answers):
    good = []
    for a in answers:
        if a.isdigit():
            good.append(int(a))
    return good
== hint
If the `try` surrounds the whole loop, what happens to the answers after the first bad one?
== hint
Put the `try` **inside** the loop, around `int(a)` only. `continue` moves on to the next answer.
== why
With the `try` inside the loop, one bad answer costs you that answer alone. `if a.isdecimal()` is another way to check first, but you still need the range test.
@end

@why Why errors work this way
A function that hits a problem could hand back a special value such as -1 instead. The caller then has to remember to test for it, every time, and if they forget, the wrong number flows on into later sums. An exception can't be ignored by accident: either someone catches it or the program stops and says where.

Python programmers often try the action and catch the failure, rather than checking first. The documentation calls this **EAFP**, easier to ask forgiveness than permission. A check followed by an action leaves a gap in which things can change, for example a file being deleted between "does it exist?" and "open it".
@end

## Raising your own

`raise ValueError("amount must be positive")` raises an exception yourself. Do it when your function has been given something it can't sensibly work with. When no built-in type says what happened, make your own:

```py
class InsufficientFunds(Exception):
    pass
```

These two lines create a new kind of exception, built on `Exception`. `pass` means there's nothing more to add. (`class` gets a full lesson later.) Callers can now catch that case by name and leave other errors alone.

@code py Refuse bad withdrawals
`withdraw(balance, amount)` returns the new balance. It raises `ValueError` if the amount is zero or less, and `InsufficientFunds` if the amount is more than the balance.
== starter
class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    return balance - amount
== solution
class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError(f"amount must be positive, got {amount}")
    if amount > balance:
        raise InsufficientFunds(f"balance is {balance}, tried to take {amount}")
    return balance - amount
== tests
check("a normal withdrawal", withdraw(100, 30), 70)
check("you can take everything", withdraw(100, 100), 0)
check("zero is refused", raises(ValueError, withdraw, 100, 0), True)
check("negative is refused", raises(ValueError, withdraw, 100, -5), True)
check("too much is refused", raises(InsufficientFunds, withdraw, 10, 11), True)
== wrong
class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    if amount <= 0:
        return balance
    if amount > balance:
        raise InsufficientFunds()
    return balance - amount
== wrong
class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError()
    if amount >= balance:
        raise InsufficientFunds()
    return balance - amount
== hint
Deal with the two bad cases first and `raise` in each. The normal answer goes last.
== why
Put the actual numbers in the message. Whoever reads the traceback will want them. Returning the old balance for a bad amount looks harmless, but the caller would believe the withdrawal happened.
@end

## Passing on the reason

Sometimes you catch a low-level error and raise one that makes more sense to your caller. `raise NewError(...) from e` keeps the original attached as the new error's `__cause__`, and the traceback shows both.

```py
try:
    port = int(settings["port"])
except KeyError as e:
    raise RuntimeError("the settings file has no port") from e
```

@code py Try three times
`fetch` is a function that sometimes raises `ConnectionError`. Write `retry(fetch)`: call `fetch()` and return its result. If it raises `ConnectionError`, try again, at most three calls in total. If all three fail, raise `GiveUp` **from** the last error. Any other exception must pass straight through at once.
== starter
class GiveUp(Exception):
    pass

def retry(fetch):
    return fetch()
== solution
class GiveUp(Exception):
    pass

def retry(fetch):
    for attempt in range(3):
        try:
            return fetch()
        except ConnectionError as e:
            last = e
    raise GiveUp("no answer after 3 tries") from last
== tests
def flaky(failures, error=ConnectionError):
    calls = []
    def fetch():
        calls.append(1)
        if len(calls) <= failures:
            raise error("call " + str(len(calls)))
        return "ok"
    return fetch, calls
f, calls = flaky(0)
check("success at once", (retry(f), len(calls)), ("ok", 1))
f, calls = flaky(2)
check("succeeds on the third call", (retry(f), len(calls)), ("ok", 3))
f, calls = flaky(5)
check("gives up with GiveUp", raises(GiveUp, retry, f), True)
check("after exactly three calls", len(calls), 3)
f, calls = flaky(5)
try:
    retry(f)
    cause = None
except GiveUp as e:
    cause = str(e.__cause__)
except ConnectionError:
    cause = None
check("the cause is the last failure", cause, "call 3")
f, calls = flaky(5, KeyError)
check("other errors pass through", (raises(KeyError, retry, f), len(calls)), (True, 1))
== wrong
class GiveUp(Exception):
    pass

def retry(fetch):
    for attempt in range(3):
        try:
            return fetch()
        except Exception as e:
            last = e
    raise GiveUp("no answer") from last
== wrong
class GiveUp(Exception):
    pass

def retry(fetch):
    last = None
    for attempt in range(3):
        try:
            return fetch()
        except ConnectionError as e:
            last = e
    raise GiveUp("no answer")
== hint
A `return` inside the loop ends it as soon as a call works. What should happen only after the loop has run out?
== hint
The name after `as` is removed when its `except` block ends. Copy the exception into another name, such as `last`, to use it after the loop.
== why
`return fetch()` leaves on success. Each `ConnectionError` is remembered and the loop goes round again. The `raise` sits after the loop, so it runs only when all three calls failed. Real code would also wait a little between tries, and would only retry actions that are safe to repeat.
@end

## Finding the cause

When the traceback doesn't settle it, work in this order. **Reproduce** the failure with one command or input. **Shrink** that input until removing anything more makes the failure vanish. **Look** at the values just before the crash, with `print(repr(x))` or the Step through button. Then change **one** thing and run again.

`assert condition, "message"` raises `AssertionError` when the condition is false. It's for stating things that can only be false if the program has a mistake. Python can be run with `-O`, which removes every `assert`, so never use it to check what users or files give you.

@deep Several errors at once
Since Python 3.11 an `ExceptionGroup` can carry several unrelated exceptions in one `raise`, which happens when many tasks run side by side and more than one fails. `except*` picks out the kinds it names from the group. You'll rarely write either until you work with concurrent code.
@end

@ask
? Should every function have a `try`?
No. Catch an exception only where you can do something useful: use a default, try again, or explain it to the user. Everywhere else, let it travel up.
? Is it slow to use exceptions?
Entering a `try` block costs very little. Raising and catching costs more than an `if`, which matters only inside a very busy loop.
? Why does `repr` help when printing values?
It shows quotes and hidden characters, so you can tell `'5'` from `5` and see the newline in `'Ann\n'`.
@end

@card Which end of a traceback do you read first? :: The bottom. The last line names the error, and the lines above show the calls that led there.
@card When do <code>else</code> and <code>finally</code> run? :: <code>else</code> only if the <code>try</code> block raised nothing. <code>finally</code> always.
@card Why is <code>except Exception: pass</code> harmful? :: It also swallows your own bugs, and leaves no trace of what happened.
@card What does <code>raise X from e</code> add? :: It records <code>e</code> as the cause, so the traceback shows the original error as well as yours.
