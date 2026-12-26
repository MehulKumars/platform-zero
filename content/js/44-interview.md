---
title: Build the classics
goal: Build standard utilities yourself and defend the edge cases.
min: 30
needs: js/closures, js/this, js/prototypes, js/promises, js/maps-sets
---
Interviewers like to ask you to write something the language or a library already has. A first version takes three lines. The marks are in knowing what those three lines get wrong.

@rule The method, in order
1. Say the **contract**: what goes in, what comes out, and what happens when.
2. List the **edge cases**: empty, repeated, failing, called with `new`, called twice.
3. Write a check for each.
4. Then write code, and run the checks against each version.
@end

Say those steps out loud if someone is listening. They show how you think before there's any code.

@quiz You're asked to "write `Promise.all`". Which questions belong to the contract and are worth settling before any code? Choose all.
+ In what order do the results come back? | Yes. Input order and finishing order differ, and the choice shapes the whole function.
+ What should an empty list give? | Yes. It's the case a counting solution tends to miss.
+ What happens when one promise rejects? | Yes. Wait for the rest, or reject at once, is a real difference in behaviour.
- Which variable names does the interviewer prefer? | Names matter for reading, but they don't change what the function does.
@end

## bind

The contract of `myBind(fn, thisArg, ...preset)`: return a new function that calls `fn` with `thisArg` as `this`, the `preset` arguments first and the later ones after. Used with `new`, it must build a real instance of `fn`, ignoring `thisArg`.

@walk js Three versions, three holes
`new.target` is `undefined` in a plain call, and holds a function when the call used `new`.
== code
function v1(fn, t) { return (...later) => fn.apply(t, later); }
function v2(fn, t, ...preset) { return (...later) => fn.apply(t, [...preset, ...later]); }
function v3(fn, t, ...preset) {
  return function (...later) {
    return fn.apply(new.target ? this : t, [...preset, ...later]);
  };
}
function Tag(kind, text) { this.label = kind + ":" + text; }
Tag.prototype.show = function () { return this.label; };
const holder = {};
v1(Tag, holder, "bug")("ui");
console.log(holder.label);
try { new (v2(Tag, null, "bug"))("ui"); } catch (e) { console.log(e.name); }
const made = new (v3(Tag, null, "bug"))("ui");
console.log(made.label, made instanceof Tag, typeof made.show);
== step 1 10
Version 1 returns a function that sets `this` and passes the later arguments on.
== step 11 12
| ask: What is holder.label, after v1 was given "bug" as a preset? :: "ui:undefined" | "bug:ui" | "bug:undefined"
| out: ui:undefined
**Version 1 drops the preset arguments.** `"bug"` was never kept, so `"ui"` lands in `kind`.
== step 2 13
| out: TypeError
Version 2 fixes that, but returns an **arrow**. Arrows can't be used with `new`.
== step 3 14 15
| out: bug:ui false undefined
Version 3 is an ordinary function, so `new` works and `this` is the new object. But that object was linked to the **returned function's** prototype, not `Tag.prototype`. It isn't a `Tag` and has no `show`. A class would fare worse: `fn.apply` on a class throws.
@end

The missing tool is `Reflect.construct(fn, args, newTarget)`. It does what `new fn(...args)` does, and links the object to `newTarget.prototype`. So it works for classes and gets the prototype right.

@code js Finish myBind
Write the version that passes every check, including `new`.
== starter
function myBind(fn, thisArg, ...preset) {
  return (...later) => fn.apply(thisArg, [...preset, ...later]);
}
== solution
function myBind(fn, thisArg, ...preset) {
  return function bound(...later) {
    const args = [...preset, ...later];
    if (new.target) {
      return Reflect.construct(fn, args, new.target === bound ? fn : new.target);
    }
    return fn.apply(thisArg, args);
  };
}
== tests
function greet(a, b) { return this.name + a + b; }
const f = myBind(greet, { name: "Mo" }, "-");
check("this and both argument lists", f("!"), "Mo-!");
check("this can't be changed by the call", f.call({ name: "No" }, "?"), "Mo-?");
function Tag(kind, text) { this.label = kind + ":" + text; }
Tag.prototype.show = function () { return this.label; };
const holder = {};
const Bug = myBind(Tag, holder, "bug");
const made = new Bug("ui");
check("new makes a real Tag", made instanceof Tag);
check("with its methods and both arguments", made.show?.(), "bug:ui");
check("thisArg is left alone by new", holder, {});
class Point { constructor(x, y) { this.x = x; this.y = y; } }
check("works on a class", new (myBind(Point, null, 1))(2), { x: 1, y: 2 });
== wrong
function myBind(fn, thisArg, ...preset) {
  return function (...later) {
    return fn.apply(new.target ? this : thisArg, [...preset, ...later]);
  };
}
== hint
Return a `function`, not an arrow, and ask `new.target` which way you were called.
== hint
When `new.target` is set, return `Reflect.construct(fn, args, fn)`. Otherwise use `fn.apply`.
== why
Passing `fn` as the new target gives the object `fn.prototype`, which is what the built-in `bind` does. Two differences remain: `made instanceof Bug` is `false` here and `true` with real `bind`, and real bound functions have a `name` like `"bound Tag"` and a shorter `length`. Say so if asked.
@end

## debounce

The contract: calls to the new function wait until `ms` milliseconds pass without another call. Then `fn` runs **once**, with the latest arguments and `this`. `cancel()` drops a waiting call.

@walk js From broken to nearly right
== code
function v1(fn, ms) {
  return (x) => setTimeout(() => fn(x), ms);
}
function v2(fn, ms) {
  let timer;
  return (x) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(x), ms);
  };
}
const slow1 = v1((x) => console.log("v1", x), 20);
slow1("c");
slow1("ca");
await sleep(60);
const box = {
  id: "search",
  run: v2(function (x) { console.log(this?.id, x); }, 20),
};
box.run("c");
box.run("ca");
await sleep(60);
== step 12 13 14
| out: v1 c
| out: v1 ca
**Version 1 only delays.** Each call starts its own timer and none is stopped, so both run.
== step 7 8 19 20
| ask: box.run("c") then box.run("ca"), with version 2. What prints? :: one line: undefined ca | one line: search ca | two lines
| out: undefined ca
Version 2 clears the old timer, so one call survives. But the arrow ignores the `this` of `box.run(...)`, and `fn(x)` is a plain call, so `this` is lost. It also handles one argument only, and there's no way to cancel.
@end

@code js Debounce with cancel and flush
Add one thing interviewers often ask for next: `flush()` runs the waiting call right now. With nothing waiting, `flush` and `cancel` do nothing.
== starter
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
== solution
function debounce(fn, ms) {
  let timer;
  let waiting = null;
  function run() {
    clearTimeout(timer);
    if (waiting) {
      const { self, args } = waiting;
      waiting = null;
      fn.apply(self, args);
    }
  }
  function debounced(...args) {
    clearTimeout(timer);
    waiting = { self: this, args };
    timer = setTimeout(run, ms);
  }
  debounced.cancel = () => {
    clearTimeout(timer);
    waiting = null;
  };
  debounced.flush = run;
  return debounced;
}
== tests
const seen = [];
const d = debounce(function (a, b) { seen.push([this?.id, a, b]); }, 30);
const box = { id: "box", d };
box.d(1, 2);
box.d(3, 4);
await sleep(70);
check("one call, latest arguments, right this", seen, [["box", 3, 4]]);
seen.length = 0;
box.d(5, 6);
d.cancel?.();
await sleep(70);
check("cancel drops the call", seen, []);
box.d(7, 8);
d.flush?.();
check("flush runs it now", seen, [["box", 7, 8]]);
await sleep(70);
d.flush?.();
check("and only once", seen.length, 1);
== wrong
function debounce(fn, ms) {
  let timer, last;
  function debounced(...args) {
    clearTimeout(timer);
    last = () => fn.apply(this, args);
    timer = setTimeout(last, ms);
  }
  debounced.cancel = () => clearTimeout(timer);
  debounced.flush = () => { clearTimeout(timer); if (last) last(); };
  return debounced;
}
== hint
Return a `function` so you can read `this`. Keep the waiting call (its `this` and arguments) in a variable.
== hint
Write one `run` that takes the waiting call, sets the variable to `null`, then calls it. The timer and `flush` both use `run`.
== why
The variable is the single record of "something is waiting". Forgetting to empty it after running or cancelling is the usual bug: a later `flush` repeats an old call.
@end

## throttle

Debounce waits for quiet. **Throttle** runs at most once every `ms` while calls keep coming, which suits scrolling or a mouse move.

@walk js The last value goes missing
`performance.now()` gives the time in milliseconds.
== code
function v1(fn, ms) {
  let last = -Infinity;
  return (x) => {
    if (performance.now() - last >= ms) { last = performance.now(); fn(x); }
  };
}
function v2(fn, ms) {
  let timer = null, latest = null;
  function open() {
    timer = null;
    if (latest) { const x = latest; latest = null; run(x); }
  }
  function run(x) { fn(x); timer = setTimeout(open, ms); }
  return (x) => { if (timer) latest = x; else run(x); };
}
for (const make of [v1, v2]) {
  const move = make((x) => console.log(make.name, x), 30);
  move("10px");
  move("20px");
  move("30px");
  await sleep(100);
}
== step 4 18
| out: v1 10px
Version 1 runs the first call and notes the time.
== step 4 19 20
The next two come too soon and are **thrown away**. The page never learns that the mouse ended at `30px`.
== step 13 14 18
| out: v2 10px
Version 2 also runs the first call at once, and starts a timer that closes the gate.
== step 14 19 20
| latest = "30px"
Calls during the gap overwrite `latest`, so only the newest is kept.
== step 9 11
| ask: What happens when the 30 ms are up? :: it runs with "30px" | it runs with "20px" then "30px" | nothing
| out: v2 30px
| latest = null
The trailing call runs and starts a new gap. It still needs `this`, several arguments, `cancel`, and a check that works when the value is `0` or `""`, since `if (latest)` would skip those.
@end

## Promise.all

The contract: take any iterable. Fulfil with the results **in input order** once all have fulfilled, or reject with the first rejection. Plain values count as already fulfilled, and an empty input fulfils with `[]`.

@walk js Where does each result go?
`later(value, ms)` fulfils with `value` after `ms` milliseconds. The first is the slower one.
== code
const later = (v, ms) => new Promise((r) => setTimeout(r, ms, v));
function v1(list) {
  return new Promise((resolve) => {
    const out = [];
    for (const p of list) p.then((v) => { out.push(v); if (out.length === list.length) resolve(out); });
  });
}
function v2(list) {
  return new Promise((resolve) => {
    const out = [];
    list.forEach((p, i) => p.then((v) => { out[i] = v; if (out.length === list.length) resolve(out); }));
  });
}
console.log(await v1([later("slow", 30), later("fast", 10)]));
const early = await v2([later("slow", 30), later("fast", 10)]);
console.log([...early]);
await sleep(40);
console.log(early);
== step 5 14
| out: [ "fast", "slow" ]
**Version 1 pushes in finishing order.** The caller can no longer tell which result is which.
== step 11 15 16
| ask: Version 2 stores by index, and "fast" (index 1) arrives first. What is out.length then? :: 2 | 1 | 0
| out: [ undefined, "fast" ]
**Version 2 finishes too early.** Writing `out[1]` makes the length 2 although `out[0]` is still empty, so it resolves at once. The copy `[...early]` shows that moment.
== step 17 18
| out: [ "slow", "fast" ]
`early` is the very array version 2 keeps writing into. Look again a little later and it's complete, so a bug like this can pass a careless test.
@end

Rejecting is the other half. Every item gets the chance to reject the one promise you return, so check what a promise does when it's told more than once.

@predict js One promise, settled three times?
const p = new Promise((resolve, reject) => {
  reject("first");
  resolve("second");
  reject("third");
});
await p.then(
  (v) => console.log("fulfilled", v),
  (e) => console.log("rejected", e),
);
== options
rejected first
fulfilled second
rejected third
== output
rejected first
== why
A promise settles once. The later calls do nothing and raise no error. So `promiseAll` can hand the same `reject` to every item and not keep track of which failed first.
@end

@code js Count what's left
Write `promiseAll(input)` to the full contract.
== starter
function promiseAll(input) {
  return new Promise((resolve, reject) => {
    const out = [];
    input.forEach((p, i) => p.then((v) => {
      out[i] = v;
      if (out.length === input.length) resolve(out);
    }, reject));
  });
}
== solution
function promiseAll(input) {
  return new Promise((resolve, reject) => {
    const items = [...input];
    const out = new Array(items.length);
    let left = items.length;
    if (left === 0) resolve(out);
    items.forEach((item, i) => {
      Promise.resolve(item).then((value) => {
        out[i] = value;
        left--;
        if (left === 0) resolve(out);
      }, reject);
    });
  });
}
== tests
const later = (v, ms) => new Promise((r) => setTimeout(r, ms, v));
const within = (p) => Promise.race([p.then((v) => [...v], (e) => "rejected " + e), later("never settled", 150)]);
check("input order, even when the last one is first", await within(promiseAll([later("a", 30), later("b", 10)])), ["a", "b"]);
check("plain values are allowed", await within(promiseAll([1, later(2, 5), 3])), [1, 2, 3]);
check("empty input gives []", await within(promiseAll([])), []);
check("any iterable works", await within(promiseAll(new Set([4, 5]))), [4, 5]);
const start = performance.now();
const failing = new Promise((_, no) => setTimeout(no, 10, "boom"));
failing.catch(() => {});
check("rejects with the reason", await within(promiseAll([later(1, 100), failing])), "rejected boom");
check("without waiting for the others", performance.now() - start < 80);
== wrong
async function promiseAll(input) {
  const out = [];
  for (const item of input) out.push(await item);
  return out;
}
== wrong
function promiseAll(input) {
  return new Promise((resolve, reject) => {
    const items = [...input], out = [];
    let left = items.length;
    items.forEach((item, i) => Promise.resolve(item).then((v) => { out[i] = v; if (--left === 0) resolve(out); }, reject));
  });
}
== hint
Count how many are still pending, in a number of your own. `length` can't tell you that.
== hint
`Promise.resolve(item)` turns a plain value into a promise. For an empty input no callback ever runs, so resolve at once.
== why
A loop with `await` looks right and keeps the order, but it looks at the promises one at a time, so a late rejection waits behind slower items. `reject` can be passed to every `then`: a promise settles once, so later calls do nothing.
@end

## Deep clone

The contract: copy a value so that changing any part of the copy leaves the original alone. Decide which types you support and say so. `structuredClone` is the built-in one, and it drops class prototypes and refuses functions.

@walk js Two cheap tries
== code
const data = { when: new Date(0), tags: new Set(["a"]), note: undefined };
const v1 = (x) => JSON.parse(JSON.stringify(x));
console.log(typeof v1(data).when, v1(data).tags, "note" in v1(data));
function v2(x) {
  if (typeof x !== "object" || x === null) return x;
  const copy = Array.isArray(x) ? [] : {};
  for (const [k, value] of Object.entries(x)) copy[k] = v2(value);
  return copy;
}
console.log(v2(data).when, v2([[1], [2]]));
const me = { name: "Ola" };
me.self = me;
try { v2(me); } catch (e) { console.log(e.name); }
== step 2 3
| out: string {} false
**The JSON round trip** turns the date into text, the set into an empty object, and drops the `undefined` property.
== step 6 7 10
| out: {} [ [ 1 ], [ 2 ] ]
Recursion copies arrays and plain objects. But a `Date` has no keys of its own, so it comes out as `{}`.
== step 7 13
| ask: me.self points back at me. What does v2 do? :: recurses until the stack overflows | copies it once | returns me
| out: RangeError
To copy `me` it copies `me.self`, which is `me`, for ever. The cure is a `WeakMap` from each original to its copy, filled **before** you go inside.
@end

@code js Clone with types and cycles
Handle primitives and functions (returned as they are), arrays, `Date`, `Map`, `Set` and objects. An object keeps the prototype of the original. Something referenced twice is copied once.
== starter
function deepClone(value) {
  if (typeof value !== "object" || value === null) return value;
  const copy = Array.isArray(value) ? [] : {};
  for (const [k, v] of Object.entries(value)) copy[k] = deepClone(v);
  return copy;
}
== solution
function deepClone(value, seen = new WeakMap()) {
  if (typeof value !== "object" || value === null) return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value.getTime());
  let copy;
  if (value instanceof Map) copy = new Map();
  else if (value instanceof Set) copy = new Set();
  else if (Array.isArray(value)) copy = [];
  else copy = Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  if (value instanceof Map) {
    for (const [k, v] of value) copy.set(deepClone(k, seen), deepClone(v, seen));
  } else if (value instanceof Set) {
    for (const v of value) copy.add(deepClone(v, seen));
  } else {
    for (const k of Object.keys(value)) copy[k] = deepClone(value[k], seen);
  }
  return copy;
}
== tests
const source = { list: [{ n: 1 }], when: new Date(5), map: new Map([["k", { n: 2 }]]), set: new Set([3]), none: null, f: Math.max };
const c = deepClone(source);
c.list[0].n = 9;
c.map.get?.("k") && (c.map.get("k").n = 9);
check("nested parts are separate", [source.list[0].n, source.map.get("k").n], [1, 2]);
check("an array stays an array", Array.isArray(c.list));
check("a date stays a date", c.when instanceof Date && c.when.getTime() === 5 && c.when !== source.when);
check("maps and sets survive", c.map instanceof Map && c.set instanceof Set && c.set.has(3));
check("functions are shared", c.f === Math.max);
class Bag { size() { return 1; } }
check("the prototype is kept", deepClone(new Bag()) instanceof Bag);
const loop = { name: "x" };
loop.self = loop;
let looped;
try { looped = deepClone(loop); } catch (e) { looped = e.name; }
check("a cycle points at the copy", looped !== loop && looped.self === looped);
const shared = { n: 1 };
const twice = deepClone([shared, shared]);
check("shared stays shared", twice[0] === twice[1] && twice[0] !== shared);
== wrong
function deepClone(value, seen = new WeakMap()) {
  if (typeof value !== "object" || value === null) return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value.getTime());
  let copy;
  if (value instanceof Map) copy = new Map([...value].map(([k, v]) => [deepClone(k, seen), deepClone(v, seen)]));
  else if (value instanceof Set) copy = new Set([...value].map((v) => deepClone(v, seen)));
  else {
    copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
    for (const k of Object.keys(value)) copy[k] = deepClone(value[k], seen);
  }
  seen.set(value, copy);
  return copy;
}
== hint
Make the **empty** copy first, record it in the `WeakMap`, and only then fill it. A cycle then finds the record.
== hint
`Object.create(Object.getPrototypeOf(value))` makes an empty object with the same prototype.
== why
Recording after filling is too late: the recursion goes round the cycle before the record exists. What this still misses is worth saying: symbol keys, getters (they become plain values), private fields and types such as `RegExp`.
@end

## Event emitter

The contract of `createEmitter()`: `on(name, fn)` adds a listener, `off(name, fn)` removes it, `once(name, fn)` adds one that runs a single time, and `emit(name, ...args)` calls the listeners in the order they were added.

@walk js A listener gets skipped
`splice(i, 1)` removes the item at index `i` and moves the later ones down.
== code
const list = [];
const off = (fn) => list.splice(list.indexOf(fn), 1);
const emit = () => { for (const fn of list) fn(); };
function first() { console.log("first"); off(first); }
function second() { console.log("second"); }
list.push(first, second);
emit();
off(first);
console.log(list.length);
== step 6 7
| list = [first, second]
The loop starts at index 0.
== step 4
| out: first
| list = [second]
`first` removes itself, as a once-only listener does. `second` slides down to index 0.
== step 3
| ask: The loop now moves to index 1. Does second run this time? :: no, there's nothing at index 1 | yes
**It's skipped.** The fix is to loop over a copy: `for (const fn of [...list])`.
== step 8 9
| out: 0
A second bug. `first` is gone, so `indexOf` gives `-1`, and `splice(-1, 1)` removes the **last** item. `second` is lost. Check for `-1`.
@end

@code js The whole emitter
Also: `off` works with the function you passed to `once`, a once listener can't run twice even if it emits the same event again, and any event name is allowed, `"constructor"` included.
== starter
function createEmitter() {
  const events = {};
  return {
    on(name, fn) { (events[name] ||= []).push(fn); },
    off(name, fn) { events[name].splice(events[name].indexOf(fn), 1); },
    once(name, fn) {
      const wrapper = (...args) => { fn(...args); this.off(name, wrapper); };
      this.on(name, wrapper);
    },
    emit(name, ...args) { for (const fn of events[name] || []) fn(...args); },
  };
}
== solution
function createEmitter() {
  const events = new Map();
  function off(name, fn) {
    const list = events.get(name) ?? [];
    const i = list.findIndex((entry) => entry.fn === fn);
    if (i !== -1) list.splice(i, 1);
  }
  function add(name, fn, once) {
    if (!events.has(name)) events.set(name, []);
    events.get(name).push({ fn, once });
  }
  return {
    on: (name, fn) => add(name, fn, false),
    once: (name, fn) => add(name, fn, true),
    off,
    emit(name, ...args) {
      for (const entry of [...(events.get(name) ?? [])]) {
        if (entry.once) off(name, entry.fn);
        entry.fn(...args);
      }
    },
  };
}
== tests
const e = createEmitter();
const log = [];
const a = (x) => log.push("a" + x), b = (x) => log.push("b" + x);
e.once("go", a);
e.on("go", b);
e.emit("go", 1);
e.emit("go", 2);
check("once runs once and skips nobody", log, ["a1", "b1", "b2"]);
log.length = 0;
e.off("go", a);
e.off("nothing", a);
e.emit("go", 3);
check("removing what isn't there removes nothing", log, ["b3"]);
log.length = 0;
e.once("go", a);
e.off("go", a);
e.emit("go", 4);
check("off cancels a once", log, ["b4"]);
let runs = 0;
e.once("again", () => { runs++; if (runs < 3) e.emit("again"); });
e.emit("again");
check("once, even when it emits itself", runs, 1);
let ok = 0;
try { e.on("constructor", () => ok++); e.emit("constructor"); } catch {}
check("any event name works", ok, 1);
== wrong
function createEmitter() {
  const events = new Map();
  const off = (name, fn) => { const list = events.get(name) ?? []; const i = list.indexOf(fn); if (i !== -1) list.splice(i, 1); };
  const on = (name, fn) => { if (!events.has(name)) events.set(name, []); events.get(name).push(fn); };
  return {
    on, off,
    once(name, fn) { const w = (...a) => { off(name, w); fn(...a); }; on(name, w); },
    emit(name, ...args) { for (const fn of [...(events.get(name) ?? [])]) fn(...args); },
  };
}
== hint
Loop over a copy of the list, and ignore an `indexOf` of `-1`. Use a `Map` for the event names.
== hint
If `once` adds a wrapper, `off(name, fn)` can't find it. Store `{ fn, once }` records, and remove a once record **before** calling it.
== why
Keeping the original function in the record means `off` needs no special case. Removing before calling means a nested `emit` no longer sees the listener.
@end

@deep Edges a sharp interviewer may push on
`Promise.all` in the language also accepts "thenables", any object with a `then` method, and `Promise.resolve` covers that for you. A clone of data parsed from a stranger may contain a key named `__proto__`, and assigning it changes the copy's prototype. `Object.defineProperty` avoids that. An emitter in a long-running program should let you see how many listeners it holds, since a forgotten `off` is a memory leak.
@end

@ask
? Should I use these in real code?
Use the built-ins: `bind`, `Promise.all`, `structuredClone`. For debounce and throttle, a well-tested library handles more cases than yours will. You write them to learn what they promise.
? What if I get stuck in an interview?
Say the contract and write the simplest version. Then name a case it fails. Finding your own bug out loud counts for more than a silent perfect answer.
@end

@card What must <code>new</code> on a bound function do? :: Build a real instance of the original function, ignoring the bound <code>this</code> and keeping the preset arguments.
@card How does <code>Promise.all</code> know it's finished? :: It counts the items still pending. The array's length can't tell, and results go in by index.
@card When do you record a copy in the <code>seen</code> map of a deep clone? :: Before copying its contents, so a cycle finds it.
@card Why does an emitter loop over a copy of its listeners? :: A listener may remove one during the loop, which shifts the list and skips another.
