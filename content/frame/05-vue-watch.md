---
title: Watching, lifecycle and data
goal: Run outside work at the right moment in Vue, and cancel it when it's out of date.
min: 30
needs: frame/vue-parts, js/async
checkpoint: yes
---
A `computed` answers a question: what's the total now? Some things aren't questions. Saving a draft, starting a timer and asking a server for data **do** something outside your state. Vue gives that job to **watchers**, and the simplest is `watch(source, callback)`: when the source changes, call the callback.

@quiz `const basket = reactive({ count: 0 })`. You want to log every change of the count. What does `watch(basket.count, (n) => console.log(n))` do?
- Logs each new count | It would need a way to see the property. Look at what's inside the brackets before `watch` is even called.
+ Never logs anything, and Vue warns about the source | `basket.count` is read first, so `watch` receives the number 0. A number never changes into another one. Write `watch(() => basket.count, ...)`.
- Logs 0 once and then stops | A plain `watch` doesn't call the callback until something changes, and here nothing can.

@end

@rule What watch accepts as a source
| Source | Example | Calls you when |
|---|---|---|
| a ref or computed | `watch(query, fn)` | its `.value` is replaced |
| a getter function | `watch(() => basket.count, fn)` | what the function returns is different |
| a reactive object | `watch(basket, fn)` | anything inside changes, at any depth |
| an array of these | `watch([query, () => page.value], fn)` | any one of them does |
@end

The callback receives the new value and the old one: `(next, previous) => ...`. With an array source, both are arrays.

## Shallow unless you say otherwise

A ref holding an object is a source that notices **replacement**. `watch(form, save)` stays silent when you change `form.value.name`, because `form.value` is still the same object. The same goes for a getter that returns an object. You ask for more with options, in a third argument:

| Option | What it does |
|---|---|
| `deep: true` | also react to changes inside. A number, such as `deep: 2`, limits how many levels (Vue 3.5) |
| `immediate: true` | also call once now, without waiting for a change |
| `once: true` | call for the first change only |

Deep watching has to walk the whole object, so on a large one, watch the property you care about with a getter.

`watchEffect(fn)` is the other form, and it's the effect you built in the signals lesson. It runs `fn` straight away and again when anything `fn` **read** has changed. There's no source to name. As in your own version, only reads before the first `await` count.

```js
watchEffect(async () => {
  const id = userId.value;              // tracked
  const res = await fetch(`/api/users/${id}`);
  if (showDetails.value) { /* ... */ }  // not tracked: after await
});
```

Use `watch` when you want one clear trigger, or need the old value. Use `watchEffect` when the function reads exactly the things that should rerun it.

## Before or after the page updates

You know that Vue queues the redraw. Watchers are queued too, and by default a watcher runs **before** its component's part of the page is updated. That's right for starting a request. It's wrong for measuring the page, because the elements still show the old state. Add `flush: 'post'` to run after the update.

@predict js A model of Vue's queue. What gets printed?
const queue = { post: [], render: [], pre: [] };
let count = 0;
let page = 0;

function setCount(next) {
  count = next;
  queue.post.push(() => console.log('post sees', page));
  queue.render.push(() => { page = count; console.log('draw', page); });
  queue.pre.push(() => console.log('pre sees', page));
  queueMicrotask(flush);
}
function flush() {
  for (const job of [...queue.pre, ...queue.render, ...queue.post]) job();
}

setCount(1);
console.log('next line sees', page);
== options
next line sees 0\npre sees 0\ndraw 1\npost sees 1
next line sees 1\npre sees 0\ndraw 1\npost sees 1
pre sees 0\ndraw 1\npost sees 1\nnext line sees 1
next line sees 0\npost sees 0\ndraw 1\npre sees 1
== output
next line sees 0
pre sees 0
draw 1
post sees 1
== why
Your own code finishes first, so the next line sees the old page. Then the queue empties in a fixed order: the default watchers, the drawing, and the `post` watchers. The order in which the jobs were added doesn't matter.
== step 16 17
| count = 1
| page = 0
| out: next line sees 0
The change is noted and three jobs wait.
== step 13
| page = 1
| out: pre sees 0
| out: draw 1
| out: post sees 1
`flush` runs `pre`, then `render`, then `post`.
@end

To reach an element, give it `ref="name"` in the template and ask for it with `useTemplateRef` (Vue 3.5):

```js
const list = useTemplateRef('list');   // matches <ul ref="list">
watch(messages, () => {
  list.value.scrollTop = list.value.scrollHeight;
}, { deep: true, flush: 'post' });
```

`list.value` is `null` until the component is on the page, so an `immediate` watcher or a `watchEffect` must check for that on its first run.

## Lifecycle and cleanup

A component is **mounted** when its elements are put on the page and **unmounted** when they're taken off, for instance by `v-if`. `onMounted(fn)` and `onUnmounted(fn)` run your function at those two moments. Call them during setup, not later from a timer or after an `await`.

Whatever you start by hand, you stop by hand: intervals, listeners on `window`, open connections. Watchers created during setup are stopped for you.

A watcher often needs to undo its **previous run**. Register that with `onWatcherCleanup` (Vue 3.5):

```js
watch(room, (name) => {
  const socket = connect(name);
  onWatcherCleanup(() => socket.close());
});
```

@rule When a watcher's cleanup runs
1. Before the same watcher runs again.
2. When the watcher stops, which includes the component being unmounted.
3. Register it before any `await`. After one, Vue no longer knows which watcher you mean.
4. The older form passes a function into the callback: `watch(room, (name, old, onCleanup) => ...)`, or `watchEffect((onCleanup) => ...)`. That one also works after an `await`.
@end

@sort Which tool does each job?
== buckets
computed
watch or watchEffect
onMounted and onUnmounted
== items
1 The number of unread messages | A value worked out from state. A watcher here would keep a second copy.
2 Load the profile again when another user is picked | Work outside your state, repeated on each change.
3 Listen for the window being resized while this panel is shown | It starts when the panel appears and stops when it goes.
1 The visits sorted by time | A new list derived from the old one.
2 Save the draft whenever it changes | Writing to storage is an action.
3 Focus the search box when the dialog opens | It needs the element, which exists from `onMounted` on.
== why
If a watcher's whole job is to assign one ref from others, it should have been a `computed`. A computed is never stale for a moment, and it needs no cleanup.
@end

@web vue The front desk
`Desk.vue` needs two things. The note must survive closing and reopening the desk, so keep it in `localStorage` under `desk-note`. While the desk is open, call `beat()` every 100 ms so the server knows. When it's closed, the beats must stop.
== file src/Desk.vue
<script setup>
import { ref } from 'vue';
import { beat } from './beat.js';

const note = ref('');
</script>

<template>
  <label>Note <textarea v-model="note"></textarea></label>
</template>
== lock src/beat.js
import { ref } from 'vue';

export const beats = ref(0);

export function beat() {
  beats.value++;
}
== lock src/App.vue
<script setup>
import { ref } from 'vue';
import Desk from './Desk.vue';
import { beats } from './beat.js';

const open = ref(true);
</script>

<template>
  <button @click="open = !open">{{ open ? 'Close desk' : 'Open desk' }}</button>
  <p>Beats: <output>{{ beats }}</output></p>
  <Desk v-if="open" />
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/Desk.vue
<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { beat } from './beat.js';

const note = ref(localStorage.getItem('desk-note') ?? '');
watch(note, (text) => localStorage.setItem('desk-note', text));

let timer;
onMounted(() => {
  timer = setInterval(beat, 100);
});
onUnmounted(() => clearInterval(timer));
</script>

<template>
  <label>Note <textarea v-model="note"></textarea></label>
</template>
== wrong src/Desk.vue | starting the timer and never stopping it, so a closed desk keeps beating
<script setup>
import { onMounted, ref, watch } from 'vue';
import { beat } from './beat.js';

const note = ref(localStorage.getItem('desk-note') ?? '');
watch(note, (text) => localStorage.setItem('desk-note', text));

onMounted(() => setInterval(beat, 100));
</script>

<template>
  <label>Note <textarea v-model="note"></textarea></label>
</template>
== tests
const count = () => Number($('output').textContent);
test('the note is saved as you type', async () => {
  await user.type(screen.getByLabelText('Note'), 'Keys at 6');
  await waitFor(() => expect(localStorage.getItem('desk-note')).toBe('Keys at 6'));
});
test('the note is back after closing and reopening', async () => {
  await user.type(screen.getByLabelText('Note'), 'Call Ada');
  await user.click(screen.getByRole('button', { name: 'Close desk' }));
  await user.click(await screen.findByRole('button', { name: 'Open desk' }));
  await waitFor(() => expect(screen.getByLabelText('Note')).toHaveValue('Call Ada'));
});
test('an open desk beats', async () => {
  await wait(450);
  expect(count()).toBeGreaterThan(1);
});
test('a closed desk is quiet', async () => {
  await user.click(screen.getByRole('button', { name: 'Close desk' }));
  await wait(150);
  const before = count();
  await wait(400);
  expect(count()).toBe(before);
});
== hint
Start the ref from storage: `ref(localStorage.getItem('desk-note') ?? '')`, then `watch` it and write it back.
== hint
`setInterval` returns an id. Keep it in a variable so `clearInterval` can use it.
== hint
Start in `onMounted`, stop in `onUnmounted`.
== why
`v-if` removes the component, and Vue stops its watchers. It knows nothing about your interval, which belongs to the browser and keeps going until someone clears it. Open and close a leaking desk three times and you'd have three timers.
@end

## Loading data

A request has more than one outcome, so keep more than one piece of state: whether it's loading, what went wrong, and the data. `fetch` only fails by itself when no answer arrives. A 404 or 500 is an answer, so check `res.ok`.

Answers also come back in whatever order the server finishes them. Here's what that does to a search box.

@walk text Typing "ab" quickly
The search for `a` matches many rows and is slow. The search for `ab` is fast.
== step
| row Requests: a
| screen = loading
You type `a`. The watcher sends a request for `a`.
== step
| row Requests: a | ab
You type `b` before anything has come back. A second request leaves. Both are on their way.
== step
| row Requests: a
| screen = results for ab
The answer for `ab` arrives first, and it's shown.
== step
| ask: The answer for `a` arrives now. Without cleanup, what's on screen? :: Results for a, while the box says ab | Results for ab | Both lists together
| row Requests:
| screen = results for a
The older callback is still waiting, and when its answer comes it assigns it like any other. The last to **arrive** wins, although it was the first to be asked.
== step
| screen = results for ab
With `onWatcherCleanup(() => controller.abort())`, typing `b` runs the cleanup of the `a` run first. That request is cancelled, its `await` throws, and its answer can never be assigned.
@end

An `AbortController` is a browser object whose `abort()` cancels every `fetch` that was given its `signal`. The cancelled `fetch` rejects, so your `catch` runs, and it must not report that as an error:

```js
watch(userId, async (id) => {
  const controller = new AbortController();
  onWatcherCleanup(() => controller.abort());
  loading.value = true;
  error.value = '';
  try {
    const res = await fetch(`/api/users/${id}`, { signal: controller.signal });
    if (!res.ok) throw new Error(`The server said ${res.status}`);
    user.value = await res.json();
  } catch (e) {
    if (controller.signal.aborted) return;   // a newer run is in charge
    error.value = e.message;
  }
  loading.value = false;
}, { immediate: true });
```

@web vue Search for a bus stop
Search `/api/stops?q=...` as the person types. Show **Loading** while waiting, the names in the list, **No stops match** when the answer is empty, and an alert saying **Could not load stops** when the server fails. An empty box shows none of these and sends nothing. The list must always match what's in the box.
== file src/App.vue
<script setup>
import { onWatcherCleanup, ref, watch } from 'vue';

const query = ref('');
const stops = ref([]);
const loading = ref(false);
const failed = ref(false);

watch(query, async (q) => {
  const res = await fetch(`/api/stops?q=${encodeURIComponent(q)}`);
  stops.value = await res.json();
});
</script>

<template>
  <label>Search stops <input v-model="query"></label>
  <ul>
    <li v-for="name in stops" :key="name">{{ name }}</li>
  </ul>
</template>
== lock server.js
import express from 'express';

const app = express();
const names = ['Abbey Road', 'Abbot Lane', 'Airport', 'Castle Gate'];

app.get('/api/stops', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  setTimeout(() => {
    if (q.startsWith('x')) return res.status(500).json({ error: 'broken' });
    res.json(names.filter((n) => n.toLowerCase().startsWith(q)));
  }, q.length === 1 ? 500 : 80);
});

app.listen(3000);
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/App.vue
<script setup>
import { onWatcherCleanup, ref, watch } from 'vue';

const query = ref('');
const stops = ref([]);
const loading = ref(false);
const failed = ref(false);

watch(query, async (q) => {
  failed.value = false;
  loading.value = false;
  stops.value = [];
  if (!q) return;
  loading.value = true;
  const controller = new AbortController();
  onWatcherCleanup(() => controller.abort());
  try {
    const res = await fetch(`/api/stops?q=${encodeURIComponent(q)}`, { signal: controller.signal });
    if (!res.ok) throw new Error('bad answer');
    stops.value = await res.json();
  } catch {
    if (controller.signal.aborted) return;
    failed.value = true;
  }
  loading.value = false;
});
</script>

<template>
  <label>Search stops <input v-model="query"></label>
  <p v-if="loading">Loading</p>
  <p v-else-if="failed" role="alert">Could not load stops</p>
  <p v-else-if="query && stops.length === 0">No stops match</p>
  <ul>
    <li v-for="name in stops" :key="name">{{ name }}</li>
  </ul>
</template>
== wrong src/App.vue | showing the states but never cancelling, so a slow old answer replaces a newer one
<script setup>
import { ref, watch } from 'vue';

const query = ref('');
const stops = ref([]);
const loading = ref(false);
const failed = ref(false);

watch(query, async (q) => {
  failed.value = false;
  loading.value = false;
  stops.value = [];
  if (!q) return;
  loading.value = true;
  try {
    const res = await fetch(`/api/stops?q=${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error('bad answer');
    stops.value = await res.json();
  } catch {
    failed.value = true;
  }
  loading.value = false;
});
</script>

<template>
  <label>Search stops <input v-model="query"></label>
  <p v-if="loading">Loading</p>
  <p v-else-if="failed" role="alert">Could not load stops</p>
  <p v-else-if="query && stops.length === 0">No stops match</p>
  <ul>
    <li v-for="name in stops" :key="name">{{ name }}</li>
  </ul>
</template>
== tests
const box = () => screen.getByLabelText('Search stops');
const rows = () => screen.queryAllByRole('listitem').map((li) => li.textContent.trim());
test('it says Loading, then lists the matches', async () => {
  await user.type(box(), 'c');
  await screen.findByText('Loading');
  await waitFor(() => expect(rows()).toEqual(['Castle Gate']), { timeout: 2000 });
  expect(screen.queryByText('Loading')).toBeNull();
});
test('a slow older answer never replaces a newer one', async () => {
  await user.type(box(), 'ab');
  await wait(900);
  expect(rows()).toEqual(['Abbey Road', 'Abbot Lane']);
});
test('no matches says so', async () => {
  await user.type(box(), 'qq');
  await screen.findByText('No stops match');
});
test('a server failure shows the alert, and the next search clears it', async () => {
  await user.type(box(), 'xy');
  await wait(900);
  expect(screen.getByRole('alert')).toHaveTextContent('Could not load stops');
  await user.clear(box());
  await user.type(box(), 'ca');
  await waitFor(() => expect(rows()).toEqual(['Castle Gate']));
  expect(screen.queryByRole('alert')).toBeNull();
});
test('an emptied box shows nothing at all', async () => {
  await user.type(box(), 'c');
  await user.clear(box());
  await wait(900);
  expect(rows()).toEqual([]);
  expect(screen.queryByText('Loading')).toBeNull();
  expect(screen.queryByText('No stops match')).toBeNull();
});
== hint
At the start of each run, put the three states back to "nothing", then return early for an empty query.
== hint
Make an `AbortController`, register `onWatcherCleanup(() => controller.abort())` before the first `await`, and pass `signal` to `fetch`.
== hint
In `catch`, return if `controller.signal.aborted`. Otherwise set `failed`.
== why
The order of the lines matters. The reset comes first, so an empty box clears the screen. The cleanup is registered before any `await`. And a cancelled run returns without touching `loading`, because that now belongs to the newer run.
@end

@why Why computed and watch are separate
A computed value has no effect on the world, so Vue may run it late, run it once for many changes, or not run it at all if nobody reads it. That freedom is why it can be cached and can't be out of date.

A watcher does something, so it matters **when** it runs and what's left behind. That's what `flush`, `immediate` and cleanup are for. One tool doing both jobs would have to guess whether your function is safe to skip.
@end

## One more, with two faults

@web vue The room board
Choosing a room or a day should show who booked it. The board has two faults: new choices do nothing, and once that's fixed, quick choices can leave the wrong name up. Fix both.
== file src/App.vue
<script setup>
import { ref, watch } from 'vue';

const filters = ref({ room: 'Birch', day: 'Monday' });
const booking = ref('');

watch(
  () => filters.value,
  async ({ room, day }) => {
    const res = await fetch(`/api/bookings?room=${room}&day=${day}`);
    booking.value = (await res.json()).name;
  },
  { immediate: true },
);
</script>

<template>
  <label>Room
    <select v-model="filters.room"><option>Birch</option><option>Cedar</option></select>
  </label>
  <label>Day
    <select v-model="filters.day"><option>Monday</option><option>Tuesday</option></select>
  </label>
  <p>Booked by: <output>{{ booking }}</output></p>
</template>
== lock server.js
import express from 'express';

const app = express();
const names = {
  'Birch Monday': 'Amara', 'Birch Tuesday': 'Jonas',
  'Cedar Monday': 'Priya', 'Cedar Tuesday': 'Tomek',
};

app.get('/api/bookings', (req, res) => {
  const { room, day } = req.query;
  setTimeout(() => res.json({ name: names[`${room} ${day}`] }), day === 'Monday' ? 500 : 80);
});

app.listen(3000);
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/App.vue
<script setup>
import { onWatcherCleanup, ref, watch } from 'vue';

const filters = ref({ room: 'Birch', day: 'Monday' });
const booking = ref('');

watch(
  filters,
  async ({ room, day }) => {
    const controller = new AbortController();
    onWatcherCleanup(() => controller.abort());
    try {
      const res = await fetch(`/api/bookings?room=${room}&day=${day}`, { signal: controller.signal });
      booking.value = (await res.json()).name;
    } catch (e) {
      if (!controller.signal.aborted) throw e;
    }
  },
  { immediate: true, deep: true },
);
</script>

<template>
  <label>Room
    <select v-model="filters.room"><option>Birch</option><option>Cedar</option></select>
  </label>
  <label>Day
    <select v-model="filters.day"><option>Monday</option><option>Tuesday</option></select>
  </label>
  <p>Booked by: <output>{{ booking }}</output></p>
</template>
== wrong src/App.vue | made the watcher deep and left the race in
<script setup>
import { ref, watch } from 'vue';

const filters = ref({ room: 'Birch', day: 'Monday' });
const booking = ref('');

watch(
  filters,
  async ({ room, day }) => {
    const res = await fetch(`/api/bookings?room=${room}&day=${day}`);
    booking.value = (await res.json()).name;
  },
  { immediate: true, deep: true },
);
</script>

<template>
  <label>Room
    <select v-model="filters.room"><option>Birch</option><option>Cedar</option></select>
  </label>
  <label>Day
    <select v-model="filters.day"><option>Monday</option><option>Tuesday</option></select>
  </label>
  <p>Booked by: <output>{{ booking }}</output></p>
</template>
== tests
const shown = () => $('output').textContent.trim();
test('the first booking shows without any click', async () => {
  await waitFor(() => expect(shown()).toBe('Amara'), { timeout: 2000 });
});
test('changing the day loads that day', async () => {
  await user.selectOptions(screen.getByLabelText('Day'), 'Tuesday');
  await wait(900);
  expect(shown()).toBe('Jonas');
});
test('quick choices end on the last one', async () => {
  await user.selectOptions(screen.getByLabelText('Room'), 'Cedar');
  await user.selectOptions(screen.getByLabelText('Day'), 'Tuesday');
  await wait(900);
  expect(shown()).toBe('Tomek');
});
== hint
`v-model` changes a property inside `filters.value`. Is the object itself ever replaced?
== hint
Add `deep: true`, or use a getter that returns the two strings, or use `watchEffect` and read both before the `await`.
== hint
For the second fault, abort the previous request in `onWatcherCleanup`.
== why
The getter returned the same object every time, so nothing looked different. The race appeared only after the first fault was gone, because before that there was one request at most. Test fixes by using the page fast, not one careful click at a time.
@end

@ask
? Can `onUnmounted` go inside a composable?
Yes, as long as the composable is called during setup. That's the neat way to package a timer or a listener: the composable starts it and stops it, and the component can't forget.
? What is `flush: 'sync'`?
The callback runs inside the assignment itself, once per change, with no queue. It's for rare cases, and on an array that changes many times it gets expensive.
? Do real apps write this loading code each time?
Usually they wrap it in a composable, or use a data library or Nuxt's `useFetch`, which handle the states and stale answers. You've now seen what those do for you.
@end

@card Why does <code>watch(obj.count, fn)</code> never fire? :: It passes the number itself. Pass a getter, <code>() => obj.count</code>.
@card When does a watcher's cleanup run? :: Before its next run, and when it stops, for instance when the component is unmounted.
@card A watcher needs to measure the updated page. What do you add? :: <code>flush: 'post'</code>. By default it runs before the component's part of the page is updated.
