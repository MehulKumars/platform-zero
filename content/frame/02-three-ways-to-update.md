---
title: Three ways to update
goal: Predict what each framework reruns and writes after one change.
min: 26
needs: frame/signals, react/state
---
One price changes in a list of bikes. React, Vue, Svelte and Angular will all end up changing the same piece of text on the page. They differ in how much work they do to **find** it.

@quiz In React, one price in a list of 100 rows changes. How many rows of the real page does React rewrite?
- All 100, because the component runs again | The component does run again. What it produces is only a description, and that isn't the page yet.
+ One, the row whose text differs | Right. React compares the new description with the last one and writes only the difference.
- None until you reload | State changes show up without reloading.

@end

@demo react Count the work and the writes
Press the button and read the console.
== file src/App.jsx
import { useEffect, useRef, useState } from 'react';

function Row({ bike, price }) {
  console.log('render row', bike);
  return <li>{bike}: €{price}</li>;
}

export default function App() {
  const [prices, setPrices] = useState({ City: 6, Cargo: 9, Tandem: 11 });
  const list = useRef(null);

  useEffect(() => {
    const watch = new MutationObserver((changes) =>
      console.log('page changes:', changes.length));
    watch.observe(list.current, { childList: true, characterData: true, subtree: true });
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <ul ref={list}>
        {Object.entries(prices).map(([bike, price]) => <Row key={bike} bike={bike} price={price} />)}
      </ul>
      <button onClick={() => setPrices({ ...prices, Cargo: prices.Cargo + 1 })}>Raise Cargo</button>
    </>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('three rows render again, one thing on the page changes', async () => {
  const before = logs().filter((l) => l.startsWith('render row')).length;
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect(logs()).toContain('page changes: 1'));
  expect(logs().filter((l) => l.startsWith('render row')).length).toBe(before + 3);
});
== why
Three renders, one write. React's way is to run the functions again and **compare trees**. It's predictable, and the cost grows with the amount you rerun. The React Compiler can skip parts whose inputs didn't change.
@end

The others start from signals, the idea from the last lesson, and add a **compiler**: a build step that reads your template ahead of time and writes the update code for you. Here's the same experiment in each. `describe` prints a line every time it's called, and the button changes something unrelated.

@demo vue Vue
Press the button a few times. Watch the console.
== file src/App.vue
<script setup>
import { ref } from 'vue';

const bike = ref('Cargo');
const views = ref(0);

function describe(name) {
  console.log('describe ran');
  return name + ' bike';
}
</script>

<template>
  <h2>{{ describe(bike) }}</h2>
  <button @click="views++">Views: {{ views }}</button>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== tests
test('the call runs again although the bike did not change', async () => {
  await user.click(screen.getByRole('button'));
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect(logs().filter((l) => l === 'describe ran').length).toBe(3));
});
== why
Vue reruns this component's **render function**, the function your template is compiled into, so every call written in the template happens again. A `computed` would have been remembered.
@end

@demo svelte Svelte
Same page, same button.
== file src/App.svelte
<script>
  let bike = $state('Cargo');
  let views = $state(0);

  function describe(name) {
    console.log('describe ran');
    return name + ' bike';
  }
</script>

<h2>{describe(bike)}</h2>
<button onclick={() => views++}>Views: {views}</button>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== tests
test('the call runs once', async () => {
  await user.click(screen.getByRole('button'));
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect(screen.getByRole('button')).toHaveTextContent('Views: 2'));
  expect(logs().filter((l) => l === 'describe ran').length).toBe(1);
});
== why
The compiler turned `describe(bike)` into a value of its own, like a computed, and that value read `bike` and nothing else. A change to `views` leaves it alone. Svelte has no tree to compare.
@end

@demo angular Angular
And once more. In the template, `bike()` reads a signal.
== file src/app.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h2>{{ describe(bike()) }}</h2>
    <button (click)="more()">Views: {{ views() }}</button>
  `,
})
export class App {
  bike = signal('Cargo');
  views = signal(0);

  more() {
    this.views.update((n) => n + 1);
  }

  describe(name: string) {
    console.log('describe ran');
    return name + ' bike';
  }
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== tests
test('the call runs again when another signal in the template changes', async () => {
  await screen.findByText('Views: 0');
  const before = logs().filter((l) => l === 'describe ran').length;
  await user.click(screen.getByRole('button'));
  await screen.findByText('Views: 1');
  expect(logs().filter((l) => l === 'describe ran').length).toBeGreaterThan(before);
});
== why
Signals tell Angular **which component** needs checking. It then checks the expressions in that component's template again. A `computed` value would be remembered.
@end

## From the button to the page

The three demos had the same page and the same button. Here's the whole path for each, starting at the moment an event handler changes a value.

@rule What happens after one change
| | React | Vue | Svelte | Angular |
|---|---|---|---|---|
| 1. Your code | calls a setter | assigns to a ref | assigns to state | calls `set` on a signal |
| 2. Who's told | React notes which component's state changed | the ref's setter queues the render of each component that read it | the signal marks the effects that read it | the signal marks the templates that read it |
| 3. Later, in one go | calls that component, and its children unless it can skip them | runs the queued render functions, each once | runs the marked effects, each once | checks the bindings of the marked templates |
| 4. Finding the difference | compares the new element tree with the old one | compares too, helped by compiler marks on the parts that can change | each effect compares its new text with the last | compares each binding with its last value |
| 5. The page | writes what differs | writes what differs | writes what differs | writes what differs |
@end

A **binding** is one place in a template that shows a value, such as `{{ price() }}`. Two details matter in step 3. React's children are called again even if their props didn't change, unless `memo` or the React Compiler says to skip them. Vue skips a child component whose props are the same.

Step 3 says **later** for all four. When you assign a value, the framework only takes note. It waits until your code has finished, so three changes in a row cost one update. It also means the page is still old on the next line.

@walk text One price changes in a list of 100 bikes
The list is written in one component. React has a `Row` component per bike. Cargo is row 40.
== step
| React rows looked at = 100
| React nodes written = 1
The setter is called on the component holding the prices. It runs again, calls `Row` 100 times, compares 100 results with the old ones and writes one piece of text.
== step
| Vue rows looked at = 100
| Vue nodes written = 1
The component's render function read every price, so changing one queues the whole function. It builds a new description of 100 rows and compares. The compiler's marks mean that in each row only the price text is compared, and the fixed words are skipped.
== step
| ask: Svelte keeps each price in deeply reactive state. How many rows does it look at? :: 1 | 40 | 100
| Svelte rows looked at = 1
| Svelte nodes written = 1
Each row's text has an effect that read that row's price. Changing row 40's price wakes that one effect. The other 99 never hear of it.
== step
| Angular rows looked at = 100
| Angular nodes written = 1
The prices are in one signal holding an array, and you replace the array to change one. The template read that signal, so it's marked. Angular goes through the 100 rows of its loop, checks each binding and writes one.
== step
All four wrote one node. What differed is the looking: 100 checks in three of them and one in the fourth. On 100 rows nobody can feel that. On 100,000 rows updated many times a second they can.
@end

## Watch a queue at work

Here's Vue's scheduling in miniature. A change doesn't draw anything. It puts the drawing job in a `Set` and asks for the queue to be emptied soon, with `queueMicrotask`, which runs a function as soon as the current code has finished.

@predict js What gets printed?
const bikes = ['City', 'Cargo', 'Tandem'];
let calls = 0;
let page = '';
let price = 6;

function label(bike) {
  calls++;
  return `${bike} €${price}`;
}
function render() {
  page = bikes.map(label).join(', ');
}

const queue = new Set();
function changed() {
  if (queue.size === 0) queueMicrotask(flush);
  queue.add(render);
}
function flush() {
  for (const job of queue) job();
  queue.clear();
}

render();
price = 7; changed();
price = 8; changed();
price = 9; changed();
console.log(calls, page.slice(0, 7));
await null;
console.log(calls, page.slice(0, 7));
== options
3 City €6\n6 City €9
12 City €9\n12 City €9
3 City €6\n12 City €9
6 City €9\n6 City €9
== output
3 City €6
6 City €9
== why
The first `render` calls `label` three times. The three changes add the same job to a `Set`, which keeps one, so nothing has been drawn when the next line runs: still 3 calls and the old price. `await null` lets the queue empty, and one render makes 3 more calls with the newest price. Without a queue there would have been 12 calls.
== step 24
| calls = 3
| queue = empty
The first drawing.
== step 25 26 27
| price = 9
| queue = render
Three changes, one job.
== step 28
| out: 3 City €6
The page is behind the data.
== step 29
| calls = 6
| queue = empty
While this code waits, `flush` runs.
== step 30
| out: 6 City €9
One more drawing, not three, and it used the newest price.
@end

To read the page after a change, you have to wait for the update. Vue has `await nextTick()` and Svelte has `await tick()` for that. In React you use an effect, and Angular has `afterNextRender`.

@order js Put Vue's steps in order, from a click that changes a price to the new text
== lines
console.log('the handler assigns price.value');
console.log('the setter queues the render of each component that read price');
console.log('the handler\'s next line still sees the old page');
console.log('the queued render function builds a new tree');
console.log('old and new trees are compared, and the difference is written');
== extra
console.log('the setter writes the new price into the page');
console.log('every component in the app is rendered again');
== output
the handler assigns price.value
the setter queues the render of each component that read price
the handler's next line still sees the old page
the queued render function builds a new tree
old and new trees are compared, and the difference is written
== why
The setter never touches the page. It only finds who read the value and queues them. Your handler finishes first, then the queue runs, and writing to the page comes last.
@end

## Fine-grained still does work

Updating only what read a value sounds like it makes updates free. It makes them as narrow as the thing that changed. If you change something big, the work is big.

@quiz A Svelte page lists 10,000 parts. You load the list again from the server and assign the new array to the state variable. One price is different. What happens?
- One effect runs and one node is written, because one price changed | Svelte doesn't know that. You handed it a new array of new objects, so it has to find out what's different.
+ Svelte goes through all 10,000 rows to match and check them, then writes one node | Right. The list itself changed, so the loop matches every item by its key and each row checks its text.
- All 10,000 rows are removed from the page and built again | With a key on each row, Svelte reuses the rows it already has.

@end

@sort When one value changes, what gets looked at again?
== buckets
React
Vue
Svelte
Angular
== items
1 The component function, then by default its child components | React reruns components and compares what they return.
2 This component's render function, with fixed parts skipped | Vue tracks which component read the value, then compares a tree the compiler has annotated.
3 Only the compiled effects and derived values that read the value | Svelte goes to those, with no tree comparison.
4 Every binding in each template that read the signal | Angular marks those templates, then checks all their bindings.
== why
This describes current defaults, and each team keeps changing its own. Vue, for instance, has a mode called Vapor that drops the tree comparison. It comes with Vue 3.6, which was still a release candidate in December 2026.
@end

@why Why they made different trades
React's model is small to describe: your component is a function, and it runs again. The runtime needs to know nothing about your code in advance, and the price is comparing trees at run time. A compiler can read a template and know which parts can change, so it can skip or remove that comparison. It needs a build step and a template language with fixed forms, which is less free than plain JavaScript.
@end

## Work you can count

Comparing is cheap per item and adds up with many items. Here's the core of it.

@code js Write only what differs
`patch(before, after, write)` compares two lists of text. Call `write(index, value)` for each position that changed. A position that disappeared gets `undefined`.
== starter
function patch(before, after, write) {
  after.forEach((value, i) => write(i, value));
}
== solution
function patch(before, after, write) {
  const length = Math.max(before.length, after.length);
  for (let i = 0; i < length; i++) {
    if (before[i] !== after[i]) write(i, after[i]);
  }
}
== tests
const run = (a, b) => { const out = []; patch(a, b, (i, v) => out.push([i, v === undefined ? "gone" : v])); return out; };
check("one change, one write", run(["6", "9", "11"], ["6", "10", "11"]), [[1, "10"]]);
check("no change, no writes", run(["6"], ["6"]), []);
check("an added item", run(["6"], ["6", "9"]), [[1, "9"]]);
check("a removed item", run(["6", "9"], ["6"]), [[1, "gone"]]);
check("inserting at the front rewrites everything after it", run(["a", "b"], ["new", "a", "b"]).length, 3);
== wrong
function patch(before, after, write) {
  after.forEach((value, i) => { if (before[i] !== value) write(i, value); });
}
== hint
Loop up to the longer of the two lengths.
== hint
`before[i] !== after[i]` is true for changed, added and removed positions.
== why
The last check is why lists need **keys**. Comparing by position thinks every row changed. A key lets the framework see that one row arrived and the others moved down.
@end

Claims about speed are easy to make. You can count for yourself with a `MutationObserver`, which records changes to the page.

@web html Measure two ways of painting
`paint.js` can raise one price by rebuilding all 100 rows, or by editing one. Finish `countWrites` so it returns how many nodes an action added, removed or rewrote inside `root`.
== file measure.js
export function countWrites(root, action) {
  action();
  return 0;
}
== file index.html
<!doctype html>
<html lang="en">
  <head><title>Measure it</title></head>
  <body>
    <p>Redraw everything: <b id="all"></b></p>
    <p>Edit one row: <b id="one"></b></p>
    <ul id="list"></ul>
    <script type="module" src="main.js"></script>
  </body>
</html>
== lock paint.js
const prices = Array.from({ length: 100 }, (_, i) => i + 1);

export function paintAll(list) {
  list.innerHTML = prices.map((p) => `<li>€${p}</li>`).join('');
}

export function paintOne(list, i) {
  prices[i] += 1;
  list.children[i].textContent = `€${prices[i]}`;
}
== lock main.js
import { paintAll, paintOne } from './paint.js';
import { countWrites } from './measure.js';

const list = document.querySelector('#list');
paintAll(list);
document.querySelector('#all').textContent = countWrites(list, () => paintAll(list));
document.querySelector('#one').textContent = countWrites(list, () => paintOne(list, 5));
== solve measure.js
export function countWrites(root, action) {
  const watch = new MutationObserver(() => {});
  watch.observe(root, { childList: true, characterData: true, subtree: true });
  action();
  const records = watch.takeRecords();
  watch.disconnect();
  return records.reduce(
    (n, r) => n + (r.type === 'characterData' ? 1 : r.addedNodes.length + r.removedNodes.length),
    0,
  );
}
== wrong measure.js | counting records, though one record can hold hundreds of nodes
export function countWrites(root, action) {
  const watch = new MutationObserver(() => {});
  watch.observe(root, { childList: true, characterData: true, subtree: true });
  action();
  const records = watch.takeRecords();
  watch.disconnect();
  return records.length;
}
== tests
test('rebuilding 100 rows touches 200 nodes', () => {
  expect($('#all')).toHaveTextContent('200');
});
test('editing one row touches 2 nodes', () => {
  expect($('#one').textContent).toBe('2');
});
== hint
Make the observer, call `observe` with `childList`, `characterData` and `subtree`, then run the action.
== hint
The callback runs later. `watch.takeRecords()` hands you what's been recorded right now.
== hint
For each record, count `r.addedNodes.length + r.removedNodes.length`, or 1 for a `characterData` change.
== why
100 rows removed and 100 added, against one old piece of text out and one new one in. Numbers like these from your own page beat any chart in a blog post.
@end

@ask
? So which one is fastest?
It depends on the page. A few hundred elements updating on clicks feels instant in all of them. The differences show with very large lists or many updates a second, and there you should measure your own screen.
? Is the virtual DOM slow?
It's extra work compared with knowing exactly what to change, and it's usually a small part of a slow screen. Loading too much code or data tends to cost more.
? Does the React Compiler make React use signals?
No. React still reruns components and compares. The compiler remembers values for you so that less of it has to rerun.
@end

@card React, one value changes. What happens before the page is written? :: The component runs again, and React compares the new description with the last one.
@card What does a framework compiler do? :: It reads your components at build time and writes update code, or marks which parts can change.
@card You change state and read the page on the next line. What do you see, and why? :: The old text. All four only take note of a change and update the page after your code has finished.
