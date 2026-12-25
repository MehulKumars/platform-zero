---
title: Debugging as a method
goal: Find the cause of a bug with a guess you can test and a search that halves.
min: 30
---
@quiz A shop's receipt shows the wrong total. Someone edits four things at once, runs it again, and the total is right. What do they know now?
- That all four changes were needed | Possibly one did it and the other three do nothing, or do harm that hasn't shown yet.
- That the bug is fixed | It's right for this receipt. Nobody knows why it was wrong, so nobody knows which other receipts are still wrong.
+ Very little: something in the four changes affected this one total | Yes. To learn which and why, they'd have to undo them and try one at a time.

@end

An error message, when you get one, tells you where a program noticed trouble. To find the **cause**, you need to ask the program questions and believe its answers over your own memory of what the code does. **Debugging** is that search.

## The method

@rule Finding a cause
1. **Reproduce** it: find steps that make it fail every time.
2. **Shrink** those steps and the input to the smallest that still fails.
3. State what you **expected** and what **actually** happened.
4. Write down **one guess** about the cause, and pick a check that could prove the guess wrong.
5. **Halve**: check in the middle of what's still suspect, and keep the half that's wrong.
6. **Change one thing** at a time, and see what it does.
7. Fix the **cause**, then add a **test** (a small program that fails if the bug comes back).
8. Look for **siblings**: the same mistake written elsewhere.
@end

Reproducing comes first because without it you can't tell a fix from luck. If a bug shows up one time in ten and you run it once after a change, silence means nothing.

A useful guess is one you can lose. "Something's off with the data" survives any result. "The price loses its decimals when it's read from the file" can be checked: print the price right after reading it, and you'll know.

## Halving

A program is usually a chain: each step takes what the one before made. If the final result is wrong, the value was right at the start of the chain and wrong at the end, so somewhere in between it turned wrong. Look in the middle and you learn which half that happened in.

@viz Five steps, one wrong total
A café program reads a list of prices, drops sold-out items (price 0) and prints the total. The right total is 130.50 and it prints 130.
== code
lines = read_file()
items = parse(lines)
kept = remove_sold_out(items)
total = add_up(kept)
text = receipt(total)
== draw
steps = ["read", "parse", "filter", "add up", "receipt"]
def read_file(): return ["tea,40.50", "cake,60", "bun,30", "pie,0"]
def parse(lines): return [(n, int(p.split(".")[0])) for n, p in (l.split(",") for l in lines)]
def remove_sold_out(items): return [(n, p) for n, p in items if p > 0]
def add_up(items): return sum(p for _, p in items)
lines = read_file()
items = parse(lines)
kept = remove_sold_out(items)
total = add_up(kept)
show(5, array(steps, bad=4), vars(printed=total, expected="130.50"), note="The last step shows a wrong number. Any of the five could have caused it.")
show(3, array(steps, hi=2), out("kept = " + ", ".join(f"{n} {p}" for n, p in kept)), note="Look in the middle, at what the filter hands on. Tea should cost 40.50 here.", ask=("Tea already shows 40. Which steps are still suspect?", ["read, parse and filter", "add up and receipt"]))
show(3, array(steps, dim=[3, 4]), note="The value was already wrong after `filter`, so the two later steps only passed it on. Three suspects remain.")
show(1, array(steps, hi=0, dim=[3, 4]), out("lines = " + ", ".join(lines)), note="Check in the middle of what's left, after `read`. The text still says `tea,40.50`, so reading is fine.")
show(2, array(steps, hi=1, ok=0, dim=[3, 4]), out("items = " + ", ".join(f"{n} {p}" for n, p in items)), note="After `parse`, tea is 40. It went in right and came out wrong.")
show(2, array(steps, bad=1, ok=0, dim=[2, 3, 4]), note="`parse` keeps only the part before the dot. Three looks found the step, and only now is it worth reading that step's code closely.")
@end

To look at a value, print it with a label: `print("after parse:", items)`. A bare `print(items)` becomes a puzzle once there are six of them on the screen.

@quiz An order goes through eight steps and comes out wrong. Which look tells you the most first?
- At the final output again | You already know it's wrong. Another look adds nothing.
- At what step 1 produced | If it's right, you've ruled out one step of eight. You'd only get lucky if step 1 were the culprit.
+ At what step 4 produced | Right. Wrong or right, you rule out four steps. Three such looks are enough for eight.

@end

The halving works on **data** too. If a file of 2,000 lines makes an import crash, try the first 1,000. Whichever half still fails, cut it again.

@code py Shrink the failing input
Let the computer do the shrinking. `fails(xs)` is a function you're given that says whether a list still triggers the bug. Write `shrink(xs, fails)`: keep removing single items while the list still fails, until no single item can be removed. In the tests, `lambda xs: 0 in xs` is a short way to write a tiny function that takes `xs` and returns `0 in xs`.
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
`xs[:i] + xs[i + 1:]` is the list without the item at position `i`.
== hint
If the shorter list still fails, keep it and start again from position 0. If it doesn't, that item is needed, so move on.
== why
Testing each item alone misses bugs that need two things together, such as a pair of duplicates. Removing one item from the current list keeps the combination. Some testing tools, such as Hypothesis for Python, do this shrinking for you when they find a failing input.
@end

## Halving through history

Sometimes it worked last month and doesn't today. A project kept in git has every saved version, so the suspects are the **commits** (the saved versions) between the good one and the bad one. Check the middle one: if it fails, the bug came in there or earlier, and if it passes, later. This is called **binary search**.

Git can run the search. Try this on a project of your own, since the practice terminal on this site doesn't have it:

```
git bisect start
git bisect bad              # the version you're on is broken
git bisect good a1b2c3d     # this old commit worked
# git checks out a commit halfway. Test it, then type one of:
git bisect good
git bisect bad
# repeat until git names the first bad commit, then:
git bisect reset
```

@fill py Commits are numbered 1 to 1000 and everything from 613 on is broken. Finish the search.
== code
def first_bad(commits, is_bad):
    lo, hi = 0, len(commits) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if is_bad(commits[mid]):
            hi = [[mid]]
        else:
            lo = [[mid + 1||mid+1]]
    return commits[lo]

tested = []
def is_bad(commit):
    tested.append(commit)
    return commit >= 613

print(first_bad(list(range(1, 1001)), is_bad))
print(len(tested), "tests")
== output
613
10 tests
== why
`lo` and `hi` are the first and last positions that could still hold the first bad commit. A bad `mid` might be that first one, so it stays (`hi = mid`). A good `mid` can't be, so the search starts just after it (`lo = mid + 1`). Ten tests settle 1,000 commits, because 2 multiplied by itself ten times is 1,024.
@end

@why Why halving beats reading from the top
Checking steps one by one costs about one look for every two steps, on average. Halving costs one look each time the suspects double. That's 3 looks for 8 steps and 10 for 1,000. It needs two things: you must know one point where all was right, and you must be able to judge "right or wrong" at any point in between. A bug that fails at random breaks the second, which is why reproducing comes first.
@end

## Fix the cause

A page shows a price of `NaN` (JavaScript's "not a number"). You could add a line that shows 0 whenever that happens. The message disappears, and now the shop gives things away. The **symptom** is what you saw. The cause is the place where a wrong value was made, and that's where the fix goes.

@quiz After an hour, a crash stops happening. You changed a few things and aren't sure which mattered. What now?
- Commit it and move on, since it works | You've no idea whether it's fixed or only hidden. It can come back, and you'd start from nothing.
+ Undo the changes, check the crash returns, then add them back one at a time | Right. Now you'll know what fixed it, and can ask why.
- Add a `try` around the line so it can't crash again | That hides the report. The wrong value is still there.

@end

Also suspect your own newest code before the tools. A language or a popular library is used by a great many people every day, so a bug you've just met is far more likely to be in the lines only you have run. Check your assumption first: is that file the one being run, and is it saved?

@code py The report is wrong
`report` should return the average price of the **valid** rows, the ones with a price. Two bugs are hiding in it. Use **Step through** to watch the values while it runs.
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
Then look at what the total is divided by. How many rows were valid?
== why
Two bugs together can make each other harder to see: fix one and the answer is still wrong, which tempts you to undo a correct fix. Checking each step's value on its own avoids that.
@end

@order py These are steps from one bug hunt, mixed up. Put them in the order of the method, so the program prints them in order.
== lines
print("Make it happen again on my machine")
print("Cut the order down to one item that still fails")
print("Guess: the discount is applied twice. Printing it will show")
print("Remove the second discount")
print("Add a test with that one item")
print("Search the refund code for the same double discount")
== output
Make it happen again on my machine
Cut the order down to one item that still fails
Guess: the discount is applied twice. Printing it will show
Remove the second discount
Add a test with that one item
Search the refund code for the same double discount
== why
Reproduce, shrink, guess and check, fix the cause, guard it with a test, then look for siblings. Shrinking before guessing pays off because one item gives you far less to guess about than thirty.
@end

@open Think of a bug that took you far too long (or invent one). Write it up so a teammate could learn from it.
== model
**What people saw:** orders placed late in the evening showed the next day's date. **How we noticed:** a customer complained. Our tests had all run in the morning. **Cause:** the server recorded times in UTC (the world's reference clock) and the report read them as local time. **Fix:** store UTC everywhere and convert only when showing a time. **So it can't come back:** a test that uses 23:59, and a search for other places that read a stored time.
== rubric
- States what people saw, separately from the cause
- Names the real cause, and not only the line that changed
- Says why it wasn't caught earlier
- Ends with something that stops it happening again
@end

@ask
? I've been stuck for two hours. What now?
Explain the problem out loud, step by step, to anyone, or to an object on your desk. Saying "and then this value is obviously right" often sends you to check it. If you're still stuck, take a break, then ask, and list what you've ruled out.
? "It works on my machine." Where do I start?
With what differs between the two: versions, settings, data, time zone, permissions. That list is your suspects, and you can halve it too.
? The bug disappears when I add a print. Why?
It probably depends on timing, or on the order in which things finish. Printing takes time and changes that order. Record to a file with times, and run it many times.
@end

@card What makes a debugging guess worth testing? :: A result could prove it wrong.
@card A wrong value comes out of a long chain of steps. Where do you look first? :: In the middle. Then in the middle of whichever half is wrong.
@card What do you do after fixing a bug's cause? :: Add a test that fails without the fix, and look for the same mistake elsewhere.
