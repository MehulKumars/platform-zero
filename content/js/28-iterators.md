---
title: Iterators and generators
goal: Say what for...of really does, and produce values only when they're needed.
min: 30
---
@predict js A menu is an object. What happens when you loop over it with for...of?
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
`for...of` works on arrays, strings, Maps and Sets, and a plain object is none of those. It doesn't have the one method the loop asks for. This lesson is about that method, and about giving it to your own objects.
@end

Arrays also have a second kind of loop that looks almost the same, `for...in`. Guess what each one hands you.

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
`for...in` walks **property names**, as strings, including ones found on the prototype chain. `for...of` asks the value itself for its items. For arrays you nearly always want `of`.
@end

## The protocol behind for...of

`for...of` knows nothing about arrays. It follows a fixed agreement, called a **protocol**, that any object can join.

@rule The iteration protocol
1. An object is **iterable** if it has a method whose key is `Symbol.iterator`. (`Symbol.iterator` is a ready-made symbol that the language uses as this method's name, so it can't clash with your own property names.)
2. Calling that method returns an **iterator**: an object with a `next()` method.
3. Each `next()` returns `{ value, done }`. While `done` is `false`, `value` is the next item. When `done` is `true`, the loop stops and doesn't use that `value`.
4. `for...of`, spread `[...x]`, array destructuring `const [a, b] = x`, `new Set(x)` and `new Map(x)` all do exactly this.
5. If a loop stops early, with `break`, `return` or an error, and the iterator has a `return()` method, it's called so the iterator can tidy up. Destructuring that takes only some items does the same.
@end

Here is an iterator written by hand, for the whole numbers from 7 to 8. Nothing builds an array.

@walk js A range, one next() at a time
== code
const range = {
  from: 7,
  to: 8,
  [Symbol.iterator]() {
    let n = this.from;
    const last = this.to;
    return {
      next: () => (n <= last ? { value: n++, done: false } : { value: undefined, done: true }),
    };
  },
};
for (const x of range) console.log(x);
== step 12
| row Call stack: script
The loop starts. Its first job is to call `range[Symbol.iterator]()`, once.
== step 5 6
| n = 7
| last = 8
| row Call stack: script | [Symbol.iterator]
This call makes a fresh `n` and returns an iterator. The `next` function inside it remembers `n` and `last`, as closures do.
== step 8
| x = 7
| n = 8
| out: 7
| row Call stack: script | next
The loop calls `next()`. 7 is within range, so it gets `{ value: 7, done: false }`. `n++` hands out the old value and then adds one.
== step 8
| x = 8
| n = 9
| out: 8
| ask: What will the third call to next() return? :: done: true | value: 9 | an error
The second call works the same way.
== step 8
| x gone
| row Call stack: script
Now `n <= last` is false, so `next()` returns `done: true`. The loop ends without running its body again.
@end

The square brackets in `[Symbol.iterator]() { }` mean "use the value of this expression as the method's name".

@code js Make a row of seats loopable
A `SeatRow` stores a name or `null` for each seat. Make `for...of` over a row give the **names of the taken seats**, in seat order. Each new loop must start from the first seat, even while another loop is running.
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
The position belongs to the iterator and the data belongs to the row. Keeping them apart is what lets two loops run at once. Storing the position on the row means the first loop uses it up for good.
@end

## Generators write the iterator for you

Keeping your place by hand is fiddly. A **generator function**, written `function*`, lets the language keep it. Inside it, `yield` hands out a value and **pauses the function** right there, with all its variables kept.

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
Calling a generator runs **none** of its body. It returns an object that has `next()`. Each `next()` runs from where the body paused to the following `yield`.
== step 7
| row Call stack: script
`numbers()` creates the generator object. No line inside runs.
== step 8
| out: made
So this is the first thing printed.
== step 9
| row Call stack: script | numbers
| out: start
| out: 1
The first `next()` runs the body up to `yield 1`. The body pauses there and leaves the stack, and `next()` returns `{ value: 1, done: false }`.
== step 10
| out: resumed
| out: 2
The second `next()` carries on from the line after `yield 1`, and stops at `yield 2`.
@end

`yield` also has a value of its own. What you pass to the next call of `next(v)` becomes the result of the `yield` where the body is waiting.

@predict js A generator that asks questions.
function* order() {
  const name = yield "Name?";
  const size = yield "Hi " + name + ". Size?";
  return size + " for " + name;
}
const talk = order();
console.log(talk.next("Zed").value);
console.log(talk.next("Sana").value);
console.log(talk.next("large").value);
console.log(talk.next().done);
== output
Name?
Hi Sana. Size?
large for Sana
true
== why
The first `next("Zed")` only starts the body and runs it to the first `yield`. No `yield` is waiting yet, so `"Zed"` is thrown away. `"Sana"` becomes the value of the first `yield`, and `"large"` of the second. The `return` value arrives with `done: true`, and a `for...of` loop would ignore it.
@end

A generator object is iterable as well as being an iterator, so you can loop over it directly. And because values are made only when asked for, it can describe something that never ends.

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
Returning from inside `for...of` also calls the source's `return()`, rule 5, so the source can clean up.
@end

@spot js A café counts its open orders, then sends nothing to the kitchen. Which line used them up?
== code
function* openOrders(orders) {
  for (const o of orders) if (!o.done) yield o;  ~~ Yields each open order once, as intended.
}
const waiting = openOrders(orders);  ~~ Nothing has run yet.
const count = [...waiting].length; //!!
for (const order of waiting) sendToKitchen(order);  ~~ A correct loop, but there's nothing left to give it.
== why
Spreading ran the generator to the end, and a finished generator stays finished. If you need the values twice, keep an array: `const waiting = [...openOrders(orders)]`, then use `waiting.length`. An array is iterable and hands out a **new** iterator for every loop.
@end

## Lazy helpers and tidying up

Since 2025, iterators have methods like the array ones: `map`, `filter`, `take`, `drop`, `flatMap` and `toArray`. The difference is when the work happens. An array method finishes the whole array before the next method starts. The iterator's `map`, `filter`, `take`, `drop` and `flatMap` are **lazy**: they do nothing until a value is asked for, and then work only as far as that value needs. `toArray` does the asking.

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
Building the chain runs nothing, so `ready` comes first. `toArray()` then pulls values one at a time: 5 is made and rejected, 20 and 30 pass. `take(2)` has what it needs, so 40 is never made.
@end

@why Why one protocol and pauseable functions
Before 2015, how you looped depended on what you had, and your own list-like object had no way to join in. With one agreement, any data source works with `for...of`, spread, destructuring and `new Set` at once, and new collections need no new syntax.

Writing `next()` by hand means turning your loop inside out and saving your position yourself. `yield` lets you write the loop normally while the language saves the position.
@end

A generator paused in the middle of a `try` may be holding something open. That's what `return()` is for.

@predict js The loop stops at the second reading. Does the cleanup run?
function* sensor() {
  try {
    yield 18;
    yield 19;
    yield 20;
  } finally {
    console.log("sensor off");
  }
}
for (const t of sensor()) {
  console.log(t);
  if (t === 19) break;
}
console.log("done");
== output
18
19
sensor off
done
== why
`break` makes the loop call `return()` on the generator. That acts like a `return` at the paused `yield`, so the `finally` block runs before the loop is left. The reading 20 is never produced.
@end

## Delegating with yield*

`yield* something` yields every value of another iterable, one by one, before carrying on. That includes another call of the same generator, which makes generators good at walking nested data.

@code js Weigh a folder by file type
A folder is `{ name, children }` and a file is `{ name, size }`. Folders can sit inside folders to any depth.

Write a generator `files(folder)` that yields every file, in order. Then write `sizeByType(folder)`, returning a `Map` from the extension (the part after the last dot) to the total size. A name with no dot counts as `"other"`.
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
Calling `files(child)` alone runs nothing, as you saw earlier. `yield* files(child)` pulls its values through.
== hint
In `sizeByType`, loop over `files(folder)` and count with `totals.get(type) ?? 0`.
== why
The walking and the adding are separate. Another question, such as "which is the biggest file?", reuses `files` unchanged.
@end

@deep Values that arrive later
Some sources have to wait for each value, such as pages of results from a server. There is an **async generator** and a `for await...of` loop for that. They need `await`, so they're taught at the end of this unit.
@end

@ask
? When is a generator better than an array?
When the data is large, endless or slow to produce, or the caller may stop early. For a few dozen items an array is clearer, and you can index it and loop over it twice.
? Can I loop over a plain object at all?
Yes, by asking for an array first: `for (const [key, value] of Object.entries(menu))`.
? Can I ask an iterator how many values are left?
No. The protocol has only `next()`, and the source may not know itself. Counting means using the values up.
@end

@card What makes an object work with <code>for...of</code>? :: A <code>[Symbol.iterator]()</code> method that returns an object with <code>next()</code>, which returns <code>{ value, done }</code>.
@card What happens when you call a generator function? :: Nothing in the body runs. You get an iterator, and each <code>next()</code> runs to the following <code>yield</code>.
@card <code>for...in</code> or <code>for...of</code> on an array? :: <code>of</code> gives the values. <code>in</code> gives property names as strings.
@card Why can't you loop over a generator twice? :: It is its own iterator, so there's one position, and once finished it stays finished.
