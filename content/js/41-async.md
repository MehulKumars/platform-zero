---
title: async and await
goal: Run work one after another or side by side, with limits, retries and a way to cancel.
min: 20
v: 2
needs: js/promises
---
A café app must find your order, then check the oven, then tell you. As a chain, every step is its own function. `await` lets you write the same steps as ordinary lines.

@see js The same steps, written two ways
const find = () => Promise.resolve("order 12");
const bake = (o) => Promise.resolve(o + " ready");

async function tell() {
  const order = await find();
  const state = await bake(order);
  console.log(state);
}

find().then(bake).then((s) => console.log(s));
tell();
await sleep(1);
== output
order 12 ready
order 12 ready
@end

Nothing about the event loop changes. An `await` is another way to say "run the rest when this settles".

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
`work()` runs at once, like any function, until it reaches `await`. There it steps aside, even though `null` is nothing to wait for. The script prints `c`, and the rest of `work` runs from the microtask queue.
@end

## await pauses one function

`async` and `await` come as a pair. A function marked `async` **always returns a promise**. Inside it, `await` pauses that function until a promise settles.

@anatomy js An async function
async function serve() {
  const dish = await cook();
  return "served " + dish;
}
== part async :: Marks the function | It now returns a promise.
== part await :: Pause here | Wait for the promise on the right.
== part cook() :: A promise | What's waited for.
== part return :: Fulfil | The value fulfils the function's promise.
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
`serve` pauses and leaves the stack, keeping its variables. Its caller gets a pending promise.
== step 10
| out: greet next table
The script goes on. Only `serve` is waiting.
== step 7
| row Call stack: timer callback
| row Microtasks: resume serve
The script has ended. The timer calls `r("dal")`, which fulfils the promise and queues the rest of `serve`.
== step 4
| row Call stack: serve
| row Microtasks:
| dish = "dal"
| out: serve dal
`serve` is back. `await` gives `"dal"`, and it carries on where it stopped.
@end

## Errors are ordinary errors again

A rejected promise makes `await` **throw** the reason, right there. So `try` and `catch` work. Here it is with `fetch`, which asks a server for something and returns a promise. There's no server here, so read it and don't run it.

@word ~server, servers :: A program on another computer that answers what other programs ask it.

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

@flow Two ways a request can go wrong
== between Your code | The server
== steps
1 > 2 fetch the orders
2 > 1 "404 not found": fetch fulfils, res.ok is false
1 . No network: fetch rejects
@end

So you check `res.ok` yourself. `res.json()` reads the answer's text into values, and it's a promise too.

### Why return await

With `return res.json()`, the function hands the promise out and leaves the `try`, so a failure while reading would skip your `catch`. Inside `try`, write `return await`.

### Try again

Networks fail for a moment and then work. Trying once more, a little later, often succeeds. Waits that double each time are called **exponential backoff**, and give a struggling server room to recover.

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
Without `await` in the `try`, a rejection leaves the function before your `catch` can see it, so nothing is retried.
@end

## One after another, or together

`await` in a row means one after another, even when the second job doesn't need the first.

@pic Two waits of 40 ms
<svg viewBox="0 0 460 190">
  <text class="start" x="12" y="22">one after another</text>
  <rect class="main" x="12" y="34" width="180" height="30" rx="6"/>
  <text x="102" y="55">job 1</text>
  <rect class="box" x="196" y="34" width="180" height="30" rx="6"/>
  <text x="286" y="55">job 2</text>
  <text class="soft start" x="386" y="55">80 ms</text>
  <text class="start" x="12" y="108">together</text>
  <rect class="main" x="12" y="120" width="180" height="30" rx="6"/>
  <text x="102" y="141">job 1</text>
  <rect class="box" x="12" y="154" width="180" height="30" rx="6"/>
  <text x="102" y="175">job 2</text>
  <text class="soft start" x="202" y="158">40 ms</text>
</svg>
== alt
Run one after another, two 40 millisecond jobs take 80 milliseconds. Started together they take 40.
@end

@predict js Two waits of 40 ms, written two ways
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
The second wait in the first pair isn't even **started** until the first has ended. In the second, both calls run while the array is built, so both timers count down together. `performance.now()` is a clock in milliseconds, and `a ? b : c` gives `b` if `a` is true, otherwise `c`.
== step 3
| row Tasks: timer 1
The first call starts a timer, and `await` pauses until 40 ms.
== step 4
| row Tasks: timer 2
Only now does the second timer start. It ends at about 80 ms.
== step 5
| row Tasks:
| out: slow
80 is at least 75.
== step 7
| row Tasks: timer 3 | timer 4
Both calls happen before `Promise.all` is even called, so both start now.
== step 8
| row Tasks:
| out: fast
Both end about 40 ms later.
@end

### Waiting for several

`Promise.all` takes several promises and gives back one. If two jobs don't need each other's results, start both, then wait. Its relatives differ in when they settle.

@rule Which combinator
| Method | Fulfils | Rejects |
|---|---|---|
| `all` | when all have, with values in order | at the first rejection |
| `allSettled` | when all have settled, one `{ status, ... }` each | never |
| `race` | if the first to settle fulfilled | if the first to settle rejected |
| `any` | at the first fulfilment | when all reject |
@end

When `any` rejects, the reason is an `AggregateError` holding every reason. A rejection from `all` **cancels nothing**: the other jobs keep running. Use `allSettled` to know how each ended.

## The forgotten await

@spot js A banned user's post is refused. So is everyone else's. Which line is wrong?
== code
async function isBanned(name) {
  return name === "spambot";  ~~ Gives true or false, inside a promise.
}
async function post(name, text) {
  const banned = isBanned(name);  //!!
  if (banned) return "refused";  ~~ A normal check, expecting a normal boolean.
  return "posted: " + text;  ~~ Correct.
}
== why
Without `await`, `banned` is the promise itself. A promise is an object, and every object counts as true in an `if`. Nothing crashes, which is why this reaches real users.
@end

### In a loop

`forEach` calls your function and ignores what it returns, so the promises from an `async` callback are dropped.

@pic forEach doesn't wait
<svg viewBox="0 0 460 150">
  <rect class="bad" x="10" y="30" width="200" height="50" rx="8"/>
  <text class="code" x="110" y="61">forEach</text>
  <text class="soft" x="110" y="112">drops the promises</text>
  <rect class="good" x="250" y="30" width="200" height="50" rx="8"/>
  <text class="code" x="350" y="61">for ... of</text>
  <text class="soft" x="350" y="112">waits for each one</text>
</svg>
== alt
forEach drops the promises its callback returns. A for of loop with await waits for each one.
@end

@quiz `save(file)` returns a promise. Which versions print "all saved" only after every file is saved? Choose all.
- `files.forEach(async (f) => { await save(f); }); console.log("all saved");` | `forEach` doesn't look at the returned promises, so the message prints while saves are still running.
+ `for (const f of files) await save(f); console.log("all saved");` | One at a time, each waited for. Right, and the slowest of the right answers.
+ `await Promise.all(files.map((f) => save(f))); console.log("all saved");` | All start together, and `all` waits for them.
- `await files.map((f) => save(f)); console.log("all saved");` | `map` gives an array, which isn't a promise, so `await` hands it back without waiting.

@end

## Limit and cancel

`Promise.all(jobs.map((job) => job()))` starts everything at once. A thousand calls at once may get you blocked, so you often need a cap.

@pic Three workers share one list
<svg viewBox="0 0 460 170">
  <text class="start" x="12" y="28">jobs</text>
  <rect class="box" x="70" y="10" width="60" height="30" rx="6"/>
  <rect class="box" x="140" y="10" width="60" height="30" rx="6"/>
  <rect class="box" x="210" y="10" width="60" height="30" rx="6"/>
  <rect class="box" x="280" y="10" width="60" height="30" rx="6"/>
  <rect class="box" x="350" y="10" width="60" height="30" rx="6"/>
  <rect class="main" x="30" y="100" width="120" height="44" rx="8"/>
  <text x="90" y="128">worker 1</text>
  <rect class="main" x="170" y="100" width="120" height="44" rx="8"/>
  <text x="230" y="128">worker 2</text>
  <rect class="main" x="310" y="100" width="120" height="44" rx="8"/>
  <text x="370" y="128">worker 3</text>
  <path class="open" d="M90 96L100 44M230 96V44M370 96L320 44"/>
  <text class="soft" x="230" y="166">each takes the next one</text>
</svg>
== alt
Five jobs in a row and three workers below. Each worker takes the next job when it finishes one.
@end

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
  const workers = [];
  for (let w = 0; w < limit; w++) workers.push(worker());
  await Promise.all(workers);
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
Start `limit` workers. Each keeps taking the next job until none are left.
== hint
`const i = next++` is safe: nothing can interrupt between reading and adding, because there's one thread and no `await` in that line.
== why
Each worker is an ordinary loop that waits for one job before taking another, so `limit` loops give at most `limit` jobs in flight.
@end

### Stop what you no longer want

Hosts give you an `AbortController`. Pass its `signal` to the work and call `abort()` to say stop. `fetch(url, { signal })` then rejects. `AbortSignal.timeout(5000)` is a signal that aborts itself after 5 seconds.

It only works if the work listens. In your own function, `signal.aborted` says whether it has happened, `signal.reason` says why, and `signal.addEventListener("abort", f)` calls `f` when it does.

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

@why Why await was added
Promises did away with callbacks inside callbacks, but a chain still puts each step in its own function. Sharing a value between steps, looping or using `try` around several of them stayed awkward. `await`, added in 2017, lets you write those with ordinary variables. The price is that waiting one after another is now the easiest thing to write, even when it's slower.
@end

@deep Values that arrive one at a time
A **generator** marked `async`, written `async function*`, can both `await` and `yield`. A `for await...of` loop reads it, waiting for each value, so a function can fetch page after page while the caller writes one plain loop. Breaking out means later pages are never requested. `Array.fromAsync(source)` collects all the values into an array.
@end

@ask
? Does `await` block the whole program?
No. It pauses one async function. Other callbacks, clicks and timers run while it waits.
? Should every function be `async`, to be safe?
No. It turns the result into a promise, and every caller then has to wait for it.
? An interviewer asks how `await` differs from `then`. What do you say?
Same microtasks, different writing. `await` reads top to bottom and lets `try` and loops work normally. Then mention that waiting in a row is slower than `Promise.all`.
? I started two promises and awaited them one after the other. Is that `Promise.all`?
It takes as long when both succeed. But if the second rejects while you're waiting for the first, nothing is handling it yet, which counts as unhandled. Use `Promise.all`.
@end

@card What does <code>await</code> pause? :: Only the async function it's in. It leaves the stack and resumes from a microtask.
@card Does <code>fetch</code> reject on a 404? :: No. It rejects only when the request itself fails. Check <code>res.ok</code>.
@card What happens to the other work when <code>Promise.all</code> rejects? :: It keeps running. Nothing is cancelled.
@card How do you run two independent requests faster? :: Start both, then wait: <code>await Promise.all([a(), b()])</code>.
