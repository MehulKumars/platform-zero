---
title: Tests that earn their keep
goal: Write tests that catch real mistakes and survive a rewrite.
min: 13
needs: py/errors
---
A test is a small program that uses your code and complains if the answer is wrong. The point isn't to prove your code works today. It's to let you **change it tomorrow** without fear.

@code py Write tests that catch the bugs
You're testing `shipping(total)`: it costs 50, or nothing when the total is **500 or more**. Negative totals raise `ValueError`. Fill in `run_tests(shipping)` with `assert`s. Your tests will be run against one correct version and four broken ones.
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
check("catches missing negative check", caught(forgets_negative), True)
check("catches never being free", caught(always_50), True)
check("catches free shipping on an empty cart", caught(free_at_zero), True)
== wrong
def run_tests(shipping):
    assert shipping(100) == 50
    assert shipping(501) == 0
== hint
Test the edge itself and both sides of it: 499, 500, 501.
== hint
For the error: call it in a `try`, `pass` on `ValueError`, and fail in the `else`.
== why
Breaking the code on purpose to see whether the tests notice is called **mutation testing**. This site checks its own problems the same way.
@end

@quiz Which test will still be useful after someone rewrites the inside of the function?
- One that checks the private helper `_calc` was called twice | A harmless rewrite breaks it.
+ One that checks: given this cart, the total is 118 | Right. Test what it does, not how.
- One that compares against a copy of the same formula | If the formula is wrong, both are wrong together.

@end

How much of each kind?

- **Unit tests** check one function. They run in milliseconds, so have lots.
- **Integration tests** check that parts fit together, such as your code and a real database. Have some.
- **End-to-end tests** use the whole product like a person would. They're slow and break easily, so keep them for the few paths that must never fail.

@code py Make it testable
`greeting` can't be tested, because its answer depends on the clock. Pass the hour in instead, with a default that uses the real time.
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
`def greeting(hour=None):`, then ask the clock only if `hour is None`.
== why
Clocks, random numbers, networks and files make code hard to test. Pass them in, and the hard part becomes a normal argument. That's all "dependency injection" means.
@end

@ask
? How much coverage is enough?
Coverage shows which lines ran, not whether anything was checked. Use it to find parts with no tests at all. Chasing 100% leads to pointless tests.
? Should I write the test first?
Try it for bugs: write a test that fails, then fix the code until it passes. For new features, first or straight after both work.
? What's a flaky test?
One that sometimes fails for no reason. Fix or delete it quickly, because people learn to ignore red builds.
@end

@card What should a test check? :: What the code does for its caller, not how it does it inside. Then it survives a rewrite.
@card What is mutation testing? :: Put small bugs into the code on purpose and see whether the tests notice.
