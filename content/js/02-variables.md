---
title: Names for values
goal: Give a value a name, use it, and change it.
min: 15
v: 2
---
An hour on a rented bike costs 8. The stand's price list works out the other prices from that number, with a small program.

@see js The price, given a name
const price = 8;
console.log("One hour:", price);
console.log("Two hours:", price * 2);
console.log("A whole day:", price * 5);
== output
One hour: 8
Two hours: 16
A whole day: 40
@end

The first line gives the number `8` the name `price`. From then on, `price` in the program means 8. Change the number in one place and every line that uses the name follows.

@code js Put the price up
From today an hour costs 9. Make all three lines show the new prices, then run it.
== starter
const price = 8;
console.log("One hour:", price);
console.log("Two hours:", price * 2);
console.log("A whole day:", price * 5);
== solution
const price = 9;
console.log("One hour:", price);
console.log("Two hours:", price * 2);
console.log("A whole day:", price * 5);
== tests
check("all three prices use 9", out(), "One hour: 9\nTwo hours: 18\nA whole day: 45");
== wrong
const price = 8;
console.log("One hour:", 9);
console.log("Two hours:", price * 2);
console.log("A whole day:", price * 5);
== hint
You only need to change one character in the whole program.
== hint
The first line should read `const price = 9;`
== why
The number is written once. The three lines under it ask for `price` and get whatever it stands for.
@end

## Quotes or no quotes

A name that holds a value is called a **variable**. The line that makes one has the same pieces every time.

@anatomy js Making a variable
const bikes = 12;
== part const :: New variable | Says that a new name starts here. It's short for constant.
== part bikes :: Name | You choose it. You'll use it to get the value back.
== part = :: Gets | Puts the value on the right into the name on the left.
== part 12 :: Value | What the name stands for.
@end

@word variable, variables :: A name that stands for a value, such as `bikes` after `const bikes = 12;`.

The name is written without quotes, both when you make it and when you use it.

@predict js What do these two lines show?
const bikes = 12;
console.log(bikes);
console.log("bikes");
== options
12\nbikes
12\n12
bikes\nbikes
== output
12
bikes
== why
Without quotes, `bikes` is a name, so you see its value. With quotes it's a piece of text that happens to spell the same word. JavaScript never looks inside text for names.
@end

## Values that change

### let allows a new value

Bikes go out and come back, so their number changes. For that, start with `let` in place of `const`. Later lines can then put a new value in, written with `=` and no `let`.

```js
let free = 12;
free = free - 1;
```

@pic A name points to a value
<svg viewBox="0 0 440 150">
  <text class="soft" x="110" y="22">before</text>
  <text class="soft" x="330" y="22">after free = free - 1</text>
  <rect class="box" x="10" y="45" width="80" height="40" rx="8"/>
  <text class="code" x="50" y="70">free</text>
  <rect class="mark" x="150" y="45" width="60" height="40" rx="8"/>
  <text x="180" y="70">12</text>
  <line x1="90" y1="65" x2="150" y2="65"/>
  <polygon class="solid" points="150,65 141,60 141,70"/>
  <rect class="box" x="230" y="45" width="80" height="40" rx="8"/>
  <text class="code" x="270" y="70">free</text>
  <rect class="dash" x="370" y="45" width="60" height="40" rx="8"/>
  <text class="soft" x="400" y="70">12</text>
  <rect class="mark" x="370" y="100" width="60" height="40" rx="8"/>
  <text x="400" y="125">11</text>
  <line x1="270" y1="85" x2="270" y2="120"/>
  <line x1="270" y1="120" x2="370" y2="120"/>
  <polygon class="solid" points="370,120 361,115 361,125"/>
</svg>
== alt
Before, the name free points to the value 12. After free = free - 1, the same name points to 11 and no longer to 12.
@end

### Read = as "becomes"

`free` becomes `free - 1`. The right side is worked out first, with the old value, and the result is stored. There's a short way to add to a variable: `free += 2;` means `free = free + 2;`.

@walk js A morning at the stand
== code
let free = 12;
const atOpening = free;
free = free - 1;
free += 2;
console.log(atOpening, free);
== step 1
| free = 12
Twelve bikes are in the rack.
== step 2
| atOpening = 12
`atOpening` gets the value that `free` has now, the number 12. It doesn't stay tied to `free`.
== step 3
| free = 11
| ask: A bike goes out. What is atOpening now? :: 12 | 11 | nothing
The right side is 12 - 1. Only `free` is changed. `atOpening` was not mentioned, so it keeps its 12.
== step 4
| free = 13
Two bikes come back. `+=` adds 2 to what was there.
== step 5
| out: 12 13
The two variables now hold different numbers.
@end

## Two errors you'll meet

### A const can't change

A `const` can never get a second value. JavaScript stops the program with a `TypeError`. In Chrome the message is `Assignment to constant variable.` That protects you: when you read `const`, you know the name means the same thing all the way down.

So start with `const`, and use `let` only for a value that really has to change.

@spot js This stops with an error before it shows anything. Which line should be written differently?
== code
const pricePerHour = 8;  ~~ the price doesn't change while this program runs, so const fits
const takings = 0;  //!!
takings += pricePerHour * 3;  ~~ the error is reported here, but adding to the takings is what the program is for
console.log(takings);  ~~ this line is never reached
== why
The takings grow, so they need `let`. The error points at line 3, where the change happens. The wrong word is on line 2.
@end

### A name used too early

The other error comes from order. A name only works **after** the line that makes it. Use it earlier and you get a `ReferenceError`, which says that the name can't be used.

@pic A name starts on its own line
<svg viewBox="0 0 440 150">
  <rect class="bad" x="20" y="15" width="400" height="40" rx="8"/>
  <text x="220" y="41">lines above: the name can't be used yet</text>
  <rect class="mark" x="20" y="65" width="400" height="34" rx="8"/>
  <text class="code" x="220" y="88">const total = 24;</text>
  <rect class="good" x="20" y="109" width="400" height="34" rx="8"/>
  <text x="220" y="131">lines below: the name works</text>
</svg>
== alt
The line that makes a name divides the program. Above it the name cannot be used, below it the name works.
@end

@order js Put the lines in an order that works and shows 24
== lines
const oneHour = 4;
const halfDay = oneHour * 3;
const fullDay = halfDay * 2;
console.log(fullDay);
== extra
console.log("fullDay");
== output
24
== why
Each line uses the name made on the line before it, so there's only one order. The extra line has quotes, so it would show the word `fullDay` and not the number.
@end

## Names people can read

### What a name may contain

A name can use letters, digits, `_` and `$`. It can't start with a digit or contain a space. Capital letters count, so `bikes` and `Bikes` are two names. Words the language already uses, such as `const`, are taken.

JavaScript programmers join words like this: `pricePerHour`, `bikesFree`. It's called camelCase, after the humps.

### Notes for people

A **comment** is a note for people. Everything after `//` on a line is skipped by the computer.

@anatomy js A named value with a note
const lateFee = 5; // per hour
== part lateFee :: camelCase name | Two words joined, with a capital for the second.
== part // :: Comment starts | The computer skips the rest of the line.
== part per hour :: Note | Says what the number can't say by itself.
@end

@word camelCase :: A way of writing a name made of several words: no spaces, and a capital at the start of each word after the first, as in `pricePerHour`.
@word ~comment, comments :: A note in the code that the computer skips. It starts with `//`.

@sort Which names would you keep?
== buckets
Good name
Works, but says nothing
JavaScript refuses it
== items
1 `bikesFree` | It says what's counted, in camelCase.
2 `x` | It runs, but a reader can't tell what `x` stands for.
3 `free bikes` | A name can't have a space in it.
3 `2ndBike` | A name can't start with a digit.
1 `firstRide` | Two words, and you know what it's about.
2 `thing2` | Allowed, and it tells a reader nothing.
== why
JavaScript only checks the rules for characters. Whether a name explains anything is your job, and you're the one who reads it next month.
@end

## On your own

@pic The stand, before and after four rentals
<svg viewBox="0 0 440 170">
  <text class="soft" x="100" y="25">morning</text>
  <text class="soft" x="340" y="25">after 4 rides</text>
  <rect class="box" x="30" y="40" width="140" height="45" rx="8"/>
  <text x="100" y="68">bikes: 10</text>
  <rect class="box" x="30" y="100" width="140" height="45" rx="8"/>
  <text x="100" y="128">takings: 0</text>
  <rect class="mark" x="270" y="40" width="140" height="45" rx="8"/>
  <text x="340" y="68">bikes: 6</text>
  <rect class="mark" x="270" y="100" width="140" height="45" rx="8"/>
  <text x="340" y="128">takings: 24</text>
  <line x1="180" y1="62" x2="260" y2="62"/>
  <polygon class="solid" points="260,62 251,57 251,67"/>
  <line x1="180" y1="122" x2="260" y2="122"/>
  <polygon class="solid" points="260,122 251,117 251,127"/>
</svg>
== alt
Bikes go from 10 to 6 and takings from 0 to 24.
@end

@code js The day's takings
The stand starts the day with 10 bikes, and a ride costs 6.

1. Make `bikes` with 10 and `price` with 6.
2. Make `takings`, starting at 0.
3. Four bikes are rented: take 4 off `bikes`, and add the price of 4 rides to `takings`.
4. Show the two lines below.

```
Bikes left: 6
Takings: 24
```
== starter
// write your program here
== solution
let bikes = 10;
const price = 6;
let takings = 0;

bikes = bikes - 4;
takings += price * 4;

console.log("Bikes left:", bikes);
console.log("Takings:", takings);
== tests
check("the two lines", out(), "Bikes left: 6\nTakings: 24");
check("the price of a ride is kept in price", price, 6);
check("bikes ends the day at 6", bikes, 6);
check("takings ends the day at 24", takings, 24);
== wrong
console.log("Bikes left: 6");
console.log("Takings: 24");
== wrong
let bikes = 10;
const price = 6;
let takings = 0;
console.log("Bikes left:", bikes);
console.log("Takings:", takings);
== hint
Which of the three values will change? Those need `let`.
== hint
`bikes = bikes - 4;` takes four off. `takings += price * 4;` adds four rides.
== why
`price` stays `const`, while `bikes` and `takings` move, so they're `let`. Someone reading the program can see that from the first three lines.
@end

@ask
? Why not use `let` for everything? It always works.
It does run. With `const`, a reader knows the value stays put, and if you change it by accident the program tells you.
? I've seen `var` in other people's code. What is it?
The older way to make a variable. It still works and follows looser rules, which a later lesson explains. Write `const` and `let`.
? Can I make the same name twice?
No. A second `let free` next to the first is a `SyntaxError`, and nothing runs. To change the value, leave the `let` off.
@end

@card What happens, in order, in <code>free = free - 1</code>? :: The right side is worked out with the old value, then the result is stored in <code>free</code>.
@card When do you write <code>let</code> and when <code>const</code>? :: <code>const</code> unless a later line has to give the name a new value. Then <code>let</code>.
@card After <code>const b = a</code>, you change <code>a</code>. What happens to <code>b</code>, if <code>a</code> held a number? :: Nothing. <code>b</code> got the number that <code>a</code> held at that moment.
