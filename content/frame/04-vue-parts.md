---
title: Vue components together
goal: Connect Vue components with props, events, slots and v-model, and share logic between them.
min: 30
needs: frame/vue-basics, react/reducers-context, react/own-hooks
---
@quiz A clinic's `AppointmentCard` gets `status` as a prop. A nurse presses **Arrived** on the card. What should the card do?
- Set `status = 'arrived'` on its own prop | Props are read-only, as in React. Vue won't allow it, and the parent's data wouldn't change.
+ Send an event, and let the parent change its data | Right. Data goes down as props, and news goes up as events.
- Keep a second copy of `status` and change that | Now the card and the list can disagree.

@end

## Props go down, events go up

A component receives **props**, values its parent writes on its tag, and declares them with `defineProps`. To report something, it **emits** an event, declared with `defineEmits`, and the parent listens with `@name`. React does the second job by passing a function down.

```vue
<!-- in the child -->
<script setup>
const { title } = defineProps(['title']);
const emit = defineEmits(['rename']);
</script>

<template>
  <button @click="emit('rename', title + ' (copy)')">Copy {{ title }}</button>
</template>
```

```vue
<!-- in the parent -->
<FileRow :title="file.title" @rename="(next) => file.title = next" />
```

What you pass after the event's name arrives as the listener's arguments. This is the event's **payload**. `defineProps` and `defineEmits` are instructions to the compiler, so you don't import them.

@rule Props
1. They flow one way. When the parent's value changes, the child sees the new one.
2. The child can't assign to a prop. Vue ignores the write and warns in development.
3. If a prop holds an object or array, the child *can* change what's inside, because both sides hold the same object. Don't: emit an event and let the owner change it.
4. A prop the parent leaves out is `undefined`, except a `Boolean` one, which is `false`.
5. Since Vue 3.5, a destructured prop stays up to date. To hand one to a function that needs to follow it, pass a function: `() => title`.
@end

Rule 5 needs a word. `useSearch(title)` passes the string that `title` holds right now. `useSearch(() => title)` passes a way to read it again later.

@spot vue The press does nothing to the number. Which line is to blame?
== code
<script setup>
const props = defineProps(['count']);  ~~ Declaring the prop is fine.
const emit = defineEmits(['change']);  ~~ Declared, though nothing uses it yet.

function add() {
  props.count++; //!!
}
</script>

<template>
  <button @click="add">Seats: {{ count }}</button>  ~~ Showing a prop is what props are for.
</template>
== why
`count` belongs to the parent, and the child has a read-only view of it. The line should ask for the change: `emit('change', props.count + 1)`, with the parent assigning what it receives.
@end

@web vue The waiting room
Finish `AppointmentCard.vue`. It shows the patient's name and status, plus whatever the parent puts inside it. Its **Arrived** button tells the parent, which already listens for `arrive`.
== file src/AppointmentCard.vue
<script setup>
</script>

<template>
  <article>
    <button>Arrived</button>
  </article>
</template>
== lock src/App.vue
<script setup>
import { computed, ref } from 'vue';
import AppointmentCard from './AppointmentCard.vue';

const visits = ref([
  { id: 1, patient: 'N. Okafor', time: '09:00', status: 'expected' },
  { id: 2, patient: 'L. Brandt', time: '09:20', status: 'expected' },
]);

const expected = computed(() => visits.value.filter((v) => v.status === 'expected').length);

function arrive(id) {
  visits.value.find((v) => v.id === id).status = 'arrived';
}
</script>

<template>
  <h1>Waiting room</h1>
  <p>Still expected: {{ expected }}</p>
  <AppointmentCard
    v-for="v in visits"
    :key="v.id"
    :patient="v.patient"
    :status="v.status"
    @arrive="arrive(v.id)"
  >
    <p>Booked for {{ v.time }}</p>
  </AppointmentCard>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/AppointmentCard.vue
<script setup>
const { patient, status } = defineProps(['patient', 'status']);
const emit = defineEmits(['arrive']);
</script>

<template>
  <article>
    <h2>{{ patient }}</h2>
    <p>Status: {{ status }}</p>
    <slot />
    <button @click="emit('arrive')">Arrived</button>
  </article>
</template>
== wrong src/AppointmentCard.vue | keeping a private copy of the status instead of telling the parent
<script setup>
import { ref } from 'vue';

const props = defineProps(['patient', 'status']);
const mine = ref(props.status);
</script>

<template>
  <article>
    <h2>{{ patient }}</h2>
    <p>Status: {{ mine }}</p>
    <slot />
    <button @click="mine = 'arrived'">Arrived</button>
  </article>
</template>
== tests
test('each card shows its patient and status', () => {
  expect($$('article')).toHaveLength(2);
  expect($$('article')[0]).toHaveTextContent('N. Okafor');
  expect($$('article')[0]).toHaveTextContent('expected');
});
test('the parent content appears inside the card', () => {
  expect($$('article')[1]).toHaveTextContent('Booked for 09:20');
});
test('Arrived changes that card only', async () => {
  await user.click(within($$('article')[0]).getByRole('button', { name: 'Arrived' }));
  await waitFor(() => expect($$('article')[0]).toHaveTextContent('arrived'));
  expect($$('article')[1]).toHaveTextContent('expected');
});
test('the parent is told, so its count drops', async () => {
  await user.click(within($$('article')[0]).getByRole('button', { name: 'Arrived' }));
  await waitFor(() => expect(document.body).toHaveTextContent('Still expected: 1'));
});
== hint
`defineProps(['patient', 'status'])` needs no import. Use the names in the template.
== hint
`const emit = defineEmits(['arrive']);` and then `@click="emit('arrive')"` on the button.
== hint
Put `<slot />` where the parent's paragraph should appear.
== why
The card holds nothing of its own. It shows what it's given and reports the press, and the list in the parent stays the only record of who has arrived. A private copy made with `ref(props.status)` would take the value once and never look again.
@end

## Saying what a prop should be

An array of names declares props. An object can also say what's allowed:

```vue
<script setup>
const props = defineProps({
  label: { type: String, required: true },
  tone: { type: String, default: 'calm', validator: (t) => ['calm', 'urgent'].includes(t) },
  tags: { type: Array, default: () => [] },
  closable: Boolean,
});
</script>
```

The checks run while you develop, and a failed one prints a warning in the console. An array or object default comes from a **factory**, a function that builds it, so that every component gets its own.

`Boolean` also changes how the tag is read. `<Banner closable />` gives `true`, as an HTML attribute like `disabled` would, and leaving it out gives `false`.

@quiz A card declares `defineProps(['urgent'])`, a plain list of names. The parent writes `<Card urgent />`, and the card has `<b v-if="urgent">Urgent</b>`. What shows?
- **Urgent**, because an attribute on its own means `true` | That happens only when the prop is declared as `Boolean`. Vue can't know from a list of names.
+ Nothing | The prop arrives as the empty string `''`, which counts as false. Declare `urgent: Boolean`.
- The text `urgent` | The template writes its own word, and only when the condition holds.

@end

## v-model on your own component

A `+` and `−` control should work like a form field: `<Stepper v-model="seats" />`. Inside the child, `defineModel` gives you a ref for that value. Reading it reads the parent's value, and assigning to it asks the parent to change.

It's a prop and an event wearing one name. `v-model="seats"` on a component means `:modelValue="seats"` plus `@update:modelValue="seats = $event"`.

@walk text One press of +, there and back
The parent has `const seats = ref(2)` and `<Stepper v-model="seats" />`. The child has `const model = defineModel()`.
== step
| parent seats = 2
| child model = 2
The parent passes 2 down as the prop `modelValue`.
== step
The press runs `model.value++` in the child. It reads 2 and wants to store 3.
== step
| ask: What happens to the child's prop at this moment? :: Nothing, the child emits an event | The child overwrites it | Vue creates a second state
`model` doesn't write the prop. It emits `update:modelValue` with 3.
== step
| parent seats = 3
The listener that `v-model` created assigns 3 to `seats`.
== step
| child model = 3
The parent's ref changed, so the new prop flows down and the child redraws.
@end

Passing a name gives you another model: `defineModel('title')` pairs with `v-model:title="name"`.

@web vue A quantity control
Finish `Quantity.vue` so that `v-model` works on it: a number field, a **More** button and a **Less** button. **Less** never takes the value below 0. The parent's total and its **Clear order** button already work.
== file src/Quantity.vue
<script setup>
const { label } = defineProps(['label']);
</script>

<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <button type="button">Less</button>
    <input type="number" :aria-label="label">
    <button type="button">More</button>
  </fieldset>
</template>
== lock src/App.vue
<script setup>
import { computed, ref } from 'vue';
import Quantity from './Quantity.vue';

const rolls = ref(2);
const loaves = ref(0);
const total = computed(() => rolls.value + loaves.value);

function clear() {
  rolls.value = 0;
  loaves.value = 0;
}
</script>

<template>
  <Quantity v-model="rolls" label="Rolls" />
  <Quantity v-model="loaves" label="Loaves" />
  <p>Items: {{ total }}</p>
  <button @click="clear">Clear order</button>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/Quantity.vue
<script setup>
const { label } = defineProps(['label']);
const model = defineModel({ type: Number, required: true });
</script>

<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <button type="button" @click="model = Math.max(0, model - 1)">Less</button>
    <input v-model.number="model" type="number" min="0" :aria-label="label">
    <button type="button" @click="model++">More</button>
  </fieldset>
</template>
== wrong src/Quantity.vue | copying the value into a ref of its own, so the parent never hears and Clear order does nothing
<script setup>
import { ref } from 'vue';

const props = defineProps(['label', 'modelValue']);
const mine = ref(props.modelValue);
</script>

<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <button type="button" @click="mine = Math.max(0, mine - 1)">Less</button>
    <input v-model.number="mine" type="number" min="0" :aria-label="label">
    <button type="button" @click="mine++">More</button>
  </fieldset>
</template>
== tests
const rolls = () => screen.getByRole('spinbutton', { name: 'Rolls' });
const press = (group, name) => user.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name }));
test('the field starts with the parent value', () => {
  expect(rolls()).toHaveValue(2);
});
test('More raises that line and the total', async () => {
  await press('Rolls', 'More');
  await waitFor(() => expect(rolls()).toHaveValue(3));
  await waitFor(() => expect(document.body).toHaveTextContent('Items: 3'));
});
test('Less stops at zero', async () => {
  await press('Loaves', 'Less');
  await wait(20);
  expect(screen.getByRole('spinbutton', { name: 'Loaves' })).toHaveValue(0);
  await waitFor(() => expect(document.body).toHaveTextContent('Items: 2'));
});
test('typing reaches the parent', async () => {
  await user.clear(rolls());
  await user.type(rolls(), '7');
  await waitFor(() => expect(document.body).toHaveTextContent('Items: 7'));
});
test('Clear order reaches the fields', async () => {
  await press('Rolls', 'More');
  await user.click(screen.getByRole('button', { name: 'Clear order' }));
  await waitFor(() => expect(rolls()).toHaveValue(0));
});
== hint
`const model = defineModel();` gives you a ref. You don't need `modelValue` or `emit` yourself.
== hint
Put `v-model.number="model"` on the input.
== hint
In the template: `@click="model++"` and `@click="model = Math.max(0, model - 1)"`.
== why
The child keeps no value of its own, so there's nothing that can disagree with the parent. When the parent sets 0, the field shows 0.
@end

@why Why data only flows one way
If any child could change any value it was handed, a wrong number on screen could have been written by any component below its owner. With props going down and events coming up, each fact has one owner, and the writes to it are in that owner's code. The price is more lines: an event, a listener and a function for one change. `v-model` shortens the common case without changing who owns the value.
@end

## Slots

Markup you put between a child's tags appears where the child writes `<slot />`. This is React's `children`. A child can have several, told apart by name, and can show fallback content when the parent sends nothing:

```vue
<!-- Panel.vue -->
<header><slot name="title">Untitled</slot></header>
<slot />
```

```vue
<Panel>
  <template #title><h2>Invoices</h2></template>
  <p>Three are unpaid.</p>
</Panel>
```

Slot content is written in the parent, so it sees the parent's variables. When the child has something the parent needs, say the current item of a loop, it passes it on the slot, and the parent receives it. That's a **scoped slot**:

```vue
<!-- in the child -->
<li v-for="row in rows" :key="row.id"><slot :row="row" /></li>
```

```vue
<!-- in the parent -->
<Table :rows="orders" v-slot="{ row }">{{ row.customer }}</Table>
```

## Composables

A **composable** is Vue's custom hook: a function that uses refs and computed values and returns what the caller needs. By habit its name starts with `use`. Because the script runs once, the rules of hooks don't apply: you may call one inside an `if`, though you rarely need to.

@web vue Two door counters
A museum counts visitors at the door: single visitors one at a time, school groups ten at a time. Finish `useTally(step)` so that it returns `count`, `add` and `reset`. Each counter keeps its own number.
== file src/useTally.js
import { ref } from 'vue';

export function useTally(step) {
}
== lock src/App.vue
<script setup>
import { computed } from 'vue';
import { useTally } from './useTally.js';

const { count: singles, add: addSingle, reset: resetSingles } = useTally(1);
const { count: groups, add: addGroup } = useTally(10);
const inside = computed(() => singles.value + groups.value);
</script>

<template>
  <button @click="addSingle">Visitor</button>
  <button @click="addGroup">Group</button>
  <button @click="resetSingles">Reset visitors</button>
  <p>Visitors: {{ singles }}, in groups: {{ groups }}, inside: {{ inside }}</p>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/useTally.js
import { ref } from 'vue';

export function useTally(step) {
  const count = ref(0);
  function add() {
    count.value += step;
  }
  function reset() {
    count.value = 0;
  }
  return { count, add, reset };
}
== wrong src/useTally.js | the ref is made outside the function, so every caller shares one number
import { ref } from 'vue';

const count = ref(0);

export function useTally(step) {
  function add() {
    count.value += step;
  }
  function reset() {
    count.value = 0;
  }
  return { count, add, reset };
}
== tests
const press = (name) => user.click(screen.getByRole('button', { name }));
test('each button raises its own counter by its own step', async () => {
  await press('Visitor');
  await press('Group');
  await waitFor(() => expect(document.body).toHaveTextContent('Visitors: 1, in groups: 10, inside: 11'));
});
test('resetting one counter leaves the other', async () => {
  await press('Visitor');
  await press('Group');
  await press('Reset visitors');
  await waitFor(() => expect(document.body).toHaveTextContent('Visitors: 0, in groups: 10, inside: 10'));
});
== hint
Make the ref **inside** the function.
== hint
`add` does `count.value += step`. Return an object: `{ count, add, reset }`.
== why
Each call runs the function again and makes a new ref, so composables share logic, not state. Moving the `ref` outside the function is how you'd share one value on purpose, and every component that imports the file would see it.
@end

## State for distant components

For values that many nested components need, `provide` and `inject` work like React context. A component provides a value under a name, and any component below it can ask for that name. Provide the ref itself, not `ref.value`, so that readers follow it.

@demo vue Provide and inject
The badge sits inside the panel, and gets the ward name without the panel passing it on.
== file src/App.vue
<script setup>
import { provide, ref } from 'vue';
import Panel from './Panel.vue';

const ward = ref('Maple');
provide('ward', ward);
</script>

<template>
  <label>Ward <input v-model="ward"></label>
  <Panel />
</template>
== file src/Panel.vue
<script setup>
import Badge from './Badge.vue';
</script>

<template>
  <section><Badge /></section>
</template>
== file src/Badge.vue
<script setup>
import { inject } from 'vue';

const ward = inject('ward');
</script>

<template>
  <strong>Ward {{ ward }}</strong>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== tests
test('the badge follows the provided ref', async () => {
  const box = screen.getByLabelText('Ward');
  await user.clear(box);
  await user.type(box, 'Cedar');
  await waitFor(() => expect($('strong')).toHaveTextContent('Ward Cedar'));
});
== why
`inject` hands back the ref that was provided. It's a top-level variable in `Badge`, so the template unwraps it.
@end

For state the whole app cares about, teams usually add **Pinia**, the store library the Vue team maintains. A store is a composable with one shared copy. It isn't available here, so run this on your own machine:

```js
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export const useCart = defineStore('cart', () => {
  const lines = ref([]);
  const count = computed(() => lines.value.length);
  return { lines, count };
});
```

**Nuxt** is the application framework for Vue: routes from file names, server rendering and server endpoints, much as Next.js does for React. A page is a `.vue` file in `app/pages/`:

```vue
<!-- app/pages/index.vue, served at / -->
<template><h1>Home</h1></template>
```

## Put the pieces together

@web vue A list that draws what you tell it
A library wants one list component for every shelf. Write `DataList.vue`:

- It takes `items` (each has an `id`) and `numbered`. With `numbered` it's an `<ol>`, otherwise a `<ul>`.
- A `title` slot goes above the list. Without one, show the heading **Items**.
- Each `<li>` is drawn by the parent, which receives `item` and `position` (starting at 1).
- With no items, show the `empty` slot instead of a list. Without one, show **Nothing here**.
== file src/DataList.vue
<script setup>
</script>

<template>
</template>
== lock src/App.vue
<script setup>
import { ref } from 'vue';
import DataList from './DataList.vue';

const loans = ref([
  { id: 1, book: 'Tide Tables', reader: 'Ines' },
  { id: 2, book: 'Small Engines', reader: 'Kofi' },
]);
const holds = ref([]);

function giveBack(id) {
  loans.value = loans.value.filter((l) => l.id !== id);
}
</script>

<template>
  <section aria-label="Loans">
    <DataList :items="loans" numbered>
      <template #title><h2>On loan</h2></template>
      <template #default="{ item, position }">
        {{ position }}: {{ item.book }} ({{ item.reader }})
        <button @click="giveBack(item.id)">Return {{ item.book }}</button>
      </template>
      <template #empty><p>Every book is in</p></template>
    </DataList>
  </section>
  <section aria-label="Holds">
    <DataList :items="holds" />
  </section>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/DataList.vue
<script setup>
const { items, numbered } = defineProps({
  items: { type: Array, required: true },
  numbered: Boolean,
});
</script>

<template>
  <slot name="title"><h2>Items</h2></slot>
  <component :is="numbered ? 'ol' : 'ul'" v-if="items.length">
    <li v-for="(item, i) in items" :key="item.id">
      <slot :item="item" :position="i + 1" />
    </li>
  </component>
  <slot v-else name="empty"><p>Nothing here</p></slot>
</template>
== wrong src/DataList.vue | declaring the props as a list of names, so a bare numbered arrives as an empty string
<script setup>
const { items, numbered } = defineProps(['items', 'numbered']);
</script>

<template>
  <slot name="title"><h2>Items</h2></slot>
  <component :is="numbered ? 'ol' : 'ul'" v-if="items.length">
    <li v-for="(item, i) in items" :key="item.id">
      <slot :item="item" :position="i + 1" />
    </li>
  </component>
  <slot v-else name="empty"><p>Nothing here</p></slot>
</template>
== tests
const part = (name) => screen.getByRole('region', { name });
test('the loans are a numbered list with the parent title', () => {
  expect(part('Loans').querySelector('ol')).toBeTruthy();
  expect(part('Loans')).toHaveTextContent('On loan');
});
test('the parent draws each row with its item and position', () => {
  const rows = within(part('Loans')).getAllByRole('listitem');
  expect(rows).toHaveLength(2);
  expect(rows[1]).toHaveTextContent('2: Small Engines (Kofi)');
});
test('an empty list shows the fallback heading and text', () => {
  expect(part('Holds')).toHaveTextContent('Items');
  expect(part('Holds')).toHaveTextContent('Nothing here');
  expect(within(part('Holds')).queryAllByRole('listitem')).toHaveLength(0);
});
test('returning every book shows the parent empty message', async () => {
  await user.click(screen.getByRole('button', { name: 'Return Tide Tables' }));
  await user.click(screen.getByRole('button', { name: 'Return Small Engines' }));
  await waitFor(() => expect(part('Loans')).toHaveTextContent('Every book is in'));
});
== hint
`<slot name="title"><h2>Items</h2></slot>`: what's inside the slot is the fallback.
== hint
Pass values on the default slot: `<slot :item="item" :position="i + 1" />`, inside `v-for="(item, i) in items"`.
== hint
`numbered` must be declared as `Boolean`. To choose the tag, use `<component :is="numbered ? 'ol' : 'ul'">`, or two lists with `v-if`.
== why
The component owns the loop, the empty case and the frame. The parent owns what a row looks like and what its button does. `<component :is="...">` draws whichever tag or component you name.
@end

@ask
? Should I use `provide` or a Pinia store?
`provide` suits one branch of the tree, such as a form and its fields. A store suits facts the whole app cares about, such as the signed-in user, and gives you developer tools.
? Can I spread props like `{...props}` in React?
Write `v-bind="object"` on a tag, and every property becomes a prop. Attributes the child didn't declare, such as `class`, are put on its root element for you, as long as it has just one.
? When do I act on a change, say to save it?
That's `watch`, and it gets the whole next lesson, with timers, requests and cleaning up after them.
@end

@card In Vue, how does a child tell its parent something happened? :: It emits an event declared with <code>defineEmits</code>, and the parent listens with <code>@name</code>.
@card What does <code>v-model</code> on a component stand for? :: A <code>modelValue</code> prop plus an <code>update:modelValue</code> event.
@card Do two callers of a composable share its state? :: No. Each call makes new refs. Only refs created outside the function are shared.
@card How does <code>&lt;Card urgent /&gt;</code> become <code>true</code>? :: Only if the prop is declared as <code>Boolean</code>. Otherwise it arrives as an empty string.
