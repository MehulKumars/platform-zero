---
title: And, or, not
goal: Turn a rule with several parts into one condition.
min: 15
v: 2
---
A museum has a sign on its door, and its ticket program has to follow it. The rule on the sign holds two questions about one visitor.

@pic The sign at the door
<svg viewBox="0 0 440 140">
  <rect class="main" x="80" y="10" width="280" height="120" rx="8"/>
  <text class="big" x="220" y="45">FREE ENTRY</text>
  <text x="220" y="80">children under 6</text>
  <text x="220" y="108">people of 65 and over</text>
</svg>
== alt
A sign reading: free entry for children under 6 and people of 65 and over.
@end

@quiz Who gets in free under this sign?
+ A child of 4 and a woman of 70, each of them | Right. Passing one of the two tests is enough.
- Only someone who is under 6 and also 65 or over | No age is both, so nobody would ever get in free.
- Everyone between 6 and 65 | Those are the people who pay.

@end

## Either one: ||

### "Or" in code

The sign says "and", but it means that **either** test is enough. In code, "or" is written `||`, two upright bars.

@see js The door rule
const age = 70;
console.log(age < 6 || age >= 65);
== output
true
@end

@pic Either end of the line is free
<svg viewBox="0 0 440 120">
  <rect class="good" x="20" y="40" width="110" height="40" rx="8"/>
  <rect class="box" x="130" y="40" width="180" height="40" rx="8"/>
  <rect class="good" x="310" y="40" width="110" height="40" rx="8"/>
  <text x="75" y="65">free</text>
  <text x="220" y="65">pays</text>
  <text x="365" y="65">free</text>
  <text class="code" x="75" y="28">age &lt; 6</text>
  <text class="code" x="365" y="28">age &gt;= 65</text>
  <text class="soft" x="130" y="105">6</text>
  <text class="soft" x="310" y="105">65</text>
</svg>
== alt
Ages under 6 and from 65 are free. The ages between pay.
@end

### When is it true?

`a || b` is `true` when at least one side is `true`. It's `false` only when both are. The bar is usually on the same key as `\`.

@fill js The café is closed on Mondays and Tuesdays
== code
const day = "tue";
if (day === "mon" [[||]] day === "tue") {
  console.log("Closed today");
}
== output
Closed today
== why
Each side of `||` is a whole question. `day === "mon" || "tue"` would not ask about Tuesday at all, and the block would run every day of the week.
@end

## Both at once: &&

### A range needs both

"And" is written `&&`. `a && b` is `true` only when **both** sides are `true`. Use it for a range: from 6 up to 15 means at least 6, and at most 15.

@see js A child's ticket
const age = 9;
console.log(age >= 6 && age <= 15);
== output
true
@end

### Name the value both times

@pic A range is where both are true
<svg viewBox="0 0 440 150">
  <rect class="mark" x="120" y="20" width="300" height="34" rx="8"/>
  <text class="code" x="270" y="43">age &gt;= 6</text>
  <rect class="mark" x="20" y="64" width="300" height="34" rx="8"/>
  <text class="code" x="170" y="87">age &lt;= 15</text>
  <rect class="good" x="120" y="112" width="200" height="30" rx="8"/>
  <text x="220" y="133">both: 6 to 15</text>
</svg>
== alt
One bar starts at 6 and runs up, another runs up to 15. They overlap from 6 to 15.
@end

English lets you say "over 5 and under 16" and name the person once. JavaScript doesn't.

@code js Repair the range
This should show `Child ticket` for ages 6 to 15. Run it, read the error, and fix the condition.
== starter
const age = 9;
if (age >= 6 && <= 15) {
  console.log("Child ticket");
}
== solution
const age = 9;
if (age >= 6 && age <= 15) {
  console.log("Child ticket");
}
== tests
const run = (n) => { const got = []; new Function('console', src.replace(/(const|let) age = [^;\n]+;?/, 'const age = ' + n + ';'))({ log: (...a) => got.push(a.join(' ')) }); return got.join('\n'); };
check("9 gets a child ticket", out(), "Child ticket");
check("6 and 15 do too", [run(6), run(15)], ["Child ticket", "Child ticket"]);
check("5 and 16 don't", [run(5), run(16)], ["", ""]);
== wrong
const age = 9;
if (age >= 6 || age <= 15) {
  console.log("Child ticket");
}
== wrong
const age = 9;
if (age > 6 && age < 15) {
  console.log("Child ticket");
}
== hint
The right side of `&&` has no value to compare. What is supposed to be `<= 15`?
== hint
`age >= 6 && age <= 15`
== why
`&&` joins two complete questions. `<= 15` on its own is half a question, so JavaScript reports a `SyntaxError` and runs nothing.
@end

## Not: !

### Flipping an answer

An exclamation mark in front of a boolean flips it. `!true` is `false`, and `!false` is `true`. Read it as "not".

It reads well with a variable that is already a yes or no.

@see js Not a member
const isMember = false;
if (!isMember) {
  console.log("Would you like to join?");
}
== output
Would you like to join?
@end

@quiz `isOpen` holds `true`. What happens to the block of `if (!isOpen)`?
+ It's skipped | Right. `!isOpen` is `false`.
- It runs | It would run if `isOpen` were `false`.
- It's an error | `!` works on any boolean.

@end

## Brackets when you mix them

A second sign: free under 6 or from 65, **but not at weekends**. A four-year-old arrives on a Saturday.

@pic Which pair is taken together
<svg viewBox="0 0 440 150">
  <text class="soft" x="220" y="22">no brackets</text>
  <rect class="box" x="20" y="35" width="110" height="36" rx="8"/>
  <text x="75" y="58">under 6</text>
  <text x="152" y="58">||</text>
  <rect class="mark" x="175" y="35" width="245" height="36" rx="8"/>
  <text x="297" y="58">65 up &amp;&amp; weekday</text>
  <text class="soft" x="220" y="100">with brackets</text>
  <rect class="mark" x="20" y="110" width="245" height="36" rx="8"/>
  <text x="142" y="133">under 6 || 65 up</text>
  <text x="288" y="133">&amp;&amp;</text>
  <rect class="box" x="310" y="110" width="110" height="36" rx="8"/>
  <text x="365" y="133">weekday</text>
</svg>
== alt
Without brackets the age 65 test and the weekday test are grouped. With brackets the two age tests are grouped.
@end

@predict js Who did the programmer let in?
const age = 4;
const isWeekend = true;
console.log(age < 6 || age >= 65 && !isWeekend);
console.log((age < 6 || age >= 65) && !isWeekend);
== options
true\nfalse
false\nfalse
true\ntrue
== output
true
false
== why
`&&` is worked out before `||`, the way `*` comes before `+`. So the first line lets every small child in, weekend or not. The brackets in the second line say what the sign says.
@end

@walk js The same two lines, step by step
== given
const age = 4;
const isWeekend = true;
== step
| expr: age < 6 || age >= 65 && !isWeekend
Without brackets.
== step
| expr: «true» || «false» && «false»
First the three small questions.
== step
| expr: true || «false»
`&&` goes first, taking the two on the right.
== step
| expr: «true»
One side of `||` is `true`, so the answer is `true`.
== step
| expr~: (age < 6 || age >= 65) && !isWeekend
Now with brackets, which are worked out first.
== step
| expr~: («true») && «false»
| ask: And the result? :: false | true
The age test gives `true`. `!isWeekend` is `false`, because it is the weekend.
== step
| expr~: «false»
`&&` needs both sides.
@end

When you mix `&&` and `||`, write the brackets, even where they change nothing. A reader shouldn't have to remember which goes first.

## On your own

@pic Ask in this order
<svg viewBox="0 0 440 190">
  <rect class="main" x="20" y="10" width="260" height="40" rx="8"/>
  <text x="150" y="35">under 6, or 65 and over?</text>
  <line x1="285" y1="30" x2="335" y2="30"/>
  <polygon class="solid" points="335,30 326,25 326,35"/>
  <rect class="good" x="340" y="10" width="80" height="40" rx="8"/>
  <text x="380" y="35">0</text>
  <line x1="150" y1="55" x2="150" y2="75"/>
  <polygon class="solid" points="150,75 145,66 155,66"/>
  <rect class="main" x="20" y="80" width="260" height="40" rx="8"/>
  <text x="150" y="105">student, and a weekday?</text>
  <line x1="285" y1="100" x2="335" y2="100"/>
  <polygon class="solid" points="335,100 326,95 326,105"/>
  <rect class="good" x="340" y="80" width="80" height="40" rx="8"/>
  <text x="380" y="105">6</text>
  <line x1="150" y1="125" x2="150" y2="145"/>
  <polygon class="solid" points="150,145 145,136 155,136"/>
  <rect class="box" x="20" y="150" width="260" height="35" rx="8"/>
  <text x="150" y="173">everyone else</text>
  <line x1="285" y1="167" x2="335" y2="167"/>
  <polygon class="solid" points="335,167 326,162 326,172"/>
  <rect class="good" x="340" y="150" width="80" height="35" rx="8"/>
  <text x="380" y="173">12</text>
</svg>
== alt
First the free rule gives 0, then the student rule gives 6, and everyone else pays 12.
@end

@code js The ticket desk
Set `price` from this sign, then show it. A full ticket is 12.

- Under 6, or 65 and over: free, so 0.
- A student on a weekday: 6.
- Everyone else: 12.
== starter
const age = 20;
const isStudent = true;
const isWeekend = false;
let price = 12;

console.log(price);
== solution
const age = 20;
const isStudent = true;
const isWeekend = false;
let price = 12;

if (age < 6 || age >= 65) {
  price = 0;
} else if (isStudent && !isWeekend) {
  price = 6;
}
console.log(price);
== tests
const run = (a, s, w) => { const got = []; new Function('console', src.replace(/(const|let) age = [^;\n]+;?/, 'const age = ' + a + ';').replace(/(const|let) isStudent = [^;\n]+;?/, 'const isStudent = ' + s + ';').replace(/(const|let) isWeekend = [^;\n]+;?/, 'const isWeekend = ' + w + ';'))({ log: (...x) => got.push(x.join(' ')) }); return got.join('\n'); };
check("a student on a weekday pays 6", out(), "6");
check("a student at the weekend pays 12", run(20, true, true), "12");
check("an adult who isn't a student pays 12", run(30, false, false), "12");
check("5 and 65 are free, even at the weekend", [run(5, false, true), run(65, false, true)], ["0", "0"]);
check("6 and 64 are not free", [run(6, false, false), run(64, false, false)], ["12", "12"]);
check("a child under 6 stays free with a student card", run(4, true, false), "0");
== wrong
const age = 20;
const isStudent = true;
const isWeekend = false;
let price = 12;
if (age < 6 && age >= 65) {
  price = 0;
} else if (isStudent && !isWeekend) {
  price = 6;
}
console.log(price);
== wrong
const age = 20;
const isStudent = true;
const isWeekend = false;
let price = 12;
if (age < 6 || age >= 65) {
  price = 0;
} else if (isStudent || !isWeekend) {
  price = 6;
}
console.log(price);
== hint
Deal with the free tickets first. After that, only one more rule changes the price.
== hint
The free rule is "under 6 **or** 65 and over". The student rule is "student **and** not the weekend".
== hint
`if (age < 6 || age >= 65)` and then `else if (isStudent && !isWeekend)`.
== why
`price` starts at the full amount, so only the two exceptions need a block. Free comes first, so a small child with a student card pays nothing.
@end

@ask
? Can I write `&` or `|` with one sign?
Those are different signs, which work on the bits of numbers. In a condition you want the double ones.
? Does the computer always check both sides?
No. If the left side of `&&` is `false`, the answer is settled and the right side is skipped. `||` skips it when the left side is `true`.
? Should I write `isMember === false`?
It works. `!isMember` says the same and is what you'll see in most code.
@end

@card When is <code>a || b</code> true, and when <code>a &amp;&amp; b</code>? :: <code>||</code>: when at least one side is true. <code>&amp;&amp;</code>: only when both are.
@card How do you write "from 6 to 15" for <code>age</code>? :: <code>age >= 6 &amp;&amp; age <= 15</code>. Both sides are whole questions.
@card Which is worked out first, <code>&amp;&amp;</code> or <code>||</code>? :: <code>&amp;&amp;</code>. When you mix them, write brackets.
