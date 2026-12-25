---
title: Names for values
goal: Store, change and reuse values with good names.
min: 24
---
So far every value was used once, on the line where you wrote it. A **variable** is a name that holds a value, so you can use it again later. The word `let` creates one.

@predict js Guess the two numbers
let price = 40;
let shown = price;
price = 55;
console.log(shown);
console.log(price);
== options
40\n55
55\n55
40\n40
== output
40
55
== why
`shown` got the value that `price` held at that moment, which was 40. Changing `price` afterwards doesn't reach back to `shown`. The rest of this lesson says exactly why.
@end

## Creating and changing

`let seats = 30;` does two things. It creates a variable called `seats`, which is called **declaring** it, and it puts `30` in it. From then on, writing `seats` in an expression means "the value `seats` holds right now".

`seats = 29;` puts a new value in the same variable. This is **reassigning**. There's no `let` this time, because the variable already exists.

The `=` sign here is an instruction, and it doesn't claim that two things are equal. Read `seats = 29` as "seats gets 29". That's why this line makes sense, although as maths it would be nonsense:

```js
seats = seats - 1;
```

@rule What a line with = does
1. Work out the **right** side completely. Each variable there gives the value it holds now.
2. Store that one value in the variable named on the **left**. The old value is gone.

The variable keeps the value. It doesn't keep the expression that produced it.
@end

@walk js The right side first, then store
== code
let seats = 30;
let sold = 4;
let left = seats - sold;
sold = sold + 1;
console.log(sold, left);
== step 1
| seats = 30
A variable is created and holds 30.
== step 2
| sold = 4
A second one holds 4.
== step 3
| left = 26
The right side, `seats - sold`, is worked out first: 30 - 4. The number 26 is stored in `left`. The words "seats minus sold" are not remembered.
== step 4
| sold = 5
| ask: What is left after this line? :: still 26 | 25 | 30
The right side is `4 + 1`, using the old value of `sold`. Then 5 is stored in `sold`. Nothing on this line mentions `left`, so `left` is still 26.
== step 5
| out: 5 26
If you wanted `left` to be 25, you'd have to write `left = seats - sold;` again after selling the seat.
@end

@order js Keep a running score: start at 0, win 10, then double it, then lose 5
== lines
let score = 0;
score = score + 10;
score = score * 2;
score = score - 5;
console.log(score);
== extra
let score = score + 10;
== output
15
== why
Each line starts from what the line before stored: 0, then 10, then 20, then 15. The extra line has a `let`, which would try to create a second `score`. JavaScript refuses that with a syntax error.
@end

Changing a variable based on its own value is so common that there are short forms.

| Short form | Means |
|---|---|
| `score += 10;` | `score = score + 10;` |
| `score -= 5;` | `score = score - 5;` |
| `score *= 2;` | `score = score * 2;` |
| `score++;` | add 1 to `score` |

## const: a name that stays put

`const` also declares a variable, with one difference: you give it a value right away, and it can never be reassigned. Trying to stops the program with `TypeError: Assignment to constant variable.`

```js
const daysInWeek = 7;
let daysLeft = 7;
daysLeft = daysLeft - 1;
```

The habit most programmers follow is to write `const` first, and change it to `let` only when a line really has to reassign it. A reader who sees `const` knows that the name means the same thing everywhere below.

@fill js Put let or const in each gap, using const wherever it works
== code
[[const]] ticketPrice = 12;
[[let]] people = 2;
people = people + 1;
[[const]] total = ticketPrice * people;
console.log(total);
== output
36
== why
`people` is reassigned on the third line, so it has to be `let`. `ticketPrice` and `total` each get one value and keep it. `total` is calculated from a variable that changed earlier, and that's fine: it's created after the change and never reassigned.
@end

@spot js This program stops with an error before showing anything. Which line is to blame?
== code
const itemCount = 3;  ~~ this value never changes, so const is right
const total = 0;  //!!
total = total + itemCount * 4;  ~~ this is where it stops, but adding to a running total is what you'd want
console.log(total);  ~~ never reached
== why
A total that grows has to be declared with `let`. The error points at line 3, where the reassignment happens. The fix is on line 2, where the wrong word was chosen.
@end

## A const is not frozen contents

`const` protects the link between the name and its value. Some values have an inside that can change. Square brackets make a **list** of values, and `.push(...)` adds an item to the end of one (lists get their own lesson later).

```js
const basket = ["milk"];
basket.push("eggs");      // allowed: the same list, with one more item
console.log(basket);      // [ "milk", "eggs" ]
basket = ["bread"];       // TypeError: this would put a different list in basket
```

@quiz `const guests = ["Ada"];` has run. Which of these lines stops with an error?
- `guests.push("Sam");` | This changes what's inside the list. `guests` still holds the same list, which is all `const` cares about.
+ `guests = ["Ada", "Sam"];` | This reassigns: it tries to put a second, new list into `guests`. It doesn't matter that the new list looks similar.
- `console.log(guests);` | Reading a `const` is always fine.
@end

## Names, and the mistakes around them

A name can contain letters, digits, `_` and `$`, and can't start with a digit. Capital letters count, so `total` and `Total` are two different variables. Words that are part of the language, such as `let`, `const` or `if`, are **reserved** and can't be used.

JavaScript programmers join words like this: `seatsLeft`, `firstName`. It's called camelCase, because of the humps. Choose names that say what the value means. `daysLeft` tells a reader something, and `d` doesn't.

@rule What goes wrong with names
| You write | Result |
|---|---|
| `let x = 1;` and then `let x = 2;` further down | `SyntaxError`, so nothing runs |
| read a name you never declared | `ReferenceError` when that line runs |
| assign to a name you never declared | `ReferenceError` too, under **strict mode** |
| `let x;` with no value | `x` holds `undefined`, the value meaning nothing was put here |

Strict mode is a stricter set of rules that this site and most modern code run under. Without it, a misspelled assignment silently creates a new variable.
@end

@code js Swap two seats
Leo and Mia have booked each other's seats. Make `leo` hold what `mia` holds now, and the other way round. Don't type the numbers again: move the values between variables.
== starter
let leo = 12;
let mia = 31;

// swap them here

console.log(leo, mia);
== solution
let leo = 12;
let mia = 31;

const spare = leo;
leo = mia;
mia = spare;

console.log(leo, mia);
== tests
const swapWith = (a, b) => new Function('console', src.replace(/let leo = [^;\n]+;?/, 'let leo = ' + a + ';').replace(/let mia = [^;\n]+;?/, 'let mia = ' + b + ';') + '\n;return [leo, mia];')({ log() {} });
check("Leo and Mia have swapped", [leo, mia], [31, 12]);
check("it works for any two seats", swapWith(5, 90), [90, 5]);
== wrong
let leo = 12;
let mia = 31;
leo = mia;
mia = leo;
console.log(leo, mia);
== wrong
let leo = 12;
let mia = 31;
leo = 31;
mia = 12;
console.log(leo, mia);
== hint
Try `leo = mia;` and then `mia = leo;` on paper. Write down both values after each line. Where did 12 go?
== hint
Storing a value destroys the old one. Before you overwrite `leo`, keep a copy of it in a third variable.
== why
After `leo = mia;` both hold 31 and the 12 exists nowhere, so `mia = leo;` has nothing to bring back. A third variable holds on to it:

| After this line | `leo` | `mia` | `spare` |
|---|---|---|---|
| start | 12 | 31 | |
| `const spare = leo;` | 12 | 31 | 12 |
| `leo = mia;` | 31 | 31 | 12 |
| `mia = spare;` | 31 | 12 | 12 |
@end

@code js Change from a note
A shopper buys 3 notebooks at 45 each and pays with 500. Build the answer in three named steps: `cost` for the notebooks, then `change` for what comes back, then `hundreds` for how many whole notes of 100 are in the change.

To drop the part after the decimal point, write `Math.floor(...)` around a calculation: `Math.floor(2.8)` is `2`.
== starter
const count = 3;
const unitPrice = 45;
const paid = 500;

== solution
const count = 3;
const unitPrice = 45;
const paid = 500;

const cost = count * unitPrice;
const change = paid - cost;
const hundreds = Math.floor(change / 100);
console.log(change, hundreds);
== tests
const redo = (n, p) => new Function('console', src.replace(/const count = [^;\n]+;?/, 'const count = ' + n + ';').replace(/const paid = [^;\n]+;?/, 'const paid = ' + p + ';') + '\n;return [cost, change, hundreds];')({ log() {} });
check("cost, change and hundreds for this purchase", [cost, change, hundreds], [135, 365, 3]);
check("still right for 7 notebooks paid with 1000", redo(7, 1000), [315, 685, 6]);
== wrong
const count = 3;
const unitPrice = 45;
const paid = 500;
const cost = 135;
const change = 365;
const hundreds = 3;
== wrong
const count = 3;
const unitPrice = 45;
const paid = 500;
const cost = count * unitPrice;
const change = paid - cost;
const hundreds = change / 100;
== hint
Each new variable is built from ones you already have. None of the three needs a number that isn't on the page.
== hint
`change / 100` gives 3.65 here. `Math.floor` turns that into 3 whole notes.
== why
Three short lines with names read better than one long sum, and each can be checked alone. Since the names are calculated from `count` and `paid`, changing those two lines is enough to handle another purchase.
@end

@why Why there are three words for this
JavaScript began in 1995 with only `var`. You'll see it in older code: it creates a variable too, but it ignores the curly brackets that later lessons use to group lines, so a name can leak into places you didn't expect.

Changing how `var` behaves would have broken web pages that already depended on it. So the 2015 edition of the language left `var` alone and added `let` and `const`. Read `var` when you meet it, and write the other two.
@end

@ask
? Is a variable a box?
It helps at first: one box, one value, and a new value replaces the old. The picture breaks with lists, where two names can lead to the same list. A later lesson on references covers that.
? Why not use let for everything?
It works. With `const` the reader doesn't have to scan the rest of the program to find out whether the value changes, and an accidental reassignment is caught.
? What is the difference between undefined and not defined?
`undefined` is a value: the variable exists and nothing was put in it. "x is not defined" is an error message: there is no variable called `x` at all.
@end

@card What happens, in order, in <code>n = n + 1</code>? :: The right side is worked out using the old value of <code>n</code>, then the result is stored in <code>n</code>.
@card After <code>b = a</code>, you change <code>a</code>. What happens to <code>b</code>? :: Nothing. <code>b</code> received the value <code>a</code> held at that moment.
@card What does <code>const</code> stop? :: Reassigning the name. It doesn't stop the inside of a list or object from changing.
