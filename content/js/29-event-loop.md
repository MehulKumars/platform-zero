---
title: The event loop
goal: Predict the order in which your code, timers and queued callbacks run.
min: 30
---
`setTimeout(f, ms)` asks for the function `f` to be called after `ms` milliseconds. The line after it doesn't wait. Guess the order.

@predict js Three messages, two of them on a timer
console.log("A");
setTimeout(() => console.log("B"), 20);
setTimeout(() => console.log("C"), 0);
console.log("D");
await sleep(50); // only keeps the Run button waiting for the timers
== options
A\nB\nC\nD
A\nC\nD\nB
A\nD\nC\nB
== output
A
D
C
B
== why
`A` and `D` are printed by your code as it runs. `C` has a wait of zero and still comes after `D`: a timer's callback never cuts into code that's already running. `B` comes last because its time is up later. The last line uses `sleep`, a helper on this site, and isn't part of the puzzle.
@end

## One thing at a time

Your JavaScript runs on a single **thread**: one worker that follows one line at a time, with one call stack. It never runs two of your functions at once.

So who counts the 20 milliseconds? The **host** does, which means the program that JavaScript is running inside, such as a browser or Node. The host does the waiting: for timers, clicks and replies from servers. When one of those is ready, the host doesn't interrupt you. It puts your callback in a queue, a line where the first to arrive is the first to leave.

@rule How the event loop runs your code
1. A **task** is one piece of work waiting its turn: your script itself, a timer's callback, the handler for a click. Tasks wait in the task queue.
2. The loop takes one task and runs it until the call stack is empty. Nothing interrupts it. This is called **run to completion**.
3. Then it runs every **microtask**, one after another, until the microtask queue is empty. A microtask added by a microtask runs in this same round.
4. Then, in a browser, the screen may be redrawn.
5. Then go back to step 2 with the next task.
@end

A microtask is a small job that should run right after the current code, before anything else gets a turn. `queueMicrotask(f)` adds one by hand. In the next lesson you'll meet promises, whose callbacks go into this same queue.

@walk js One script, two queues
Watch the three rows. The script is the first task.
== code
console.log("open");
setTimeout(() => console.log("timer"), 0);
queueMicrotask(() => console.log("micro"));
console.log("close");
await sleep(10);
== step 1
| row Call stack: script
| row Microtasks:
| row Tasks:
| out: open
The script is running, so it's on the stack. Both queues are empty.
== step 2
| row Tasks: timer callback
`setTimeout` hands the function and the delay to the host and returns at once. Zero milliseconds pass almost immediately, so the host puts the callback in the task queue. It can't run yet, because the stack isn't empty.
== step 3
| row Microtasks: micro callback
`queueMicrotask` puts its function in the other queue. Again nothing runs yet.
== step 4
| out: close
| ask: The script ends here. Which callback runs first? :: the microtask | the timer, it was queued first | both at once
The script carries on to its end. (Line 5 only keeps the Run button waiting.)
== step 3
| row Call stack: micro callback
| row Microtasks:
| out: micro
The stack is empty, so the loop empties the microtask queue. The timer was queued earlier, but microtasks come before the next task.
== step 2
| row Call stack: timer callback
| row Tasks:
| out: timer
Only now is the next task taken from the task queue.
@end

## A delay is a minimum

`setTimeout(f, 100)` means "put `f` in the task queue no sooner than 100 ms from now". After that, `f` still waits for the stack to empty, for all microtasks, and for any task ahead of it.

@predict js The timer asks for 10 ms. The loop below keeps the thread busy for 50 ms.
const start = Date.now();
setTimeout(() => {
  console.log("timer", Date.now() - start >= 50);
}, 10);
while (Date.now() - start < 50) {}
console.log("loop done");
await sleep(20);
== options
timer false\nloop done
loop done\ntimer false
loop done\ntimer true
== output
loop done
timer true
== why
The host put the callback in the queue after 10 ms, while the loop was still going. It couldn't run until the script had finished. The timer doesn't run beside your code; it waits for your code.
@end

Two more things make timers late. In a browser, when timers set other timers five levels deep, each further wait is at least 4 ms. And a tab that's in the background may have its timers slowed to once a second or less.

`setInterval(f, ms)` queues `f` again and again. Each run can be late, so counting the runs is a poor clock: after an hour, "3600 runs" may not mean 3600 seconds. To show elapsed time, subtract `Date.now()` at the start from `Date.now()` now. Both kinds of timer return an id, and `clearTimeout(id)` or `clearInterval(id)` cancels one.

## When things go wrong later

Because a callback runs as its **own task**, it runs on its own fresh stack. The function that scheduled it has already returned.

@spot js A broken order crashes the program, and "Bad order" is never printed. Which line is the mistake?
== code
const raw = "{ broken";  ~~ Bad data, but handling it is the job of the code below.
try {  ~~ Wanting to catch the error is right.
  setTimeout(() => {  //!!
    const order = JSON.parse(raw);  ~~ This throws, as it should for broken text.
    console.log(order.id);
  }, 100);
} catch (err) {
  console.log("Bad order");  ~~ Correct handling, in a place the error never reaches.
}
== why
The `try` only covers the call to `setTimeout`, which succeeds. 100 ms later the callback runs from the event loop, with no `try` below it on the stack. Put the `try` and `catch` **inside** the callback.
@end

@why Why nothing interrupts your code
When JavaScript went into web pages in 1995, each script and each event handler ran until it finished. That became a fundamental rule of the language. It means that between two lines of your function, no other code can change your variables, so you don't need locks as many languages with threads do.

The price: one slow job holds up everything else.
@end

@quiz A button's click handler spends 3 seconds in a `while` loop. What happens to the page during that time?
+ It freezes: no other clicks are handled and nothing is redrawn until the handler returns | The one thread is busy. Clicks do get queued, as tasks, and are handled afterwards.
- Only that button stops responding | The whole page shares one thread, so everything waits.
- Timers still fire on time, since the host counts them | The host does count, and queues the callback on time. Running it needs the thread.
- The browser moves the loop to a second thread | It never does that by itself.
@end

For heavy work, you either cut it into pieces with a timer between them, so clicks get a turn, or move it to a **Web Worker**, a second JavaScript thread with its own queues. It talks to the page by sending messages. This site runs your code in one, which is why an endless loop here doesn't freeze the lesson.

## Microtasks cut the line

@predict js
setTimeout(() => console.log("timer"), 0);
queueMicrotask(() => {
  console.log("micro 1");
  queueMicrotask(() => console.log("micro 3"));
});
queueMicrotask(() => console.log("micro 2"));
console.log("script");
await sleep(10);
== output
script
micro 1
micro 2
micro 3
timer
== why
The microtask queue is emptied completely, including what's added while it's being emptied. The timer waits for all of it.
== step 8
| row Call stack: script
| row Microtasks: first | second
| row Tasks: timer
| out: script
The script queues one task and two microtasks, then prints.
== step 3
| row Call stack: first
| row Microtasks: second | nested
| out: micro 1
The first microtask adds another one, which joins the back of the queue.
== step 6
| row Call stack: second
| row Microtasks: nested
| out: micro 2
The second one was queued before the nested one, so it goes first.
== step 4
| row Call stack: nested
| row Microtasks:
| out: micro 3
Still the same round, because the queue wasn't empty.
== step 1
| row Call stack: timer
| row Tasks:
| out: timer
The microtask queue is empty at last, so the loop takes the timer.
@end

A microtask that keeps queueing another microtask never lets the loop reach a task or redraw the screen. The page freezes, just as with an endless loop.

@order js Make this program print one turn of the event loop, in the right order
== lines
console.log("run one task until the stack is empty");
console.log("run microtasks until that queue is empty");
console.log("redraw the screen, if needed");
console.log("take the next task");
== extra
console.log("run one microtask, then one task");
console.log("pause the task when a timer is due");
== output
run one task until the stack is empty
run microtasks until that queue is empty
redraw the screen, if needed
take the next task
== why
The two extra lines are the common wrong pictures. Microtasks aren't taken in turns with tasks, and a due timer never pauses running code.
@end

## Using timers

@code js One at a time, spaced out
Write `delayEach(items, ms, fn)`. It calls `fn(item)` for each item: the first after `ms` milliseconds, the second after `2 * ms`, and so on. `delayEach` itself must return straight away.
== starter
function delayEach(items, ms, fn) {
  for (const item of items) {
    setTimeout(() => fn(item), ms);
  }
}
== solution
function delayEach(items, ms, fn) {
  items.forEach((item, i) => {
    setTimeout(() => fn(item), ms * (i + 1));
  });
}
== tests
const seen = [];
delayEach(["a", "b", "c"], 40, (x) => seen.push(x));
check("returns before calling anything", [...seen], []);
await sleep(60);
check("one item after the first wait", [...seen], ["a"]);
await sleep(40);
check("two after the second", [...seen], ["a", "b"]);
await sleep(50);
check("all three in the end", seen, ["a", "b", "c"]);
== wrong
function delayEach(items, ms, fn) {
  items.forEach((item, i) => setTimeout(fn(item), ms * (i + 1)));
}
== hint
The starter asks for all the timers in the same instant with the same delay, so all fire together. The loop doesn't pause between them.
== hint
Give each timer its own delay, worked out from the item's position.
== why
All the timers are set at once, each with a different finishing time. A common slip is `setTimeout(fn(item), ...)`, which **calls** `fn` while setting the timer. `setTimeout` needs a function it can call later.
@end

A search box shouldn't search on every key press. The usual fix is to wait until the typing stops.

@code js Debounce
Write `debounce(fn, ms)`. It returns a function. Calls to that function wait until there have been no calls for `ms` milliseconds, then `fn` runs once, with the latest arguments.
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
const search = debounce((q) => seen.push(q), 30);
search("c"); search("ca"); search("cat");
check("nothing yet", [...seen], []);
await sleep(70);
check("one call, with the latest text", [...seen], ["cat"]);
search("dog");
await sleep(70);
check("works again later", seen, ["cat", "dog"]);
== wrong
function debounce(fn, ms) {
  let waiting = false;
  return (...args) => {
    if (waiting) return;
    waiting = true;
    setTimeout(() => { waiting = false; fn(...args); }, ms);
  };
}
== hint
Each new call should cancel the timer set by the call before.
== hint
Keep the timer id in a variable that the returned function closes over, and call `clearTimeout` on it first.
== why
Only the last timer survives. A version that ignores new calls while a timer is waiting keeps the **first** call's arguments, so a search box would look for only the first letter typed.
@end

Scrolling needs something else: act now, then ignore the flood for a while.

@code js Throttle
Write `throttle(fn, ms)`. A call runs `fn` immediately, with its arguments. For the next `ms` milliseconds, further calls are ignored. After that, the next call runs immediately again. Ignored calls must not make the quiet period longer.
== starter
function throttle(fn, ms) {
  return (...args) => {
    fn(...args);
  };
}
== solution
function throttle(fn, ms) {
  let blocked = false;
  return (...args) => {
    if (blocked) return;
    blocked = true;
    setTimeout(() => (blocked = false), ms);
    fn(...args);
  };
}
== tests
const seen = [];
const report = throttle((y) => seen.push(y), 60);
report(1); report(2);
check("the first call runs at once, the second is ignored", [...seen], [1]);
await sleep(30);
report(3);
check("still quiet", [...seen], [1]);
await sleep(45);
report(4);
check("runs again after the quiet period", seen, [1, 4]);
== wrong
function throttle(fn, ms) {
  let timer;
  let blocked = false;
  return (...args) => {
    if (!blocked) fn(...args);
    blocked = true;
    clearTimeout(timer);
    timer = setTimeout(() => (blocked = false), ms);
  };
}
== hint
You need to remember whether you're in the quiet period. Where can that live so it survives between calls?
== hint
A `blocked` flag in the outer function. Set it when you run `fn`, and clear it with one `setTimeout`.
== why
Debounce waits for a pause, so during non-stop scrolling it never runs. Throttle runs at a steady pace while the calls keep coming.
@end

Now put the whole rule to work. Draw three rows on paper and move the callbacks through them.

@predict js Eight letters, in what order?
console.log("A");
setTimeout(() => {
  console.log("B");
  queueMicrotask(() => console.log("C"));
}, 0);
setTimeout(() => console.log("D"), 0);
queueMicrotask(() => {
  console.log("E");
  setTimeout(() => console.log("F"), 0);
  queueMicrotask(() => console.log("G"));
});
console.log("H");
await sleep(30);
== output
A
H
E
G
B
C
D
F
== why
The script prints `A` and `H`. Its microtask prints `E`, queues a third timer and another microtask, which prints `G`. Then the timers run one task at a time, and microtasks are emptied **between** tasks, so `C` comes before `D`.
== step 13
| row Call stack: script
| row Microtasks: prints E
| row Tasks: prints B | prints D
| out: A
| out: H
The script runs first. It leaves two timers in the task queue and one microtask.
== step 9
| row Call stack: microtask
| row Microtasks: prints G
| row Tasks: prints B | prints D | prints F
| out: E
The microtask joins a new timer to the back of the task queue, behind `B` and `D`.
== step 11
| row Call stack: microtask
| row Microtasks:
| out: G
`G` was added while microtasks were running, so it runs in this same round.
== step 3
| row Call stack: timer
| row Microtasks: prints C
| row Tasks: prints D | prints F
| out: B
One task only. It adds a microtask.
== step 4
| row Call stack: microtask
| row Microtasks:
| out: C
The microtask queue is emptied before the next task.
== step 6
| row Call stack: timer
| row Tasks: prints F
| out: D
Now the second timer, which was set by the script.
== step 10
| row Call stack: timer
| row Tasks:
| out: F
Last, the timer that a microtask set.
@end

@ask
? Does `setTimeout(f, 0)` run `f` at once?
No. It runs after the current code, all microtasks and any task already in the queue.
? If there's one thread, how can several downloads happen together?
The host does the downloading, outside your thread. Only your callbacks take turns on it.
? Is there only one task queue?
A browser keeps several, for clicks, timers, network and so on, and may pick which to serve first. Tasks from the same source stay in order, so two timers with equal delays run in the order you set them.
@end

@card After a task finishes, what runs next? :: Every microtask, including new ones, then maybe a redraw, then the next task.
@card What does the delay in <code>setTimeout</code> promise? :: A minimum. The callback is queued after that time and runs when the thread is free.
@card Why doesn't <code>try</code> around <code>setTimeout</code> catch errors from the callback? :: The callback runs later as its own task, after the <code>try</code> has been left.
