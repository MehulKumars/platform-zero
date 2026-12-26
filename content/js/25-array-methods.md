---
title: Sort, add up, ask
goal: Sort a list, boil it down to one value and ask yes-or-no questions about it.
min: 20
v: 2
---
A running club posts Sunday's times, in minutes, fastest first. Arrays have a method called `sort`, so the organiser calls it and publishes what comes out.

@see js The fastest runner is in the middle
const times = [31, 100, 4, 25];
console.log(times.sort());
== output
[ 100, 25, 31, 4 ]
@end

@pic sort compared them as text
<svg viewBox="0 0 460 150">
  <text class="soft" x="230" y="20">compared by first character</text>
  <rect class="main" x="20" y="36" width="95" height="56" rx="8"/>
  <text class="big" x="67" y="70">100</text>
  <rect class="box" x="128" y="36" width="95" height="56" rx="8"/>
  <text class="big" x="175" y="70">25</text>
  <rect class="box" x="236" y="36" width="95" height="56" rx="8"/>
  <text class="big" x="283" y="70">31</text>
  <rect class="box" x="344" y="36" width="95" height="56" rx="8"/>
  <text class="big" x="391" y="70">4</text>
  <text class="code" x="67" y="118">"1"</text>
  <text class="code" x="175" y="118">"2"</text>
  <text class="code" x="283" y="118">"3"</text>
  <text class="code" x="391" y="118">"4"</text>
</svg>
== alt
The order is 100, 25, 31, 4, because their first characters are 1, 2, 3 and 4.
@end

Unless you say otherwise, `sort` turns the items into strings and compares those. It also rearranges the list you call it on.

@predict js Three more numbers
const laps = [10, 9, 1];
const sorted = laps.sort();
console.log(sorted);
console.log(laps === sorted);
== options
[ 1, 10, 9 ]\ntrue
[ 1, 9, 10 ]\ntrue
[ 1, 10, 9 ]\nfalse
== output
[ 1, 10, 9 ]
true
== why
`"10"` comes before `"9"` because `"1"` comes before `"9"`. And `sort` moved the items inside `laps` and handed back that same array, so both names lead to one list.
@end

## Sorting with your own rule

You give `sort` a function of two items, `a` and `b`. It's called a **compare function**, and the number it returns says which one goes first.

@pic What the returned number means
<svg viewBox="0 0 460 170">
  <text class="code" x="230" y="22">(a, b) =&gt; a - b</text>
  <rect class="box" x="10" y="38" width="130" height="90" rx="10"/>
  <text x="75" y="66">below 0</text>
  <text class="big" x="75" y="104">a, b</text>
  <rect class="box" x="165" y="38" width="130" height="90" rx="10"/>
  <text x="230" y="66">exactly 0</text>
  <text class="big" x="230" y="104">tie</text>
  <rect class="box" x="320" y="38" width="130" height="90" rx="10"/>
  <text x="385" y="66">above 0</text>
  <text class="big" x="385" y="104">b, a</text>
  <text class="soft" x="230" y="156">tied items keep the order they had</text>
</svg>
== alt
A negative result puts a first, a positive result puts b first, and zero is a tie that keeps the old order.
@end

For numbers, `a - b` is negative exactly when `a` is smaller, so it gives smallest first. `b - a` turns the list round.

@see js Numbers, both ways
const times = [31, 100, 4, 25];
console.log(times.toSorted((a, b) => a - b));
console.log(times.toSorted((a, b) => b - a));
== output
[ 4, 25, 31, 100 ]
[ 100, 31, 25, 4 ]
== note
`toSorted` sorts a copy. More on that below.
@end

### Words, and a second rule

For words that people read, use `a.localeCompare(b)`. It returns a negative, zero or positive number, following the rules of a language.

To break ties, chain a second rule with `||`. When the first rule gives 0, which is falsy, the second one decides.

@fill js Most stock first. Equal stock goes by name, A to Z
== code
const parts = [
  { name: "nut", stock: 40 },
  { name: "bolt", stock: 40 },
  { name: "gear", stock: 75 },
];
const list = parts.toSorted((a, b) => [[b.stock - a.stock]] || a.name.[[localeCompare]](b.name));
console.log(list.map((p) => p.name));
== output
[ "gear", "bolt", "nut" ]
== why
`b.stock - a.stock` puts the larger stock first. For the two with 40 it gives 0, so the names are compared.
@end

@word compare function, compare functions :: A function of two items that returns a number saying which goes first, such as `(a, b) => a - b`.

## A copy, or the list itself

Everyone who holds an array sees it change. So it matters which methods change the array and which hand you a new one.

| Changes the array | Gives a new array |
|---|---|
| `sort` | `toSorted` |
| `reverse` | `toReversed` |
| `splice` | `toSpliced` |
| `list[i] = x` | `with(i, x)` |
| `push`, `pop` | `[...list, x]`, `slice` |

`map` and `filter` never change the original. A new array from any of these holds the same objects, not copies of them.

@pic One list, two holders
<svg viewBox="0 0 460 184">
  <text class="soft" x="115" y="20">toSorted</text>
  <text class="soft" x="345" y="20">sort</text>
  <rect class="box" x="30" y="32" width="170" height="44" rx="8"/>
  <text class="code" x="115" y="59">10, 9, 1</text>
  <rect class="good" x="30" y="120" width="170" height="44" rx="8"/>
  <text class="code" x="115" y="147">1, 9, 10</text>
  <path class="open" d="M115 76V112"/>
  <path class="solid" d="M115 120l-6-10h12z"/>
  <text class="start soft" x="126" y="103">new</text>
  <rect class="bad" x="260" y="32" width="170" height="44" rx="8"/>
  <text class="code" x="345" y="59">1, 9, 10</text>
  <text x="345" y="108">the old order</text>
  <text x="345" y="132">is gone</text>
</svg>
== alt
toSorted leaves the first list and makes a new sorted one. sort rearranges the only list there is.
@end

@spot js The board shows the winner, then the runners in sign-up order. The order is wrong. Which line did it?
== code
const signUps = [{ name: "Ade", time: 31 }, { name: "Bo", time: 25 }];  ~~ the list as people signed up
function fastest(runners) {
  return runners.sort((a, b) => a.time - b.time)[0];  //!!
}
console.log(fastest(signUps).name);  ~~ shows the right winner
console.log(signUps[0].name);  ~~ only reads the list
== why
`runners` is the same array as `signUps`, and `sort` rearranges it. A function that was asked a question shouldn't change what it was given. Use `toSorted`.
@end

## Many values into one

A total, the highest score, a count per town: each takes a whole list and gives one result. `reduce` does that. It carries a value from item to item, usually called the **accumulator**.

@anatomy js The two things reduce needs
prices.reduce((sum, price) => sum + price, 0);
== part sum :: Accumulator | What has been built so far.
== part price :: Item | The one being looked at now.
== part sum + price :: Result | Becomes `sum` for the next item.
== part 0 :: Start value | What `sum` is before the first item.
@end

@walk js Adding up a basket, in cents
== code
const prices = [150, 900, 325];
const total = prices.reduce((sum, price) => sum + price, 0);
console.log(total);
== step 2
| sum = 0
The start value. No item has been looked at.
== step 2
| price = 150
| sum = 150
0 + 150 is returned, and becomes `sum`.
== step 2
| price = 900
| sum = 1050
150 + 900. The same function runs again with the new `sum`.
== step 2
| ask: What is sum after the last item? :: 1375 | 325 | 1225
| price = 325
| sum = 1375
| total = 1375
There are no more items, so `reduce` hands back the accumulator.
== step 3
| out: 1375
Three prices went in and one number came out.
@end

@predict js Now leave out the start value
const scores = [{ points: 4 }, { points: 6 }];
console.log(scores.reduce((sum, s) => sum + s.points));
console.log(scores.reduce((sum, s) => sum + s.points, 0));
== options
[object Object]6\n10
10\n10
NaN\n10
== output
[object Object]6
10
== why
With no start value, the first item itself becomes the accumulator. So `+` got an object and 6, and joined them as text. Give `reduce` a start value every time. Without one, an empty list is also a `TypeError`.
@end

@word accumulator :: The value `reduce` carries from one item to the next, such as a running total.

## Yes or no about a list

`some` asks whether **at least one** item passes a test. `every` asks whether **all** of them do. Both answer `true` or `false`.

@see js A group at the climbing wall
const ages = [34, 16, 52];
console.log(ages.some((age) => age < 18));
console.log(ages.every((age) => age >= 18));
== output
true
false
== note
`some` stops at the first item that passes, `every` at the first that fails.
@end

@pic One pass is enough, one fail is enough
<svg viewBox="0 0 460 140">
  <text class="start code" x="10" y="38">some</text>
  <rect class="box" x="90" y="14" width="80" height="40" rx="6"/>
  <text x="130" y="40">no</text>
  <rect class="good" x="180" y="14" width="80" height="40" rx="6"/>
  <text x="220" y="40">yes</text>
  <rect class="dash" x="270" y="14" width="80" height="40" rx="6"/>
  <text class="soft" x="310" y="40">skip</text>
  <text class="start code" x="376" y="40">true</text>
  <text class="start code" x="10" y="108">every</text>
  <rect class="box" x="90" y="84" width="80" height="40" rx="6"/>
  <text x="130" y="110">yes</text>
  <rect class="bad" x="180" y="84" width="80" height="40" rx="6"/>
  <text x="220" y="110">no</text>
  <rect class="dash" x="270" y="84" width="80" height="40" rx="6"/>
  <text class="soft" x="310" y="110">skip</text>
  <text class="start code" x="376" y="110">false</text>
</svg>
== alt
some answers true at the first yes and skips the rest. every answers false at the first no and skips the rest.
@end

@predict js Nobody signed up
const ages = [];
console.log(ages.some((age) => age < 18));
console.log(ages.every((age) => age >= 18));
== options
false\ntrue
false\nfalse
true\ntrue
== output
false
true
== why
There's no item that passes, so `some` says `false`. There's also no item that fails, so `every` says `true`. If "everyone is an adult" shouldn't be true for nobody, check `length` too.
@end

## Groups and lists in lists

`flat()` takes lists inside a list and lays their items out in one. `flatMap(fn)` is `map` followed by `flat()`: use it when each item turns into none, one or several results.

@see js Toppings from every order
const orders = [["olive", "basil"], [], ["ham"]];
console.log(orders.flat());
const words = ["ice cream", "tea"];
console.log(words.flatMap((w) => w.split(" ")));
== output
[ "olive", "basil", "ham" ]
[ "ice", "cream", "tea" ]
@end

`Object.groupBy(list, fn)` sorts items into piles. `fn` names the pile for each item, and you get an object with one array under each name. `Object.keys(object)` lists those names. Browsers from before 2024 may not have it.

@see js Parcels by town
const parcels = [{ id: 1, town: "Ayr" }, { id: 2, town: "Oban" }, { id: 3, town: "Ayr" }];
const piles = Object.groupBy(parcels, (p) => p.town);
console.log(piles.Ayr.length);
console.log(Object.keys(piles));
== output
2
[ "Ayr", "Oban" ]
@end

### On your own

A shop wants its three best customers. One new method helps: `Object.entries(object)` turns an object into a list of pairs, so `{ Noor: 60 }` becomes `[["Noor", 60]]`. `slice(0, 3)` takes up to three items from the front.

@code js Top three customers
`orders` is a list of `{ customer, amount }`. Return the three who spent the most in total, as `[{ name, spent }]`, biggest first. Equal totals go by name, A to Z. Don't change `orders`.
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
    .map(([name, spent]) => ({ name, spent }))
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
    .map(([name, spent]) => ({ name, spent }))
    .toSorted((a, b) => b.spent - a.spent)
    .slice(0, 3);
}
== hint
Four steps: a total per customer, then a list from it, then sort, then cut.
== hint
For the totals, start `reduce` with `{}` and add to `acc[order.customer] ?? 0`. Then `Object.entries(totals)` and `map` each pair to `{ name, spent }`.
== hint
The compare function is `b.spent - a.spent || a.name.localeCompare(b.name)`, followed by `.slice(0, 3)`.
== why
Each step does one job that you can check by printing it. The tie rule matters: without it, equal totals come out in the order the customers happened to appear.
@end

@deep What the callbacks receive, and a famous trap
`map`, `filter`, `find`, `some`, `every`, `flatMap` and `forEach` call your function with three arguments: the item, its index and the whole array. `reduce` puts the accumulator in front of those three.

So `["1", "2", "3"].map(parseInt)` gives `[1, NaN, NaN]`. `parseInt` reads its second argument as the number base, and gets the indexes 0, 1 and 2. `map(Number)` is fine.

Since 2019 the standard requires that `sort` keeps tied items in their old order. `undefined` items always go to the end, whatever your compare function says. `toSorted`, `toReversed`, `toSpliced` and `with` reached all major browsers in 2023.
@end

@ask
? Why does `[10, 9, 1].sort()` give `[1, 10, 9]`?
By default it compares the items as strings. Say that, then show the fix, `(a, b) => a - b`, and mention that `sort` changes the array and `toSorted` doesn't.
? Should every loop become one of these?
No. Use them when the loop does one of these jobs, because the name tells the reader what comes out. Use `for...of` when you need to stop early for another reason or do several things per item.
? Isn't a chain slow, since each step makes a new array?
For a few thousand items you won't notice. Measure before you squeeze steps into one `reduce`, which is much harder to read.
@end

@card Why does <code>[10, 9, 1].sort()</code> give 1, 10, 9? :: It compares as text by default. Pass <code>(a, b) =&gt; a - b</code> for numbers.
@card Which changes the array, <code>sort</code> or <code>toSorted</code>? :: <code>sort</code>. <code>toSorted</code> gives a new array.
@card Why give <code>reduce</code> a start value? :: Without one the first item becomes the accumulator, and an empty array throws a TypeError.
@card What does <code>every</code> give for an empty array? :: <code>true</code>, because no item fails. <code>some</code> gives <code>false</code>.
