---
title: Iterators and generators
goal: Say what for...of really does, and produce values only when they're needed.
min: 20
v: 2
needs: js/objects-classes, js/errors
---
A café keeps its menu in an object and tries to print it with `for...of`. That loop works on arrays, strings, Maps and Sets.

@predict js What happens with a plain object?
const menu = { soup: 4, bread: 2 };
try {
  for (const item of menu) console.log(item);
} catch (err) {
  console.log(err.name);
}
== options
soup\nbread
4\n2
TypeError
== output
TypeError
== why
A plain object lacks the one method that `for...of` asks for. This lesson is about that method, and about giving it to your own objects.
@end

@pic What for...of accepts
<svg viewBox="0 0 460 160">
  <rect class="good" x="10" y="14" width="100" height="44" rx="8"/>
  <text x="60" y="42">array</text>
  <rect class="good" x="122" y="14" width="100" height="44" rx="8"/>
  <text x="172" y="42">string</text>
  <rect class="good" x="238" y="14" width="100" height="44" rx="8"/>
  <text x="288" y="42">Map</text>
  <rect class="good" x="350" y="14" width="100" height="44" rx="8"/>
  <text x="400" y="42">Set</text>
  <rect class="main" x="140" y="104" width="180" height="46" rx="8"/>
  <text class="code" x="230" y="132">for...of</text>
  <path d="M60 58L170 104M172 58L205 104M288 58L255 104M400 58L290 104"/>
</svg>
== alt
Arrays, strings, Maps and Sets all feed the for...of loop.
@end

### Its near twin

JavaScript also has `for...in`, which looks almost the same. It walks **property names**, as strings, where `for...of` gives the items.

@see js A list of café tables, looped both ways
const tables = ["window", "bar"];
for (const i in tables) console.log(typeof i, i);
for (const t of tables) console.log(t);
== output
string 0
string 1
window
bar
@end

For arrays you nearly always want `of`.

## Asking for one item at a time

`for...of` knows nothing about arrays. It follows a fixed agreement, called a **protocol**, that any object can join.

@flow What the loop says to your object
== between for...of | Your object | Iterator
== steps
1 > 2 call [Symbol.iterator]()
2 > 1 here is an iterator
1 > 3 next()
3 > 1 { value, done: false }
1 > 3 next() again
3 > 1 { done: true }, so stop
@end

@word ~iterable :: An object that `for...of` can loop over, because it has a `[Symbol.iterator]` method.
@word iterator, iterators :: An object with a `next()` method that hands out `{ value, done }`, one item at a time.

`Symbol.iterator` is a ready-made symbol that the language uses as this method's name, so it can't clash with yours. The square brackets mean "use this as the name".

@walk js A range of numbers, with no array
== code
const range = {
  [Symbol.iterator]() {
    let n = 7;
    return {
      next: () => (n <= 8 ? { value: n++, done: false } : { done: true }),
    };
  },
};
for (const x of range) console.log(x);
== step 9
| row Call stack: script
The loop calls `range[Symbol.iterator]()` once.
== step 3 4
| n = 7
This call makes a fresh `n` and returns an iterator. Its `next` remembers `n`, as closures do.
== step 5
| n = 8
| out: 7
The loop calls `next()` and gets `{ value: 7, done: false }`. `n++` hands out the old value, then adds one.
== step 5
| n = 9
| out: 8
| ask: What will the third call to next() give? :: done: true | value: 9 | An error
The second call works the same way.
== step 9
Now `n <= 8` is false, so `next()` says `done: true`. The loop ends.
@end

Spread `[...x]`, array destructuring and `new Set(x)` use the same protocol, so joining it gets you all of them.

@code js Make a row of seats loopable
A `SeatRow` stores a name or `null` for each seat. Make `for...of` over a row give the **names of the taken seats**, in seat order.

Each new loop must start from the first seat, even while another loop is running.
== starter
class SeatRow {
  constructor(seats) {
    this.seats = seats;
  }
}
== solution
class SeatRow {
  constructor(seats) {
    this.seats = seats;
  }
  [Symbol.iterator]() {
    const seats = this.seats;
    let i = 0;
    return {
      next() {
        while (i < seats.length && seats[i] === null) i++;
        if (i === seats.length) return { done: true, value: undefined };
        return { done: false, value: seats[i++] };
      },
    };
  }
}
== tests
const row = new SeatRow([null, "Abi", null, null, "Ren", null]);
check("the taken seats", [...row], ["Abi", "Ren"]);
check("a second loop starts again", [...row], ["Abi", "Ren"]);
const pairs = [];
for (const a of row) for (const b of row) pairs.push(a + "+" + b);
check("two loops at once don't disturb each other", pairs, ["Abi+Abi", "Abi+Ren", "Ren+Abi", "Ren+Ren"]);
check("an empty row", [...new SeatRow([null, null])], []);
== wrong
class SeatRow {
  constructor(seats) { this.seats = seats; this.i = 0; }
  [Symbol.iterator]() { return this; }
  next() {
    while (this.i < this.seats.length && this.seats[this.i] === null) this.i++;
    if (this.i >= this.seats.length) return { done: true };
    return { done: false, value: this.seats[this.i++] };
  }
}
== hint
Add a method named `[Symbol.iterator]` that returns an object with `next()`. Where should the position live so that each loop gets its own?
== hint
Declare `let i = 0` inside `[Symbol.iterator]`, not on the row. In `next`, step over every `null` before answering.
== why
The position belongs to the iterator and the data belongs to the row. Keeping them apart lets two loops run at once.
@end

## Generators keep your place

Keeping your place by hand is fiddly. A **generator function**, written `function*`, lets the language do it. Inside it, `yield` hands out a value and **pauses** the function right there, with its variables kept.

@word generator, generators :: A function written `function*` that can pause at each `yield` and carry on later.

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
Calling a generator runs **none** of its body. It returns an object with `next()`. Each `next()` runs from where the body paused to the following `yield`.
== step 7
`numbers()` makes the generator object. No line inside runs.
== step 8
| out: made
So this prints first.
== step 9
| out: start
| out: 1
The first `next()` runs up to `yield 1` and pauses there.
== step 10
| out: resumed
| out: 2
The second carries on from the next line.
@end

@pic The body pauses at each yield
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="50" width="120" height="50" rx="8"/>
  <text x="70" y="80">start</text>
  <rect class="main" x="170" y="50" width="120" height="50" rx="8"/>
  <text class="code" x="230" y="80">yield 1</text>
  <rect class="main" x="330" y="50" width="120" height="50" rx="8"/>
  <text class="code" x="390" y="80">yield 2</text>
  <path d="M130 75H162M290 75H322"/>
  <path class="solid" d="M170 75l-10-7v14zM330 75l-10-7v14z"/>
  <text class="code soft" x="150" y="32">next()</text>
  <text class="code soft" x="310" y="32">next()</text>
  <text class="soft" x="230" y="130">waits here</text>
  <text class="soft" x="390" y="130">waits here</text>
</svg>
== alt
Each call to next runs the body as far as the following yield, where it waits.
@end

A generator object is iterable too, so you can loop over it. Its values are made only when asked for, so it can even describe something that never ends.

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
Return straight after yielding the `n`th value. Checking at the top of the next round has already pulled one value too many.
== why
`for...of` asks for the next value before your loop body runs, so the check belongs after the `yield`.
@end

## Used up once

A generator has one position. When it reaches the end, it stays finished.

@pic A second loop finds nothing
<svg viewBox="0 0 460 130">
  <text class="start" x="10" y="33">first loop</text>
  <rect class="good" x="130" y="10" width="90" height="36" rx="6"/>
  <text x="175" y="34">tea</text>
  <rect class="good" x="232" y="10" width="90" height="36" rx="6"/>
  <text x="277" y="34">cake</text>
  <rect class="box" x="334" y="10" width="116" height="36" rx="6"/>
  <text x="392" y="34">done</text>
  <text class="start" x="10" y="103">second loop</text>
  <rect class="box" x="130" y="80" width="116" height="36" rx="6"/>
  <text x="188" y="104">done</text>
</svg>
== alt
The first loop gets tea, cake and then done. A second loop on the same generator gets done at once.
@end

In this café, `sendToKitchen(order)` passes an order to the cooks.

@spot js A café counts its open orders, then sends nothing to the kitchen. Which line used them up?
== code
function* openOrders(orders) {
  for (const o of orders) if (!o.done) yield o;  ~~ yields each open order once, as intended
}
const waiting = openOrders(orders);  ~~ nothing has run yet
const count = [...waiting].length; //!!
for (const order of waiting) sendToKitchen(order);  ~~ a correct loop, but there's nothing left to give it
== why
Spreading ran the generator to the end. If you need the values twice, keep an array: `const waiting = [...openOrders(orders)]`. An array hands out a **new** iterator for every loop.
@end

### Doing no work early

Iterators also have `map`, `filter` and `take`, like arrays, added in 2025. An array method finishes the whole list before the next one starts. These are **lazy**: they do nothing until a value is asked for. `toArray` does the asking.

@predict js Watch the order of the lines.
function* prices() {
  for (const p of [5, 20, 30, 40]) {
    console.log("made", p);
    yield p;
  }
}
const picked = prices().filter((p) => p > 10).take(2);
console.log("ready");
console.log(picked.toArray());
== output
ready
made 5
made 20
made 30
[ 20, 30 ]
== why
Building the chain runs nothing, so `ready` comes first. `toArray()` then pulls values one at a time: 5 is rejected, 20 and 30 pass. `take(2)` has what it needs, so 40 is never made.
@end

## Folders inside folders

`yield* something` yields every value of another iterable, one by one, before carrying on. That helps with nested data, such as folders inside folders.

### A function that calls itself

A generator for a folder can use `yield*` on **itself** for each folder inside. A function that calls itself is using **recursion**. Each call handles one folder, and the calls end because the deepest folders hold only files.

@pic One call for each folder
<svg viewBox="0 0 460 170">
  <rect class="main" x="10" y="10" width="440" height="150" rx="10"/>
  <text class="start code" x="28" y="36">files(site)</text>
  <text class="start" x="28" y="70">index.html</text>
  <rect class="box" x="180" y="48" width="252" height="96" rx="8"/>
  <text class="start code" x="196" y="76">yield* files(img)</text>
  <text class="start" x="196" y="108">cat.png</text>
  <text class="start" x="196" y="132">dog.png</text>
</svg>
== alt
The call for the site folder yields its own file and hands the inner folder to another call of the same generator.
@end

@code js Weigh a folder by file type
A folder is `{ name, children }` and a file is `{ name, size }`. Folders can sit inside folders to any depth.

Write a generator `files(folder)` that yields every file, in order. Then write `sizeByType(folder)`, returning a `Map` from the extension (the part after the last dot) to the total size. A name with no dot counts as `"other"`. `name.split(".").at(-1)` gives the last piece.
== starter
function* files(folder) {
  for (const child of folder.children) {
    yield child;
  }
}

function sizeByType(folder) {
}
== solution
function* files(folder) {
  for (const child of folder.children) {
    if (child.children) yield* files(child);
    else yield child;
  }
}

function sizeByType(folder) {
  const totals = new Map();
  for (const { name, size } of files(folder)) {
    const type = name.includes(".") ? name.split(".").at(-1) : "other";
    totals.set(type, (totals.get(type) ?? 0) + size);
  }
  return totals;
}
== tests
const tree = { name: "site", children: [
  { name: "index.html", size: 4 },
  { name: "img", children: [{ name: "cat.final.png", size: 30 }, { name: "old", children: [{ name: "dog.png", size: 20 }] }] },
  { name: "empty", children: [] },
  { name: "LICENSE", size: 1 },
] };
check("every file at any depth, in order", [...files(tree)].map((f) => f.name), ["index.html", "cat.final.png", "dog.png", "LICENSE"]);
check("totals by type", [...sizeByType(tree)], [["html", 4], ["png", 50], ["other", 1]]);
check("an empty folder", sizeByType({ name: "x", children: [] }).size, 0);
== wrong
function* files(folder) {
  for (const child of folder.children) {
    if (child.children) files(child);
    else yield child;
  }
}
function sizeByType(folder) {
  const totals = new Map();
  for (const { name, size } of files(folder)) {
    const type = name.includes(".") ? name.split(".").at(-1) : "other";
    totals.set(type, (totals.get(type) ?? 0) + size);
  }
  return totals;
}
== hint
A child with `children` is a folder. Don't yield it: yield everything inside it.
== hint
Calling `files(child)` alone runs nothing, as you saw earlier. `yield* files(child)` passes its values through.
== hint
In `sizeByType`, loop over `files(folder)` and count with `totals.get(type) ?? 0`.
== why
The walking and the adding are separate. Another question, such as "which is the biggest file?", reuses `files` unchanged.
@end

@deep Talking to a generator, and tidying up
What you pass to the next `next(v)` becomes the result of the `yield` where the body is waiting. The first `next` only starts the body, so its value is thrown away.

```js
function* order() {
  const name = yield "Name?";
  yield "Hi " + name;
}
const talk = order();
talk.next().value;        // "Name?"
talk.next("Sana").value;  // "Hi Sana"
```

If a loop stops early with `break`, `return` or an error, it calls the iterator's `return()` method, when there is one. In a generator that runs any `finally` block around the paused `yield`, so it can close what it opened. A `return` value from a generator is ignored by `for...of`.

Values that have to be waited for, such as pages from a server, need an async generator and `for await...of`, which come with `await`.
@end

@why Why one protocol
Before 2015, how you looped depended on what you had, and your own list-like object had no way to join in. With one agreement, any source works with `for...of`, spread, destructuring and `new Set` at once. `yield` lets you write a loop normally while the language saves your position.
@end

@ask
? When is a generator better than an array?
When the data is large, endless or slow to produce, or the caller may stop early. For a few dozen items an array is clearer, and you can index it and loop over it twice.
? Can I loop over a plain object at all?
Yes, by asking for an array first: `for (const [key, value] of Object.entries(menu))`.
? An interviewer asks what makes something iterable. What do I say?
A `[Symbol.iterator]` method that returns an object with `next()`, giving `{ value, done }`. Then name what uses it: `for...of`, spread and destructuring.
@end

@card What makes an object work with <code>for...of</code>? :: A <code>[Symbol.iterator]()</code> method that returns an object with <code>next()</code>, which returns <code>{ value, done }</code>.
@card What happens when you call a generator function? :: Nothing in the body runs. You get an iterator, and each <code>next()</code> runs to the following <code>yield</code>.
@card <code>for...in</code> or <code>for...of</code> on an array? :: <code>of</code> gives the values. <code>in</code> gives property names as strings.
@card Why can't you loop over a generator twice? :: It is its own iterator, so there's one position, and once finished it stays finished.
