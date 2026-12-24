---
title: Three ways to update
goal: Say what React, Vue, Svelte and Angular each redo when one value changes, and check it yourself.
min: 16
needs: frame/signals, react/state
---
One price changes in a list of bikes. Every framework here will end up changing the same bit of text on the page. They differ in how much work they do to **find** it.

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
Vue reruns this component's render function, so the call happens again. The compiler has marked which parts can change, so the comparison that follows skips the rest.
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
The compiled code tracks what the call read. `views` isn't part of it, so there's nothing to redo. Svelte has no tree to compare.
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

@sort When one value changes, what gets looked at again?
== buckets
React
Vue
Svelte
Angular
== items
1 The component function, then by default its child components | React reruns components and compares what they return.
2 This component's render function, with fixed parts skipped | Vue tracks which component read the value, then compares a tree the compiler has annotated.
3 Only the pieces of compiled code that read the value | Svelte updates the specific nodes, with no tree comparison.
4 Every expression in each template that read the signal | Angular marks those views, then checks all their bindings.
== why
This describes current defaults, and each team keeps changing its own. Vue, for instance, is testing a mode called Vapor that drops the tree comparison. Vue 3.6, which carries it, wasn't a stable release when this was written.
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
