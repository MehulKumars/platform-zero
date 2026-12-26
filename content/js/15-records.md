---
title: Lists of objects
goal: Search, filter, total and print a list of records such as orders or bookings.
min: 15
v: 2
---
A takeaway's screen shows tonight's orders. Each order has a number, a name, a total and whether it's been paid. In code, that's an array where every entry is an object.

@see js Two orders in a list
const orders = [
  { id: 101, name: "Amara", total: 18, paid: true },
  { id: 102, name: "Jonas", total: 32, paid: false },
];
console.log(orders.length);
console.log(orders[1].name);
== output
2
Jonas
@end

@pic The same list, as a table
<svg viewBox="0 0 460 130">
  <text class="soft" x="60" y="22">id</text>
  <text class="soft" x="170" y="22">name</text>
  <text class="soft" x="290" y="22">total</text>
  <text class="soft" x="400" y="22">paid</text>
  <rect class="box" x="10" y="32" width="440" height="40" rx="6"/>
  <text x="60" y="58">101</text>
  <text x="170" y="58">"Amara"</text>
  <text x="290" y="58">18</text>
  <text x="400" y="58">true</text>
  <rect class="mark" x="10" y="80" width="440" height="40" rx="6"/>
  <text x="60" y="106">102</text>
  <text x="170" y="106">"Jonas"</text>
  <text x="290" y="106">32</text>
  <text x="400" y="106">false</text>
</svg>
== alt
A table with the columns id, name, total and paid. Each order is one row, and the second row is highlighted.
@end

Each object is called a **record**: one row of facts, with the same keys as its neighbours. Most data a website shows has this shape.

@anatomy js Two steps to one fact
console.log(orders[1].name);
== part orders :: The list | All the records.
== part [1] :: Which record | The second one, because counting starts at 0.
== part .name :: Which fact | A property of that record.
@end

@quiz What is `orders[0].total`?
+ 18 | Right. Index 0 is the first record, and its `total` is 18.
- 32 | That's `orders[1].total`. The first record is at index 0.
- 101 | That's the `id` of the first record.
@end

@word ~record, records :: One object in a list of similar ones, such as a single order.

## Go through every record

A `for...of` loop hands you one record at a time. Give it a name in the singular, `order`, and read its properties inside the block.

@walk js The kitchen list
== code
const orders = [
  { name: "Amara", total: 18 },
  { name: "Jonas", total: 32 },
];
for (const order of orders) {
  console.log(`${order.name}: ${order.total}`);
}
== step 5
| order = { name: "Amara", total: 18 }
The first round. `order` is the whole first record.
== step 6
| out: Amara: 18
Its two facts, placed into one line.
== step 5
| order = { name: "Jonas", total: 32 }
The second round.
== step 6
| out: Jonas: 32
The loop ends, because there are no more records.
@end

### One text for each record

When you want a new list and not lines on the screen, use `map`.

@see js Names only
const orders = [{ name: "Amara" }, { name: "Jonas" }];
const names = orders.map((order) => order.name);
console.log(names);
== output
[ "Amara", "Jonas" ]
@end

@code js Tickets for the kitchen
Make `tickets`, a list with one text for each order, in the form `#101 Amara`.
== starter
const orders = [
  { id: 101, name: "Amara" },
  { id: 102, name: "Jonas" },
  { id: 103, name: "Li" },
];

== solution
const orders = [
  { id: 101, name: "Amara" },
  { id: 102, name: "Jonas" },
  { id: 103, name: "Li" },
];
const tickets = orders.map((order) => `#${order.id} ${order.name}`);
== tests
check("one ticket for each order", tickets, ["#101 Amara", "#102 Jonas", "#103 Li"]);
== wrong
const tickets = ["#101", "#102", "#103"];
== wrong
const orders = [{ id: 101, name: "Amara" }];
const tickets = orders.map((order) => `${order.id} ${order.name}`);
== hint
`orders.map((order) => ...)` with a template literal after the arrow.
== hint
The `#` is ordinary text: `` `#${order.id} ${order.name}` ``.
== why
`map` keeps the order of the list and gives one ticket for each record.
@end

## Find one

A customer phones about order 102. `find` walks the list and gives back the first record whose test is true. What you get is the whole object.

@see js The order with that number
const orders = [
  { id: 101, name: "Amara" },
  { id: 102, name: "Jonas" },
];
const wanted = orders.find((order) => order.id === 102);
console.log(wanted.name);
== output
Jonas
@end

@pic find hands back one record, filter a list
<svg viewBox="0 0 460 148">
  <text class="code" x="115" y="22">find</text>
  <rect class="main" x="20" y="36" width="190" height="42" rx="8"/>
  <text x="115" y="63">{ id: 102 }</text>
  <text class="soft" x="115" y="106">one object</text>
  <text class="code" x="345" y="22">filter</text>
  <rect class="dash" x="240" y="30" width="210" height="54" rx="10"/>
  <rect class="main" x="250" y="36" width="190" height="42" rx="8"/>
  <text x="345" y="63">{ id: 102 }</text>
  <text class="soft" x="345" y="106">a list holding it</text>
  <text class="soft" x="230" y="136">only the first has .id directly</text>
</svg>
== alt
find gives the object itself. filter gives a list with the object inside it.
@end

@spot js This should show Jonas. It shows undefined. Which line is wrong?
== code
const orders = [{ id: 101, name: "Amara" }, { id: 102, name: "Jonas" }];  ~~ the list is fine
const wanted = orders.filter((order) => order.id === 102);  //!!
console.log(wanted.name);  ~~ right if wanted is one record
== why
`filter` gives back an array, even when only one record passes. An array has no `name`. Use `find` when you want the record itself.
@end

## When it may not be there

If nothing matches, `find` gives `undefined`. Asking `undefined` for a property stops the program with a `TypeError`, because there's nothing to look inside.

@predict js There is no order 999. What happens on the last line?
const orders = [{ id: 101, name: "Amara" }];
const wanted = orders.find((order) => order.id === 999);
console.log(wanted);
console.log(wanted?.name);
== options
undefined\nundefined
undefined\nIt stops with an error
undefined\nAmara
== output
undefined
undefined
== why
`?.` checks what's on its left first. `wanted` is `undefined`, so it stops there and the answer is `undefined`. With a plain dot, `wanted.name` would have stopped the program.
@end

### Missing parts inside a record

The same `?.` helps when some records lack a part. A pick up order has no `address`.

@pic ?. stops at a missing step
<svg viewBox="0 0 460 154">
  <text class="start code" x="10" y="22">order.address?.street</text>
  <rect class="good" x="10" y="36" width="130" height="40" rx="8"/>
  <text x="75" y="62">order</text>
  <rect class="good" x="180" y="36" width="130" height="40" rx="8"/>
  <text x="245" y="62">address</text>
  <rect class="good" x="350" y="36" width="100" height="40" rx="8"/>
  <text x="400" y="62">street</text>
  <path class="open" d="M140 56H180M310 56H350"/>
  <rect class="box" x="10" y="100" width="130" height="40" rx="8"/>
  <text x="75" y="126">order</text>
  <rect class="dash" x="180" y="100" width="130" height="40" rx="8"/>
  <text x="245" y="126">missing</text>
  <path class="open" d="M140 120H180M310 120H342"/>
  <text class="start" x="350" y="126">undefined</text>
</svg>
== alt
When the address exists, the chain reaches the street. When it is missing, the chain stops and gives undefined.
@end

@fill js Amara collects, so she has no address. Don't let the program stop
== code
const order = { name: "Amara" };
console.log(order.address[[?.]]street);
== output
undefined
== why
`order.address` is `undefined`, and `?.` stops before asking it for `street`. Use it where a part really may be missing, not everywhere.
@end

## Count and add up

To count the records that match, filter them and take `.length`. To add up a number from each record, keep a total and loop.

@see js How many haven't paid, and how much is due
const orders = [
  { total: 18, paid: true },
  { total: 32, paid: false },
  { total: 25, paid: false },
];
const unpaid = orders.filter((order) => !order.paid);
let due = 0;
for (const order of unpaid) {
  due += order.total;
}
console.log(`${unpaid.length} unpaid, ${due} due`);
== output
2 unpaid, 57 due
@end

@pic Narrow first, then add
<svg viewBox="0 0 460 96">
  <rect class="box" x="10" y="26" width="120" height="44" rx="8"/>
  <text x="70" y="54">3 orders</text>
  <rect class="box" x="180" y="26" width="120" height="44" rx="8"/>
  <text x="240" y="54">2 unpaid</text>
  <rect class="good" x="350" y="26" width="100" height="44" rx="8"/>
  <text x="400" y="54">57</text>
  <text class="soft" x="155" y="18">filter</text>
  <text class="soft" x="325" y="18">loop</text>
  <path class="open" d="M130 48H172M300 48H342"/>
  <path class="solid" d="M180 48l-10-6v12zM350 48l-10-6v12z"/>
</svg>
== alt
Three orders are filtered to two unpaid ones, and a loop adds their totals to 57.
@end

### Your turn: close the evening

@code js Close the till
Show the number of orders and the money already paid, then one line for each order that hasn't been paid. All of it is worked out from the data.

```
Orders: 4
Paid: 61
Due: Jonas 32
Due: Li 12
```
== starter
const orders = [
  { name: "Amara", total: 18, paid: true },
  { name: "Jonas", total: 32, paid: false },
  { name: "Sofia", total: 43, paid: true },
  { name: "Li", total: 12, paid: false },
];

== solution
const orders = [
  { name: "Amara", total: 18, paid: true },
  { name: "Jonas", total: 32, paid: false },
  { name: "Sofia", total: 43, paid: true },
  { name: "Li", total: 12, paid: false },
];
let paid = 0;
for (const order of orders) {
  if (order.paid) {
    paid += order.total;
  }
}
console.log(`Orders: ${orders.length}`);
console.log(`Paid: ${paid}`);
const unpaid = orders.filter((order) => !order.paid);
for (const order of unpaid) {
  console.log(`Due: ${order.name} ${order.total}`);
}
== tests
const run = (list) => { const lines = []; new Function("console", src.replace(/const orders = \[[\s\S]*?\];/, "const orders = " + JSON.stringify(list) + ";"))({ log: (...a) => lines.push(a.join(" ")) }); return lines.join("\n"); };
check("tonight's lines", out(), "Orders: 4\nPaid: 61\nDue: Jonas 32\nDue: Li 12");
check("it works on another evening", run([{ name: "Ada", total: 5, paid: false }, { name: "Bo", total: 7, paid: true }]), "Orders: 2\nPaid: 7\nDue: Ada 5");
== wrong
console.log("Orders: 4");
console.log("Paid: 61");
console.log("Due: Jonas 32");
console.log("Due: Li 12");
== wrong
const orders = [{ name: "Amara", total: 18, paid: true }, { name: "Jonas", total: 32, paid: false }, { name: "Sofia", total: 43, paid: true }, { name: "Li", total: 12, paid: false }];
let paid = 0;
for (const order of orders) {
  paid += order.total;
}
console.log(`Orders: ${orders.length}`);
console.log(`Paid: ${paid}`);
for (const order of orders.filter((order) => !order.paid)) {
  console.log(`Due: ${order.name} ${order.total}`);
}
== hint
Start with `let paid = 0;` and a `for...of` loop with an `if (order.paid)` inside. Show the first two lines after it.
== hint
For the last lines, `filter` the orders that aren't paid with `!order.paid`, then go through that list and show a line for each.
== why
Each line answers one question about the list: `.length` to count, a loop to add, and `filter` to pick out the ones still to collect.
@end

@ask
? Where does a list like this come from in a real app?
Usually from another computer that stores it, sent to your program over the internet. Once it has arrived, it's arrays and objects, and you work with it exactly as here.
? Is there a shorter way to add up?
There is a method for it, called `reduce`. It comes later, once the loop feels natural.
@end

@card How do you read the name of the second record in <code>orders</code>? :: <code>orders[1].name</code>.
@card What does <code>find</code> give when nothing matches? :: <code>undefined</code>, so reading a property from it with a plain dot fails.
@card What does <code>a?.b</code> do when <code>a</code> is <code>undefined</code>? :: It gives <code>undefined</code> and doesn't try to read <code>b</code>.
@card How do you count the records that match a test? :: <code>list.filter(test).length</code>.
