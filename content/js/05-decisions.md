---
title: Do this or that
goal: Make a program choose which lines to run.
min: 15
v: 2
---
A post office refuses any parcel over 20 kg. The program at its counter should say so only when that's the case. So far every line you've written has run. Here's one that may not.

@pic A rule at the counter
<svg viewBox="0 0 440 130">
  <rect class="box" x="20" y="40" width="130" height="50" rx="8"/>
  <text x="85" y="71">a parcel</text>
  <line x1="155" y1="65" x2="215" y2="65"/>
  <polygon class="solid" points="215,65 206,60 206,70"/>
  <text class="soft" x="185" y="50">&gt; 20 kg?</text>
  <rect class="bad" x="220" y="40" width="200" height="50" rx="8"/>
  <text x="320" y="71">"Too heavy to send"</text>
</svg>
== alt
A parcel over 20 kilograms gets the message Too heavy to send.
@end

@code js Weigh a heavier parcel
This program warns about heavy parcels. Run it, then change the weight to 25 and run it again.
== starter
const weight = 12;
if (weight > 20) {
  console.log("Too heavy to send");
}
console.log("Next, please");
== solution
const weight = 25;
if (weight > 20) {
  console.log("Too heavy to send");
}
console.log("Next, please");
== tests
const run = (w) => { const got = []; new Function('console', src.replace(/(const|let) weight = [^;\n]+;?/, 'const weight = ' + w + ';'))({ log: (...a) => got.push(a.join(' ')) }); return got.join('\n'); };
check("the warning appears, then the last line", out(), "Too heavy to send\nNext, please");
check("a light parcel still gets no warning", run(12), "Next, please");
== wrong
const weight = 12;
console.log("Too heavy to send");
console.log("Next, please");
== hint
Only the number on the first line needs to change.
== why
With 12, the middle line was skipped. With 25 it runs. The last line runs both times.
@end

## Only when it's true

### The pieces

@anatomy js An if, taken apart
if (weight > 20) {
  console.log("Too heavy to send");
}
== part if :: Only if | Starts a choice.
== part (weight > 20) :: Condition | A question with a yes or no answer, in brackets.
== part { :: Open | The lines that depend on the answer start here.
== part } :: Close | And end here.
@end

### Their names

The question in the brackets is called the **condition**. The lines between the curly **braces** form a **block**. If the condition is `true`, the block runs. If it's `false`, the computer jumps past the closing brace.

The lines inside are pushed two spaces to the right. That's **indentation**. The computer doesn't care, and every person reading does.

@word ~condition, conditions :: The question an `if` asks, such as `weight > 20`.
@word ~block, blocks :: The lines between `{` and `}`, which run together or not at all.
@word indentation :: The spaces at the start of a line that show it sits inside something.

@quiz `weight` is 8. What does this show?
`if (weight > 20) {` `console.log("A");` `}` `console.log("B");`
+ B | Right. The condition is false, so the block with A is skipped. B stands after the closing brace.
- A and B | A is inside the braces, and `8 > 20` is false.
- Nothing | Only the block is skipped. The program carries on after it.

@end

## Otherwise

### A second block

`else` adds a second block, for when the condition is false. Exactly one of the two runs.

```js
if (weight > 20) {
  console.log("Too heavy to send");
} else {
  console.log("Put it on the scale tray");
}
```

@pic Two ways, one is taken
<svg viewBox="0 0 440 210">
  <rect class="main" x="140" y="10" width="160" height="45" rx="8"/>
  <text x="220" y="38">weight &gt; 20 ?</text>
  <line x1="180" y1="55" x2="110" y2="110"/>
  <line x1="260" y1="55" x2="330" y2="110"/>
  <text class="soft" x="115" y="80">true</text>
  <text class="soft" x="325" y="80">false</text>
  <rect class="box" x="20" y="110" width="180" height="45" rx="8"/>
  <text x="110" y="138">the if block</text>
  <rect class="box" x="240" y="110" width="180" height="45" rx="8"/>
  <text x="330" y="138">the else block</text>
  <line x1="110" y1="155" x2="190" y2="180"/>
  <line x1="330" y1="155" x2="250" y2="180"/>
  <text x="220" y="195">the program goes on</text>
</svg>
== alt
The condition leads to the if block when true and the else block when false. Both paths then continue.
@end

@fill js Finish the choice between two prices
== code
const weight = 3;
[[if]] (weight <= 2) {
  console.log("Price: 5");
} [[else]] {
  console.log("Price: 9");
}
== output
Price: 9
== why
3 is not at most 2, so the first block is skipped and the `else` block runs. `else` has no condition of its own: it takes whatever is left.
@end

## More than two ways

### Asked from the top

Small parcels, medium ones and large ones have three prices. Put `else if` with another condition between the two. The computer asks from the top, and the **first** true condition wins.

@walk js A parcel of 1500 grams
== code
const grams = 1500;
let price = 0;
if (grams <= 100) {
  price = 2;
} else if (grams <= 2000) {
  price = 5;
} else {
  price = 9;
}
console.log(price);
== step 1 2
| grams = 1500
| price = 0
`price` is made before the `if`, so that it's still there afterwards. A name made inside braces only works inside them.
== step 3
`1500 <= 100` is `false`, so the first block is skipped.
== step 5
| ask: Which block runs? :: price = 5 | price = 9 | both
`1500 <= 2000` is `true`. This is the first true condition.
== step 6
| price = 5
The block runs. The `else` below is not looked at.
== step 10
| out: 5
The program goes on after the last brace.
@end

@walk js The same code, 80 grams
== code
const grams = 80;
let price = 0;
if (grams <= 100) {
  price = 2;
} else if (grams <= 2000) {
  price = 5;
} else {
  price = 9;
}
console.log(price);
== step 1 2
| grams = 80
| price = 0
Only the weight is different.
== step 3 4
| price = 2
`80 <= 100` is `true`, so this block runs.
== step 10
| ask: 80 is also at most 2000. What is shown? :: 2 | 5 | 7
| out: 2
The first true condition ended the whole choice. `grams <= 2000` was never asked.
@end

## Two mistakes to know

### The order of the conditions

Because the first true condition wins, the order of the conditions matters.

@pic The wider condition catches it first
<svg viewBox="0 0 440 160">
  <rect class="bad" x="20" y="10" width="180" height="40" rx="8"/>
  <text x="110" y="35">kilos &gt; 10</text>
  <text x="330" y="35">catches 150 first</text>
  <rect class="dash" x="20" y="60" width="180" height="40" rx="8"/>
  <text x="110" y="85">kilos &gt; 100</text>
  <text class="soft" x="330" y="85">never asked</text>
  <rect class="box" x="20" y="110" width="180" height="40" rx="8"/>
  <text x="110" y="135">else</text>
  <line x1="245" y1="30" x2="205" y2="30"/>
  <polygon class="solid" points="205,30 214,25 214,35"/>
</svg>
== alt
With the wider condition first, it catches 150 and the narrower one is never asked.
@end

@spot js A crate of 150 kg is labelled "large" instead of "needs a forklift". Which line causes it?
== code
const kilos = 150;  ~~ the weight is what the story says
if (kilos > 10) {  //!!
  console.log("large");  ~~ the right label for this block
} else if (kilos > 100) {  ~~ a sensible condition that is never reached
  console.log("needs a forklift");
} else {
  console.log("small");  ~~ only for 10 kg and under
}
== why
150 is more than 10, so the first block wins. Put `kilos > 100` first, then `kilos > 10`. Start with the narrowest rule.
@end

### One sign where you meant three

The second mistake is two missing characters.

@predict js There are 2 items. What happens?
let items = 2;
if (items = 10) {
  console.log("Bulk discount");
}
console.log(items);
== options
Bulk discount\n10
2
Bulk discount\n2
== output
Bulk discount
10
== why
A single `=` stores 10 in `items`. `if` then gets the number 10 and counts it as true, though nothing was compared. You wanted `items === 10`.
@end

## On your own

@pic The price bands
<svg viewBox="0 0 440 120">
  <rect class="box" x="10" y="30" width="100" height="45" rx="8"/>
  <text x="60" y="58">price 2</text>
  <rect class="box" x="115" y="30" width="100" height="45" rx="8"/>
  <text x="165" y="58">price 5</text>
  <rect class="box" x="220" y="30" width="100" height="45" rx="8"/>
  <text x="270" y="58">price 9</text>
  <rect class="bad" x="325" y="30" width="105" height="45" rx="8"/>
  <text x="377" y="58">not sent</text>
  <text class="soft" x="112" y="100">100 g</text>
  <text class="soft" x="217" y="100">2000 g</text>
  <text class="soft" x="322" y="100">10000 g</text>
</svg>
== alt
Four weight bands, split at 100, 2000 and 10000 grams.
@end

@code js The price list
Set `price` from `grams`, using this list, and show it.

| Weight | Price |
|---|---|
| up to 100 g | 2 |
| up to 2000 g | 5 |
| up to 10000 g | 9 |
| anything heavier | 0, because it can't be sent |

"Up to" includes the number itself.
== starter
const grams = 450;
let price = 0;

console.log(price);
== solution
const grams = 450;
let price = 0;
if (grams <= 100) {
  price = 2;
} else if (grams <= 2000) {
  price = 5;
} else if (grams <= 10000) {
  price = 9;
}
console.log(price);
== tests
const run = (g) => { const got = []; new Function('console', src.replace(/(const|let) grams = [^;\n]+;?/, 'const grams = ' + g + ';'))({ log: (...a) => got.push(a.join(' ')) }); return got.join('\n'); };
check("450 g costs 5", out(), "5");
check("exactly 100 g costs 2", run(100), "2");
check("101 g costs 5", run(101), "5");
check("exactly 2000 g costs 5", run(2000), "5");
check("2001 g and 10000 g cost 9", [run(2001), run(10000)], ["9", "9"]);
check("heavier than 10000 g shows 0", run(10001), "0");
== wrong
const grams = 450;
let price = 0;
if (grams < 100) {
  price = 2;
} else if (grams < 2000) {
  price = 5;
} else if (grams < 10000) {
  price = 9;
}
console.log(price);
== wrong
const grams = 450;
let price = 0;
if (grams <= 10000) {
  price = 9;
} else if (grams <= 2000) {
  price = 5;
} else if (grams <= 100) {
  price = 2;
}
console.log(price);
== hint
Three conditions, lightest first. What's left over already has the price 0.
== hint
Start with `if (grams <= 100) {`, then add `else if` for 2000 and for 10000.
== why
Going from light to heavy, each condition only has to name its upper limit. The lighter parcels have already been taken by the blocks above. No `else` is needed, because `price` starts at 0.
@end

@ask
? Do I have to write the braces for one line?
The language lets you leave them off. Don't: a second line added later looks as if it belongs to the `if`, and it runs every time.
? How many `else if` can I have?
As many as you like. When the list gets very long, there are tidier ways, which you'll meet later.
? Is there a semicolon after the closing brace?
No. The semicolons go after the instructions inside the block.
@end

@card In a chain of <code>if</code>, <code>else if</code> and <code>else</code>, which blocks run? :: Only the block of the first true condition. With none true, the <code>else</code> block.
@card In what order do you write conditions that overlap? :: The narrowest first, such as <code>&gt; 100</code> before <code>&gt; 10</code>.
@card What does <code>if (items = 10)</code> do? :: It stores 10 in <code>items</code> and runs the block. To ask, write <code>===</code>.
