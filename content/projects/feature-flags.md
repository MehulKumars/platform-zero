---
kind: capstone
title: Feature flags
pitch: Turn a feature on for a few people, widen it slowly, stop it in one click, and know who did what.
line: ship
kit: fullstack
level: 3
hours: 7
skills: API design, SQLite transactions, percentage rollout, audit logs, safe interfaces
needs: ship/releasing, api/express
stretch: Separate flags for staging and production; Require a second person to approve raising past 50 percent; Give the flags an expiry date and list the stale ones
---
Kiran leads the ordering team at a pharmacy delivery company.

> Every release is all customers at once. Last month the new address screen broke for people with long society names and we took an hour to ship a fix. I want to switch things on for 5 percent, watch, then widen. If it goes wrong at 2 a.m., whoever's on call presses one button. And in the morning I want to know who pressed what.

Other teams' servers will ask your service one question: which features are on for this user? They'll ask it often, and they must get the same answer for the same person every time.

There's no login yet. Until there is, whoever changes something sends their name in an `x-actor` header. That's a label, not proof, and Kiran knows it.

The look of the page you'll build at the end is done for you in `src/style.css`.

@start
== file server/index.js
import express from 'express';

const app = express();
app.use(express.json());

app.listen(3000);
== file src/App.jsx
export default function App() {
  return (
    <main>
      <h1>Feature flags</h1>
    </main>
  );
}
== file src/style.css
:root {
  color-scheme: light dark;
  --bg: light-dark(#edf0f3, #0f1216);
  --card: light-dark(#ffffff, #181d23);
  --ink: light-dark(#111820, #e5eaf0);
  --muted: light-dark(#515e6b, #9daab7);
  --line: light-dark(#d9dfe6, #2c343d);
  --accent: light-dark(#0a62c6, #76b5ff);
  --accent-ink: light-dark(#ffffff, #071c36);
  --on: light-dark(#11784a, #4fd193);
  --off: light-dark(#76828e, #66727f);
  --bad: light-dark(#b32318, #ff9b90);
  --mono: ui-monospace, 'Cascadia Mono', Menlo, monospace;
  --ease: cubic-bezier(0.3, 0.7, 0.2, 1);
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 0.875rem/1.45 system-ui, sans-serif; }
main { max-width: 70rem; margin: 0 auto; padding: 1.25rem 1rem 2.5rem; }
h1 { margin: 0; font-size: 1.35rem; letter-spacing: -0.01em; }
input, button { font: inherit; color: inherit; min-height: 2.1rem; border: 1px solid var(--line); border-radius: 6px; background: var(--card); padding: 0.25rem 0.65rem; max-width: 100%; }
input:not([type]) { border-color: light-dark(#8b96a2, #56616d); }
input[type='number'] { width: 4.25rem; border-color: light-dark(#8b96a2, #56616d); font-variant-numeric: tabular-nums; }
button { cursor: pointer; font-weight: 500; transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.15s ease; }
button:hover { border-color: var(--off); background: light-dark(#f1f4f7, #232a32); }
button:active { transform: scale(0.97); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
label { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; color: var(--muted); }
label input { color: var(--ink); }

/* A crisp switch for a checkbox with role="switch" */
input[role='switch'] { appearance: none; position: relative; flex: none; width: 2.6rem; height: 1.5rem; min-height: 0; margin: 0; padding: 0; border: 0; border-radius: 1rem; background: var(--off); cursor: pointer; transition: background-color 0.2s ease; }
input[role='switch']::before { content: ''; position: absolute; top: 3px; left: 3px; width: 1.125rem; height: 1.125rem; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px #0006; transition: translate 0.2s var(--ease); }
input[role='switch']:checked { background: var(--on); }
input[role='switch']:checked::before { translate: 1.1rem; }
input[role='switch']:disabled { opacity: 0.45; cursor: not-allowed; }
input[type='range'] { appearance: none; width: 100%; height: 1.5rem; min-height: 0; margin: 0; padding: 0; border: 0; background: transparent; cursor: pointer; }
input[type='range']::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: linear-gradient(90deg, var(--accent) var(--at, 0%), var(--line) 0); }
input[type='range']::-webkit-slider-thumb { appearance: none; width: 1.1rem; height: 1.1rem; margin-top: calc(2px - 0.55rem); border: 2px solid var(--accent); border-radius: 50%; background: var(--card); transition: scale 0.15s ease; }
input[type='range']:hover::-webkit-slider-thumb { scale: 1.2; }

/* .bar: the title and your name. .create: the form for a new flag. */
.bar, .create, .row { display: flex; flex-wrap: wrap; gap: 0.6rem 1rem; align-items: center; }
.bar { justify-content: space-between; }
.create { margin-top: 0.9rem; }
.create button, .primary { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.create button:hover, .primary:hover { background: light-dark(#084f9f, #9dcbff); border-color: transparent; }
.row { margin-top: 0.5rem; }
.muted { color: var(--muted); margin: 0; }
.error { color: var(--bad); }
.danger { border-color: color-mix(in srgb, var(--bad) 45%, transparent); color: var(--bad); }
.danger:hover { border-color: var(--bad); background: color-mix(in srgb, var(--bad) 10%, transparent); }

/* .flags: one panel, a .killed item is marked down its side */
.flags { container-type: inline-size; list-style: none; margin: 0.9rem 0 0; padding: 0; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
.flags:empty { display: none; }
.flags > li { display: grid; gap: 0.6rem 1.5rem; padding: 0.9rem 1rem; overflow-wrap: anywhere; }
.flags > li + li { border-top: 1px solid var(--line); }
.flags > li.killed { box-shadow: inset 4px 0 0 var(--bad); background: color-mix(in srgb, var(--bad) 5%, transparent); }
.flags h2 { margin: 0; font: 600 0.9375rem/1.5 var(--mono); }
/* .name: the switch beside the key and description */
.name { display: flex; gap: 0.75rem; align-items: start; min-width: 0; }
.name input { margin-top: 0.15rem; }
.badge { display: inline-block; margin-top: 0.25rem; padding: 0 0.45rem; border-radius: 4px; background: var(--bad); color: light-dark(#fff, #2d0c08); font-size: 0.8125rem; font-weight: 700; }
/* .rollout: slider, number and Save, then .people and .share */
.rollout { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 0.35rem 0.5rem; align-content: start; }
.rollout .people, .rollout .share { grid-column: 1 / -1; }
.share { color: var(--muted); font-size: 0.8125rem; font-variant-numeric: tabular-nums; }
/* .people: 100 <i> dots. .in have it now, .add would get it after saving, .drop would lose it. */
.people { display: grid; grid-auto-flow: column; grid-template-rows: repeat(2, auto); grid-template-columns: repeat(50, minmax(0, 1fr)); gap: 2px; }
.people i { aspect-ratio: 1; border-radius: 50%; background: var(--line); transition: background-color 0.2s ease, box-shadow 0.2s ease; }
.people .in { background: var(--on); }
.people .add { background: var(--accent); }
.people .drop { background: transparent; box-shadow: inset 0 0 0 1.5px var(--on); }
.actions { display: flex; gap: 0.4rem; align-items: start; }
.actions button[aria-expanded='true'] { background: light-dark(#e4ebf3, #27313c); border-color: var(--off); }
.confirm, .history { grid-column: 1 / -1; margin-top: 0; }
/* .history: a quiet timeline */
.history { list-style: none; margin-bottom: 0; margin-left: 0.3rem; padding: 0; }
.history li { position: relative; display: flex; flex-wrap: wrap; gap: 0 0.5rem; padding: 0.2rem 0 0.2rem 1.25rem; border-left: 1px solid var(--line); color: var(--muted); }
.history li::before { content: ''; position: absolute; left: -4.5px; top: 0.6rem; width: 8px; height: 8px; border-radius: 50%; background: var(--off); }
.history li[data-action='kill']::before { background: var(--bad); }
.history li[data-action='revive']::before { background: var(--on); }
.history b { color: var(--ink); font-weight: 600; }
.history time { margin-left: auto; font-variant-numeric: tabular-nums; }

@media (max-width: 34rem) {
  .create label { display: grid; gap: 0.2rem; width: 100%; }
}
@container (min-width: 46rem) {
  .flags > li { grid-template-columns: minmax(0, 17rem) minmax(0, 1fr) 9rem; }
  .actions { justify-content: end; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; animation: none !important; }
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Flags in a database
Store flags in SQLite. A flag looks like this:

`{"key":"new-address-form","description":"...","on":false,"percent":0,"allow":[]}`

- `GET /api/flags` lists them, sorted by key.
- `POST /api/flags` takes `key` and `description` and replies `201` with the new flag, off, at 0. A key is 1 to 40 small letters, digits or dashes. Bad input gets `422`, a key that exists gets `409`.
- `PATCH /api/flags/:key` changes any of `on` (true or false), `percent` (a whole number from 0 to 100) and `allow` (a list of user ids). `404` for an unknown key. `422` for a bad value, an unknown field or an empty change, and then nothing changes.

The checks send `x-actor` with every change. You'll use it soon.
== tests
{
const as = { 'x-actor': 'kiran' };
const make = (key, description = 'A test flag') => api.post('/api/flags', { key, description }, as);
const change = (key, body) => api.patch('/api/flags/' + key, body, as);
const flags = async () => (await api.get('/api/flags')).data;
const evaluate = async (user) => (await api.get('/api/evaluate?user=' + encodeURIComponent(user))).data.flags;
const onFor = async (key, count = 200) => {
  const got = [];
  for (let i = 0; i < count; i++) if ((await evaluate('user' + i))[key]) got.push(i);
  return got;
};
const historyOf = async (key) => (await api.get(`/api/flags/${key}/history`)).data;

test('a new flag starts off, at zero', async () => {
  const r = await make('new-address-form', 'Shorter address form');
  expect(r.status).toBe(201);
  expect(r.data).toMatchObject({ key: 'new-address-form', description: 'Shorter address form', on: false, percent: 0, allow: [] });
  await make('cash-on-delivery');
  expect((await flags()).map((f) => f.key)).toEqual(['cash-on-delivery', 'new-address-form']);
});
test('bad keys and repeats are refused', async () => {
  for (const key of ['', 'Has Spaces', 'x'.repeat(41), undefined]) expect((await make(key)).status).toBe(422);
  expect((await api.post('/api/flags', { key: 'ok' }, as)).status).toBe(422);
  await make('ok');
  expect((await make('ok')).status).toBe(409);
});
test('a flag can be changed and the change is stored', async () => {
  await make('a');
  const r = await change('a', { on: true, percent: 25, allow: ['meera'] });
  expect(r.status).toBe(200);
  expect((await flags())[0]).toMatchObject({ on: true, percent: 25, allow: ['meera'] });
  await change('a', { percent: 30 });
  expect((await flags())[0]).toMatchObject({ on: true, percent: 30, allow: ['meera'] });
});
test('bad changes are refused and nothing moves', async () => {
  await make('a');
  for (const body of [{ percent: 101 }, { percent: 2.5 }, { percent: '10' }, { on: 'yes' }, { allow: 'meera' }, { key: 'b' }, {}, { percent: 10, on: 1 }]) {
    expect((await change('a', body)).status, JSON.stringify(body) + ' should get 422').toBe(422);
  }
  expect((await flags())[0]).toMatchObject({ key: 'a', on: false, percent: 0 });
  expect((await change('nope', { on: true })).status).toBe(404);
});
}
== hint
SQLite has no true and false, so store `0` or `1` and turn it back into a boolean on the way out. Store the `allow` list as JSON text.
== hint
Write one function that checks a change: for each field, is it one you know, and is its value right? Check everything before writing anything.
== hint
Column names like `on` are SQL keywords. Call the column `enabled` and translate.
== solve server/index.js
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('flags.db');
db.exec(`
  create table if not exists flags (
    key text primary key,
    description text not null,
    enabled integer not null default 0,
    percent integer not null default 0,
    allow text not null default '[]'
  );
`);

const app = express();
app.use(express.json());

const toFlag = (row) => ({
  key: row.key,
  description: row.description,
  on: row.enabled === 1,
  percent: row.percent,
  allow: JSON.parse(row.allow),
});
const getFlag = (key) => {
  const row = db.prepare('select * from flags where key = ?').get(key);
  return row && toFlag(row);
};
const allFlags = () => db.prepare('select * from flags order by key').all().map(toFlag);

app.get('/api/flags', (req, res) => res.json(allFlags()));

app.post('/api/flags', (req, res) => {
  const { key, description } = req.body ?? {};
  if (typeof key !== 'string' || !/^[a-z0-9-]{1,40}$/.test(key) || typeof description !== 'string' || !description.trim()) {
    return res.status(422).json({ error: 'A key in small letters, digits and dashes, and a description.' });
  }
  if (getFlag(key)) return res.status(409).json({ error: 'That key is taken.' });
  db.prepare('insert into flags (key, description) values (?, ?)').run(key, description.trim());
  res.status(201).json(getFlag(key));
});

function problem(body) {
  const allowed = {
    on: (v) => typeof v === 'boolean',
    percent: (v) => Number.isInteger(v) && v >= 0 && v <= 100,
    allow: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  };
  const fields = Object.entries(body ?? {});
  if (!fields.length) return 'Nothing to change.';
  const bad = fields.find(([name, value]) => !Object.hasOwn(allowed, name) || !allowed[name](value));
  return bad ? `Bad value for ${bad[0]}.` : '';
}

app.patch('/api/flags/:key', (req, res) => {
  const before = getFlag(req.params.key);
  if (!before) return res.status(404).json({ error: 'No such flag.' });
  const error = problem(req.body);
  if (error) return res.status(422).json({ error });
  const next = { ...before, ...req.body };
  db.prepare('update flags set enabled = ?, percent = ?, allow = ? where key = ?')
    .run(next.on ? 1 : 0, next.percent, JSON.stringify(next.allow), before.key);
  res.json(getFlag(before.key));
});

app.listen(3000);
== wrong server/index.js | applying the good fields before noticing the bad one
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('flags.db');
db.exec(`
  create table if not exists flags (
    key text primary key,
    description text not null,
    enabled integer not null default 0,
    percent integer not null default 0,
    allow text not null default '[]'
  );
`);

const app = express();
app.use(express.json());

const toFlag = (row) => ({
  key: row.key,
  description: row.description,
  on: row.enabled === 1,
  percent: row.percent,
  allow: JSON.parse(row.allow),
});
const getFlag = (key) => {
  const row = db.prepare('select * from flags where key = ?').get(key);
  return row && toFlag(row);
};
const allFlags = () => db.prepare('select * from flags order by key').all().map(toFlag);

app.get('/api/flags', (req, res) => res.json(allFlags()));

app.post('/api/flags', (req, res) => {
  const { key, description } = req.body ?? {};
  if (typeof key !== 'string' || !/^[a-z0-9-]{1,40}$/.test(key) || typeof description !== 'string' || !description.trim()) {
    return res.status(422).json({ error: 'A key in small letters, digits and dashes, and a description.' });
  }
  if (getFlag(key)) return res.status(409).json({ error: 'That key is taken.' });
  db.prepare('insert into flags (key, description) values (?, ?)').run(key, description.trim());
  res.status(201).json(getFlag(key));
});

function problem(body) {
  const allowed = {
    on: (v) => typeof v === 'boolean',
    percent: (v) => Number.isInteger(v) && v >= 0 && v <= 100,
    allow: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  };
  const fields = Object.entries(body ?? {});
  if (!fields.length) return 'Nothing to change.';
  const bad = fields.find(([name, value]) => !Object.hasOwn(allowed, name) || !allowed[name](value));
  return bad ? `Bad value for ${bad[0]}.` : '';
}

app.patch('/api/flags/:key', (req, res) => {
  const before = getFlag(req.params.key);
  if (!before) return res.status(404).json({ error: 'No such flag.' });
  if ('percent' in req.body && !problem({ percent: req.body.percent })) db.prepare('update flags set percent = ? where key = ?').run(req.body.percent, before.key);
  const error = problem(req.body);
  if (error) return res.status(422).json({ error });
  const next = { ...before, ...req.body };
  db.prepare('update flags set enabled = ?, percent = ?, allow = ? where key = ?')
    .run(next.on ? 1 : 0, next.percent, JSON.stringify(next.allow), before.key);
  res.json(getFlag(before.key));
});

app.listen(3000);
== why
Every field is checked before any is written, and unknown fields are refused rather than ignored. Someone who sends `precent: 50` should hear about the typo, not believe the rollout has started.
@end

@milestone Who gets it
`GET /api/evaluate?user=...` replies `{"flags":{"new-address-form":true,...}}`, one entry per flag. Without a user, reply `422`.

A flag that's off is false for everyone. When it's on, people in `allow` get it, and so do `percent` of all users. The same user always gets the same answer. Raising the percentage removes nobody, and different flags pick different people.
== tests
{
const as = { 'x-actor': 'kiran' };
const make = (key, description = 'A test flag') => api.post('/api/flags', { key, description }, as);
const change = (key, body) => api.patch('/api/flags/' + key, body, as);
const flags = async () => (await api.get('/api/flags')).data;
const evaluate = async (user) => (await api.get('/api/evaluate?user=' + encodeURIComponent(user))).data.flags;
const onFor = async (key, count = 200) => {
  const got = [];
  for (let i = 0; i < count; i++) if ((await evaluate('user' + i))[key]) got.push(i);
  return got;
};
const historyOf = async (key) => (await api.get(`/api/flags/${key}/history`)).data;

test('off means off, and the allow list works when on', async () => {
  await make('a');
  await change('a', { allow: ['meera'], percent: 100 });
  expect((await evaluate('meera')).a).toBe(false);
  await change('a', { on: true, percent: 0 });
  expect((await evaluate('meera')).a).toBe(true);
  expect((await evaluate('sam')).a).toBe(false);
});
test('about a fifth get a flag at 20 percent, and always the same ones', async () => {
  await make('a');
  await change('a', { on: true, percent: 20 });
  const first = await onFor('a');
  expect(first.length).toBeGreaterThan(20);
  expect(first.length).toBeLessThan(65);
  expect(await onFor('a')).toEqual(first);
});
test('widening keeps everyone who had it', async () => {
  await make('a');
  await change('a', { on: true, percent: 20 });
  const small = await onFor('a');
  await change('a', { percent: 60 });
  const big = await onFor('a');
  expect(small.every((i) => big.includes(i))).toBe(true);
  expect(big.length).toBeGreaterThan(small.length);
});
test('two flags pick different people', async () => {
  await make('alpha');
  await make('beta');
  await change('alpha', { on: true, percent: 50 });
  await change('beta', { on: true, percent: 50 });
  let differ = 0;
  for (let i = 0; i < 100; i++) {
    const f = await evaluate('user' + i);
    if (f.alpha !== f.beta) differ++;
  }
  expect(differ).toBeGreaterThan(20);
});
test('a user is required', async () => {
  expect((await api.get('/api/evaluate')).status).toBe(422);
});
}
== hint
You need a number from 0 to 99 that's fixed for each pair of flag and user. The user gets the flag when that number is below the percentage.
== hint
Hash the flag key and the user id together, then turn part of the hash into a number: `parseInt(hex.slice(0, 8), 16) % 100`.
== hint
Put the decision in its own file, so it can be tested and read without the server around it.
== solve server/rollout.js
import { createHash } from 'node:crypto';

export function bucket(flag, user) {
  const digest = createHash('sha256').update(`${flag}:${user}`).digest('hex');
  return parseInt(digest.slice(0, 8), 16) % 100;
}

export function isOn(flag, user) {
  if (!flag.on) return false;
  return flag.allow.includes(user) || bucket(flag.key, user) < flag.percent;
}
== solve server/index.js
import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { isOn } from './rollout.js';

const db = new DatabaseSync('flags.db');
db.exec(`
  create table if not exists flags (
    key text primary key,
    description text not null,
    enabled integer not null default 0,
    percent integer not null default 0,
    allow text not null default '[]'
  );
`);

const app = express();
app.use(express.json());

const toFlag = (row) => ({
  key: row.key,
  description: row.description,
  on: row.enabled === 1,
  percent: row.percent,
  allow: JSON.parse(row.allow),
});
const getFlag = (key) => {
  const row = db.prepare('select * from flags where key = ?').get(key);
  return row && toFlag(row);
};
const allFlags = () => db.prepare('select * from flags order by key').all().map(toFlag);

app.get('/api/flags', (req, res) => res.json(allFlags()));

app.post('/api/flags', (req, res) => {
  const { key, description } = req.body ?? {};
  if (typeof key !== 'string' || !/^[a-z0-9-]{1,40}$/.test(key) || typeof description !== 'string' || !description.trim()) {
    return res.status(422).json({ error: 'A key in small letters, digits and dashes, and a description.' });
  }
  if (getFlag(key)) return res.status(409).json({ error: 'That key is taken.' });
  db.prepare('insert into flags (key, description) values (?, ?)').run(key, description.trim());
  res.status(201).json(getFlag(key));
});

function problem(body) {
  const allowed = {
    on: (v) => typeof v === 'boolean',
    percent: (v) => Number.isInteger(v) && v >= 0 && v <= 100,
    allow: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  };
  const fields = Object.entries(body ?? {});
  if (!fields.length) return 'Nothing to change.';
  const bad = fields.find(([name, value]) => !Object.hasOwn(allowed, name) || !allowed[name](value));
  return bad ? `Bad value for ${bad[0]}.` : '';
}

app.patch('/api/flags/:key', (req, res) => {
  const before = getFlag(req.params.key);
  if (!before) return res.status(404).json({ error: 'No such flag.' });
  const error = problem(req.body);
  if (error) return res.status(422).json({ error });
  const next = { ...before, ...req.body };
  db.prepare('update flags set enabled = ?, percent = ?, allow = ? where key = ?')
    .run(next.on ? 1 : 0, next.percent, JSON.stringify(next.allow), before.key);
  res.json(getFlag(before.key));
});

app.get('/api/evaluate', (req, res) => {
  const user = String(req.query.user ?? '');
  if (!user) return res.status(422).json({ error: 'Which user?' });
  res.set('Cache-Control', 'no-store');
  res.json({ flags: Object.fromEntries(allFlags().map((f) => [f.key, isOn(f, user)])) });
});

app.listen(3000);
== wrong server/rollout.js | rolling the dice on every request
import { createHash } from 'node:crypto';

export function bucket(flag, user) {
  const digest = createHash('sha256').update(`${flag}:${user}`).digest('hex');
  return parseInt(digest.slice(0, 8), 16) % 100;
}

export function isOn(flag, user) {
  if (!flag.on) return false;
  return flag.allow.includes(user) || Math.random() * 100 < flag.percent;
}
== wrong server/rollout.js | hashing the user alone, so the same people try every new feature
import { createHash } from 'node:crypto';

export function bucket(flag, user) {
  const digest = createHash('sha256').update(user).digest('hex');
  return parseInt(digest.slice(0, 8), 16) % 100;
}

export function isOn(flag, user) {
  if (!flag.on) return false;
  return flag.allow.includes(user) || bucket(flag.key, user) < flag.percent;
}
== why
Nothing is stored per user. The answer is recalculated from the key and the id, so it's the same on every server and after every restart, and ten million users cost no rows. The price: you can't take one person out of a rollout. That needs a block list, which this service doesn't have.
@end

@milestone Who changed what
Record every change in a table called `audit`. A change without an `x-actor` header now gets `401` and changes nothing.

`GET /api/flags/:key/history` replies newest first with `actor`, `action` (`create` or `update`), `before` and `after` (each `{on, percent, allow}`, and `before` is `null` for `create`) and `at`. A change that changes nothing isn't recorded.

The flag and its record must be saved **together**: if writing the record fails, the flag stays as it was and the reply is an error.
== tests
{
const as = { 'x-actor': 'kiran' };
const make = (key, description = 'A test flag') => api.post('/api/flags', { key, description }, as);
const change = (key, body) => api.patch('/api/flags/' + key, body, as);
const flags = async () => (await api.get('/api/flags')).data;
const evaluate = async (user) => (await api.get('/api/evaluate?user=' + encodeURIComponent(user))).data.flags;
const onFor = async (key, count = 200) => {
  const got = [];
  for (let i = 0; i < count; i++) if ((await evaluate('user' + i))[key]) got.push(i);
  return got;
};
const historyOf = async (key) => (await api.get(`/api/flags/${key}/history`)).data;

test('a change without a name is refused', async () => {
  expect((await api.post('/api/flags', { key: 'a', description: 'x' })).status).toBe(401);
  await make('a');
  expect((await api.patch('/api/flags/a', { on: true })).status).toBe(401);
  expect((await flags())[0].on).toBe(false);
});
test('history says who, what, before and after, newest first', async () => {
  await make('a');
  await api.patch('/api/flags/a', { on: true, percent: 5 }, { 'x-actor': 'dev' });
  const [latest, first] = await historyOf('a');
  expect(latest).toMatchObject({ actor: 'dev', action: 'update' });
  expect(latest.before).toMatchObject({ on: false, percent: 0 });
  expect(latest.after).toMatchObject({ on: true, percent: 5 });
  expect(Number.isNaN(Date.parse(latest.at))).toBe(false);
  expect(first).toMatchObject({ actor: 'kiran', action: 'create', before: null });
});
test('a change that changes nothing is not recorded', async () => {
  await make('a');
  await change('a', { percent: 0 });
  expect(await historyOf('a')).toHaveLength(1);
});
test('if the record cannot be written, the flag does not change', async () => {
  await make('a');
  db("create trigger no_audit before insert on audit begin select raise(abort, 'disk full'); end");
  expect((await change('a', { on: true })).status).toBeGreaterThanOrEqual(500);
  expect((await flags())[0].on).toBe(false);
  expect((await make('b')).status).toBeGreaterThanOrEqual(500);
  expect((await flags()).map((f) => f.key)).toEqual(['a']);
});
}
== hint
Read the flag before changing it: that's your `before`. A small middleware can check the header for every route that writes.
== hint
`db.exec('begin')`, then both writes, then `db.exec('commit')`. In a `catch`, `db.exec('rollback')` and throw the error again.
== hint
Newest first is `order by id desc`. Times can tie, ids can't.
== solve server/index.js
import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { isOn } from './rollout.js';

const db = new DatabaseSync('flags.db');
db.exec(`
  create table if not exists flags (
    key text primary key,
    description text not null,
    enabled integer not null default 0,
    percent integer not null default 0,
    allow text not null default '[]'
  );
  create table if not exists audit (
    id integer primary key,
    flag text not null,
    actor text not null,
    action text not null,
    before text,
    after text not null,
    at text not null
  );
`);

const app = express();
app.use(express.json());

const toFlag = (row) => ({
  key: row.key,
  description: row.description,
  on: row.enabled === 1,
  percent: row.percent,
  allow: JSON.parse(row.allow),
});
const getFlag = (key) => {
  const row = db.prepare('select * from flags where key = ?').get(key);
  return row && toFlag(row);
};
const allFlags = () => db.prepare('select * from flags order by key').all().map(toFlag);

const state = ({ on, percent, allow }) => ({ on, percent, allow });

function record(flag, actor, action, before, after) {
  db.prepare('insert into audit (flag, actor, action, before, after, at) values (?, ?, ?, ?, ?, ?)')
    .run(flag, actor, action, before && JSON.stringify(state(before)), JSON.stringify(state(after)), new Date().toISOString());
}

/** The change and its log entry happen together, or not at all. */
function together(work) {
  db.exec('begin');
  try {
    const result = work();
    db.exec('commit');
    return result;
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
}

function actor(req, res, next) {
  req.actor = String(req.get('x-actor') ?? '').trim();
  if (!req.actor) return res.status(401).json({ error: 'Say who you are first.' });
  next();
}

app.get('/api/flags', (req, res) => res.json(allFlags()));

app.post('/api/flags', actor, (req, res) => {
  const { key, description } = req.body ?? {};
  if (typeof key !== 'string' || !/^[a-z0-9-]{1,40}$/.test(key) || typeof description !== 'string' || !description.trim()) {
    return res.status(422).json({ error: 'A key in small letters, digits and dashes, and a description.' });
  }
  if (getFlag(key)) return res.status(409).json({ error: 'That key is taken.' });
  together(() => {
    db.prepare('insert into flags (key, description) values (?, ?)').run(key, description.trim());
    record(key, req.actor, 'create', null, getFlag(key));
  });
  res.status(201).json(getFlag(key));
});

function problem(body) {
  const allowed = {
    on: (v) => typeof v === 'boolean',
    percent: (v) => Number.isInteger(v) && v >= 0 && v <= 100,
    allow: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  };
  const fields = Object.entries(body ?? {});
  if (!fields.length) return 'Nothing to change.';
  const bad = fields.find(([name, value]) => !Object.hasOwn(allowed, name) || !allowed[name](value));
  return bad ? `Bad value for ${bad[0]}.` : '';
}

app.patch('/api/flags/:key', actor, (req, res) => {
  const before = getFlag(req.params.key);
  if (!before) return res.status(404).json({ error: 'No such flag.' });
  const error = problem(req.body);
  if (error) return res.status(422).json({ error });
  const next = { ...before, ...req.body };
  if (JSON.stringify(state(next)) !== JSON.stringify(state(before))) {
    together(() => {
      db.prepare('update flags set enabled = ?, percent = ?, allow = ? where key = ?')
        .run(next.on ? 1 : 0, next.percent, JSON.stringify(next.allow), before.key);
      record(before.key, req.actor, 'update', before, next);
    });
  }
  res.json(getFlag(before.key));
});

app.get('/api/evaluate', (req, res) => {
  const user = String(req.query.user ?? '');
  if (!user) return res.status(422).json({ error: 'Which user?' });
  res.set('Cache-Control', 'no-store');
  res.json({ flags: Object.fromEntries(allFlags().map((f) => [f.key, isOn(f, user)])) });
});

app.get('/api/flags/:key/history', (req, res) => {
  if (!getFlag(req.params.key)) return res.status(404).json({ error: 'No such flag.' });
  const rows = db.prepare('select actor, action, before, after, at from audit where flag = ? order by id desc').all(req.params.key);
  res.json(rows.map((r) => ({ ...r, before: r.before && JSON.parse(r.before), after: JSON.parse(r.after) })));
});

app.listen(3000);
== wrong server/index.js | two separate writes, so a failed record leaves a silent change
import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { isOn } from './rollout.js';

const db = new DatabaseSync('flags.db');
db.exec(`
  create table if not exists flags (
    key text primary key,
    description text not null,
    enabled integer not null default 0,
    percent integer not null default 0,
    allow text not null default '[]'
  );
  create table if not exists audit (
    id integer primary key,
    flag text not null,
    actor text not null,
    action text not null,
    before text,
    after text not null,
    at text not null
  );
`);

const app = express();
app.use(express.json());

const toFlag = (row) => ({
  key: row.key,
  description: row.description,
  on: row.enabled === 1,
  percent: row.percent,
  allow: JSON.parse(row.allow),
});
const getFlag = (key) => {
  const row = db.prepare('select * from flags where key = ?').get(key);
  return row && toFlag(row);
};
const allFlags = () => db.prepare('select * from flags order by key').all().map(toFlag);

const state = ({ on, percent, allow }) => ({ on, percent, allow });

function record(flag, actor, action, before, after) {
  db.prepare('insert into audit (flag, actor, action, before, after, at) values (?, ?, ?, ?, ?, ?)')
    .run(flag, actor, action, before && JSON.stringify(state(before)), JSON.stringify(state(after)), new Date().toISOString());
}

/** The change and its log entry happen together, or not at all. */
const together = (work) => work();

function actor(req, res, next) {
  req.actor = String(req.get('x-actor') ?? '').trim();
  if (!req.actor) return res.status(401).json({ error: 'Say who you are first.' });
  next();
}

app.get('/api/flags', (req, res) => res.json(allFlags()));

app.post('/api/flags', actor, (req, res) => {
  const { key, description } = req.body ?? {};
  if (typeof key !== 'string' || !/^[a-z0-9-]{1,40}$/.test(key) || typeof description !== 'string' || !description.trim()) {
    return res.status(422).json({ error: 'A key in small letters, digits and dashes, and a description.' });
  }
  if (getFlag(key)) return res.status(409).json({ error: 'That key is taken.' });
  together(() => {
    db.prepare('insert into flags (key, description) values (?, ?)').run(key, description.trim());
    record(key, req.actor, 'create', null, getFlag(key));
  });
  res.status(201).json(getFlag(key));
});

function problem(body) {
  const allowed = {
    on: (v) => typeof v === 'boolean',
    percent: (v) => Number.isInteger(v) && v >= 0 && v <= 100,
    allow: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  };
  const fields = Object.entries(body ?? {});
  if (!fields.length) return 'Nothing to change.';
  const bad = fields.find(([name, value]) => !Object.hasOwn(allowed, name) || !allowed[name](value));
  return bad ? `Bad value for ${bad[0]}.` : '';
}

app.patch('/api/flags/:key', actor, (req, res) => {
  const before = getFlag(req.params.key);
  if (!before) return res.status(404).json({ error: 'No such flag.' });
  const error = problem(req.body);
  if (error) return res.status(422).json({ error });
  const next = { ...before, ...req.body };
  if (JSON.stringify(state(next)) !== JSON.stringify(state(before))) {
    together(() => {
      db.prepare('update flags set enabled = ?, percent = ?, allow = ? where key = ?')
        .run(next.on ? 1 : 0, next.percent, JSON.stringify(next.allow), before.key);
      record(before.key, req.actor, 'update', before, next);
    });
  }
  res.json(getFlag(before.key));
});

app.get('/api/evaluate', (req, res) => {
  const user = String(req.query.user ?? '');
  if (!user) return res.status(422).json({ error: 'Which user?' });
  res.set('Cache-Control', 'no-store');
  res.json({ flags: Object.fromEntries(allFlags().map((f) => [f.key, isOn(f, user)])) });
});

app.get('/api/flags/:key/history', (req, res) => {
  if (!getFlag(req.params.key)) return res.status(404).json({ error: 'No such flag.' });
  const rows = db.prepare('select actor, action, before, after, at from audit where flag = ? order by id desc').all(req.params.key);
  res.json(rows.map((r) => ({ ...r, before: r.before && JSON.parse(r.before), after: JSON.parse(r.after) })));
});

app.listen(3000);
== why
A change with no record is the one you'll be asked about. A transaction makes the pair all or nothing. The cost is that a broken log blocks changes, including turning something off. The kill switch you build next writes a record too, so a real team would plan what to do when the log is full or locked.
@end

@milestone The kill switch
- `POST /api/flags/:key/kill` with `{"reason":"..."}` switches the flag off and marks it `killed`.
- A killed flag can't be switched on with `PATCH`: that gets `409`. Other fields may still change.
- `POST /api/flags/:key/revive` with a reason removes the mark. The flag stays off until someone switches it on.
- Both need `x-actor` and a non-blank reason (`422`), and are recorded with action `kill` or `revive` and the `reason`. Killing a killed flag again succeeds and records nothing.

Flags now include `"killed": false`. Answers from `/api/evaluate` carry `Cache-Control: no-store`.
== tests
{
const as = { 'x-actor': 'kiran' };
const make = (key, description = 'A test flag') => api.post('/api/flags', { key, description }, as);
const change = (key, body) => api.patch('/api/flags/' + key, body, as);
const flags = async () => (await api.get('/api/flags')).data;
const evaluate = async (user) => (await api.get('/api/evaluate?user=' + encodeURIComponent(user))).data.flags;
const onFor = async (key, count = 200) => {
  const got = [];
  for (let i = 0; i < count; i++) if ((await evaluate('user' + i))[key]) got.push(i);
  return got;
};
const historyOf = async (key) => (await api.get(`/api/flags/${key}/history`)).data;

const kill = (key, reason = 'payments failing') => api.post(`/api/flags/${key}/kill`, { reason }, as);
const revive = (key, reason = 'fixed') => api.post(`/api/flags/${key}/revive`, { reason }, as);
const live = async () => {
  await make('a');
  await change('a', { on: true, percent: 100, allow: ['meera'] });
};

test('killing turns it off for everyone, the allow list too', async () => {
  await live();
  expect((await kill('a')).data).toMatchObject({ on: false, killed: true });
  expect((await evaluate('meera')).a).toBe(false);
  expect((await evaluate('sam')).a).toBe(false);
});
test('a killed flag cannot be switched on by an ordinary change', async () => {
  await live();
  await kill('a');
  expect((await change('a', { on: true })).status).toBe(409);
  expect((await change('a', { percent: 5 })).status).toBe(200);
  expect((await evaluate('meera')).a).toBe(false);
});
test('reviving allows it again, but does not switch it on', async () => {
  await live();
  await kill('a');
  expect((await revive('a')).data).toMatchObject({ on: false, killed: false });
  expect((await change('a', { on: true })).status).toBe(200);
  expect((await evaluate('meera')).a).toBe(true);
});
test('a reason and a name are needed, and both are recorded', async () => {
  await live();
  expect((await kill('a', '  ')).status).toBe(422);
  expect((await api.post('/api/flags/a/kill', { reason: 'x' })).status).toBe(401);
  await kill('a');
  await kill('a', 'again');
  const history = await historyOf('a');
  expect(history[0]).toMatchObject({ actor: 'kiran', action: 'kill', reason: 'payments failing' });
  expect(history.filter((h) => h.action === 'kill')).toHaveLength(1);
});
test('answers are not to be cached', async () => {
  await live();
  expect((await api.get('/api/evaluate?user=x')).headers['cache-control']).toContain('no-store');
});
}
== hint
`killed` is one more column. Check it in the `PATCH` route when the change asks for `on: true`.
== hint
Kill and revive share almost everything: find the flag, require a reason, change and record together. One function can build both handlers.
== hint
`res.set('Cache-Control', 'no-store')` before sending.
== solve server/index.js
import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { isOn } from './rollout.js';

const db = new DatabaseSync('flags.db');
db.exec(`
  create table if not exists flags (
    key text primary key,
    description text not null,
    enabled integer not null default 0,
    percent integer not null default 0,
    allow text not null default '[]',
    killed integer not null default 0
  );
  create table if not exists audit (
    id integer primary key,
    flag text not null,
    actor text not null,
    action text not null,
    before text,
    after text not null,
    reason text,
    at text not null
  );
`);

const app = express();
app.use(express.json());

const toFlag = (row) => ({
  key: row.key,
  description: row.description,
  on: row.enabled === 1,
  percent: row.percent,
  allow: JSON.parse(row.allow),
  killed: row.killed === 1,
});
const getFlag = (key) => {
  const row = db.prepare('select * from flags where key = ?').get(key);
  return row && toFlag(row);
};
const allFlags = () => db.prepare('select * from flags order by key').all().map(toFlag);

const state = ({ on, percent, allow }) => ({ on, percent, allow });

function record(flag, actor, action, before, after, reason = null) {
  db.prepare('insert into audit (flag, actor, action, before, after, reason, at) values (?, ?, ?, ?, ?, ?, ?)')
    .run(flag, actor, action, before && JSON.stringify(state(before)), JSON.stringify(state(after)), reason, new Date().toISOString());
}

/** The change and its log entry happen together, or not at all. */
function together(work) {
  db.exec('begin');
  try {
    const result = work();
    db.exec('commit');
    return result;
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
}

function actor(req, res, next) {
  req.actor = String(req.get('x-actor') ?? '').trim();
  if (!req.actor) return res.status(401).json({ error: 'Say who you are first.' });
  next();
}

app.get('/api/flags', (req, res) => res.json(allFlags()));

app.post('/api/flags', actor, (req, res) => {
  const { key, description } = req.body ?? {};
  if (typeof key !== 'string' || !/^[a-z0-9-]{1,40}$/.test(key) || typeof description !== 'string' || !description.trim()) {
    return res.status(422).json({ error: 'A key in small letters, digits and dashes, and a description.' });
  }
  if (getFlag(key)) return res.status(409).json({ error: 'That key is taken.' });
  together(() => {
    db.prepare('insert into flags (key, description) values (?, ?)').run(key, description.trim());
    record(key, req.actor, 'create', null, getFlag(key));
  });
  res.status(201).json(getFlag(key));
});

function problem(body) {
  const allowed = {
    on: (v) => typeof v === 'boolean',
    percent: (v) => Number.isInteger(v) && v >= 0 && v <= 100,
    allow: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  };
  const fields = Object.entries(body ?? {});
  if (!fields.length) return 'Nothing to change.';
  const bad = fields.find(([name, value]) => !Object.hasOwn(allowed, name) || !allowed[name](value));
  return bad ? `Bad value for ${bad[0]}.` : '';
}

app.patch('/api/flags/:key', actor, (req, res) => {
  const before = getFlag(req.params.key);
  if (!before) return res.status(404).json({ error: 'No such flag.' });
  const error = problem(req.body);
  if (error) return res.status(422).json({ error });
  if (before.killed && req.body.on) return res.status(409).json({ error: 'This flag was killed. Revive it first.' });
  const next = { ...before, ...req.body };
  if (JSON.stringify(state(next)) !== JSON.stringify(state(before))) {
    together(() => {
      db.prepare('update flags set enabled = ?, percent = ?, allow = ? where key = ?')
        .run(next.on ? 1 : 0, next.percent, JSON.stringify(next.allow), before.key);
      record(before.key, req.actor, 'update', before, next);
    });
  }
  res.json(getFlag(before.key));
});

app.get('/api/evaluate', (req, res) => {
  const user = String(req.query.user ?? '');
  if (!user) return res.status(422).json({ error: 'Which user?' });
  res.set('Cache-Control', 'no-store');
  res.json({ flags: Object.fromEntries(allFlags().map((f) => [f.key, isOn(f, user)])) });
});

app.get('/api/flags/:key/history', (req, res) => {
  if (!getFlag(req.params.key)) return res.status(404).json({ error: 'No such flag.' });
  const rows = db.prepare('select actor, action, before, after, reason, at from audit where flag = ? order by id desc').all(req.params.key);
  res.json(rows.map((r) => ({ ...r, before: r.before && JSON.parse(r.before), after: JSON.parse(r.after) })));
});

function emergency(action, change) {
  return (req, res) => {
    const before = getFlag(req.params.key);
    if (!before) return res.status(404).json({ error: 'No such flag.' });
    const reason = String(req.body?.reason ?? '').trim();
    if (!reason) return res.status(422).json({ error: 'Give a reason.' });
    if (before.killed !== (action === 'kill')) {
      together(() => {
        change(before.key);
        record(before.key, req.actor, action, before, getFlag(before.key), reason);
      });
    }
    res.json(getFlag(before.key));
  };
}

app.post('/api/flags/:key/kill', actor, emergency('kill', (key) =>
  db.prepare('update flags set killed = 1, enabled = 0 where key = ?').run(key)));
app.post('/api/flags/:key/revive', actor, emergency('revive', (key) =>
  db.prepare('update flags set killed = 0 where key = ?').run(key)));

app.listen(3000);
== wrong server/index.js | making kill nothing more than "off", so the next change can turn it straight back on
import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { isOn } from './rollout.js';

const db = new DatabaseSync('flags.db');
db.exec(`
  create table if not exists flags (
    key text primary key,
    description text not null,
    enabled integer not null default 0,
    percent integer not null default 0,
    allow text not null default '[]',
    killed integer not null default 0
  );
  create table if not exists audit (
    id integer primary key,
    flag text not null,
    actor text not null,
    action text not null,
    before text,
    after text not null,
    reason text,
    at text not null
  );
`);

const app = express();
app.use(express.json());

const toFlag = (row) => ({
  key: row.key,
  description: row.description,
  on: row.enabled === 1,
  percent: row.percent,
  allow: JSON.parse(row.allow),
  killed: row.killed === 1,
});
const getFlag = (key) => {
  const row = db.prepare('select * from flags where key = ?').get(key);
  return row && toFlag(row);
};
const allFlags = () => db.prepare('select * from flags order by key').all().map(toFlag);

const state = ({ on, percent, allow }) => ({ on, percent, allow });

function record(flag, actor, action, before, after, reason = null) {
  db.prepare('insert into audit (flag, actor, action, before, after, reason, at) values (?, ?, ?, ?, ?, ?, ?)')
    .run(flag, actor, action, before && JSON.stringify(state(before)), JSON.stringify(state(after)), reason, new Date().toISOString());
}

/** The change and its log entry happen together, or not at all. */
function together(work) {
  db.exec('begin');
  try {
    const result = work();
    db.exec('commit');
    return result;
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
}

function actor(req, res, next) {
  req.actor = String(req.get('x-actor') ?? '').trim();
  if (!req.actor) return res.status(401).json({ error: 'Say who you are first.' });
  next();
}

app.get('/api/flags', (req, res) => res.json(allFlags()));

app.post('/api/flags', actor, (req, res) => {
  const { key, description } = req.body ?? {};
  if (typeof key !== 'string' || !/^[a-z0-9-]{1,40}$/.test(key) || typeof description !== 'string' || !description.trim()) {
    return res.status(422).json({ error: 'A key in small letters, digits and dashes, and a description.' });
  }
  if (getFlag(key)) return res.status(409).json({ error: 'That key is taken.' });
  together(() => {
    db.prepare('insert into flags (key, description) values (?, ?)').run(key, description.trim());
    record(key, req.actor, 'create', null, getFlag(key));
  });
  res.status(201).json(getFlag(key));
});

function problem(body) {
  const allowed = {
    on: (v) => typeof v === 'boolean',
    percent: (v) => Number.isInteger(v) && v >= 0 && v <= 100,
    allow: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  };
  const fields = Object.entries(body ?? {});
  if (!fields.length) return 'Nothing to change.';
  const bad = fields.find(([name, value]) => !Object.hasOwn(allowed, name) || !allowed[name](value));
  return bad ? `Bad value for ${bad[0]}.` : '';
}

app.patch('/api/flags/:key', actor, (req, res) => {
  const before = getFlag(req.params.key);
  if (!before) return res.status(404).json({ error: 'No such flag.' });
  const error = problem(req.body);
  if (error) return res.status(422).json({ error });
  if (false) return res.status(409).json({ error: 'This flag was killed. Revive it first.' });
  const next = { ...before, ...req.body };
  if (JSON.stringify(state(next)) !== JSON.stringify(state(before))) {
    together(() => {
      db.prepare('update flags set enabled = ?, percent = ?, allow = ? where key = ?')
        .run(next.on ? 1 : 0, next.percent, JSON.stringify(next.allow), before.key);
      record(before.key, req.actor, 'update', before, next);
    });
  }
  res.json(getFlag(before.key));
});

app.get('/api/evaluate', (req, res) => {
  const user = String(req.query.user ?? '');
  if (!user) return res.status(422).json({ error: 'Which user?' });
  res.set('Cache-Control', 'no-store');
  res.json({ flags: Object.fromEntries(allFlags().map((f) => [f.key, isOn(f, user)])) });
});

app.get('/api/flags/:key/history', (req, res) => {
  if (!getFlag(req.params.key)) return res.status(404).json({ error: 'No such flag.' });
  const rows = db.prepare('select actor, action, before, after, reason, at from audit where flag = ? order by id desc').all(req.params.key);
  res.json(rows.map((r) => ({ ...r, before: r.before && JSON.parse(r.before), after: JSON.parse(r.after) })));
});

function emergency(action, change) {
  return (req, res) => {
    const before = getFlag(req.params.key);
    if (!before) return res.status(404).json({ error: 'No such flag.' });
    const reason = String(req.body?.reason ?? '').trim();
    if (!reason) return res.status(422).json({ error: 'Give a reason.' });
    if (before.killed !== (action === 'kill')) {
      together(() => {
        change(before.key);
        record(before.key, req.actor, action, before, getFlag(before.key), reason);
      });
    }
    res.json(getFlag(before.key));
  };
}

app.post('/api/flags/:key/kill', actor, emergency('kill', (key) =>
  db.prepare('update flags set killed = 1, enabled = 0 where key = ?').run(key)));
app.post('/api/flags/:key/revive', actor, emergency('revive', (key) =>
  db.prepare('update flags set killed = 0 where key = ?').run(key)));

app.listen(3000);
== why
Why more than `on: false`? At 2 a.m. the person on call kills the flag. At 9 a.m. a colleague who missed the news is finishing their rollout plan and flips it on. A separate mark makes that second step deliberate, with a reason on record. It's one more state to explain, which is the price.
@end

@milestone A page to run it from
Build the page. It has a box labelled **Your name** (sent as `x-actor`), a form to add a flag (boxes **New flag key** and **Description**, button **Add flag**, emptied after success) and a list named **Flags**, one item per flag with its key and description. Each item has:
- a switch (`role="switch"`) named `new-address-form on`, which saves as soon as it's flipped
- a number box named `new-address-form percent` and a button `Save new-address-form`
- a button `Kill new-address-form`, which first reveals a box named `Reason for killing new-address-form` and a button `Confirm kill new-address-form`. A killed flag shows `Killed`
- a button `History for new-address-form`, which shows a list named `History of new-address-form` with the actor, the action and the reason

Classes ready to use: `bar`, `create`, `flags`, `name`, `badge`, `rollout`, `people`, `share`, `actions`, `confirm`, `history`, `killed`.

Show the server's error text with `role="alert"`. The page must always show what the server has, including after a refused change.
== tests
{
const as = { 'x-actor': 'kiran' };
const make = (key, description = 'A test flag') => api.post('/api/flags', { key, description }, as);
const change = (key, body) => api.patch('/api/flags/' + key, body, as);
const flags = async () => (await api.get('/api/flags')).data;
const evaluate = async (user) => (await api.get('/api/evaluate?user=' + encodeURIComponent(user))).data.flags;
const onFor = async (key, count = 200) => {
  const got = [];
  for (let i = 0; i < count; i++) if ((await evaluate('user' + i))[key]) got.push(i);
  return got;
};
const historyOf = async (key) => (await api.get(`/api/flags/${key}/history`)).data;

const toggle = () => screen.findByRole('switch', { name: 'new-address-form on' });
const list = () => screen.findByRole('list', { name: 'Flags' });
const button = (name) => screen.getByRole('button', { name });
const server = async () => (await flags())[0];
const open = async () => {
  await user.type(screen.getByLabelText('Your name'), 'asha');
  await user.type(screen.getByLabelText('New flag key'), 'new-address-form');
  await user.type(screen.getByLabelText('Description'), 'Shorter address form');
  await user.click(button('Add flag'));
  await toggle();
};

test('flags are listed with their description', async () => {
  await open();
  expect(await list()).toHaveTextContent('new-address-form');
  expect(await list()).toHaveTextContent('Shorter address form');
  expect(screen.getByLabelText('New flag key')).toHaveValue('');
});
test('the switch and the percentage save, under your name', async () => {
  await open();
  await user.click(await toggle());
  await waitFor(async () => expect((await server()).on).toBe(true));
  const box = screen.getByRole('spinbutton', { name: 'new-address-form percent' });
  await user.clear(box);
  await user.type(box, '15');
  await user.click(button('Save new-address-form'));
  await waitFor(async () => expect((await server()).percent).toBe(15));
  expect((await historyOf('new-address-form'))[0].actor).toBe('asha');
});
test('a refused change shows why and the page stays truthful', async () => {
  await open();
  await user.clear(screen.getByLabelText('Your name'));
  await user.click(await toggle());
  expect(await screen.findByRole('alert')).toBeVisible();
  expect(await toggle()).not.toBeChecked();
  await user.type(screen.getByLabelText('Your name'), 'asha');
  const box = screen.getByRole('spinbutton', { name: 'new-address-form percent' });
  await user.clear(box);
  await user.type(box, '500');
  await user.click(button('Save new-address-form'));
  expect(await screen.findByRole('alert')).toBeVisible();
  expect((await server()).percent).toBe(0);
});
test('killing takes two steps and a reason', async () => {
  await open();
  await user.click(await toggle());
  await waitFor(async () => expect((await server()).on).toBe(true));
  await user.click(button('Kill new-address-form'));
  expect((await server()).killed).toBe(false);
  await user.type(screen.getByRole('textbox', { name: 'Reason for killing new-address-form' }), 'blank screen');
  await user.click(button('Confirm kill new-address-form'));
  await waitFor(() => expect(screen.getByRole('list', { name: 'Flags' })).toHaveTextContent('Killed'));
  expect(await server()).toMatchObject({ on: false, killed: true });
});
test('history reads like a story', async () => {
  await open();
  await user.click(await toggle());
  await waitFor(async () => expect((await server()).on).toBe(true));
  await user.click(button('History for new-address-form'));
  const history = await screen.findByRole('list', { name: 'History of new-address-form' });
  expect(within(history).getAllByRole('listitem')).toHaveLength(2);
  expect(history).toHaveTextContent('asha');
  expect(history).toHaveTextContent('update');
});
}
== hint
One function for every write: send it with `x-actor`, show the error if there is one, then load the flags again either way. The page then can't drift from the server.
== hint
The switch is a checkbox with `role="switch"` and `checked={flag.on}`. Don't keep your own copy of it.
== hint
The kill confirmation is a piece of state in that flag's component: a boolean that reveals the reason box.
== solve src/App.jsx
import { useEffect, useState } from 'react';

async function call(path, options = {}) {
  const res = await fetch(path, options);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body;
}

function Flag({ flag, change, history }) {
  const [percent, setPercent] = useState(String(flag.percent));
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState('');
  const [entries, setEntries] = useState(null);
  const path = `/api/flags/${flag.key}`;

  useEffect(() => setPercent(String(flag.percent)), [flag.percent]);
  useEffect(() => {
    if (entries) history(flag.key).then(setEntries);
  }, [flag]);

  async function emergency(action) {
    if (await change(`${path}/${action}`, 'POST', { reason })) {
      setConfirming(false);
      setReason('');
    }
  }

  const draft = Math.min(100, Math.max(0, Number(percent) || 0));
  const now = flag.on ? flag.percent : 0;
  const dot = (i) => (i < now ? (i < draft ? 'in' : 'drop') : i < draft && (flag.on || draft !== flag.percent) ? 'add' : '');

  return (
    <li className={flag.killed ? 'killed' : undefined}>
      <div className="name">
        <input type="checkbox" role="switch" aria-label={`${flag.key} on`} checked={flag.on} disabled={flag.killed}
            onChange={(e) => change(path, 'PATCH', { on: e.target.checked })} />
        <div>
          <h2>{flag.key}</h2>
          <p className="muted">{flag.description}</p>
          {flag.killed && <span className="badge">Killed</span>}
        </div>
      </div>
      <form className="rollout" noValidate onSubmit={(e) => { e.preventDefault(); change(path, 'PATCH', { percent: percent === '' ? null : Number(percent) }); }}>
        <input type="range" min="0" max="100" aria-label={`${flag.key} rollout slider`} value={draft} style={{ '--at': `${draft}%` }} onChange={(e) => setPercent(e.target.value)} />
        <label><input type="number" min="0" max="100" aria-label={`${flag.key} percent`} value={percent} onChange={(e) => setPercent(e.target.value)} /> %</label>
        <button className={String(flag.percent) !== percent ? 'primary' : undefined} aria-label={`Save ${flag.key}`}>Save</button>
        <div className="people" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => <i key={i} className={dot(i)} />)}
        </div>
        <span className="share">
          {now} of 100 users have it{flag.on ? '' : ' while it is off'}{String(flag.percent) !== percent ? `. Save to set the rollout to ${draft}%` : ''}
        </span>
      </form>
      <div className="actions">
        <button type="button" aria-label={`History for ${flag.key}`} aria-expanded={!!entries}
          onClick={async () => setEntries(entries ? null : await history(flag.key))}>History</button>
        {!flag.killed && <button type="button" className="danger" aria-label={`Kill ${flag.key}`} onClick={() => setConfirming(true)}>Kill</button>}
      </div>
      {(confirming || flag.killed) && (
        <div className="row confirm">
          <label>
            Reason <input aria-label={`Reason for ${flag.killed ? 'reviving' : 'killing'} ${flag.key}`} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          {flag.killed ? (
            <button type="button" aria-label={`Revive ${flag.key}`} onClick={() => emergency('revive')}>Revive</button>
          ) : (
            <>
              <button type="button" className="danger" aria-label={`Confirm kill ${flag.key}`} onClick={() => emergency('kill')}>Confirm kill</button>
              <button type="button" onClick={() => setConfirming(false)}>Cancel</button>
            </>
          )}
        </div>
      )}
      {entries && (
        <ol className="history" aria-label={`History of ${flag.key}`}>
          {entries.map((e, i) => (
            <li key={i} data-action={e.action}>
              <b>{e.actor}</b> <span>{e.action}, {e.after.on ? 'on' : 'off'} at {e.after.percent}%{e.reason ? `, because ${e.reason}` : ''}</span>
              {' '}<time dateTime={e.at}>{new Date(e.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}

export default function App() {
  const [flags, setFlags] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');

  async function add(event) {
    event.preventDefault();
    if (await change('/api/flags', 'POST', { key, description })) {
      setKey('');
      setDescription('');
    }
  }

  const load = () => call('/api/flags').then(setFlags, (e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function change(path, method, body) {
    setError('');
    let ok = true;
    try {
      await call(path, { method, headers: { 'content-type': 'application/json', 'x-actor': name.trim() }, body: JSON.stringify(body) });
    } catch (e) {
      setError(e.message);
      ok = false;
    }
    await load();
    return ok;
  }

  const history = (key) => call(`/api/flags/${key}/history`);

  return (
    <main>
      <header className="bar">
        <h1>Feature flags</h1>
        <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
      </header>
      <form className="create" onSubmit={add}>
        <label>New flag key <input value={key} onChange={(e) => setKey(e.target.value)} /></label>
        <label>Description <input value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <button>Add flag</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      {!flags && <p>Loading flags</p>}
      {flags?.length === 0 && <p>No flags yet</p>}
      <ul className="flags" aria-label="Flags">
        {flags?.map((flag) => <Flag key={flag.key} flag={flag} change={change} history={history} />)}
      </ul>
    </main>
  );
}
== wrong src/App.jsx | flipping the switch on screen before the server has agreed, and never putting it back
import { useEffect, useState } from 'react';

async function call(path, options = {}) {
  const res = await fetch(path, options);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body;
}

function Flag({ flag, change, history }) {
  const [percent, setPercent] = useState(String(flag.percent));
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState('');
  const [entries, setEntries] = useState(null);
  const [on, setOn] = useState(flag.on);
  const path = `/api/flags/${flag.key}`;

  useEffect(() => setPercent(String(flag.percent)), [flag.percent]);
  useEffect(() => {
    if (entries) history(flag.key).then(setEntries);
  }, [flag]);

  async function emergency(action) {
    if (await change(`${path}/${action}`, 'POST', { reason })) {
      setConfirming(false);
      setReason('');
    }
  }

  const draft = Math.min(100, Math.max(0, Number(percent) || 0));
  const now = flag.on ? flag.percent : 0;
  const dot = (i) => (i < now ? (i < draft ? 'in' : 'drop') : i < draft && (flag.on || draft !== flag.percent) ? 'add' : '');

  return (
    <li className={flag.killed ? 'killed' : undefined}>
      <div className="name">
        <input type="checkbox" role="switch" aria-label={`${flag.key} on`} checked={on} disabled={flag.killed}
            onChange={(e) => { setOn(e.target.checked); change(path, 'PATCH', { on: e.target.checked }); }} />
        <div>
          <h2>{flag.key}</h2>
          <p className="muted">{flag.description}</p>
          {flag.killed && <span className="badge">Killed</span>}
        </div>
      </div>
      <form className="rollout" noValidate onSubmit={(e) => { e.preventDefault(); change(path, 'PATCH', { percent: percent === '' ? null : Number(percent) }); }}>
        <input type="range" min="0" max="100" aria-label={`${flag.key} rollout slider`} value={draft} style={{ '--at': `${draft}%` }} onChange={(e) => setPercent(e.target.value)} />
        <label><input type="number" min="0" max="100" aria-label={`${flag.key} percent`} value={percent} onChange={(e) => setPercent(e.target.value)} /> %</label>
        <button className={String(flag.percent) !== percent ? 'primary' : undefined} aria-label={`Save ${flag.key}`}>Save</button>
        <div className="people" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => <i key={i} className={dot(i)} />)}
        </div>
        <span className="share">
          {now} of 100 users have it{flag.on ? '' : ' while it is off'}{String(flag.percent) !== percent ? `. Save to set the rollout to ${draft}%` : ''}
        </span>
      </form>
      <div className="actions">
        <button type="button" aria-label={`History for ${flag.key}`} aria-expanded={!!entries}
          onClick={async () => setEntries(entries ? null : await history(flag.key))}>History</button>
        {!flag.killed && <button type="button" className="danger" aria-label={`Kill ${flag.key}`} onClick={() => setConfirming(true)}>Kill</button>}
      </div>
      {(confirming || flag.killed) && (
        <div className="row confirm">
          <label>
            Reason <input aria-label={`Reason for ${flag.killed ? 'reviving' : 'killing'} ${flag.key}`} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          {flag.killed ? (
            <button type="button" aria-label={`Revive ${flag.key}`} onClick={() => emergency('revive')}>Revive</button>
          ) : (
            <>
              <button type="button" className="danger" aria-label={`Confirm kill ${flag.key}`} onClick={() => emergency('kill')}>Confirm kill</button>
              <button type="button" onClick={() => setConfirming(false)}>Cancel</button>
            </>
          )}
        </div>
      )}
      {entries && (
        <ol className="history" aria-label={`History of ${flag.key}`}>
          {entries.map((e, i) => (
            <li key={i} data-action={e.action}>
              <b>{e.actor}</b> <span>{e.action}, {e.after.on ? 'on' : 'off'} at {e.after.percent}%{e.reason ? `, because ${e.reason}` : ''}</span>
              {' '}<time dateTime={e.at}>{new Date(e.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}

export default function App() {
  const [flags, setFlags] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');

  async function add(event) {
    event.preventDefault();
    if (await change('/api/flags', 'POST', { key, description })) {
      setKey('');
      setDescription('');
    }
  }

  const load = () => call('/api/flags').then(setFlags, (e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function change(path, method, body) {
    setError('');
    let ok = true;
    try {
      await call(path, { method, headers: { 'content-type': 'application/json', 'x-actor': name.trim() }, body: JSON.stringify(body) });
    } catch (e) {
      setError(e.message);
      ok = false;
    }
    await load();
    return ok;
  }

  const history = (key) => call(`/api/flags/${key}/history`);

  return (
    <main>
      <header className="bar">
        <h1>Feature flags</h1>
        <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
      </header>
      <form className="create" onSubmit={add}>
        <label>New flag key <input value={key} onChange={(e) => setKey(e.target.value)} /></label>
        <label>Description <input value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <button>Add flag</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      {!flags && <p>Loading flags</p>}
      {flags?.length === 0 && <p>No flags yet</p>}
      <ul className="flags" aria-label="Flags">
        {flags?.map((flag) => <Flag key={flag.key} flag={flag} change={change} history={history} />)}
      </ul>
    </main>
  );
}
== why
A switch usually acts at once, so this one does. Killing doesn't, because the cost of a slip is high and two clicks are cheap. The page never guesses the outcome: on a screen people use in an emergency, a switch that shows "off" while the feature is still on is the worst thing it could do.
@end
