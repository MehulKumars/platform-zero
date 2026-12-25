---
title: Operators and mixed types
goal: Work out what any mixed expression gives, step by step, without guessing.
min: 25
---
@predict js Guess all three before you run it
console.log("5" + 3);
console.log("5" - 3);
console.log(1 + 2 + "3");
== options
8\n2\n6
53\n2\n33
53\n2\n123
error\n2\nerror
== output
53
2
33
== why
Two different rules are at work here, one for `+` and one for `-`, and the third line uses the `+` rule twice. By the end of this lesson you'll be able to work out lines like these on paper.
@end

In the last lesson **you** did the converting, with `Number(...)` and `String(...)`. JavaScript also does it by itself, whenever an operator gets a kind of value it can't work with.

An operator, such as `+` or `-`, is a sign that takes the value on its left and the value on its right and makes one new value. It needs both to be of the same kind. When they aren't, many languages stop with an error. JavaScript converts one of them, or both, and carries on.

So every mixed expression comes down to three questions, always in this order:

1. Which operator goes first?
2. What does that operator want?
3. Which of its two values has to change to fit?

## What each operator wants

`-`, `*`, `/`, `%` and `**` only make sense for numbers. Subtracting text means nothing. So they turn **both** sides into numbers, whatever they were.

`+` is different, because it has two jobs. Between numbers it adds. Between strings it joins them: `"rain" + "bow"` is `"rainbow"`. With one of each, it has to pick a job, and there's a fixed rule for that.

@rule What + does, in order
1. Work out the value on the left.
2. Work out the value on the right.
3. Is **either** of them a string? Then turn the other one into a string too, and join them.
4. Otherwise turn both into numbers, and add.
@end

Notice what the rule doesn't say. It doesn't look at the rest of the line, and it doesn't matter which side the string is on. It's about **these two values and this one `+`**.

@walk js "5" + 3, one step at a time
== step
| expr: "5" + 3
There's one operator, a `+`. The left side is already a value, the string `"5"`. The right side is a value too, the number `3`.
== step
| expr: "5" + «"3"»
Is either side a string? Yes, the left one. So `+` will join, and joining needs two strings. The number `3` is turned into the string `"3"`.
== step
| expr: «"53"»
Two strings, joined end to end. The result is a string with two characters in it, and it isn't the number fifty-three.
@end

@walk js "5" - 3, with the other rule
== step
| expr: "5" - 3
Again one operator, but `-` has only one job. There's no such thing as subtracting text, so it never asks whether something is a string.
== step
| expr: «5» - 3
Both sides must be numbers. The left one isn't, so the string `"5"` is read as a number. That works, because its characters spell one.
== step
| expr: «2»
Now it's ordinary arithmetic, and the result is a number.
@end

@why Why + chose text
Think about which mistake is safer. Any number can be written as text, always, with nothing lost. The other direction often fails: there's no number for `"hello"`. So when the two kinds meet, joining as text is the choice that always has an answer.

It's also what you want most often. `"Total: " + 42` reads naturally, and Java, the language JavaScript was told to look like, already worked that way. The price is that `"5" + 3` gives `"53"` when you meant 8.
@end

## Longer lines go left to right

One `+` only ever sees two values. With several of them in a row, JavaScript does the leftmost first, and its result becomes the left side of the next.

@predict js
console.log("3" + 1 + 2);
== options
312
33
6
== output
312
== why
The text comes first here, so the first `+` already gives text, and from then on there's a string on the left every time.
== step
| expr: "3" + 1 + 2
Two `+` signs. They have equal rank, so the left one goes first.
== step
| expr: «"31"» + 2
`"3" + 1`: one side is a string, so they're joined. The result is the **string** `"31"`.
== step
| expr: «"312"»
Now `"31" + 2`: a string is on the left again, so it joins again. Compare `1 + 2 + "3"`, where the first `+` saw two numbers and gave 3, and only the second one met the text.
@end

When operators differ, some have a higher rank and go first, as in school arithmetic.

@rule Which operator goes first
| Rank | Operators | Among equals |
|---|---|---|
| 1 | `( )` whatever is in brackets | from the inside out |
| 2 | `!` `typeof`, and `+` or `-` in front of a single value | |
| 3 | `**` | right to left |
| 4 | `*` `/` `%` | left to right |
| 5 | `+` `-` between two values | left to right |
| 6 | `<` `>` `<=` `>=` | left to right |
| 7 | `===` `!==` `==` `!=` | left to right |

The rank is about the operators only. What kind of values stand next to them makes no difference.
@end

@walk js 1 + "2" * 3 - "4"
== step
| expr: 1 + "2" * 3 - "4"
Three operators. The `*` has the highest rank, so it goes first, although it's in the middle.
== step
| ask: What does "2" * 3 give? :: the number 6 | the string "222" | the string "23" | an error
| expr: 1 + «6» - "4"
`*` wants numbers, so `"2"` becomes 2, and 2 times 3 is the **number** 6. The text is gone from the middle of the line.
== step
| expr: «7» - "4"
Now `+` and `-` are left. Equal rank, so left to right: `1 + 6`. Neither is a string, so `+` adds.
== step
| expr: «3»
`-` turns `"4"` into 4, and 7 minus 4 is 3.
@end

@order js Put the steps of "2" + 3 * 4 in order, as a program that prints each one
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
`*` goes first and sees two real numbers, giving 12. Only then does `+` meet the string `"2"`. It joins, so 12 is written as text.
@end

## Mixed values that aren't text

You now know **when** a conversion happens. What comes out of it is the table from the last lesson. These are the rows people meet in real programs, in form fields, missing answers and tick boxes:

| Value | As a number | Why |
|---|---|---|
| `"12"`, `" 12 "` | `12` | spaces at the ends are ignored |
| `"12px"`, `"hello"` | `NaN` | the **whole** text must spell a number |
| `""`, `"  "` | `0` | an empty form field counted as nothing |
| `true`, `false` | `1`, `0` | |
| `null` | `0` | deliberately nothing |
| `undefined` | `NaN` | never set, so there's no sensible number |

And `NaN` spreads: any sum with `NaN` in it gives `NaN`.

@predict js
console.log(true + 1);
console.log("12px" * 2);
console.log(null + 5, undefined + 5);
== output
2
NaN
5 NaN
== why
No strings around the `+` in the first and third lines, so rule 4 applies and everything becomes a number: `true` is 1, `null` is 0 and `undefined` is `NaN`. In the second line `*` wants numbers and `"12px"` as a whole isn't one.
@end

@why Why it carries on instead of stopping
JavaScript was made in 1995 for small scripts in web pages, written by people who weren't programmers. Everything a visitor types into a form arrives as text, and the first users inside Netscape asked for conversions so that text and numbers from pages would work together. An empty field turning into 0 comes from there too.

There was also no way to recover from an error. `try` and `catch` weren't in the first version, so stopping meant the page's script was dead. Giving `NaN` and going on was the gentler choice. It suited ten-line scripts. In a large program it means a mistake can travel a long way before anyone notices, and that's why people later built TypeScript, which points out mixed types before the program runs.
@end

@quiz A shop's page reads a quantity from a form: `const quantity = "2";`. Which lines give the number 7 for `quantity` and 5 more?
- `quantity + 5` | One side is a string, so this joins them: `"25"`.
+ `Number(quantity) + 5` | You convert it yourself, on purpose, and then `+` sees two numbers.
- `5 + quantity` | The side doesn't matter. One string is enough, so this is `"52"`.
+ `quantity - -5` | It does work, since `-` converts both sides. Please don't write it: the next reader has to solve a puzzle.
@end

## Operators with only one side

`-` can also stand in front of a single value, as in `-5` or `-price`. So can `+`. In front of a value there's nothing to join, so `+` has one job left: it turns that value into a number. `+"7"` is `7`. You'll meet it in other people's code as a short way to write `Number("7")`.

`++` adds one to a variable, and it can stand on either side of the name. Both change the variable. What differs is the value you get back:

- `count++` gives you the **old** value, then the variable is one higher.
- `++count` adds first and gives you the **new** value.

@predict js
let count = 5;
console.log(count++);
console.log(count);
console.log(++count);
console.log(+"4" + +"3");
== options
5\n6\n7\n7
6\n6\n7\n7
5\n6\n7\n43
6\n7\n8\n43
== output
5
6
7
7
== why
`count++` hands back 5 and leaves 6 behind. `++count` goes to 7 first and hands that back. In the last line each `+` directly in front of a string belongs to that string and has the higher rank, so both become numbers before the `+` in the middle sees them. It adds.
== step 2
| count = 6
| out: 5
The old value, 5, is what `console.log` receives. The variable has moved on to 6.
== step 3
| out: 6
Now you see the change.
== step 4
| count = 7
| out: 7
Add first, then hand over: 7 both in the variable and on the screen.
== step 5
| expr: +"4" + +"3"
| out: 7
The two signs in front of the strings go first and give 4 and 3. The middle `+` has two numbers, so it adds.
@end

Because it's so easy to misread, most people write `count++;` on a line of its own, or `count += 1;`, and never use its value.

## Do the conversion yourself

People who write JavaScript for a living rarely rely on any of this. They convert on purpose, at the edge, as soon as a value comes in from a form or a file:

- `Number(text)` reads the whole text as a number. `Number("12px")` is `NaN`.
- `String(value)` turns anything into text.
- `Number.isNaN(x)` tells you whether a conversion failed.

You learned the rules so that you can **read** a surprising result and know where it came from.

@code js Add up a receipt
A form sends amounts as text. Return their total as a number. Skip anything that isn't a number, such as `"free"`. An empty field counts as nothing.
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
    if (!Number.isNaN(value)) {
      sum = sum + value;
    }
  }
  return sum;
}
== tests
check("two amounts", total(["5", "3"]), 8);
check("the result is a number", typeof total(["5"]), "number");
check("decimals", total(["1.5", "2.25"]), 3.75);
check("words are skipped", total(["10", "free", "5"]), 15);
check("an empty field counts as nothing", total(["7", ""]), 7);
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
Run the starter with `["5", "3"]` in your head. `0 + "5"` has a string on one side. What does `+` do then?
== hint
Convert each amount once, into a name of its own: `const value = Number(amount);`
== hint
`"free"` becomes `NaN`, and `NaN` plus anything is `NaN`. Check with `Number.isNaN(value)` before you add.
== why
The starter gives `"053"` for `["5", "3"]`: 0 joined with `"5"`, then with `"3"`. Converting at the start of the loop means every line after it can trust that `value` is a number. That's the habit to keep: convert at the edge, check once, then stop worrying.
@end

@spot js A price of 20 with 5 for delivery shows as "205". Which line is to blame?
== code
const price = document.querySelector("#price").value;  //!!
const delivery = 5;  ~~ a plain number, nothing wrong here
const total = price + delivery;  ~~ this is where it shows, but the line does what it was asked to
console.log("To pay: " + total);  ~~ joining is what you want in a message
== why
`.value` of a form field is always a string, even in a field meant for numbers. The third line is where the damage shows, and the first line is where the wrong kind of value came in. `Number(...)` belongs there.
@end

@deep What happens with lists and objects
An array or an object is neither a string nor a number, so `+` first asks it for a simple value. An array gives its items joined with commas, and a plain object gives `"[object Object]"`. Both are strings, so `+` joins:

```js
[1, 2] + 3        // "1,23"
[] + []           // ""
({}) + "!"        // "[object Object]!"
```

This is also why a page sometimes shows `[object Object]`: someone joined an object into a message. In the language's official description this step is called *ToPrimitive*, and it's step 1 of what `+` does with each side.

`-2 ** 2` isn't allowed at all. Mathematicians read it as -(2²), and by the ranks above it would be (-2)². Rather than surprise half of the readers, JavaScript refuses it until you add brackets.

One more: a `BigInt`, such as `5n`, never mixes with a normal number in arithmetic. `5n + 3` is an error, because quietly converting could lose digits, and by the time BigInt was added in 2020, stopping was the better choice.
@end

@ask
? Do I have to memorise the table?
No. Remember the two rules, `+` joins if either side is a string and everything else wants numbers, and look up the odd cases. Then convert on purpose so the odd cases don't reach you.
? Isn't a template string neater for messages?
Yes. `` `To pay: ${total}` `` turns the value into text for you, and there's no `+` to misread. Most people write messages that way.
? Does "left to right" also decide who gets worked out first?
Yes, in both senses. In `f() + g() * h()`, the function `f` is called first, then `g`, then `h`, left to right. After that the `*` is done before the `+`. Rank decides which **operator** goes first, not which value is fetched first.
@end

@card When does <code>+</code> join instead of add? :: When either of its two values is a string. The other one is turned into a string too.
@card What is <code>1 + 2 + "3"</code>, and why? :: <code>"33"</code>. Left to right: 1 + 2 is the number 3, then 3 + "3" meets a string and joins.
@card What do <code>-</code>, <code>*</code> and <code>/</code> do with a string? :: They turn it into a number. If the whole text doesn't spell one, the result is NaN.
@card Where should text from a form be converted? :: At the edge, as soon as it comes in, with <code>Number(...)</code> and a check for NaN.
