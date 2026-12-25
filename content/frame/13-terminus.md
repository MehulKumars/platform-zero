---
title: Terminus: one app, four ways
goal: Port one app with loading and saving from React to Vue, Svelte and Angular, and keep its behaviour.
min: 45
capstone: yes
needs: frame/vue-watch, frame/svelte-parts, frame/angular-data, frame/choosing
---
A travel company's packing list is written in React. Three client teams want it in their own stack. The behaviour has to match exactly, so the same checks judge every version.

Start by reading the original as a list of decisions, not as React code. What does it remember? What does it work out from that? What does it do to the world outside the screen, and when does it stop doing it?

@demo react The original
Use every control. Hide the list and show it again, and notice what survives.
== file src/App.jsx
import { useState } from 'react';
import PackingList from './PackingList.jsx';

export default function App() {
  const [open, setOpen] = useState(true);
  return (
    <main>
      <button onClick={() => setOpen(!open)}>{open ? 'Hide list' : 'Show list'}</button>
      {open && <PackingList />}
    </main>
  );
}
== file src/PackingList.jsx
import { useEffect, useState } from 'react';

const KEY = 'packing-list';

export default function PackingList() {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem(KEY)));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState('All');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (localStorage.getItem(KEY) !== null) return;
    const controller = new AbortController();
    setFailed(false);
    fetch('/api/items', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Request failed');
        return response.json();
      })
      .then(setItems)
      .catch((error) => {
        if (error.name !== 'AbortError') setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (items !== null) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  if (failed) {
    return (
      <>
        <p role="alert">Couldn't load your list.</p>
        <button onClick={() => setAttempt(attempt + 1)}>Try again</button>
      </>
    );
  }
  if (items === null) return <p>Loading your list…</p>;

  const left = items.filter((i) => !i.packed).length;
  const shown = items.filter((i) =>
    filter === 'All' ? true : filter === 'Packed' ? i.packed : !i.packed);

  function add(e) {
    e.preventDefault();
    const name = draft.trim();
    if (!name) return;
    const id = Math.max(0, ...items.map((i) => i.id)) + 1;
    setItems([...items, { id, name, packed: false }]);
    setDraft('');
  }

  function toggle(id) {
    setItems(items.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i)));
  }

  return (
    <>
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
    </>
  );
}
== lock server.js
import express from 'express';

const app = express();

app.get('/api/items', (req, res) => {
  res.json([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
const ready = () => waitFor(() => expect($$('li')).toHaveLength(3));
const hide = async () => {
  await user.click(screen.getByRole('button', { name: 'Hide list' }));
  await waitFor(() => expect($$('li')).toHaveLength(0));
};
const show = () => user.click(screen.getByRole('button', { name: 'Show list' }));
const says = (text) => waitFor(() => expect(document.body).toHaveTextContent(text));
const press = (name) => user.click(screen.getByRole('button', { name }));
const box = (name) => screen.getByRole('checkbox', { name });
const add = async (name) => user.type(screen.getByLabelText('New item'), name + '{Enter}');

test('the list loads, with two left to pack', async () => {
  await ready();
  await says('2 left to pack');
});
test('it says it is loading while it waits', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.slow(400);
  await show();
  await says('Loading your list');
  await ready();
});
test('a failed load shows an alert, and Try again recovers', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.offline(true);
  await show();
  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your list");
  network.offline(false);
  await press('Try again');
  await ready();
  expect(screen.queryByRole('alert')).toBeNull();
});
test('an error status from the server counts as a failure', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  const real = window.fetch;
  window.fetch = async () => new Response('{}', { status: 500 });
  await show();
  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your list");
  window.fetch = real;
});
test('a failed load leaves nothing saved behind', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.offline(true);
  await show();
  await screen.findByRole('alert');
  await hide().catch(() => {});
  network.offline(false);
  await show();
  await ready();
});
test('ticking an item updates the count', async () => {
  await ready();
  await user.click(box('Passport'));
  await says('1 left to pack');
});
test('the filters choose what is shown, even pressed quickly', async () => {
  await ready();
  for (const name of ['Packed', 'To pack', 'All', 'Packed']) await press(name);
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Charger');
  await press('To pack');
  await waitFor(() => expect($$('li')).toHaveLength(2));
});
test('under To pack, a ticked item leaves the list', async () => {
  await ready();
  await press('To pack');
  await waitFor(() => expect($$('li')).toHaveLength(2));
  await user.click(box('Passport'));
  await waitFor(() => expect($$('li')).toHaveLength(1));
});
test('the chosen filter is marked as pressed', async () => {
  await ready();
  await press('Packed');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Packed' })).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});
test('adding puts an unpacked item on the list and empties the box', async () => {
  await ready();
  await add('Towel');
  await says('3 left to pack');
  expect(box('Towel')).not.toBeChecked();
  await waitFor(() => expect(screen.getByLabelText('New item')).toHaveValue(''));
});
test('a blank name adds nothing', async () => {
  await ready();
  await add('   ');
  await wait(50);
  expect($$('li')).toHaveLength(3);
});
test('ticks and new items survive closing the list', async () => {
  await ready();
  await user.click(box('Passport'));
  await add('Towel');
  await says('2 left to pack');
  await hide();
  await show();
  await waitFor(() => expect($$('li')).toHaveLength(4));
  expect(box('Passport')).toBeChecked();
  expect(box('Towel')).not.toBeChecked();
});
test('items added after reopening stay separate', async () => {
  await ready();
  await add('Towel');
  await says('3 left to pack');
  await hide();
  await show();
  await waitFor(() => expect($$('li')).toHaveLength(4));
  await add('Hat');
  await says('4 left to pack');
  await user.click(box('Hat'));
  await says('3 left to pack');
  expect(box('Towel')).not.toBeChecked();
});
test('closing the list while it loads cancels the request', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  const real = window.fetch;
  let signal;
  window.fetch = (url, options) => {
    signal = options?.signal;
    return new Promise(() => {});
  };
  await show();
  await says('Loading your list');
  await press('Hide list');
  await wait(50);
  window.fetch = real;
  expect(signal?.aborted, 'the request was cancelled').toBe(true);
});
== why
`App` only decides whether the list is on the screen. `PackingList` holds everything else, so hiding it throws its state away, and showing it again starts over from storage.
@end

## The method

1. List what's **stored**: values that can't be worked out from anything else.
2. List what's **worked out**, and make none of it state.
3. List the **outside work** (requests, storage), when each starts and how it's undone.
4. Translate the three lists, then the markup. Run the same checks.

@sort Sort the original before you port it.
== buckets
Stored state
Worked out from state
Outside work
== items
1 The items, or the fact that there are none yet | Nothing else can tell you what's on the list.
1 Whether the last load failed | With no items, "still waiting" and "gave up" look the same without it.
2 Whether to show the loading message | It's true when there are no items and nothing has failed.
2 The number left to pack | Count the items that aren't packed.
2 The items on screen | The items and the filter decide it.
1 The chosen filter | A person chose it.
3 Saving the list | It writes to the browser's storage.
3 Cancelling the request when the list closes | It undoes work that was started outside the screen.
== why
A worked-out value kept as state is a second copy, and every change has to remember to update it.
@end

@walk text One visit, seen as state
Nothing has been saved yet.
== step
| items = null
| failed = false
The list opens. Storage is empty, so `items` starts as `null` and a request goes out. `null` means "not known", which is different from an empty list.
== step
| items = 3 items, 2 unpacked
| storage = 3 items
The response arrives. Setting `items` changes what's on screen, and the save runs because `items` changed.
== step
| items = 3 items, 1 unpacked
| storage = 3 items, Passport packed
| ask: The visitor ticks Passport. Which values does the code assign? :: the items only | the items and the count | the items, the count and the visible list
The count and the visible list are worked out again from the new items. Nothing assigns them.
== step
| items gone
| failed gone
The visitor hides the list. Its state goes with it, and any request still running is cancelled.
== step
| items = 3 items, 1 unpacked
| failed = false
The list is shown again. It reads storage, finds the saved items and sends no request.
@end

@why Why the checks never mention the framework
The behaviour is the specification: what a person sees, what they can do and what's still there tomorrow. A check that clicks **Passport** and reads the count works on any of the four. A check that looks for a particular hook or class would have to be rewritten with each port, and then nothing would show that the old and new versions agree.
@end

@deep If you've forgotten a spelling
| Job | Vue | Svelte | Angular |
|---|---|---|---|
| Stored state | `ref` | `$state` | `signal` |
| Worked out | `computed` | `$derived` | `computed` |
| Once, when it appears | `onMounted` | `onMount` | the constructor |
| When it's removed | `onUnmounted` | the function `onMount` returns | `inject(DestroyRef).onDestroy(fn)` |
| Save on change | `watch` with `deep: true` | `$effect` | `effect` |

`onMount` runs a function once, after the component is on the page. `DestroyRef` is Angular's object for "tell me when this component is destroyed". Angular also has `resource()` for loading, which tracks the loading and error states for you. Writing them by hand here shows that the four versions have the same parts.
@end

## Vue

@web vue Port it to Vue
Write `PackingList.vue`. `App.vue` already shows and hides it.

- On opening, use the list saved under `packing-list` in `localStorage`. If nothing is saved, load it from `/api/items`.
- While loading, show **Loading your list…**. If the request fails, show an alert, **Couldn't load your list.**, and a **Try again** button.
- Save the list whenever it changes. Closing the list during a load cancels the request.
- Keep the form labelled **New item** (blank names add nothing), the filters **All**, **To pack** and **Packed** marked with `aria-pressed`, a checkbox per item and **N left to pack**.
== file src/PackingList.vue
<script setup>
import { ref } from 'vue';

const KEY = 'packing-list';
const items = ref(null); // null means "not loaded yet"
</script>

<template>
  <p>Loading your list…</p>
</template>

<style>
button[aria-pressed="true"] { background: #1f2933; color: white; }
ul { list-style: none; padding: 0; }
</style>
== lock src/App.vue
<script setup>
import { ref } from 'vue';
import PackingList from './PackingList.vue';

const open = ref(true);
</script>

<template>
  <main>
    <button @click="open = !open">{{ open ? 'Hide list' : 'Show list' }}</button>
    <PackingList v-if="open" />
  </main>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== lock server.js
import express from 'express';

const app = express();

app.get('/api/items', (req, res) => {
  res.json([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
});

app.listen(3000);
== solve src/PackingList.vue
<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const KEY = 'packing-list';
const items = ref(JSON.parse(localStorage.getItem(KEY))); // null means "not loaded yet"
const failed = ref(false);
const filter = ref('All');
const draft = ref('');
let controller;

async function load() {
  failed.value = false;
  controller = new AbortController();
  try {
    const response = await fetch('/api/items', { signal: controller.signal });
    if (!response.ok) throw new Error('Request failed');
    items.value = await response.json();
  } catch (error) {
    if (error.name !== 'AbortError') failed.value = true;
  }
}

onMounted(() => {
  if (items.value === null) load();
});
onUnmounted(() => controller?.abort());

watch(items, (list) => localStorage.setItem(KEY, JSON.stringify(list)), { deep: true });

const left = computed(() => (items.value ?? []).filter((i) => !i.packed).length);
const shown = computed(() => (items.value ?? []).filter((i) =>
  filter.value === 'All' ? true : filter.value === 'Packed' ? i.packed : !i.packed));

function add() {
  const name = draft.value.trim();
  if (!name) return;
  const id = Math.max(0, ...items.value.map((i) => i.id)) + 1;
  items.value.push({ id, name, packed: false });
  draft.value = '';
}
</script>

<template>
  <template v-if="failed">
    <p role="alert">Couldn't load your list.</p>
    <button @click="load">Try again</button>
  </template>
  <p v-else-if="items === null">Loading your list…</p>
  <template v-else>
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
  </template>
</template>

<style>
button[aria-pressed="true"] { background: #1f2933; color: white; }
ul { list-style: none; padding: 0; }
</style>
== wrong src/PackingList.vue | a shallow watch, which misses ticks and pushes inside the array
<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const KEY = 'packing-list';
const items = ref(JSON.parse(localStorage.getItem(KEY))); // null means "not loaded yet"
const failed = ref(false);
const filter = ref('All');
const draft = ref('');
let controller;

async function load() {
  failed.value = false;
  controller = new AbortController();
  try {
    const response = await fetch('/api/items', { signal: controller.signal });
    if (!response.ok) throw new Error('Request failed');
    items.value = await response.json();
  } catch (error) {
    if (error.name !== 'AbortError') failed.value = true;
  }
}

onMounted(() => {
  if (items.value === null) load();
});
onUnmounted(() => controller?.abort());

watch(items, (list) => localStorage.setItem(KEY, JSON.stringify(list)));

const left = computed(() => (items.value ?? []).filter((i) => !i.packed).length);
const shown = computed(() => (items.value ?? []).filter((i) =>
  filter.value === 'All' ? true : filter.value === 'Packed' ? i.packed : !i.packed));

function add() {
  const name = draft.value.trim();
  if (!name) return;
  const id = Math.max(0, ...items.value.map((i) => i.id)) + 1;
  items.value.push({ id, name, packed: false });
  draft.value = '';
}
</script>

<template>
  <template v-if="failed">
    <p role="alert">Couldn't load your list.</p>
    <button @click="load">Try again</button>
  </template>
  <p v-else-if="items === null">Loading your list…</p>
  <template v-else>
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
  </template>
</template>

<style>
button[aria-pressed="true"] { background: #1f2933; color: white; }
ul { list-style: none; padding: 0; }
</style>
== wrong src/PackingList.vue | keeping the visible list as state that only a filter change refreshes
<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const KEY = 'packing-list';
const items = ref(JSON.parse(localStorage.getItem(KEY))); // null means "not loaded yet"
const failed = ref(false);
const filter = ref('All');
const draft = ref('');
let controller;

async function load() {
  failed.value = false;
  controller = new AbortController();
  try {
    const response = await fetch('/api/items', { signal: controller.signal });
    if (!response.ok) throw new Error('Request failed');
    items.value = await response.json();
  } catch (error) {
    if (error.name !== 'AbortError') failed.value = true;
  }
}

onMounted(() => {
  if (items.value === null) load();
});
onUnmounted(() => controller?.abort());

watch(items, (list) => localStorage.setItem(KEY, JSON.stringify(list)), { deep: true });

const left = computed(() => (items.value ?? []).filter((i) => !i.packed).length);
const shown = ref(items.value ?? []);
watch(filter, (f) => {
  shown.value = items.value.filter((i) => (f === 'All' ? true : f === 'Packed' ? i.packed : !i.packed));
});

function add() {
  const name = draft.value.trim();
  if (!name) return;
  const id = Math.max(0, ...items.value.map((i) => i.id)) + 1;
  items.value.push({ id, name, packed: false });
  draft.value = '';
}
</script>

<template>
  <template v-if="failed">
    <p role="alert">Couldn't load your list.</p>
    <button @click="load">Try again</button>
  </template>
  <p v-else-if="items === null">Loading your list…</p>
  <template v-else>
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
  </template>
</template>

<style>
button[aria-pressed="true"] { background: #1f2933; color: white; }
ul { list-style: none; padding: 0; }
</style>
== tests
const ready = () => waitFor(() => expect($$('li')).toHaveLength(3));
const hide = async () => {
  await user.click(screen.getByRole('button', { name: 'Hide list' }));
  await waitFor(() => expect($$('li')).toHaveLength(0));
};
const show = () => user.click(screen.getByRole('button', { name: 'Show list' }));
const says = (text) => waitFor(() => expect(document.body).toHaveTextContent(text));
const press = (name) => user.click(screen.getByRole('button', { name }));
const box = (name) => screen.getByRole('checkbox', { name });
const add = async (name) => user.type(screen.getByLabelText('New item'), name + '{Enter}');

test('the list loads, with two left to pack', async () => {
  await ready();
  await says('2 left to pack');
});
test('it says it is loading while it waits', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.slow(400);
  await show();
  await says('Loading your list');
  await ready();
});
test('a failed load shows an alert, and Try again recovers', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.offline(true);
  await show();
  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your list");
  network.offline(false);
  await press('Try again');
  await ready();
  expect(screen.queryByRole('alert')).toBeNull();
});
test('an error status from the server counts as a failure', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  const real = window.fetch;
  window.fetch = async () => new Response('{}', { status: 500 });
  await show();
  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your list");
  window.fetch = real;
});
test('a failed load leaves nothing saved behind', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.offline(true);
  await show();
  await screen.findByRole('alert');
  await hide().catch(() => {});
  network.offline(false);
  await show();
  await ready();
});
test('ticking an item updates the count', async () => {
  await ready();
  await user.click(box('Passport'));
  await says('1 left to pack');
});
test('the filters choose what is shown, even pressed quickly', async () => {
  await ready();
  for (const name of ['Packed', 'To pack', 'All', 'Packed']) await press(name);
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Charger');
  await press('To pack');
  await waitFor(() => expect($$('li')).toHaveLength(2));
});
test('under To pack, a ticked item leaves the list', async () => {
  await ready();
  await press('To pack');
  await waitFor(() => expect($$('li')).toHaveLength(2));
  await user.click(box('Passport'));
  await waitFor(() => expect($$('li')).toHaveLength(1));
});
test('the chosen filter is marked as pressed', async () => {
  await ready();
  await press('Packed');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Packed' })).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});
test('adding puts an unpacked item on the list and empties the box', async () => {
  await ready();
  await add('Towel');
  await says('3 left to pack');
  expect(box('Towel')).not.toBeChecked();
  await waitFor(() => expect(screen.getByLabelText('New item')).toHaveValue(''));
});
test('a blank name adds nothing', async () => {
  await ready();
  await add('   ');
  await wait(50);
  expect($$('li')).toHaveLength(3);
});
test('ticks and new items survive closing the list', async () => {
  await ready();
  await user.click(box('Passport'));
  await add('Towel');
  await says('2 left to pack');
  await hide();
  await show();
  await waitFor(() => expect($$('li')).toHaveLength(4));
  expect(box('Passport')).toBeChecked();
  expect(box('Towel')).not.toBeChecked();
});
test('items added after reopening stay separate', async () => {
  await ready();
  await add('Towel');
  await says('3 left to pack');
  await hide();
  await show();
  await waitFor(() => expect($$('li')).toHaveLength(4));
  await add('Hat');
  await says('4 left to pack');
  await user.click(box('Hat'));
  await says('3 left to pack');
  expect(box('Towel')).not.toBeChecked();
});
test('closing the list while it loads cancels the request', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  const real = window.fetch;
  let signal;
  window.fetch = (url, options) => {
    signal = options?.signal;
    return new Promise(() => {});
  };
  await show();
  await says('Loading your list');
  await press('Hide list');
  await wait(50);
  window.fetch = real;
  expect(signal?.aborted, 'the request was cancelled').toBe(true);
});
== hint
Start the ref with `JSON.parse(localStorage.getItem(KEY))`, which gives `null` when nothing is saved. Load in `onMounted` only in that case.
== hint
Keep an `AbortController` outside the load function and call `abort()` in `onUnmounted`. Check `response.ok`, and don't treat an `AbortError` as a failure.
== hint
`watch(items, save, { deep: true })` sees a `push` and a ticked box. `left` and `shown` are `computed`.
== why
You change the array and its objects in place, and there are no setters and no copying. The price is remembering `deep`: without it the watcher only hears about `items` being replaced, which happens once, when the response arrives.
@end

## Svelte

@web svelte Port it to Svelte
Write `PackingList.svelte` with runes.

- On opening, use the list saved under `packing-list` in `localStorage`. If nothing is saved, load it from `/api/items`.
- While loading, show **Loading your list…**. If the request fails, show an alert, **Couldn't load your list.**, and a **Try again** button.
- Save the list whenever it changes. Closing the list during a load cancels the request.
- Keep the form labelled **New item** (blank names add nothing), the filters **All**, **To pack** and **Packed** marked with `aria-pressed`, a checkbox per item and **N left to pack**.
== file src/PackingList.svelte
<script>
  const KEY = 'packing-list';
  let items = null; // null means "not loaded yet"
</script>

<p>Loading your list…</p>

<style>
  button[aria-pressed="true"] { background: #1f2933; color: white; }
  ul { list-style: none; padding: 0; }
</style>
== lock src/App.svelte
<script>
  import PackingList from './PackingList.svelte';

  let open = $state(true);
</script>

<main>
  <button onclick={() => (open = !open)}>{open ? 'Hide list' : 'Show list'}</button>
  {#if open}
    <PackingList />
  {/if}
</main>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== lock server.js
import express from 'express';

const app = express();

app.get('/api/items', (req, res) => {
  res.json([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
});

app.listen(3000);
== solve src/PackingList.svelte
<script>
  import { onMount } from 'svelte';

  const KEY = 'packing-list';
  let items = $state(JSON.parse(localStorage.getItem(KEY))); // null means "not loaded yet"
  let failed = $state(false);
  let filter = $state('All');
  let draft = $state('');
  let controller;

  async function load() {
    failed = false;
    controller = new AbortController();
    try {
      const response = await fetch('/api/items', { signal: controller.signal });
      if (!response.ok) throw new Error('Request failed');
      items = await response.json();
    } catch (error) {
      if (error.name !== 'AbortError') failed = true;
    }
  }

  onMount(() => {
    if (items === null) load();
    return () => controller?.abort();
  });

  $effect(() => {
    if (items !== null) localStorage.setItem(KEY, JSON.stringify(items));
  });

  let left = $derived((items ?? []).filter((i) => !i.packed).length);
  let shown = $derived((items ?? []).filter((i) =>
    filter === 'All' ? true : filter === 'Packed' ? i.packed : !i.packed));

  function add(event) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    const id = Math.max(0, ...items.map((i) => i.id)) + 1;
    items.push({ id, name, packed: false });
    draft = '';
  }
</script>

{#if failed}
  <p role="alert">Couldn't load your list.</p>
  <button onclick={load}>Try again</button>
{:else if items === null}
  <p>Loading your list…</p>
{:else}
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
{/if}

<style>
  button[aria-pressed="true"] { background: #1f2933; color: white; }
  ul { list-style: none; padding: 0; }
</style>
== wrong src/PackingList.svelte | giving onMount an async function, so the cleanup it returns arrives inside a promise and is never called
<script>
  import { onMount } from 'svelte';

  const KEY = 'packing-list';
  let items = $state(JSON.parse(localStorage.getItem(KEY))); // null means "not loaded yet"
  let failed = $state(false);
  let filter = $state('All');
  let draft = $state('');
  let controller;

  async function load() {
    failed = false;
    controller = new AbortController();
    try {
      const response = await fetch('/api/items', { signal: controller.signal });
      if (!response.ok) throw new Error('Request failed');
      items = await response.json();
    } catch (error) {
      if (error.name !== 'AbortError') failed = true;
    }
  }

  onMount(async () => {
    if (items === null) await load();
    return () => controller?.abort();
  });

  $effect(() => {
    if (items !== null) localStorage.setItem(KEY, JSON.stringify(items));
  });

  let left = $derived((items ?? []).filter((i) => !i.packed).length);
  let shown = $derived((items ?? []).filter((i) =>
    filter === 'All' ? true : filter === 'Packed' ? i.packed : !i.packed));

  function add(event) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    const id = Math.max(0, ...items.map((i) => i.id)) + 1;
    items.push({ id, name, packed: false });
    draft = '';
  }
</script>

{#if failed}
  <p role="alert">Couldn't load your list.</p>
  <button onclick={load}>Try again</button>
{:else if items === null}
  <p>Loading your list…</p>
{:else}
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
{/if}

<style>
  button[aria-pressed="true"] { background: #1f2933; color: white; }
  ul { list-style: none; padding: 0; }
</style>
== wrong src/PackingList.svelte | counting once into state, so the number never follows the list
<script>
  import { onMount } from 'svelte';

  const KEY = 'packing-list';
  let items = $state(JSON.parse(localStorage.getItem(KEY))); // null means "not loaded yet"
  let failed = $state(false);
  let filter = $state('All');
  let draft = $state('');
  let controller;

  async function load() {
    failed = false;
    controller = new AbortController();
    try {
      const response = await fetch('/api/items', { signal: controller.signal });
      if (!response.ok) throw new Error('Request failed');
      items = await response.json();
    } catch (error) {
      if (error.name !== 'AbortError') failed = true;
    }
  }

  onMount(() => {
    if (items === null) load();
    return () => controller?.abort();
  });

  $effect(() => {
    if (items !== null) localStorage.setItem(KEY, JSON.stringify(items));
  });

  let left = $state((items ?? []).filter((i) => !i.packed).length);
  let shown = $derived((items ?? []).filter((i) =>
    filter === 'All' ? true : filter === 'Packed' ? i.packed : !i.packed));

  function add(event) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    const id = Math.max(0, ...items.map((i) => i.id)) + 1;
    items.push({ id, name, packed: false });
    draft = '';
  }
</script>

{#if failed}
  <p role="alert">Couldn't load your list.</p>
  <button onclick={load}>Try again</button>
{:else if items === null}
  <p>Loading your list…</p>
{:else}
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
{/if}

<style>
  button[aria-pressed="true"] { background: #1f2933; color: white; }
  ul { list-style: none; padding: 0; }
</style>
== tests
const ready = () => waitFor(() => expect($$('li')).toHaveLength(3));
const hide = async () => {
  await user.click(screen.getByRole('button', { name: 'Hide list' }));
  await waitFor(() => expect($$('li')).toHaveLength(0));
};
const show = () => user.click(screen.getByRole('button', { name: 'Show list' }));
const says = (text) => waitFor(() => expect(document.body).toHaveTextContent(text));
const press = (name) => user.click(screen.getByRole('button', { name }));
const box = (name) => screen.getByRole('checkbox', { name });
const add = async (name) => user.type(screen.getByLabelText('New item'), name + '{Enter}');

test('the list loads, with two left to pack', async () => {
  await ready();
  await says('2 left to pack');
});
test('it says it is loading while it waits', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.slow(400);
  await show();
  await says('Loading your list');
  await ready();
});
test('a failed load shows an alert, and Try again recovers', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.offline(true);
  await show();
  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your list");
  network.offline(false);
  await press('Try again');
  await ready();
  expect(screen.queryByRole('alert')).toBeNull();
});
test('an error status from the server counts as a failure', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  const real = window.fetch;
  window.fetch = async () => new Response('{}', { status: 500 });
  await show();
  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your list");
  window.fetch = real;
});
test('a failed load leaves nothing saved behind', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.offline(true);
  await show();
  await screen.findByRole('alert');
  await hide().catch(() => {});
  network.offline(false);
  await show();
  await ready();
});
test('ticking an item updates the count', async () => {
  await ready();
  await user.click(box('Passport'));
  await says('1 left to pack');
});
test('the filters choose what is shown, even pressed quickly', async () => {
  await ready();
  for (const name of ['Packed', 'To pack', 'All', 'Packed']) await press(name);
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Charger');
  await press('To pack');
  await waitFor(() => expect($$('li')).toHaveLength(2));
});
test('under To pack, a ticked item leaves the list', async () => {
  await ready();
  await press('To pack');
  await waitFor(() => expect($$('li')).toHaveLength(2));
  await user.click(box('Passport'));
  await waitFor(() => expect($$('li')).toHaveLength(1));
});
test('the chosen filter is marked as pressed', async () => {
  await ready();
  await press('Packed');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Packed' })).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});
test('adding puts an unpacked item on the list and empties the box', async () => {
  await ready();
  await add('Towel');
  await says('3 left to pack');
  expect(box('Towel')).not.toBeChecked();
  await waitFor(() => expect(screen.getByLabelText('New item')).toHaveValue(''));
});
test('a blank name adds nothing', async () => {
  await ready();
  await add('   ');
  await wait(50);
  expect($$('li')).toHaveLength(3);
});
test('ticks and new items survive closing the list', async () => {
  await ready();
  await user.click(box('Passport'));
  await add('Towel');
  await says('2 left to pack');
  await hide();
  await show();
  await waitFor(() => expect($$('li')).toHaveLength(4));
  expect(box('Passport')).toBeChecked();
  expect(box('Towel')).not.toBeChecked();
});
test('items added after reopening stay separate', async () => {
  await ready();
  await add('Towel');
  await says('3 left to pack');
  await hide();
  await show();
  await waitFor(() => expect($$('li')).toHaveLength(4));
  await add('Hat');
  await says('4 left to pack');
  await user.click(box('Hat'));
  await says('3 left to pack');
  expect(box('Towel')).not.toBeChecked();
});
test('closing the list while it loads cancels the request', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  const real = window.fetch;
  let signal;
  window.fetch = (url, options) => {
    signal = options?.signal;
    return new Promise(() => {});
  };
  await show();
  await says('Loading your list');
  await press('Hide list');
  await wait(50);
  window.fetch = real;
  expect(signal?.aborted, 'the request was cancelled').toBe(true);
});
== hint
`let items = $state(JSON.parse(localStorage.getItem(KEY)))` starts as `null` when nothing is saved.
== hint
`onMount` can return a cleanup function, but only if `onMount` gets an ordinary function. An `async` one returns a promise instead.
== hint
Save inside an `$effect`. `JSON.stringify(items)` reads every property, so ticking a box runs the effect again.
== why
The effect has no list of what to watch. It records what it read, and turning the whole list into text reads all of it, so there's no `deep` option to forget.
@end

## Angular

@web angular Port it to Angular
Write the `PackingList` class in `packing-list.ts`. `app.ts` already shows and hides it.

- On opening, use the list saved under `packing-list` in `localStorage`. If nothing is saved, load it from `/api/items`.
- While loading, show **Loading your list…**. If the request fails, show an alert, **Couldn't load your list.**, and a **Try again** button.
- Save the list whenever it changes. Closing the list during a load cancels the request.
- Keep the form labelled **New item** (blank names add nothing), the filters **All**, **To pack** and **Packed** marked with `aria-pressed`, a checkbox per item and **N left to pack**.
== file src/packing-list.ts
import { Component, signal } from '@angular/core';

interface Item { id: number; name: string; packed: boolean; }
const KEY = 'packing-list';

@Component({
  selector: 'packing-list',
  template: `<p>Loading your list…</p>`,
  styles: `
    button[aria-pressed="true"] { background: #1f2933; color: white; }
    ul { list-style: none; padding: 0; }
  `,
})
export class PackingList {
  items = signal<Item[] | null>(null); // null means "not loaded yet"
}
== lock src/app.ts
import { Component, signal } from '@angular/core';
import { PackingList } from './packing-list';

@Component({
  selector: 'app-root',
  imports: [PackingList],
  template: `
    <main>
      <button (click)="open.set(!open())">{{ open() ? 'Hide list' : 'Show list' }}</button>
      @if (open()) {
        <packing-list />
      }
    </main>
  `,
})
export class App {
  open = signal(true);
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== lock server.js
import express from 'express';

const app = express();

app.get('/api/items', (req, res) => {
  res.json([
    { id: 1, name: 'Passport', packed: false },
    { id: 2, name: 'Charger', packed: true },
    { id: 3, name: 'Socks', packed: false },
  ]);
});

app.listen(3000);
== solve src/packing-list.ts
import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';

interface Item { id: number; name: string; packed: boolean; }
type Filter = 'All' | 'To pack' | 'Packed';
const KEY = 'packing-list';

@Component({
  selector: 'packing-list',
  template: `
    @if (failed()) {
      <p role="alert">Couldn't load your list.</p>
      <button (click)="load()">Try again</button>
    } @else if (items() === null) {
      <p>Loading your list…</p>
    } @else {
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
    }
  `,
  styles: `
    button[aria-pressed="true"] { background: #1f2933; color: white; }
    ul { list-style: none; padding: 0; }
  `,
})
export class PackingList {
  filters: Filter[] = ['All', 'To pack', 'Packed'];
  items = signal<Item[] | null>(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  failed = signal(false);
  filter = signal<Filter>('All');
  controller?: AbortController;

  left = computed(() => (this.items() ?? []).filter((i) => !i.packed).length);
  shown = computed(() => (this.items() ?? []).filter((i) =>
    this.filter() === 'All' ? true : this.filter() === 'Packed' ? i.packed : !i.packed));

  constructor() {
    effect(() => {
      const list = this.items();
      if (list !== null) localStorage.setItem(KEY, JSON.stringify(list));
    });
    inject(DestroyRef).onDestroy(() => this.controller?.abort());
    if (this.items() === null) this.load();
  }

  async load() {
    this.failed.set(false);
    this.controller = new AbortController();
    try {
      const response = await fetch('/api/items', { signal: this.controller.signal });
      if (!response.ok) throw new Error('Request failed');
      this.items.set(await response.json());
    } catch (error) {
      if ((error as Error).name !== 'AbortError') this.failed.set(true);
    }
  }

  add(event: Event, box: HTMLInputElement) {
    event.preventDefault();
    const name = box.value.trim();
    if (!name) return;
    this.items.update((list) => {
      const id = Math.max(0, ...list!.map((i) => i.id)) + 1;
      return [...list!, { id, name, packed: false }];
    });
    box.value = '';
  }

  toggle(id: number) {
    this.items.update((list) => list!.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i)));
  }
}
== wrong src/packing-list.ts | editing an item in place, so no signal reports a change
import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';

interface Item { id: number; name: string; packed: boolean; }
type Filter = 'All' | 'To pack' | 'Packed';
const KEY = 'packing-list';

@Component({
  selector: 'packing-list',
  template: `
    @if (failed()) {
      <p role="alert">Couldn't load your list.</p>
      <button (click)="load()">Try again</button>
    } @else if (items() === null) {
      <p>Loading your list…</p>
    } @else {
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
    }
  `,
  styles: `
    button[aria-pressed="true"] { background: #1f2933; color: white; }
    ul { list-style: none; padding: 0; }
  `,
})
export class PackingList {
  filters: Filter[] = ['All', 'To pack', 'Packed'];
  items = signal<Item[] | null>(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  failed = signal(false);
  filter = signal<Filter>('All');
  controller?: AbortController;

  left = computed(() => (this.items() ?? []).filter((i) => !i.packed).length);
  shown = computed(() => (this.items() ?? []).filter((i) =>
    this.filter() === 'All' ? true : this.filter() === 'Packed' ? i.packed : !i.packed));

  constructor() {
    effect(() => {
      const list = this.items();
      if (list !== null) localStorage.setItem(KEY, JSON.stringify(list));
    });
    inject(DestroyRef).onDestroy(() => this.controller?.abort());
    if (this.items() === null) this.load();
  }

  async load() {
    this.failed.set(false);
    this.controller = new AbortController();
    try {
      const response = await fetch('/api/items', { signal: this.controller.signal });
      if (!response.ok) throw new Error('Request failed');
      this.items.set(await response.json());
    } catch (error) {
      if ((error as Error).name !== 'AbortError') this.failed.set(true);
    }
  }

  add(event: Event, box: HTMLInputElement) {
    event.preventDefault();
    const name = box.value.trim();
    if (!name) return;
    this.items.update((list) => {
      const id = Math.max(0, ...list!.map((i) => i.id)) + 1;
      return [...list!, { id, name, packed: false }];
    });
    box.value = '';
  }

  toggle(id: number) {
    const item = this.items()!.find((i) => i.id === id)!;
    item.packed = !item.packed;
  }
}
== wrong src/packing-list.ts | treating any response as success, although fetch only rejects when no response arrives
import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';

interface Item { id: number; name: string; packed: boolean; }
type Filter = 'All' | 'To pack' | 'Packed';
const KEY = 'packing-list';

@Component({
  selector: 'packing-list',
  template: `
    @if (failed()) {
      <p role="alert">Couldn't load your list.</p>
      <button (click)="load()">Try again</button>
    } @else if (items() === null) {
      <p>Loading your list…</p>
    } @else {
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
    }
  `,
  styles: `
    button[aria-pressed="true"] { background: #1f2933; color: white; }
    ul { list-style: none; padding: 0; }
  `,
})
export class PackingList {
  filters: Filter[] = ['All', 'To pack', 'Packed'];
  items = signal<Item[] | null>(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  failed = signal(false);
  filter = signal<Filter>('All');
  controller?: AbortController;

  left = computed(() => (this.items() ?? []).filter((i) => !i.packed).length);
  shown = computed(() => (this.items() ?? []).filter((i) =>
    this.filter() === 'All' ? true : this.filter() === 'Packed' ? i.packed : !i.packed));

  constructor() {
    effect(() => {
      const list = this.items();
      if (list !== null) localStorage.setItem(KEY, JSON.stringify(list));
    });
    inject(DestroyRef).onDestroy(() => this.controller?.abort());
    if (this.items() === null) this.load();
  }

  async load() {
    this.failed.set(false);
    this.controller = new AbortController();
    try {
      const response = await fetch('/api/items', { signal: this.controller.signal });
      this.items.set(await response.json());
    } catch (error) {
      if ((error as Error).name !== 'AbortError') this.failed.set(true);
    }
  }

  add(event: Event, box: HTMLInputElement) {
    event.preventDefault();
    const name = box.value.trim();
    if (!name) return;
    this.items.update((list) => {
      const id = Math.max(0, ...list!.map((i) => i.id)) + 1;
      return [...list!, { id, name, packed: false }];
    });
    box.value = '';
  }

  toggle(id: number) {
    this.items.update((list) => list!.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i)));
  }
}
== tests
const ready = () => waitFor(() => expect($$('li')).toHaveLength(3));
const hide = async () => {
  await user.click(screen.getByRole('button', { name: 'Hide list' }));
  await waitFor(() => expect($$('li')).toHaveLength(0));
};
const show = () => user.click(screen.getByRole('button', { name: 'Show list' }));
const says = (text) => waitFor(() => expect(document.body).toHaveTextContent(text));
const press = (name) => user.click(screen.getByRole('button', { name }));
const box = (name) => screen.getByRole('checkbox', { name });
const add = async (name) => user.type(screen.getByLabelText('New item'), name + '{Enter}');

test('the list loads, with two left to pack', async () => {
  await ready();
  await says('2 left to pack');
});
test('it says it is loading while it waits', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.slow(400);
  await show();
  await says('Loading your list');
  await ready();
});
test('a failed load shows an alert, and Try again recovers', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.offline(true);
  await show();
  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your list");
  network.offline(false);
  await press('Try again');
  await ready();
  expect(screen.queryByRole('alert')).toBeNull();
});
test('an error status from the server counts as a failure', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  const real = window.fetch;
  window.fetch = async () => new Response('{}', { status: 500 });
  await show();
  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your list");
  window.fetch = real;
});
test('a failed load leaves nothing saved behind', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  network.offline(true);
  await show();
  await screen.findByRole('alert');
  await hide().catch(() => {});
  network.offline(false);
  await show();
  await ready();
});
test('ticking an item updates the count', async () => {
  await ready();
  await user.click(box('Passport'));
  await says('1 left to pack');
});
test('the filters choose what is shown, even pressed quickly', async () => {
  await ready();
  for (const name of ['Packed', 'To pack', 'All', 'Packed']) await press(name);
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Charger');
  await press('To pack');
  await waitFor(() => expect($$('li')).toHaveLength(2));
});
test('under To pack, a ticked item leaves the list', async () => {
  await ready();
  await press('To pack');
  await waitFor(() => expect($$('li')).toHaveLength(2));
  await user.click(box('Passport'));
  await waitFor(() => expect($$('li')).toHaveLength(1));
});
test('the chosen filter is marked as pressed', async () => {
  await ready();
  await press('Packed');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Packed' })).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});
test('adding puts an unpacked item on the list and empties the box', async () => {
  await ready();
  await add('Towel');
  await says('3 left to pack');
  expect(box('Towel')).not.toBeChecked();
  await waitFor(() => expect(screen.getByLabelText('New item')).toHaveValue(''));
});
test('a blank name adds nothing', async () => {
  await ready();
  await add('   ');
  await wait(50);
  expect($$('li')).toHaveLength(3);
});
test('ticks and new items survive closing the list', async () => {
  await ready();
  await user.click(box('Passport'));
  await add('Towel');
  await says('2 left to pack');
  await hide();
  await show();
  await waitFor(() => expect($$('li')).toHaveLength(4));
  expect(box('Passport')).toBeChecked();
  expect(box('Towel')).not.toBeChecked();
});
test('items added after reopening stay separate', async () => {
  await ready();
  await add('Towel');
  await says('3 left to pack');
  await hide();
  await show();
  await waitFor(() => expect($$('li')).toHaveLength(4));
  await add('Hat');
  await says('4 left to pack');
  await user.click(box('Hat'));
  await says('3 left to pack');
  expect(box('Towel')).not.toBeChecked();
});
test('closing the list while it loads cancels the request', async () => {
  await ready();
  await hide();
  localStorage.removeItem('packing-list');
  const real = window.fetch;
  let signal;
  window.fetch = (url, options) => {
    signal = options?.signal;
    return new Promise(() => {});
  };
  await show();
  await says('Loading your list');
  await press('Hide list');
  await wait(50);
  window.fetch = real;
  expect(signal?.aborted, 'the request was cancelled').toBe(true);
});
== hint
Hold `items` in a `signal<Item[] | null>`. `localStorage.getItem(KEY) ?? 'null'` gives `JSON.parse` a string in every case.
== hint
In the constructor, create the saving `effect`, register the abort with `inject(DestroyRef).onDestroy`, and start the load if there are no items.
== hint
`toggle` and `add` use `update` and return a **new** array. A changed item is a new object.
== why
Angular is the port where you replace arrays and objects, as in React, because a signal compares by identity. Mutating an item leaves the same array in the signal, so the count and the saved copy never hear of it.
@end

## Hand it over

@open A new teammate knows React and starts on your Vue app on Monday. What do you tell them stays the same, and what will trip them up?
== model
Components, props down and events up, keyed lists, keeping worked-out values out of state and cancelling requests on the way out all stay. What changes: the script runs once per component, not on every render; values are refs that need `.value` in the script; you change arrays and objects in place; and there are no dependency arrays. Two traps: taking a value out of a reactive object into a plain variable stops it updating, and a `watch` on a ref holding an array needs `deep` to notice changes inside it.
== rubric
- Names at least two ideas that carry over
- Says that setup runs once
- Mentions `.value` or changing state in place
- Warns about at least one Vue-specific trap
@end

@ask
? Would a real port be this direct?
Small screens, yes. A large app also has routing, shared state, tests, a component library and habits to move. Port one screen first and measure how long it takes.
? What if the saved text is damaged?
`JSON.parse` throws, and every version here would fail to open. In a real app, wrap the read in `try` and treat damaged data as nothing saved.
? Can the two versions run side by side?
Often, by giving each framework its own route. The visitor downloads both while that lasts, so set a date to finish.
@end

@card What stays the same when you port an app between frameworks? :: The split between stored and worked-out values, the outside work and its cleanup, and the behaviour your checks describe.
@card Why must a list that hasn't loaded yet differ from an empty list? :: Otherwise the empty one gets saved as if it were real, and the app never loads again.
