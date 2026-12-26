---
title: Terminus: build a reactive store
goal: Build state that updates whatever depends on it.
min: 40
v: 2
capstone: yes
needs: js/closures, js/maps-sets, js/errors
---
A spreadsheet cell that adds up two others changes when either of them does. You never tell it to. Many UI libraries give values in a program the same ability, usually under the name **signals**.

@pic Change one, and the total follows
<svg viewBox="0 0 460 176">
  <rect class="box" x="10" y="14" width="150" height="50" rx="8"/>
  <text class="code" x="85" y="45">price: 100</text>
  <rect class="box" x="10" y="112" width="150" height="50" rx="8"/>
  <text class="code" x="85" y="143">qty: 2</text>
  <rect class="main" x="290" y="63" width="160" height="50" rx="8"/>
  <text class="code" x="370" y="94">total: 200</text>
  <path d="M160 39l116 40M160 137l116-40"/>
  <path class="solid" d="M290 84l-16 2 5-13zM290 92l-16-2 5 13z"/>
</svg>
== alt
Two values, price and qty, each with an arrow to total, which is worked out from them.
@end

@quiz In plain JavaScript you write `let total = price * qty;` and then change `qty`. What happens to `total`?
- It's worked out again | A spreadsheet would do that. A variable holds the number that was computed at the time.
+ Nothing, it keeps the old number | Right. To follow a change, something has to remember to run the sum again. That's what you're building.
- It becomes `undefined` | Changing one variable never empties another.
@end

You'll build this in five steps from things you know: closures, a `Set` of functions and `finally`. Work each step like a classic: say what it promises, list the awkward cases, then write it.

## Step 1: a signal

A **signal** is a value that can tell others when it changes. You read it with `get`, change it with `set`, and ask to be told with `subscribe`.

@word ~signal, signals :: A value that keeps a list of who to tell when it changes.

@pic What one signal holds
<svg viewBox="0 0 460 196">
  <rect class="box" x="140" y="12" width="310" height="172" rx="12"/>
  <text class="soft" x="295" y="38">inside signal(100)</text>
  <rect class="main" x="165" y="58" width="120" height="46" rx="8"/>
  <text class="code" x="225" y="87">value</text>
  <rect class="mark" x="305" y="58" width="120" height="46" rx="8"/>
  <text class="code" x="365" y="87">listeners</text>
  <text class="code" x="295" y="140">get  set</text>
  <text class="code" x="295" y="166">subscribe</text>
  <text class="start" x="10" y="140">your code</text>
  <path d="M96 135h96"/>
  <path class="solid" d="M192 127l14 8-14 8z"/>
</svg>
== alt
The value and the set of listeners are closed inside. Your code only reaches the functions get, set and subscribe.
@end

@code js Step 1: a signal
`signal(value)` returns an object with `get()`, `set(next)` and `subscribe(fn)`. `subscribe` returns a function that stops the subscription. Setting the same value again tells nobody, where "same" means `Object.is`.
== starter
function signal(value) {
  return {
    get: () => value,
    set: (next) => { value = next; },
    subscribe: (fn) => () => {},
  };
}
== solution
function signal(value) {
  const listeners = new Set();
  return {
    get: () => value,
    set: (next) => {
      if (Object.is(next, value)) return;
      value = next;
      for (const fn of [...listeners]) fn();
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    },
  };
}
== tests
const n = signal(1);
let calls = 0;
const stop = n.subscribe(() => { calls++; });
n.set(2);
check("told about a change", calls, 1);
n.set(2);
check("same value: no news", calls, 1);
stop();
n.set(3);
check("stopped listening", calls, 1);
check("still holds the value", n.get(), 3);
const bad = signal(NaN);
bad.subscribe(() => { calls++; });
bad.set(NaN);
check("NaN to NaN is no change", calls, 1);
== wrong
function signal(value) {
  const listeners = new Set();
  return {
    get: () => value,
    set: (next) => { if (next === value) return; value = next; for (const fn of [...listeners]) fn(); },
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
== hint
Keep the listeners in a `Set`. `subscribe` adds one and returns a function that removes it.
== hint
`NaN === NaN` is `false`. Compare with `Object.is`.
== why
The value and the listeners live in the closure, so the only way to change the value is `set`, and `set` is where the news goes out. `set` loops over a copy of the listeners, since a listener may add or remove one while you're looping.
@end

## Step 2: effects

Subscribing by hand means listing every value a piece of code uses, and keeping that list right as the code changes. The program can make the list itself.

An **effect** is a function that runs again when something it read changes. One shared variable, `active`, holds the function that's running now, and every `get` looks at it.

@word ~effect, effects :: A function that runs again when a value it read changes.

@walk js How a read leaves a trace
== code
let active = null;
const listeners = new Set();
let price = 100;
const get = () => { if (active) listeners.add(active); return price; };
const set = (next) => { price = next; for (const fn of [...listeners]) fn(); };
function show() { console.log("price is", get()); }
active = show;
show();
active = null;
set(120);
== step 7
| active = show
| listeners = empty
Before running the function, note that it's the one running.
== step 8 6 4
| listeners = show
| out: price is 100
`show` calls `get`. `get` sees something in `active` and adds it to this value's listeners.
== step 9
| active = null
Afterwards, clear it, so a later read by other code isn't recorded.
== step 10 5
| ask: set(120) runs. Who calls show this time? :: set, because get recorded it as a listener | the code on line 8 again
| out: price is 120
`set` runs every recorded function. Nobody subscribed by name.
@end

### Finding your own dependencies

`effect(fn)` runs `fn` at once, and again when any signal it read changes. An effect may create another effect inside it, and `fn` may throw.

@code js Step 2: effects that find their own dependencies
`effect(fn)` runs `fn` at once and again when any signal it read changes. An effect may create another effect inside it, and `fn` may throw.
== starter
let active = null;

function signal(value) {
  const listeners = new Set();
  return {
    get() {
      // if an effect is running, remember it
      return value;
    },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const fn of [...listeners]) fn();
    },
  };
}

function effect(fn) {
  fn();
}
== solution
let active = null;

function signal(value) {
  const listeners = new Set();
  return {
    get() {
      if (active) listeners.add(active);
      return value;
    },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const fn of [...listeners]) fn();
    },
  };
}

function effect(fn) {
  const run = () => {
    const outer = active;
    active = run;
    try {
      fn();
    } finally {
      active = outer;
    }
  };
  run();
}
== tests
const first = signal("Asha"), last = signal("Rao"), log = [];
effect(() => log.push(first.get() + " " + last.get()));
check("runs at once", log, ["Asha Rao"]);
last.set("Iyer");
check("reruns on change", log.at(-1), "Asha Iyer");
const other = signal(0);
other.set(1);
check("ignores signals it never read", log.length, 2);
check("active is cleared afterwards", active, null);
try { effect(() => { throw new Error("oops"); }); } catch {}
check("also after a throw", active, null);
const a = signal(1), b = signal(1);
let outerRuns = 0;
effect(() => { outerRuns++; effect(() => a.get()); b.get(); });
b.set(2);
check("the outer effect still listens after an inner one", outerRuns, 2);
== wrong
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) {
  const run = () => { active = run; fn(); active = null; };
  run();
}
== hint
Wrap `fn` in a function of your own, `run`. It sets `active`, calls `fn` and puts `active` back. `run` is what signals should remember.
== hint
Save the old value of `active` first and restore it in `finally`. Setting it to `null` would cut off an outer effect.
== why
Restoring the old value makes `active` behave like a stack of running effects. `finally` means a thrown error can't leave a dead effect in `active`, collecting every later read.
@end

## Step 3: computed values

A **computed** value is worked out from signals and keeps itself up to date. It reads like a signal but has no `set`.

@pic A computed value sits in the middle
<svg viewBox="0 0 460 146">
  <rect class="box" x="10" y="20" width="110" height="48" rx="8"/>
  <text class="code" x="65" y="50">price</text>
  <rect class="box" x="10" y="80" width="110" height="48" rx="8"/>
  <text class="code" x="65" y="110">qty</text>
  <rect class="main" x="170" y="50" width="120" height="48" rx="8"/>
  <text class="code" x="230" y="80">total</text>
  <rect class="box" x="340" y="50" width="110" height="48" rx="8"/>
  <text class="code" x="395" y="80">effect</text>
  <path d="M120 44l50 24M120 104l50-24M290 74h50"/>
  <text class="soft" x="230" y="128">listens and tells</text>
</svg>
== alt
price and qty feed total, and total feeds an effect. total listens to its inputs and is listened to by whoever reads it.
@end

@code js Step 3: computed values
Add `computed(fn)`: a read-only signal, with `get` alone, whose value comes from other signals. `signal` and `effect` are given.
== starter
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) {
  const run = () => { const outer = active; active = run; try { fn(); } finally { active = outer; } };
  run();
}

function computed(fn) {
}
== solution
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) {
  const run = () => { const outer = active; active = run; try { fn(); } finally { active = outer; } };
  run();
}

function computed(fn) {
  const result = signal(undefined);
  effect(() => result.set(fn()));
  return { get: result.get };
}
== tests
const price = signal(100), qty = signal(2);
const total = computed(() => price.get() * qty.get());
check("computes", total.get(), 200);
qty.set(3);
check("updates", total.get(), 300);
const big = computed(() => total.get() > 250);
let runs = 0;
effect(() => { big.get(); runs++; });
price.set(110);
check("no rerun when the result is the same", runs, 1);
check("read-only", total.set, undefined);
== wrong
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) {
  const run = () => { const outer = active; active = run; try { fn(); } finally { active = outer; } };
  run();
}
function computed(fn) {
  return { get: fn };
}
== hint
You already have both halves: an effect that does the calculating, and a signal that holds the answer and tells its listeners.
== hint
Make a signal, run an effect that does `result.set(fn())`, and return an object with only `get`.
== why
A computed value is a listener on one side and a signal on the other, so chains of them work with no extra code. `{ get: fn }` would give right numbers, but it recalculates on every read and tells readers about changes even when the result stayed the same.
@end

## Step 4: forget old dependencies

Step 2 only ever **adds** listeners. An effect that reads `nick` today and not tomorrow stays on `nick`'s list. It reruns for changes it doesn't care about, and it can't be collected while `nick` lives.

@pic Links have to work both ways
<svg viewBox="0 0 460 172">
  <rect class="box" x="10" y="56" width="140" height="56" rx="8"/>
  <text x="80" y="90">one effect</text>
  <rect class="good" x="300" y="12" width="150" height="48" rx="8"/>
  <text class="code" x="375" y="42">name</text>
  <rect class="bad" x="300" y="108" width="150" height="48" rx="8"/>
  <text class="code" x="375" y="138">nick</text>
  <path d="M150 74l150-38"/>
  <path class="dash" d="M150 94l150 38"/>
  <text class="soft" x="212" y="40">reads now</text>
  <text class="soft" x="212" y="150">read last time</text>
</svg>
== alt
An effect is still linked to nick, which it read last time, although it now reads name. The old link has to be cut.
@end

So before each rerun, the effect leaves every list it joined last time, and joins again as it reads. For that it has to know its lists. `clear()` empties a `Set` in one go.

@code js Step 4: forget old dependencies, and stop
Before each rerun, an effect leaves every list it joined last time, then joins again as it reads. `effect` also returns a `stop` function that leaves them for good.
== starter
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) {
  const run = () => { const outer = active; active = run; try { fn(); } finally { active = outer; } };
  run();
}
== solution
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() {
      if (active) {
        listeners.add(active);
        active.joined.add(listeners);
      }
      return value;
    },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) {
  let stopped = false;
  const leave = () => {
    for (const list of run.joined) list.delete(run);
    run.joined.clear();
  };
  const run = () => {
    if (stopped) return;
    leave();
    const outer = active;
    active = run;
    try { fn(); } finally { active = outer; }
  };
  run.joined = new Set();
  run();
  return () => { stopped = true; leave(); };
}
== tests
const useNick = signal(true), nick = signal("Bo"), name = signal("Robert");
const log = [];
const stop = effect(() => log.push(useNick.get() ? nick.get() : name.get()));
name.set("Bob");
check("an unread signal doesn't rerun it", log, ["Bo"]);
useNick.set(false);
check("switches branch", log, ["Bo", "Bob"]);
nick.set("Bobby");
check("the dropped dependency is forgotten", log.length, 2);
name.set("Bert");
check("the new one is followed", log.at(-1), "Bert");
stop?.();
name.set("Al");
useNick.set(true);
check("stop ends it", log.length, 3);
const go = signal(0);
let second = 0, stopSecond;
effect(() => { if (go.get() === 1) stopSecond?.(); });
stopSecond = effect(() => { go.get(); second++; });
go.set(1);
check("an effect stopped during an update stays stopped", second, 1);
== wrong
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) { listeners.add(active); active.joined.add(listeners); } return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) {
  const leave = () => { for (const list of run.joined) list.delete(run); run.joined.clear(); };
  const run = () => { leave(); const outer = active; active = run; try { fn(); } finally { active = outer; } };
  run.joined = new Set();
  run();
  return leave;
}
== hint
To leave a list, the effect has to know which lists it's on. Give `run` a `Set` of its own, and let `get` add the listener set to it.
== hint
`set` loops over a copy, so a stopped effect may still be in that copy. Keep a `stopped` flag and check it at the top of `run`.
== why
The links now go both ways: a signal knows its listeners and a listener knows its lists. The copy in `set` matters even more here. Looping over the live `Set` while `run` deletes itself and adds itself back would visit it again and again, for ever.
@end

## Step 5: batch

Setting two signals that one effect reads runs it twice, and the first run sees a half-finished update.

@flow Two writes, without and with a batch
== between Your code | The effect
== steps
1 > 2 set first name: it runs, sees a mix
1 > 2 set last name: it runs again
1 . batch: set both
1 > 2 runs once, sees both new values
@end

A **batch** holds effects back until all the writes are done. A counter of how deep you are lets batches sit inside batches.

@code js Step 5: batch
`batch(fn)` runs `fn`. Values change at once, but effects wait until the outermost batch ends, then each runs once. If `fn` throws, the waiting effects still run and later writes behave normally.
== starter
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) {
  const run = () => { const outer = active; active = run; try { fn(); } finally { active = outer; } };
  run();
}

function batch(fn) {
  fn();
}
== solution
let active = null;
let depth = 0;
const waiting = new Set();
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const fn of [...listeners]) {
        if (depth > 0) waiting.add(fn);
        else fn();
      }
    },
  };
}
function effect(fn) {
  const run = () => { const outer = active; active = run; try { fn(); } finally { active = outer; } };
  run();
}

function batch(fn) {
  depth++;
  try {
    fn();
  } finally {
    depth--;
    if (depth === 0) {
      const due = [...waiting];
      waiting.clear();
      for (const run of due) run();
    }
  }
}
== tests
const a = signal(1), b = signal(2);
const log = [];
effect(() => log.push(a.get() + b.get()));
let inside;
batch(() => { a.set(10); inside = a.get(); b.set(20); });
check("one run, with both new values", log, [3, 30]);
check("values change at once inside", inside, 10);
batch(() => { batch(() => a.set(11)); b.set(21); });
check("nested batches run it once, at the end", log, [3, 30, 32]);
try { batch(() => { a.set(12); throw new Error("x"); }); } catch {}
check("a throw still delivers", log.at(-1), 33);
b.set(30);
check("later writes work as before", log.at(-1), 42);
== wrong
let active = null;
let batching = false;
const waiting = new Set();
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const fn of [...listeners]) { if (batching) waiting.add(fn); else fn(); } },
  };
}
function effect(fn) {
  const run = () => { const outer = active; active = run; try { fn(); } finally { active = outer; } };
  run();
}
function batch(fn) {
  batching = true;
  fn();
  batching = false;
  for (const run of waiting) run();
  waiting.clear();
}
== hint
While a batch is open, `set` should put listeners into a shared `Set` and not call them. A set keeps each one once.
== hint
Count how deep you are, rather than using `true` and `false`. Lower the count in `finally`, and run the waiting effects when it reaches 0.
== why
The `Set` removes repeats for free, and the counter makes an inner batch leave the delivery to the outer one. Copy and clear the waiting list before running it, so writes made by those effects start fresh.
@end

### What you'd say about it

@why Why signals track reads
The other approach to keeping a screen current is to redraw everything and compare the result with what was there. That's predictable, and its cost grows with the size of the screen. Signals do work only for code that read the value that changed. The price is bookkeeping in memory, and dependencies you can't see by looking at a list.
@end

@open A teammate asks why the app shouldn't redraw everything on each change. Give a fair answer covering both sides.
== model
Redrawing everything is simpler and often fast enough, and React does a version of it: it runs components again and compares the result. It gets slow with big lists, heavy components or frequent updates such as dragging and live prices. Signals update only what read the value, so the cost follows the size of the change instead of the size of the page. The price is that dependencies are invisible, listeners have to be cleaned up, and a value read outside an effect won't update. I'd start with whatever the framework does, measure, and use signals where the profile shows a problem.
== rubric
- Says when full redraws are fine
- Says when they become slow
- Names a real cost of signals
- Suggests measuring before deciding
@end

@deep What real libraries add
In your version a computed value recalculates whenever its inputs change, even if nobody reads it, and reading it inside a batch gives the old result.

Libraries often calculate on demand instead: a write marks the value as out of date, and the next read works it out. That also handles the "diamond", where an effect reads both a signal and something computed from it and could otherwise run twice, once with a mismatched pair.
@end

@ask
? What if an effect writes a signal that it reads?
Each write that changes the value runs it again. If the value never settles, you get a stack overflow. Libraries detect this and report it.
? Why don't reads after an `await` get tracked?
`effect` puts `active` back as soon as `fn` returns, and an async function returns at its first `await`. Reads made later find `active` empty.
? Can these have types?
Yes. Typing it as `signal<T>` is a good next exercise: the code stays the same and the types stop you putting text into a number signal.
@end

@card How does an effect know what it depends on? :: While it runs, it's stored in a shared variable. Each signal it reads adds it to its listeners.
@card Why must an effect leave its old lists before rerunning? :: What it reads can change from run to run. Old links cause useless reruns and keep memory alive.
@card How does <code>batch</code> make an effect run once? :: Writes collect listeners in a Set while a depth counter is above 0. They run when it returns to 0.
