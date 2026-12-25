---
title: Promises
goal: Create promises, chain them, and know where a failure ends up.
min: 30
---
When you have to wait for something, one way is to hand over a callback. That works for one step. For three steps that depend on each other, it looks like this:

```js
findUser(id, (err, user) => {
  if (err) return showError(err);
  findOrders(user, (err, orders) => {
    if (err) return showError(err);
    makeInvoice(orders, (err, invoice) => {
      if (err) return showError(err);
      send(invoice);
    });
  });
});
```

Every step moves further right and repeats the error check. None of these functions can `return` the result to you, because it doesn't exist yet when they return.

A **promise** is an object that stands for a result that isn't there yet. A function can return it at once, and you say on it what should happen later.

@rule The life of a promise
1. A new promise is **pending**: no result yet.
2. It can become **fulfilled**, with a value, or **rejected**, with a reason (normally an `Error`). Either way it's then called **settled**.
3. It settles **once**. After that, its state and value never change.
4. `new Promise(fn)` calls `fn` **immediately**, while the promise is being made. `fn` is called the **executor**, and gets two functions, `resolve` and `reject`.
5. `resolve(value)` fulfils the promise. If `value` is itself a promise, this one follows it: it waits, then ends the same way.
6. `reject(reason)`, or an error thrown inside the executor, rejects it.
7. `promise.then(f)` asks for `f(value)` to be called after fulfilment. The call is always queued as a **microtask**, even if the promise settled long ago.
@end

@predict js Which line prints when?
console.log("before");
const ticket = new Promise((resolve) => {
  console.log("in the executor");
  resolve("42");
});
ticket.then((n) => console.log("ticket", n));
console.log("after");
await sleep(5); // only keeps the Run button waiting
== options
before\nafter\nin the executor\nticket 42
before\nin the executor\nticket 42\nafter
before\nin the executor\nafter\nticket 42
== output
before
in the executor
after
ticket 42
== why
The executor runs as part of `new Promise`, so it isn't delayed at all. The `then` callback is delayed, although the promise was already fulfilled: it goes to the microtask queue and waits for the current code to end.
@end

Now one that really waits. Follow where each callback sits.

@walk js Waiting for soup
== code
console.log("asking");
const order = new Promise((resolve) => {
  console.log("cooking");
  setTimeout(() => resolve("soup"), 10);
});
order.then((dish) => console.log("got " + dish));
console.log("still here");
await sleep(30);
== step 1
| row Call stack: script
| row Microtasks:
| row Tasks:
| out: asking
The script is running and both queues are empty.
== step 3
| row Call stack: script | executor
| order = pending
| out: cooking
`new Promise` calls the executor straight away, on top of the script.
== step 4
| row Call stack: script | executor
The executor starts a timer and returns. Nobody has called `resolve`, so `order` stays pending.
== step 6
| row Call stack: script
`then` stores the callback **on the promise**. It isn't in any queue, because there's nothing to give it yet.
== step 7
| out: still here
The script doesn't wait. It reaches its end (the last line only keeps the Run button busy).
== step 4
| row Call stack: timer callback
| order = fulfilled with "soup"
| row Microtasks: got-dish callback
| ask: The timer calls resolve. Does "got soup" print during that call? :: No, the callback is queued | Yes, resolve calls it directly
10 ms later the timer's task runs. `resolve` settles the promise, and that moves the stored callback into the microtask queue.
== step 6
| row Call stack: got-dish callback
| row Microtasks:
| out: got soup
The timer callback returns, the stack is empty, and the microtask runs.
@end

Wrapping a timer this way is so common that you should be able to write it from memory.

@code js A wait you can chain
Write `wait(ms)`. It returns a promise that fulfils after `ms` milliseconds.
== starter
function wait(ms) {
}
== solution
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
== tests
const p = wait(40);
check("it returns a promise", p instanceof Promise, true);
let done = false;
p?.then(() => (done = true));
await sleep(10);
check("not fulfilled too early", done, false);
await sleep(70);
check("fulfilled after the wait", done, true);
== wrong
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve(), ms));
}
== hint
Return a `new Promise`. Which of its two functions should the timer call?
== hint
Pass `resolve` itself to `setTimeout`, without calling it.
== why
`resolve()` with brackets would call it immediately and give `setTimeout` the result, `undefined`. Passing `resolve` hands over the function to be called later.
@end

@predict js Three attempts to settle one promise.
const p = new Promise((resolve, reject) => {
  resolve("first");
  reject(new Error("second"));
  resolve("third");
  console.log("still running");
});
p.then((v) => console.log("ok", v), (e) => console.log("failed", e.message));
await sleep(5);
== output
still running
ok first
== why
Only the first call counts, and the later ones are ignored without any error. `resolve` also doesn't stop the function the way `return` would. The second argument of `then` is the callback for rejection.
@end

## Chaining

The part that replaces the nesting is this: `then` **returns a new promise**, and your callback decides how that new one ends.

@rule What then, catch and finally return
Each returns a new promise. For `p.then(onOk, onFail)`, one of the two callbacks runs, depending on how `p` settled.

| The callback that ran | The new promise |
|---|---|
| returns an ordinary value | fulfils with that value |
| returns nothing | fulfils with `undefined` |
| returns a promise | waits for it and ends the same way |
| throws | rejects with what was thrown |
| there's no callback for this outcome | ends exactly like `p` |

- `p.catch(f)` is `p.then(undefined, f)`.
- `p.finally(f)` runs `f` either way, with no argument, and then ends like `p`. The value `f` returns is ignored, though a returned promise is waited for. If `f` throws, or that promise rejects, the error takes over.
@end

The last row of the table is why an error travels down a chain: every `then` with no failure callback passes the rejection on. A `catch` that returns normally gives a **fulfilled** promise, so the chain carries on after it.

@walk js Values going down a chain
== code
Promise.resolve(4)
  .then((n) => n * 10)
  .then((n) => { throw new Error("too big: " + n); })
  .then((n) => console.log("skipped", n))
  .catch((err) => { console.log(err.message); return 0; })
  .then((n) => console.log("carry on with", n));
await sleep(10);
== step 1
| row Call stack: script
| row Microtasks: times ten
| row Tasks:
`Promise.resolve(4)` makes an already fulfilled promise, so the first callback is queued at once.
== step 2 3 4 5 6
The script attaches all the other callbacks now, to promises that are still pending. None of them is queued yet.
== step 2
| row Call stack: times ten
| row Microtasks: thrower
| n = 40
The callback returns 40. That fulfils the promise made by this `then`, which queues the next callback.
== step 3
| row Call stack: thrower
| row Microtasks: pass-through
The throw doesn't crash anything. It rejects the promise made by this `then`.
== step 4
| row Call stack:
| row Microtasks: catch handler
| n gone
This `then` has no failure callback, so its promise rejects with the same error. `"skipped"` is never printed.
== step 5
| row Call stack: catch handler
| row Microtasks: last then
| out: too big: 40
| ask: What will the last then receive? :: 0 | the error | 40
`catch` handles the error and returns 0.
== step 6
| row Call stack: last then
| row Microtasks:
| out: carry on with 0
The `catch` returned normally, so the chain is healthy again.
@end

@predict js Follow the value from link to link.
Promise.resolve("a")
  .then((s) => s + "b")
  .then((s) => { s + "c"; })
  .then((s) => {
    console.log(s);
    return new Promise((r) => setTimeout(() => r("d"), 10));
  })
  .then((s) => {
    console.log(s);
    throw new Error("e");
  })
  .catch((err) => { console.log(err.message); return "f"; })
  .finally(() => "g")
  .then((s) => console.log(s));
await sleep(40);
== output
undefined
d
e
f
== why
The second callback has braces and no `return`, so it hands on `undefined`. The third returns a promise, so the chain waits 10 ms and passes on `"d"`. The throw goes to `catch`, which returns `"f"`. `finally` ignores its own `"g"` and lets `"f"` through.
@end

The second link in that puzzle shows the most common promise bug. With a promise inside, a missing `return` does more damage than a lost value.

@spot js The shop marks orders "paid" before the card is charged, and a declined card shows no error. Which line causes it?
== code
function pay(order) {
  return checkStock(order)  ~~ The chain is returned, so the caller can wait for it.
    .then(() => {
      chargeCard(order);  //!!
    })
    .then(() => markPaid(order))  ~~ Right place, as long as the step before is waited for.
    .catch((err) => showError(err));  ~~ It can only catch what's part of this chain.
}
== why
`chargeCard` returns a promise, and the callback throws it away. The callback returns `undefined`, so the chain goes straight on. The charge is now **floating**: nothing waits for it and nothing catches its failure. Write `return chargeCard(order);`.
@end

If a promise is rejected and nothing in any chain handles it, it's an **unhandled rejection**. A browser reports it in the console. Node, since version 15, stops the program by default. So end a chain with `catch`, or return it to a caller who will.

@why Why a promise is a value
With callbacks, you give your next step away to the function that does the work, and trust it to call you once, with the error in the right place. A promise turns that round. The function hands **you** an object, and you keep control: it settles once, callbacks always run later, and errors travel to one handler.

Since it's a value, you can also return it, store it in an array, or attach two different callbacks to it. Promises became part of the language in 2015.
@end

## Turning callbacks into promises

Plenty of older code takes a callback of the form `(err, value)`. You can wrap such a function once and chain it from then on. This is often called **promisifying**.

@code js Promisify
Write `promisify(fn)`. `fn` takes some arguments and then a callback, which it calls as `callback(err, value)`, with `err` set to `null` on success. Return a function that takes the same arguments without the callback and returns a promise.
== starter
function promisify(fn) {
  return (...args) => {
    return fn(...args);
  };
}
== solution
function promisify(fn) {
  return (...args) =>
    new Promise((resolve, reject) => {
      fn(...args, (err, value) => {
        if (err) reject(err);
        else resolve(value);
      });
    });
}
== tests
const add = (a, b, cb) => setTimeout(() => cb?.(null, a + b), 5);
const broken = (cb) => setTimeout(() => cb?.(new Error("disk full")), 5);
const sum = promisify(add)(2, 3);
check("returns a promise", sum instanceof Promise, true);
check("fulfils with the value", await sum, 5);
let message = "";
try { await promisify(broken)(); } catch (e) { message = e.message; }
check("rejects with the error", message, "disk full");
check("zero is a fine result", await promisify((cb) => cb?.(null, 0))(), 0);
== wrong
function promisify(fn) {
  return (...args) =>
    new Promise((resolve, reject) => {
      fn(...args, (err, value) => {
        resolve(value);
        if (err) reject(err);
      });
    });
}
== hint
Return a function that returns `new Promise(...)`. Call `fn` inside the executor.
== hint
Pass `fn` your arguments plus one more: your own callback, which calls either `reject` or `resolve`.
== why
`new Promise` is the right tool here, at the edge where a callback API meets your code. If you called `resolve` before checking `err`, the error would be thrown away, because a promise settles only once.
@end

@quiz `getUser(id)` already returns a promise. Which is the best way to write a function that gives a promise of the user's name?
- `return new Promise((resolve) => getUser(id).then((u) => resolve(u.name)));` | If `getUser` fails, nothing calls `reject`. The outer promise stays pending for ever.
+ `return getUser(id).then((u) => u.name);` | `then` already makes the promise you want, and passes failures on.
- `getUser(id).then((u) => u.name);` | Without `return` the function gives back `undefined`.
- `return getUser(id).name;` | A promise has no `name` property. The user isn't there yet.
@end

A promise has no time limit of its own. If a server never answers, it stays pending, so you add the limit yourself.

@code js Give up after a while
Write `timeout(promise, ms)`. The promise it returns ends the same way as `promise`, if that settles within `ms` milliseconds. Otherwise it rejects with `new Error("timed out")`.
== starter
function timeout(promise, ms) {
  return promise;
}
== solution
function timeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timed out")), ms);
    promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}
== tests
const later = (value, ms) => new Promise((r) => setTimeout(() => r(value), ms));
const failLater = (text, ms) => new Promise((_, j) => setTimeout(() => j(new Error(text)), ms));
check("a quick result comes through", await timeout(later("ok", 5), 60), "ok");
let message = "";
try { await timeout(later("late", 90), 20); } catch (e) { message = e.message; }
check("a slow one is rejected", message, "timed out");
try { await timeout(failLater("no network", 5), 60); } catch (e) { message = e.message; }
check("its own failure comes through", message, "no network");
== wrong
function timeout(promise, ms) {
  return new Promise((resolve, reject) => {
    setTimeout(() => resolve("timed out"), ms);
    promise.then(resolve, reject);
  });
}
== hint
You need a promise that two different things can settle: the timer and the original promise.
== hint
Inside `new Promise`, start a timer that calls `reject`, and pass `resolve` and `reject` to `promise.then`.
== why
Whichever settles it first wins, and the other call is ignored. Clearing the timer afterwards stops it from keeping a Node program alive. Note that giving up doesn't stop the original work. It goes on, and its result is ignored.
@end

@predict js Everything at once. Keep a microtask row and a task row on paper.
console.log("A");
const p = new Promise((resolve) => {
  console.log("B");
  resolve("C");
  console.log("D");
});
setTimeout(() => console.log("E"), 0);
p.then((v) => {
  console.log(v);
  queueMicrotask(() => console.log("F"));
}).then(() => console.log("G"));
Promise.resolve().then(() => console.log("H"));
console.log("I");
await sleep(20);
== output
A
B
D
I
C
H
F
G
E
== why
The script prints `A B D I`. Two callbacks are already queued, in the order they were attached. `G` can't be queued until the callback before it has finished, so it lands behind `F`. The timer is a task and goes last.
== step 14
| row Call stack: script
| row Microtasks: prints C | prints H
| row Tasks: prints E
| out: A
| out: B
| out: D
| out: I
`G` isn't in the queue: it waits on a promise that's still pending.
== step 9
| row Call stack: microtask
| row Microtasks: prints H | prints F
| out: C
The callback queues `F`. It hasn't returned yet.
== step 11
| row Microtasks: prints H | prints F | prints G
When it returns, the promise from that `then` fulfils, and `G` joins the queue.
== step 13
| row Microtasks: prints F | prints G
| out: H
`H` was queued by the script, before `F` existed.
== step 10
| row Microtasks: prints G
| out: F
Next in line.
== step 11
| row Microtasks:
| out: G
The microtask queue is now empty.
== step 7
| row Call stack: timer
| row Tasks:
| out: E
Only now does the loop take the next task.
@end

@deep A returned promise takes two extra turns
When a `then` callback returns a promise, the outer promise can't copy the result at once. The language first queues a microtask that calls `then` on the returned promise, and the result then arrives in another one. So the next link runs a couple of microtasks later than after a plain value. This matters only if two separate chains race each other. Code that depends on that order is fragile, so chain the steps you need in sequence.
@end

@ask
? Can I read the value out of a promise directly?
No. There's no property to read. You attach a callback with `then`, or use `await`, which is the next lesson.
? If I attach `then` after the promise settled, is the value lost?
No. A settled promise keeps its value, and your callback is queued right away.
? Does rejecting a promise stop the work behind it?
No. A promise only reports an outcome. Stopping the work needs a way to cancel it, which comes in the next lesson.
@end

@card When does the function given to <code>new Promise</code> run? :: Immediately, while the promise is being made. The <code>then</code> callbacks run later, as microtasks.
@card What does the promise from <code>then</code> do when the callback returns a promise? :: It waits for that promise and ends the same way.
@card What happens to the chain after a <code>catch</code> that returns normally? :: It carries on fulfilled, with what <code>catch</code> returned.
