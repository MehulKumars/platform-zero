---
title: Yes or no questions
goal: Compare two values and keep the answer.
min: 14
v: 2
---
At a fairground ride, a sign says you must be at least 120 cm tall. A program at the gate has to ask that question about every rider, and it can.

@see js Two riders
console.log(134 >= 120);
console.log(108 >= 120);
== output
true
false
@end

`>=` means "is at least". The computer answers with `true` or `false`. Those two are values of their own, written without quotes. Their type is called **boolean**.

@word boolean, booleans :: A value that is either `true` or `false`, the answer to a yes-or-no question.

@quiz A rider is exactly 120 cm. What does `120 >= 120` give?
+ `true` | Right. "At least 120" includes 120.
- `false` | The `=` in `>=` means that being equal is enough.
- `120` | A comparison never gives back one of the numbers. The answer is `true` or `false`.

@end

## Six questions you can ask

@rule The comparison signs
| You write | It asks |
|---|---|
| `a === b` | are they the same? |
| `a !== b` | are they different? |
| `a > b` | is `a` more than `b`? |
| `a < b` | is `a` less than `b`? |
| `a >= b` | is `a` at least `b`? |
| `a <= b` | is `a` at most `b`? |
@end

With `>=` and `<=`, the `=` always comes second, the way you'd say it: "more than or equal".

### The edge

The edge is where mistakes happen. "Over 12" and "12 or over" are different rules.

@pic More than, and at least
<svg viewBox="0 0 440 150">
  <rect class="open" x="20" y="45" width="400" height="30" rx="8"/>
  <rect class="good" x="220" y="45" width="200" height="30" rx="8"/>
  <text class="soft" x="120" y="35">under 12</text>
  <text class="soft" x="320" y="35">over 12</text>
  <circle class="solid" cx="220" cy="60" r="7"/>
  <text x="220" y="100">12</text>
  <text x="220" y="135">&gt;= 12 takes the dot, &gt; 12 leaves it</text>
</svg>
== alt
A number line with 12 in the middle. At least 12 includes the dot at 12, more than 12 starts after it.
@end

@predict js A child of 12 and two signs
const age = 12;
console.log(age > 12);
console.log(age >= 12);
== options
false\ntrue
true\ntrue
false\nfalse
== output
false
true
== why
12 is not more than 12, so `>` says `false`. `>=` also accepts equal, so it says `true`.
@end

@fill js Write the signs for the two rules
The small train takes children up to 10, including 10. The big wheel is closed when the wind is over 40.
== code
const age = 10;
const wind = 40;
console.log(age [[<=]] 10);
console.log(wind [[>]] 40);
== output
true
false
== why
"Up to and including 10" is `<= 10`. "Over 40" leaves 40 itself out, so it's `>` and the wheel stays open at exactly 40.
@end

## Keep the answer

An answer is a value, so you can give it a name. A good name reads like the question: `tallEnough`, `isOpen`.

@walk js At the gate
== code
const height = 126;
const minHeight = 120;
const tallEnough = height >= minHeight;
console.log("Can ride:", tallEnough);
== step 1
| height = 126
The rider's height.
== step 2
| minHeight = 120
The number on the sign, with a name that says what it is.
== step 3
| ask: What is stored in tallEnough? :: true | 126 | the text height >= minHeight
| tallEnough = true
The right side is worked out first. 126 is at least 120, so the value is `true`, and that's what gets stored.
== step 4
| out: Can ride: true
The answer can be shown, or used again later.
@end

## Same or different

### Text has to match exactly

`===` works on text too. Two strings are the same only if every character matches, capitals and spaces included.

@see js Checking a ticket
const ticket = "Fast";
console.log(ticket === "Fast");
console.log(ticket === "fast");
console.log(ticket !== "Day");
== output
true
false
true
@end

Now use what you know about types.

@predict js A height typed into a form
const typed = "120";
console.log(typed === 120);
console.log(Number(typed) === 120);
== options
false\ntrue
true\ntrue
false\nfalse
== output
false
true
== why
`===` never converts. A string and a number are different values, even when they look alike on the screen. Turn the text into a number first.
@end

## One equals sign or three

`=` and `===` look related and do different jobs. One stores, three ask.

@pic One sign stores, three ask
<svg viewBox="0 0 440 130">
  <rect class="mark" x="20" y="15" width="190" height="45" rx="8"/>
  <text class="code" x="115" y="43">riders = 8</text>
  <rect class="good" x="230" y="15" width="190" height="45" rx="8"/>
  <text class="code" x="325" y="43">riders === 8</text>
  <text x="115" y="90">puts 8 in riders</text>
  <text x="325" y="90">gives true or false</text>
  <text class="soft" x="115" y="115">old value lost</text>
  <text class="soft" x="325" y="115">nothing changes</text>
</svg>
== alt
One equals sign stores 8 in riders. Three ask whether riders is 8 and change nothing.
@end

@predict js Someone typed one sign where they meant three
let riders = 5;
console.log(riders = 8);
console.log(riders);
== options
8\n8
false\n5
true\n8
== output
8
8
== why
`riders = 8` is an instruction: put 8 in `riders`. It also hands back the 8 it stored, and that's what the second line shows. No question was asked, the old 5 is gone, and no error appears. To ask, write `riders === 8`.
@end

### The two-sign version

You'll see `==`, with two signs, in older code. It converts values before it compares them, which gives surprising answers. Write `===` and `!==`.

## On your own

@pic Three questions at the gate
<svg viewBox="0 0 440 160">
  <rect class="box" x="20" y="10" width="250" height="40" rx="8"/>
  <text x="145" y="35">height is 131 cm</text>
  <rect class="box" x="20" y="60" width="250" height="40" rx="8"/>
  <text x="145" y="85">ticket is "day"</text>
  <rect class="box" x="20" y="110" width="250" height="40" rx="8"/>
  <text x="145" y="135">18 of 24 seats taken</text>
  <line x1="280" y1="30" x2="330" y2="30"/>
  <polygon class="solid" points="330,30 321,25 321,35"/>
  <line x1="280" y1="80" x2="330" y2="80"/>
  <polygon class="solid" points="330,80 321,75 321,85"/>
  <line x1="280" y1="130" x2="330" y2="130"/>
  <polygon class="solid" points="330,130 321,125 321,135"/>
  <rect class="mark" x="340" y="10" width="80" height="40" rx="8"/>
  <text x="380" y="35">?</text>
  <rect class="mark" x="340" y="60" width="80" height="40" rx="8"/>
  <text x="380" y="85">?</text>
  <rect class="mark" x="340" y="110" width="80" height="40" rx="8"/>
  <text x="380" y="135">?</text>
</svg>
== alt
Height, ticket and seats each lead to one yes or no answer.
@end

@code js Three checks at the gate
Make three variables, each holding `true` or `false`, then show them.

- `tallEnough`: is `height` at least 120?
- `hasFastPass`: is `ticket` the text `"fast"`?
- `seatsFree`: is `taken` different from `seats`?
== starter
const height = 131;
const ticket = "day";
const taken = 18;
const seats = 24;

== solution
const height = 131;
const ticket = "day";
const taken = 18;
const seats = 24;

const tallEnough = height >= 120;
const hasFastPass = ticket === "fast";
const seatsFree = taken !== seats;
console.log(tallEnough, hasFastPass, seatsFree);
== tests
const ask = (h, t, n) => new Function('console', src.replace(/(const|let) height = [^;\n]+;?/, 'const height = ' + h + ';').replace(/(const|let) ticket = [^;\n]+;?/, 'const ticket = ' + t + ';').replace(/(const|let) taken = [^;\n]+;?/, 'const taken = ' + n + ';') + '\n;return [tallEnough, hasFastPass, seatsFree];')({ log() {} });
check("the three answers for this rider", [tallEnough, hasFastPass, seatsFree], [true, false, true]);
check("exactly 120 is tall enough, and a full ride has no seats", ask(120, '"fast"', 24), [true, true, false]);
check("119 is too short", ask(119, '"day"', 0), [false, false, true]);
check("the three answers are shown", out(), "true false true");
== wrong
const height = 131;
const ticket = "day";
const taken = 18;
const seats = 24;
const tallEnough = height > 120;
const hasFastPass = ticket === "fast";
const seatsFree = taken !== seats;
console.log(tallEnough, hasFastPass, seatsFree);
== wrong
const height = 131;
const ticket = "day";
const taken = 18;
const seats = 24;
const tallEnough = true;
const hasFastPass = false;
const seatsFree = true;
console.log(tallEnough, hasFastPass, seatsFree);
== hint
Each line has the same shape: `const name = ... ;` with a comparison on the right.
== hint
"Different from" is `!==`. So `const seatsFree = taken !== seats;`
== hint
Finish with `console.log(tallEnough, hasFastPass, seatsFree);`
== why
Each question is stored under a name, so the last line reads almost like English. None of the answers is typed by hand, so they stay right when the numbers change.
@end

@ask
? Why three equals signs? Isn't two enough to ask?
`==` was there first, and it converts values before comparing: `"1" == 1` is `true`. `===` was added later for a plain comparison. Old code still relies on `==`, so both stay.
? Can I use `<` on text?
Yes, but the order isn't quite alphabetical: every capital from A to Z comes before every small letter from a to z. The lesson on equality gives the rule.
? Can I ask two things at once, such as tall enough and old enough?
Yes, with the signs in the lesson on logic.
@end

@card What type of value does a comparison give? :: A boolean: <code>true</code> or <code>false</code>.
@card What is the difference between <code>=</code> and <code>===</code>? :: <code>=</code> stores a value in a variable. <code>===</code> asks whether two values are the same.
@card What does <code>"5" === 5</code> give, and why? :: <code>false</code>. <code>===</code> doesn't convert, and a string is not a number.
