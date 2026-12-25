---
title: Array methods
goal: Transform, search, total and sort lists with map, filter, find, reduce and toSorted.
min: 28
---
@predict js All three strings are whole numbers. What comes out?
const texts = ["1", "2", "3"];
console.log(texts.map(parseInt));
== options
[ 1, 2, 3 ]
[ 1, NaN, NaN ]
[ "1", "2", "3" ]
== output
[ 1, NaN, NaN ]
== why
`map` calls your function once per item, and it hands over **three** arguments, not one. `parseInt` reads a second argument as the number base, so it was given the positions 0, 1 and 2 as bases. The rest of this lesson starts from exactly what gets passed.
@end

You've written loops that walk an array and build something: a new list, a total, the first match. Arrays come with methods for those jobs. You give the method a function, a **callback**, and the method runs the loop and calls your function for you.

@rule What the callback receives
`map`, `filter`, `find`, `findIndex`, `findLast`, `some`, `every`, `forEach` and `flatMap` all call your function like this:

```js
callback(item, index, array)
```

1. `item` is the current value.
2. `index` is its position, from 0.
3. `array` is the whole array the method was called on.

A function ignores arguments it has no parameter for. That's why `(price) => price * 2` works although three values arrive.
@end

In the opening program the calls were `parseInt("1", 0, texts)`, `parseInt("2", 1, texts)` and `parseInt("3", 2, texts)`. The second parameter of `parseInt` is the base to read in. Base 0 means "use the usual rules", so the first gives 1. There is no base 1, and `"3"` isn't a digit in base 2, so the other two give `NaN`. `texts.map(Number)` works, because `Number` only looks at its first argument.

## Each method answers one question

| You want | Method | It gives back |
|---|---|---|
| every item, changed | `map` | a new array of the same length |
| only some items | `filter` | a new array of the items where the callback gave a truthy value |
| the first match | `find` | the item, or `undefined` |
| where the first match is | `findIndex` | its index, or `-1` |
| the last match | `findLast` | the item, or `undefined` |
| does any item pass | `some` | `true` or `false`, stops at the first pass |
| do all items pass | `every` | `true` or `false`, stops at the first failure |
| do something with each | `forEach` | `undefined` |

`forEach` can't be stopped early: `break` is a syntax error inside its callback, and `return` only ends the current call. When you need to leave a loop, write `for...of`.

@spot js This should print the names in capitals but prints [ undefined, undefined ]. Which line is wrong?
== code
const names = ["ines", "kofi"];  ~~ an ordinary array of two strings
const loud = names.map((name) => {
  name.toUpperCase();  //!!
});  ~~ this closes the callback and the call correctly
console.log(loud);  ~~ it prints what map returned
== why
An arrow function with braces returns nothing unless you write `return`. The line works out `"INES"` and throws it away, so `map` collects `undefined` twice. Write `return name.toUpperCase();`, or drop the braces: `(name) => name.toUpperCase()`.
@end

@predict js Watch the empty array
const ages = [34, 16, 52];
console.log(ages.find((a) => a > 30));
console.log(ages.findIndex((a) => a > 60));
console.log(ages.some((a) => a < 18), [].some((a) => a < 18));
console.log(ages.every((a) => a >= 18), [].every((a) => a >= 18));
== options
34\n-1\ntrue false\nfalse true
34\n-1\ntrue false\nfalse false
[ 34, 52 ]\n-1\ntrue false\nfalse true
34\nundefined\ntrue false\nfalse true
== output
34
-1
true false
false true
== why
`find` stops at the first match, so you get 34 and never see 52. `every` asks "is there an item that fails?". An empty array has none, so the answer is `true`, while `some` finds no item that passes and says `false`. If "all the files passed" shouldn't be true for zero files, check `length` as well.
@end

## Chaining

`map` and `filter` give back arrays, so you can call the next method on the result. Read a chain from top to bottom: each step takes the array from the step above.

## reduce: many values into one

`reduce` carries a value, usually called the **accumulator**, from one item to the next. Its callback has the accumulator in front: `(acc, item, index, array)`. Whatever the callback returns is the accumulator for the next item.

@rule reduce(callback, start)
1. With a `start` value: the accumulator begins as `start`, and the first call gets item 0.
2. Without one: the accumulator begins as item 0, and the first call gets item 1.
3. After the last item, the accumulator is the result.
4. Empty array with a `start`: the result is `start`, and the callback never runs.
5. Empty array without one: `TypeError`.
@end

@walk js Filter, then map, then reduce
The total price, in cents, of the items in stock.
== code
const items = [
  { name: "pen", cents: 150, stock: 4 },
  { name: "ink", cents: 900, stock: 0 },
  { name: "pad", cents: 325, stock: 2 },
];
const inStock = items.filter((item) => item.stock > 0);
const prices = inStock.map((item) => item.cents);
const total = prices.reduce((acc, cents) => acc + cents, 0);
console.log(total);
== step 6
| items = [pen, ink, pad]
| inStock = [pen, pad]
`filter` asks `stock > 0` three times: true, false, true. The two objects that passed go into a new array. They're the same objects, not copies.
== step 7
| prices = [150, 325]
`map` puts what the callback returns at the same position, so two items in give two numbers out.
== step 8
| acc = 0
The start value is 0. No item has been looked at yet.
== step 8
| acc = 150
First call: `acc` is 0 and `cents` is 150. The callback returns 150, which becomes the new `acc`.
== step 8
| ask: What does the second call return? :: 475 | 325 | 150325
| acc = 475
| total = 475
Second call: 150 + 325. There are no more items, so `reduce` returns the accumulator.
== step 9
| out: 475
The three steps each did one job, and each has a name you can check on its own.
@end

@predict js Now without a start value
const scores = [{ points: 4 }, { points: 6 }];
console.log(scores.reduce((sum, s) => sum + s.points));
console.log(scores.reduce((sum, s) => sum + s.points, 0));
== options
10\n10
[object Object]6\n10
NaN\n10
== output
[object Object]6
10
== why
Without a start value the first accumulator is item 0, the object `{ points: 4 }`. The one call adds the number 6 to it, and `+` turns the object into the text `"[object Object]"` and joins. With `0` as the start, the accumulator is a number from the beginning. **Give `reduce` a start value every time**: it fixes this and the crash on an empty array.
@end

The accumulator can be an object. To total amounts per category, start with `{}` and add to one property per item.

@code js Total by category
Given `[{ category, amount }]`, return an object with the total for each category.
== starter
function totals(items) {
  return items.reduce((acc, item) => {
    return acc;
  }, {});
}
== solution
function totals(items) {
  return items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + item.amount;
    return acc;
  }, {});
}
== tests
check("groups", totals([{ category: "food", amount: 5 }, { category: "rent", amount: 9 }, { category: "food", amount: 2 }]), { food: 7, rent: 9 });
check("one item", totals([{ category: "bus", amount: 3 }]), { bus: 3 });
check("empty", totals([]), {});
== wrong
function totals(items) {
  return items.reduce((acc, item) => ({ ...acc, [item.category]: item.amount }), {});
}
== wrong
function totals(items) {
  return items.reduce((acc, item) => {
    acc[item.category] += item.amount;
    return acc;
  }, {});
}
== hint
The key is in a variable, so read and write it with brackets: `acc[item.category]`.
== hint
The first time you see a category there's no total yet, and `undefined + 5` is `NaN`. Fall back to 0 with `??`.
== why
Changing `acc` is fine here, because `reduce` started with a `{}` that nobody else holds. Returning `{ ...acc, ... }` each round also gives the right answer if you add the old total, but it copies the whole object once per item.
@end

When you want the items themselves in each pile and not a total, `Object.groupBy(items, (item) => item.category)` does that. You get an object with one array per category. It reached all major browsers in 2024, so very old ones don't have it.

## Which methods change the array

This matters because of references: whoever else holds the array sees the change.

| Changes the array | Gives a new array instead |
|---|---|
| `sort` | `toSorted` |
| `reverse` | `toReversed` |
| `splice` | `toSpliced` |
| `a[i] = x` | `with(i, x)` |
| `push`, `pop`, `shift`, `unshift`, `fill` | `[...a, x]`, `slice`, `concat` |

`map`, `filter` and `slice` never change the original. The `to...` methods and `with` are newer (all major browsers since 2023). "New array" means a shallow copy: the objects inside are still shared.

@predict js The default sort
const laps = [10, 9, 1];
const sorted = laps.sort();
console.log(sorted);
console.log(laps === sorted);
== options
[ 1, 9, 10 ]\ntrue
[ 1, 10, 9 ]\ntrue
[ 1, 10, 9 ]\nfalse
== output
[ 1, 10, 9 ]
true
== why
Without a function of your own, `sort` turns items into strings and compares those, and `"10"` comes before `"9"` because `"1"` comes before `"9"`. It also rearranged `laps` itself and returned that same array, so the two names compare as identical.
@end

@rule How sort and toSorted order items
You pass a **comparator**, a function of two items `(a, b)`:

| It returns | Meaning |
|---|---|
| a negative number | `a` goes first |
| a positive number | `b` goes first |
| `0` | tie: they keep the order they had |

Without a comparator, items are compared as strings, code unit by code unit. `undefined` items always go to the end. Since the 2019 version of the standard, the sort is **stable**: tied items stay in their original order.
@end

For numbers, `(a, b) => a - b` sorts smallest first, because the result is negative exactly when `a` is smaller. `b - a` turns it around. For text written by people, use `a.localeCompare(b)`, which returns a negative, zero or positive number following language rules.

@why Why does sort compare text by default?
An array can hold any mix of values: numbers, strings, `true`, objects. A method that knows nothing about your data needs one comparison that works for all of them, and almost every value can be turned into a string. That buys a default that runs on anything. The cost is that numbers come out in a surprising order. I haven't found a statement from the designers that gives their reason, so take this as what the rule does for you.

The comparator is how you say what your items mean. Only you know whether a list of objects should go by price, by name or by date.
@end

@fill js Sort by stock, most first. Equal stock goes by name, A to Z.
== code
const parts = [
  { name: "nut", stock: 40 },
  { name: "bolt", stock: 40 },
  { name: "gear", stock: 75 },
];
const list = parts.[[toSorted]]((a, b) => [[b.stock - a.stock]] || a.name.[[localeCompare]](b.name));
console.log(list.map((p) => p.name));
console.log(parts[0].name);
== output
[ "gear", "bolt", "nut" ]
nut
== why
`b.stock - a.stock` puts the larger stock first. When the two are equal it gives 0, which is falsy, so `||` moves on and returns the result of the name comparison. `toSorted` left `parts` as it was.
@end

@code js Update a cart without changing it
Return a new cart in which the item with the given `id` has its new `qty`. The old cart, and every object inside it, must stay as it was.
== starter
function setQty(cart, id, qty) {
  const item = cart.find((i) => i.id === id);
  item.qty = qty;
  return cart;
}
== solution
function setQty(cart, id, qty) {
  return cart.map((i) => (i.id === id ? { ...i, qty } : i));
}
== tests
const cart = [{ id: 1, qty: 1 }, { id: 2, qty: 1 }];
const next = setQty(cart, 2, 5);
check("updated", next[1].qty, 5);
check("the old cart is untouched", cart[1].qty, 1);
check("a new array", next === cart, false);
check("unchanged items are reused", next[0] === cart[0], true);
check("unknown id changes nothing", setQty(cart, 9, 5), cart);
== wrong
function setQty(cart, id, qty) {
  const copy = [...cart];
  const item = copy.find((i) => i.id === id);
  if (item) item.qty = qty;
  return copy;
}
== hint
Copying the array isn't enough, because the copy holds the same item objects.
== hint
Use `map`: return a new object for the matching item, and the same object for the rest.
== why
Code that draws a screen often decides what to redraw by checking `old === new`. A new array with a new object only where something changed tells it exactly what happened.
@end

@code js Write map and filter yourself
Write `myMap(list, fn)` and `myFilter(list, fn)` with a loop of your own, without calling `map` or `filter`. Pass the callback the same three arguments the real methods pass.
== starter
function myMap(list, fn) {
  const result = [];
  return result;
}

function myFilter(list, fn) {
  const result = [];
  return result;
}
== solution
function myMap(list, fn) {
  const result = [];
  for (let i = 0; i < list.length; i++) {
    result.push(fn(list[i], i, list));
  }
  return result;
}

function myFilter(list, fn) {
  const result = [];
  for (let i = 0; i < list.length; i++) {
    if (fn(list[i], i, list)) result.push(list[i]);
  }
  return result;
}
== tests
const realMap = Array.prototype.map, realFilter = Array.prototype.filter;
const banned = () => { throw new Error("write your own loop instead of map or filter"); };
const input = [3, 8, 5];
let doubled, big, positions, wholes, truthy;
Array.prototype.map = banned;
Array.prototype.filter = banned;
try {
  doubled = myMap(input, (n) => n * 2);
  big = myFilter(input, (n) => n > 4);
  positions = myMap(["a", "b"], (item, i) => item + i);
  wholes = myFilter([7, 7], (item, i, all) => all.indexOf(item) === i);
  truthy = myFilter(["x", "", "y"], (s) => s);
} finally {
  Array.prototype.map = realMap;
  Array.prototype.filter = realFilter;
}
check("myMap changes every item", doubled, [6, 16, 10]);
check("myFilter keeps the passing items", big, [8, 5]);
check("the index is passed", positions, ["a0", "b1"]);
check("the array is passed", wholes, [7]);
check("any truthy result keeps the item", truthy, ["x", "y"]);
check("the input is unchanged", input, [3, 8, 5]);
== wrong
function myMap(list, fn) {
  const result = [];
  for (const item of list) result.push(fn(item));
  return result;
}
function myFilter(list, fn) {
  const result = [];
  for (const item of list) if (fn(item)) result.push(item);
  return result;
}
== wrong
function myMap(list, fn) {
  for (let i = 0; i < list.length; i++) list[i] = fn(list[i], i, list);
  return list;
}
function myFilter(list, fn) {
  const result = [];
  for (let i = 0; i < list.length; i++) if (fn(list[i], i, list)) result.push(list[i]);
  return result;
}
== hint
Both start with an empty array, loop over the positions and push something. What differs is what gets pushed, and when.
== hint
`myMap` pushes what `fn(list[i], i, list)` returns. `myFilter` calls the same thing but pushes `list[i]`, and only if the result is truthy.
== why
There's nothing more inside these methods than the loop you wrote. A method that takes a function is called a **higher-order function**, and you can write your own for any loop you find yourself repeating.
@end

@code js Top three customers
`orders` is a list of `{ customer, amount }`. Return the three customers who spent the most in total, as `[{ name, spent }]`, biggest first. Customers with equal totals go in alphabetical order. With fewer than three customers, return them all. Don't change `orders`.
== starter
function topCustomers(orders) {
  return [];
}
== solution
function topCustomers(orders) {
  const totals = orders.reduce((acc, order) => {
    acc[order.customer] = (acc[order.customer] ?? 0) + order.amount;
    return acc;
  }, {});
  return Object.entries(totals)
    .map((entry) => ({ name: entry[0], spent: entry[1] }))
    .toSorted((a, b) => b.spent - a.spent || a.name.localeCompare(b.name))
    .slice(0, 3);
}
== tests
const orders = [
  { customer: "Noor", amount: 20 },
  { customer: "Tariq", amount: 50 },
  { customer: "Bea", amount: 35 },
  { customer: "Noor", amount: 40 },
  { customer: "Ash", amount: 35 },
];
check("adds up repeat customers and takes three", topCustomers(orders), [{ name: "Noor", spent: 60 }, { name: "Tariq", spent: 50 }, { name: "Ash", spent: 35 }]);
check("fewer than three", topCustomers([{ customer: "Li", amount: 5 }]), [{ name: "Li", spent: 5 }]);
check("totals over 99 sort as numbers", topCustomers([{ customer: "A", amount: 9 }, { customer: "B", amount: 100 }])[0].name, "B");
check("no orders", topCustomers([]), []);
check("orders are unchanged", orders.length === 5 && orders[0].amount === 20, true);
== wrong
function topCustomers(orders) {
  return orders
    .toSorted((a, b) => b.amount - a.amount)
    .slice(0, 3)
    .map((o) => ({ name: o.customer, spent: o.amount }));
}
== wrong
function topCustomers(orders) {
  const totals = {};
  for (const o of orders) totals[o.customer] = (totals[o.customer] ?? 0) + o.amount;
  return Object.entries(totals)
    .map((e) => ({ name: e[0], spent: e[1] }))
    .toSorted((a, b) => b.spent - a.spent)
    .slice(0, 3);
}
== hint
Do it in steps: total per customer, turn that into a list, sort the list, cut it to three.
== hint
`Object.entries(totals)` gives pairs like `["Noor", 60]`. `map` can turn each pair into `{ name, spent }`.
== hint
The comparator is `b.spent - a.spent || a.name.localeCompare(b.name)`, and `slice(0, 3)` takes up to three.
== why
Four small steps, and you can check each one by printing its result. The tie rule matters: without it, equal totals come out in the order the customers first appeared, so the same data in another order would give another winner.
@end

`flat()` removes one level of nesting, so `[[1, 2], [3]]` becomes `[1, 2, 3]`. `flatMap(fn)` is `map` followed by `flat()`: use it when each item turns into zero, one or several results.

@ask
? Should every loop become one of these methods?
No. Use `map`, `filter` or `find` when the loop does that one job, because the name tells the reader what comes out. Use `for...of` when you need `break`, `return` or `await`, or when the body does several things.
? Isn't a chain slow, since each step makes a new array?
It walks the data once per step and builds the arrays in between. For a few thousand items you won't notice. Measure before you merge steps, because one large `reduce` is much harder to read.
? When is `sort` (the changing one) fine?
When you made the array yourself a line earlier and nobody else holds it. If it came in as a parameter, use `toSorted`.
@end

@card What three arguments does <code>map</code> pass its callback? :: The item, its index and the whole array. That's why <code>map(parseInt)</code> goes wrong.
@card Why give <code>reduce</code> a start value? :: Without one the first item becomes the accumulator, and an empty array throws a TypeError.
@card Why does <code>[10, 9, 1].sort()</code> give 1, 10, 9? :: It compares as text by default. Pass <code>(a, b) =&gt; a - b</code> for numbers.
