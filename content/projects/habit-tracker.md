---
kind: capstone
title: Habit tracker
pitch: A week of ticks, streaks that forgive a bad day, and data that survives closing the tab.
line: frame
kit: vue
level: 2
hours: 5
skills: Vue composables, computed values, dates, local storage, accessibility
needs: frame/signals
stretch: Let people choose which weekdays a habit is for; Export the data as a file and import it again; Keep the streak right for someone who flies across time zones
---
Divya runs a small physiotherapy practice in Pune. She gives patients three or four things to do at home: stretches, a short walk, ice at night. They forget, then feel bad, then stop.

> I tried a habit app. A patient missed one day after three weeks and it showed him a big zero. He gave up. Make me something kinder. Tick today, see the last week, and count the days in a row. One missed day is life. Two in a row means something's wrong.

Her patients use it on their own phones, often late at night. Nothing is sent anywhere: the data stays in the browser.

You have five milestones: the list, the week, streaks, saving, and a summary Divya can ask a patient to show her.

The look is done for you in `src/style.css`. Classes ready to use: `new`, `empty`, `habits`, `top`, `quiet`, `week`, `day`, `run` (set `--run` to the streak), `summary`, `bar`, `overall`, `hint`.

@start
== file src/App.vue
<script setup>
</script>

<template>
  <main>
    <h1>Home exercises</h1>
  </main>
</template>
== file src/style.css
:root {
  color-scheme: light dark;
  --bg: light-dark(#eef5f1, #111917);
  --card: light-dark(#ffffff, #19231f);
  --ink: light-dark(#1b322c, #e4f0ec);
  --muted: light-dark(#4f665e, #9fb7af);
  --line: light-dark(#d6e5de, #2c3d37);
  --soft: light-dark(#e3f1ea, #22332d);
  --accent: light-dark(#23705b, #82d3b7);
  --accent-ink: light-dark(#ffffff, #0d211b);
  --warm: light-dark(#c4700f, #f2b35c);
  --spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 1rem/1.5 system-ui, sans-serif; }
main { max-width: 46rem; margin: 0 auto; padding: 2.5rem 1rem 3rem; }
h1 { margin: 0 0 1.5rem; font-size: clamp(1.8rem, 5vw, 2.5rem); line-height: 1.15; letter-spacing: -0.02em; }
h2 { margin: 0; font-size: 1.125rem; line-height: 1.35; overflow-wrap: anywhere; }
input, button { font: inherit; color: inherit; min-height: 2.75rem; border: 1px solid var(--line); border-radius: 2rem; background: var(--card); padding: 0.4rem 1.1rem; }
button { cursor: pointer; transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.18s ease; }
button:hover { border-color: var(--accent); }
button:active { transform: scale(0.96); }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
button[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
[role='alert'] { color: light-dark(#9c3324, #ffab9c); margin: 0.6rem 0 0; }

/* .new: the form that adds a habit */
.new { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.35rem 0.6rem; }
.new label { grid-column: 1 / -1; color: var(--muted); padding-left: 1.1rem; }
.new input { min-width: 0; min-height: 3rem; }
.new button { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 600; }
.empty { margin: 2.5rem 0; text-align: center; color: var(--muted); }

/* .habits: one sheet, with .top, .run and .week inside each item */
.habits { container-type: inline-size; list-style: none; margin: 1.75rem 0 0; padding: 0; background: var(--card); border-radius: 1.75rem; }
.habits li { display: grid; gap: 0.5rem; padding: 1.25rem 0.75rem; }
.habits li + li { border-top: 1px solid var(--line); }
.top { display: flex; align-items: center; gap: 0.5rem; padding-inline: 0.4rem; }
.top h2 { flex: 1; min-width: 0; }
.quiet { min-height: 2rem; padding: 0.15rem 0.7rem; border-color: transparent; background: transparent; color: var(--muted); font-size: 0.875rem; }
.quiet:hover { background: var(--soft); border-color: transparent; color: var(--ink); }
/* .run: the streak. Set --run to the number and the arc fills, one week at a time round. */
.run { display: flex; align-items: center; gap: 0.6rem; margin: 0; padding-inline: 0.4rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.run::before {
  content: ''; flex: none; width: 1.9rem; height: 1.9rem; border-radius: 50%;
  background: conic-gradient(from 225deg, var(--warm) calc(min(var(--run, 0), 7) / 7 * 270deg), var(--line) 0 270deg, transparent 0);
  mask: radial-gradient(closest-side, transparent 66%, #000 69%);
}
.run span { color: var(--muted); font-weight: 400; }

/* .week: seven .day buttons. A pressed one fills with a tick. */
.week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0.15rem; }
.day, .day[aria-pressed='true'] {
  --size: min(2.75rem, 100%);
  position: relative; isolation: isolate; display: grid; grid-template-rows: 1.25rem 2.75rem; place-items: center; gap: 0.2rem;
  transition: transform 0.18s ease;
  min-width: 0; padding: 0; border: 0; border-radius: 1.5rem; background: transparent; color: var(--ink); font-size: 0.9375rem; font-variant-numeric: tabular-nums;
}
.day small { font-size: 0.75rem; color: var(--muted); }
.day::before, .day::after { content: ''; position: absolute; z-index: -1; bottom: 0; left: 0; right: 0; margin: auto; width: var(--size); height: 2.75rem; max-height: 2.75rem; aspect-ratio: 1; border-radius: 50%; }
.day::before { border: 2px solid var(--line); background: var(--card); transition: border-color 0.18s ease, background-color 0.18s ease; }
.day:hover::before { border-color: var(--accent); background: var(--soft); }
.day::after {
  background: var(--accent); opacity: 0; transform: scale(0.3);
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 58% no-repeat, linear-gradient(#000 0 0);
  mask-composite: exclude;
  transition: transform 0.45s var(--spring), opacity 0.15s ease;
}
.day[aria-pressed='true'] { color: transparent; }
.day[aria-pressed='true']::before { border-color: transparent; background: transparent; }
.day[aria-pressed='true']::after { opacity: 1; transform: none; }

/* .summary: This week, with a .bar for each habit and the .overall line */
.summary { margin-top: 1.25rem; padding: 1.5rem 1.25rem; border-radius: 1.75rem; background: var(--soft); }
.bar { display: grid; gap: 0.4rem; margin-top: 1rem; overflow-wrap: anywhere; }
progress { appearance: none; display: block; width: 100%; height: 0.6rem; border: 0; border-radius: 1rem; overflow: hidden; background: var(--card); }
progress::-webkit-progress-bar { background: var(--card); }
progress::-webkit-progress-value { background: var(--accent); border-radius: 1rem; transition: inline-size 0.3s ease; }
progress::-moz-progress-bar { background: var(--accent); border-radius: 1rem; }
.overall { margin: 1.5rem 0 0.25rem; font-weight: 600; }
.hint { margin: 0; color: var(--muted); font-size: 0.875rem; }

@container (min-width: 36rem) {
  .habits li { grid-template: "top week" auto "run week" auto / minmax(0, 1fr) 24rem; align-content: center; column-gap: 1rem; row-gap: 0.25rem; padding: 1.25rem 1.25rem 1.25rem 1rem; }
  .top { grid-area: top; align-self: end; }
  .run { grid-area: run; align-self: start; }
  .week { grid-area: week; align-self: center; }
}
@media (min-width: 66rem) {
  main:has(.summary) { max-width: 68rem; display: grid; grid-template-columns: minmax(0, 1fr) 18rem; grid-template-rows: repeat(4, auto) 1fr; column-gap: 1.5rem; align-content: start; }
  main:has(.summary) > * { grid-column: 1; }
  main:has(.summary) > .summary { grid-column: 2; grid-row: 2 / -1; align-self: start; margin-top: 0; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; animation: none !important; }
}
== lock src/main.js
import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

createApp(App).mount('#app');
@end

@milestone Add and remove habits
A text box labelled **New habit** and a button **Add habit**. Habits appear in a list named **Habits**, one list item each, showing the name. Each has a button **Delete** followed by the name, such as `Delete Walk`.

Trim spaces. Refuse an empty name, and a name that's already there (ignoring capitals), with a message that has `role="alert"`. After a successful add, empty the box. While there are no habits, show `No habits yet`.
== tests
{
const box = () => screen.getByRole('textbox', { name: 'New habit' });
const add = async (name) => {
  await user.clear(box());
  await user.type(box(), name);
  await user.click(screen.getByRole('button', { name: 'Add habit' }));
};

test('a new habit appears and the box empties', async () => {
  expect(screen.getByText('No habits yet')).toBeVisible();
  await add('  Walk  ');
  const list = screen.getByRole('list', { name: 'Habits' });
  expect(within(list).getAllByRole('listitem')).toHaveLength(1);
  expect(list).toHaveTextContent('Walk');
  expect(box()).toHaveValue('');
  expect(screen.queryByText('No habits yet')).toBeNull();
});
test('pressing Enter adds too', async () => {
  await user.type(box(), 'Ice{Enter}');
  expect(screen.getByRole('list', { name: 'Habits' })).toHaveTextContent('Ice');
});
test('empty and repeated names are refused with a message', async () => {
  await user.click(screen.getByRole('button', { name: 'Add habit' }));
  expect(screen.getByRole('alert')).toBeVisible();
  await add('Walk');
  await add('walk ');
  expect(within(screen.getByRole('list', { name: 'Habits' })).getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByRole('alert')).toBeVisible();
});
test('the message goes away after a good add', async () => {
  await user.click(screen.getByRole('button', { name: 'Add habit' }));
  await add('Walk');
  expect(screen.queryByRole('alert')).toBeNull();
});
test('delete removes only that habit', async () => {
  await add('Walk');
  await add('Ice');
  await user.click(screen.getByRole('button', { name: 'Delete Walk' }));
  const list = screen.getByRole('list', { name: 'Habits' });
  expect(within(list).getAllByRole('listitem')).toHaveLength(1);
  expect(list).toHaveTextContent('Ice');
});
}
== hint
A `<form @submit.prevent="add">` handles both the button and the Enter key.
== hint
Keep `habits`, the typed `name` and the `error` text in three `ref`s. Give each habit an `id`, and use it as the `:key`.
== hint
To refuse a repeat: `habits.value.some((h) => h.name.toLowerCase() === clean.toLowerCase())`.
== solve src/App.vue
<script setup>
import { ref } from 'vue';

const habits = ref([]);
const name = ref('');
const error = ref('');
let nextId = 1;

function add() {
  const clean = name.value.trim();
  if (!clean) error.value = 'Type a name for the habit.';
  else if (habits.value.some((h) => h.name.toLowerCase() === clean.toLowerCase())) error.value = 'That habit is already on the list.';
  else {
    habits.value.push({ id: nextId++, name: clean });
    name.value = '';
    error.value = '';
  }
}

function remove(id) {
  habits.value = habits.value.filter((h) => h.id !== id);
}
</script>

<template>
  <main>
    <h1>Home exercises</h1>
    <form class="new" @submit.prevent="add">
      <label for="new">New habit</label>
      <input id="new" v-model="name" autocomplete="off">
      <button>Add habit</button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="!habits.length" class="empty">No habits yet</p>
    <ul v-else aria-label="Habits" class="habits">
      <li v-for="habit in habits" :key="habit.id">
        <div class="top">
          <h2>{{ habit.name }}</h2>
          <button type="button" class="quiet" :aria-label="`Delete ${habit.name}`" @click="remove(habit.id)">Delete</button>
        </div>
      </li>
    </ul>
  </main>
</template>
== wrong src/App.vue | checking the name before trimming it, so "walk " slips in beside "Walk"
<script setup>
import { ref } from 'vue';
const habits = ref([]);
const name = ref('');
const error = ref('');
let nextId = 1;
function add() {
  if (!name.value || habits.value.some((h) => h.name === name.value)) return (error.value = 'No');
  habits.value.push({ id: nextId++, name: name.value.trim() });
  name.value = '';
  error.value = '';
}
</script>
<template>
  <form @submit.prevent="add"><label>New habit <input v-model="name"></label><button>Add habit</button></form>
  <p v-if="error" role="alert">{{ error }}</p>
  <p v-if="!habits.length">No habits yet</p>
  <ul v-else aria-label="Habits">
    <li v-for="h in habits" :key="h.id">{{ h.name }} <button :aria-label="`Delete ${h.name}`" @click="habits.splice(habits.indexOf(h), 1)">Delete</button></li>
  </ul>
</template>
== why
The list, the text being typed and the error message are three separate pieces of state. The **Delete** buttons show the same word to the eye and a different name to a screen reader, so someone listening knows which habit they're about to remove.
@end

@milestone The last seven days
Each habit gets seven toggle buttons, one per day, oldest first and **today last**. Their accessible names are the habit and the date: `Walk on 2026-03-09`. A ticked day has `aria-pressed="true"`.

Write `dayKey(date)` in a new file `src/dates.js`. It returns `YYYY-MM-DD` for the date **where the patient is**. Divya's patients tick at 12:30 at night, and in India that's still yesterday in UTC.
== tests
{
const key = (ago) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const add = (name) => user.type(screen.getByRole('textbox', { name: 'New habit' }), name + '{Enter}');
const day = (name, ago) => screen.getByRole('button', { name: `${name} on ${key(ago)}` });

test('each habit shows seven days ending today', async () => {
  await add('Walk');
  const item = within(screen.getByRole('list', { name: 'Habits' })).getByRole('listitem');
  const buttons = within(item).getAllByRole('button', { name: /Walk on \d/ });
  expect(buttons).toHaveLength(7);
  [6, 5, 4, 3, 2, 1, 0].forEach((ago, i) => expect(buttons[i] === day('Walk', ago), 'oldest first, today last').toBe(true));
});
test('a day can be ticked and unticked', async () => {
  await add('Walk');
  expect(day('Walk', 0)).toHaveAttribute('aria-pressed', 'false');
  await user.click(day('Walk', 0));
  expect(day('Walk', 0)).toHaveAttribute('aria-pressed', 'true');
  expect(day('Walk', 1)).toHaveAttribute('aria-pressed', 'false');
  await user.click(day('Walk', 0));
  expect(day('Walk', 0)).toHaveAttribute('aria-pressed', 'false');
});
test('ticking one habit leaves the others alone', async () => {
  await add('Walk');
  await add('Ice');
  await user.click(day('Walk', 2));
  expect(day('Ice', 2)).toHaveAttribute('aria-pressed', 'false');
});
test('a ticked day looks different, not only to screen readers', async () => {
  await add('Walk');
  const look = () => ['backgroundColor', 'borderTopColor', 'color'].map((p) => css(day('Walk', 1), p)).join();
  await user.click(day('Walk', 2));
  const off = look();
  await user.click(day('Walk', 1));
  await user.unhover(day('Walk', 1));
  day('Walk', 1).blur();
  await wait(300);
  expect(look() === off).toBe(false);
});
test('dayKey gives the local date, not the UTC one', () => {
  const { dayKey } = load('src/dates.js');
  expect(dayKey(new Date(2026, 0, 5, 15, 0))).toBe('2026-01-05');
  const lateNight = new Date(2026, 0, 5, 0, 30);
  lateNight.toISOString = () => '2026-01-04T19:00:00.000Z';
  lateNight.toJSON = lateNight.toISOString;
  expect(dayKey(lateNight)).toBe('2026-01-05');
});
}
== hint
Build the seven dates with `date.setDate(date.getDate() - n)`. It handles month ends for you.
== hint
`getFullYear()`, `getMonth() + 1` and `getDate()` give local parts. `String(n).padStart(2, '0')` adds the leading zero. `toISOString()` converts to UTC first, which is the trap.
== hint
Store the ticked days on each habit as `done: ['2026-03-09']`. A button is pressed when `habit.done.includes(key)`. Give it `class="day"` and the stylesheet draws the tick from `aria-pressed`.
== solve src/dates.js
const two = (n) => String(n).padStart(2, '0');

export const dayKey = (date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

export function lastDays(count) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - 1 - i));
    return { key: dayKey(date), letter: date.toLocaleDateString('en', { weekday: 'narrow' }), number: date.getDate() };
  });
}
== solve src/App.vue
<script setup>
import { ref } from 'vue';
import { lastDays } from './dates.js';

const habits = ref([]);
const name = ref('');
const error = ref('');
const week = lastDays(7);
let nextId = 1;

function add() {
  const clean = name.value.trim();
  if (!clean) error.value = 'Type a name for the habit.';
  else if (habits.value.some((h) => h.name.toLowerCase() === clean.toLowerCase())) error.value = 'That habit is already on the list.';
  else {
    habits.value.push({ id: nextId++, name: clean, done: [] });
    name.value = '';
    error.value = '';
  }
}

function remove(id) {
  habits.value = habits.value.filter((h) => h.id !== id);
}

function toggle(habit, key) {
  habit.done = habit.done.includes(key) ? habit.done.filter((d) => d !== key) : [...habit.done, key];
}
</script>

<template>
  <main>
    <h1>Home exercises</h1>
    <form class="new" @submit.prevent="add">
      <label for="new">New habit</label>
      <input id="new" v-model="name" autocomplete="off">
      <button>Add habit</button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="!habits.length" class="empty">No habits yet</p>
    <ul v-else aria-label="Habits" class="habits">
      <li v-for="habit in habits" :key="habit.id">
        <div class="top">
          <h2>{{ habit.name }}</h2>
          <button type="button" class="quiet" :aria-label="`Delete ${habit.name}`" @click="remove(habit.id)">Delete</button>
        </div>
        <div class="week">
          <button
            v-for="day in week"
            :key="day.key"
            type="button"
            class="day"
            :aria-label="`${habit.name} on ${day.key}`"
            :aria-pressed="habit.done.includes(day.key)"
            @click="toggle(habit, day.key)"
          >
            <small>{{ day.letter }}</small>
            {{ day.number }}
          </button>
        </div>
      </li>
    </ul>
  </main>
</template>
== wrong src/dates.js | taking the date from toISOString, which is the date in London
export const dayKey = (date) => date.toISOString().slice(0, 10);

export function lastDays(count) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setHours(12);
    date.setDate(date.getDate() - (count - 1 - i));
    return { key: dayKey(date), letter: date.toLocaleDateString('en', { weekday: 'narrow' }), number: date.getDate() };
  });
}
== why
The grid shows the **last seven days**, not Monday to Sunday. A calendar week looks tidier, but on a Monday morning it shows six empty boxes and hides yesterday's work. A rolling window always shows the days a patient can still remember. The cost is that the columns shift every day, so each one carries its weekday letter.
@end

@milestone Streaks that forgive
Write `streak(done, today)` in `src/streak.js`. `done` is a list of date keys in any order, `today` is one key, and the result is how many **ticked** days are in the current run. Show it in each habit's list item as `Streak: 3`.

Counting backwards from today:
- Today not ticked yet is not a miss. The day isn't over.
- A single missed day is skipped, and the run goes on.
- Two missed days in a row end it.
- Two forgiven misses must be at least seven days apart. A second miss closer than that ends the run. Otherwise "every other day" would look perfect.
== tests
{
const run = (done, today = '2026-03-10') => load('src/streak.js').streak(done.map((d) => '2026-' + d), today);

test('days in a row are counted, in any order', () => {
  expect(run(['03-08', '03-10', '03-09'])).toBe(3);
  expect(run([])).toBe(0);
});
test('today not ticked yet does not break the run', () => {
  expect(run(['03-09', '03-08'])).toBe(2);
});
test('one missed day is forgiven, two in a row are not', () => {
  expect(run(['03-10', '03-08', '03-07'])).toBe(3);
  expect(run(['03-10', '03-07', '03-06'])).toBe(1);
  expect(run(['03-08'])).toBe(1);
  expect(run(['03-07'])).toBe(0);
});
test('a second miss within seven days ends the run', () => {
  expect(run(['03-10', '03-08', '03-06', '03-05'])).toBe(2);
});
test('misses a week apart are both forgiven, across the end of a month', () => {
  expect(run(['03-10', '03-08', '03-07', '03-06', '03-05', '03-04', '03-03', '03-01', '02-28'])).toBe(9);
});
test('the screen shows the streak for each habit', async () => {
  const key = (ago) => {
    const d = new Date();
    d.setDate(d.getDate() - ago);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  };
  await user.type(screen.getByRole('textbox', { name: 'New habit' }), 'Walk{Enter}');
  const item = within(screen.getByRole('list', { name: 'Habits' })).getByRole('listitem');
  expect(item).toHaveTextContent('Streak: 0');
  await user.click(screen.getByRole('button', { name: `Walk on ${key(0)}` }));
  await user.click(screen.getByRole('button', { name: `Walk on ${key(2)}` }));
  expect(item).toHaveTextContent('Streak: 2');
});
}
== hint
Put the ticked days in a `Set`, then walk backwards one day at a time with a loop. Start at today if it's ticked, otherwise at yesterday.
== hint
A missed day can be forgiven only if the day before it is ticked. That one check rules out two misses in a row.
== hint
Keep `sinceForgiven`, starting at 7. Forgive when it's at least 7 and set it to 0. Add 1 for every day you step back. To get the previous key, split it into numbers and use `new Date(year, month - 1, day - 1)`.
== solve src/streak.js
import { dayKey } from './dates.js';

const before = (key) => {
  const [year, month, day] = key.split('-').map(Number);
  return dayKey(new Date(year, month - 1, day - 1));
};

export function streak(done, today) {
  const ticked = new Set(done);
  let day = ticked.has(today) ? today : before(today);
  let count = 0;
  let sinceForgiven = 7;

  for (;;) {
    if (ticked.has(day)) count++;
    else if (sinceForgiven >= 7 && ticked.has(before(day))) sinceForgiven = 0;
    else return count;
    sinceForgiven++;
    day = before(day);
  }
}
== solve src/App.vue
<script setup>
import { ref } from 'vue';
import { lastDays } from './dates.js';
import { streak } from './streak.js';

const habits = ref([]);
const name = ref('');
const error = ref('');
const week = lastDays(7);
const today = week[6].key;
let nextId = 1;

function add() {
  const clean = name.value.trim();
  if (!clean) error.value = 'Type a name for the habit.';
  else if (habits.value.some((h) => h.name.toLowerCase() === clean.toLowerCase())) error.value = 'That habit is already on the list.';
  else {
    habits.value.push({ id: nextId++, name: clean, done: [] });
    name.value = '';
    error.value = '';
  }
}

function remove(id) {
  habits.value = habits.value.filter((h) => h.id !== id);
}

function toggle(habit, key) {
  habit.done = habit.done.includes(key) ? habit.done.filter((d) => d !== key) : [...habit.done, key];
}
</script>

<template>
  <main>
    <h1>Home exercises</h1>
    <form class="new" @submit.prevent="add">
      <label for="new">New habit</label>
      <input id="new" v-model="name" autocomplete="off">
      <button>Add habit</button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="!habits.length" class="empty">No habits yet</p>
    <ul v-else aria-label="Habits" class="habits">
      <li v-for="habit in habits" :key="habit.id">
        <div class="top">
          <h2>{{ habit.name }}</h2>
          <button type="button" class="quiet" :aria-label="`Delete ${habit.name}`" @click="remove(habit.id)">Delete</button>
        </div>
        <p class="run" :style="{ '--run': streak(habit.done, today) }">Streak: {{ streak(habit.done, today) }}</p>
        <div class="week">
          <button
            v-for="day in week"
            :key="day.key"
            type="button"
            class="day"
            :aria-label="`${habit.name} on ${day.key}`"
            :aria-pressed="habit.done.includes(day.key)"
            @click="toggle(habit, day.key)"
          >
            <small>{{ day.letter }}</small>
            {{ day.number }}
          </button>
        </div>
      </li>
    </ul>
  </main>
</template>
== wrong src/streak.js | forgiving any single miss, however often they come
import { dayKey } from './dates.js';
const before = (key) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); };
export function streak(done, today) {
  const ticked = new Set(done);
  let day = ticked.has(today) ? today : before(today);
  let count = 0;
  while (ticked.has(day) || ticked.has(before(day))) {
    if (ticked.has(day)) count++;
    day = before(day);
  }
  return count;
}
== wrong src/streak.js | treating an unticked today as the one forgiven day
import { dayKey } from './dates.js';
const before = (key) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); };
export function streak(done, today) {
  const ticked = new Set(done);
  let day = today;
  let count = 0;
  let since = 7;
  for (;;) {
    if (ticked.has(day)) count++;
    else if (since >= 7 && ticked.has(before(day))) since = 0;
    else return count;
    since++;
    day = before(day);
  }
}
== why
Forgiveness is a product decision, and every version has a price. A strict streak is easy to explain and punishes one bad night. Forgiving every single gap rewards half the work as if it were all of it. One forgiven day a week sits between them, but it needs a sentence of explanation on screen. Because the rule lives in one function that takes `today` as an argument, Divya can change her mind and you can test the new rule without waiting a week.
@end

@milestone Keep it, in a composable
Move the data into `src/useHabits.js`, which exports `useHabits()`. It returns `{ habits, add, remove, toggle }`, where `habits` is a ref of habits. Each habit has a `name` and an `id` that stays unique after a reload, and `add(name)` adds one.

Every change is saved in `localStorage`, and **each call to `useHabits()` reads what's saved**, so a reload brings everything back. If the saved text is damaged (it happens: a browser extension, a half-written value), start with an empty list and don't crash.
== tests
{
const key = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const add = (name) => user.type(screen.getByRole('textbox', { name: 'New habit' }), name + '{Enter}');
const saved = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.getItem(localStorage.key(i))).join();

test('changes are saved as they happen', async () => {
  await add('Walk');
  await waitFor(() => expect(saved()).toContain('Walk'));
  expect(saved()).not.toContain(key());
  await user.click(screen.getByRole('button', { name: `Walk on ${key()}` }));
  await waitFor(() => expect(saved()).toContain(key()));
  await user.click(screen.getByRole('button', { name: 'Delete Walk' }));
  await waitFor(() => expect(saved()).not.toContain('Walk'));
});
test('a fresh start reads what was saved', async () => {
  await add('Walk');
  await user.click(screen.getByRole('button', { name: `Walk on ${key()}` }));
  await wait(50);
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    localStorage.setItem(k, localStorage.getItem(k).replace('Walk', 'Stroll'));
  }
  const { habits } = load('src/useHabits.js').useHabits();
  expect(habits.value.map((h) => h.name)).toEqual(['Stroll']);
  expect(JSON.stringify(habits.value)).toContain(key());
});
test('a new habit after reloading does not collide with a saved one', async () => {
  await add('Walk');
  await add('Ice');
  await wait(50);
  const book = load('src/useHabits.js').useHabits();
  book.add('Stretch');
  const ids = book.habits.value.map((h) => JSON.stringify(h.id));
  expect(new Set(ids).size).toBe(3);
});
test('damaged storage gives an empty list, not a crash', async () => {
  await add('Walk');
  await wait(50);
  for (let i = 0; i < localStorage.length; i++) localStorage.setItem(localStorage.key(i), '{oops');
  expect(load('src/useHabits.js').useHabits().habits.value).toEqual([]);
  for (let i = 0; i < localStorage.length; i++) localStorage.setItem(localStorage.key(i), '{"a":1}');
  expect(load('src/useHabits.js').useHabits().habits.value).toEqual([]);
});
}
== hint
A composable is an ordinary function that creates refs and returns them. Move `habits`, `add`, `remove` and `toggle` into it, and keep the typed text and the error message in the component.
== hint
`watch(habits, save, { deep: true })` also notices a change inside one habit. Without `deep`, pushing to the array goes unseen.
== hint
Wrap `JSON.parse` in `try`, check `Array.isArray`, and work out the next id from the saved ones instead of starting at 1.
== solve src/useHabits.js
import { ref, watch } from 'vue';

const KEY = 'habits';

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(data)) return [];
    return data.filter((h) => typeof h?.name === 'string' && Array.isArray(h.done));
  } catch {
    return [];
  }
}

export function useHabits() {
  const habits = ref(read());
  watch(habits, (value) => localStorage.setItem(KEY, JSON.stringify(value)), { deep: true });

  function add(name) {
    const clean = name.trim();
    if (!clean) return 'Type a name for the habit.';
    if (habits.value.some((h) => h.name.toLowerCase() === clean.toLowerCase())) return 'That habit is already on the list.';
    const id = Math.max(0, ...habits.value.map((h) => h.id)) + 1;
    habits.value.push({ id, name: clean, done: [] });
    return '';
  }

  function remove(id) {
    habits.value = habits.value.filter((h) => h.id !== id);
  }

  function toggle(id, key) {
    const habit = habits.value.find((h) => h.id === id);
    habit.done = habit.done.includes(key) ? habit.done.filter((d) => d !== key) : [...habit.done, key];
  }

  return { habits, add, remove, toggle };
}
== solve src/App.vue
<script setup>
import { ref } from 'vue';
import { lastDays } from './dates.js';
import { streak } from './streak.js';
import { useHabits } from './useHabits.js';

const { habits, add, remove, toggle } = useHabits();
const name = ref('');
const error = ref('');
const week = lastDays(7);
const today = week[6].key;

function submit() {
  error.value = add(name.value);
  if (!error.value) name.value = '';
}
</script>

<template>
  <main>
    <h1>Home exercises</h1>
    <form class="new" @submit.prevent="submit">
      <label for="new">New habit</label>
      <input id="new" v-model="name" autocomplete="off">
      <button>Add habit</button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="!habits.length" class="empty">No habits yet</p>
    <ul v-else aria-label="Habits" class="habits">
      <li v-for="habit in habits" :key="habit.id">
        <div class="top">
          <h2>{{ habit.name }}</h2>
          <button type="button" class="quiet" :aria-label="`Delete ${habit.name}`" @click="remove(habit.id)">Delete</button>
        </div>
        <p class="run" :style="{ '--run': streak(habit.done, today) }">Streak: {{ streak(habit.done, today) }}</p>
        <div class="week">
          <button
            v-for="day in week"
            :key="day.key"
            type="button"
            class="day"
            :aria-label="`${habit.name} on ${day.key}`"
            :aria-pressed="habit.done.includes(day.key)"
            @click="toggle(habit.id, day.key)"
          >
            <small>{{ day.letter }}</small>
            {{ day.number }}
          </button>
        </div>
      </li>
    </ul>
  </main>
</template>
== wrong src/useHabits.js | watching without deep, so changes inside the list are never saved
import { ref, watch } from 'vue';
export function useHabits() {
  let start = [];
  try { const d = JSON.parse(localStorage.getItem('habits') ?? '[]'); if (Array.isArray(d)) start = d; } catch {}
  const habits = ref(start);
  watch(habits, (v) => localStorage.setItem('habits', JSON.stringify(v)));
  function add(name) {
    const clean = name.trim();
    if (!clean || habits.value.some((h) => h.name.toLowerCase() === clean.toLowerCase())) return 'No';
    habits.value.push({ id: Math.max(0, ...habits.value.map((h) => h.id)) + 1, name: clean, done: [] });
    return '';
  }
  const remove = (id) => { habits.value = habits.value.filter((h) => h.id !== id); };
  const toggle = (id, key) => { const h = habits.value.find((x) => x.id === id); h.done = h.done.includes(key) ? h.done.filter((d) => d !== key) : [...h.done, key]; };
  return { habits, add, remove, toggle };
}
== wrong src/useHabits.js | reading storage once, when the file is first loaded
import { ref, watch } from 'vue';
let start = [];
try { const d = JSON.parse(localStorage.getItem('habits') ?? '[]'); if (Array.isArray(d)) start = d; } catch {}
const habits = ref(start);
watch(habits, (v) => localStorage.setItem('habits', JSON.stringify(v)), { deep: true });
export function useHabits() {
  function add(name) {
    const clean = name.trim();
    if (!clean || habits.value.some((h) => h.name.toLowerCase() === clean.toLowerCase())) return 'No';
    habits.value.push({ id: Math.max(0, ...habits.value.map((h) => h.id)) + 1, name: clean, done: [] });
    return '';
  }
  const remove = (id) => { habits.value = habits.value.filter((h) => h.id !== id); };
  const toggle = (id, key) => { const h = habits.value.find((x) => x.id === id); h.done = h.done.includes(key) ? h.done.filter((d) => d !== key) : [...h.done, key]; };
  return { habits, add, remove, toggle };
}
== why
The component now says what's on screen, and the composable says what the data does. Moving to a server later changes one file. `localStorage` is a reasonable home for this, with limits worth telling Divya: the data stays on one device, clearing the browser erases it, and nobody can restore it.
@end

@milestone The summary she asks to see
Add a section named **This week** (a `section` labelled by its heading). For every habit show `Walk: 3 of 7` with a `<progress>` named `Walk this week`, and one line for all habits together: `Overall: 4 of 14 (29%)`, rounded to a whole number. Hide the section while there are no habits.

Each habit's list item also shows its longest run ever as `Best: 5`, from `best(done)` in `src/streak.js`, using the same forgiveness rule. And it must fit a 390px phone with no sideways scrolling and day buttons at least 40px tall.
== tests
{
const key = (ago) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const add = (name) => user.type(screen.getByRole('textbox', { name: 'New habit' }), name + '{Enter}');
const tick = (name, ago) => user.click(screen.getByRole('button', { name: `${name} on ${key(ago)}` }));

test('the summary counts each habit and all of them', async () => {
  expect(screen.queryByRole('region', { name: 'This week' })).toBeNull();
  await add('Walk');
  await add('Ice');
  for (const ago of [0, 1, 2]) await tick('Walk', ago);
  await tick('Ice', 6);
  const region = screen.getByRole('region', { name: 'This week' });
  expect(region).toHaveTextContent('Walk: 3 of 7');
  expect(region).toHaveTextContent('Ice: 1 of 7');
  expect(region).toHaveTextContent('Overall: 4 of 14 (29%)');
});
test('each habit has a progress bar with the right value', async () => {
  await add('Walk');
  await tick('Walk', 0);
  await tick('Walk', 3);
  const bar = screen.getByRole('progressbar', { name: 'Walk this week' });
  expect(bar.value).toBe(2);
  expect(bar.max).toBe(7);
});
test('best finds the longest run, not the current one', () => {
  const { best } = load('src/streak.js');
  expect(best([])).toBe(0);
  expect(best(['2026-01-01', '2026-01-02', '2026-01-04', '2026-01-05', '2026-02-20'])).toBe(4);
});
test('the best run is shown on the habit', async () => {
  await add('Walk');
  await tick('Walk', 6);
  await tick('Walk', 5);
  await tick('Walk', 4);
  const item = within(screen.getByRole('list', { name: 'Habits' })).getByRole('listitem');
  expect(item).toHaveTextContent('Best: 3');
  expect(item).toHaveTextContent('Streak: 0');
});
test('it fits a small phone', async () => {
  await add('Stretch the left shoulder slowly before getting out of bed');
  await viewport(390);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
  const days = screen.getAllByRole('button').filter((b) => b.hasAttribute('aria-pressed'));
  expect(days).toHaveLength(7);
  for (const b of days) expect(rect(b).height).toBeGreaterThanOrEqual(40);
});
}
== hint
The best run is the largest `streak(done, d)` over every ticked day `d`, as if that day were today.
== hint
A `computed` for the rows keeps the counting in one place: for each habit, how many of the seven keys are in `done`.
== hint
`<section aria-labelledby="week-title">` with `<h2 id="week-title">This week</h2>` gives the region its name. `<progress :value="count" max="7" :aria-label="...">`.
== solve src/streak.js
import { dayKey } from './dates.js';

const before = (key) => {
  const [year, month, day] = key.split('-').map(Number);
  return dayKey(new Date(year, month - 1, day - 1));
};

export function streak(done, today) {
  const ticked = new Set(done);
  let day = ticked.has(today) ? today : before(today);
  let count = 0;
  let sinceForgiven = 7;

  for (;;) {
    if (ticked.has(day)) count++;
    else if (sinceForgiven >= 7 && ticked.has(before(day))) sinceForgiven = 0;
    else return count;
    sinceForgiven++;
    day = before(day);
  }
}

export const best = (done) => Math.max(0, ...done.map((day) => streak(done, day)));
== solve src/App.vue
<script setup>
import { computed, ref } from 'vue';
import { lastDays } from './dates.js';
import { best, streak } from './streak.js';
import { useHabits } from './useHabits.js';

const { habits, add, remove, toggle } = useHabits();
const name = ref('');
const error = ref('');
const week = lastDays(7);
const today = week[6].key;

const rows = computed(() =>
  habits.value.map((h) => ({ id: h.id, name: h.name, count: week.filter((d) => h.done.includes(d.key)).length })),
);
const total = computed(() => rows.value.reduce((sum, r) => sum + r.count, 0));
const percent = computed(() => Math.round((total.value / (rows.value.length * 7)) * 100));

function submit() {
  error.value = add(name.value);
  if (!error.value) name.value = '';
}
</script>

<template>
  <main>
    <h1>Home exercises</h1>
    <form class="new" @submit.prevent="submit">
      <label for="new">New habit</label>
      <input id="new" v-model="name" autocomplete="off">
      <button>Add habit</button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="!habits.length" class="empty">No habits yet</p>
    <ul v-else aria-label="Habits" class="habits">
      <li v-for="habit in habits" :key="habit.id">
        <div class="top">
          <h2>{{ habit.name }}</h2>
          <button type="button" class="quiet" :aria-label="`Delete ${habit.name}`" @click="remove(habit.id)">Delete</button>
        </div>
        <p class="run" :style="{ '--run': streak(habit.done, today) }">
          Streak: {{ streak(habit.done, today) }} <span>Best: {{ best(habit.done) }}</span>
        </p>
        <div class="week">
          <button
            v-for="day in week"
            :key="day.key"
            type="button"
            class="day"
            :aria-label="`${habit.name} on ${day.key}`"
            :aria-pressed="habit.done.includes(day.key)"
            @click="toggle(habit.id, day.key)"
          >
            <small>{{ day.letter }}</small>
            {{ day.number }}
          </button>
        </div>
      </li>
    </ul>

    <section v-if="rows.length" class="summary" aria-labelledby="week-title">
      <h2 id="week-title">This week</h2>
      <div v-for="row in rows" :key="row.id" class="bar">
        <span>{{ row.name }}: {{ row.count }} of 7</span>
        <progress :value="row.count" max="7" :aria-label="`${row.name} this week`"></progress>
      </div>
      <p class="overall">Overall: {{ total }} of {{ rows.length * 7 }} ({{ percent }}%)</p>
      <p class="hint">A streak forgives one missed day a week.</p>
    </section>
  </main>
</template>
== wrong src/streak.js | calling the current streak the best one
import { dayKey } from './dates.js';
const before = (key) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); };
export function streak(done, today) {
  const ticked = new Set(done);
  let day = ticked.has(today) ? today : before(today);
  let count = 0;
  let since = 7;
  for (;;) {
    if (ticked.has(day)) count++;
    else if (since >= 7 && ticked.has(before(day))) since = 0;
    else return count;
    since++;
    day = before(day);
  }
}
export const best = (done) => streak(done, dayKey(new Date()));
== why
Nothing in the summary is stored. It's worked out from the ticks with `computed`, so it can't disagree with the grid. The line about forgiveness is part of the design: a number that follows a hidden rule looks like a bug to the person reading it.
@end
