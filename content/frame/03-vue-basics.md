---
title: Vue basics
goal: Build a Vue component and know exactly which values are reactive.
min: 30
needs: frame/signals, react/lists, react/forms
---
A Vue component usually lives in one `.vue` file with up to three parts: `<script setup>` for the logic, `<template>` for what's on screen and `<style>` for its look. State comes from `ref`, which is a signal holding one value in a property called `.value`.

@spot vue A café counter. Pressing the button does nothing but log an error. Which line?
== code
<script setup>
import { ref } from 'vue';

const cups = ref(0);  ~~ `ref(0)` makes the signal. `const` is right, because the ref object is never replaced.

function add() {
  cups++; //!!
}
</script>

<template>
  <button @click="add">Cups today: {{ cups }}</button>  ~~ In the template, refs from the script are unwrapped for you.
</template>
== why
In the script, the number is in `cups.value`. `cups++` tries to add one to the ref object and put the result back into the constant `cups`, which a `const` refuses. In the template you leave `.value` off. That split is the first thing everyone trips on.
@end

Coming from React: the script runs **once**, when the component is created. Nothing reruns it. There are no dependency arrays, and a function declared there never holds values from an old drawing, because it reads `.value` at the moment it runs.

## Why the .value

Signals work by noticing reads and writes. JavaScript gives no way to notice that a plain variable was read or changed. It does let a library notice when a **property** of an object is used, through getters and setters, or through a **proxy**: a stand-in object that runs some code on every read and write before passing it on to the real one.

So Vue needs your value to be a property of something. `ref(5)` gives you an object whose `.value` it can watch. `reactive({ count: 0 })` gives you a proxy of your object.

@why Why not watch ordinary variables?
The alternative is a compiler that rewrites every use of a variable, which is what Svelte does, as you'll see later in this course. Vue chose to work with plain JavaScript, so a ref behaves the same in a `.vue` file and in an ordinary `.js` file, and you can pass it around as an object. The price is typing `.value`, and remembering that a value you copy out of the object stops being watched.
@end

@walk text The same counter written four ways
Each time the script does its "add one", then Vue gets a chance to redraw.
== step
| let count = 1
| screen = 0
`let count = 0` followed by `count++`. The variable is 1, but nothing was told. The screen keeps showing the 0 it drew first.
== step
| count.value = 1
| screen = 1
`const count = ref(0)` and `count.value++`. The write goes through the ref's setter, which queues a redraw.
== step
| state.count = 1
| screen = 1
`const state = reactive({ count: 0 })` and `state.count++`. The write goes through the proxy, with the same effect.
== step
| ask: After `let { count } = state` and `count++`, what does `{{ state.count }}` show? :: 0 | 1 | nothing
| count = 1
| state.count = 0
| screen = 0
Destructuring copied the number 0 out of the proxy into an ordinary variable. Adding to the copy never touches `state`, and no proxy is involved.
@end

The same happens when you pass a number on: `startTimer(state.count)` hands the function a number with no way back. Pass `state`, or a function such as `() => state.count` that reads it when called.

@rule ref and reactive
| | `ref(x)` | `reactive(obj)` |
|---|---|---|
| Holds | anything, including numbers and strings | only objects, arrays, `Map` and `Set` |
| In the script | `name.value` | `name.prop` |
| Objects inside | made reactive too, all the way down | made reactive too |
| Replace the whole thing | `name.value = other` is noticed | reassigning the variable leaves the screen watching the old object |
| Take a property out | `name.value.prop` into a variable is a copy | a destructured number or string is a copy |
@end

Because of the last two rows, the Vue guide recommends `ref` as your main tool, and this course uses it.

@quiz Given `const user = reactive({ name: 'Ana', visits: 1, tags: [] })`. Which lines change what `{{ user.name }} {{ user.visits }} {{ user.tags.length }}` shows?
- `let { visits } = user; visits++` | `visits` is a copy of a number. The object still holds 1.
+ `const { tags } = user; tags.push('vip')` | `tags` holds the same array, and it's a proxy, so the push is noticed. Destructuring copies the reference, not the array.
+ `const same = user; same.name = 'Bea'` | `same` is another name for the same proxy.
- `let { name } = user; name = 'Cy'` | This gives the local variable a new string. `user.name` is untouched.
+ `user.visits += 1` | A write through the proxy.

@end

## The template

The template reads your script's variables. For the most common things it has its own words:

| You write | It means |
|---|---|
| `{{ price * 2 }}` | show this JavaScript expression as text |
| `:disabled="busy"` | set the attribute from JavaScript. Without the colon it's the text `busy` |
| `@click="add"` | on this event, call `add` |
| `@submit.prevent="save"` | also call `event.preventDefault()` |
| `@keyup.enter="save"` | only when the key was Enter |
| `v-if="open"` | create the element only while true. `v-else` may follow |
| `v-show="open"` | always create it, and hide it with CSS while false |
| `v-for="job in jobs" :key="job.id"` | one element per item. Keys are unique strings or numbers |
| `v-model="name"` | tie a form field to a ref, in both directions |

In the template you leave `.value` off a ref. This **unwrapping** has limits:

@rule When a ref is unwrapped
1. In a template: when the ref is a top-level variable of the script. With `const count = ref(1)`, `{{ count + 1 }}` shows 2.
2. Not when it's a property of a plain object. With `const item = { id: ref(1) }`, `{{ item.id + 1 }}` shows `[object Object]1`. (`{{ item.id }}` alone does show 1.)
3. As a property of a `reactive` object, a ref is unwrapped everywhere, script included.
4. Never inside an array or a `Map`: `list[0].value`.
5. In the script, apart from rule 3, never.
@end

@quiz A settings screen has two tabs. A `<textarea>` with no `v-model` sits in the first. You type a draft, look at the second tab and come back. Which keeps the text?
- `v-if` on the first tab | `v-if` removes the elements. Coming back creates a new, empty textarea.
+ `v-show` on the first tab | The textarea stays in the page, hidden, with what you typed.
- Either one, because Vue remembers form fields | Vue only remembers what's in your state, and nothing binds this field.

@end

Pick `v-show` for something switched often, and `v-if` for something that rarely appears.

`computed` makes a value from other values. It's cached, and recalculated only after something it read has changed. `v-model` does the job of React's `value` plus `onChange`.

@demo vue A coffee order
Type, tick and watch. Then change the price per shot.
== file src/App.vue
<script setup>
import { computed, ref } from 'vue';

const name = ref('');
const shots = ref(1);
const oat = ref(false);

const price = computed(() => 2 + shots.value * 1 + (oat.value ? 0.5 : 0));
</script>

<template>
  <label>Name <input v-model="name"></label>
  <label>Shots <input v-model.number="shots" type="number" min="1" max="4"></label>
  <label><input v-model="oat" type="checkbox"> Oat milk</label>

  <p v-if="name">{{ name }}, that's €{{ price.toFixed(2) }}</p>
  <p v-else>Who is it for?</p>
</template>

<style scoped>
label { display: block; margin-bottom: 8px; }
</style>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== tests
test('the order follows the fields', async () => {
  await user.type(screen.getByLabelText('Name'), 'Sam');
  await user.click(screen.getByLabelText('Oat milk'));
  await waitFor(() => expect(screen.getByText("Sam, that's €3.50")).toBeVisible());
});
== why
The `.number` part turns the field's text into a number when it looks like one. `scoped` keeps the style inside this component.
@end

@web vue Split the bill
A table of friends wants to split a bill. Show **Each pays €X.XX**, worked out from the bill and the number of people. A button labelled **Add a person** raises the count, which starts at 2.
== file src/App.vue
<script setup>
import { ref } from 'vue';

const bill = ref(0);
</script>

<template>
  <label>Bill <input type="number"></label>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/App.vue
<script setup>
import { computed, ref } from 'vue';

const bill = ref(0);
const people = ref(2);
const share = computed(() => (bill.value || 0) / people.value);
</script>

<template>
  <label>Bill <input v-model.number="bill" type="number"></label>
  <p>People: {{ people }}</p>
  <button @click="people++">Add a person</button>
  <p>Each pays €{{ share.toFixed(2) }}</p>
</template>
== wrong src/App.vue | worked the share out once, so it never follows the bill
<script setup>
import { ref } from 'vue';

const bill = ref(0);
const people = ref(2);
const share = bill.value / people.value;
</script>

<template>
  <label>Bill <input v-model.number="bill" type="number"></label>
  <p>People: {{ people }}</p>
  <button @click="people++">Add a person</button>
  <p>Each pays €{{ share.toFixed(2) }}</p>
</template>
== tests
test('the share follows the bill', async () => {
  await user.clear(screen.getByLabelText('Bill'));
  await user.type(screen.getByLabelText('Bill'), '30');
  await waitFor(() => expect(document.body).toHaveTextContent('Each pays €15.00'));
});
test('adding a person lowers it', async () => {
  await user.clear(screen.getByLabelText('Bill'));
  await user.type(screen.getByLabelText('Bill'), '30');
  await user.click(screen.getByRole('button', { name: 'Add a person' }));
  await waitFor(() => expect(document.body).toHaveTextContent('Each pays €10.00'));
});
== hint
Add `const people = ref(2);` and put `v-model.number="bill"` on the input.
== hint
`const share = computed(() => bill.value / people.value);`
== hint
In the template: `<button @click="people++">` and `€{{ share.toFixed(2) }}`.
== why
`@click` is short for `v-on:click`. You can write a small statement right there, or name a function.
@end

## Lists

A `ref` watches inside its array, so `jobs.value.push(job)` is noticed. So are `splice`, `sort` and the other methods that change an array. `filter` leaves the array alone and returns a new one, which you assign: `jobs.value = jobs.value.filter(...)`.

@web vue A repair list
A bike shop needs a list of repairs. Submitting the form adds the typed job and empties the box. Each job has a **Done** button that removes it. With nothing left, show **All fixed**.
== file src/App.vue
<script setup>
import { ref } from 'vue';

let nextId = 3;
const draft = ref('');
const jobs = ref([
  { id: 1, title: 'Flat tyre' },
  { id: 2, title: 'Loose chain' },
]);
</script>

<template>
  <form>
    <label>New job <input></label>
    <button>Add</button>
  </form>
  <ul></ul>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/App.vue
<script setup>
import { ref } from 'vue';

let nextId = 3;
const draft = ref('');
const jobs = ref([
  { id: 1, title: 'Flat tyre' },
  { id: 2, title: 'Loose chain' },
]);

function add() {
  const title = draft.value.trim();
  if (!title) return;
  jobs.value.push({ id: nextId++, title });
  draft.value = '';
}

function finish(id) {
  jobs.value = jobs.value.filter((job) => job.id !== id);
}
</script>

<template>
  <form @submit.prevent="add">
    <label>New job <input v-model="draft"></label>
    <button>Add</button>
  </form>
  <ul>
    <li v-for="job in jobs" :key="job.id">
      {{ job.title }} <button @click="finish(job.id)">Done</button>
    </li>
  </ul>
  <p v-if="jobs.length === 0">All fixed</p>
</template>
== wrong src/App.vue | adding an empty job when the box is blank
<script setup>
import { ref } from 'vue';

let nextId = 3;
const draft = ref('');
const jobs = ref([
  { id: 1, title: 'Flat tyre' },
  { id: 2, title: 'Loose chain' },
]);

function add() {
  jobs.value.push({ id: nextId++, title: draft.value });
  draft.value = '';
}
</script>

<template>
  <form @submit.prevent="add">
    <label>New job <input v-model="draft"></label>
    <button>Add</button>
  </form>
  <ul>
    <li v-for="job in jobs" :key="job.id">
      {{ job.title }} <button @click="jobs = jobs.filter((j) => j.id !== job.id)">Done</button>
    </li>
  </ul>
  <p v-if="jobs.length === 0">All fixed</p>
</template>
== tests
test('submitting adds the job and empties the box', async () => {
  const box = screen.getByLabelText('New job');
  await user.type(box, 'New brakes{Enter}');
  await waitFor(() => expect($$('li')).toHaveLength(3));
  expect($$('li')[2]).toHaveTextContent('New brakes');
  expect(box).toHaveValue('');
});
test('a blank job is not added', async () => {
  await user.type(screen.getByLabelText('New job'), '   {Enter}');
  await wait(20);
  await waitFor(() => expect($$('li')).toHaveLength(2));
});
test('Done removes that job, and the last one shows All fixed', async () => {
  await user.click(screen.getAllByRole('button', { name: 'Done' })[0]);
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li')).toHaveTextContent('Loose chain');
  await user.click(screen.getByRole('button', { name: 'Done' }));
  await waitFor(() => expect(screen.getByText('All fixed')).toBeVisible());
});
== hint
`@submit.prevent="add"` calls `add` and stops the page from reloading.
== hint
Inside the script it's `jobs.value.push(...)`. Vue notices changes made in place, so you don't need a copy.
== hint
`<li v-for="job in jobs" :key="job.id">`, then `<p v-if="jobs.length === 0">All fixed</p>`.
== why
`push` works here because the `ref` watches the inside of its array, which React state doesn't. The `trim` check is the small thing real forms need.
@end

`v-if` and `v-for` don't mix well on one element, and the next one shows why.

@spot vue The template should list only unpaid invoices. It fails to draw. Which line?
== code
<script setup>
import { ref } from 'vue';

const invoices = ref([{ id: 7, paid: false }, { id: 8, paid: true }]);  ~~ A normal ref holding an array.
</script>

<template>
  <ul>
    <li v-for="invoice in invoices" v-if="!invoice.paid" :key="invoice.id"> //!!
      Invoice {{ invoice.id }}  ~~ `invoice` is fine here. It's the line above that fails.
    </li>
  </ul>
</template>
== why
On one element, `v-if` is handled **before** `v-for`. So the condition runs when there's no `invoice` yet, and reading `.paid` of `undefined` throws. Filter in a `computed` and loop over the result, or move `v-for` to a `<template>` tag around the `<li>`.
@end

## Derived lists must not disturb the source

A `computed` getter should only work out a value. It shouldn't change anything. `sort()` and `reverse()` change the array they're called on, so copy first: `[...parts.value].sort(...)`.

@web vue A parts finder
A garage wants to search its parts. Show the matching names with their prices in the **Results** list. The search ignores upper and lower case. When **Cheapest first** is ticked, Results is sorted by price. The **Delivery order** list must always stay as it arrived.
== file src/App.vue
<script setup>
import { computed, ref } from 'vue';

const parts = ref([
  { id: 1, name: 'Brake pad', price: 40 },
  { id: 2, name: 'Air filter', price: 15 },
  { id: 3, name: 'Brake disc', price: 70 },
  { id: 4, name: 'Spark plug', price: 8 },
]);
const query = ref('');
const cheapest = ref(false);

const results = computed(() => parts.value);
</script>

<template>
  <label>Search <input></label>
  <label><input type="checkbox"> Cheapest first</label>

  <h2>Results</h2>
  <ul aria-label="Results">
    <li v-for="part in results" :key="part.id">{{ part.name }}: €{{ part.price }}</li>
  </ul>

  <h2>Delivery order</h2>
  <ol aria-label="Delivery order">
    <li v-for="part in parts" :key="part.id">{{ part.name }}</li>
  </ol>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/App.vue
<script setup>
import { computed, ref } from 'vue';

const parts = ref([
  { id: 1, name: 'Brake pad', price: 40 },
  { id: 2, name: 'Air filter', price: 15 },
  { id: 3, name: 'Brake disc', price: 70 },
  { id: 4, name: 'Spark plug', price: 8 },
]);
const query = ref('');
const cheapest = ref(false);

const results = computed(() => {
  const found = parts.value.filter((p) => p.name.toLowerCase().includes(query.value.toLowerCase()));
  return cheapest.value ? found.sort((a, b) => a.price - b.price) : found;
});
</script>

<template>
  <label>Search <input v-model="query"></label>
  <label><input v-model="cheapest" type="checkbox"> Cheapest first</label>

  <h2>Results</h2>
  <ul aria-label="Results">
    <li v-for="part in results" :key="part.id">{{ part.name }}: €{{ part.price }}</li>
  </ul>

  <h2>Delivery order</h2>
  <ol aria-label="Delivery order">
    <li v-for="part in parts" :key="part.id">{{ part.name }}</li>
  </ol>
</template>
== wrong src/App.vue | sorting the source array itself, so the delivery order is lost
<script setup>
import { computed, ref } from 'vue';

const parts = ref([
  { id: 1, name: 'Brake pad', price: 40 },
  { id: 2, name: 'Air filter', price: 15 },
  { id: 3, name: 'Brake disc', price: 70 },
  { id: 4, name: 'Spark plug', price: 8 },
]);
const query = ref('');
const cheapest = ref(false);

const results = computed(() => {
  let found = parts.value;
  if (query.value) found = found.filter((p) => p.name.toLowerCase().includes(query.value.toLowerCase()));
  if (cheapest.value) found.sort((a, b) => a.price - b.price);
  return found;
});
</script>

<template>
  <label>Search <input v-model="query"></label>
  <label><input v-model="cheapest" type="checkbox"> Cheapest first</label>

  <h2>Results</h2>
  <ul aria-label="Results">
    <li v-for="part in results" :key="part.id">{{ part.name }}: €{{ part.price }}</li>
  </ul>

  <h2>Delivery order</h2>
  <ol aria-label="Delivery order">
    <li v-for="part in parts" :key="part.id">{{ part.name }}</li>
  </ol>
</template>
== tests
const names = (label) => within(screen.getByRole('list', { name: label })).queryAllByRole('listitem').map((li) => li.textContent.split(':')[0].trim());
test('searching narrows the results, in any letter case', async () => {
  await user.type(screen.getByLabelText('Search'), 'BRAKE');
  await waitFor(() => expect(names('Results')).toEqual(['Brake pad', 'Brake disc']));
});
test('Cheapest first sorts the results by price', async () => {
  await user.click(screen.getByLabelText('Cheapest first'));
  await waitFor(() => expect(names('Results')).toEqual(['Spark plug', 'Air filter', 'Brake pad', 'Brake disc']));
});
test('the delivery order never changes', async () => {
  await user.click(screen.getByLabelText('Cheapest first'));
  await wait(20);
  expect(names('Delivery order')).toEqual(['Brake pad', 'Air filter', 'Brake disc', 'Spark plug']);
});
test('unticking brings the arrival order back to the results', async () => {
  await user.click(screen.getByLabelText('Cheapest first'));
  await user.click(screen.getByLabelText('Cheapest first'));
  await waitFor(() => expect(names('Results')).toEqual(['Brake pad', 'Air filter', 'Brake disc', 'Spark plug']));
});
== hint
Bind the two fields with `v-model` first. Then only the `computed` needs work.
== hint
Filter with `p.name.toLowerCase().includes(query.value.toLowerCase())`.
== hint
`sort` changes the array it's called on. Make sure that array is a copy, either from `filter` or from `[...list]`.
== why
`filter` always returns a new array, so sorting its result is safe here. The bug appears when a shortcut skips the filter for an empty search and the sort lands on `parts` itself. A `computed` that only reads can't cause this.
@end

## The page updates a moment later

As you saw in the last lesson, Vue queues the redraw. Right after a change, the elements on the page are still the old ones. When you need the new ones, say to measure a list after adding to it, wait for `nextTick`:

```js
jobs.value.push(job);
await nextTick(); // import { nextTick } from 'vue'
listElement.scrollTop = listElement.scrollHeight;
```

`listElement` stands for the list's element. The lesson on watching shows how to get hold of it.

@sort Which Vue tool does each React habit turn into?
== buckets
ref
computed
v-model
== items
1 `useState` for a counter | A value that changes over time.
2 A total you work out while drawing | Derived from other state, and cached until they change.
3 `value={text}` with `onChange` | Two-way binding between a field and state.
2 `useMemo` around a filtered list | `computed` remembers the result by itself.
1 `useState` holding an array of jobs | Still a `ref`. You may change the array in place.
== why
The fewer copies of a fact you keep, the fewer can disagree. If it can be `computed`, it shouldn't be a `ref`.
@end

@ask
? Do I have to write `.value` for ever?
In the script, yes. Editors with the official Vue extension warn you when you forget it.
? What's the Options API I see in older code?
The earlier style, with `data()`, `methods` and `computed` as fields of one object. There you write `this.count`. It still works, and new code usually uses `<script setup>`.
? What are `shallowRef` and `shallowReactive`?
Versions that watch only the outer level: replacing `.value`, or a top-level property. They're for large data you replace and never edit in place.
@end

@card In Vue, when do you write `.value` on a ref? :: In the script. The template unwraps top-level refs for you.
@card What happens to a number destructured from a `reactive` object? :: It's a copy. Changing either one leaves the other alone.
@card Which runs first on one element, `v-if` or `v-for`? :: `v-if`, so it can't see the loop variable. Filter in a `computed`.
@card Why copy an array before sorting it in a `computed`? :: `sort` changes the array in place, and a computed must not change its sources.
