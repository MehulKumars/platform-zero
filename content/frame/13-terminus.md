---
title: Terminus: one app, four ways
goal: Port one small app from React to Vue, Svelte and Angular, and say what changed and what didn't.
min: 35
capstone: yes
needs: frame/vue-parts, frame/svelte-parts, frame/angular-services, frame/choosing
---
A travel company's packing list is written in React. Three client teams want it in their own stack. The behaviour has to match exactly, so the same checks judge every version.

Start by reading the original as a list of decisions, not as React code. What does it remember? What does it work out from that? What can a person do, and what changes when they do it? Answer those three and each port becomes a matter of spelling.

@demo react The original
Try every control. Note which values are stored and which are worked out.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [items, setItems] = useState([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
  const [filter, setFilter] = useState('All');
  const [draft, setDraft] = useState('');

  const left = items.filter((i) => !i.packed).length;
  const shown = items.filter((i) =>
    filter === 'All' ? true : filter === 'Packed' ? i.packed : !i.packed);

  function add(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setItems([...items, { id: Date.now(), name: draft.trim(), packed: false }]);
    setDraft('');
  }

  function toggle(id) {
    setItems(items.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i)));
  }

  return (
    <main>
      <form onSubmit={add}>
        <label>New item <input value={draft} onChange={(e) => setDraft(e.target.value)} /></label>
        <button>Add</button>
      </form>
      {['All', 'To pack', 'Packed'].map((f) => (
        <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
      ))}
      <p>{left} left to pack</p>
      <ul>
        {shown.map((i) => (
          <li key={i.id}>
            <label><input type="checkbox" checked={i.packed} onChange={() => toggle(i.id)} /> {i.name}</label>
          </li>
        ))}
      </ul>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('three items, two left to pack', async () => {
  await screen.findByText('2 left to pack');
  expect($$('li')).toHaveLength(3);
});
test('ticking an item updates the count', async () => {
  await screen.findByText('2 left to pack');
  await user.click(screen.getByRole('checkbox', { name: 'Passport' }));
  await screen.findByText('1 left to pack');
});
test('the filters choose what is shown', async () => {
  await screen.findByText('2 left to pack');
  await user.click(screen.getByRole('button', { name: 'Packed' }));
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Charger');
  await user.click(screen.getByRole('button', { name: 'All' }));
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
test('under To pack, a ticked item leaves the list', async () => {
  await screen.findByText('2 left to pack');
  await user.click(screen.getByRole('button', { name: 'To pack' }));
  await waitFor(() => expect($$('li')).toHaveLength(2));
  await user.click(screen.getByRole('checkbox', { name: 'Passport' }));
  await waitFor(() => expect($$('li')).toHaveLength(1));
});
test('the chosen filter is marked as pressed', async () => {
  await screen.findByText('2 left to pack');
  await user.click(screen.getByRole('button', { name: 'Packed' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Packed' })).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});
test('adding puts an unpacked item on the list and empties the box', async () => {
  await screen.findByText('2 left to pack');
  const box = screen.getByLabelText('New item');
  await user.type(box, 'Towel{Enter}');
  await screen.findByText('3 left to pack');
  expect(screen.getByRole('checkbox', { name: 'Towel' })).not.toBeChecked();
  await waitFor(() => expect(box).toHaveValue(''));
});
test('a blank name adds nothing', async () => {
  await screen.findByText('2 left to pack');
  await user.type(screen.getByLabelText('New item'), '   {Enter}');
  await wait(50);
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
== why
Three pieces of state: the items, the filter and the typed text. The count and the visible list are worked out. Keep that split in every port.
@end

@web vue Port it to Vue
Three filters (**All**, **To pack**, **Packed**) marked with `aria-pressed`, a count reading **N left to pack**, a checkbox per item, and a form labelled **New item** that ignores blank names.
== file src/App.vue
<script setup>
import { ref } from 'vue';

const items = ref([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
</script>

<template>
  <main>
    <ul></ul>
  </main>
</template>

<style>
button[aria-pressed="true"] { background: #1f2933; color: white; }
button { font: inherit; padding: 6px 12px; }
input { font: inherit; }
ul { list-style: none; padding: 0; }
</style>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/App.vue
<script setup>
import { computed, ref } from 'vue';

let nextId = 4;
const items = ref([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
const filter = ref('All');
const draft = ref('');

const left = computed(() => items.value.filter((i) => !i.packed).length);
const shown = computed(() => items.value.filter((i) =>
  filter.value === 'All' ? true : filter.value === 'Packed' ? i.packed : !i.packed));

function add() {
  const name = draft.value.trim();
  if (!name) return;
  items.value.push({ id: nextId++, name, packed: false });
  draft.value = '';
}
</script>

<template>
  <main>
    <form @submit.prevent="add">
      <label>New item <input v-model="draft"></label>
      <button>Add</button>
    </form>
    <button
      v-for="f in ['All', 'To pack', 'Packed']"
      :key="f"
      :aria-pressed="filter === f"
      @click="filter = f"
    >{{ f }}</button>
    <p>{{ left }} left to pack</p>
    <ul>
      <li v-for="item in shown" :key="item.id">
        <label><input v-model="item.packed" type="checkbox"> {{ item.name }}</label>
      </li>
    </ul>
  </main>
</template>

<style>
button[aria-pressed="true"] { background: #1f2933; color: white; }
button { font: inherit; padding: 6px 12px; }
input { font: inherit; }
ul { list-style: none; padding: 0; }
</style>
== wrong src/App.vue | storing the visible list, which only refreshes when a filter is pressed
<script setup>
import { computed, ref } from 'vue';

let nextId = 4;
const items = ref([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
const filter = ref('All');
const draft = ref('');

const left = computed(() => items.value.filter((i) => !i.packed).length);
const shown = ref(items.value);
function choose(f) {
  filter.value = f;
  shown.value = items.value.filter((i) => (f === 'All' ? true : f === 'Packed' ? i.packed : !i.packed));
}

function add() {
  const name = draft.value.trim();
  if (!name) return;
  items.value.push({ id: nextId++, name, packed: false });
  draft.value = '';
}
</script>

<template>
  <main>
    <form @submit.prevent="add">
      <label>New item <input v-model="draft"></label>
      <button>Add</button>
    </form>
    <button
      v-for="f in ['All', 'To pack', 'Packed']"
      :key="f"
      :aria-pressed="filter === f"
      @click="choose(f)"
    >{{ f }}</button>
    <p>{{ left }} left to pack</p>
    <ul>
      <li v-for="item in shown" :key="item.id">
        <label><input v-model="item.packed" type="checkbox"> {{ item.name }}</label>
      </li>
    </ul>
  </main>
</template>

<style>
button[aria-pressed="true"] { background: #1f2933; color: white; }
button { font: inherit; padding: 6px 12px; }
input { font: inherit; }
ul { list-style: none; padding: 0; }
</style>
== tests
test('three items, two left to pack', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  expect($$('li')).toHaveLength(3);
});
test('ticking an item updates the count', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('checkbox', { name: 'Passport' }));
  await waitFor(() => expect(document.body).toHaveTextContent('1 left to pack'));
});
test('the filters choose what is shown', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'Packed' }));
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Charger');
  await user.click(screen.getByRole('button', { name: 'All' }));
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
test('under To pack, a ticked item leaves the list', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'To pack' }));
  await waitFor(() => expect($$('li')).toHaveLength(2));
  await user.click(screen.getByRole('checkbox', { name: 'Passport' }));
  await waitFor(() => expect($$('li')).toHaveLength(1));
});
test('the chosen filter is marked as pressed', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'Packed' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Packed' })).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});
test('adding puts an unpacked item on the list and empties the box', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  const box = screen.getByLabelText('New item');
  await user.type(box, 'Towel{Enter}');
  await waitFor(() => expect(document.body).toHaveTextContent('3 left to pack'));
  expect(screen.getByRole('checkbox', { name: 'Towel' })).not.toBeChecked();
  await waitFor(() => expect(box).toHaveValue(''));
});
test('a blank name adds nothing', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.type(screen.getByLabelText('New item'), '   {Enter}');
  await wait(50);
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
== hint
Keep `items`, `filter` and `draft` in refs. Make `left` and `shown` with `computed`.
== hint
`@submit.prevent="add"`, `v-model="draft"` and `:aria-pressed="filter === f"`.
== hint
`v-model="item.packed"` on each checkbox is enough, because the ref watches deeply.
== why
Compare with the React version: no setters, no copying, no `preventDefault` call. The worked-out values are still worked out.
@end

@web svelte Port it to Svelte
The same list, the same rules: three filters (**All**, **To pack**, **Packed**) marked with `aria-pressed`, a count reading **N left to pack**, a checkbox per item, and a form labelled **New item** that ignores blank names.
== file src/App.svelte
<script>
  let items = [
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ];
</script>

<main>
  <ul></ul>
</main>

<style>
  button[aria-pressed="true"] { background: #1f2933; color: white; }
  ul { list-style: none; padding: 0; }
</style>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== solve src/App.svelte
<script>
  let nextId = 4;
  let items = $state([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
  let filter = $state('All');
  let draft = $state('');

  let left = $derived(items.filter((i) => !i.packed).length);
  let shown = $derived(items.filter((i) =>
    filter === 'All' ? true : filter === 'Packed' ? i.packed : !i.packed));

  function add(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    items.push({ id: nextId++, name: draft.trim(), packed: false });
    draft = '';
  }
</script>

<main>
  <form onsubmit={add}>
    <label>New item <input bind:value={draft}></label>
    <button>Add</button>
  </form>
  {#each ['All', 'To pack', 'Packed'] as f}
    <button aria-pressed={filter === f} onclick={() => (filter = f)}>{f}</button>
  {/each}
  <p>{left} left to pack</p>
  <ul>
    {#each shown as item (item.id)}
      <li>
        <label><input type="checkbox" bind:checked={item.packed}> {item.name}</label>
      </li>
    {/each}
  </ul>
</main>

<style>
  button[aria-pressed="true"] { background: #1f2933; color: white; }
  ul { list-style: none; padding: 0; }
</style>
== wrong src/App.svelte | counting once into state, so the number never follows the list
<script>
  let nextId = 4;
  let items = $state([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
  let filter = $state('All');
  let draft = $state('');

  let left = $state(items.filter((i) => !i.packed).length);
  let shown = $derived(items.filter((i) =>
    filter === 'All' ? true : filter === 'Packed' ? i.packed : !i.packed));

  function add(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    items.push({ id: nextId++, name: draft.trim(), packed: false });
    draft = '';
  }
</script>

<main>
  <form onsubmit={add}>
    <label>New item <input bind:value={draft}></label>
    <button>Add</button>
  </form>
  {#each ['All', 'To pack', 'Packed'] as f}
    <button aria-pressed={filter === f} onclick={() => (filter = f)}>{f}</button>
  {/each}
  <p>{left} left to pack</p>
  <ul>
    {#each shown as item (item.id)}
      <li>
        <label><input type="checkbox" bind:checked={item.packed}> {item.name}</label>
      </li>
    {/each}
  </ul>
</main>

<style>
  button[aria-pressed="true"] { background: #1f2933; color: white; }
  ul { list-style: none; padding: 0; }
</style>
== tests
test('three items, two left to pack', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  expect($$('li')).toHaveLength(3);
});
test('ticking an item updates the count', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('checkbox', { name: 'Passport' }));
  await waitFor(() => expect(document.body).toHaveTextContent('1 left to pack'));
});
test('the filters choose what is shown', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'Packed' }));
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Charger');
  await user.click(screen.getByRole('button', { name: 'All' }));
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
test('under To pack, a ticked item leaves the list', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'To pack' }));
  await waitFor(() => expect($$('li')).toHaveLength(2));
  await user.click(screen.getByRole('checkbox', { name: 'Passport' }));
  await waitFor(() => expect($$('li')).toHaveLength(1));
});
test('the chosen filter is marked as pressed', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'Packed' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Packed' })).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});
test('adding puts an unpacked item on the list and empties the box', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  const box = screen.getByLabelText('New item');
  await user.type(box, 'Towel{Enter}');
  await waitFor(() => expect(document.body).toHaveTextContent('3 left to pack'));
  expect(screen.getByRole('checkbox', { name: 'Towel' })).not.toBeChecked();
  await waitFor(() => expect(box).toHaveValue(''));
});
test('a blank name adds nothing', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.type(screen.getByLabelText('New item'), '   {Enter}');
  await wait(50);
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
== hint
`$state` for what changes by itself, `$derived` for `left` and `shown`.
== hint
`bind:value={draft}`, `bind:checked={item.packed}` and `{#each shown as item (item.id)}`.
== hint
The submit handler receives the event. Call `preventDefault` yourself.
== why
Most of this is the Vue version with different spelling. That's the part that transfers.
@end

@web angular Port it to Angular
Last one, with the same rules: the three filters marked with `aria-pressed`, **N left to pack**, the checkboxes and the **New item** form. State lives in signals on the class, and the template uses `@for`.
== file src/app.ts
import { Component, signal } from '@angular/core';

interface Item { id: number; name: string; packed: boolean; }

@Component({
  selector: 'app-root',
  template: `
    <main>
      <ul></ul>
    </main>
  `,
  styles: `
    button[aria-pressed="true"] { background: #1f2933; color: white; }
    ul { list-style: none; padding: 0; }
  `,
})
export class App {
  items = signal<Item[]>([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/app.ts
import { Component, computed, signal } from '@angular/core';

interface Item { id: number; name: string; packed: boolean; }
type Filter = 'All' | 'To pack' | 'Packed';

@Component({
  selector: 'app-root',
  template: `
    <main>
      <form (submit)="add($event, box)">
        <label>New item <input #box></label>
        <button>Add</button>
      </form>
      @for (f of filters; track f) {
        <button [attr.aria-pressed]="filter() === f" (click)="filter.set(f)">{{ f }}</button>
      }
      <p>{{ left() }} left to pack</p>
      <ul>
        @for (item of shown(); track item.id) {
          <li>
            <label><input type="checkbox" [checked]="item.packed" (change)="toggle(item.id)"> {{ item.name }}</label>
          </li>
        }
      </ul>
    </main>
  `,
  styles: `
    button[aria-pressed="true"] { background: #1f2933; color: white; }
    ul { list-style: none; padding: 0; }
  `,
})
export class App {
  nextId = 4;
  filters: Filter[] = ['All', 'To pack', 'Packed'];
  items = signal<Item[]>([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
  filter = signal<Filter>('All');

  left = computed(() => this.items().filter((i) => !i.packed).length);
  shown = computed(() => this.items().filter((i) =>
    this.filter() === 'All' ? true : this.filter() === 'Packed' ? i.packed : !i.packed));

  add(event: Event, box: HTMLInputElement) {
    event.preventDefault();
    const name = box.value.trim();
    if (!name) return;
    this.items.update((list) => [...list, { id: this.nextId++, name, packed: false }]);
    box.value = '';
  }

  toggle(id: number) {
    this.items.update((list) => list.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i)));
  }
}
== wrong src/app.ts | editing an item in place, so no signal reports a change
import { Component, computed, signal } from '@angular/core';

interface Item { id: number; name: string; packed: boolean; }
type Filter = 'All' | 'To pack' | 'Packed';

@Component({
  selector: 'app-root',
  template: `
    <main>
      <form (submit)="add($event, box)">
        <label>New item <input #box></label>
        <button>Add</button>
      </form>
      @for (f of filters; track f) {
        <button [attr.aria-pressed]="filter() === f" (click)="filter.set(f)">{{ f }}</button>
      }
      <p>{{ left() }} left to pack</p>
      <ul>
        @for (item of shown(); track item.id) {
          <li>
            <label><input type="checkbox" [checked]="item.packed" (change)="toggle(item.id)"> {{ item.name }}</label>
          </li>
        }
      </ul>
    </main>
  `,
  styles: `
    button[aria-pressed="true"] { background: #1f2933; color: white; }
    ul { list-style: none; padding: 0; }
  `,
})
export class App {
  nextId = 4;
  filters: Filter[] = ['All', 'To pack', 'Packed'];
  items = signal<Item[]>([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
  filter = signal<Filter>('All');

  left = computed(() => this.items().filter((i) => !i.packed).length);
  shown = computed(() => this.items().filter((i) =>
    this.filter() === 'All' ? true : this.filter() === 'Packed' ? i.packed : !i.packed));

  add(event: Event, box: HTMLInputElement) {
    event.preventDefault();
    const name = box.value.trim();
    if (!name) return;
    this.items.update((list) => [...list, { id: this.nextId++, name, packed: false }]);
    box.value = '';
  }

  toggle(id: number) {
    const item = this.items().find((i) => i.id === id)!;
    item.packed = !item.packed;
  }
}
== tests
test('three items, two left to pack', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  expect($$('li')).toHaveLength(3);
});
test('ticking an item updates the count', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('checkbox', { name: 'Passport' }));
  await waitFor(() => expect(document.body).toHaveTextContent('1 left to pack'));
});
test('the filters choose what is shown', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'Packed' }));
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Charger');
  await user.click(screen.getByRole('button', { name: 'All' }));
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
test('under To pack, a ticked item leaves the list', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'To pack' }));
  await waitFor(() => expect($$('li')).toHaveLength(2));
  await user.click(screen.getByRole('checkbox', { name: 'Passport' }));
  await waitFor(() => expect($$('li')).toHaveLength(1));
});
test('the chosen filter is marked as pressed', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.click(screen.getByRole('button', { name: 'Packed' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Packed' })).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});
test('adding puts an unpacked item on the list and empties the box', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  const box = screen.getByLabelText('New item');
  await user.type(box, 'Towel{Enter}');
  await waitFor(() => expect(document.body).toHaveTextContent('3 left to pack'));
  expect(screen.getByRole('checkbox', { name: 'Towel' })).not.toBeChecked();
  await waitFor(() => expect(box).toHaveValue(''));
});
test('a blank name adds nothing', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('2 left to pack'));
  await user.type(screen.getByLabelText('New item'), '   {Enter}');
  await wait(50);
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
== hint
`left` and `shown` are `computed`, and you call them in the template.
== hint
`[attr.aria-pressed]="filter() === f"` sets the attribute. A `#box` reference on the input lets the submit handler read it.
== hint
`toggle` needs a new array with a new object for that item: `update((list) => list.map(...))`.
== why
Angular is the one where you replaced objects, as in React, because a signal compares by identity.
@end

@open A new teammate knows React and starts on your Vue app on Monday. What do you tell them stays the same, and what will trip them up?
== model
Components, props down and events up, keyed lists and keeping worked-out values out of state all stay. What changes: the script runs once instead of on every render, values are refs that need `.value` in the script, you can change arrays and objects in place, and there are no dependency arrays. Taking a value out of a reactive object into a plain variable will stop it updating.
== rubric
- Names at least two ideas that carry over
- Says that setup runs once
- Mentions `.value` or changing state in place
- Warns about copying values out of reactivity
@end

@ask
? Would a real port be this direct?
Small screens, yes. A large app also has routing, data loading, tests, a component library and habits to move. Port one screen first and measure how long it takes.
? Can the two versions run side by side?
Often, by giving each framework its own route or island. It costs download size while both are there, so set a date to finish.
@end

@card What stays the same when you port an app between frameworks? :: The split between stored and worked-out values, the component boundaries, and the behaviour your checks describe.
@card Why do behaviour tests help a rewrite? :: They check what a person sees and does, so the same tests judge the old and new versions.
