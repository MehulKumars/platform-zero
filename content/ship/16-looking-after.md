---
title: Looking after old code
goal: Change code you didn't write without breaking what people rely on.
min: 15
needs: work/testing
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

A **characterization test** records what code does today, right or wrong. You aren't judging it. You're building an alarm that rings if your tidying changes anything. If a behaviour looks wrong, ask, and change it later as its own change.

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

## Debt you choose, and debt you don't

**Technical debt** is work you'll pay for later because of how something was built. It can be a sensible loan: a quick version to meet a date, written down, with a plan. It's worse when nobody knows it was taken.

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

## Code you didn't write at all

Your app installs other people's packages, and those install more. A bad or hijacked one runs with your app's access. This is **supply-chain** risk.

A **lockfile** records the exact versions installed, and `npm ci` installs exactly those. Update often, a few packages at a time, reading the changes. Since version 12, npm doesn't run your dependencies' install scripts unless you approve them. npm also has a `min-release-age` setting, which holds back brand-new versions until others have had a chance to notice trouble.

@spot json A pull request adds three dependencies. Which line deserves a hard look?
== code
{
  "dependencies": {
    "express": "^5.3.0",  ~~ `^` allows newer 5.x versions, and the lockfile still pins what's installed.
    "zod": "^4.6.7",  ~~ A widely used library, spelled correctly.
    "expres-rate-limit": "^1.0.0" //!!
  }
}
== why
`expres` is missing an `s`. Attackers publish names one typo away from popular ones. Check the spelling, who publishes it, and whether you need it at all.
@end

## Removing is work too

Old endpoints and options have users you've forgotten. **Deprecate** first: say it's going, show what to use instead, measure who still calls it, and remove it when the number reaches zero or the date you gave arrives.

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
@card What does a lockfile do? :: It records the exact versions installed, so every machine gets the same ones.
@card How do you remove something people may still use? :: Deprecate it, offer the replacement, measure use, then remove it.
