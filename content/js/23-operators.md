---
title: Operators and mixed values
goal: Work out what a mixed expression gives, step by step, and pick || or ??.
min: 19
v: 2
---
A café's till takes what's typed into the price box and adds 5 for delivery. A customer orders something for 20 and is asked to pay 205.

@see js The bill that went wrong
const price = "20";
const delivery = 5;
console.log(price + delivery);
console.log(price - delivery);
== output
205
15
@end

The signs between values, such as `+`, `-` and `&&`, are called **operators**. When one gets a value of a type it can't work with, JavaScript converts the value and carries on. No error is shown.

@predict js Guess all three before you run it
console.log("5" * "2");
console.log("5" + 2);
console.log(1 + 2 + "3");
== options
10\n52\n33
52\n52\n123
10\n7\n6
== output
10
52
33
== why
`*` only works on numbers, so both strings became numbers. `+` joins when it meets a string. In the last line the first `+` sees two numbers and gives 3, and only the second one meets the text.
@end

## Plus is the odd one

`-`, `*`, `/`, `%` and `**` (to the power of, so `2 ** 3` is 8) mean nothing for text. So they turn **both** sides into numbers.

`+` has two jobs, adding and joining, so it has to choose.

@pic How + chooses
<svg viewBox="0 0 460 206">
  <rect class="box" x="120" y="10" width="220" height="42" rx="8"/>
  <text x="230" y="36">left value + right value</text>
  <path class="open" d="M230 52V70"/>
  <path class="solid" d="M230 78l-6-10h12z"/>
  <rect class="mark" x="90" y="78" width="280" height="42" rx="8"/>
  <text x="230" y="104">is either one a string?</text>
  <path class="open" d="M140 120V150M320 120V150"/>
  <path class="solid" d="M140 158l-6-10h12zM320 158l-6-10h12z"/>
  <text class="soft" x="118" y="140">yes</text>
  <text class="soft" x="340" y="140">no</text>
  <rect class="main" x="40" y="158" width="200" height="40" rx="8"/>
  <text x="140" y="183">join them as text</text>
  <rect class="box" x="254" y="158" width="166" height="40" rx="8"/>
  <text x="337" y="183">add as numbers</text>
</svg>
== alt
Plus looks at its two values. If either is a string, both are joined as text. If neither is, both are added as numbers.
@end

It only looks at its own two values. The rest of the line doesn't matter, and neither does which side the string is on.

@walk js A sum inside a message
== code
console.log("Seats: " + 4 + 2);
console.log(4 + 2 + " seats");
== step 1
| expr: "Seats: " + 4 + 2
Two `+` signs. The left one goes first.
== step 1
| expr: «"Seats: 4"» + 2
One side is a string, so they're joined.
== step 1
| ask: What comes next? :: the text "Seats: 42" | the text "Seats: 6" | the number 6
| expr: «"Seats: 42"»
| out: Seats: 42
The left side is a string now, so this `+` joins too. The 4 and the 2 are never added.
== step 2
| expr: 4 + 2 + " seats"
The same values with the text at the end.
== step 2
| expr: «6» + " seats"
Two numbers, so they're added.
== step 2
| expr: «"6 seats"»
| out: 6 seats
Only now does text arrive.
@end

### Values that aren't text

Where no string is involved, everything becomes a number: `true` is 1, `false` and `null` are 0, `undefined` is `NaN`. (`null` is a value that means "nothing", put there on purpose.)

@predict js A number, or NaN?
console.log(true + 1);
console.log("12px" * 2);
console.log(null + 5);
console.log(undefined + 5);
== output
2
NaN
5
NaN
== why
`true` counts as 1 and `null` as 0. `"12px"` as a whole isn't a number, and `undefined` gives `NaN`. Once a `NaN` is in a calculation, the result is `NaN`.
@end

## Which operator goes first

With different operators on one line, some bind tighter than others, as in school arithmetic.

@pic Higher goes first
<svg viewBox="0 0 460 340">
  <rect class="main" x="100" y="10" width="260" height="34" rx="8"/>
  <text class="code" x="230" y="32">( )</text>
  <rect class="box" x="100" y="50" width="260" height="34" rx="8"/>
  <text class="code" x="230" y="72">**</text>
  <rect class="box" x="100" y="90" width="260" height="34" rx="8"/>
  <text class="code" x="230" y="112">*  /  %</text>
  <rect class="box" x="100" y="130" width="260" height="34" rx="8"/>
  <text class="code" x="230" y="152">+  -</text>
  <rect class="box" x="100" y="170" width="260" height="34" rx="8"/>
  <text class="code" x="230" y="192">&lt;  &gt;  &lt;=  &gt;=</text>
  <rect class="box" x="100" y="210" width="260" height="34" rx="8"/>
  <text class="code" x="230" y="232">===  !==</text>
  <rect class="box" x="100" y="250" width="260" height="34" rx="8"/>
  <text class="code" x="230" y="272">&amp;&amp;</text>
  <rect class="box" x="100" y="290" width="260" height="34" rx="8"/>
  <text class="code" x="230" y="312">||</text>
  <path class="open" d="M50 324V30"/>
  <path class="solid" d="M50 14l-7 16h14z"/>
  <text class="soft" x="50" y="338">first</text>
</svg>
== alt
From first to last: brackets, power, then multiply, divide and remainder, then plus and minus, then less and greater, then equal and not equal, then and, then or.
@end

Operators on the same step go from left to right. The one exception here is `**`, which goes from right to left.

@walk js The multiplication in the middle goes first
== step
| expr: 1 + "2" * 3 - "4"
Three operators. `*` is higher than the other two.
== step
| ask: What does "2" * 3 give? :: the number 6 | the string "222" | the string "23"
| expr: 1 + «6» - "4"
`*` wants numbers, so `"2"` becomes 2. The text is gone from the middle of the line.
== step
| expr: «7» - "4"
`+` and `-` are on one step, so left to right. Neither side is a string.
== step
| expr: «3»
`-` turns `"4"` into 4.
@end

@order js Put the steps of "2" + 3 * 4 in order
== lines
console.log('"2" + 3 * 4');
console.log('"2" + 12');
console.log('"212"');
== extra
console.log('"23" * 4');
console.log("2 + 12");
== output
"2" + 3 * 4
"2" + 12
"212"
== why
`*` goes first and sees two numbers. Only then does `+` meet the string `"2"`, and it joins.
@end

## Operators with one side

A `+` in front of a single value turns it into a number. `+"7"` is `7`. It's a short way to write `Number("7")`.

`++` adds one to a variable, and can stand before or after the name. Both change the variable. They differ in the value they hand back.

@pic Before or after
<svg viewBox="0 0 460 150">
  <text class="soft" x="230" y="20">count starts at 5</text>
  <rect class="box" x="10" y="36" width="210" height="100" rx="10"/>
  <text class="code" x="115" y="64">count++</text>
  <text x="115" y="94">hands back 5</text>
  <text class="soft" x="115" y="120">then count is 6</text>
  <rect class="box" x="240" y="36" width="210" height="100" rx="10"/>
  <text class="code" x="345" y="64">++count</text>
  <text x="345" y="94">hands back 6</text>
  <text class="soft" x="345" y="120">count is already 6</text>
</svg>
== alt
count++ gives the old value and then adds one. ++count adds one and then gives the new value.
@end

@predict js Three lines, one variable
let count = 5;
console.log(count++);
console.log(count);
console.log(++count);
== options
5\n6\n7
6\n6\n7
5\n5\n6
== output
5
6
7
== why
`count++` hands back 5 and leaves 6 behind. `++count` goes to 7 first and hands that back.
== step 2
| count = 6
| out: 5
The old value is what gets shown.
== step 3
| out: 6
Now you see the change.
== step 4
| count = 7
| out: 7
Add first, then hand over.
@end

Because it's easy to misread, most people write `count++;` on a line of its own and don't use its value.

## Filling in a missing value

A settings screen shows the sound volume. If none was saved, it should show 50. You know `||` as "or" in a condition. Between other values it does more: it hands back **one of the two values**.

@see js Or hands back a value
console.log(undefined || 50);
console.log(30 || 50);
console.log(0 || 50);
== output
50
30
50
@end

`a || b` gives `a` when `a` is truthy, and `b` otherwise. The third line is a bug: someone who set the volume to 0 gets 50.

`??` is stricter. `a ?? b` gives `b` only when `a` is `null` or `undefined`.

@pic Where the two differ
<svg viewBox="0 0 460 228">
  <text class="code" x="90" y="22">saved</text>
  <text class="code" x="240" y="22">saved || 50</text>
  <text class="code" x="388" y="22">saved ?? 50</text>
  <rect class="box" x="30" y="32" width="120" height="38" rx="8"/>
  <text class="code" x="90" y="56">undefined</text>
  <rect class="box" x="180" y="32" width="120" height="38" rx="8"/>
  <text x="240" y="56">50</text>
  <rect class="box" x="328" y="32" width="120" height="38" rx="8"/>
  <text x="388" y="56">50</text>
  <rect class="box" x="30" y="78" width="120" height="38" rx="8"/>
  <text class="code" x="90" y="102">null</text>
  <rect class="box" x="180" y="78" width="120" height="38" rx="8"/>
  <text x="240" y="102">50</text>
  <rect class="box" x="328" y="78" width="120" height="38" rx="8"/>
  <text x="388" y="102">50</text>
  <rect class="box" x="30" y="124" width="120" height="38" rx="8"/>
  <text class="code" x="90" y="148">0</text>
  <rect class="bad" x="180" y="124" width="120" height="38" rx="8"/>
  <text x="240" y="148">50</text>
  <rect class="good" x="328" y="124" width="120" height="38" rx="8"/>
  <text x="388" y="148">0</text>
  <rect class="box" x="30" y="170" width="120" height="38" rx="8"/>
  <text class="code" x="90" y="194">""</text>
  <rect class="bad" x="180" y="170" width="120" height="38" rx="8"/>
  <text x="240" y="194">50</text>
  <rect class="good" x="328" y="170" width="120" height="38" rx="8"/>
  <text class="code" x="388" y="194">""</text>
</svg>
== alt
For undefined and null both give 50. For 0 and the empty string, the or operator gives 50 but the question marks keep the value.
@end

@predict js A shop with no delivery fee
const fee = 0;
const note = "";
console.log(fee || 4);
console.log(fee ?? 4);
console.log(note || "No note");
== output
4
0
No note
== why
The fee of 0 is real, so `??` is the right one for it. For the note, an empty string does mean there's no note, so `||` is what you want there.
@end

@rule Which one to use
- `??` when 0, `""` or `false` are real answers. This is the usual case for settings and counts.
- `||` when any falsy value should be replaced, such as an empty name.
@end

## Convert at the edge

Don't leave conversions to the operators. Call `Number` as soon as text comes in from a box or a file, and check for `NaN` there. Every line after that can trust what it has.

@code js Add up a receipt
Amounts arrive as text. Return their total as a number. Skip anything that isn't a number, such as `"free"`. An empty string counts as nothing.
== starter
function total(amounts) {
  let sum = 0;
  for (const amount of amounts) {
    sum = sum + amount;
  }
  return sum;
}
== solution
function total(amounts) {
  let sum = 0;
  for (const amount of amounts) {
    const value = Number(amount);
    if (!Number.isNaN(value)) sum += value;
  }
  return sum;
}
== tests
check("two amounts", total(["5", "3"]), 8);
check("the result is a number", typeof total(["5"]), "number");
check("decimals", total(["1.5", "2.25"]), 3.75);
check("words are skipped", total(["10", "free", "5"]), 15);
check("an empty string counts as nothing", total(["7", ""]), 7);
check("nothing at all", total([]), 0);
== wrong
function total(amounts) {
  let sum = 0;
  for (const amount of amounts) {
    sum = sum + Number(amount);
  }
  return sum;
}
== hint
With `["5", "3"]`, the first round is `0 + "5"`. What does `+` do with that?
== hint
Convert once, into a name of its own: `const value = Number(amount);`
== hint
`"free"` becomes `NaN`, and `NaN` plus anything is `NaN`. Check with `Number.isNaN(value)` before you add.
== why
The starter gives `"053"`: 0 joined with `"5"`, then with `"3"`. Converting at the top of the loop fixes every line below it.
@end

@spot js The bill shows 205. Which line is to blame?
== code
const price = "20";  // what the price box gave //!!
const delivery = 5;  ~~ a plain number, nothing wrong here
const total = price + delivery;  ~~ this is where it shows, but the line does what it was asked to
console.log("To pay: " + total);  ~~ joining is what you want in a message
== why
The damage shows on the third line, and the wrong type came in on the first. What a box gives is always a string, so `Number(...)` belongs there.
@end

@word operator, operators :: A sign that makes a new value from the values beside it, such as `+` or `&&`.

@deep The rarer rules
An array or object next to `+` is first turned into text, so `[1, 2] + 3` is `"1,23"` and `[] + []` is `""`.

The full order has a step for `!`, `typeof` and the one-sided `+` and `-`, just above `**`. `-2 ** 2` is a `SyntaxError`: you have to write `(-2) ** 2` or `-(2 ** 2)`. So is mixing `??` with `||` or `&&` without brackets.

Values are fetched left to right whatever the ranks are. In `f() + g() * h()`, `f` is called first, then `g`, then `h`, and only then does `*` go before `+`.

A BigInt never mixes with a number in arithmetic: `5n + 3` is an error.
@end

@ask
? What's the difference between `||` and `??`?
`||` replaces every falsy value. `??` replaces only `null` and `undefined`. Give the example of a setting of 0 that must survive.
? Isn't a template literal neater for messages?
Yes. `` `To pay: ${total}` `` turns the value into text for you, and there's no `+` to misread.
? Do I have to memorise the ranks?
No. Know that `*` goes before `+` and `&&` before `||`, and write brackets wherever a reader might hesitate.
@end

@card When does <code>+</code> join instead of add? :: When either of its two values is a string.
@card What is <code>1 + 2 + "3"</code>? :: <code>"33"</code>. 1 + 2 is the number 3, then 3 + "3" joins.
@card When do <code>||</code> and <code>??</code> give different results? :: When the left side is falsy but not <code>null</code> or <code>undefined</code>, such as <code>0</code> or <code>""</code>.
