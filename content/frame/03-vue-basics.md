---
title: Vue basics
goal: Build a small Vue component with state, derived values, form fields, lists and events.
min: 16
needs: frame/signals, react/lists, react/forms
---
A Vue component usually lives in one `.vue` file with up to three parts: `<script setup>` for the logic, `<template>` for what's on screen and `<style>` for its look. State comes from `ref`, which is a signal holding one value in `.value`.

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
In the script, the value is `cups.value`. `cups++` tries to replace the constant itself. In the template you leave `.value` off. That split is the first thing everyone trips on.
@end

Coming from React: the script runs **once**, when the component is created. Nothing reruns it, so there are no dependency arrays and no stale values from an old drawing. `computed` makes a value from other values, and `v-model` ties a form field to a ref in both directions.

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
`v-model` does the job of `value` plus `onChange`. The `.number` part turns the field's text into a number. `scoped` keeps the style inside this component.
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

## Lists and conditions

The template has its own words for what you did with `&&` and `map`: `v-if`, `v-for` and `:key`. A colon before an attribute means "this is JavaScript, not text".

```vue
<li v-for="job in jobs" :key="job.id" :class="{ done: job.done }">
  {{ job.title }}
</li>
```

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
`push` works here. A `ref` holding an array watches the inside of it too, which React state doesn't. The `trim` check is the small thing real forms need.
@end

@sort Translate from React to Vue.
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
In the script, yes, and in the template no. Editors with the Vue extension warn you when you forget it.
? What's the Options API I see in older code?
The earlier style, with `data()`, `methods` and `computed` as fields of one object. It still works. New code usually uses `<script setup>`.
? When is `reactive` used instead of `ref`?
`reactive` makes a whole object reactive without `.value`, but you can't swap the object for another one, and taking a property out of it loses the link. Many teams use `ref` everywhere for that reason.
@end

@card In Vue, when do you write `.value` on a ref? :: In the script. The template unwraps top-level refs for you.
@card What does `v-model` replace from React? :: The `value` prop together with the `onChange` handler.
