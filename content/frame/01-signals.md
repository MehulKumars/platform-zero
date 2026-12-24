---
title: Signals
goal: Build a signal, an effect and a computed value, and see how one change reaches only what used it.
min: 15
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
`label` is a string. It was built once, from the number that was there at the time. For the screen to follow, something has to **run that line again** when `price` changes.
@end

An **effect** is a function you hand over to be run again. The trick is that you never list what it depends on. While it runs, each signal it reads writes it down.

@code js Make reading leave a trace
`effect(fn)` should run `fn` now, and again whenever a signal that `fn` read gets a new value. `active` holds the effect that's running.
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
== wrong
let active = null;
function signal(value) {
  const readers = new Set();
  return {
    get() { if (active) readers.add(active); return value; },
    set(next) { if (Object.is(next, value)) return; value = next; for (const run of [...readers]) run(); },
  };
}
function effect(fn) { active = fn; fn(); }
== hint
In `get`, if `active` is set, add it to `readers`.
== hint
`effect` needs a wrapper, `run`, that sets `active = run`, calls `fn`, and puts the old value back.
== why
Putting `active` back in `finally` matters. Without it, the next read anywhere in the program gets recorded as if the effect had made it.
@end

## Dependencies can change between runs

An effect might read `nickname` only while a checkbox is ticked. What it depends on is whatever it read **last time**, so old entries have to go.

@code js Forget before you read again
This version records both directions: each signal knows its effects, and each effect knows which lists it's in. At the start of every run, take the effect out of all of them. The reading will put back what's still needed.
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
Loop over `e.lists`. Each one is a signal's set of readers, so delete `e` from it.
== hint
`for (const readers of e.lists) readers.delete(e);` and then `e.lists.clear();`
== why
React asks you to write the dependency array. Signals work it out by watching, which also means it can change from one run to the next.
@end

## Point it at the page

Once reading is tracked, each piece of the screen can have its own effect. Nothing needs comparing: the change already knows where to go. A **computed** value is the third part, a signal whose value comes from other signals.

@web html A bike rental desk
Every press of a button rewrites all three lines on this page. Replace `draw()` so that each line has its own `effect`, and make `total` a `computed`. `signals.js` is finished.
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

export function signal(value) {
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

export function effect(fn) {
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

export function computed(fn) {
  const result = signal(undefined);
  effect(() => result.set(fn()));
  return { get: result.get };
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

@quiz A total is always price times quantity. What's the best way to hold it?
- A third signal, set by an effect that watches the other two | It works, but now there are two copies of one fact, and for a moment they can disagree.
+ A computed value made from the other two | Right. It can't drift, and nothing outside can set it to something wrong.
- A plain variable, worked out once when the page loads | That's the `label` from the first guess. It never changes again.

@end

@ask
? Is this how the real libraries work?
The idea is the same. The real ones also wait and apply several changes together, work out computed values only when somebody reads them, and clean up effects when a component leaves the page.
? Which frameworks use signals?
Vue calls them refs, Svelte calls them state, and Angular calls them signals. React uses a different model, which the next lesson puts beside these.
? What happens if an effect sets a signal it also reads?
It wakes itself. With a value that keeps changing, this toy runs until the browser gives up. Real frameworks detect it and report an error.
@end

@card How does a signal system know what an effect depends on? :: While the effect runs, it's held in a shared variable, and each signal it reads records it.
@card Why does an effect drop its old subscriptions before each run? :: It may read different things this time, and it should only wake for what it read last.
