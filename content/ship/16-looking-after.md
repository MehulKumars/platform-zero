---
title: Looking after old code
goal: Change inherited code safely, and pay debt on purpose.
min: 30
needs: ship/quality
---
A library's computer system is eleven years old. Its author left long ago. This function decides late fees, and you've been asked to "tidy it up".

@predict js What does this print?
function fee(days) {
  if (days > 30) days = 30;
  if (days < 3) return 0;
  return days * 5;
}
console.log(fee(2), fee(3), fee(45));
== options
0 15 150
0 5 150
0 15 225
== output
0 15 150
== why
Two days late is free, but on day three you pay for **all three** days. Maybe that's a bug. Maybe it's the library's rule, printed on a sign by the door. The code can't tell you.
@end

## Pin it down before you touch it

A **characterization test** records what code does today, right or wrong. You aren't judging it. You're building an alarm that rings if your tidying changes anything. If a behaviour looks wrong, ask someone who knows the rule, and change it later as its own change.

@code js Write the alarm
Fill in `pinDown(fee)` so that it passes for the function above and throws for any version that behaves differently. `same(got, want)` throws when they differ. Your tests will be run against four "tidied" versions, each with one change.
== starter
function same(got, want) {
  if (got !== want) throw new Error(`got ${got}, want ${want}`);
}

function pinDown(fee) {
  same(fee(10), 50);
}
== solution
function same(got, want) {
  if (got !== want) throw new Error(`got ${got}, want ${want}`);
}

function pinDown(fee) {
  same(fee(0), 0);
  same(fee(2), 0);
  same(fee(3), 15);
  same(fee(10), 50);
  same(fee(30), 150);
  same(fee(45), 150);
}
== tests
const make = (free, cap, charge) => (days) => { const d = Math.min(days, cap); return d < free ? 0 : charge(d); };
const all = (d) => d * 5;
const caught = (f) => { try { pinDown(f); return false; } catch { return true; } };
check("passes for today's behaviour", caught(make(3, 30, all)), false);
check("notices charging only the days after the grace period", caught(make(3, 30, (d) => (d - 2) * 5)), true);
check("notices a longer grace period", caught(make(4, 30, all)), true);
check("notices a shorter grace period", caught(make(2, 30, all)), true);
check("notices that the maximum is gone", caught(make(3, Infinity, all)), true);
== wrong
function same(got, want) {
  if (got !== want) throw new Error(`got ${got}, want ${want}`);
}
function pinDown(fee) {
  same(fee(10), 50);
  same(fee(1), 0);
  same(fee(45), 150);
}
== hint
Test each edge from both sides: the last free day and the first paid one.
== hint
To catch a missing maximum, try a number well past 30.
== why
Every `if` hides an edge, and the edges are where a tidy-up goes wrong. With the alarm in place, rewrite as boldly as you like.
@end

**Refactoring** means changing how code is arranged without changing what it does. Do it in steps small enough that, when the alarm rings, you know which edit did it.

@walk text Tidying the fee, one small step at a time
Every line is a commit, and the tests run after each.
== code
pin:    tests pass on the old function
step 1: give the numbers names
step 2: stop changing the parameter
step 3: try to "simplify" the fee
step 4: undo, keep the rule
== step 1
| tests = pass
Nothing has changed yet. You've proved that the tests describe the function as it is.
== step 2
| tests = pass
`30`, `3` and `5` become `MAX_DAYS`, `FIRST_CHARGED_DAY` and `DAILY_FEE`. A reader no longer has to guess what each number means.
== step 3
| tests = pass
`days = 30` overwrote the parameter, so `days` no longer held what the caller passed in. `const charged = Math.min(days, MAX_DAYS);` says the same thing and leaves `days` alone.
== step 4
| tests = fail: fee(3) gave 5, want 15
| ask: Someone writes "charge only the days after the free ones". What is that? :: A change of behaviour, not a refactoring | A refactoring, since the code is shorter | A bug fix that needs no discussion
It reads more sensibly, and it changes what borrowers pay. The alarm caught it at once.
== step 5
| tests = pass
You undo one small step, not a day's work. Then you take the question to the library: is paying for all the days intended? Whatever they answer, the change gets its own commit and its own test.
@end

## Debt

**Technical debt** is a metaphor, from an idea Ward Cunningham described in 1992, for what hurried or muddled code costs later. The **interest** is the extra time each change takes because of the mess. The **principal** is the time it would take to clean the mess up.

@rule Two questions about a piece of debt
Martin Fowler sorts debt by two questions.

| | Careful | Careless |
|---|---|---|
| **On purpose** | "Ship now, tidy by March", written down | "No time for design" |
| **By accident** | "Now that it's built, we see a better way" | "What's a module?" |

Then decide what to do by **interest**: how often do you have to change this code, and how much longer does each change take? Code that nobody touches charges nothing, however it looks.
@end

So old code isn't debt because it's old. A plain function that has worked for ten years may be the best thing in the project.

@sort What would you do with each?
== buckets
Pay it now
Note it and leave it
== items
1 The payment code has no tests, and you're about to change it | You're about to pay interest on it, with other people's money.
2 A report script nobody has touched in two years is ugly | It works and you aren't changing it. No interest is being charged.
1 Every new feature needs the same copied block edited in six places | It slows all future work and invites mistakes.
2 A one-off import tool has no error messages, and it runs once, tomorrow | It'll be deleted before the debt costs anything.
== why
Debt matters in proportion to how often you have to work near it. Record it where the team plans work, with what it costs, so it can be weighed against features.
@end

A manager can't weigh "the code is messy" against a feature. They can weigh days.

@open Every new membership type needs changes in six copies of the price rules. That's about 3 extra days each time, the team adds one type a month, and merging the copies would take about 8 days. One copy was missed last month and 40 people were overcharged. Write the case for your manager in a few sentences.
== model
Each new membership type costs us about 3 extra days, because the price rules are copied in six places, and last month a missed copy overcharged 40 people. At one new type a month, merging the copies (about 8 days, estimate) pays for itself in under three months. I propose doing it in small steps over the next two weeks, starting with tests of today's prices, and shipping the holiday pass in the meantime. If new types are about to stop, we should leave it.
== rubric
- States the interest in days, and the harm already done
- States the principal, and says it's an estimate
- Shows when the work pays for itself
- Proposes a plan in small steps that doesn't stop all other work
- Says what would change the answer
@end

## Replacing a part while it runs

Some code is too tangled to tidy. Rewriting all of it at once is risky, because it holds years of fixes that nobody wrote down. The **strangler** pattern, named by Martin Fowler after the fig that grows around a tree, replaces it piece by piece: put one interface in front, send each operation to the old or the new code, and move them across one at a time.

@code js Route between old and new
`router(old, fresh, modes, report)` returns `call(name, ...args)`. `old` and `fresh` are objects of functions, and `modes[name]` says what to use:

- `"new"`: call the fresh one.
- `"compare"`: call both and **return the old answer**. If the answers differ, or the fresh one throws, call `report(name)`.
- anything else, or nothing: call the old one.

Use these only on operations that read, since `compare` runs both.
== starter
function router(old, fresh, modes, report) {
  return (name, ...args) => (fresh[name] ?? old[name])(...args);
}
== solution
function router(old, fresh, modes, report) {
  return (name, ...args) => {
    if (modes[name] === "new") return fresh[name](...args);
    const answer = old[name](...args);
    if (modes[name] === "compare") {
      try {
        if (fresh[name](...args) !== answer) report(name);
      } catch {
        report(name);
      }
    }
    return answer;
  };
}
== tests
const old = { fee: (d) => d * 5, title: (b) => b.toUpperCase(), due: (d) => d + 14, shelf: () => "B2" };
const fresh = { fee: (d) => d * 5, title: (b) => b, due: () => { throw new Error("not finished"); }, shelf: () => "C9" };
const seen = [];
const modes = { fee: "new", title: "compare", due: "compare" };
const call = router(old, fresh, modes, (n) => seen.push(n));
check("a moved operation works", call("fee", 4), 20);
check("comparing returns the old answer", call("title", "emma"), "EMMA");
check("a difference is reported", seen, ["title"]);
check("a crash in the new code doesn't reach the caller", call("due", 1), 15);
check("and is reported", seen, ["title", "due"]);
check("an unlisted operation stays on the old code", call("shelf"), "B2");
modes.shelf = "new";
check("a mode can change while running", call("shelf"), "C9");
modes.fee = "compare";
call("fee", 2);
check("matching answers aren't reported", seen, ["title", "due"]);
== wrong
function router(old, fresh, modes, report) {
  return (name, ...args) => {
    if (modes[name] === "new") return fresh[name](...args);
    const answer = old[name](...args);
    if (modes[name] === "compare" && fresh[name](...args) !== answer) report(name);
    return answer;
  };
}
== wrong
function router(old, fresh, modes, report) {
  return (name, ...args) => {
    if (modes[name] === "new") return fresh[name](...args);
    if (modes[name] === "compare") {
      try {
        const answer = fresh[name](...args);
        if (answer !== old[name](...args)) report(name);
        return answer;
      } catch {
        report(name);
      }
    }
    return old[name](...args);
  };
}
== hint
Deal with `"new"` first. Every other case needs the old answer, so work it out once.
== hint
In `"compare"`, the new code isn't trusted yet: wrap its call in `try` and report from the `catch` too.
== why
`compare` lets the new code meet real input while nobody depends on it. When the reports stop, switch that operation to `"new"`, and switch it back if needed. When every operation has moved, delete the old code and the router.
@end

## Code you didn't write at all

Your app installs other people's packages, and those install more. A bad or hijacked one runs with your app's access. This is **supply-chain** risk. A package can also have an **advisory**: a public notice that some versions contain a security hole, which `npm audit` checks for.

A **lockfile** records the exact versions installed, and `npm ci` installs exactly those. Update often, a few packages at a time, reading the changes and running the tests. Ten small updates are easier to diagnose than two years of them at once.

@rule Before adding a package
1. Do you need it, or is it a few lines you can write and test?
2. Is it looked after? Check recent releases, open problems and who publishes it.
3. How much does it bring with it? Its dependencies become yours.
4. Does it want to run a script while installing? Since version 12, npm doesn't run those, or fetch dependencies from git or a web address, unless you allow it.
5. Is the name exactly right?
@end

npm also has a `min-release-age` setting, a number of days, which holds back brand-new versions until others have had a chance to notice trouble.

@spot json A pull request adds three dependencies. Which line deserves a hard look?
== code
{
  "dependencies": {
    "express": "^5.2.0",  ~~ `^` allows newer 5.x versions, and the lockfile still pins what's installed.
    "zod": "^4.1.0",  ~~ A widely used library, spelled correctly.
    "expres-rate-limit": "^1.0.0" //!!
  }
}
== why
`expres` is missing an `s`. Attackers publish names one typo away from popular ones. Check the spelling, who publishes it, and whether you need it at all.
@end

## Removing is work too

Old endpoints and options have users you've forgotten. With enough of them, someone depends on every quirk, including ones you never promised. **Deprecate** first: say it's going and by when, show what to use instead, measure who still calls it, help them move, and then remove it. A warning with no date and no help tends to be ignored.

@code js Warn before you remove
`deprecate(fn, message, warn)` returns a new function that behaves like `fn`. It calls `warn(message)` on the **first** call only, and its `calls()` method says how often it has been used.
== starter
function deprecate(fn, message, warn) {
  return fn;
}
== solution
function deprecate(fn, message, warn) {
  let count = 0;
  const wrapped = (...args) => {
    if (count === 0) warn(message);
    count++;
    return fn(...args);
  };
  wrapped.calls = () => count;
  return wrapped;
}
== tests
const warnings = [];
const add = deprecate((a, b) => a + b, "use sum()", (m) => warnings.push(m));
check("says nothing until it's used", warnings.length, 0);
check("still gives the old answers", add(2, 3), 5);
add(1, 1); add(1, 1);
check("warns once, not every time", warnings, ["use sum()"]);
check("counts every use", add.calls(), 3);
== wrong
function deprecate(fn, message, warn) {
  let count = 0;
  warn(message);
  const wrapped = (...args) => { count++; return fn(...args); };
  wrapped.calls = () => count;
  return wrapped;
}
== hint
Keep a count in a variable that the returned function can see.
== hint
Pass every argument through with `...args`, and return what `fn` returns.
== why
The count turns "surely nobody uses that" into something you can check.
@end

@quiz The old export endpoint had no calls in the last seven days. As far as anyone knows, it's unused. What now?
- Delete it today | A week can't show a monthly report or a yearly one.
+ Check logs over a longer span, announce a removal date, then turn it off in a way you can undo before deleting the code | Right. Turning it off for a while finds the caller you didn't know about, while the fix is still one switch.
- Keep it forever, in case | Every kept endpoint has to be secured, tested and understood.
@end

@quiz Which documentation is most likely to stay true?
+ A setup script and examples that CI runs on every change | Right. When they go stale, the build fails.
- A long design document in a shared drive | Nothing tells anyone when it stops matching the code.
- A comment on every line saying what it does | It repeats the code and drifts from it. Comments earn their place by saying **why**.

@end

@ask
? Should we rewrite it from scratch?
Rarely all at once. The old code holds years of fixes nobody wrote down. Replace one part at a time behind the same interface, and keep shipping.
? What should I document first in a project I inherit?
How to run it, how to deploy it, and what breaks. Write down what you had to find out, while you still remember being lost.
? How do I find out why code is like this?
Look at the commit that last changed the line with `git blame`, read its message and pull request, then ask someone who was there.
@end

@card What is a characterization test? :: A test that records what code does now, so you notice if a change alters it.
@card What are the interest and principal of technical debt? :: Interest is the extra cost of each change because of the mess. Principal is the cost of cleaning it up.
@card What does the strangler pattern do? :: Puts one interface in front of old code and moves operations to new code one at a time.
@card How do you remove something people may still use? :: Deprecate it, offer the replacement, measure use, then remove it.
