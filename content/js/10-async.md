---
title: Promises and await
goal: Run work one after another or side by side, and handle the parts that fail.
min: 11
---
@predict js
const wait = async (ms, v) => { await sleep(ms); return v; };
let t = performance.now();
await wait(40, 1); await wait(40, 2);
console.log(performance.now() - t >= 75 ? "slow" : "fast");
t = performance.now();
await Promise.all([wait(40, 1), wait(40, 2)]);
console.log(performance.now() - t >= 75 ? "slow" : "fast");
== output
slow
fast
== why
Two `await`s in a row wait for the first to finish before **starting** the second. `Promise.all` starts both, then waits. If two requests don't depend on each other, start them together.
@end

A promise is a receipt for a value you'll get later. `await` pauses *this function* until the value arrives, or throws if it failed. So ordinary `try`/`catch` works:

```js
try {
  const res = await fetch("/api/orders");
  if (!res.ok) throw new Error(`Server said ${res.status}`);
  return await res.json();
} catch (err) {
  // network failure, bad status or broken JSON all land here
}
```

Notice the `res.ok` line. `fetch` only fails when the network does. A 404 or a 500 counts as success until you check.

| You want | Use |
|---|---|
| all of them, and stop on the first failure | `Promise.all` |
| every outcome, good or bad | `Promise.allSettled` |
| whichever settles first (a timeout) | `Promise.race` |

@code js Retry with growing pauses
Call `fn` until it works, at most `tries` times. Wait `delay` ms after the first failure, then double the wait each time. If every try fails, throw the last error.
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
check("stopped as soon as it worked", n, 3);
n = -100;
let msg = "";
try { await retry(flaky, 2, 1); } catch (e) { msg = e.message; }
check("gives up with the last error", msg, "fail -98");
check("tried exactly twice", n, -98);
const t0 = performance.now(); n = 0;
await retry(flaky, 5, 20);
check("waits get longer (20 + 40)", performance.now() - t0 >= 55, true);
== wrong
async function retry(fn, tries, delay) {
  for (let i = 0; i < tries; i++) {
    try { return fn(); } catch (err) { await sleep(delay * 2 ** i); }
  }
}
== hint
Loop, with `try`/`catch` inside. On success, `return` straight away.
== hint
Write `return await fn()`. Without the `await`, a failure happens after you've already left the `try`.
== why
This is **exponential backoff**. Real versions add a random extra delay, so a thousand clients don't all retry at the same instant. You'll see why on the Systems line.
@end

@code js At most three at once
Run every function in `jobs`, with at most `limit` running at the same time. Return the results in the original order.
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
check("results in order", await pool([job("a", 15), job("b", 1), job("c", 5), job("d", 1)], 2), ["a", "b", "c", "d"]);
check("never more than 2 at once", peak, 2);
check("no jobs", await pool([], 3), []);
== wrong
async function pool(jobs, limit) {
  const out = [];
  for (const j of jobs) out.push(await j());
  return out;
}
== hint
Start `limit` workers. Each one keeps taking the next job until none are left.
== hint
`const i = next++` is safe here: nothing can interrupt between reading and adding, because there's one thread and no `await` in that line.
== why
APIs limit how many calls you make at once. This small function is the difference between a script that works and one that gets blocked.
@end

@ask
? What happens if I forget `await`?
You get a promise instead of the value, and errors go unnoticed. `if (isAdmin())` with an async `isAdmin` is always true, which is a real security bug.
? Can I use `await` in `forEach`?
It won't wait. Use `for...of` for one at a time, or `Promise.all(items.map(...))` for all together.
? How do I cancel a request?
Pass an `AbortController`'s signal to `fetch`, and call `abort()`.
@end

@card Does <code>fetch</code> throw on a 404? :: No. It throws only on network failure. Check <code>res.ok</code> yourself.
@card How do you run two independent requests faster? :: Start both, then wait: <code>await Promise.all([a(), b()])</code>.
