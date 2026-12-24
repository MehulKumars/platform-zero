---
title: Functions and closures
goal: Explain what a function remembers, and use that on purpose.
min: 10
---
@predict js
function counter() {
  let n = 0;
  return () => ++n;
}
const a = counter();
const b = counter();
console.log(a(), a(), b());
== output
1 2 1
== why
The inner function keeps hold of the `n` from the call that created it. Each call to `counter()` makes a new, private `n`. That memory is called a **closure**.
@end

There are two ways to write a function. For now, treat them as the same.

```js
function add(a, b) { return a + b; }
const add2 = (a, b) => a + b;        // no braces: returns the expression
const make = () => ({ ok: true });   // wrap an object in ( )
```

@code js Run it only once
Write `once(fn)`. It returns a function that calls `fn` the first time and gives back that same first answer on every later call.
== starter
function once(fn) {
  return (...args) => fn(...args);
}
== solution
function once(fn) {
  let done = false;
  let result;
  return (...args) => {
    if (!done) {
      done = true;
      result = fn(...args);
    }
    return result;
  };
}
== tests
let calls = 0;
const f = once((x) => { calls++; return x * 2; });
check("first call", f(5), 10);
check("later calls repeat the first answer", f(100), 10);
check("fn ran once", calls, 1);
let u = 0;
const g = once(() => { u++; });
g(); g();
check("works when fn returns undefined", u, 1);
== wrong
function once(fn) {
  let result;
  return (...args) => {
    if (result === undefined) result = fn(...args);
    return result;
  };
}
== hint
The returned function needs to remember two things: whether it has run, and what the answer was.
== hint
Don't use "result is undefined" to mean "hasn't run". Some functions really do return `undefined`.
== why
`...args` gathers all arguments into an array, and spreads them out again in the call. This shape, a function that wraps a function, is also how middleware and React hooks work.
@end

@predict js
const jobs = [];
for (var i = 0; i < 3; i++) jobs.push(() => i);
console.log(jobs.map((f) => f()));
const good = [];
for (let j = 0; j < 3; j++) good.push(() => j);
console.log(good.map((f) => f()));
== output
[ 3, 3, 3 ]
[ 0, 1, 2 ]
== why
`var` makes one `i` for the whole loop, so every function sees its final value. `let` makes a fresh `j` each round. This is the best reason to forget that `var` exists.
@end

@quiz What does `this` mean inside an arrow function?
+ Whatever `this` was where the arrow function was written | Right. Arrow functions don't have their own `this`, which is why they work well as callbacks inside methods.
- The object before the dot when it's called | That's how `function` works. Arrows ignore it.
- Always the global object | No, although an arrow at the top of a module gets `undefined`.

@end

@code js Fix the lost `this`
`tick` should add one to `this.seconds`, but calling it through `run` breaks it. Fix the `Timer` class without changing `run`.
== starter
const run = (fn) => fn();

class Timer {
  seconds = 0;
  tick() {
    this.seconds++;
  }
  start() {
    run(this.tick);
  }
}
== solution
const run = (fn) => fn();

class Timer {
  seconds = 0;
  tick() {
    this.seconds++;
  }
  start() {
    run(() => this.tick());
  }
}
== tests
const t = new Timer();
t.start(); t.start();
check("counted twice", t.seconds, 2);
check("run is unchanged", src.includes("const run = (fn) => fn();"), true);
== hint
`this.tick` hands over the bare function. By the time `run` calls it, there's no object before the dot.
== hint
Hand over a small arrow function that makes the call properly.
== why
`this.tick.bind(this)` works too. The rule: `this` is decided by **how** a normal function is called, not where it was written.
@end

@ask
? What are closures for in real code?
Private state, callbacks that need context, functions built from settings, caching. If you've used React, `useState` depends on them.
? Do closures leak memory?
They keep what they mention alive for as long as they live. A listener you never remove keeps everything it can see.
@end

@card What is a closure? :: A function together with the variables it can still see from where it was created, even after that outer function has finished.
@card When is <code>this</code> lost? :: When you pass a method as a bare function (<code>run(obj.tick)</code>). Wrap it: <code>() =&gt; obj.tick()</code>.
