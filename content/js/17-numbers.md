---
title: Numbers
goal: Share out, round and count money without being caught by decimals.
min: 15
v: 2
---
Five friends are away for the weekend and somebody orders 17 dumplings. Everyone gets the same number, and nobody wants to cut one up.

@pic Three each, and two left over
<svg viewBox="0 0 460 120">
  <rect class="box" x="8" y="20" width="68" height="44" rx="8"/>
  <rect class="box" x="84" y="20" width="68" height="44" rx="8"/>
  <rect class="box" x="160" y="20" width="68" height="44" rx="8"/>
  <rect class="box" x="236" y="20" width="68" height="44" rx="8"/>
  <rect class="box" x="312" y="20" width="68" height="44" rx="8"/>
  <rect class="mark" x="396" y="20" width="56" height="44" rx="8"/>
  <text class="big" x="42" y="49">3</text>
  <text class="big" x="118" y="49">3</text>
  <text class="big" x="194" y="49">3</text>
  <text class="big" x="270" y="49">3</text>
  <text class="big" x="346" y="49">3</text>
  <text class="big" x="424" y="49">2</text>
  <text class="soft" x="194" y="96">five plates</text>
  <text class="soft" x="424" y="96">left</text>
</svg>
== alt
Five plates hold 3 dumplings each. 2 more are left over.
@end

A program can find both numbers. `Math.floor()` rounds a number down to a whole one, and `%` gives what's left over.

@see js Dividing, three ways
console.log(17 / 5);
console.log(Math.floor(17 / 5));
console.log(17 % 5);
== output
3.4
3
2
@end

@quiz The kitchen sends 18 dumplings instead, and everyone still takes 3. How many are left over?
+ 3 | Right. Five people take 15, and 18 minus 15 is 3. That's what `18 % 5` gives.
- 2 | That was with 17. There's one more now.
- 0 | It would be 0 with 15 or 20 dumplings, which share out exactly.
@end

## What's left over

The `%` sign asks how much doesn't fit into whole groups. The answer is called the **remainder**.

@anatomy js Reading a remainder
console.log(17 % 5);
== part 17 :: What you have | The number being shared out.
== part % :: Remainder | What's left after taking as many whole groups as you can.
== part 5 :: Group size | How big each group is.
@end

@word ~remainder :: What's left after sharing into whole groups, such as 2 in `17 % 5`.

@predict js What are the three remainders?
console.log(10 % 2);
console.log(7 % 2);
console.log(3 % 5);
== options
0\n1\n3
5\n3\n0
0\n1\n0
== output
0
1
3
== why
10 splits into twos with nothing left. 7 leaves 1, so `n % 2 === 0` is a way to ask whether a number is even. 5 doesn't fit into 3 at all, so the whole 3 is left.
@end

### Minutes into hours

`Math.floor()` and `%` work as a pair. One counts the whole groups, and the other gives the rest.

@walk js A film that runs 135 minutes
== code
const total = 135;
const hours = Math.floor(total / 60);
const minutes = total % 60;
console.log(`${hours} h ${minutes} min`);
== step 1
| total = 135
The length in minutes.
== step 2
| hours = 2
`135 / 60` is 2.25, and rounding down leaves 2 whole hours.
== step 3
| ask: What is 135 % 60? :: 15 | 25 | 2
| minutes = 15
Two hours use up 120 minutes. 15 are left.
== step 4
| out: 2 h 15 min
The way a person would say it.
@end

@fill js A song lasts 205 seconds. Show it as 3 and 25.
== code
const seconds = 205;
const mins = Math.[[floor]](seconds / 60);
const secs = seconds [[%]] 60;
console.log(mins, secs);
== output
3 25
== why
`Math.floor()` counts the whole minutes. `%` gives the seconds that didn't fill one.
@end

## Rounding

`Math.floor()` always goes down. `Math.round()` goes to the nearest whole number, and an exact half goes up.

@pic Where 3.4 and 3.6 end up
<svg viewBox="0 0 460 140">
  <path class="open" d="M40 70H420"/>
  <circle class="solid" cx="40" cy="70" r="6"/>
  <circle class="solid" cx="420" cy="70" r="6"/>
  <circle class="mark" cx="192" cy="70" r="8"/>
  <circle class="mark" cx="268" cy="70" r="8"/>
  <text class="big" x="40" y="108">3</text>
  <text class="big" x="420" y="108">4</text>
  <text x="192" y="52">3.4</text>
  <text x="268" y="52">3.6</text>
  <text class="soft" x="116" y="108">round goes left</text>
  <text class="soft" x="344" y="108">round goes right</text>
  <text class="soft" x="230" y="24">floor takes both to 3</text>
</svg>
== alt
A line from 3 to 4. 3.4 is nearer to 3 and 3.6 is nearer to 4. floor takes both of them to 3.
@end

@see js Nearest, or down
console.log(Math.round(3.4));
console.log(Math.round(3.6));
console.log(Math.round(3.5));
console.log(Math.floor(3.9));
== output
3
4
4
3
@end

### Never below zero

`Math.max()` takes several numbers and gives back the largest. With a 0 in there, a result can't drop below zero.

@see js A voucher worth more than the bill
const bill = 8;
const voucher = 10;
console.log(bill - voucher);
console.log(Math.max(0, bill - voucher));
== output
-2
0
== note
`bill - voucher` is -2. The larger of 0 and -2 is 0.
@end

@fill js A rating shows as a whole number of stars, the nearest one. A refund can't go below 0.
== code
const rating = 4.7;
const refund = 5 - 12;
console.log(Math.[[round]](rating));
console.log(Math.[[max]](0, refund));
== output
5
0
== why
4.7 is nearest to 5. The refund works out as -7, and 0 is larger than that.
@end

## Money and decimals

One friend paid 0.10 for a bag and another paid 0.20 for a sticker. The program adds them up.

@predict js What does it show?
console.log(0.1 + 0.2);
== options
0.3
0.30000000000000004
0.12
== output
0.30000000000000004
== why
Your computer isn't broken. It can't store 0.1 or 0.2 exactly, and the tiny errors show up when they're added.
@end

A third written as a decimal is 0.333333 and never ends. The computer counts in halves, quarters and eighths, and there 0.1 never ends either. It keeps the closest number it can.

@pic What you type and what's stored
<svg viewBox="0 0 460 110">
  <rect class="box" x="10" y="20" width="90" height="50" rx="8"/>
  <text class="code" x="55" y="50">0.1</text>
  <text class="soft" x="55" y="96">you type</text>
  <path class="open" d="M100 45H141"/>
  <path class="solid" d="M141 39l9 6-9 6z"/>
  <rect class="mark" x="150" y="20" width="300" height="50" rx="8"/>
  <text class="code" x="300" y="50">0.10000000000000000555…</text>
  <text class="soft" x="300" y="96">stored, a hair too big</text>
</svg>
== alt
You type 0.1. The computer stores a number a tiny bit bigger than 0.1.
@end

### Count in cents

Whole numbers of everyday size are stored exactly. So keep money as whole cents: 1999, not 19.99. To turn typed money into cents, multiply by 100 and round, because `1.15 * 100` gives 114.99999999999999.

To show cents to a person, divide by 100 and use `.toFixed(2)`. It writes the number with two decimals.

@anatomy js Cents on their way to the screen
const label = (1999 / 100).toFixed(2);
== part (1999 / 100) :: Back to a decimal | Gives 19.99. The brackets make this happen first.
== part .toFixed(2) :: Two decimals | Gives the **text** `"19.99"`, with quotes around it.
@end

@spot js The total should be 15, but the screen shows 12.502.5. Which line is wrong?
== code
const price = 12.5;  ~~ an ordinary number
const label = price.toFixed(2);  ~~ makes the text "12.50", which is fine for showing
const total = label + 2.5;  //!!
console.log(total);  ~~ it only shows what it's given
== why
`toFixed()` gives text, and `+` with text joins. Do the sums with `price`, and use `.toFixed(2)` last, only for showing.
@end

## Not a number

A friend types an amount with a comma, `"12,50"`. `Number()` can't read it, and gives back a special value called `NaN`, short for "not a number".

@see js One comma spoils the sum
console.log(Number("12.50"));
console.log(Number("12,50"));
console.log(Number("12,50") + 5);
== output
12.5
NaN
NaN
@end

Nothing stops and no error shows. Any sum that includes `NaN` gives `NaN`, so it travels on into your totals.

@pic One bad value spreads
<svg viewBox="0 0 460 100">
  <rect class="box" x="10" y="20" width="110" height="46" rx="8"/>
  <text class="code" x="65" y="49">"12,50"</text>
  <path class="open" d="M120 43H156"/>
  <path class="solid" d="M156 37l9 6-9 6z"/>
  <rect class="bad" x="165" y="20" width="80" height="46" rx="8"/>
  <text class="code" x="205" y="49">NaN</text>
  <path class="open" d="M245 43H311"/>
  <path class="solid" d="M311 37l9 6-9 6z"/>
  <rect class="bad" x="320" y="20" width="130" height="46" rx="8"/>
  <text class="code" x="385" y="49">total: NaN</text>
  <text class="soft" x="65" y="90">typed</text>
  <text class="soft" x="278" y="28">+ 5</text>
</svg>
== alt
The typed text becomes NaN, and adding to NaN makes the total NaN too.
@end

@word NaN :: The value you get when a sum has no usable number as its answer, such as from `Number("ten")`.

### How to check for it

`NaN` isn't equal to anything, not even to itself. So `===` can't find it. Ask with `Number.isNaN()`.

@predict js Which check works?
const amount = Number("ten");
console.log(amount === NaN);
console.log(Number.isNaN(amount));
== options
false\ntrue
true\ntrue
true\nfalse
== output
false
true
== why
`===` answers `false` here even though `amount` is `NaN`. `Number.isNaN()` is the check that works.
@end

## Split the bill

The friends want to split what they spent. Money is shared in whole cents, so some cents may be left over.

@pic 50.00 shared by three
<svg viewBox="0 0 460 130">
  <rect class="main" x="150" y="8" width="160" height="40" rx="8"/>
  <text x="230" y="34">5000 cents</text>
  <rect class="box" x="10" y="80" width="100" height="40" rx="8"/>
  <text x="60" y="106">1666</text>
  <rect class="box" x="124" y="80" width="100" height="40" rx="8"/>
  <text x="174" y="106">1666</text>
  <rect class="box" x="238" y="80" width="100" height="40" rx="8"/>
  <text x="288" y="106">1666</text>
  <rect class="mark" x="370" y="80" width="80" height="40" rx="8"/>
  <text x="410" y="106">2 left</text>
  <path class="open" d="M230 48L60 80M230 48L174 80M230 48L288 80M230 48L410 80"/>
</svg>
== alt
5000 cents become three shares of 1666 cents, with 2 cents left over.
@end

@code js Work out each share
Write `split(typed, people)`. `typed` is the amount as text, such as `"50"`. It returns a sentence like this one:

```
Each pays 16.66, 2 cents left over
```

If `typed` isn't a number, return `Check the amount`.
== starter
function split(typed, people) {

}

console.log(split("50", 3));
== solution
function split(typed, people) {
  const cents = Math.round(Number(typed) * 100);
  if (Number.isNaN(cents)) {
    return "Check the amount";
  }
  const share = Math.floor(cents / people);
  const left = cents % people;
  return `Each pays ${(share / 100).toFixed(2)}, ${left} cents left over`;
}

console.log(split("50", 3));
== tests
check("50 between 3", split("50", 3), "Each pays 16.66, 2 cents left over");
check("an amount that divides exactly", split("19.99", 1), "Each pays 19.99, 0 cents left over");
check("1.15 between 5", split("1.15", 5), "Each pays 0.23, 0 cents left over");
check("a comma is caught", split("12,50", 2), "Check the amount");
== wrong
function split(typed, people) {
  const cents = Number(typed) * 100;
  if (Number.isNaN(cents)) return "Check the amount";
  const share = Math.floor(cents / people);
  return `Each pays ${(share / 100).toFixed(2)}, ${cents % people} cents left over`;
}
== wrong
function split(typed, people) {
  const cents = Math.round(Number(typed) * 100);
  const share = Math.floor(cents / people);
  return `Each pays ${(share / 100).toFixed(2)}, ${cents % people} cents left over`;
}
== wrong
function split(typed, people) {
  const cents = Math.round(Number(typed) * 100);
  if (Number.isNaN(cents)) return "Check the amount";
  const share = Math.round(cents / people);
  return `Each pays ${(share / 100).toFixed(2)}, ${cents % people} cents left over`;
}
== hint
Start by making `cents`: turn the text into a number, multiply by 100, and round it.
== hint
Check `Number.isNaN(cents)` next, and return early if it's `true`.
== hint
The share is `Math.floor(cents / people)` and the leftover is `cents % people`. Use `.toFixed(2)` only inside the sentence.
== why
The sums are done in whole cents, so nothing drifts. The text with two decimals is made at the very end.
@end

@ask
? How do I round to two decimals and keep a number?
`Math.round(x * 100) / 100` is the usual way. A few halfway cases, such as 1.005, still round down because of how they're stored. For money, stay in cents.
? Is `NaN` a number?
Its type is `number`, odd as that sounds. It comes out of number sums, and it means they found no usable answer.
@end

@card What does <code>17 % 5</code> give? :: <code>2</code>, what's left after taking out whole groups of 5.
@card Why keep money in whole cents? :: Most decimals can't be stored exactly. Whole numbers of everyday size can.
@card How do you check whether a value is <code>NaN</code>? :: <code>Number.isNaN(x)</code>. <code>NaN === NaN</code> is <code>false</code>.
@card What does <code>.toFixed(2)</code> give back? :: Text. Use it only when showing a number.
