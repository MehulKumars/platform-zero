---
title: Promises
goal: Create promises, chain them, and know where a failure ends up.
min: 20
v: 2
needs: js/event-loop
---
A food app asks for your account over the network. The answer takes a moment. A first idea is to return it from the function that asks.

@predict js The answer arrives after 10 ms. What prints?
function findUser() {
  setTimeout(() => {
    return "Priya";
  }, 10);
}
const user = findUser();
console.log(user);
== options
Priya
undefined
== output
undefined
== why
`findUser` starts a timer and returns straight away, with nothing. The `return` inside belongs to the timer's callback, and nobody receives it. The name doesn't exist yet when `findUser` returns.
@end

So the old way is to pass a **callback**, a function to be called when the answer is ready. Here `err` holds the failure, if there was one.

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

@pic Each step sits inside the last
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="440" height="180" rx="8"/>
  <text class="start" x="24" y="38">find the user</text>
  <rect class="box" x="60" y="52" width="376" height="124" rx="8"/>
  <text class="start" x="74" y="80">find their orders</text>
  <rect class="box" x="110" y="94" width="312" height="68" rx="8"/>
  <text class="start" x="124" y="122">make the invoice</text>
  <text class="start soft" x="124" y="148">send it</text>
</svg>
== alt
Three boxes inside one another, each step living inside the one before it.
@end

## A promise stands in for a result

A **promise** is an object that stands for a result that isn't there yet. A function can return it at once, and you say on it what should happen later.

@word ~promise, promises :: An object standing for a result that's still to come, which later succeeds or fails.

@pic A promise ends one way, once
<svg viewBox="0 0 460 170">
  <rect class="mark" x="10" y="55" width="130" height="60" rx="12"/>
  <text x="75" y="91">pending</text>
  <rect class="good" x="300" y="12" width="150" height="60" rx="12"/>
  <text x="375" y="42">fulfilled</text>
  <text class="soft" x="375" y="62">with a value</text>
  <rect class="bad" x="300" y="98" width="150" height="60" rx="12"/>
  <text x="375" y="128">rejected</text>
  <text class="soft" x="375" y="148">with a reason</text>
  <path class="open" d="M144 72L286 47M144 98L286 126"/>
  <path class="solid" d="M298 44l-14 -5l3 15zM298 128l-11 -10l-3 15z"/>
</svg>
== alt
A pending promise can become fulfilled with a value, or rejected with a reason. There's no way back.
@end

Once it's fulfilled or rejected it's **settled**, and it never changes again. A reason is normally an `Error`.

### Making one

@anatomy js A promise for a soup order
const order = new Promise((resolve, reject) => {
  setTimeout(() => resolve("soup"), 10);
});
== part new Promise :: Make it | It starts out pending.
== part resolve :: Succeed | Call it with the value.
== part reject :: Fail | Call it with the reason.
== part setTimeout :: The slow work | Stands in for a real wait.
@end

The function you hand to `new Promise` is the **executor**. It runs **at once**, while the promise is being made.

@predict js Which line prints when?
console.log("before");
const ticket = new Promise((resolve) => {
  console.log("in the executor");
  resolve("42");
});
ticket.then((n) => console.log("ticket", n));
console.log("after");
await sleep(5);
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
The executor runs as part of `new Promise`. The `.then` callback is delayed, although the promise was already fulfilled: it goes to the microtask queue and waits for the current code to end.
@end

## then waits its turn

`promise.then(f)` asks for `f(value)` to be called after fulfilment. The call is always queued as a **microtask**. (The last line below only keeps **Run** waiting.)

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
`new Promise` calls the executor straight away.
== step 6
| row Call stack: script
`then` stores the callback **on the promise**. It isn't in any queue, because there's no value to give it yet.
== step 7
| out: still here
The script doesn't wait. It runs to its end.
== step 4
| row Call stack: timer callback
| order = fulfilled with "soup"
| row Microtasks: got-dish callback
| ask: The timer calls resolve. Does "got soup" print during that call? :: No, the callback is queued | Yes, resolve calls it directly
10 ms later `resolve` settles the promise, which moves the stored callback into the microtask queue.
== step 6
| row Call stack: got-dish callback
| row Microtasks:
| out: got soup
The timer callback returns, and the microtask runs.
@end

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

## A chain passes values along

`then` **returns a new promise**, and your callback decides how that one ends. That's why the steps can sit under each other instead of inside each other.

@rule How the new promise ends
| Your callback | The new promise |
|---|---|
| returns a value | fulfils with it |
| returns nothing | fulfils with `undefined` |
| returns a promise | waits and ends the same way |
| throws | rejects with what was thrown |
| isn't there for this outcome | ends like the old one |
@end

`p.catch(f)` is `p.then(undefined, f)`. It handles rejection.

@walk js Values going down a chain
`Promise.resolve(4)` makes a promise that's already fulfilled with 4.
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
The first callback is queued at once. The script attaches the others to promises that are still pending.
== step 2
| row Call stack: times ten
| row Microtasks: thrower
| n = 40
It returns 40, which fulfils this `then`'s promise and queues the next callback.
== step 3
| row Call stack: thrower
| row Microtasks: pass-through
The throw crashes nothing. It rejects this `then`'s promise.
== step 4
| row Call stack:
| row Microtasks: catch handler
| n gone
No failure callback here, so the same error passes on. `"skipped"` never prints.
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
`catch` returned normally, so the chain is healthy again.
@end

### The missing return

The most common promise bug is a step that starts more work and forgets to hand its promise on.

@spot js The shop marks orders "paid" before the card is charged, and a declined card shows no error. Which line causes it? `pay` calls `checkStock`, then `chargeCard`, then `markPaid`.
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
`chargeCard` returns a promise, and the callback throws it away. The callback returns `undefined`, so the chain goes straight on. The charge is **floating**: nothing waits for it or catches its failure. Write `return chargeCard(order);`.
@end

## Where failures end up

A rejection travels down the chain, skipping every `then` that has no failure callback, until a `catch` takes it.

@pic A rejection skips to the catch
<svg viewBox="0 0 460 170">
  <rect class="bad" x="10" y="60" width="90" height="46" rx="8"/>
  <text x="55" y="89">throws</text>
  <rect class="box" x="130" y="60" width="90" height="46" rx="8"/>
  <text x="175" y="89">then</text>
  <rect class="box" x="250" y="60" width="90" height="46" rx="8"/>
  <text x="295" y="89">then</text>
  <rect class="good" x="370" y="60" width="80" height="46" rx="8"/>
  <text x="410" y="89">catch</text>
  <path class="open" d="M55 56C110 0 350 0 402 46"/>
  <path class="solid" d="M410 58l-15 -7l10 -10z"/>
  <text class="soft" x="232" y="148">both are skipped</text>
</svg>
== alt
An error thrown in the first step jumps over two then steps and lands in the catch.
@end

If nothing anywhere handles a rejection, it's an **unhandled rejection**. A browser reports it in the console. Node, since version 15, stops the program by default. So end a chain with `catch`, or return it to a caller who will.

A promise also settles only once. After `resolve("first")`, a later `reject` is ignored without any error.

@quiz `getUser(id)` already returns a promise. Which is the best way to write a function that gives a promise of the user's name?
- `return new Promise((resolve) => getUser(id).then((u) => resolve(u.name)));` | If `getUser` fails, nothing calls `reject`. The outer promise stays pending for ever.
+ `return getUser(id).then((u) => u.name);` | `then` already makes the promise you want, and passes failures on.
- `getUser(id).then((u) => u.name);` | Without `return` the function gives back `undefined`.
- `return getUser(id).name;` | A promise has no `name` property. The user isn't there yet.

@end

`p.finally(f)` runs `f` however `p` ends, with no argument, and then passes on what `p` had. It's for cleanup. If `f` itself fails, that failure takes over.

## Wrapping old code, adding limits

Older code takes a callback called as `(err, value)`. You can wrap it once and chain it from then on. This is called **promisifying**.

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
`new Promise` is the right tool here, at the edge where a callback meets your code. If you called `resolve` before checking `err`, the error would be thrown away, because a promise settles only once.
@end

A promise has no time limit of its own. If the other side never answers, it stays pending, so you add the limit yourself.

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
Whichever settles it first wins, and the other call is ignored. Giving up doesn't stop the original work. It goes on, and its result is ignored.
@end

@why Why a promise is a value
With callbacks, you give your next step away to the function doing the work, and trust it to call you once.

A promise turns that round. The function hands **you** an object: it settles once, callbacks always run later, and errors travel to one handler. You can return it, keep it in an array or attach two callbacks to it. Promises joined the language in 2015.
@end

@deep A returned promise takes two extra turns
When a `then` callback returns a promise, the outer one can't copy the result at once. The language first queues a microtask that calls `then` on the returned promise, and the result arrives in another.

So the next link runs a couple of microtasks later than after a plain value. This matters only if two separate chains race each other. Code that depends on that order is fragile.
@end

@ask
? Can I read the value out of a promise directly?
No. There's no property to read. You attach a callback with `then`, or use `await`, the next lesson.
? If I attach `then` after it settled, is the value lost?
No. A settled promise keeps its value, and your callback is queued right away.
? An interviewer asks what a promise is. What do you say?
"An object for a result that isn't here yet. It's pending, then fulfilled or rejected, once. `then` returns a new promise, so steps chain and errors flow to one `catch`."
? Does rejecting a promise stop the work behind it?
No. A promise only reports an outcome. Stopping the work needs a way to cancel it, in the next lesson.
@end

@card When does the function given to <code>new Promise</code> run? :: Immediately, while the promise is being made. <code>then</code> callbacks run later, as microtasks.
@card What if a <code>then</code> callback returns a promise? :: The next promise waits for it and ends the same way.
@card What happens after a <code>catch</code> that returns normally? :: The chain carries on fulfilled, with what <code>catch</code> returned.
