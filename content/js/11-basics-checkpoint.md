---
title: "Checkpoint: a till that can't be fooled"
goal: Combine conversion, choices and loops in one program.
min: 30
checkpoint: yes
---
A shop's till gets its input from people: a quantity typed in a hurry, a box left empty, a price with a comma in it. A program that only works when the typing is perfect will charge someone the wrong amount. There are no new rules here. You'll put the ones you have to work.

## A method for input you don't trust

1. Read the brief and say what a **good** input looks like.
2. List bad inputs: blank, spaces only, words, negative, zero, a fraction, half a record.
3. Write down a few inputs with the answer each should give, **before** any code.
4. Convert at the edge, check once, then calculate.
5. When the result is wrong, make a table of the names and follow your program line by line.

@walk js One typed quantity, from text to money
== code
const typed = " 3 ";
const cleaned = typed.trim();
const qty = Number(cleaned);
const ok = cleaned !== "" && qty > 0 && qty % 1 === 0;
if (ok) {
  console.log(qty * 450);
}
== step 1
| typed = " 3 "
Everything typed is a string, spaces and all.
== step 2
| cleaned = "3"
`trim` removes the spaces, so that "only spaces" and "nothing" become the same case.
== step 3
| qty = 3
Now it's a number.
== step 4
| ask: Why does ok still test cleaned, when qty is already a number? :: Number("") is 0, so the number can't show the box was blank | Number fails on short strings | trim returns a number
| ok = true
The blank test looks at the text. The other two look at the number: more than zero, and no fraction part (`%` by 1 leaves 0 for whole numbers). If `qty` were `NaN`, `qty > 0` would be `false`.
== step 6
| out: 1350
Money is counted in cents, so 450 means 4.50 and the sum is exact.
@end

The rules you're most likely to need: `+` joins if either side is a string, the other arithmetic operators convert to numbers, the falsy values are `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` and `NaN`, and `===` never converts.

@quiz The till reads `const qty = "0";`. Which of these are `true`? Pick all of them.
+ `Boolean(qty)` | It's a string with a character in it, so it's truthy, although it spells zero.
- `qty === 0` | A string and a number have different types.
+ `qty == false` | `false` becomes 0, then `"0"` becomes 0.
+ `qty + 1 === "01"` | One side of `+` is a string, so it joins.
- `Boolean(Number(qty))` | The number 0 is falsy.
@end

@predict js
const items = "2";
const price = 5;
console.log("Total: " + items * price);
console.log(items + price - 1);
console.log("" || 0 || "none");
console.log(null ?? 0 ?? "x");
== output
Total: 10
24
none
0
== why
In the first line `*` goes before `+` and gives the number 10, which is then joined. In the second, `+` joins to make `"25"`, and `-` turns that back into a number: 24. `||` passes over both falsy values. `??` passes over only `null` and `undefined`, so it stops at 0.
== step
| expr: "2" + 5 - 1
The second line. `+` and `-` have equal rank, so left to right.
== step
| expr: «"25"» - 1
A string is on one side of `+`, so it joins.
== step
| expr: «24»
`-` only works with numbers.
@end

@spot js Someone leaves the tip box empty, and the till prints `Tip: 0` instead of asking for a tip. Which line is wrong?
== code
const typed = "";  ~~ an empty box is normal input
const tip = Number(typed);
if (Number.isNaN(tip)) {  //!!
  console.log("Please type a tip, or 0");  ~~ the right message
} else {
  console.log("Tip: " + tip);  ~~ prints whatever got this far
}
== why
`Number("")` is 0, not `NaN`, so a blank box gets through as a tip of 0. The check has to look at the text too: `typed.trim() === "" || Number.isNaN(tip)`.
@end

@code js A quantity the till accepts
Return the quantity as a number if the text is a whole number from 1 to 99, with or without spaces around it. Otherwise return `null`. `parseQty` receives the text, and `return` hands back your answer.
== starter
function parseQty(text) {
  return Number(text);
}
== solution
function parseQty(text) {
  const n = Number(text.trim());
  if (n >= 1 && n <= 99 && n % 1 === 0) {
    return n;
  }
  return null;
}
== tests
check("a plain number", parseQty("4"), 4);
check("spaces are fine", parseQty(" 12 "), 12);
check("the largest allowed", parseQty("99"), 99);
check("blank", parseQty("  "), null);
check("zero", parseQty("0"), null);
check("too many", parseQty("100"), null);
check("a fraction", parseQty("2.5"), null);
check("units typed in", parseQty("3 cups"), null);
check("negative", parseQty("-2"), null);
== wrong
function parseQty(text) {
  const n = parseInt(text);
  if (n >= 1 && n <= 99) { return n; }
  return null;
}
== wrong
function parseQty(text) {
  const n = Number(text.trim());
  if (Number.isNaN(n)) { return null; }
  return n;
}
== hint
Convert once, then ask all your questions about the number: big enough, small enough, whole.
== hint
`n >= 1` already throws out blank text (which becomes 0) and `NaN` (every comparison with it is `false`).
== why
Saying what a good value looks like is shorter and safer than listing bad ones. Anything you didn't think of fails the test too. With "is it bad?" checks, `NaN` slips through, because it isn't less than 1 or more than 99.
@end

@code js Give the right change
`change(price, paid)` gets two strings in euros, such as `"4.35"` and `"5"`. Return the coins to hand back, biggest first, like `"1x50 1x10 1x5"` (values in cents). Skip coins you don't need. Exact money gives `""`, and too little money gives `null`.

You can assume both strings are valid prices. The coin loop's first line is written for you: it visits each coin value in turn.
== starter
function change(price, paid) {
  let left = paid - price;
  let result = "";
  for (const coin of [200, 100, 50, 20, 10, 5, 2, 1]) {

  }
  return result;
}
== solution
function change(price, paid) {
  let left = Math.round(Number(paid) * 100) - Math.round(Number(price) * 100);
  if (left < 0) {
    return null;
  }
  let result = "";
  for (const coin of [200, 100, 50, 20, 10, 5, 2, 1]) {
    let count = 0;
    while (left >= coin) {
      left -= coin;
      count++;
    }
    if (count > 0) {
      if (result !== "") {
        result += " ";
      }
      result += `${count}x${coin}`;
    }
  }
  return result;
}
== tests
check("65 cents back", change("4.35", "5"), "1x50 1x10 1x5");
check("several of one coin", change("1", "10"), "4x200 1x100");
check("two twenties", change("0.60", "1"), "2x20");
check("exact money", change("2.50", "2.50"), "");
check("not enough", change("3", "2.99"), null);
check("tiny amounts", change("0.07", "0.10"), "1x2 1x1");
== wrong
function change(price, paid) {
  let left = Math.floor(Number(paid) * 100) - Math.floor(Number(price) * 100);
  if (left < 0) { return null; }
  let result = "";
  for (const coin of [200, 100, 50, 20, 10, 5, 2, 1]) {
    let count = 0;
    while (left >= coin) { left -= coin; count++; }
    if (count > 0) {
      if (result !== "") { result += " "; }
      result += `${count}x${coin}`;
    }
  }
  return result;
}
== wrong
function change(price, paid) {
  let left = Math.round(Number(paid) * 100) - Math.round(Number(price) * 100);
  if (left < 0) { return null; }
  let result = "";
  for (const coin of [200, 100, 50, 20, 10, 5, 2, 1]) {
    if (left >= coin) {
      left -= coin;
      if (result !== "") { result += " "; }
      result += `1x${coin}`;
    }
  }
  return result;
}
== hint
Turn both amounts into whole cents first. `Number("4.35") * 100` isn't exactly 435, so round it.
== hint
For each coin, take it away as many times as it fits, counting. That's a `while` inside the `for`.
== hint
After the inner loop, add `count` and `coin` to the result only if `count > 0`, with a space first if the result isn't empty.
== why
`4.35 * 100` is `434.99999999999994`, so `Math.floor` loses a cent and `Math.round` doesn't. After that everything is whole numbers, and `left` reaches 0.
@end

@code js Total a whole order
An order arrives as one string such as `"2x450,1x120"`: quantity, the letter `x`, price in cents, with commas between lines. Return the total in cents. Here that's 1020.

An empty string is an empty order, worth 0. If **any** line is broken, return `null`: the till must never guess. A quantity is a whole number of at least 1. A price is a whole number of at least 0.

`order.split(",")` gives the lines, and `line.split("x")` gives the pieces of one line, with `pieces.length` of them: `pieces[0]` and `pieces[1]`.
== starter
function total(order) {
  let sum = 0;
  for (const line of order.split(",")) {
    const pieces = line.split("x");
    sum += pieces[0] * pieces[1];
  }
  return sum;
}
== solution
function total(order) {
  if (order === "") {
    return 0;
  }
  let sum = 0;
  for (const line of order.split(",")) {
    const pieces = line.split("x");
    if (pieces.length !== 2) {
      return null;
    }
    const qty = Number(pieces[0]);
    const price = Number(pieces[1]);
    const goodQty = qty >= 1 && qty % 1 === 0;
    const goodPrice = pieces[1].trim() !== "" && price >= 0 && price % 1 === 0;
    if (!goodQty || !goodPrice) {
      return null;
    }
    sum += qty * price;
  }
  return sum;
}
== tests
check("two lines", total("2x450,1x120"), 1020);
check("one line", total("3x100"), 300);
check("a free item", total("1x0,2x50"), 100);
check("empty order", total(""), 0);
check("missing price", total("2x"), null);
check("missing x", total("2,1x120"), null);
check("too many pieces", total("2x450x3"), null);
check("zero quantity", total("0x450"), null);
check("half a coffee", total("1.5x100"), null);
check("a word", total("twox450"), null);
check("negative price", total("1x-5"), null);
check("a trailing comma", total("1x100,"), null);
== wrong
function total(order) {
  if (order === "") { return 0; }
  let sum = 0;
  for (const line of order.split(",")) {
    const pieces = line.split("x");
    if (pieces.length !== 2) { return null; }
    const qty = Number(pieces[0]);
    const price = Number(pieces[1]);
    if (!(qty >= 1 && qty % 1 === 0 && price >= 0 && price % 1 === 0)) { return null; }
    sum += qty * price;
  }
  return sum;
}
== wrong
function total(order) {
  let sum = 0;
  for (const line of order.split(",")) {
    const pieces = line.split("x");
    const qty = Number(pieces[0]);
    const price = Number(pieces[1]);
    if (qty >= 1 && qty % 1 === 0 && price >= 0 && price % 1 === 0 && pieces[1] !== "") {
      sum += qty * price;
    }
  }
  return sum;
}
== hint
Deal with the empty order first. What does `"".split(",")` give? One line, which is empty, and that would count as broken.
== hint
For each line, check the shape (`pieces.length === 2`), then each number. Return `null` as soon as one fails.
== hint
`Number("")` is 0, which is a legal price. Check the price's text for blankness before you accept it.
== why
Every check answers one item on the list of bad inputs. Returning `null` for the whole order, and not skipping the bad line, means a customer is never charged a total with something left out.
@end

@ask
? Isn't this a lot of checking for a small program?
The calculation is one line and the checks are ten. That's normal for code that takes input from people. Once it's in one place, nothing after it has to worry.
? Why not fix bad input, for example by reading "3 cups" as 3?
Because you'd be guessing what someone meant, with their money. Asking again costs a few seconds.
? How do I show the total in euros?
Divide at the very end: `(cents / 100).toFixed(2)`. It gives a string for display, so don't calculate with it afterwards.
@end

@card What should happen to money before you calculate with it? :: Turn it into whole cents, rounding after multiplying by 100.
@card Why check the text for blankness as well as the number? :: <code>Number("")</code> is 0, so the number can't tell a blank box from a typed zero.
