---
title: Short functions
goal: Write arrow functions, and hand a function to another function so it can call it.
min: 15
v: 2
---
A print shop charges 3 for every photo. You already know how to write that as a function. There's a shorter way to write it, and you'll see it all over other people's code.

@see js The same function, written twice
function longCost(count) {
  return count * 3;
}
const shortCost = (count) => count * 3;

console.log(longCost(4));
console.log(shortCost(4));
== output
12
12
@end

@pic Two ways of writing, one job
<svg viewBox="0 0 460 148">
  <rect class="box" x="10" y="14" width="210" height="46" rx="8"/>
  <text class="code" x="115" y="43">function longCost</text>
  <rect class="main" x="10" y="88" width="210" height="46" rx="8"/>
  <text class="code" x="115" y="117">shortCost = ... =&gt;</text>
  <path class="open" d="M220 37L301 66"/>
  <path class="solid" d="M310 69L298.6 71.3L302.6 60z"/>
  <path class="open" d="M220 111L301 82"/>
  <path class="solid" d="M310 79L302.6 88L298.6 76.7z"/>
  <rect class="mark" x="310" y="50" width="140" height="48" rx="8"/>
  <text x="380" y="72">4 goes in,</text>
  <text x="380" y="90">12 comes out</text>
</svg>
== alt
The long form and the short form both lead to the same result: 4 goes in and 12 comes out.
@end

The second one is called an **arrow function**, because of the `=>` in the middle, an equals sign and a greater than sign.

@quiz What does `shortCost(10)` give back?
+ 30 | Right. `count` is 10, and `count * 3` comes back.
- 10 | That's the value that goes in. It's multiplied by 3 before it comes back.
- Nothing, there's no `return` | A short arrow function hands its value back without the word. The next part shows how.
@end

@word ~arrow function, arrow functions, arrow, arrows :: A short way to write a function, such as `(count) => count * 3`.

## The arrow, piece by piece

An arrow function has no name of its own. You give it one by storing it in a `const`, like any other value.

@anatomy js One arrow function
const printCost = (count) => count * 3;
== part const printCost = :: Name | Stores the function, so you can call it as `printCost(2)`.
== part (count) :: Parameters | The names that receive the arguments. Same as before.
== part => :: Arrow | Separates what goes in from what comes out.
== part count * 3 :: Result | Worked out and handed back. You don't write `return`.
@end

### Reading it out loud

Read `(count) => count * 3` as "take `count`, give back `count * 3`". With two parameters, both go in the brackets, with a comma between them.

@see js Two go in, one comes out
const withFrame = (count, framePrice) => count * 3 + framePrice;
console.log(withFrame(2, 10));
== output
16
@end

@fill js A postcard costs 2. Finish the arrow function
== code
const postcardCost = (count) [[=>]] count [[* 2]];
console.log(postcardCost(5));
== output
10
== why
The arrow goes between the brackets and the result. What's to the right of it is handed back.
@end

## With braces, write return

Sometimes a function needs more than one line. Then you put braces after the arrow, and inside them everything works as it did with `function`. That includes `return`.

@see js A longer arrow function
const orderCost = (count) => {
  const cost = count * 3;
  if (count >= 10) {
    return cost - 5;
  }
  return cost;
};
console.log(orderCost(2));
console.log(orderCost(10));
== output
6
25
@end

@pic Braces change who hands back
<svg viewBox="0 0 460 164">
  <text class="start soft" x="10" y="22">no braces</text>
  <rect class="good" x="10" y="32" width="440" height="40" rx="8"/>
  <text class="code" x="230" y="58">(n) =&gt; n * 3   gives back n * 3</text>
  <text class="start soft" x="10" y="106">braces, no return</text>
  <rect class="bad" x="10" y="116" width="440" height="40" rx="8"/>
  <text class="code" x="230" y="142">(n) =&gt; { n * 3 }   gives undefined</text>
</svg>
== alt
Without braces the arrow gives back the result. With braces and no return it gives undefined.
@end

@predict js Look closely at the braces
const single = (n) => n * 2;
const braces = (n) => {
  n * 2;
};
console.log(single(4));
console.log(braces(4));
== options
8\n8
8\nundefined
undefined\n8
== output
8
undefined
== why
`braces` works out 8 and throws it away, because no line says `return`. This is a very common slip with arrows.
@end

## A function is a value

You can store a number in a second name. You can do the same with a function, because a function is a value too.

@see js One function, two names
const sayThanks = () => {
  console.log("Thank you");
};
const goodbye = sayThanks;
goodbye();
== output
Thank you
== note
`()` before the arrow means the function takes nothing.
@end

### With brackets and without

The name on its own, `sayThanks`, means the function itself. With brackets, `sayThanks()`, means "run it now".

@pic Two names, one function
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="130" height="40" rx="8"/>
  <text class="code" x="75" y="46">sayThanks</text>
  <rect class="box" x="10" y="90" width="130" height="40" rx="8"/>
  <text class="code" x="75" y="116">goodbye</text>
  <rect class="main" x="240" y="35" width="210" height="80" rx="10"/>
  <text x="345" y="66">the function that</text>
  <text x="345" y="92">shows Thank you</text>
  <path class="open" d="M140 40L232 62"/>
  <path class="solid" d="M240 64l-13 3 3-12z"/>
  <path class="open" d="M140 110L232 88"/>
  <path class="solid" d="M240 86l-10 9-3-12z"/>
</svg>
== alt
The names sayThanks and goodbye both point to the same function.
@end

@quiz What does the line `const later = sayThanks;` show on the screen?
+ Nothing | Right. There are no brackets after `sayThanks`, so nothing is run. The function is only stored.
- Thank you | It would need `sayThanks()`. Without brackets the function isn't run.
- An error | It's allowed. A function can be stored like a number or a string.
@end

## Hand a function to a function

If a function is a value, you can hand it over as an argument. The function that receives it decides when to run it.

@walk js Print the receipt twice
== code
function twice(job) {
  job();
  job();
}
const receipt = () => {
  console.log("Paid: 12");
};
twice(receipt);
== step 8
| job = receipt
`receipt` is handed over without brackets, so `job` now holds that function.
== step 2
| out: Paid: 12
`job()` runs it.
== step 3
| ask: How many lines will the screen have at the end? :: 2 | 1 | 3
| out: Paid: 12
It runs again. One function was written, and `twice` chose how often to run it.
@end

A function that you hand over like this is called a **callback**: the other function calls it back.

@word callback, callbacks :: A function handed to another function, which runs it, such as `receipt` in `twice(receipt)`.

### The brackets that shouldn't be there

@spot js The screen should show "Paid: 12" twice. It shows it once, then an error. Which line is wrong?
== code
function twice(job) {
  job();  ~~ runs whatever was handed over
  job();  ~~ the second run, as planned
}
const receipt = () => console.log("Paid: 12");  ~~ a fine arrow function
twice(receipt());  //!!
== why
`receipt()` runs at once, and what goes into `twice` is what it gave back, which is `undefined`. Then `job()` fails, because `undefined` can't be run. Write `twice(receipt)`.
@end

@pic Pass it, or run it
<svg viewBox="0 0 460 156">
  <rect class="box" x="10" y="14" width="190" height="42" rx="8"/>
  <text class="code" x="105" y="41">twice(receipt)</text>
  <path class="open" d="M200 35H252"/>
  <path class="solid" d="M262 35l-10-6v12z"/>
  <rect class="good" x="270" y="14" width="180" height="42" rx="8"/>
  <text x="360" y="41">the function</text>
  <rect class="box" x="10" y="96" width="190" height="42" rx="8"/>
  <text class="code" x="105" y="123">twice(receipt())</text>
  <path class="open" d="M200 117H252"/>
  <path class="solid" d="M262 117l-10-6v12z"/>
  <rect class="bad" x="270" y="96" width="180" height="42" rx="8"/>
  <text x="360" y="123">undefined</text>
</svg>
== alt
twice(receipt) hands over the function. twice(receipt()) hands over undefined.
@end

## A callback for every item

Arrays have a method that takes a callback. `forEach` runs your function once for each value in the list, and hands that value to it.

@see js One line per photo size
const sizes = ["small", "medium", "large"];
sizes.forEach((size) => console.log(`Size: ${size}`));
== output
Size: small
Size: medium
Size: large
@end

@flow Who calls whom
== between forEach | your callback
== steps
1 > 2 here is `"small"`
1 > 2 here is `"medium"`
1 > 2 here is `"large"`
@end

It does the job of a `for...of` loop. You'll meet more methods that take a callback, and they work the same way.

### Your turn

@code js Price the orders
Write an arrow function `priceOf` that takes a number of photos and gives back the price, 3 each.

Then write a function `showPrices(orders, price)`. For every number in `orders` it shows a line such as `4 photos: 12`, using `price` to work out the amount. Call it with `orders` and `priceOf`.
== starter
const orders = [4, 10];

== solution
const orders = [4, 10];
const priceOf = (count) => count * 3;
function showPrices(list, price) {
  list.forEach((count) => console.log(`${count} photos: ${price(count)}`));
}
showPrices(orders, priceOf);
== tests
check("one line for each order", out(), "4 photos: 12\n10 photos: 30");
check("priceOf gives the price back", priceOf(7), 21);
let before = out().length;
showPrices([2], (count) => count * 100);
check("showPrices uses the function it was given", out().slice(before).trim(), "2 photos: 200");
== wrong
const orders = [4, 10];
const priceOf = (count) => { count * 3; };
function showPrices(list, price) {
  list.forEach((count) => console.log(`${count} photos: ${price(count)}`));
}
showPrices(orders, priceOf);
== wrong
const orders = [4, 10];
const priceOf = (count) => count * 3;
function showPrices(list, price) {
  list.forEach((count) => console.log(`${count} photos: ${priceOf(count)}`));
}
showPrices(orders, priceOf);
== hint
`const priceOf = (count) => count * 3;` is the first part. Inside `showPrices`, go through the list with `forEach` or `for...of`.
== hint
The second parameter holds a function, so call it with brackets: `price(count)`. The call to make at the end is `showPrices(orders, priceOf);`, with no brackets after `priceOf`.
== why
`showPrices` only knows how to show lines. The pricing rule arrives from outside, so a sale price is a different function handed to the same `showPrices`.
@end

@deep Other shapes you'll read
With exactly one parameter, the round brackets can be left out: `count => count * 3`. It means the same. Many teams keep the brackets so that every arrow looks alike.

Arrows also differ from `function` in how they treat a word called `this`. The lesson on `this` covers it.
@end

@ask
? Which should I write, function or an arrow?
Both are fine. A common habit is `function` for the named jobs of a program, and arrows for short callbacks. Follow what the code around you does.
? Who gives the callback its argument?
The function that runs it. `forEach` picks each value from the list and hands it over. You only write what to do with it.
@end

@card What does <code>(n) =&gt; n * 2</code> give back? :: <code>n * 2</code>. Without braces the result is returned for you.
@card What does an arrow function with braces give back if it has no <code>return</code>? :: <code>undefined</code>.
@card Why <code>twice(receipt)</code> and not <code>twice(receipt())</code>? :: The first hands over the function. The second runs it at once and hands over what it gave back.
