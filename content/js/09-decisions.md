---
title: Choosing what runs
goal: Branch with if, switch, ?: and the logical operators.
min: 28
---
@predict js A light switch with a bug in it. What prints?
const battery = 0;
if (battery) {
  console.log("Battery: " + battery + "%");
} else {
  console.log("No battery reading");
}
== options
Battery: 0%
No battery reading
nothing
== output
No battery reading
== why
There is a reading, and it's 0. But `if` turns its condition into a boolean, and 0 is falsy, so the program takes the second path. A decision in code is only as good as the question it asks, here "is this number truthy?" when the writer meant "do we have a number?".
@end

Until now every line of your programs ran, from top to bottom. An **`if` statement** lets a program skip lines. The part in brackets is the **condition**, and each pair of curly braces holds a **block** of statements.

```js
if (temperature > 30) {
  console.log("Too hot");
} else if (temperature < 10) {
  console.log("Too cold");
} else {
  console.log("Fine");
}
```

@rule How if / else if / else runs
1. Work out the first condition and turn it into a boolean, using the truthy and falsy list.
2. If it's `true`, run that block, and skip everything else in the chain.
3. If not, go to the next `else if` and do the same.
4. If no condition was true, run the `else` block. Without an `else`, nothing runs.

At most **one** block of a chain runs.
@end

JavaScript lets you leave out the braces when a block has one statement. Always write them. Without them, a second line added later looks as if it belongs to the `if` and runs every time.

## Order matters

Because the first true condition wins, conditions that overlap must go from the narrowest to the widest.

@walk js A parcel's price, checked from the top
== code
const grams = 1500;
let price;
if (grams <= 100) {
  price = 2;
} else if (grams <= 2000) {
  price = 5;
} else if (grams <= 10000) {
  price = 9;
} else {
  price = 20;
}
console.log(price);
== step 1 2
| grams = 1500
| price = undefined
`price` is declared before the chain. A name declared inside braces only exists inside them, so the answer has to be kept outside.
== step 3
`1500 <= 100` is `false`. That block is skipped.
== step 5
| ask: Which price will be stored? :: 5 | 9 | 5, then replaced by 9
`1500 <= 2000` is `true`, so this is the chosen block.
== step 6
| price = 5
`1500 <= 10000` is true as well, but it's never asked. One block ran, so the chain is over.
== step 12
| out: 5
The program carries on after the last brace.
@end

@spot js Every score of 95 gets "pass" instead of "distinction". Which line causes it?
== code
const score = 95;  ~~ the input is fine
if (score >= 50) {  //!!
  console.log("pass");  ~~ the right message for this block
} else if (score >= 80) {  ~~ a correct test that is never reached
  console.log("distinction");
} else {
  console.log("fail");  ~~ only for scores below 50
}
== why
`score >= 50` is true for every distinction too, and the first true condition wins. Test `score >= 80` first, then `score >= 50`.
@end

## Two traps in the condition

A single `=` stores a value. `if (score = 10)` puts 10 into `score` and then asks whether 10 is truthy, which it always is. You meant `===`. You'll meet this one again in a moment.

The other trap is a range. Maths lets you write 1 < x < 10, and JavaScript accepts it, but reads it as two separate comparisons.

@walk js Why 1 < x < 10 is true for 50
== given
const x = 50;
== step
| expr: 1 < x < 10
Both operators have the same rank, so the left one goes first.
== step
| expr: «true» < 10
`1 < 50` is `true`. That's all that's left of `x`.
== step
| ask: What does true < 10 compare? :: the numbers 1 and 10 | the strings "true" and "10" | nothing, it is an error
| expr: «1» < 10
The less-than list turns `true` into the number 1.
== step
| expr: «true»
The result is `true` for **any** `x`, since both `true` and `false` become numbers below 10.
@end

To ask two things, you need an operator that combines them.

## And, or, not

`&&` means "and", `||` means "or", and `!` means "not". A range is two questions joined: `x > 1 && x < 10`.

`!x` turns `x` into a boolean and flips it. `!!x` flips twice, which gives the same answer as `Boolean(x)`.

`&&` and `||` do something you might not expect. They don't answer `true` or `false`. They hand back **one of the two values themselves**.

@rule What && and || give back
- `a && b`: if `a` is falsy, the result is `a`, and `b` is **never worked out**. Otherwise the result is `b`.
- `a || b`: if `a` is truthy, the result is `a`, and `b` is **never worked out**. Otherwise the result is `b`.
- `&&` ranks above `||`, so it grabs its two neighbours first.

Skipping the right side is called **short-circuiting**.
@end

@predict js Which lines print, and what?
console.log("tea" && "milk");
console.log(0 || "none");
console.log("" && console.log("A"));
console.log("x" || console.log("B"));
== options
true\ntrue\nfalse\ntrue
milk\nnone\n\nx
milk\nnone\nA\n\nB\nx
milk\n0\n\nx
== output
milk
none

x
== why
`"tea"` is truthy, so `&&` hands back the right side. `0` is falsy, so `||` does too. In the third line `""` is falsy, so `&&` returns that empty string (you see an empty line) and never runs `console.log("A")`. In the last line `"x"` is truthy, so "B" is never printed.
@end

Used in an `if`, the returned value is turned into a boolean, so `&&` and `||` behave the way the words suggest.

@walk js "" || 0 || "x" && null
== step
| expr: "" || 0 || "x" && null
`&&` ranks higher, so this reads as `"" || 0 || ("x" && null)`. The values are still visited from left to right.
== step
| expr: «0» || "x" && null
The first `||` sees `""`, which is falsy, so it hands back the right side, `0`.
== step
| ask: 0 is falsy. What happens now? :: the right side is worked out | the result is 0 | the result is false
| expr: 0 || «null»
The second `||` needs its right side. `"x"` is truthy, so `&&` hands back `null`.
== step
| expr: «null»
`0` is falsy, so `||` hands back the right side. The answer is `null`, not `false`.
@end

@predict js Two conditions that look reasonable. What prints?
let role = "guest";
if (role = "admin") {
  console.log("welcome, admin");
}
console.log(role);

const day = "tue";
if (day === "sat" || "sun") {
  console.log("weekend");
}
== output
welcome, admin
admin
weekend
== why
The first condition has a single `=`, so it stores `"admin"` in `role` and then tests that string, which is truthy. The second reads as `(day === "sat") || "sun"`. The left side is `false`, so `||` hands back `"sun"`, a truthy string, on every day of the week. Each side needs its whole question: `day === "sat" || day === "sun"`.
@end

## Defaults, and the ?? operator

Because `||` hands back a value, people use it to fill a gap: `name || "guest"` gives the name, or `"guest"` if there's none. It also replaces `0` and `""`, which may be real answers. `??` replaces **only** `null` and `undefined`.

| `x` | `x \|\| 10` | `x ?? 10` |
|---|---|---|
| `undefined` or `null` | `10` | `10` |
| `0` | `10` | `0` |
| `""` | `10` | `""` |
| `false` | `10` | `false` |

@why Why there are two
`||` came first, and returning one of its operands was chosen on purpose when the language was standardised, which made the default-value habit possible. The habit misfires when zero or empty text is a real choice. `??` was added in 2020 for that case. Changing what `||` does would have broken existing pages, so it needed a new sign. You also can't write `??` next to `||` or `&&` without brackets. That's a syntax error, so that nobody has to guess the order.
@end

@fill js A score of 0 must stay 0, and a missing nickname becomes "anon"
== code
const score = 0;
const nickname = null;
console.log(score [[??]] 100);
console.log(nickname [[??]] "anon");
== output
0
anon
== why
The first blank has to be `??`, since `||` would swap the real 0 for 100. In the second, `||` would print the same for `null`, but `??` says what you mean: "if it's missing".
@end

Each of the three has a short form that also stores the result. `a ||= b` stores `b` only if `a` is falsy, `a &&= b` only if `a` is truthy, and `a ??= b` only if `a` is `null` or `undefined`.

@code js Safe volume
`settings` is an object, and `settings.volume` reads the value stored in it under `volume`, or `undefined` if there's none. The function around your line is ready: `return` hands back its answer. Give the chosen volume, or 50 if nobody chose. Zero is a choice: some people want silence.
== starter
function volume(settings) {
  return settings.volume || 50;
}
== solution
function volume(settings) {
  return settings.volume ?? 50;
}
== tests
check("chosen", volume({ volume: 80 }), 80);
check("not chosen", volume({}), 50);
check("null counts as not chosen", volume({ volume: null }), 50);
check("silence is respected", volume({ volume: 0 }), 0);
== wrong
function volume(settings) {
  return settings.volume ? settings.volume : 50;
}
== hint
Which values does `||` treat as "nothing here"? One of them is a real volume.
== hint
The operator that falls back only for `null` and `undefined` is two question marks.
== why
`??` asks "is it missing?" and `||` asks "is it falsy?".
@end

## Choosing a value, and choosing among many

When both paths only pick a value, `condition ? a : b` is shorter. If the condition is truthy the result is `a`, otherwise `b`, and only that one is worked out. It's an expression, so it fits where an `if` can't, such as inside a template string:

```js
const label = `${count} item${count === 1 ? "" : "s"}`;
```

When one value is compared against several fixed choices, there's `switch`. It compares with `===`, jumps to the matching `case`, and then **runs on downwards** until it meets `break`. `default` is where it goes if nothing matches.

@predict js
const size = "M";
switch (size) {
  case "S":
    console.log("small");
    break;
  case "M":
    console.log("medium");
  case "L":
    console.log("large");
    break;
  default:
    console.log("unknown");
}
== output
medium
large
== why
`"M"` matches the second case. There's no `break` after "medium", so execution runs straight into the lines of `case "L"` without testing it. This is called **fall-through**. It's useful when two cases share code (`case "S":` directly followed by `case "XS":`) and a bug the rest of the time. If a case declares a `const` or `let`, wrap that case in braces, because the whole `switch` is otherwise one block and two cases can't both declare the same name.
@end

@code js Ticket prices
A museum charges by age. Under 5 is free, 5 to 15 costs 6, 16 to 64 costs 12, and 65 or over costs 8. `age` arrives as a number. Anything below 0 should give `null`.

`price` receives `age`, and `return` hands the answer back and stops the function there.
== starter
function price(age) {
  return 12;
}
== solution
function price(age) {
  if (age < 0) {
    return null;
  }
  if (age < 5) {
    return 0;
  }
  if (age < 16) {
    return 6;
  }
  if (age < 65) {
    return 12;
  }
  return 8;
}
== tests
check("a baby", price(0), 0);
check("age 4 is still free", price(4), 0);
check("age 5 pays the child price", price(5), 6);
check("age 15", price(15), 6);
check("age 16 pays full", price(16), 12);
check("age 64", price(64), 12);
check("age 65 gets the reduced price", price(65), 8);
check("a negative age", price(-1), null);
== wrong
function price(age) {
  if (age < 0) { return null; }
  if (age <= 5) { return 0; }
  if (age <= 15) { return 6; }
  if (age <= 65) { return 12; }
  return 8;
}
== wrong
function price(age) {
  if (age < 5) { return 0; }
  if (age < 16) { return 6; }
  if (age < 65) { return 12; }
  return 8;
}
== hint
Handle the odd input first, then go up the ages. Once `age < 5` has been ruled out, the next test doesn't need to say "5 or more".
== hint
Test the boundary ages in your head: 5, 16 and 65. Should each go with the group below or above?
== why
Each test can stay short because the earlier ones already returned. The mistakes hide at the edges, so those are the ages to test: 4 and 5, 15 and 16, 64 and 65.
@end

@code js Leap years, twice
A year is a leap year if it divides by 4. Except that years dividing by 100 are not, unless they also divide by 400. So 2024 and 2000 are leap years, and 1900 isn't.

Write it twice: `leapSteps` with `if` statements, and `leapOne` as a single expression using `&&`, `||` and `!==` or `===`. `%` gives the remainder.
== starter
function leapSteps(year) {
  return year % 4 === 0;
}

function leapOne(year) {
  return year % 4 === 0;
}
== solution
function leapSteps(year) {
  if (year % 400 === 0) {
    return true;
  }
  if (year % 100 === 0) {
    return false;
  }
  return year % 4 === 0;
}

function leapOne(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}
== tests
check("steps: 2024", leapSteps(2024), true);
check("steps: 2023", leapSteps(2023), false);
check("steps: 1900", leapSteps(1900), false);
check("steps: 2000", leapSteps(2000), true);
check("one expression: 2024", leapOne(2024), true);
check("one expression: 2023", leapOne(2023), false);
check("one expression: 1900", leapOne(1900), false);
check("one expression: 2000", leapOne(2000), true);
== wrong
function leapSteps(year) {
  if (year % 4 === 0) { return true; }
  if (year % 100 === 0) { return false; }
  return year % 400 === 0;
}
function leapOne(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}
== wrong
function leapSteps(year) {
  if (year % 400 === 0) { return true; }
  if (year % 100 === 0) { return false; }
  return year % 4 === 0;
}
function leapOne(year) {
  return year % 4 === 0 && year % 100 !== 0 || year % 100 === 0;
}
== hint
In the `if` version, which of the three rules is the most specific? Test it first.
== hint
For one expression, say it in words: it divides by 4, **and** (it doesn't divide by 100 **or** it divides by 400).
== hint
`year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)`. The brackets matter, since `&&` would otherwise grab first.
== why
Both say the same thing. The `if` version orders the rules from the rarest exception to the general case. The single expression needs brackets around the `||`, because `&&` ranks higher.
@end

@ask
? `if` chain or `switch`?
Use `switch` when one value is checked against fixed choices such as `"S"`, `"M"`, `"L"`. Use `if` for ranges or when each branch asks a different question.
? Can I put one `?:` inside another?
It's allowed and soon unreadable. Two levels, written one per line, is about the limit. Past that, use `if`.
? Should I write `if (done === true)`?
If `done` is a boolean, `if (done)` says the same. For anything else, such as a count that may be 0, write the comparison you mean: `count !== undefined`.
@end

@card How many blocks of an <code>if / else if / else</code> chain can run? :: At most one: the first whose condition is truthy.
@card What does <code>a || b</code> give back? :: <code>a</code> itself if it's truthy, otherwise <code>b</code>. <code>b</code> isn't worked out when <code>a</code> wins.
@card When do <code>??</code> and <code>||</code> differ? :: When the left side is falsy but not missing, such as 0 or "". <code>??</code> keeps it.
@card What happens in a <code>switch</code> case without <code>break</code>? :: Execution runs on into the next case's lines without testing it.
