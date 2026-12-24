---
title: Terminus: build a reactive store
goal: Build the heart of a UI framework: state that updates whatever depends on it.
min: 25
capstone: yes
needs: js/functions, js/generics
---
Signals power Solid, Vue, Preact and Angular. The idea: a value that knows who's reading it, and tells them when it changes. The core fits on one screen.

@code ts Step 1: a signal
`signal(value)` returns an object with `get()`, `set(next)` and `subscribe(fn)`. `subscribe` returns a function that stops the subscription. Setting the same value again tells nobody.
== starter
function signal<T>(value: T) {
  return {
    get: () => value,
    set: (next: T) => { value = next; },
    subscribe: (fn: () => void) => () => {},
  };
}
== solution
function signal<T>(value: T) {
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next: T) => {
      if (Object.is(next, value)) return;
      value = next;
      for (const fn of [...listeners]) fn();
    },
    subscribe: (fn: () => void) => {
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
stop(); n.set(3);
check("stopped listening", calls, 1);
check("still holds the value", n.get(), 3);
// @ts-expect-error: a number signal can't hold text
n.set("four");
== hint
Keep the listeners in a `Set`. `subscribe` adds one, and returns a function that removes it.
== why
Copying the set with `[...listeners]` matters: a listener might unsubscribe while you're looping.
@end

@code js Step 2: effects that find their own dependencies
Subscribing by hand is a chore. `effect(fn)` should run `fn` at once, note every signal it reads, and run it again when any of them changes.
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
const other = signal(0); other.set(1);
check("ignores signals it never read", log.length, 2);
check("active is cleared afterwards", active, null);
== wrong
let active = null;
function signal(value) {
  const listeners = new Set();
  return {
    get() { if (active) listeners.add(active); return value; },
    set(next) { value = next; for (const fn of [...listeners]) fn(); },
  };
}
function effect(fn) { active = fn; fn(); }
== hint
Keep the running effect in a shared variable, `active`. When a signal is read and `active` is set, add it to the listeners.
== hint
Clear `active` when the effect finishes, even if it throws. That's a job for `finally`.
== why
No magic: reading leaves a trace. This is exactly how frameworks know what to redraw.
@end

@code js Step 3: computed values
Add `computed(fn)`: a read-only signal whose value comes from others. Both `signal` and `effect` are given.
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
  const s = signal(undefined);
  effect(() => s.set(fn()));
  return { get: s.get };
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
== hint
You already have both parts: an `effect` that writes its result into a `signal`.
== why
Three small functions and you have fine-grained reactivity. Real libraries add batching, cleanup and lazy evaluation on top.
@end

@open A teammate asks why the app shouldn't just redraw everything on each change. Give a fair answer covering both sides.
== model
Redrawing everything is simpler and often fast enough, which is why React does a version of it and compares the result. It gets slow with big lists, heavy components or frequent updates such as dragging and live prices. Signals update only what read the value, so the cost follows the size of the change instead of the size of the page. The price is that dependencies are invisible, and reading a value outside an effect silently won't update. I'd start simple, measure, and use signals where the profile shows a problem.
== rubric
- Says when full redraws are fine
- Says when they become slow
- Names a real cost of signals
- Suggests measuring before deciding
@end

@ask
? Why did my effect run too many times?
Setting two signals runs it twice. Libraries offer `batch`, which waits until both are set.
? What if an effect changes a signal it reads?
It loops for ever. Frameworks detect that and stop with an error.
@end

@card How does an effect know what it depends on? :: While it runs, it's stored in a shared variable. Each signal it reads adds it to its listeners.
