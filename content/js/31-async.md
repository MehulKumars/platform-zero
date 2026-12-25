---
title: async and await
goal: Run work one after another or side by side, with limits, retries and a way to cancel.
min: 30
---
@predict js Where does "b" land?
async function work() {
  console.log("a");
  await null;
  console.log("b");
}
work();
console.log("c");
await sleep(1);
== output
a
c
b
== why
`work()` runs at once, like any function, until it reaches `await`. There it steps aside, even though `null` is nothing to wait for. The script carries on and prints `c`, and the rest of `work` runs from the microtask queue.
@end

`async` and `await` are a way of writing promise chains that reads like ordinary code. Nothing about the event loop changes.

@rule What async and await do
1. An `async` function **always returns a promise**. A returned value fulfils it, and a thrown error rejects it.
2. It runs normally until its first `await`.
3. `await x` works out `x`. If `x` isn't a promise, it's treated as an already fulfilled one.
4. The function **pauses** and leaves the call stack, keeping its variables. Its caller carries on.
5. When the promise settles, a microtask puts the function back on the stack.
6. If it fulfilled, `await x` gives the value. If it rejected, `await x` **throws** the reason, right there.

At the top level of a module, and in this site's programs, you can `await` outside any function, and the rest of that file waits.
@end

@walk js An order in a kitchen
== code
async function serve() {
  console.log("take order");
  const dish = await cook();
  console.log("serve " + dish);
}
function cook() {
  return new Promise((r) => setTimeout(() => r("dal"), 10));
}
serve();
console.log("greet next table");
await sleep(30);
== step 9
| row Call stack: script
| row Microtasks:
| row Tasks:
The script calls `serve`.
== step 2
| row Call stack: script | serve
| out: take order
The async function starts like any other.
== step 3
| row Call stack: script | serve | cook
The right side of `await` is worked out first. `cook` starts a timer and returns a pending promise.
== step 3
| row Call stack: script
| ask: serve has reached await. What runs next? :: the line after serve() | the line that serves the dish | nothing, until the timer ends
`serve` pauses and leaves the stack. Its caller receives a pending promise.
== step 10
| out: greet next table
The script goes on. Only `serve` is waiting, and the thread is free.
== step 7
| row Call stack: timer callback
| row Microtasks: resume serve
The script has ended. 10 ms later the timer task calls `r("dal")`, which fulfils the promise and queues the rest of `serve`.
== step 4
| row Call stack: serve
| row Microtasks:
| dish = "dal"
| out: serve dal
`serve` is back on the stack. `await` gives `"dal"`, and the function carries on where it stopped.
@end

## Errors are ordinary errors again

Since a rejection is thrown at the `await`, `try` and `catch` work. Here it is with `fetch`, which asks a server for something and returns a promise. (There's no server here, so it's shown and not run.)

```js
async function loadOrders() {
  try {
    const res = await fetch("/api/orders");
    if (!res.ok) throw new Error(`Server said ${res.status}`);
    return await res.json();
  } catch (err) {
    console.log("Could not load:", err.message);
    return [];
  }
}
```

Two lines deserve a look. `fetch` rejects when the request itself fails, such as when there's no network. A "404 not found" or a server crash still **fulfils**, so you check `res.ok` yourself.

`return await` matters inside `try`. With `return res.json()`, the function hands the promise straight out and leaves the `try`, so a failure to read the reply would skip your `catch`.

## One after another, or together

@predict js Two waits of 40 ms, written two ways.
const wait = async (ms) => { await sleep(ms); return ms; };
let t = performance.now();
await wait(40);
await wait(40);
console.log(performance.now() - t >= 75 ? "slow" : "fast");
t = performance.now();
await Promise.all([wait(40), wait(40)]);
console.log(performance.now() - t >= 75 ? "slow" : "fast");
== output
slow
fast
== why
The first pair takes about 80 ms, because the second wait isn't even **started** until the first has ended. In the second, both calls run while the array is being built, so both timers count down together: about 40 ms.
== step 3
| row Call stack: script paused
| row Tasks: timer 1
Calling `wait(40)` starts one timer. `await` pauses until it ends, at 40 ms.
== step 4
| row Tasks: timer 2
Only now is the second timer started. It ends at about 80 ms.
== step 5
| row Tasks:
| out: slow
80 ms is at least 75.
== step 7
| row Tasks: timer 3 | timer 4
Both calls happen before `Promise.all` is even called. Both timers start at the same moment.
== step 8
| row Tasks:
| out: fast
Both end about 40 ms later.
@end

The same work started by the same functions took half the time, only because of **when** it was started. If two requests don't need each other's results, start them both, then wait.

`Promise.all` takes several promises and gives back one. Its relatives differ in when they settle:

| Method | Fulfils | Rejects |
|---|---|---|
| `all` | when all fulfil, with the values in the order given | at the first rejection |
| `allSettled` | when all have settled, with `{ status, value }` or `{ status, reason }` for each | never |
| `race` | with the first to settle, if it fulfilled | with the first to settle, if it rejected |
| `any` | at the first fulfilment | when all reject, with an `AggregateError` holding every reason |

@predict js Three jobs at once, and one of them fails early.
const job = (name, ms, fails) => new Promise((resolve, reject) => {
  setTimeout(() => {
    console.log(name, "done");
    if (fails) reject(new Error(name + " failed"));
    else resolve();
  }, ms);
});
try {
  await Promise.all([job("email", 30), job("stock", 10, true), job("invoice", 50)]);
} catch (err) {
  console.log(err.message);
}
await sleep(80);
== output
stock done
stock failed
email done
invoice done
== why
`all` rejects as soon as `stock` fails, and your `catch` runs. The other two jobs are **not** cancelled. A promise has no power over the work behind it, so the email is still sent and the invoice still made. If you must know how each ended, use `allSettled`.
@end

## The forgotten await

@spot js A banned user's post gets rejected. So does everyone else's. Which line is wrong?
== code
async function isBanned(name) {
  return name === "spambot";  ~~ Gives true or false, inside a promise.
}
async function post(name, text) {
  const banned = isBanned(name);  //!!
  if (banned) return "refused";  ~~ A normal check, given a normal boolean.
  return "posted: " + text;  ~~ Correct.
}
== why
Without `await`, `banned` is the promise itself. A promise is an object, and every object counts as true in an `if`. Nothing crashes, which is why this one reaches real users. With the check written the other way round, `if (!allowed)`, it would let everyone in.
@end

The same slip hides inside loops. `forEach` calls your function and ignores what it returns, so the promises from an `async` callback are dropped.

@quiz Which versions print "all saved" only after every file is saved? Choose all. `save(file)` returns a promise.
- `files.forEach(async (f) => { await save(f); }); console.log("all saved");` | `forEach` doesn't look at the returned promises, so the message prints while the saves are still running.
+ `for (const f of files) await save(f); console.log("all saved");` | One at a time, each waited for. Right, and the slowest of the right answers.
+ `await Promise.all(files.map((f) => save(f))); console.log("all saved");` | All start together, and `all` waits for them.
- `await files.map((f) => save(f)); console.log("all saved");` | `map` gives an array, which isn't a promise, so `await` hands it back without waiting for what's inside.
@end

@why Why await was added
Promises removed the nesting, but a chain still puts each step in its own function. Sharing a value between steps, looping, or using `try` around several of them stayed awkward. `await`, added in 2017, lets you write those with ordinary variables, loops and `try`, while the thread stays free as before. The price is that waiting one after another is now the easiest thing to write, even when it's slower.
@end

## Retrying, limiting and cancelling

Networks fail for a moment and then work again. Trying once more, a little later, often succeeds.

@code js Retry with growing pauses
Call `fn` until it succeeds, at most `tries` times. Wait `delay` ms after the first failure and double the wait each time. If every try fails, throw the last error. `sleep(ms)` is ready to use.
== starter
async function retry(fn, tries, delay) {
  return await fn();
}
== solution
async function retry(fn, tries, delay) {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === tries - 1) throw err;
      await sleep(delay * 2 ** i);
    }
  }
}
== tests
let n = 0;
const flaky = async () => { n++; if (n < 3) throw new Error("fail " + n); return "ok"; };
check("works on the third try", await retry(flaky, 5, 1), "ok");
check("stops as soon as it works", n, 3);
n = -100;
let msg = "";
try { await retry(flaky, 2, 1); } catch (e) { msg = e.message; }
check("gives up with the last error", msg, "fail -98");
check("tries exactly twice", n, -98);
const t0 = performance.now(); n = 0;
await retry(flaky, 5, 20);
check("the waits grow (20 ms, then 40)", performance.now() - t0 >= 55, true);
== wrong
async function retry(fn, tries, delay) {
  for (let i = 0; i < tries; i++) {
    try { return fn(); } catch (err) { await sleep(delay * 2 ** i); }
  }
}
== hint
Loop, with `try` and `catch` inside. On success, return straight away.
== hint
Write `return await fn()`. Without the `await`, the failure happens after you've left the `try`.
== why
Growing pauses are called **exponential backoff**. They give a struggling server room to recover.
@end

`Promise.all(jobs.map((job) => job()))` starts everything at once. A thousand requests at once may get you blocked, so you often need a cap.

@code js At most three at once
`jobs` is an array of functions that return promises. Run them all, with no more than `limit` running at any moment. Return the results in the original order.
== starter
async function pool(jobs, limit) {
  return Promise.all(jobs.map((job) => job()));
}
== solution
async function pool(jobs, limit) {
  const results = [];
  let next = 0;
  async function worker() {
    while (next < jobs.length) {
      const i = next++;
      results[i] = await jobs[i]();
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}
== tests
let running = 0, peak = 0;
const job = (v, ms) => async () => { running++; peak = Math.max(peak, running); await sleep(ms); running--; return v; };
check("results in order", await pool([job("a", 30), job("b", 1), job("c", 5), job("d", 1)], 2), ["a", "b", "c", "d"]);
check("never more than 2 at once, and 2 are used", peak, 2);
check("no jobs", await pool([], 3), []);
== wrong
async function pool(jobs, limit) {
  const out = [];
  for (const job of jobs) out.push(await job());
  return out;
}
== hint
Start `limit` workers. Each one keeps taking the next job until none are left.
== hint
`const i = next++` is safe: nothing can interrupt between reading and adding, because there's one thread and no `await` in that line.
== why
Each worker is an ordinary loop that waits for one job before taking another. `limit` such loops give at most `limit` jobs in flight.
@end

To stop work you no longer want, JavaScript hosts give you an `AbortController`. You pass its `signal` to the work, and call `abort()` to say stop.

```js
const controller = new AbortController();
fetch("/api/report", { signal: controller.signal });
controller.abort();   // that fetch now rejects with an "AbortError"

fetch("/api/report", { signal: AbortSignal.timeout(5000) });  // gives up after 5 s
```

It only works if the work listens. `fetch` does. Your own functions can too: `signal.aborted` says whether it has happened, `signal.reason` says why, and `signal.addEventListener("abort", f)` calls `f` when it happens.

@code js A wait you can cancel
Write `pause(ms, signal)`. It fulfils after `ms` milliseconds. If the signal is aborted before that, or already was, it rejects with `signal.reason` and leaves no timer running.
== starter
function pause(ms, signal) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
== solution
function pause(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}
== tests
const a = new AbortController();
let done = false;
await pause(10, a.signal); done = true;
check("waits normally", done, true);
const b = new AbortController();
setTimeout(() => b.abort(new Error("user left")), 10);
let message = "";
const t0 = performance.now();
try { await pause(300, b.signal); } catch (e) { message = e.message; }
check("rejects with the reason", message, "user left");
check("rejects as soon as it's aborted", performance.now() - t0 < 200, true);
const c = new AbortController();
c.abort(new Error("too late"));
message = "";
try { await pause(10, c.signal); } catch (e) { message = e.message; }
check("an already aborted signal", message, "too late");
== wrong
function pause(ms, signal) {
  return new Promise((resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
    setTimeout(resolve, ms);
  });
}
== hint
Two cases: already aborted when you're called, or aborted while you wait. The event only covers the second.
== hint
Check `signal.aborted` first. Then keep the timer id, and in the listener call `clearTimeout` and `reject`.
== why
An `abort` event fires once. A listener added afterwards never hears it, so you check `aborted` first.
@end

## Values that arrive one at a time

An **async generator**, `async function*`, can both `await` and `yield`. `for await...of` reads it, waiting for each value. `Array.fromAsync(source)` collects all of them into an array.

@code js Read every page
`getPage(cursor)` fulfils with `{ items, next }`, where `next` is `null` on the last page. Write `allOrders(getPage)` so the caller can loop over single orders. The first cursor is `null`. Fetch a page only when the loop needs it.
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
`do { ... } while (cursor !== null)` makes the first request before testing anything.
== why
The caller writes one plain loop and never sees the paging. Breaking out means the later pages are never requested.
@end

Last, build one of the combinators yourself. You need the order of results, errors and timing all at once.

@code js Your own allSettled
Write `myAllSettled(items)` without using `Promise.allSettled`. `items` is an array of promises or plain values. Fulfil with one object per item, **in the order given**: `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.
== starter
async function myAllSettled(items) {
  return Promise.all(items);
}
== solution
async function myAllSettled(items) {
  return Promise.all(
    items.map(async (item) => {
      try {
        return { status: "fulfilled", value: await item };
      } catch (reason) {
        return { status: "rejected", reason };
      }
    }),
  );
}
== tests
const real = Promise.allSettled;
Promise.allSettled = () => { throw new Error("write it without Promise.allSettled"); };
const later = (value, ms) => new Promise((r) => setTimeout(() => r(value), ms));
const fail = (text, ms) => new Promise((_, j) => setTimeout(() => j(new Error(text)), ms));
const got = await myAllSettled([later("slow", 30), fail("nope", 5), 7]);
Promise.allSettled = real;
check("statuses in the order given", got.map((r) => r.status), ["fulfilled", "rejected", "fulfilled"]);
check("values, including a plain one", [got[0].value, got[2].value], ["slow", 7]);
check("the reason is kept", got[1].reason?.message, "nope");
check("nothing to wait for", await myAllSettled([]), []);
== wrong
async function myAllSettled(items) {
  const out = [];
  await Promise.all(items.map((item) => Promise.resolve(item).then(
    (value) => out.push({ status: "fulfilled", value }),
    (reason) => out.push({ status: "rejected", reason }),
  )));
  return out;
}
== hint
`Promise.all` keeps order, but gives up at a rejection. What if none of the promises you give it can reject?
== hint
Turn each item into a promise that always fulfils: an `async` function with `try { await item } catch`.
== why
Each small async function swallows its item's failure into an ordinary object, so `all` never sees a rejection. Pushing each result into an array as it arrives would give the order they **finish** instead.
@end

@ask
? Does `await` block the whole program?
No. It pauses one async function. Other callbacks, clicks and timers run while it waits.
? Should every function be `async`, to be safe?
No. It turns the result into a promise, and every caller then has to wait for it. Use it where there's something to wait for.
? I started two promises and awaited them one after the other. Is that the same as `Promise.all`?
It takes the same time when both succeed. If the second rejects while you're still waiting for the first, nothing is handling it yet, and that counts as an unhandled rejection. Use `Promise.all`.
@end

@card What does <code>await</code> pause? :: Only the async function it's in. The function leaves the stack and resumes from a microtask.
@card Does <code>fetch</code> reject on a 404? :: No. It rejects only when the request itself fails. Check <code>res.ok</code>.
@card What happens to the other work when <code>Promise.all</code> rejects? :: It keeps running. Nothing is cancelled.
@card How do you run two independent requests faster? :: Start both, then wait: <code>await Promise.all([a(), b()])</code>.
