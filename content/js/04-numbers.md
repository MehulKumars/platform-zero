---
title: Numbers
goal: Calculate without being surprised by precision, division or NaN.
min: 28
---
@predict js A calculator would be sure about this. Guess what JavaScript shows
console.log(0.1 + 0.2);
console.log(0.1 + 0.2 === 0.3);
== options
0.3\ntrue
0.30000000000000004\nfalse
0.3\nfalse
== output
0.30000000000000004
false
== why
The machine isn't broken, and other popular languages show the same thing. It comes from how decimal numbers are stored, which this lesson gets to after the basic operations.
@end

JavaScript has one type, `number`, for whole numbers and decimals alike. `7`, `7.0` and `7.5` are all numbers, and `7` and `7.0` are the same value.

## The operators

@rule Arithmetic
| Sign | Does | Example |
|---|---|---|
| `**` | power | `2 ** 3` is `8` |
| `*` `/` | multiply, divide | `7 / 2` is `3.5` |
| `%` | remainder | `7 % 2` is `1` |
| `+` `-` | add, subtract | `7 - 2` is `5` |

Brackets go first, then `**`, then `*` `/` `%`, then `+` `-`. Signs of equal rank go left to right, except `**`, which goes right to left.

`/` keeps the fraction: `7 / 2` is `3.5`, never `3`.
@end

`%` gives what's **left over** after taking out as many whole copies as fit. 17 minutes is 3 whole groups of 5, with 2 left over, so `17 % 5` is `2`. A number `n` is even when `n % 2` is `0`.

With a negative number on the left, the remainder is negative too: the result takes the sign of the **left** side.

@predict js
console.log(20 % 6);
console.log(-7 % 3);
console.log(7 % -3);
console.log(4 % 9);
== output
2
-1
1
4
== why
20 holds three 6s, leaving 2. The next two show the sign rule: the sizes are worked out as for 7 and 3, giving 1, and the left side decides the sign. In the last line 9 fits into 4 zero times, so all of 4 is left over.
@end

## Whole results

Functions on `Math` turn a decimal into a whole number. You run them like `console.log`, and they give a value back.

| Call | Does | `2.5` | `-2.5` |
|---|---|---|---|
| `Math.floor(x)` | down | `2` | `-3` |
| `Math.ceil(x)` | up | `3` | `-2` |
| `Math.round(x)` | nearest, halves go **up** | `3` | `-2` |
| `Math.trunc(x)` | cut off the fraction | `2` | `-2` |

"Up" means towards larger numbers, and `-2` is larger than `-3`. `Math.max(4, 9)` and `Math.min(4, 9)` pick the largest and smallest, and `Math.random()` gives a number from 0 up to, but never including, 1.

@walk js 135 minutes as hours and minutes
== code
const total = 135;
const exact = total / 60;
const hours = Math.floor(exact);
const minutes = total % 60;
console.log(hours, minutes);
== step 1
| total = 135
A film's length in minutes.
== step 2
| exact = 2.25
`/` keeps the fraction. 2.25 hours is correct, but nobody says it like that.
== step 3
| hours = 2
`Math.floor` rounds down, leaving the number of **whole** hours.
== step 4
| ask: What is 135 % 60? :: 15 | 25 | 2
| minutes = 15
Two whole hours use 120 minutes. `%` gives what's left, 15. It isn't the `.25` from step 2: that was a quarter of an hour, and a quarter of 60 is 15.
== step 5
| out: 2 15
`Math.floor` with `/` counts the whole groups, and `%` gives the rest. You'll use this pair all the time.
@end

@fill js Turn 205 seconds into the two parts of a track length, 3 minutes and 25 seconds
== code
const seconds = 205;
const mins = Math.[[floor]](seconds / 60);
const secs = seconds [[%]] 60;
console.log(mins, secs);
== output
3 25
== why
`205 / 60` is a bit over 3.4, and rounding **down** gives the whole minutes. `Math.round` would happen to give 3 here too, but for 230 seconds it would claim 4 minutes when only 3 are complete. `%` gives the seconds that didn't fill a minute.
@end

@quiz What do `Math.round(2.5)` and `Math.round(-2.5)` give?
- `3` and `-3` | That's "halves go away from zero", which many people learn at school. JavaScript sends a half towards the larger number.
+ `3` and `-2` | Right. Exactly halfway goes up, and the number above -2.5 is -2.
- `2` and `-2` | That's what `Math.trunc` does: it cuts off the fraction.
@end

## Why 0.1 + 0.2 misses

A number is stored in 64 **bits** (a bit is a 0 or a 1), in a format called **floating point**. It works in base two, using halves, quarters, eighths and so on.

In base ten you can't write a third exactly: `0.333...` never ends. In base two, one tenth never ends either. So `0.1` is stored as the closest number that fits, a hair off. `0.2` is too, and when you add them the tiny errors show up in the sum.

@why Why numbers work this way
The format is a public standard called IEEE 754, which most languages and processors use. It covers enormous and tiny numbers in a fixed amount of space, and processors do its sums very fast. The price is that most decimal fractions are stored slightly wrong.

The first JavaScript officially had this one number type and no separate type for whole numbers, one thing less for a page author to choose.
@end

Two habits follow. To compare decimals, check that they're **close enough**. `Math.abs(x)` removes a minus sign, so this asks whether the gap is tiny:

```js
console.log(Math.abs(0.1 + 0.2 - 0.3) < 0.000001);   // true
```

For money, don't store decimals at all. Count in the smallest coin: 1999 cents, not 19.99. Whole numbers of any everyday size are stored exactly.

To **show** a number with two decimals, use `toFixed(2)`. Watch what it gives back.

@spot js The total should be 15, but the screen shows 12.502.5. Which line is to blame?
== code
const price = 12.5;  ~~ an ordinary number
const label = price.toFixed(2);  ~~ makes the text "12.50", which is right for showing
const total = label + 2.5;  //!!
console.log(total);  ~~ this shows the damage, but it can only show what it's given
== why
`toFixed` returns a **string**. When one side of `+` is a string, it glues the two together as text, so `"12.50"` and `2.5` become `"12.502.5"`. Do the arithmetic with `price`, the number, and call `toFixed` at the very end, only for display.
@end

@code js Split a bill so the shares add up
A bill of 1000 cents is shared by 3 people. 333.333... can't be paid, and three shares of 333 lose a cent. So some people pay one cent more than the others.

Work out `lowShare` (the smaller share), `highCount` (how many pay one cent more) and `lowCount` (how many pay `lowShare`).
== starter
const bill = 1000;
const people = 3;

== solution
const bill = 1000;
const people = 3;

const lowShare = Math.floor(bill / people);
const highCount = bill % people;
const lowCount = people - highCount;
console.log(lowShare, highCount, lowCount);
== tests
const split = (b, p) => new Function('console', src.replace(/const bill = [^;\n]+;?/, 'const bill = ' + b + ';').replace(/const people = [^;\n]+;?/, 'const people = ' + p + ';') + '\n;return [lowShare, highCount, lowCount];')({ log() {} });
check("1000 cents between 3", [lowShare, highCount, lowCount], [333, 1, 2]);
check("2000 cents between 7", split(2000, 7), [285, 5, 2]);
check("a bill that divides exactly", split(900, 3), [300, 0, 3]);
== wrong
const bill = 1000;
const people = 3;
const lowShare = Math.round(bill / people);
const highCount = bill % people;
const lowCount = people - highCount;
== wrong
const bill = 1000;
const people = 3;
const lowShare = 333;
const highCount = 1;
const lowCount = 2;
== hint
Give everyone the same whole number of cents first. How many cents are left over?
== hint
The leftover is `bill % people`, and it's always smaller than the number of people. Hand out one leftover cent each.
== why
`Math.floor` gives everyone the most they can all pay equally, and `%` counts the cents still unpaid. Each of those goes to a different person, so `highCount * (lowShare + 1) + lowCount * lowShare` is always exactly the bill. `Math.round` fails for 2000 between 7, where it rounds up and collects too much.
@end

## Infinity, NaN and other edges

Dividing by zero doesn't stop the program. `1 / 0` is `Infinity` and `-1 / 0` is `-Infinity`.

`0 / 0` has no sensible answer, so it gives `NaN`, short for "not a number". It means "this calculation produced no usable number". You also get it from arithmetic on text that isn't a number, such as `"apple" * 2`.

@rule How NaN behaves
1. Arithmetic with `NaN` gives `NaN`, so one bad value spoils the whole result.
2. `NaN` is not equal to anything, **itself included**: `NaN === NaN` is `false`.
3. To test for it, use `Number.isNaN(x)`.
@end

@predict js
const share = 0 / 0;
const total = share + 100;
console.log(total);
console.log(total === NaN);
console.log(Number.isNaN(total));
console.log(5 / 0, typeof share);
== output
NaN
false
true
Infinity number
== why
The `NaN` passes through the addition. Comparing with `=== NaN` is always `false`, even when the value is `NaN`, so ask with `Number.isNaN`. And the type of `NaN` is still `number`: it comes out of number operations.
@end

Whole numbers are exact only up to a limit, `Number.MAX_SAFE_INTEGER`, which is 9007199254740991 (that is `2 ** 53 - 1`). Beyond it there are gaps between the numbers that can be stored. For larger whole numbers there's `bigint`, written with an `n`.

@quiz An app stores order numbers of 19 digits, such as 1234567890123456789, as ordinary numbers. What goes wrong?
- Nothing, a number can be as large as you like | Very large numbers can be stored, but only roughly. Exactness ends near 16 digits.
- The program stops with an error | No error at all, which makes this dangerous. The value is changed to the nearest one that fits.
+ Some digits at the end change, so two different orders can end up with the same number | Right. Keep such IDs as strings, or as `bigint` if you have to do sums with them.
- The number turns into `Infinity` | That happens only past about 309 digits.
@end

@code js Add up the digits
Set `sum` to the sum of the four digits of `pin`. For 4827 that's 4 + 8 + 2 + 7, which is 21. Use only arithmetic and `Math` functions, no strings.
== starter
const pin = 4827;

== solution
const pin = 4827;

const ones = pin % 10;
const tens = Math.floor(pin / 10) % 10;
const hundreds = Math.floor(pin / 100) % 10;
const thousands = Math.floor(pin / 1000);
const sum = ones + tens + hundreds + thousands;
console.log(sum);
== tests
const digits = (n) => new Function('console', src.replace(/const pin = [^;\n]+;?/, 'const pin = ' + n + ';') + '\n;return sum;')({ log() {} });
check("4827", sum, 21);
check("9999", digits(9999), 36);
check("a number with zeros in it, 3005", digits(3005), 8);
== wrong
const pin = 4827;
const sum = pin % 10 + pin % 100 + pin % 1000 + Math.floor(pin / 1000);
== wrong
const pin = 4827;
const sum = 21;
== hint
What does `4827 % 10` give? What about `Math.floor(4827 / 10)`?
== hint
`% 10` reads the last digit. Dividing by 10, 100 or 1000 and rounding down moves another digit into the last place.
== why
`Math.floor(pin / 100)` is 48, and `48 % 10` is 8, the hundreds digit. The same two steps reach any digit: throw away what's to its right, then keep only the last one. With loops, which come soon, this works for a number of any length.
@end

@deep BigInt and minus zero
`bigint` values do exact whole-number arithmetic at any size: `9007199254740993n + 1n`. Division drops the fraction, so `7n / 2n` is `3n`. You can't mix them with ordinary numbers in arithmetic: `5n + 1` stops with a `TypeError`, because converting either way could lose something.

The standard also has a negative zero, `-0`, produced by sums such as `0 * -1`. `-0 === 0` is `true`, so it rarely matters. It shows up as `-0` on the screen here, and `1 / -0` is `-Infinity`.
@end

@ask
? How do I round to two decimals and keep a number?
`Math.round(x * 100) / 100` is the common way. Because of floating point, a few halfway cases such as 1.005 round down. For money, keep whole cents.
? Can I write large numbers so I can read them?
Yes: `1_000_000` is a million. The underscores are ignored in code. They don't work inside text that you convert.
? Why doesn't 0 / 0 stop the program?
The number standard defines a result for every operation, and `NaN` is that result. JavaScript follows it, so you have to check where bad input can arrive.
@end

@card Why is <code>0.1 + 0.2</code> not exactly <code>0.3</code>? :: Numbers are stored in base two, where tenths never end, so each is rounded slightly.
@card How do you test whether a value is <code>NaN</code>? :: <code>Number.isNaN(x)</code>. <code>NaN === NaN</code> is <code>false</code>.
@card How do you get whole hours and leftover minutes from a number of minutes? :: <code>Math.floor(m / 60)</code> and <code>m % 60</code>.
@card What does <code>toFixed(2)</code> give back? :: A string. Use it only when showing the number.
