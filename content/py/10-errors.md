---
title: When things go wrong
goal: Read an error, catch the ones you expect, and raise clear ones of your own.
min: 9
---
@predict py
try:
    print("a")
    int("four")
    print("b")
except ValueError:
    print("c")
finally:
    print("d")
== output
a
c
d
== why
The error jumps straight to the matching `except`, so "b" never prints. `finally` runs whatever happens.
@end

Read an error from the **bottom**: the last line says what went wrong, and the lines above show how you got there.

```
Traceback (most recent call last):
  File "shop.py", line 9, in <module>
    checkout(cart)
  File "shop.py", line 4, in checkout
    return cart["total"] * 1.18
KeyError: 'total'
```

So: a dictionary had no key `total`, on line 4, called from line 9.

Two rules keep error handling honest:

1. **Catch only what you expect.** A bare `except:` also hides your typos.
2. **Catch only where you can do something about it.** Otherwise, let it travel up.

@code py Parse the survey
Ages come in as text. Return the valid ones as numbers, and skip anything that isn't a whole number from 0 to 120.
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
check("skips impossible ages", ages(["-3", "400", "0"]), [0])
check("empty text", ages([""]), [])
check("no catch-all except", "except:" not in src and "except Exception" not in src, True)
== wrong
def ages(answers):
    good = []
    try:
        for a in answers:
            good.append(int(a))
    except ValueError:
        pass
    return good
== hint
Put the `try` **inside** the loop. If it's outside, one bad answer ends the whole loop.
== hint
Keep the `try` small: only the line that can fail.
== why
A small `try` makes it obvious which line you expect to fail, and it can't hide a mistake in the lines after it.
@end

@code py Raise your own
Write `withdraw(balance, amount)`. It returns the new balance, raises `ValueError` if the amount isn't positive, and raises `InsufficientFunds` if there isn't enough money.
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
check("normal", withdraw(100, 30), 70)
check("everything", withdraw(100, 100), 0)
check("zero is refused", raises(ValueError, withdraw, 100, 0), True)
check("too much", raises(InsufficientFunds, withdraw, 10, 11), True)
== wrong
class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    if amount >= balance:
        raise InsufficientFunds()
    if amount <= 0:
        raise ValueError()
    return balance - amount
== hint
Check the bad cases first and `raise`. The happy path goes last.
== why
Put the actual values in the message. Whoever reads it at 3 a.m. (you) will be grateful.
@end

@quiz A payment call can time out. What should the code do?
- `except: pass` | The customer might be charged with no record of it. Silence is the worst option.
- Catch it and pretend the payment failed | You don't know that. It may have gone through just before the timeout.
+ Catch the timeout, record it as "unknown", and check before retrying | Right. You'll meet this again on the Systems line as idempotency.

@end

@ask
? Check first, or try and catch?
Both are fine. Python people often try first ("easier to ask forgiveness"), because the state can change between a check and the action.
? What's `with open(...) as f`?
It guarantees the file is closed, even if an error happens inside. It's `try`/`finally` in a neater shape.
? Which errors should I know?
`TypeError` (wrong kind of value), `ValueError` (right kind, bad value), `KeyError` and `IndexError` (it isn't there), `AttributeError` (no such method, often because something is `None`).
@end

@card Why avoid a bare <code>except:</code>? :: It hides every error, including typos and bugs you didn't expect. Catch the specific one you can handle.
@card Which end of a traceback do you read first? :: The bottom. The last line names the error, and the lines above show the path to it.
