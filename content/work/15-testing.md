---
title: Tests that earn their keep
goal: Write tests that catch real mistakes and survive a rewrite.
min: 30
needs: work/errors
---
You change one line to fix a delivery charge. Did you break the charge for anyone else? You could run the program and type in orders by hand, every time, forever. Or you could write those orders down once, as code that checks the answers itself.

That code is a **test**. Its building block is the **assertion**: a statement that something must be true. In Python, `assert` followed by a condition does nothing when the condition is true, and stops the program with `AssertionError` when it's false.

@predict py What does this print?
def half(number):
    return number // 2

print("start")
assert half(10) == 5
print("ten is fine")
assert half(7) == 3.5, "half of 7 should be 3.5"
print("seven is fine")
== options
start\nten is fine\n\nAssertionError: half of 7 should be 3.5
start\nTrue\nten is fine\nFalse
start\nten is fine\nseven is fine
== output
start
ten is fine

AssertionError: half of 7 should be 3.5
== why
A true assertion is silent. The false one stops the program and shows the text after the comma. `//` drops the remainder, so `half(7)` is 3. Whether that's a bug depends on what `half` promises, and writing the test forces you to decide.
@end

## One test, three parts

```python
def test_order_of_exactly_500_ships_free():
    total = 500                 # arrange: set up what you need
    charge = shipping(total)    # act: do the one thing
    assert charge == 0          # assert: check the result
```

**Arrange, act, assert** is the usual shape. Each test checks **one behaviour**, meaning one thing the code promises to its caller, and its name says which. When `test_order_of_exactly_500_ships_free` fails, you know what broke before opening the file. A name such as `test_shipping_2` tells you nothing.

## Choosing the inputs

You can't try every number. But inputs fall into **groups** that the code should treat alike: here, orders that pay and orders that ship free. One value from each group covers the group. The mistakes gather where one group turns into the next, the **boundary**.

The shop's rule: shipping costs 50, and is free for 500 **or more**. This code has a bug that two sensible-looking tests can't see.

@walk py From no tests to a boundary test
== code
def shipping(total):
    if total > 500:
        return 0
    return 50

assert shipping(100) == 50
print("cheap order: ok")
assert shipping(900) == 0
print("big order: ok")
assert shipping(500) == 0
print("exactly 500: ok")
== step 6 7
| out: cheap order: ok
One value from the group that pays. It passes.
== step 8 9
| out: big order: ok
One value from the group that ships free. It passes too. Both groups are covered, and the bug is still there.
== step 10
| total = 500
| ask: 500 > 500 is false. What happens at this assert? :: AssertionError, because shipping gives 50 | it passes, because 500 is the limit | shipping gives 0
| out: 
| out: AssertionError
The test at the boundary is the one that fails. `>` means "more than", and the rule said "500 or more", so the code needs `>=`.
@end

@rule Which inputs to test
1. One ordinary value from **each group** the code should treat differently.
2. **Each boundary**: the value on the edge and the one just beside it, on the side where the answer changes (499 and 500).
3. The **empty** cases: zero, an empty list, an empty string.
4. Input the code should **refuse**, with a check that it does.
@end

Refusing is behaviour too. If `shipping(-1)` should raise `ValueError` (Python's error for an unusable value), the test must fail when **no** error comes. `try` runs a call, `except` catches the error if one is raised, and `else` runs only if none was:

```python
try:
    shipping(-1)
except ValueError:
    pass                       # good: it refused
else:
    assert False, "a negative total must be refused"
```

@code py Write tests that catch the bugs
You're testing `shipping(total)`. It costs 50, or nothing when the total is **500 or more**. Negative totals raise `ValueError`. Fill in `run_tests(shipping)` with assertions. Your tests are run against one correct version and four broken ones.
== starter
def run_tests(shipping):
    assert shipping(100) == 50
== solution
def run_tests(shipping):
    assert shipping(100) == 50
    assert shipping(0) == 50
    assert shipping(499) == 50
    assert shipping(500) == 0
    assert shipping(900) == 0
    try:
        shipping(-1)
    except ValueError:
        pass
    else:
        assert False, "negative totals must be refused"
== tests
def good(t):
    if t < 0: raise ValueError("negative")
    return 0 if t >= 500 else 50
def off_by_one(t):
    if t < 0: raise ValueError("negative")
    return 0 if t > 500 else 50
def forgets_negative(t): return 0 if t >= 500 else 50
def always_50(t):
    if t < 0: raise ValueError("negative")
    return 50
def free_at_zero(t):
    if t < 0: raise ValueError("negative")
    return 0 if t >= 500 or t == 0 else 50
def caught(f):
    try: run_tests(f)
    except Exception: return True
    return False
check("accepts the correct version", caught(good), False)
check("catches 'more than 500' instead of '500 or more'", caught(off_by_one), True)
check("catches a missing negative check", caught(forgets_negative), True)
check("catches never being free", caught(always_50), True)
check("catches free shipping on an empty cart", caught(free_at_zero), True)
== wrong
def run_tests(shipping):
    assert shipping(100) == 50
    assert shipping(501) == 0
== hint
Test the edge and the value beside it: 499 and 500. What should an empty cart pay?
== hint
For the error, use the `try`, `except`, `else` shape shown above.
== why
Your tests ran against code broken on purpose, in four ways, to see whether they noticed. That's called **mutation testing**, and it's a sharper question than "do my tests pass?", since a test that checks nothing also passes.
@end

@quiz A report says your tests have 100% **coverage**, meaning every line ran while they did. What does that show?
- The code is correct | Running a line proves nothing about its result. The `>` bug above ran in the first test.
- Every boundary was tested | One value can run a line. The values beside the edge need not have been tried.
+ Only that no line was left unrun | Yes. Coverage is good for finding code with no test at all. It can't see missing assertions.

@end

## Test what it does, not how

@why Why tests look from outside
Tests exist so you can change code and learn at once whether it still behaves. A test that reaches inside, checking which helper was called or how a list is stored, fails when you tidy the code even though every answer is the same. After a few false alarms, people start "fixing" tests to match the code, and the alarm stops meaning anything. Testing through what callers use keeps the test quiet during a rewrite and loud on a change in behaviour.
@end

@quiz Which test will still be useful after someone rewrites the inside of the function?
- One that checks the private helper `_calc` was called twice | A harmless rewrite breaks it.
+ One that checks that this cart gives a total of 118 | Right. It states what a caller sees.
- One that repeats the function's formula to work out the expected value | If the formula is wrong, both are wrong together. Work the number out yourself and write it down.

@end

## Standing in for the awkward parts

Some code depends on things a test can't control or shouldn't touch: the clock, a random number, a text message service that charges money. The fix is to **pass that thing in**. Then the test can pass a substitute. A **stub** returns a fixed answer ("it's 9 o'clock"). A **fake** is a small working substitute, such as a "sender" that only writes down what it was asked to send.

@code py Make it testable
`greeting` can't be tested, because its answer depends on when you run it. Let the caller pass the hour in, and use the real time when they don't.
== starter
from datetime import datetime

def greeting():
    hour = datetime.now().hour
    if hour < 12:
        return "Good morning"
    return "Hello"
== solution
from datetime import datetime

def greeting(hour=None):
    if hour is None:
        hour = datetime.now().hour
    if hour < 12:
        return "Good morning"
    return "Hello"
== tests
check("morning", greeting(9), "Good morning")
check("noon", greeting(12), "Hello")
check("midnight", greeting(0), "Good morning")
check("still works without an argument", greeting() in ("Good morning", "Hello"), True)
== wrong
from datetime import datetime
def greeting(hour=None):
    hour = hour or 13
    return "Good morning" if hour < 12 else "Hello"
== hint
Start with `def greeting(hour=None):` and ask the clock only `if hour is None`.
== why
The test now chooses the time, so noon and midnight can be checked at any time of day. `hour or ...` would be wrong, because hour 0 counts as false in Python.
@end

@code py Test with a fake
`remind(loans, today, send)` is a library's reminder job. For each loan whose `due` day is **before** `today`, it calls `send(who, message)`. Write `run_tests(remind)` so it passes a correct version and fails the broken ones. No real message may be sent, so give it a fake `send`.
== starter
def run_tests(remind):
    sent = []

    def fake_send(who, message):
        sent.append(who)

    remind([{"who": "Asha", "due": 3}], 10, fake_send)
    assert sent == ["Asha"]
== solution
def run_tests(remind):
    sent = []

    def fake_send(who, message):
        sent.append(who)

    loans = [
        {"who": "Asha", "due": 3},
        {"who": "Ben", "due": 10},
        {"who": "Chitra", "due": 12},
        {"who": "Dev", "due": 9},
    ]
    remind(loans, 10, fake_send)
    assert sent == ["Asha", "Dev"]
== tests
def good(loans, today, send):
    for loan in loans:
        if loan["due"] < today: send(loan["who"], "Please return your book")
def includes_today(loans, today, send):
    for loan in loans:
        if loan["due"] <= today: send(loan["who"], "Please return your book")
def everyone(loans, today, send):
    for loan in loans: send(loan["who"], "Please return your book")
def stops_after_one(loans, today, send):
    for loan in loans:
        if loan["due"] < today:
            send(loan["who"], "Please return your book")
            return
def nobody(loans, today, send): pass
def caught(f):
    try: run_tests(f)
    except Exception: return True
    return False
check("accepts the correct version", caught(good), False)
check("catches reminding people whose book is due today", caught(includes_today), True)
check("catches reminding everyone", caught(everyone), True)
check("catches stopping after the first reminder", caught(stops_after_one), True)
check("catches sending nothing", caught(nobody), True)
== wrong
def run_tests(remind):
    sent = []
    remind([{"who": "Asha", "due": 3}, {"who": "Ben", "due": 12}], 10, lambda who, message: sent.append(who))
    assert sent == ["Asha"]
== hint
The list of loans needs more than one person. Which days would show each mistake?
== hint
You need two overdue loans (to catch stopping early) and one due exactly on day 10 (to catch `<=`).
== why
One well-chosen list covers both groups, the boundary and "more than one". The fake lets you assert on who was contacted, which is the behaviour. The exact wording of the message isn't part of the promise, so the test leaves it alone.
@end

## A bug gets a test first

For a bug, write the test **before** the fix and watch it fail. It's called **red then green**, after the colours test tools use. A test you've never seen fail might be checking nothing: a misspelt name, a missing `assert`, the wrong function.

@code py Test first, then fix
A customer named `"Ada  Lovelace"`, typed with two spaces, crashes `initials`. First make `test_initials` catch that. Then fix `initials`.
== starter
def initials(name):
    return "".join(part[0].upper() for part in name.split(" "))

def test_initials(initials):
    assert initials("Grace Hopper") == "GH"
== solution
def initials(name):
    return "".join(part[0].upper() for part in name.split())

def test_initials(initials):
    assert initials("Grace Hopper") == "GH"
    assert initials("Ada  Lovelace") == "AL"
== tests
def old(name): return "".join(part[0].upper() for part in name.split(" "))
def caught(f):
    try: test_initials(f)
    except Exception: return True
    return False
check("your test fails on the old code", caught(old), True)
check("your test passes on your fix", caught(initials), False)
check("two spaces", initials("Ada  Lovelace"), "AL")
check("spaces at the ends", initials("  ada byron "), "AB")
check("an empty name", initials(""), "")
== wrong
def initials(name):
    return "".join(part[0].upper() for part in name.split())

def test_initials(initials):
    assert initials("Grace Hopper") == "GH"
== hint
Add an assertion with the input from the report. Run it before touching `initials`.
== hint
`name.split(" ")` leaves an empty piece between two spaces. Try `name.split()` with nothing in the brackets.
== why
The new assertion failed on the old code and passes on the new, so you know it guards this bug. It stays in the project, and if someone brings `split(" ")` back, they'll hear about it.
@end

## Running tests in a real project

Tools find and run tests for you. With **pytest** for Python, name the file `test_something.py` and each function `test_...`, then run `pytest`. In JavaScript, Node has a runner built in. Save this as `shipping.test.js` and run `node --test`:

```js
import test from 'node:test';
import assert from 'node:assert';
import { shipping } from './shipping.js';

test('an order of exactly 500 ships free', () => {
  assert.strictEqual(shipping(500), 0);
});
```

The tests in this lesson each check one function, which makes them **unit tests**. [Quality without a queue](#/learn/ship/quality), in the shipping course, covers tests that run several parts together.

@ask
? How much coverage is enough?
There's no right number. Use the report to find important code that nothing runs, then decide. Chasing 100% tends to produce tests that run lines and check little.
? Should I always write the test first?
For bugs, yes. For new code, first or straight after both work, as long as you see the test fail once, for example by breaking the code for a moment.
? What's a flaky test?
One that sometimes fails with no change to the code, often because of time, order or a network. Fix or remove it quickly, since people learn to ignore failures.
@end

@card What should a test check? :: What the code does for its caller, not how it does it inside. Then it survives a rewrite.
@card Where do you put test inputs around a limit such as "500 or more"? :: On the edge and just beside it: 500 and 499.
@card Why watch a bug's test fail before fixing? :: A test never seen failing might not check anything.
