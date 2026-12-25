---
title: Debugging as a method
goal: Find the cause of a bug by halving the search, not by guessing.
min: 13
needs: py/dicts
---
Beginners change things until the bug goes away. Experienced engineers ask questions that cut the possibilities in half:

1. **Reproduce** it. The smallest input that fails is worth an hour.
2. **Say what you expect** at some point in the middle, and look.
3. Whichever half is wrong, look in the middle of *that* half.
4. Fix the **cause**, then write a test that would have caught it.

@quiz An average comes out wrong at the end of a five-step pipeline. Where do you look first?
- At the last step, where the number appears | If the input to that step was already wrong, you've learned little.
+ After step 3, in the middle | Right. One look rules out half the pipeline.
- At all five steps, line by line | It works, but it's the slowest way.

@end

@code py The report is wrong
`report` should return the average price of **valid** rows, but gives a wrong answer. Two bugs are hiding. Use **Step through** to watch the values instead of staring at the code.
== starter
def parse(rows):
    out = []
    for r in rows:
        name, price = r.split(",")
        out.append((name, price))
    return out

def valid(items):
    return [(n, p) for n, p in items if p and p != "n/a"]

def report(rows):
    items = valid(parse(rows))
    total = 0
    for _, price in items:
        total = float(price)
    return total / len(rows)

print(report(["tea,10", "milk,20", "bun,n/a"]))
== solution
def parse(rows):
    out = []
    for r in rows:
        name, price = r.split(",")
        out.append((name, price))
    return out

def valid(items):
    return [(n, p) for n, p in items if p and p != "n/a"]

def report(rows):
    items = valid(parse(rows))
    total = 0
    for _, price in items:
        total += float(price)
    return total / len(items) if items else 0

print(report(["tea,10", "milk,20", "bun,n/a"]))
== tests
check("the example", report(["tea,10", "milk,20", "bun,n/a"]), 15.0)
check("all valid", report(["a,1", "b,3"]), 2.0)
check("nothing valid", report(["a,n/a"]), 0)
== hint
Watch `total` as the loop runs. Does it grow?
== hint
Then look at what the total is divided by. How many rows were *valid*?
== why
Two bugs together often hide each other: fixing one makes the answer wrong in a new way. Check each step on its own.
@end

@quiz "It works on my machine." Which question helps most?
- "Have you tried restarting?" | It sometimes helps, and teaches you nothing.
+ "What's different between the two machines?" | Right: versions, settings, data, time zone, permissions. The bug lives in a difference.
- "Who wrote this code?" | That's about blame, not about the cause.

@end

@code py Shrink the failing input
Finding a small failing input by hand is slow, so let the computer do it. `fails(xs)` says whether a list triggers the bug. Write `shrink(xs, fails)`: keep removing single items while the list still fails, until no single item can be removed.
== starter
def shrink(xs, fails):
    return xs
== solution
def shrink(xs, fails):
    i = 0
    while i < len(xs):
        smaller = xs[:i] + xs[i + 1:]
        if fails(smaller):
            xs = smaller
            i = 0
        else:
            i += 1
    return xs
== tests
check("one culprit", shrink([5, 3, -1, 8], lambda xs: any(x < 0 for x in xs)), [-1])
check("needs a pair", sorted(shrink([4, 7, 1, 7, 2], lambda xs: xs.count(7) >= 2)), [7, 7])
check("already minimal", shrink([0], lambda xs: 0 in xs), [0])
big = lambda xs: sum(xs) > 10
r = shrink([1, 9, 2, 8, 1], big)
check("still fails, and nothing more can go", big(r) and not any(big(r[:i] + r[i + 1:]) for i in range(len(r))), True)
== wrong
def shrink(xs, fails):
    return [x for x in xs if fails([x])]
== hint
Try removing each item in turn. If the shorter list still fails, keep it and carry on from there.
== why
Property-based testing tools such as Hypothesis do this for you: they invent inputs, find a failure, then shrink it to something you can read.
@end

@open Think of a bug that took you far too long (or invent one). Write it up in the form a good team uses.
== model
**What happened:** orders placed after 18:30 showed the next day's date. **How we noticed:** a customer complained, and our tests all ran in the morning. **Cause:** the server used UTC and the report used local time. **Fix:** store UTC everywhere and convert only when showing it. **So it can't come back:** a test that runs at 23:59 in two time zones, and a rule that dates without a time zone fail code review.
== rubric
- States what people saw, separately from the cause
- Names the real cause, not just the line changed
- Says why it wasn't caught earlier
- Ends with something that stops it happening again
@end

@ask
? `print` or a debugger?
Both. `print` is quick and works everywhere. A debugger is better when you don't know what to print yet, because it shows everything.
? I've been stuck for two hours. What now?
Explain the problem out loud, step by step, to anyone (a rubber duck will do). Then take a break. If you're still stuck, ask for help, and show what you've already ruled out.
? The bug disappears when I look at it. Why?
It probably depends on timing or on something not initialised. Record more, add delays to make it worse, and look for shared data.
@end

@card What's the fastest way to locate a bug in a chain of steps? :: Check the middle, then the middle of the half that's wrong. Binary search.
