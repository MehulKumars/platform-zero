---
title: Debugging as a method
goal: Find the cause of a bug with a guess you can test and a search that halves.
min: 20
v: 2
needs: js/stack-traces
---
A café's till adds up an order and gets 130. It should be 130.50. Nothing crashes and there's no message to read. Someone starts changing things.

@quiz They change four things at once, run it again, and the total is right. What do they know now?
- That all four changes were needed | Possibly one did it and the other three do nothing, or do harm that hasn't shown yet.
- That the bug is fixed | It's right for this order. Nobody knows why it was wrong, so nobody knows which other orders are still wrong.
+ Very little: something in the four changes affected this one total | Yes. To learn which and why, they'd have to undo them and try one at a time.

@end

**Debugging** is the search for the cause of a problem. You ask the program questions, and you believe its answers over your memory of what the code does.

@flow One round of the search
== between You | The program
== steps
1 . Make it fail every time
1 . Write down one guess
1 > 2 A check that could prove it wrong
2 > 1 An answer
1 . Keep the guess or drop it
@end

## Make it fail on purpose

To **reproduce** a bug means finding steps that make it fail every time. Without that you can't tell a fix from luck. If it fails one time in ten and you try once after a change, silence means nothing.

Then **shrink** the steps and the data to the smallest that still fails. A two item order that fails leaves far less to suspect than a thirty item one.

@pic Cutting down a failing order
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="14" width="440" height="42" rx="8"/>
  <text x="230" y="41">30 items: wrong total</text>
  <rect class="box" x="60" y="70" width="340" height="42" rx="8"/>
  <text x="230" y="97">8 items: still wrong</text>
  <rect class="mark" x="110" y="126" width="240" height="42" rx="8"/>
  <text x="230" y="153">1 item: tea, 40.50</text>
</svg>
== alt
Three boxes getting narrower. A wrong total with 30 items, then with 8, then with just one item, tea at 40.50.
@end

@code js Shrink the failing input
Let the computer do the shrinking. `fails(xs)` is a function you're given that says whether a list still triggers the bug. Write `shrink(xs, fails)`: keep removing single items while the list still fails, until no single item can be removed.
== starter
function shrink(xs, fails) {
  return xs;
}
== solution
function shrink(xs, fails) {
  let i = 0;
  while (i < xs.length) {
    const smaller = xs.filter((_, j) => j !== i);
    if (fails(smaller)) {
      xs = smaller;
      i = 0;
    } else {
      i += 1;
    }
  }
  return xs;
}
== tests
check("one culprit", shrink([5, 3, -1, 8], (xs) => xs.some((x) => x < 0)), [-1]);
check("needs a pair", shrink([4, 7, 1, 7, 2], (xs) => xs.filter((x) => x === 7).length >= 2), [7, 7]);
check("already minimal", shrink([0], (xs) => xs.includes(0)), [0]);
const big = (xs) => xs.reduce((a, b) => a + b, 0) > 10;
const r = shrink([1, 9, 2, 8, 1], big);
check("still fails, and nothing more can go", big(r) && r.every((_, i) => !big(r.filter((x, j) => j !== i))), true);
== wrong
function shrink(xs, fails) {
  return xs.filter((x) => fails([x]));
}
== hint
`xs.filter((_, j) => j !== i)` is the list without the item at position `i`.
== hint
If the shorter list still fails, keep it and start again from position 0. If it doesn't, that item is needed, so move on.
== why
Testing each item alone misses bugs that need two things together, such as a pair of duplicates. Removing one item at a time from the current list keeps the combination. Some testing tools do this shrinking for you when they find a failing input.
@end

## Halve what's suspect

A program is usually a chain: each step takes what the one before made. If the end is wrong, the value was right at the start and turned wrong somewhere between. Look in the middle and you learn which half.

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

To look at a value, print it with a label: `console.log("after parse:", items)`. Six unlabelled lines on a screen are a puzzle of their own.

@quiz An order goes through eight steps and comes out wrong. Which look tells you the most first?
- At the final output again | You already know it's wrong. Another look adds nothing.
- At what step 1 produced | If it's right, you've ruled out one step of eight.
+ At what step 4 produced | Right. Wrong or right, you rule out four steps. Three such looks are enough for eight.

@end

## Halve the history

Sometimes it worked last month and doesn't today. In a git project, the suspects are the **commits** between the good version and the bad one. Test the middle one: if it fails, the bug came in there or earlier, and if it passes, later. This is called **binary search**.

@pic Which commit broke it?
<svg viewBox="0 0 460 150">
  <path d="M42 70h376"/>
  <circle class="good" cx="42" cy="70" r="20"/>
  <circle class="box" cx="136" cy="70" r="20"/>
  <circle class="mark" cx="230" cy="70" r="20"/>
  <circle class="box" cx="324" cy="70" r="20"/>
  <circle class="bad" cx="418" cy="70" r="20"/>
  <text x="42" y="120">works</text>
  <text x="418" y="120">broken</text>
  <text x="230" y="30">test this first</text>
</svg>
== alt
Five commits in a row. The oldest works and the newest is broken. The middle one is the first to test.
@end

Git can run the search for you. Try it on a project of your own, since the practice terminal on this site doesn't have it:

```sh
git bisect start
git bisect bad              # the version you're on is broken
git bisect good a1b2c3d     # this old commit worked
# git checks out a commit halfway. Test it, then type one of:
git bisect good
git bisect bad
# repeat until git names the first bad commit, then:
git bisect reset
```

@fill js Commits are numbered 1 to 1000 and everything from 613 on is broken. `isBad(commit)` says whether one is. Finish the search.
== code
function firstBad(commits, isBad) {
  let lo = 0;
  let hi = commits.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (isBad(commits[mid])) hi = [[mid]];
    else lo = [[mid + 1||mid+1]];
  }
  return commits[lo];
}

let tests = 0;
const commits = [];
for (let i = 1; i <= 1000; i++) commits.push(i);
console.log(firstBad(commits, (c) => { tests++; return c >= 613; }));
console.log(tests, "tests");
== output
613
10 tests
== why
`lo` and `hi` are the first and last positions that could still hold the first bad commit. A bad `mid` might be that first one, so it stays (`hi = mid`). A good `mid` can't be, so the search starts just after it. Ten tests settle 1,000 commits, because 2 multiplied by itself ten times is 1,024.
@end

@why Why halving beats reading from the top
Checking one by one costs about one look for every two steps. Halving costs one more look each time the suspects double: 3 looks for 8 steps, 10 for 1,000. It needs a point where all was right, and a way to judge "right or wrong" in between. A bug that fails at random breaks the second, which is why reproducing comes first.
@end

## Guess, change one thing, fix

A useful guess is one you can lose. "Something's off with the data" survives any result. "The price loses its decimals when it's read" can be checked: print the price right after reading it, and you'll know. Change **one thing** at a time.

### Fix the cause

The **symptom** is what you saw. The cause is the place where a wrong value was made, and that's where the fix goes. Hiding the message, say by showing 0 whenever a price is missing, only gives things away for free.

@code js The report is wrong
`report` should return the average price of the **valid** rows, the ones with a price. Two bugs are hiding in it. Add `console.log` lines to watch the values.
== starter
function report(rows) {
  const items = rows
    .map((r) => r.split(","))
    .filter(([, price]) => price !== "n/a");
  let total = 0;
  for (const [, price] of items) {
    total = Number(price);
  }
  return total / rows.length;
}

console.log(report(["tea,10", "milk,20", "bun,n/a"]));
== solution
function report(rows) {
  const items = rows
    .map((r) => r.split(","))
    .filter(([, price]) => price !== "n/a");
  let total = 0;
  for (const [, price] of items) {
    total += Number(price);
  }
  return items.length ? total / items.length : 0;
}

console.log(report(["tea,10", "milk,20", "bun,n/a"]));
== tests
check("the example", report(["tea,10", "milk,20", "bun,n/a"]), 15);
check("all valid", report(["a,1", "b,3"]), 2);
check("nothing valid", report(["a,n/a"]), 0);
== wrong
function report(rows) {
  const items = rows.map((r) => r.split(",")).filter(([, price]) => price !== "n/a");
  let total = 0;
  for (const [, price] of items) total += Number(price);
  return total / rows.length;
}
== hint
Print `total` inside the loop. Does it grow?
== hint
Then look at what the total is divided by. How many rows were valid?
== why
Two bugs together can hide each other: fix one and the answer is still wrong, which tempts you to undo a correct fix. Checking each value on its own avoids that.
@end

## Finish the job

A bug isn't done when the message goes away. Add a **test**: a small program that fails if the bug comes back. Then look for **siblings**, the same mistake written somewhere else.

@rule Finding a cause
1. **Reproduce** it, then **shrink** it.
2. Say what you **expected** and what **actually** happened.
3. Write **one guess**, with a check that could prove it wrong.
4. **Halve** what's still suspect.
5. **Change one thing** at a time.
6. Fix the **cause**, add a test, look for siblings.
@end

@order text Put one bug hunt in the order of the method.
== lines
Make it happen again on my machine
Cut the order down to one item that still fails
Guess: the discount is applied twice. Print the price to check
Remove the second discount
Add a test with that one item
Search the refund code for the same double discount
== why
Reproduce, shrink, guess and check, fix the cause, guard it with a test, then look for siblings. Shrinking before guessing pays off, because one item gives you far less to guess about than thirty.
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
? A crash stopped and I don't know which change did it. Is that fine?
No. Undo the changes, check that the crash comes back, then add them one at a time. Also suspect your own newest code before a popular language or library.
@end

@card What makes a debugging guess worth testing? :: A result could prove it wrong.
@card A wrong value comes out of a long chain of steps. Where do you look first? :: In the middle. Then in the middle of whichever half is wrong.
@card What do you do after fixing a bug's cause? :: Add a test that fails without the fix, and look for the same mistake elsewhere.
