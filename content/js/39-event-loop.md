---
title: The event loop
goal: Predict the order in which your code, timers and queued callbacks run.
min: 20
v: 2
needs: js/functions, js/errors
---
A bakery's screen says "order taken", then waits for the oven, then says "ready". To wait, a program uses `setTimeout(f, ms)`. It asks for the function `f` to be called after `ms` milliseconds, thousandths of a second. The line after it doesn't wait.

The last line below, `await sleep(50)`, is a helper on this site that keeps **Run** waiting for the timers. It isn't part of the puzzle.

@predict js Guess the order of the four letters
console.log("A");
setTimeout(() => console.log("B"), 20);
setTimeout(() => console.log("C"), 0);
console.log("D");
await sleep(50);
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
`A` and `D` print while your code runs. `C` waits zero milliseconds and still comes after `D`, because a timer never cuts into code that's already running. `B` comes last because its time is up later.
== step 1
| out: A
`A` prints at once.
== step 2 3
| row Waiting: B (20 ms) | C (0 ms)
Both calls only ask for something to happen later. They return immediately.
== step 4
| out: D
The script carries on.
== step 5
| row Waiting:
| out: C
| out: B
The script has finished, so the waiting callbacks get their turn, the earlier one first.
@end

## One thread, one call stack

Your JavaScript runs on one **thread**: one worker that follows one line at a time. The calls that haven't finished sit in the **call stack**, the newest on top. A thread has one stack, so it never runs two of your functions at once.

@word thread, threads :: One line of work that runs instructions one at a time. A page's JavaScript has one.

@walk js A call on top of a call
== code
function ice(cake) {
  console.log("icing " + cake);
}
function bake(cake) {
  console.log("baking " + cake);
  ice(cake);
}
bake("lemon");
== step 8
| row Call stack: script
The script is running. It calls `bake`.
== step 5
| row Call stack: script | bake
| out: baking lemon
`bake` goes on top of the stack.
== step 2
| row Call stack: script | bake | ice
| ask: ice is running. Where is bake? :: waiting under it | already finished | running at the same time
`ice` goes on top. `bake` can't continue until `ice` returns.
== step 2
| row Call stack: script | bake | ice
| out: icing lemon
Only the top of the stack runs.
== step 8
| row Call stack:
Both calls return, the script ends and the stack is empty.
@end

### What a busy stack does

While the stack has something on it, nothing else gets a turn. A click handler that loops for three seconds freezes the page: no other click is handled and nothing is redrawn until it returns.

For heavy work, cut it into pieces with timers between them, or move it to a **Web Worker**, a second thread that talks to the page with messages.

@predict js The timer asks for 10 ms. The loop stays busy for 50 ms.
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
`Date.now()` is the time in milliseconds. The timer was due after 10 ms, but the loop was still on the stack, so the callback waited for all 50 ms. A delay is a minimum.
@end

## Who counts the milliseconds

Your thread doesn't. The **host** does: the program JavaScript runs inside, such as a browser or Node. It waits for timers, clicks and replies from the network. When one is ready, the host puts your callback in a **queue**, a line where the first to arrive is the first to leave.

@pic Where a callback waits
<svg viewBox="0 0 460 270">
  <rect class="main" x="10" y="14" width="190" height="120" rx="10"/>
  <text x="105" y="40">Call stack</text>
  <rect class="box" x="30" y="56" width="150" height="32" rx="6"/>
  <text class="soft" x="105" y="77">the running call</text>
  <rect class="box" x="30" y="94" width="150" height="30" rx="6"/>
  <text class="soft" x="105" y="114">the script</text>
  <rect class="box" x="260" y="14" width="190" height="120" rx="10"/>
  <text x="355" y="40">Host</text>
  <text class="soft" x="355" y="76">timers</text>
  <text class="soft" x="355" y="100">clicks, network</text>
  <path d="M208 74h40"/>
  <path class="solid" d="M258 74l-13 -8v16z"/>
  <rect class="mark" x="10" y="200" width="440" height="56" rx="10"/>
  <text x="230" y="233">Task queue: waiting callbacks</text>
  <path d="M355 134v52"/>
  <path class="solid" d="M355 198l-8 -13h16z"/>
  <path d="M105 200v-52"/>
  <path class="solid" d="M105 136l-8 13h16z"/>
  <text class="soft" x="230" y="176">when the stack is empty</text>
</svg>
== alt
The call stack hands timers to the host. The host puts the finished callback in the task queue. The queue feeds the stack when the stack is empty.
@end

One piece of work waiting its turn is a **task**: your script, a timer's callback or a click handler. The **event loop** is the rule that keeps taking the next task once the stack is empty. A task runs until it's finished, with nothing interrupting it. This is called **run to completion**.

@word ~task, tasks :: One piece of work waiting for the thread, such as your script or a timer's callback.

### A callback gets a fresh stack

By the time a callback runs, the code that asked for it has finished. That matters for errors.

@spot js The order text is broken. The program crashes, and "Bad order" is never printed. Which line is the mistake?
== code
const text = "1 x";  ~~ Bad data, but handling it is the job of the code below.
try {  ~~ Wanting to catch the error is right.
  setTimeout(() => {  //!!
    if (!text.includes("cake")) throw new Error("bad order");  ~~ This throws, as it should.
    console.log(text);
  }, 100);
} catch (err) {
  console.log("Bad order");  ~~ Correct handling, in a place the error never reaches.
}
== why
The `try` only covers the call to `setTimeout`, which succeeds. 100 ms later the callback runs as its own task, with no `try` under it on the stack. Put the `try` and `catch` **inside** the callback.
@end

## Microtasks go first

There's a second queue. A **microtask** is a small job that should run right after the current code, before anything else gets a turn. `queueMicrotask(f)` adds `f` to it. Watch both queues.

@word microtask, microtasks :: A job that runs as soon as the current code ends, before the next timer or click.

@walk js One script, two queues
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
The script is running. Both queues are empty.
== step 2
| row Tasks: timer callback
`setTimeout` hands the function to the host. Zero milliseconds pass almost at once, so the callback lands in the task queue.
== step 3
| row Microtasks: micro callback
This one goes to the microtask queue.
== step 4
| out: close
| ask: The script ends here. Which callback runs first? :: the microtask | the timer, it was queued first | both at once
The script carries on to its end.
== step 3
| row Call stack: micro callback
| row Microtasks:
| out: micro
The stack is empty, so the microtasks run. The timer was queued earlier, and still waits.
== step 2
| row Call stack: timer callback
| row Tasks:
| out: timer
Only now is the next task taken.
@end

### One turn of the loop

@rule What the event loop does
1. Take one **task** and run it until the stack is empty.
2. Run **every microtask**, including ones added while doing it.
3. In a browser, redraw the screen if needed.
4. Take the next task.
@end

A microtask that keeps adding another microtask never lets the loop reach step 4. The page freezes, as with an endless loop.

@predict js Microtasks that add microtasks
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
`micro 1` adds `micro 3` to the back of the queue, behind `micro 2`. The queue is emptied completely before the timer gets its turn.
== step 7
| row Call stack: script
| row Microtasks: first | second
| row Tasks: timer
| out: script
One task and two microtasks are waiting when the script ends.
== step 3
| row Call stack: first
| row Microtasks: second | third
| out: micro 1
The first microtask adds a third.
== step 6
| row Call stack: second
| row Microtasks: third
| out: micro 2
Queue order: the second was added before the third.
== step 4
| row Call stack: third
| row Microtasks:
| out: micro 3
Same round, because the queue wasn't empty.
== step 1
| row Call stack: timer
| row Tasks:
| out: timer
Now the task queue gets its turn.
@end

## Wait, or pace, with timers

A search box shouldn't search again on every key press. Two small tools control how often something runs. Both are closures over a timer. `clearTimeout(id)` cancels a timer, using the number that `setTimeout` returned.

@pic Five quick key presses
<svg viewBox="0 0 460 180">
  <text class="start" x="12" y="34">keys</text>
  <circle class="solid" cx="130" cy="29" r="6"/>
  <circle class="solid" cx="160" cy="29" r="6"/>
  <circle class="solid" cx="190" cy="29" r="6"/>
  <circle class="solid" cx="220" cy="29" r="6"/>
  <circle class="solid" cx="250" cy="29" r="6"/>
  <text class="start" x="12" y="94">debounce</text>
  <path class="dash" d="M130 89h220"/>
  <circle class="good" cx="362" cy="89" r="12"/>
  <text class="soft" x="362" y="120">after the pause</text>
  <text class="start" x="12" y="150">throttle</text>
  <circle class="good" cx="130" cy="145" r="12"/>
  <path class="dash" d="M146 145h88"/>
  <circle class="good" cx="250" cy="145" r="12"/>
  <text class="soft" x="360" y="150">one per gap</text>
</svg>
== alt
Five key presses close together. Debounce runs once, after the presses stop. Throttle runs on the first press and again when a quiet gap has passed.
@end

**Debounce** waits until the calls stop. **Throttle** runs at once, then ignores calls for a while, which suits scrolling.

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
Keep the timer id in a variable outside the returned function, and call `clearTimeout` on it first.
== why
Only the last timer survives. A version that ignores new calls while one is waiting keeps the **first** text, so a search box would look for one letter.
@end

@code js Throttle
Write `throttle(fn, ms)`. A call runs `fn` immediately, with its arguments. For the next `ms` milliseconds, further calls are ignored. After that, a call runs immediately again. Ignored calls must not make the quiet period longer.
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
You need to remember whether you're in the quiet period, somewhere that survives between calls.
== hint
A `blocked` variable in the outer function. Set it when you run `fn`, and clear it with one `setTimeout`.
== why
Debounce waits for a pause, so during non-stop scrolling it never runs. Throttle runs at a steady pace while the calls keep coming.
@end

## Work out any order

To predict any output, keep three things on paper: what's on the stack, the microtasks and the tasks. Run the script first. Then microtasks until none are left. Then one task, and microtasks again.

@predict js Six letters. In what order?
console.log("A");
setTimeout(() => {
  console.log("B");
  queueMicrotask(() => console.log("C"));
}, 0);
setTimeout(() => console.log("D"), 0);
queueMicrotask(() => console.log("E"));
console.log("F");
await sleep(30);
== options
A\nF\nE\nB\nD\nC
A\nF\nE\nB\nC\nD
A\nE\nF\nB\nC\nD
== output
A
F
E
B
C
D
== why
The script prints `A` and `F`, then its microtask prints `E`. The first timer prints `B` and adds a microtask, which runs **before** the next timer, so `C` comes before `D`.
== step 9
| row Call stack: script
| row Microtasks: prints E
| row Tasks: prints B | prints D
| out: A
| out: F
The script runs first and leaves one microtask and two tasks.
== step 8
| row Call stack: microtask
| row Microtasks:
| out: E
The microtasks go before any task.
== step 3
| row Call stack: task
| row Microtasks: prints C
| row Tasks: prints D
| out: B
One task only. It adds a microtask.
== step 4
| row Call stack: microtask
| row Microtasks:
| out: C
Emptied before the next task.
== step 6
| row Call stack: task
| row Tasks:
| out: D
The second timer runs last.
@end

@deep Why timers drift
In a browser, when timers set other timers more than five deep, each further wait is at least 4 ms.

A tab in the background may have its timers slowed to once a second or less. `setInterval(f, ms)` queues `f` again and again, and each run can be late, so counting runs is a poor clock. To show elapsed time, subtract the `Date.now()` from the start from the `Date.now()` of now.
@end

@ask
? Does `setTimeout(f, 0)` run `f` at once?
No. It runs after the current code, all microtasks and any task already waiting.
? An interviewer asks you to explain the event loop. What do you say?
"One call stack. When it's empty, all microtasks run, then the browser may redraw, then the next task from the queue. The host does the waiting." Then expect a print-order puzzle.
? If there's one thread, how can several downloads happen together?
The host does the downloading outside your thread. Only your callbacks take turns on it.
? Is there only one task queue?
A browser keeps several, for clicks, timers and network, and may choose between them. Timers with the same delay still run in the order you set them.
@end

@card After a task finishes, what runs next? :: Every microtask, including new ones, then maybe a redraw, then the next task.
@card What does the delay in <code>setTimeout</code> promise? :: A minimum. The callback is queued after that time and runs when the thread is free.
@card Why doesn't <code>try</code> around <code>setTimeout</code> catch the callback's errors? :: The callback runs later as its own task, after the <code>try</code> has been left.
