---
kind: capstone
title: Shared trip expenses
pitch: Who paid, who shared, and the fewest payments that settle it, without losing a cent.
line: react
kit: react
level: 3
hours: 7
skills: state design, money and rounding, algorithms, undo, browser storage, keyboard access
needs: react/forms, react/reducers-context, react/effects
stretch: Let people edit an expense, with undo covering it; Add and remove people, and decide what happens to their old expenses; Export the summary as text someone can paste into a group chat
---
Five friends go walking together for four days every spring: Asha, Ben, Chen, Divya and Eli. Asha keeps the accounts, and she is tired of it. "Two of us usually split the hostel bill on two cards. Chen brought his daughter, so he counts twice for food. Divya doesn't drink. Somebody always types amounts with commas, like 1,250. And last year we were 1 cent out and Ben would not let it go."

Build them a small app. They add expenses, it says where everyone stands and who should pay whom, with as few payments as possible. It runs on one phone, keeps its data there, and forgives mistakes.

The list of people is fixed for this version. Money is shown with two decimals, such as 12.50.

@start
== file src/App.jsx
export default function App() {
  return (
    <main>
      <h1>Ramble fund</h1>
    </main>
  );
}
== file src/money.js
// Keep every amount as a whole number of cents. 12.50 is 1250.
export function parseAmount(text) {
  return 0;
}

export function formatMoney(cents) {
  return String(cents);
}
== lock src/people.js
export const PEOPLE = ['Asha', 'Ben', 'Chen', 'Divya', 'Eli'];
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

let root = createRoot(document.getElementById('root'));
root.render(<App />);

// Throws the app away and starts it again, as a reload would. The checks use this.
window.restart = () => {
  root.unmount();
  root = createRoot(document.getElementById('root'));
  root.render(<App />);
};
== lock src/style.css
* { box-sizing: border-box; }
body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; color: #15232d; background: #e9f0ed; }
main { max-width: 34rem; margin: 0 auto; padding: 1rem; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; align-items: start; }
h1, h2 { line-height: 1.2; margin: 0; }
h1 { display: flex; align-items: center; gap: 0.7rem; font-size: 1.9rem; letter-spacing: -0.03em; }
h1::before { content: ""; width: 2.5rem; height: 2.5rem; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='12' fill='%230d3b31'/%3E%3Cpath d='M6 30l10-15 6 8 4-5 8 12z' fill='%23a8f0cc'/%3E%3Ccircle cx='28' cy='11' r='3.5' fill='%23ffd36b'/%3E%3C/svg%3E"); }
h2 { font-size: 1.05rem; }
section, form { display: grid; gap: 0.75rem; padding: 1.15rem; background: #fff; border-radius: 1.1rem; box-shadow: 0 1px 2px rgb(13 59 49 / 0.08), 0 8px 24px -18px rgb(13 59 49 / 0.45); }
p { margin: 0; }
section > p { color: #51636d; }
fieldset { display: grid; grid-template-columns: repeat(auto-fill, minmax(6rem, 1fr)); gap: 0.5rem; margin: 0; padding: 0; border: 0; }
legend { font-weight: 700; padding: 0; margin-bottom: 0.3rem; }
label { display: grid; gap: 0.2rem; font-size: 0.85rem; color: #41545f; }
input { font: inherit; width: 100%; min-width: 0; min-height: 2.75rem; padding: 0.45rem 0.65rem; color: #15232d; background: #f6f9f8; border: 1px solid #6f827c; border-radius: 0.6rem; transition: background-color 0.16s ease-out, border-color 0.16s ease-out; }
input:hover { border-color: #0f5c4a; }
input:focus { background: #fff; }
button { font: inherit; font-weight: 600; min-height: 2.75rem; padding: 0.4rem 1.1rem; border: 1px solid #0f5c4a; border-radius: 0.7rem; background: #fff; color: #0f5c4a; cursor: pointer; transition: background-color 0.16s ease-out, color 0.16s ease-out, border-color 0.16s ease-out, translate 0.16s ease-out; }
button:hover:not(:disabled) { background: #e2f2ea; }
button:active:not(:disabled) { translate: 0 1px; }
button[type="submit"] { background: #0f5c4a; color: #fff; }
button[type="submit"]:hover { background: #0a4537; }
button:disabled { opacity: 0.45; cursor: default; }
:focus-visible { outline: 3px solid #9a5b00; outline-offset: 2px; }
ul { list-style: none; margin: 0; padding: 0; display: grid; }
li { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.75rem; min-height: 3rem; padding: 0.4rem 0; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
li + li { border-top: 1px solid #e1e9e6; }
li > span:not([class]) { margin-right: auto; }
li button { min-height: 2rem; padding: 0.15rem 0.6rem; font-size: 0.85rem; font-weight: 500; color: #51636d; border-color: #c3d1cc; }
li button:hover:not(:disabled) { color: #9d2a1d; background: #fde8e4; border-color: #9d2a1d; }
.error { padding: 0.6rem 0.8rem; color: #8f2317; background: #fde8e4; border-radius: 0.6rem; font-weight: 600; }

/* Ready made. Put these classes in your markup where you want the look. */
.column { display: grid; gap: 1rem; min-width: 0; }
.avatar { flex: none; display: inline-grid; place-items: center; width: 2rem; height: 2rem; border-radius: 50%; background: #51636d; color: #fff; font-size: 0.85rem; font-weight: 700; }
.avatar[data-who="Asha"] { background: #2456b8; }
.avatar[data-who="Ben"] { background: #a8440f; }
.avatar[data-who="Chen"] { background: #0e7460; }
.avatar[data-who="Divya"] { background: #8a2a6b; }
.avatar[data-who="Eli"] { background: #6b5a00; }
.avatar[data-who="Asha"]::before { content: "A"; }
.avatar[data-who="Ben"]::before { content: "B"; }
.avatar[data-who="Chen"]::before { content: "C"; }
.avatar[data-who="Divya"]::before { content: "D"; }
.avatar[data-who="Eli"]::before { content: "E"; }
.stack { display: flex; min-width: 4.5rem; }
.stack .avatar { border: 2px solid #fff; }
.stack .avatar + .avatar { margin-left: -0.6rem; }
.plus strong, .minus strong { padding: 0.15rem 0.7rem; border-radius: 2rem; }
.plus strong { color: #075c3a; background: #d9f3e5; }
.minus strong { color: #8f2317; background: #fde8e4; }
li:not(.plus, .minus) > strong:last-child { font-weight: 600; }
.settle { color: #fff; background: #0d3b31; }
.settle > p { display: flex; align-items: center; gap: 0.6rem; font-size: 1.15rem; font-weight: 600; color: #fff; }
.settle > p::before { content: ""; width: 1.6rem; height: 1.6rem; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='12' fill='%23a8f0cc'/%3E%3Cpath d='M6 12.5l4 4 8-9' fill='none' stroke='%230d3b31' stroke-width='3'/%3E%3C/svg%3E"); }
.settle ul { gap: 0.5rem; }
.settle li { padding: 0.6rem 0.75rem; border: 0; border-radius: 0.75rem; background: #17493d; }
.settle li strong { margin-left: auto; font-size: 1.35rem; color: #a8f0cc; }
.pair { display: flex; gap: 1.6rem; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 12'%3E%3Cpath d='M1 6h13M9 1l5 5-5 5' fill='none' stroke='%23a8f0cc' stroke-width='2'/%3E%3C/svg%3E") center / 1rem no-repeat; }
.undo { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; color: #41545f; }

@media (max-width: 30rem) {
  li:has(.stack) { display: grid; grid-template-columns: auto 1fr auto; }
  li > .stack { grid-row: span 2; min-width: 3.5rem; }
  li:has(.stack) > span:not([class]) { grid-column: 2 / -1; }
}
@media (min-width: 60rem) {
  main:has(> .column) { max-width: 72rem; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); }
  main:has(> .column) > h1 { grid-column: 1 / -1; }
}
@media (prefers-reduced-motion: reduce) { input, button { transition: none; } button:active:not(:disabled) { translate: none; } }
@end

@milestone Record who paid what
Build the form and the list. Labels the checks look for:

- A text box **What was it**.
- One text box per person, **Asha paid**, **Ben paid** and so on. Several people can pay one bill, and the total is the sum.
- A button **Add expense**.
- A list labelled **Expenses** (`aria-label` on the `ul`), each item showing the title and the total.

Accept `30.5` and `1,250`. Refuse an empty title, a bill nobody paid, negative numbers and words, with a message that has `role="alert"`. After a good entry, clear the form and put the cursor back in **What was it**.

Classes ready to use: an empty span with `avatar` and `data-who="Ben"` draws that person's initial, and `stack` around a few of them overlaps them.

Store money as whole cents from the start. Use `type="text"` with `inputMode="decimal"`, because a number box rejects commas.
== tests
async function add(title, paid, shares) {
  await user.clear(screen.getByRole('textbox', { name: /what was it/i }));
  if (title) await user.type(screen.getByRole('textbox', { name: /what was it/i }), title);
  for (const [name, amount] of Object.entries(paid)) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' paid', 'i') });
    await user.clear(box);
    if (amount) await user.type(box, amount);
  }
  for (const [name, n] of Object.entries(shares || {})) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' shares', 'i') });
    await user.clear(box);
    await user.type(box, String(n));
  }
  await user.click(screen.getByRole('button', { name: /add expense/i }));
}
function items(list) { return within(screen.getByRole('list', { name: list })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim()); }
function balance(name) { return items(/balances/i).find((t) => t.includes(name)); }
test('an expense appears with its total', async () => {
  await add('Hostel', { Asha: '120', Ben: '30.50' });
  expect(items(/expenses/i)).toHaveLength(1);
  expect(items(/expenses/i)[0]).toMatch(/Hostel.*150\.50/);
});
test('amounts typed with commas are understood', async () => {
  await add('Minibus', { Chen: '1,250.5' });
  expect(items(/expenses/i)[0]).toMatch(/1,?250\.50/);
});
test('nonsense and missing values are refused with a message', async () => {
  await add('Lunch', { Asha: '12 quid' });
  expect(screen.getByRole('alert').textContent.length).toBeGreaterThan(5);
  await add('Lunch', { Asha: '-4' });
  expect(screen.getByRole('alert')).toBeVisible();
  await add('', { Asha: '4' });
  expect(screen.getByRole('alert')).toBeVisible();
  await add('Lunch', { Asha: '' });
  expect(screen.getByRole('alert')).toBeVisible();
  expect(items(/expenses/i)).toHaveLength(0);
});
test('after adding, the form is empty and ready for the next one', async () => {
  await add('Hostel', { Asha: '120' });
  const what = screen.getByRole('textbox', { name: /what was it/i });
  expect(what).toHaveValue('');
  expect(what).toHaveFocus();
  expect(screen.getByRole('textbox', { name: /asha paid/i })).toHaveValue('');
  expect(screen.queryByRole('alert')).toBeNull();
});
test('the whole form works with the keyboard', async () => {
  await user.type(screen.getByRole('textbox', { name: /what was it/i }), 'Tea');
  await user.type(screen.getByRole('textbox', { name: /ben paid/i }), '6{Enter}');
  expect(items(/expenses/i)[0]).toMatch(/Tea.*6\.00/);
});
== hint
Write `parseAmount` first. Remove commas, check the shape with a regular expression, then `Math.round(Number(text) * 100)`. Return `null` for anything that isn't an amount.
== hint
Keep what's typed as strings in state, and turn them into cents only when the form is submitted. A `<form onSubmit>` gives you the Enter key for free.
== hint
`useRef` on the first text box, then `titleBox.current.focus()` after adding.
== solve src/money.js
// Keep every amount as a whole number of cents. 12.50 is 1250.

/** "1,250.5" gives 125050. Empty gives 0. Anything else that isn't an amount gives null. */
export function parseAmount(text) {
  const clean = text.trim().replaceAll(',', '');
  if (clean === '') return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

export function formatMoney(cents) {
  return (cents / 100).toFixed(2);
}
== solve src/ExpenseForm.jsx
import { useRef, useState } from 'react';
import { PEOPLE } from './people.js';
import { parseAmount } from './money.js';

export default function ExpenseForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [paid, setPaid] = useState({});
  const [error, setError] = useState('');
  const titleBox = useRef(null);

  function submit(e) {
    e.preventDefault();
    if (!title.trim()) return setError('Say what the money was for.');
    const amounts = PEOPLE.map((p) => [p, parseAmount(paid[p] ?? '')]);
    if (amounts.some(([, c]) => c === null)) return setError('Amounts look like 12.50 or 1,250.');
    if (amounts.every(([, c]) => c === 0)) return setError('Enter what at least one person paid.');
    onAdd({ id: crypto.randomUUID(), title: title.trim(), paid: Object.fromEntries(amounts.filter(([, c]) => c > 0)) });
    setTitle('');
    setPaid({});
    setError('');
    titleBox.current.focus();
  }

  return (
    <form onSubmit={submit} aria-label="Add an expense">
      <label>What was it <input ref={titleBox} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <fieldset>
        <legend>Who paid</legend>
        {PEOPLE.map((p) => (
          <label key={p}>{p} paid <input inputMode="decimal" value={paid[p] ?? ''} onChange={(e) => setPaid({ ...paid, [p]: e.target.value })} /></label>
        ))}
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit">Add expense</button>
    </form>
  );
}
== solve src/ExpenseList.jsx
import { formatMoney } from './money.js';

export const totalOf = (expense) => Object.values(expense.paid).reduce((a, b) => a + b, 0);

export default function ExpenseList({ expenses }) {
  return (
    <section>
      <h2>Spent so far</h2>
      {expenses.length === 0 && <p>Nothing yet.</p>}
      <ul aria-label="Expenses">
        {expenses.map((x) => (
          <li key={x.id}>
            <span className="stack" aria-hidden="true">{Object.keys(x.paid).map((p) => <span key={p} className="avatar" data-who={p} />)}</span>
            <span>{x.title}</span> <strong>{formatMoney(totalOf(x))}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
== solve src/App.jsx
import { useState } from 'react';
import ExpenseForm from './ExpenseForm.jsx';
import ExpenseList from './ExpenseList.jsx';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  return (
    <main>
      <h1>Ramble fund</h1>
      <ExpenseForm onAdd={(x) => setExpenses([...expenses, x])} />
      <ExpenseList expenses={expenses} />
    </main>
  );
}
== wrong src/money.js | reading the amount with parseFloat, which stops at the first comma and accepts trailing words
// Keep every amount as a whole number of cents. 12.50 is 1250.

/** "1,250.5" gives 125050. Empty gives 0. Anything else that isn't an amount gives null. */
export function parseAmount(text) {
  const n = parseFloat(text);
  return Number.isNaN(n) ? 0 : Math.round(n * 100);
}

export function formatMoney(cents) {
  return (cents / 100).toFixed(2);
}
== why
Cents as whole numbers is the decision everything else rests on. `0.1 + 0.2` is not `0.3` in JavaScript, and a ledger that's out by a fraction can never settle. Parsing happens once, at the edge, so the rest of the app never sees a string.
@end

@milestone Split by shares, to the cent
Add one box per person, **Asha shares** and so on, each starting at `1`. A share of 0 leaves someone out, 2 counts them twice.

Then show a list labelled **Balances** with every person: `Asha gets back 40.00`, `Ben owes 10.00` or `Chen is settled`.

Classes ready to use: `plus` or `minus` on a balance colours the `strong` inside it, and two `div`s with `column` make two columns on a wide screen.

100.00 split three ways is not 33.33 each, because that loses a cent. Decide who takes the spare cent. The parts must always add up to the bill. Refuse a bill that nobody shares.
== tests
async function add(title, paid, shares) {
  await user.clear(screen.getByRole('textbox', { name: /what was it/i }));
  if (title) await user.type(screen.getByRole('textbox', { name: /what was it/i }), title);
  for (const [name, amount] of Object.entries(paid)) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' paid', 'i') });
    await user.clear(box);
    if (amount) await user.type(box, amount);
  }
  for (const [name, n] of Object.entries(shares || {})) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' shares', 'i') });
    await user.clear(box);
    await user.type(box, String(n));
  }
  await user.click(screen.getByRole('button', { name: /add expense/i }));
}
function items(list) { return within(screen.getByRole('list', { name: list })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim()); }
function balance(name) { return items(/balances/i).find((t) => t.includes(name)); }
test('everyone starts with one share', () => {
  for (const name of ['Asha', 'Ben', 'Chen', 'Divya', 'Eli']) expect(screen.getByRole('textbox', { name: new RegExp(name + ' shares', 'i') })).toHaveValue('1');
});
test('a bill split five ways shows who owes what', async () => {
  await add('Dinner', { Asha: '50' });
  expect(balance('Asha')).toMatch(/gets back 40\.00/);
  expect(balance('Ben')).toMatch(/owes 10\.00/);
});
test('someone with no share owes nothing, and two shares cost twice as much', async () => {
  await add('Wine', { Ben: '40' }, { Asha: 1, Ben: 1, Chen: 2, Divya: 0, Eli: 0 });
  expect(balance('Chen')).toMatch(/owes 20\.00/);
  expect(balance('Asha')).toMatch(/owes 10\.00/);
  expect(balance('Divya')).toMatch(/settled/);
  expect(balance('Ben')).toMatch(/gets back 30\.00/);
});
test('no cent is lost when a bill does not divide evenly', async () => {
  await add('Taxi', { Asha: '100' }, { Asha: 1, Ben: 1, Chen: 1, Divya: 0, Eli: 0 });
  const cents = (t) => Math.round(parseFloat((/(\d+\.\d\d)/.exec(t) || [0, 0])[1]) * 100);
  const got = cents(balance('Asha')), owed = cents(balance('Ben')) + cents(balance('Chen'));
  expect(owed, 'What the others owe must equal what Asha gets back').toBe(got);
  expect([3333, 3334]).toContain(cents(balance('Ben')));
  expect([3333, 3334]).toContain(cents(balance('Chen')));
});
test('a tiny bill is shared without inventing money', async () => {
  await add('Stamp', { Eli: '0.02' });
  const owes = ['Asha', 'Ben', 'Chen', 'Divya'].filter((n) => /owes 0\.01/.test(balance(n))).length;
  expect([1, 2]).toContain(owes);
  expect(balance('Eli')).toMatch(new RegExp('gets back 0\\.0' + owes));
});
test('shares of nobody are refused', async () => {
  await add('Ghost', { Asha: '10' }, { Asha: 0, Ben: 0, Chen: 0, Divya: 0, Eli: 0 });
  expect(screen.getByRole('alert')).toBeVisible();
  expect(items(/expenses/i)).toHaveLength(0);
});
== hint
Give everyone `Math.floor(total * theirShares / allShares)` first. Then count how many cents are left over. It's always fewer than the number of people.
== hint
Hand the leftover cents out one each. Going to those whose exact share had the largest fraction is the fairest common rule.
== hint
A balance is what you paid minus your part of each bill. Don't store it. Work it out from the list of expenses each time you draw.
== solve src/split.js
import { PEOPLE } from './people.js';

/** Splits cents by shares. The parts always add up to exactly the total. */
export function split(total, shares) {
  const names = PEOPLE.filter((p) => shares[p] > 0);
  const all = names.reduce((n, p) => n + shares[p], 0);
  const parts = Object.fromEntries(names.map((p) => [p, Math.floor((total * shares[p]) / all)]));
  let left = total - Object.values(parts).reduce((a, b) => a + b, 0);
  // Hand out the spare cents to those who lost the biggest fraction.
  const byFraction = [...names].sort((a, b) => ((total * shares[b]) % all) - ((total * shares[a]) % all));
  for (const p of byFraction) {
    if (left === 0) break;
    parts[p] += 1;
    left -= 1;
  }
  return parts;
}

/** Positive: the group owes them. Negative: they owe the group. Always sums to zero. */
export function balances(expenses) {
  const net = Object.fromEntries(PEOPLE.map((p) => [p, 0]));
  for (const x of expenses) {
    const total = Object.values(x.paid).reduce((a, b) => a + b, 0);
    for (const [p, cents] of Object.entries(x.paid)) net[p] += cents;
    for (const [p, cents] of Object.entries(split(total, x.shares))) net[p] -= cents;
  }
  return net;
}
== solve src/Balances.jsx
import { PEOPLE } from './people.js';
import { formatMoney } from './money.js';

const describe = (cents) => (cents > 0 ? `gets back ${formatMoney(cents)}` : cents < 0 ? `owes ${formatMoney(-cents)}` : 'is settled');

export default function Balances({ net }) {
  return (
    <section>
      <h2>Balances</h2>
      <ul aria-label="Balances">
        {PEOPLE.map((p) => (
          <li key={p} className={net[p] > 0 ? 'plus' : net[p] < 0 ? 'minus' : undefined}>
            <span className="avatar" data-who={p} aria-hidden="true" /> <span>{p}</span> <strong>{describe(net[p])}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
== solve src/ExpenseForm.jsx
import { useRef, useState } from 'react';
import { PEOPLE } from './people.js';
import { parseAmount } from './money.js';

const ONE_EACH = Object.fromEntries(PEOPLE.map((p) => [p, '1']));
export default function ExpenseForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [paid, setPaid] = useState({});
  const [shares, setShares] = useState(ONE_EACH);
  const [error, setError] = useState('');
  const titleBox = useRef(null);

  function submit(e) {
    e.preventDefault();
    if (!title.trim()) return setError('Say what the money was for.');
    const amounts = PEOPLE.map((p) => [p, parseAmount(paid[p] ?? '')]);
    if (amounts.some(([, c]) => c === null)) return setError('Amounts look like 12.50 or 1,250.');
    if (amounts.every(([, c]) => c === 0)) return setError('Enter what at least one person paid.');
    const counts = Object.fromEntries(PEOPLE.map((p) => [p, Number(shares[p] || 0)]));
    if (!Object.values(counts).every((n) => Number.isInteger(n) && n >= 0)) return setError('Shares are whole numbers, such as 0, 1 or 2.');
    if (Object.values(counts).every((n) => n === 0)) return setError('Someone has to share the cost.');
    onAdd({ id: crypto.randomUUID(), title: title.trim(), paid: Object.fromEntries(amounts.filter(([, c]) => c > 0)), shares: counts });
    setTitle('');
    setPaid({});
    setShares(ONE_EACH);
    setError('');
    titleBox.current.focus();
  }

  return (
    <form onSubmit={submit} aria-label="Add an expense">
      <label>What was it <input ref={titleBox} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <fieldset>
        <legend>Who paid</legend>
        {PEOPLE.map((p) => (
          <label key={p}>{p} paid <input inputMode="decimal" value={paid[p] ?? ''} onChange={(e) => setPaid({ ...paid, [p]: e.target.value })} /></label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Split between</legend>
        {PEOPLE.map((p) => (
          <label key={p}>{p} shares <input inputMode="numeric" value={shares[p]} onChange={(e) => setShares({ ...shares, [p]: e.target.value })} /></label>
        ))}
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit">Add expense</button>
    </form>
  );
}
== solve src/App.jsx
import { useState } from 'react';
import ExpenseForm from './ExpenseForm.jsx';
import ExpenseList from './ExpenseList.jsx';
import Balances from './Balances.jsx';
import { balances } from './split.js';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  return (
    <main>
      <h1>Ramble fund</h1>
      <div className="column">
        <ExpenseForm onAdd={(x) => setExpenses([...expenses, x])} />
        <ExpenseList expenses={expenses} />
      </div>
      <div className="column">
        <Balances net={balances(expenses)} />
      </div>
    </main>
  );
}
== wrong src/split.js | rounding each part on its own, so the parts add up to a cent more or less than the bill
import { PEOPLE } from './people.js';

export function split(total, shares) {
  const names = PEOPLE.filter((p) => shares[p] > 0);
  const all = names.reduce((n, p) => n + shares[p], 0);
  return Object.fromEntries(names.map((p) => [p, Math.round((total * shares[p]) / all)]));
}

/** Positive: the group owes them. Negative: they owe the group. Always sums to zero. */
export function balances(expenses) {
  const net = Object.fromEntries(PEOPLE.map((p) => [p, 0]));
  for (const x of expenses) {
    const total = Object.values(x.paid).reduce((a, b) => a + b, 0);
    for (const [p, cents] of Object.entries(x.paid)) net[p] += cents;
    for (const [p, cents] of Object.entries(split(total, x.shares))) net[p] -= cents;
  }
  return net;
}
== why
Rounding each share separately is the bug Ben found. Rounding down and then handing out what's left makes the total exact by construction. The cost is that one person pays a cent more than another for the same meal. Somebody has to, and the rule is at least the same every time.
@end

@milestone Settle up in as few payments as possible
Add a list labelled **Payments to settle**, with items like `Ben pays Asha 10.00`. When there's nothing to pay, say **Everyone is settled**.

Classes ready to use: `settle` on the section, and `pair` around two avatars draws an arrow between them.

Use the fewest payments. The obvious method, where the biggest debtor pays the biggest creditor again and again, is good and not always best. Try it on paper with balances of +6, +4, -4, -3 and -3.
== tests
async function add(title, paid, shares) {
  await user.clear(screen.getByRole('textbox', { name: /what was it/i }));
  if (title) await user.type(screen.getByRole('textbox', { name: /what was it/i }), title);
  for (const [name, amount] of Object.entries(paid)) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' paid', 'i') });
    await user.clear(box);
    if (amount) await user.type(box, amount);
  }
  for (const [name, n] of Object.entries(shares || {})) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' shares', 'i') });
    await user.clear(box);
    await user.type(box, String(n));
  }
  await user.click(screen.getByRole('button', { name: /add expense/i }));
}
function items(list) { return within(screen.getByRole('list', { name: list })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim()); }
function balance(name) { return items(/balances/i).find((t) => t.includes(name)); }
function payments() { return items(/payments to settle/i).map((t) => { const m = /(\w+) pays (\w+) ([\d,.]+)/.exec(t); return { from: m[1], to: m[2], cents: Math.round(parseFloat(m[3].replace(',', '')) * 100) }; }); }
function checkSettles(expected) {
  const net = Object.assign({}, expected);
  for (const p of payments()) { expect(p.cents).toBeGreaterThan(0); net[p.from] += p.cents; net[p.to] -= p.cents; }
  expect(Object.values(net).every((v) => v === 0), 'After these payments, someone still owes money').toBe(true);
}
test('one shared bill means everyone else pays the payer', async () => {
  await add('Dinner', { Asha: '50' });
  expect(payments()).toHaveLength(4);
  checkSettles({ Asha: 4000, Ben: -1000, Chen: -1000, Divya: -1000, Eli: -1000 });
});
test('with nothing to settle, it says so', async () => {
  expect(screen.getByText(/everyone is settled/i)).toBeVisible();
  await add('Own lunch', { Ben: '8' }, { Asha: 0, Ben: 1, Chen: 0, Divya: 0, Eli: 0 });
  expect(screen.getByText(/everyone is settled/i)).toBeVisible();
  expect(payments()).toHaveLength(0);
});
test('debts that cancel in pairs use as few payments as possible', async () => {
  // Balances: Asha +6, Ben +4, Chen -4, Divya -3, Eli -3
  await add('Boat', { Asha: '6' }, { Asha: 0, Ben: 0, Chen: 0, Divya: 1, Eli: 1 });
  await add('Cake', { Ben: '4' }, { Asha: 0, Ben: 0, Chen: 1, Divya: 0, Eli: 0 });
  checkSettles({ Asha: 600, Ben: 400, Chen: -400, Divya: -300, Eli: -300 });
  expect(payments(), 'Chen can pay Ben exactly. Then only Divya and Eli are left to pay Asha').toHaveLength(3);
});
test('payments follow the list when more is added', async () => {
  await add('Fuel', { Chen: '25' });
  await add('Ferry', { Divya: '25' });
  checkSettles({ Asha: -1000, Ben: -1000, Chen: 1500, Divya: 1500, Eli: -1000 });
  expect(payments()).toHaveLength(4);
});
== hint
n people with non-zero balances never need more than n - 1 payments. You can do better when a smaller group among them already adds up to zero, because that group can settle on its own.
== hint
So: split the people into as many zero-sum groups as you can, then pay off each group with the biggest-pays-biggest method. With five people you can try every subset.
== hint
Number the subsets with bit masks, from 1 to `2 ** n - 1`. For each mask, the best number of groups is the best over "this mask minus one person", plus 1 if the mask itself sums to zero. Walk back down from the full mask to find the groups.
== solve src/settle.js
/** The fewest payments that bring everyone to zero.
 *  A group of n people whose balances sum to zero needs n - 1 payments,
 *  so the more such groups we can find, the fewer payments there are. */
export function settle(net) {
  const people = Object.entries(net).filter(([, cents]) => cents !== 0);
  const sums = [0];
  const groups = [0];
  for (let mask = 1; mask < 1 << people.length; mask++) {
    let best = 0;
    for (let i = 0; i < people.length; i++) {
      if (!(mask & (1 << i))) continue;
      sums[mask] = sums[mask ^ (1 << i)] + people[i][1];
      best = Math.max(best, groups[mask ^ (1 << i)]);
    }
    groups[mask] = best + (sums[mask] === 0 ? 1 : 0);
  }

  const payments = [];
  let group = [];
  for (let mask = (1 << people.length) - 1; mask; ) {
    const want = groups[mask] - (sums[mask] === 0 ? 1 : 0);
    const i = people.findIndex((_, k) => mask & (1 << k) && groups[mask ^ (1 << k)] === want);
    group.push(people[i]);
    mask ^= 1 << i;
    if (sums[mask] === 0) {
      payments.push(...payOff(group));
      group = [];
    }
  }
  return payments;
}

/** Within one group: the biggest debtor pays the biggest creditor, until all are zero. */
function payOff(group) {
  const left = group.map(([name, cents]) => ({ name, cents }));
  const payments = [];
  for (;;) {
    left.sort((a, b) => a.cents - b.cents);
    const from = left[0];
    const to = left[left.length - 1];
    if (!from || from.cents === 0) return payments;
    const amount = Math.min(-from.cents, to.cents);
    payments.push({ from: from.name, to: to.name, amount });
    from.cents += amount;
    to.cents -= amount;
  }
}
== solve src/Payments.jsx
import { formatMoney } from './money.js';

export default function Payments({ payments }) {
  return (
    <section className="settle">
      <h2>Payments to settle</h2>
      {payments.length === 0 && <p>Everyone is settled.</p>}
      <ul aria-label="Payments to settle">
        {payments.map((x) => (
          <li key={x.from + x.to}>
            <span className="pair" aria-hidden="true"><span className="avatar" data-who={x.from} /><span className="avatar" data-who={x.to} /></span>
            <span>{x.from} pays {x.to}</span> <strong>{formatMoney(x.amount)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
== solve src/App.jsx
import { useState } from 'react';
import ExpenseForm from './ExpenseForm.jsx';
import ExpenseList from './ExpenseList.jsx';
import Balances from './Balances.jsx';
import Payments from './Payments.jsx';
import { balances } from './split.js';
import { settle } from './settle.js';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const net = balances(expenses);
  return (
    <main>
      <h1>Ramble fund</h1>
      <div className="column">
        <ExpenseForm onAdd={(x) => setExpenses([...expenses, x])} />
        <ExpenseList expenses={expenses} />
      </div>
      <div className="column">
        <Balances net={net} />
        <Payments payments={settle(net)} />
      </div>
    </main>
  );
}
== wrong src/settle.js | always matching the biggest debtor with the biggest creditor, which can take one payment more than needed
export function settle(net) {
  return payOff(Object.entries(net).filter(([, cents]) => cents !== 0));
}

/** Within one group: the biggest debtor pays the biggest creditor, until all are zero. */
function payOff(group) {
  const left = group.map(([name, cents]) => ({ name, cents }));
  const payments = [];
  for (;;) {
    left.sort((a, b) => a.cents - b.cents);
    const from = left[0];
    const to = left[left.length - 1];
    if (!from || from.cents === 0) return payments;
    const amount = Math.min(-from.cents, to.cents);
    payments.push({ from: from.name, to: to.name, amount });
    from.cents += amount;
    to.cents -= amount;
  }
}
== why
Here's the trade-off. The greedy method is ten lines and close to best. Finding the true minimum means looking at every subset, which doubles with each extra person: 32 subsets for 5 people, a million for 20, a billion for 30. For a walking group it's instant. For an app with no limit on group size you'd use the greedy method and say "few payments", not "fewest".
@end

@milestone Delete and undo
Each expense gets a button named **Delete Dinner** (with its title). A button named **Undo** takes back the last change, adding or deleting, and can be pressed again for the one before. It's disabled when there's nothing to take back.

Classes ready to use: `undo` around the button and the status.

After a delete, the button that had focus is gone. Move focus somewhere sensible, and announce what happened in an element with `role="status"`.
== tests
async function add(title, paid, shares) {
  await user.clear(screen.getByRole('textbox', { name: /what was it/i }));
  if (title) await user.type(screen.getByRole('textbox', { name: /what was it/i }), title);
  for (const [name, amount] of Object.entries(paid)) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' paid', 'i') });
    await user.clear(box);
    if (amount) await user.type(box, amount);
  }
  for (const [name, n] of Object.entries(shares || {})) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' shares', 'i') });
    await user.clear(box);
    await user.type(box, String(n));
  }
  await user.click(screen.getByRole('button', { name: /add expense/i }));
}
function items(list) { return within(screen.getByRole('list', { name: list })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim()); }
function balance(name) { return items(/balances/i).find((t) => t.includes(name)); }
test('an expense can be deleted, and the balances follow', async () => {
  await add('Dinner', { Asha: '50' });
  await add('Fuel', { Ben: '20' });
  await user.click(screen.getByRole('button', { name: /delete dinner/i }));
  expect(items(/expenses/i)).toHaveLength(1);
  expect(balance('Ben')).toMatch(/gets back 16\.00/);
});
test('undo takes back a delete, then the additions, one step at a time', async () => {
  expect(screen.getByRole('button', { name: /^undo/i })).toBeDisabled();
  await add('Dinner', { Asha: '50' });
  await add('Fuel', { Ben: '20' });
  await user.click(screen.getByRole('button', { name: /delete dinner/i }));
  await user.click(screen.getByRole('button', { name: /^undo/i }));
  expect(items(/expenses/i).join(' ')).toMatch(/Dinner.*Fuel/);
  await user.click(screen.getByRole('button', { name: /^undo/i }));
  expect(items(/expenses/i)).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: /^undo/i }));
  expect(items(/expenses/i)).toHaveLength(0);
  expect(screen.getByRole('button', { name: /^undo/i })).toBeDisabled();
});
test('deleting says what happened and keeps keyboard focus on the page', async () => {
  await add('Dinner', { Asha: '50' });
  screen.getByRole('button', { name: /delete dinner/i }).focus();
  await user.keyboard('{Enter}');
  await waitFor(() => expect(document.activeElement, 'Focus was lost when the button went away').not.toBe(document.body));
  expect(screen.getByRole('status')).toHaveTextContent(/dinner/i);
});
== hint
Keep the current list and a stack of earlier lists together, in one reducer. Every change pushes the old list. Undo pops it.
== hint
Don't ask "are you sure?" for something you can undo. Do the action and offer the way back.
== hint
Keep a ref on the Undo button and focus it after deleting. The button is disabled until the new state is on screen, so wait a frame with `requestAnimationFrame`.
== solve src/history.js
// The list, plus every earlier version of it, so any change can be taken back.
export const start = (expenses = []) => ({ expenses, past: [], message: '' });

export function reducer(state, action) {
  const change = (expenses, message) => ({ expenses, past: [...state.past, state.expenses], message });
  switch (action.type) {
    case 'add':
      return change([...state.expenses, action.expense], `Added ${action.expense.title}.`);
    case 'delete':
      return change(state.expenses.filter((x) => x.id !== action.expense.id), `Deleted ${action.expense.title}. You can undo this.`);
    case 'undo':
      if (state.past.length === 0) return state;
      return { expenses: state.past.at(-1), past: state.past.slice(0, -1), message: 'Undone.' };
    default:
      return state;
  }
}
== solve src/ExpenseList.jsx
import { formatMoney } from './money.js';

export const totalOf = (expense) => Object.values(expense.paid).reduce((a, b) => a + b, 0);

export default function ExpenseList({ expenses, onDelete }) {
  return (
    <section>
      <h2>Spent so far</h2>
      {expenses.length === 0 && <p>Nothing yet.</p>}
      <ul aria-label="Expenses">
        {expenses.map((x) => (
          <li key={x.id}>
            <span className="stack" aria-hidden="true">{Object.keys(x.paid).map((p) => <span key={p} className="avatar" data-who={p} />)}</span>
            <span>{x.title}</span>
            <strong>{formatMoney(totalOf(x))}</strong>
            <button type="button" aria-label={`Delete ${x.title}`} onClick={() => onDelete(x)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
== solve src/App.jsx
import { useReducer, useRef } from 'react';
import ExpenseForm from './ExpenseForm.jsx';
import ExpenseList from './ExpenseList.jsx';
import Balances from './Balances.jsx';
import Payments from './Payments.jsx';
import { balances } from './split.js';
import { settle } from './settle.js';
import { reducer, start } from './history.js';

export default function App() {
  const [{ expenses, past, message }, dispatch] = useReducer(reducer, [], start);
  const undoButton = useRef(null);
  const net = balances(expenses);

  function remove(expense) {
    dispatch({ type: 'delete', expense });
    // The button that had focus is about to disappear, so move focus somewhere useful.
    requestAnimationFrame(() => undoButton.current.focus());
  }

  return (
    <main>
      <h1>Ramble fund</h1>
      <div className="column">
        <ExpenseForm onAdd={(expense) => dispatch({ type: 'add', expense })} />
        <ExpenseList expenses={expenses} onDelete={remove} />
        <div className="undo">
          <button type="button" ref={undoButton} disabled={past.length === 0} onClick={() => dispatch({ type: 'undo' })}>Undo</button>
          <p role="status">{message}</p>
        </div>
      </div>
      <div className="column">
        <Balances net={net} />
        <Payments payments={settle(net)} />
      </div>
    </main>
  );
}
== wrong src/history.js | remembering only one earlier list, so a second undo does nothing
// The list, plus every earlier version of it, so any change can be taken back.
export const start = (expenses = []) => ({ expenses, past: [], message: '' });

export function reducer(state, action) {
  const change = (expenses, message) => ({ expenses, past: [state.expenses], message });
  switch (action.type) {
    case 'add':
      return change([...state.expenses, action.expense], `Added ${action.expense.title}.`);
    case 'delete':
      return change(state.expenses.filter((x) => x.id !== action.expense.id), `Deleted ${action.expense.title}. You can undo this.`);
    case 'undo':
      if (state.past.length === 0) return state;
      return { expenses: state.past.at(-1), past: state.past.slice(0, -1), message: 'Undone.' };
    default:
      return state;
  }
}
== why
Because every change makes a new array and never edits the old one, keeping history costs almost nothing: the old lists are still there. Undo is kinder than a confirm box, which people learn to click through without reading.
@end

@milestone Survive a reload, and a keyboard shortcut
The phone will close the tab. Save the expenses in `localStorage` and load them on start. Stored data can be damaged or from an older version of your app, so a bad value must never leave a blank screen.

Also make **Ctrl+Z** (or Cmd+Z) undo, but only when the person isn't typing in a text box. There, the browser's own undo should work.

The checks call `window.restart()`, set up in `main.jsx`, to start the app again.
== tests
async function add(title, paid, shares) {
  await user.clear(screen.getByRole('textbox', { name: /what was it/i }));
  if (title) await user.type(screen.getByRole('textbox', { name: /what was it/i }), title);
  for (const [name, amount] of Object.entries(paid)) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' paid', 'i') });
    await user.clear(box);
    if (amount) await user.type(box, amount);
  }
  for (const [name, n] of Object.entries(shares || {})) {
    const box = screen.getByRole('textbox', { name: new RegExp(name + ' shares', 'i') });
    await user.clear(box);
    await user.type(box, String(n));
  }
  await user.click(screen.getByRole('button', { name: /add expense/i }));
}
function items(list) { return within(screen.getByRole('list', { name: list })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim()); }
function balance(name) { return items(/balances/i).find((t) => t.includes(name)); }
test('expenses are still there after a restart', async () => {
  await add('Dinner', { Asha: '50' });
  await add('Fuel', { Ben: '20' });
  window.restart();
  await waitFor(() => expect(items(/expenses/i)).toHaveLength(2));
  expect(balance('Asha')).toMatch(/gets back 36\.00/);
});
test('a delete is remembered too', async () => {
  await add('Dinner', { Asha: '50' });
  await user.click(screen.getByRole('button', { name: /delete dinner/i }));
  window.restart();
  await wait(50);
  expect(items(/expenses/i)).toHaveLength(0);
});
test('damaged saved data does not stop the app', async () => {
  await add('Dinner', { Asha: '50' });
  await wait(20);
  const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i));
  expect(keys.length, 'Nothing was saved').toBeGreaterThan(0);
  for (const bad of ['{not json', '{"a":1}', 'null']) {
    keys.forEach((k) => localStorage.setItem(k, bad));
    window.restart();
    await wait(50);
    await add('Tea', { Eli: '5' });
    expect(items(/expenses/i).join(' ')).toMatch(/Tea/);
  }
});
test('Ctrl+Z undoes when you are not typing', async () => {
  await add('Dinner', { Asha: '50' });
  screen.getByRole('button', { name: /^undo/i }).focus();
  await user.keyboard('{Control>}z{/Control}');
  expect(items(/expenses/i)).toHaveLength(0);
});
test('Ctrl+Z in a text box is left to the text box', async () => {
  await add('Dinner', { Asha: '50' });
  await user.type(screen.getByRole('textbox', { name: /what was it/i }), 'Fue{Control>}z{/Control}');
  expect(items(/expenses/i)).toHaveLength(1);
});
== hint
`useReducer(reducer, null, () => start(loadExpenses()))` reads storage once, before the first draw. Save in an effect that depends on the list.
== hint
Wrap `JSON.parse` in `try`, then check you got an array of things that look like expenses. `'null'` and `'{"a":1}'` parse without an error.
== hint
Add the `keydown` listener in an effect and remove it in the cleanup. `e.target.closest('input, textarea')` tells you the person is typing.
== solve src/storage.js
const KEY = 'ramble-fund';

const isExpense = (x) => x && typeof x.title === 'string' && typeof x.paid === 'object' && typeof x.shares === 'object';

/** Whatever is in storage, the app gets a list it can use. */
export function loadExpenses() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter(isExpense) : [];
  } catch {
    return [];
  }
}

export function saveExpenses(expenses) {
  try {
    localStorage.setItem(KEY, JSON.stringify(expenses));
  } catch {
    // Storage can be full or switched off. The app still works for this visit.
  }
}
== solve src/App.jsx
import { useEffect, useReducer, useRef } from 'react';
import ExpenseForm from './ExpenseForm.jsx';
import ExpenseList from './ExpenseList.jsx';
import Balances from './Balances.jsx';
import Payments from './Payments.jsx';
import { balances } from './split.js';
import { settle } from './settle.js';
import { reducer, start } from './history.js';
import { loadExpenses, saveExpenses } from './storage.js';

export default function App() {
  const [{ expenses, past, message }, dispatch] = useReducer(reducer, null, () => start(loadExpenses()));
  const undoButton = useRef(null);
  const net = balances(expenses);

  useEffect(() => saveExpenses(expenses), [expenses]);

  useEffect(() => {
    function onKey(e) {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
      if (typing || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
      e.preventDefault();
      dispatch({ type: 'undo' });
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function remove(expense) {
    dispatch({ type: 'delete', expense });
    // The button that had focus is about to disappear, so move focus somewhere useful.
    requestAnimationFrame(() => undoButton.current.focus());
  }

  return (
    <main>
      <h1>Ramble fund</h1>
      <div className="column">
        <ExpenseForm onAdd={(expense) => dispatch({ type: 'add', expense })} />
        <ExpenseList expenses={expenses} onDelete={remove} />
        <div className="undo">
          <button type="button" ref={undoButton} disabled={past.length === 0} onClick={() => dispatch({ type: 'undo' })}>Undo</button>
          <p role="status">{message}</p>
        </div>
      </div>
      <div className="column">
        <Balances net={net} />
        <Payments payments={settle(net)} />
      </div>
    </main>
  );
}
== wrong src/storage.js | trusting whatever parses, so a saved object or null crashes the list
const KEY = 'ramble-fund';

export function loadExpenses() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveExpenses(expenses) {
  localStorage.setItem(KEY, JSON.stringify(expenses));
}
== wrong src/App.jsx | taking Ctrl+Z everywhere, which steals undo from the text boxes
import { useEffect, useReducer, useRef } from 'react';
import ExpenseForm from './ExpenseForm.jsx';
import ExpenseList from './ExpenseList.jsx';
import Balances from './Balances.jsx';
import Payments from './Payments.jsx';
import { balances } from './split.js';
import { settle } from './settle.js';
import { reducer, start } from './history.js';
import { loadExpenses, saveExpenses } from './storage.js';

export default function App() {
  const [{ expenses, past, message }, dispatch] = useReducer(reducer, null, () => start(loadExpenses()));
  const undoButton = useRef(null);
  const net = balances(expenses);

  useEffect(() => saveExpenses(expenses), [expenses]);

  useEffect(() => {
    function onKey(e) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
      e.preventDefault();
      dispatch({ type: 'undo' });
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function remove(expense) {
    dispatch({ type: 'delete', expense });
    // The button that had focus is about to disappear, so move focus somewhere useful.
    requestAnimationFrame(() => undoButton.current.focus());
  }

  return (
    <main>
      <h1>Ramble fund</h1>
      <div className="column">
        <ExpenseForm onAdd={(expense) => dispatch({ type: 'add', expense })} />
        <ExpenseList expenses={expenses} onDelete={remove} />
        <div className="undo">
          <button type="button" ref={undoButton} disabled={past.length === 0} onClick={() => dispatch({ type: 'undo' })}>Undo</button>
          <p role="status">{message}</p>
        </div>
      </div>
      <div className="column">
        <Balances net={net} />
        <Payments payments={settle(net)} />
      </div>
    </main>
  );
}
== why
Storage is input from outside your program, even though your program wrote it. An older release, another script or a curious user can all leave something odd there. Save the expenses and leave the balances out: they can always be worked out again, and two copies of one fact will one day disagree.
@end
