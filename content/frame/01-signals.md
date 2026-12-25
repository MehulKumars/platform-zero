---
title: Signals
goal: Build a signal, an effect and a computed value, and see how one change reaches only what used it.
min: 28
needs: js/functions, react/state
---
In React, you call a setter and your component runs again. Vue, Svelte and Angular lean on a different tool: a value that remembers who read it. It's usually called a **signal**. Here's a tiny one, with no memory of readers yet.

@predict js What does this print?
function signal(value) {
  return {
    get: () => value,
    set: (next) => { value = next; },
  };
}
const price = signal(10);
const label = `Price: ${price.get()}`;
price.set(12);
console.log(label);
console.log(price.get());
== options
Price: 10\n12
Price: 12\n12
Price: 10\n10
== output
Price: 10
12
== why
`label` is a plain string. It was built once, from the number that was there at the time, and it kept no connection to `price`. A copy never follows its original. For the label to follow, something has to **run that line again** when `price` changes.
@end

## A function that runs again

An **effect** is a function you hand over to be run now, and again later when something it used has changed. You never list what it uses. That gets written down while it runs.

The trick is one shared variable, here called `active`. It holds the effect that's running at this moment, or `null`. A signal's `get` looks at it: if an effect is in there, the signal adds it to its **subscribers**, the list of who to tell about changes. The list is a `Set`, which holds each thing only once.

@code js Make reading leave a trace
`effect(fn)` should run `fn` now, and again whenever a signal that `fn` read gets a new value. Effects can be created inside other effects, so put back whatever `active` held before.
== starter
let active = null;

function signal(value) {
  const readers = new Set();
  return {
    get() {
      return value;
    },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const run of [...readers]) run();
    },
  };
}

function effect(fn) {
  fn();
}
== solution
let active = null;

function signal(value) {
  const readers = new Set();
  return {
    get() {
      if (active) readers.add(active);
      return value;
    },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const run of [...readers]) run();
    },
  };
}

function effect(fn) {
  const run = () => {
    const before = active;
    active = run;
    try {
      fn();
    } finally {
      active = before;
    }
  };
  run();
}
== tests
const bikes = signal(5), shop = signal("Harbour");
const log = [];
effect(() => log.push(`${shop.get()}: ${bikes.get()}`));
check("runs straight away", log, ["Harbour: 5"]);
bikes.set(4);
check("runs again on a change", log.at(-1), "Harbour: 4");
const other = signal(1);
other.set(2);
check("ignores what it never read", log.length, 2);
const later = signal(0);
later.get();
later.set(1);
check("a read outside an effect is not recorded", log.length, 2);
const outerValue = signal("a");
let outerRuns = 0;
effect(() => {
  outerRuns++;
  effect(() => {});
  outerValue.get();
});
outerValue.set("b");
check("reads after an inner effect still count for the outer one", outerRuns, 2);
== wrong
let active = null;
function signal(value) {
  const readers = new Set();
  return {
    get() { if (active) readers.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const run of [...readers]) run(); },
  };
}
function effect(fn) {
  const run = () => { active = run; fn(); active = null; };
  run();
}
== hint
In `get`, if `active` is set, add it to `readers`.
== hint
`effect` needs a wrapper, `run`, that saves the old value of `active`, sets `active = run`, calls `fn`, and puts the old value back.
== hint
`const before = active; active = run; try { fn(); } finally { active = before; }`
== why
Each call of `run` keeps its own `before`. When effects nest, those saved values form a **stack**: the last effect to start is the first to finish, and each one hands `active` back to the one that was running around it. Setting `active = null` instead would cut the outer effect off halfway. `finally` makes sure this happens even if `fn` throws.
@end

`set` has a check of its own: `Object.is(next, value)`. It's JavaScript's test for "the very same value". If you set a signal to what it already holds, nobody is told. For objects and arrays, "same" means the same object in memory, so pushing into an array and setting that same array again tells nobody.

## Dependencies can change between runs

The signals an effect has read are its **dependencies**. An effect might read `name` only while a switch is on. So the right list is whatever it read **last time**, and old entries have to go.

@code js Forget before you read again
This version records both directions: each signal knows its effects, and each effect knows which sets it's in. At the start of every run, take the effect out of all of them. Reading will put back what's still needed.
== starter
let active = null;

function signal(value) {
  const readers = new Set();
  return {
    get() {
      if (active) {
        readers.add(active);
        active.lists.add(readers);
      }
      return value;
    },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const e of [...readers]) e.run();
    },
  };
}

function effect(fn) {
  const e = {
    lists: new Set(),
    run() {
      // forget what the last run read
      const before = active;
      active = e;
      try {
        fn();
      } finally {
        active = before;
      }
    },
  };
  e.run();
}
== solution
let active = null;

function signal(value) {
  const readers = new Set();
  return {
    get() {
      if (active) {
        readers.add(active);
        active.lists.add(readers);
      }
      return value;
    },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const e of [...readers]) e.run();
    },
  };
}

function effect(fn) {
  const e = {
    lists: new Set(),
    run() {
      for (const readers of e.lists) readers.delete(e);
      e.lists.clear();
      const before = active;
      active = e;
      try {
        fn();
      } finally {
        active = before;
      }
    },
  };
  e.run();
}
== tests
const full = signal("Margaret"), nick = signal("Peg"), useNick = signal(true);
const seen = [];
effect(() => seen.push(useNick.get() ? nick.get() : full.get()));
check("starts with the nickname", seen, ["Peg"]);
useNick.set(false);
check("switches to the full name", seen.at(-1), "Margaret");
nick.set("Meg");
check("the unused nickname no longer wakes it", seen.length, 2);
full.set("Maggie");
check("the name it does use still does", seen.at(-1), "Maggie");
useNick.set(true);
check("switching back picks it up again", seen.at(-1), "Meg");
== wrong
let active = null;
function signal(value) {
  const readers = new Set();
  return {
    get() { if (active) { readers.add(active); active.lists.add(readers); } return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const e of [...readers]) e.run(); },
  };
}
function effect(fn) {
  const e = { lists: new Set(), run() { e.lists.clear(); const before = active; active = e; try { fn(); } finally { active = before; } } };
  e.run();
}
== hint
Loop over `e.lists`. Each entry is one signal's set of readers, so delete `e` from it.
== hint
`for (const readers of e.lists) readers.delete(e);` and then `e.lists.clear();`
== why
React asks you to write the dependency array. Signals work it out by watching each run, so the list can differ from one run to the next.
@end

Here are those rules on a small program. It's the code you just wrote, used like this:

```js
const open = signal(false);
const name = signal('Ada');
effect(() => console.log(open.get() ? name.get() : 'closed'));
name.set('Bo');
open.set(true);
name.set('Cy');
open.set(false);
```

@walk text Who is subscribed, line by line
== step
| active = the effect
| open subscribers = the effect
| name subscribers = nobody
| out: closed
`effect` runs the function at once, with itself in `active`. `open.get()` records it. `open` is `false`, so `name.get()` is never reached.
== step
| active = null
| ask: `name.set('Bo')` runs now. What happens? :: Nothing is printed | It prints Bo | It prints closed
`name` changes, but its set of subscribers is empty. Nobody read it on the last run, so nobody is told.
== step
| active = the effect
| name subscribers = the effect
| out: Bo
`open.set(true)` wakes the effect. It leaves every set, then reads again. This run takes the other branch, so it joins both `open` and `name`.
== step
| out: Cy
`name.set('Cy')` now reaches the effect, because the last run read `name`.
== step
| name subscribers = nobody
| out: closed
`open.set(false)` wakes it. It leaves both sets and joins only `open` again. From here, changing `name` does nothing.
== step
| active = null
Between runs `active` is `null`. A `get` called from ordinary code records nothing.
@end

## Only reads that happen during the run

`active` is put back the moment the function returns. An `async` function returns early: at its first `await` it hands back a promise, and the rest of it runs later.

@predict js How many times does the effect run?
let active = null;
function signal(value) {
  const readers = new Set();
  return {
    get() { if (active) readers.add(active); return value; },
    set(next) { value = next; for (const run of [...readers]) run(); },
  };
}
function effect(fn) {
  const run = () => { active = run; fn(); active = null; };
  run();
}

const room = signal('A');
const guest = signal('Noor');
let runs = 0;

effect(async () => {
  runs++;
  const r = room.get();
  await null;
  const g = guest.get();
});

await sleep(10); // let the effect finish
guest.set('Ivan');
room.set('B');
console.log(runs);
== options
3
2
1
== output
2
== why
`room.get()` happens during the run, so it's recorded. `guest.get()` happens after the `await`, when `active` is already `null` again, so `guest` never hears about the effect. Changing `guest` does nothing and changing `room` runs it a second time.

The effects in Vue, Svelte and Angular follow the same rule. Read what you depend on **before** the first `await`.
@end

## Computed values

A **computed** value is made from other signals, like a total made from a price and a quantity. It plays two parts. It **reads** signals, so it subscribes to them like an effect. Effects read **it**, so it has subscribers like a signal.

It's also **lazy**: it works nothing out until somebody reads it. It keeps the answer, a **cache**, and hands the same one back until a source changes. A change only marks it **dirty**, meaning "your answer is out of date". The mark travels forward right away (push). The new answer is calculated at the next read (pull).

@code js Write a lazy computed
`signal` and `effect` are finished. A source calls `.run()` on each subscriber when it changes. Finish `computed(fn)`: mark yourself dirty in `run` and tell your readers, and in `get` recalculate only when dirty.
== starter
let active = null;

function subscribe(readers) {
  if (active) {
    readers.add(active);
    active.lists.add(readers);
  }
}

function runTracked(node, fn) {
  for (const readers of node.lists) readers.delete(node);
  node.lists.clear();
  const before = active;
  active = node;
  try {
    return fn();
  } finally {
    active = before;
  }
}

function signal(value) {
  const readers = new Set();
  return {
    get() { subscribe(readers); return value; },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const r of [...readers]) r.run();
    },
  };
}

function effect(fn) {
  const node = { lists: new Set(), run: () => runTracked(node, fn) };
  node.run();
}

function computed(fn) {
  return {
    get() {
      return fn();
    },
  };
}
== solution
let active = null;

function subscribe(readers) {
  if (active) {
    readers.add(active);
    active.lists.add(readers);
  }
}

function runTracked(node, fn) {
  for (const readers of node.lists) readers.delete(node);
  node.lists.clear();
  const before = active;
  active = node;
  try {
    return fn();
  } finally {
    active = before;
  }
}

function signal(value) {
  const readers = new Set();
  return {
    get() { subscribe(readers); return value; },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const r of [...readers]) r.run();
    },
  };
}

function effect(fn) {
  const node = { lists: new Set(), run: () => runTracked(node, fn) };
  node.run();
}

function computed(fn) {
  const readers = new Set();
  let value;
  let dirty = true;
  const node = {
    lists: new Set(),
    run() {
      if (dirty) return;
      dirty = true;
      for (const r of [...readers]) r.run();
    },
  };
  return {
    get() {
      subscribe(readers);
      if (dirty) {
        value = runTracked(node, fn);
        dirty = false;
      }
      return value;
    },
  };
}
== tests
const price = signal(4), count = signal(2);
let sums = 0;
const total = computed(() => { sums++; return price.get() * count.get(); });
check("nothing is worked out before the first read", sums, 0);
check("the first read gives the answer", total.get(), 8);
total.get();
check("a second read uses the cache", sums, 1);
price.set(5);
price.set(6);
check("changes alone work nothing out", sums, 1);
check("the next read is up to date", total.get(), 12);
check("and it was calculated once for both changes", sums, 2);
const shown = [];
effect(() => shown.push(total.get()));
count.set(3);
check("an effect that reads it hears about its sources", shown, [12, 18]);
== wrong
let active = null;
function subscribe(readers) { if (active) { readers.add(active); active.lists.add(readers); } }
function runTracked(node, fn) {
  for (const readers of node.lists) readers.delete(node);
  node.lists.clear();
  const before = active; active = node;
  try { return fn(); } finally { active = before; }
}
function signal(value) {
  const readers = new Set();
  return {
    get() { subscribe(readers); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const r of [...readers]) r.run(); },
  };
}
function effect(fn) { const node = { lists: new Set(), run: () => runTracked(node, fn) }; node.run(); }
function computed(fn) {
  const result = signal(undefined);
  effect(() => result.set(fn()));
  return { get: result.get };
}
== hint
You need three things kept between calls: the set of readers, the cached value and a `dirty` flag that starts as `true`.
== hint
The computed needs a `node` with `lists` and `run`, so that its sources can subscribe it. Its `run` sets `dirty = true` and calls `run` on its readers.
== hint
In `get`: `subscribe(readers)`, then `if (dirty) { value = runTracked(node, fn); dirty = false; }`, then return `value`.
== why
The common first attempt is a signal that an effect keeps filled. It gives right answers, but it calculates on every change even when nobody is looking. The lazy one does the work only when a value is wanted.
@end

The real libraries add one step you left out. After recalculating, they compare the new answer with the old one. If it's the same, readers that would see no difference aren't run again. A computed `isExpensive` can watch a price move from 120 to 130 and stay `true`, and the badge that reads it is left alone.

## The diamond

Now let two computed values use one source, and one effect use both. Drawn out, the arrows make a diamond. If each subscriber runs the instant it's told, the effect is told by one side before the other side has even been marked.

The fix is **batching**: first mark everything that's out of date, and only then run the effects, each once.

@predict js What gets printed?
let active = null, queue = null;
function signal(value) {
  const readers = new Set();
  return {
    get() { if (active) readers.add(active); return value; },
    set(next) { value = next; for (const r of [...readers]) r.notify(); },
  };
}
function computed(fn) {
  const readers = new Set();
  let value, dirty = true;
  const node = { notify() { dirty = true; for (const r of [...readers]) r.notify(); } };
  return {
    get() {
      if (active) readers.add(active);
      if (dirty) {
        const before = active; active = node;
        value = fn(); dirty = false; active = before;
      }
      return value;
    },
  };
}
function effect(fn) {
  const node = {
    run() { const before = active; active = node; fn(); active = before; },
    notify() { if (queue) queue.add(node); else node.run(); },
  };
  node.run();
}
function batch(fn) {
  queue = new Set();
  fn();
  const waiting = queue; queue = null;
  for (const node of waiting) node.run();
}

const base = signal(1);
const double = computed(() => base.get() * 2);
const triple = computed(() => base.get() * 3);
effect(() => console.log(double.get() + triple.get()));

base.set(2);
batch(() => base.set(3));
== options
5\n10\n15
5\n7\n10\n15
5\n7\n10\n12\n15
== output
5
7
10
15
== why
Without a batch, one write ran the effect twice, and the first of those runs printed 7: a new `double` added to an old `triple`. That number never was true. With the batch, both computed values were marked before the effect ran, so it ran once and saw only new values. Vue, Svelte and Angular all queue effects for you, so you don't write `batch` yourself.
== step 41
| out: 5
The first run. `double` is 2 and `triple` is 3.
== step 43
| out: 7
| out: 10
`base` tells `double` first, which tells the effect, which runs at once. `double` is 4, but `triple` hasn't been marked yet and hands back its cached 3. Then `base` tells `triple`, and the effect runs again: 4 plus 6.
== step 44
| out: 15
Inside the batch the effect only joins the queue. It joins twice and a `Set` keeps one. By the time it runs, both sides are marked: 6 plus 9.
@end

@rule What happens when signals, computed values and effects meet
1. A `get` records the reader only if it happens while that effect or computed is running, before any `await`.
2. Each run first forgets the old dependencies, then records new ones.
3. A `set` with the same value (`Object.is`) does nothing.
4. A new value marks dependent computed values dirty at once and queues dependent effects.
5. A computed recalculates when somebody reads it and it's dirty. Otherwise it hands back the cached answer.
6. Queued effects run once each, after the marking is done.
7. An effect that writes a new value to something it reads wakes itself. It stops only if a later run writes nothing new.
@end

@why Why reading is what subscribes you
React has you list an effect's dependencies by hand. A list written by hand can be wrong: forget one entry and the screen goes stale. Recording each read removes the list, and it follows `if` branches by itself.

The price is that the links are invisible. Nothing in the code says who will run when you set a value, so a surprising update can be hard to trace. A read that happens after an `await`, or on a copy, silently records nothing.
@end

## Put it on a page

Once reading is tracked, each piece of the screen can have its own effect. Nothing needs comparing: the change already knows where to go.

@web html A bike rental desk
Every change on this page rewrites all three lines. Replace `draw()` so that each line has its own `effect`, and make `total` a `computed`. `signals.js` holds what you built.
== file app.js
import { signal, computed, effect } from './signals.js';

const rider = signal('');
const hours = signal(1);

const greeting = document.querySelector('#greeting');
const count = document.querySelector('#count');
const cost = document.querySelector('#cost');

function draw() {
  greeting.textContent = `Hello, ${rider.get() || 'rider'}`;
  count.textContent = `Hours: ${hours.get()}`;
  cost.textContent = `Total: €${hours.get() * 6}`;
}

document.querySelector('#rider').addEventListener('input', (e) => {
  rider.set(e.target.value);
  draw();
});
document.querySelector('#more').addEventListener('click', () => {
  hours.set(hours.get() + 1);
  draw();
});
draw();
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <title>Bike rental</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1 id="greeting"></h1>
      <label>Rider name <input id="rider" autocomplete="off"></label>
      <p id="count"></p>
      <button id="more">Add an hour</button>
      <p id="cost"></p>
    </main>
    <script type="module" src="app.js"></script>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; margin: 24px; line-height: 1.5; }
main { display: grid; gap: 12px; justify-items: start; }
h1 { margin: 0; font-size: 1.5rem; }
p { margin: 0; }
input, button { font: inherit; padding: 8px 12px; }
== lock signals.js
let active = null;

function subscribe(readers) {
  if (active) {
    readers.add(active);
    active.lists.add(readers);
  }
}

function runTracked(node, fn) {
  for (const readers of node.lists) readers.delete(node);
  node.lists.clear();
  const before = active;
  active = node;
  try {
    return fn();
  } finally {
    active = before;
  }
}

export function signal(value) {
  const readers = new Set();
  return {
    get() { subscribe(readers); return value; },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const r of [...readers]) r.run();
    },
  };
}

export function effect(fn) {
  const node = { lists: new Set(), run: () => runTracked(node, fn) };
  node.run();
}

export function computed(fn) {
  const readers = new Set();
  let value;
  let dirty = true;
  const node = {
    lists: new Set(),
    run() {
      if (dirty) return;
      dirty = true;
      for (const r of [...readers]) r.run();
    },
  };
  return {
    get() {
      subscribe(readers);
      if (dirty) {
        value = runTracked(node, fn);
        dirty = false;
      }
      return value;
    },
  };
}
== solve app.js
import { signal, computed, effect } from './signals.js';

const rider = signal('');
const hours = signal(1);
const total = computed(() => hours.get() * 6);

const greeting = document.querySelector('#greeting');
const count = document.querySelector('#count');
const cost = document.querySelector('#cost');

effect(() => { greeting.textContent = `Hello, ${rider.get() || 'rider'}`; });
effect(() => { count.textContent = `Hours: ${hours.get()}`; });
effect(() => { cost.textContent = `Total: €${total.get()}`; });

document.querySelector('#rider').addEventListener('input', (e) => rider.set(e.target.value));
document.querySelector('#more').addEventListener('click', () => hours.set(hours.get() + 1));
== wrong app.js | one effect that reads everything, so every change still rewrites every line
import { signal, computed, effect } from './signals.js';

const rider = signal('');
const hours = signal(1);
const total = computed(() => hours.get() * 6);

effect(() => {
  document.querySelector('#greeting').textContent = `Hello, ${rider.get() || 'rider'}`;
  document.querySelector('#count').textContent = `Hours: ${hours.get()}`;
  document.querySelector('#cost').textContent = `Total: €${total.get()}`;
});

document.querySelector('#rider').addEventListener('input', (e) => rider.set(e.target.value));
document.querySelector('#more').addEventListener('click', () => hours.set(hours.get() + 1));
== tests
test('the greeting follows the name box', async () => {
  await user.type(screen.getByLabelText('Rider name'), 'Mei');
  expect($('#greeting')).toHaveTextContent('Hello, Mei');
});
test('adding an hour updates the hours and the total', async () => {
  await user.click(screen.getByRole('button', { name: 'Add an hour' }));
  expect($('#count')).toHaveTextContent('Hours: 2');
  expect($('#cost')).toHaveTextContent('Total: €12');
});
test('adding an hour leaves the greeting untouched', async () => {
  const changes = [];
  const watch = new MutationObserver((list) => changes.push(...list));
  watch.observe($('#greeting'), { childList: true, characterData: true, subtree: true });
  await user.click(screen.getByRole('button', { name: 'Add an hour' }));
  await wait(20);
  watch.disconnect();
  expect(changes.length).toBe(0);
});
test('typing a name leaves the total untouched', async () => {
  const changes = [];
  const watch = new MutationObserver((list) => changes.push(...list));
  watch.observe($('#cost'), { childList: true, characterData: true, subtree: true });
  await user.type(screen.getByLabelText('Rider name'), 'Al');
  await wait(20);
  watch.disconnect();
  expect(changes.length).toBe(0);
});
== hint
One effect per element. Move each line of `draw` into its own `effect(() => { ... })`.
== hint
`const total = computed(() => hours.get() * 6);`, then read `total.get()` in the cost effect.
== hint
The listeners only need to call `set`. Delete `draw` and every call to it.
== why
The event handlers now change data and nothing else. Which parts of the page care is decided by what each effect reads. This is called **fine-grained** updating.
@end

@quiz `count` holds 3. Each effect below is created on its own. Which of them finish, instead of running over and over?
+ `effect(() => total.set(count.get() * 2))` | It writes a signal it never reads, so it doesn't wake itself.
- `effect(() => count.set(count.get() + 1))` | It reads `count`, then writes a new value to it, which wakes it, which writes again. In your toy this ends in a stack overflow error.
+ `effect(() => count.set(Math.min(count.get(), 10)))` | It reads and writes `count`, but the value written is the one already there. `Object.is` says same, so nobody is told.
+ `effect(() => { if (count.get() > 2) count.set(2); })` | It wakes itself once. The second run sees 2, writes nothing, and it stops.

@end

@ask
? Is this how the real libraries work?
The idea is the same: record reads, mark on write, recalculate on read. The real ones also queue effects, stop when a computed value comes out unchanged, and clean up when a component leaves the page. Their insides are faster than these Sets.
? Which frameworks use signals?
Vue calls them refs, Svelte calls them state, and Angular calls them signals. React uses a different model, which the next lesson puts beside these.
? What if I want to read a signal in an effect without depending on it?
Each library has a way to opt out: `untrack` in Svelte and `untracked` in Angular. It's rarely needed, and it's worth a comment when you use it.
@end

@card How does a signal system know what an effect depends on? :: While the effect runs, it's held in a shared variable, and each signal it reads records it.
@card Why does an effect drop its old subscriptions before each run? :: It may read different things this time, and it should only wake for what it read last.
@card What happens to a computed value when its source changes? :: It's marked dirty at once, and recalculated only when something reads it.
