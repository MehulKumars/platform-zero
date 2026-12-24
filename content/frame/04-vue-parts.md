---
title: Vue components together
goal: Connect Vue components with props, events and slots, and share logic and state between them.
min: 16
needs: frame/vue-basics, react/reducers-context, react/own-hooks
---
@quiz A clinic's `AppointmentCard` gets `status` as a prop. A nurse presses **Arrived** on the card. What should the card do?
- Set `status = 'arrived'` on its own prop | Props are read-only, as in React. Vue won't allow it, and the parent's data wouldn't change.
+ Send an event, and let the parent change its data | Right. Data goes down as props, and news goes up as events.
- Keep a second copy of `status` and change that | Now the card and the list can disagree.

@end

React passes a function down for the child to call. In Vue the child declares what it can **emit**, and the parent listens with `@name`. Markup you put between the child's tags lands in its `<slot />`, which is Vue's version of `children`.

```vue
<script setup>
const { patient, status } = defineProps(['patient', 'status']);
const emit = defineEmits(['arrive']);
</script>
```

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
`defineProps` and `defineEmits` are instructions to the compiler. Since Vue 3.5 the destructured props stay reactive, so `status` updates when the parent's value does. For a value that goes both ways, as with `v-model` on your own component, there's `defineModel`.
@end

## Reacting to changes

`computed` answers "what is this value now?". `watch` says "when this changes, do something", such as saving, fetching or starting a timer.

@sort `computed` or `watch`?
== buckets
computed
watch
== items
1 The number of patients still expected | A value worked out from other values.
2 Save the draft note whenever it changes | Writing to storage is an action.
1 The visits sorted by time | A new list derived from the old one.
2 Load a patient's history when another is selected | It talks to a server.
1 Whether the Send button is disabled | It follows from the form's values.
== why
If you find a `watch` whose whole job is to assign another ref, it should have been a `computed`.
@end

A **composable** is Vue's custom hook: a function that uses Vue's reactivity and returns what the caller needs. By habit its name starts with `use`. Unlike React hooks, the order you call them in doesn't matter, because setup runs once.

@web vue A note that remembers itself
Finish `useSaved(key)`. It returns a ref that starts with what's saved under `key`, or an empty string, and saves every change.
== file src/useSaved.js
import { ref, watch } from 'vue';

export function useSaved(key) {
  const text = ref('');
  return text;
}
== lock src/App.vue
<script setup>
import { useSaved } from './useSaved.js';

const note = useSaved('handover');
</script>

<template>
  <label>Handover note <textarea v-model="note"></textarea></label>
  <p>{{ note.length }} characters</p>
</template>
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
== solve src/useSaved.js
import { ref, watch } from 'vue';

export function useSaved(key) {
  const text = ref(localStorage.getItem(key) ?? '');
  watch(text, (value) => localStorage.setItem(key, value));
  return text;
}
== wrong src/useSaved.js | saving once while setting up, not on each change
import { ref } from 'vue';

export function useSaved(key) {
  const text = ref(localStorage.getItem(key) ?? '');
  localStorage.setItem(key, text.value);
  return text;
}
== tests
test('typing is saved under the key', async () => {
  await user.type(screen.getByLabelText('Handover note'), 'Bed 4');
  await waitFor(() => expect(localStorage.getItem('handover')).toBe('Bed 4'));
});
test('a saved note comes back', async () => {
  localStorage.setItem('other', 'Call the lab');
  const { useSaved } = await load('src/useSaved.js');
  expect(useSaved('other').value).toBe('Call the lab');
});
test('nothing saved means an empty note', async () => {
  const { useSaved } = await load('src/useSaved.js');
  expect(useSaved('never-used').value).toBe('');
});
== hint
`localStorage.getItem(key)` gives `null` when there's nothing, so follow it with `?? ''`.
== hint
`watch(text, (value) => localStorage.setItem(key, value));`
== why
The setup code runs once, so a line that isn't inside `watch`, `computed` or the template never runs again.
@end

## State for distant components

For values that many nested components need, `provide` and `inject` work like React context.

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
The parent provides the ref itself, so readers stay up to date.
@end

For app-wide state, teams usually add **Pinia**, the store library the Vue team maintains and recommends. A store holds state, computed values and functions, and any component can use it. **Nuxt** is the full application framework for Vue: routing from your folder names, server rendering and server endpoints, much as Next.js does for React. Neither runs in this page.

@ask
? Should I use `provide` or a Pinia store?
`provide` suits one branch of the tree, such as a form and its fields. A store suits facts the whole app cares about, such as the signed-in user, and gives you developer tools.
? Why is my destructured store value stuck?
Taking state out of a Pinia store copies the current value. Pinia's `storeToRefs` gives you refs that stay connected.
? Where do I put `onMounted` and clean-up code?
`onMounted` and `onUnmounted` work in setup and inside composables, so a composable can start a timer and stop it itself.
@end

@card In Vue, how does a child tell its parent something happened? :: It emits an event declared with `defineEmits`, and the parent listens with `@name`.
@card When is `watch` the right tool instead of `computed`? :: When a change should cause an action, such as saving or fetching, and not produce a value.
