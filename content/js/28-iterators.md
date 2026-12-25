---
title: Iterators and collections
goal: Produce values only when they're needed, and pick the right collection to hold them.
min: 13
needs: js/collections, js/functions
---
@predict js A restaurant lists its tables with two kinds of loop.
const tables = ["window", "bar"];
for (const i in tables) console.log(typeof i, i);
for (const t of tables) console.log(t);
== output
string 0
string 1
window
bar
== why
`for...in` walks **property names**, as text, including inherited ones. `for...of` walks **values**. For arrays you nearly always want `of`.
@end

`for...of`, spread (`[...x]`) and destructuring all speak one protocol. Anything that follows it is **iterable**: arrays, strings, Maps, Sets and what a page query returns. It hands out an **iterator**, an object whose `next()` gives `{ value, done }` one step at a time.

A **generator**, written `function*`, is the short way to make one.

@predict js When does the body run?
function* numbers() {
  console.log("start");
  yield 1;
  console.log("resumed");
  yield 2;
}
const it = numbers();
console.log("made");
console.log(it.next().value);
console.log(it.next().value);
== output
made
start
1
resumed
2
== why
Calling a generator runs nothing. Each `next()` runs up to the following `yield`, hands out that value and pauses there with all its variables kept.
@end

Because values are made on demand, a generator can describe something endless.

@code js Take only what you need
`ticketNumbers()` counts for ever. Write a generator `take(source, n)` that yields the first `n` values of any iterable. It must not ask the source for more than it uses.
== starter
function* ticketNumbers() {
  let n = 1;
  while (true) yield n++;
}

function* take(source, n) {
}
== solution
function* ticketNumbers() {
  let n = 1;
  while (true) yield n++;
}

function* take(source, n) {
  if (n <= 0) return;
  let count = 0;
  for (const value of source) {
    yield value;
    if (++count === n) return;
  }
}
== tests
check("three tickets", [...take(ticketNumbers(), 3)], [1, 2, 3]);
check("a short source just ends", [...take(["a"], 5)], ["a"]);
check("zero means none", [...take(ticketNumbers(), 0)], []);
let asked = 0;
function* noisy() { while (true) { asked++; yield asked; } }
[...take(noisy(), 2)];
check("asks for exactly two", asked, 2);
== wrong
function* ticketNumbers() { let n = 1; while (true) yield n++; }
function* take(source, n) {
  let count = 0;
  for (const value of source) {
    if (count++ === n) return;
    yield value;
  }
}
== hint
Loop with `for...of` over the source and `yield` each value while counting.
== hint
Return straight after yielding the `n`th value. Checking before the next `yield` has already pulled one value too many.
== why
Returning inside `for...of` also closes the source, so its cleanup runs. Newer JavaScript has `.take()`, `.map()` and `.filter()` built into iterators, and they're lazy in the same way.
@end

## Waiting between values

Some values take a while to arrive. An `async` function can `await` such a value, which means pause until it's there. An **async generator** can do that between values, and `for await...of` reads it. That suits an API that returns results a page at a time.

@code js Read every page
`getPage(cursor)` resolves to `{ items, next }`, where `next` is `null` on the last page. Write `allOrders(getPage)` so the caller can loop over single orders. Start with `cursor` set to `null`, and fetch a page only when the loop needs it.
== starter
async function* allOrders(getPage) {
  const page = await getPage(null);
  yield page.items;
}
== solution
async function* allOrders(getPage) {
  let cursor = null;
  do {
    const page = await getPage(cursor);
    yield* page.items;
    cursor = page.next;
  } while (cursor !== null);
}
== tests
const pages = { null: { items: [1, 2], next: "b" }, b: { items: [], next: "c" }, c: { items: [3], next: null } };
let calls = 0;
const getPage = async (c) => { calls++; return pages[c]; };
const got = [];
for await (const order of allOrders(getPage)) got.push(order);
check("every order, one at a time", got, [1, 2, 3]);
check("three requests", calls, 3);
calls = 0;
for await (const order of allOrders(getPage)) break;
check("stopping early stops fetching", calls, 1);
== wrong
async function* allOrders(getPage) {
  let cursor = null;
  const all = [];
  do {
    const page = await getPage(cursor);
    all.push(...page.items);
    cursor = page.next;
  } while (cursor !== null);
  yield* all;
}
== hint
Loop while there's a next cursor. `yield* page.items` yields each item of an array.
== hint
`do { ... } while (cursor !== null)` runs the first request before testing anything.
== why
The caller writes one plain loop and never sees the paging. Breaking out means the later pages are never requested.
@end

@spot js A café counts its open orders, then sends nothing to the kitchen. Which line used them up?
== code
function* openOrders(orders) {
  for (const o of orders) if (!o.done) yield o;  ~~ Yields each open order once, as intended.
}
const waiting = openOrders(orders);  ~~ Nothing has run yet.
const count = [...waiting].length; //!!
for (const order of waiting) sendToKitchen(order);  ~~ Correct loop, but there's nothing left to give it.
== why
Spreading ran the generator to the end. If you need the values twice, keep an array: `const waiting = [...openOrders(orders)]`, then use `waiting.length`.
@end

## Sets and Maps

`Set` holds each value once. `Map` pairs any key with a value. Both are iterable and keep the order things were added.

@predict js
const tags = new Set(["veg", "hot", "veg"]);
console.log(tags.size, tags.has("hot"));
const it = tags.values();
console.log([...it]);
console.log([...it]);
== output
2 true
[ "veg", "hot" ]
[]
== why
An iterator is used up once. The Set still has both values: ask it again with `tags.values()` for a fresh one.
@end

@quiz You want to remember extra data about page elements without stopping removed ones from being freed. What fits?
- A plain object keyed by the element | Object keys become text, so every `div` turns into the same key.
- A `Map` | It works, but it holds each element alive until you delete the entry yourself.
+ A `WeakMap` | Right. When nothing else refers to a key, the entry can be cleared away.

@end

@ask
? Why can't I loop over a `WeakMap`?
Entries can disappear whenever memory is cleaned up, so there's no stable list to give you. It also has no `size`.
? Can I loop over a plain object?
Not with `for...of`. Use `for (const [key, value] of Object.entries(obj))`.
? When is a generator better than an array?
When the data is large, endless or slow to produce, or the caller may stop early. For a few dozen items an array is clearer and you can index it.
@end

@card What happens when you call a generator function? :: Nothing runs yet. You get an iterator, and the body runs a step at a time on <code>next()</code>.
@card <code>for...in</code> or <code>for...of</code> on an array? :: <code>of</code> gives the values. <code>in</code> gives property names as strings.
