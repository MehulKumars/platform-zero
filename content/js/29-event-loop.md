---
title: The event loop
goal: Predict the order in which asynchronous code runs.
min: 9
---
JavaScript runs your code on a single thread. It never does two things at once: it switches between them at certain points.

@predict js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
await sleep(10);
== options
1\n2\n3\n4
1\n4\n2\n3
1\n4\n3\n2
== output
1
4
3
2
== why
First, all the current code runs to the end: 1, 4. Next come the **microtasks**, which are promise callbacks: 3. Only then does it take the next **task**, the timer: 2.
@end

The loop follows a simple routine:

1. Take one task and run it until it finishes. Nothing can interrupt it.
2. Run every waiting microtask, including new ones they add.
3. In a browser, maybe redraw the screen. Then go back to 1.

@quiz A click handler spends 3 seconds in a `while` loop. What happens to the page?
+ It freezes: no clicks, scrolling or animation until the loop ends | Right. The thread is busy, so nothing else gets a turn.
- Only that button freezes | The whole page shares one thread.
- The browser moves the loop to another thread | Only if you ask for it with a Web Worker. This site runs your code in one.

@end

@predict js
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
An `async` function runs normally up to its first `await`. Then it steps aside, and the rest is queued as a microtask, even when there's nothing to wait for.
@end

@code js Debounce
A search box shouldn't search on every key press. Write `debounce(fn, ms)`: calls to the returned function wait until there have been no calls for `ms` milliseconds, then run `fn` once with the latest arguments.
== starter
function debounce(fn, ms) {
  return (...args) => {
    setTimeout(() => fn(...args), ms);
  };
}
== solution
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
== tests
const seen = [];
const search = debounce((q) => seen.push(q), 20);
search("c"); search("ca"); search("cat");
check("nothing yet", seen, []);
await sleep(50);
check("one call, with the latest text", seen, ["cat"]);
search("dog");
await sleep(50);
check("works again later", seen, ["cat", "dog"]);
== hint
Each new call should cancel the timer from the call before.
== hint
Keep the timer id in a variable that the returned function closes over, and call `clearTimeout` first.
== why
A close relative, **throttle**, runs at most once per interval while calls keep coming. Debounce suits typing, and throttle suits scrolling.
@end

@ask
? Does `setTimeout(fn, 0)` run at once?
No. It runs after the current code and all microtasks, once the thread is free. Browsers also add a minimum of about 4 ms when timers are nested.
? If it's one thread, how do network requests run in parallel?
The browser or Node does the waiting outside your thread. Only your callback runs on it.
@end

@card Order: current code, timers, promise callbacks? :: Current code first, then all promise callbacks (microtasks), then the next timer (task).
