---
title: Lists and keys
goal: Draw, change and filter a list without mixing up its rows.
min: 15
needs: react/state
---
@demo react Watch the notes
Type a different note next to each customer. Then press **Send first to the back**, and check who each note belongs to now.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [queue, setQueue] = useState(['Priya', 'Tom', 'Lena']);

  function rotate() {
    const [first, ...rest] = queue;
    setQueue([...rest, first]);
  }

  return (
    <>
      <button onClick={rotate}>Send first to the back</button>
      <ul>
        {queue.map((name, i) => (
          <li key={i}>
            {name} <input aria-label={`Note for ${name}`} />
          </li>
        ))}
      </ul>
    </>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('with the index as key, the note stays in its place while the names move', async () => {
  await user.type(screen.getByLabelText('Note for Priya'), 'latte');
  await user.click(screen.getByRole('button'));
  expect(screen.getByLabelText('Note for Tom')).toHaveValue('latte');
  expect(screen.getByLabelText('Note for Priya')).toHaveValue('');
});
== why
The names moved and the typed text didn't. Change `key={i}` to `key={name}` and try again.
@end

You draw a list by turning an array into an array of JSX, usually with `map`. The `key` on each item is how React recognises it from one drawing to the next.

With `key={i}`, the keys are 0, 1, 2 before and after. React concludes that the same three rows are still there with new text in them, so it rewrites the names and leaves each input, with what you typed, where it was.

@quiz Which makes a good key for a row of support tickets?
- The position in the array | It stays with the position, not the ticket, as you've seen.
- `Math.random()` | Every drawing gets new keys, so React throws each row away and builds it again. Typed text and focus are lost.
+ The ticket's `id` from the database | Right. It belongs to that ticket and never changes.
- The ticket's title | Two customers can write the same title, and keys must be unique among siblings.

@end

@spot jsx React warns that each child needs a unique key. Which line should have it and doesn't?
== code
function Row({ ticket }) {
  return <li>{ticket.title}</li>;  ~~ A key here is inside the component. React reads keys where the array is made.
}

function Tickets({ tickets }) {
  return (
    <ul>  ~~ There's only one list, so it needs no key.
      {tickets.map((ticket) => (
        <Row ticket={ticket} /> //!!
      ))}
    </ul>
  );
}
== why
The key goes on the outermost thing `map` returns: `<Row key={ticket.id} ticket={ticket} />`. It's for React only and doesn't arrive in `Row` as a prop.
@end

## Change the list by making a new one

The same rule as for objects applies: don't edit the array in state. Some familiar methods edit it anyway.

@predict js What does this print?
const queue = [3, 1, 2];
const sorted = queue.sort();

console.log(sorted === queue);
console.log(queue.join(' '));
== options
false\n3 1 2
true\n1 2 3
false\n1 2 3
== output
true
1 2 3
== why
`sort` rearranges the original and returns that same array, so React would see no change. `toSorted`, `toReversed` and `toSpliced` return new ones. So do `map`, `filter` and `[...spread]`.
@end

@fill js Remove one task and tick another, without editing the original array.
== code
const tasks = [
  { id: 1, title: 'Order beans', done: false },
  { id: 2, title: 'Fix grinder', done: false },
  { id: 3, title: 'Pay rent', done: false },
];

const left = tasks.[[filter]]((t) => t.id !== 1);
const ticked = left.[[map]]((t) => (t.id === 3 ? { ...t, done: [[!t.done||true]] } : t));

console.log(ticked.map((t) => `${t.title} ${t.done}`).join(', '));
console.log(tasks.length, tasks[2].done);
== output
Fix grinder false, Pay rent true
3 false
== why
`filter` removes, `map` replaces one and keeps the rest, and `[...tasks, extra]` adds. Each gives a new array.
@end

@web react Put the queue right
A repair shop keeps a note against each job. Give every row **Move up** and **Remove** buttons. A note must stay with its job, and new jobs from the form must work the same way.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [jobs, setJobs] = useState([
    { id: 'j1', title: 'Flat tyre' },
    { id: 'j2', title: 'New chain' },
    { id: 'j3', title: 'Brake check' },
  ]);

  function add(data) {
    setJobs([...jobs, { id: crypto.randomUUID(), title: data.get('title') }]);
  }

  return (
    <main>
      <ul>
        {jobs.map((job, i) => (
          <li key={i}>
            {job.title} <input aria-label={`Note for ${job.title}`} />
          </li>
        ))}
      </ul>
      <form action={add}>
        <label>
          New job <input name="title" required />
        </label>
        <button>Add</button>
      </form>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

export default function App() {
  const [jobs, setJobs] = useState([
    { id: 'j1', title: 'Flat tyre' },
    { id: 'j2', title: 'New chain' },
    { id: 'j3', title: 'Brake check' },
  ]);

  function add(data) {
    setJobs([...jobs, { id: crypto.randomUUID(), title: data.get('title') }]);
  }

  function moveUp(i) {
    if (i === 0) return;
    const next = [...jobs];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    setJobs(next);
  }

  return (
    <main>
      <ul>
        {jobs.map((job, i) => (
          <li key={job.id}>
            {job.title} <input aria-label={`Note for ${job.title}`} />
            <button onClick={() => moveUp(i)}>Move up</button>
            <button onClick={() => setJobs(jobs.filter((j) => j.id !== job.id))}>Remove</button>
          </li>
        ))}
      </ul>
      <form action={add}>
        <label>
          New job <input name="title" required />
        </label>
        <button>Add</button>
      </form>
    </main>
  );
}
== wrong src/App.jsx | adding the buttons but keeping the position as the key
import { useState } from 'react';

export default function App() {
  const [jobs, setJobs] = useState([
    { id: 'j1', title: 'Flat tyre' },
    { id: 'j2', title: 'New chain' },
    { id: 'j3', title: 'Brake check' },
  ]);

  function add(data) {
    setJobs([...jobs, { id: crypto.randomUUID(), title: data.get('title') }]);
  }

  function moveUp(i) {
    if (i === 0) return;
    const next = [...jobs];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    setJobs(next);
  }

  return (
    <main>
      <ul>
        {jobs.map((job, i) => (
          <li key={i}>
            {job.title} <input aria-label={`Note for ${job.title}`} />
            <button onClick={() => moveUp(i)}>Move up</button>
            <button onClick={() => setJobs(jobs.filter((j) => j.id !== job.id))}>Remove</button>
          </li>
        ))}
      </ul>
      <form action={add}>
        <label>
          New job <input name="title" required />
        </label>
        <button>Add</button>
      </form>
    </main>
  );
}
== tests
const row = (title) => screen.getByLabelText(`Note for ${title}`).closest('li');
const titles = () => $$('li input').map((x) => x.getAttribute('aria-label').replace('Note for ', ''));

test('Move up swaps a job with the one above', async () => {
  await user.click(within(row('Brake check')).getByRole('button', { name: 'Move up' }));
  expect(titles()).toEqual(['Flat tyre', 'Brake check', 'New chain']);
});
test('a note travels with its job', async () => {
  await user.type(screen.getByLabelText('Note for New chain'), 'call first');
  await user.click(within(row('New chain')).getByRole('button', { name: 'Move up' }));
  expect(screen.getByLabelText('Note for New chain')).toHaveValue('call first');
  expect(screen.getByLabelText('Note for Flat tyre')).toHaveValue('');
});
test('Remove takes away that job and no note jumps to another', async () => {
  await user.type(screen.getByLabelText('Note for New chain'), 'call first');
  await user.click(within(row('Flat tyre')).getByRole('button', { name: 'Remove' }));
  expect(titles()).toEqual(['New chain', 'Brake check']);
  expect(screen.getByLabelText('Note for New chain')).toHaveValue('call first');
});
test('an added job can be removed too', async () => {
  await user.type(screen.getByLabelText('New job'), 'Lamp{Enter}');
  await waitFor(() => expect(titles()).toHaveLength(4));
  await user.click(within(row('Lamp')).getByRole('button', { name: 'Remove' }));
  expect(titles()).toHaveLength(3);
});
== hint
Each job already has an `id`. Use it as the key.
== hint
To move up, copy the array with `[...jobs]`, then swap items `i - 1` and `i` in the copy. The first job has nowhere to go.
== why
The keys decide which row keeps which input. With `key={job.id}`, React moves the whole row, note and all.
@end

## Don't store the filtered list

A search box tempts you to keep a second array called `shown`. Now there are two lists to keep in step. Keep the full list and the search text, and work out what to show while drawing.

@web react The bike that goes missing
At this rental desk, a bike added during a search doesn't show up, even when it matches. It appears only after you type in the box again. Fix it so there's one list in state.
== file src/App.jsx
import { useState } from 'react';

const start = [
  { id: 1, name: 'City bike 7' },
  { id: 2, name: 'Cargo bike 2' },
  { id: 3, name: 'City bike 9' },
];

export default function App() {
  const [bikes, setBikes] = useState(start);
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(start);

  function search(text) {
    setQuery(text);
    setShown(bikes.filter((b) => b.name.toLowerCase().includes(text.toLowerCase())));
  }

  function addCargo() {
    setBikes([...bikes, { id: bikes.length + 1, name: `Cargo bike ${bikes.length + 1}` }]);
  }

  return (
    <main>
      <label>
        Search <input value={query} onChange={(e) => search(e.target.value)} />
      </label>
      <button onClick={addCargo}>Add cargo bike</button>
      <ul>
        {shown.map((bike) => (
          <li key={bike.id}>{bike.name}</li>
        ))}
      </ul>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

const start = [
  { id: 1, name: 'City bike 7' },
  { id: 2, name: 'Cargo bike 2' },
  { id: 3, name: 'City bike 9' },
];

export default function App() {
  const [bikes, setBikes] = useState(start);
  const [query, setQuery] = useState('');
  const shown = bikes.filter((b) => b.name.toLowerCase().includes(query.toLowerCase()));

  function addCargo() {
    setBikes([...bikes, { id: bikes.length + 1, name: `Cargo bike ${bikes.length + 1}` }]);
  }

  return (
    <main>
      <label>
        Search <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <button onClick={addCargo}>Add cargo bike</button>
      <ul>
        {shown.map((bike) => (
          <li key={bike.id}>{bike.name}</li>
        ))}
      </ul>
      {shown.length === 0 && <p>No bikes match.</p>}
    </main>
  );
}
== wrong src/App.jsx | filtering the list in state itself, so hidden bikes are gone for good
import { useState } from 'react';

const start = [
  { id: 1, name: 'City bike 7' },
  { id: 2, name: 'Cargo bike 2' },
  { id: 3, name: 'City bike 9' },
];

export default function App() {
  const [bikes, setBikes] = useState(start);
  const [query, setQuery] = useState('');

  function search(text) {
    setQuery(text);
    setBikes(bikes.filter((b) => b.name.toLowerCase().includes(text.toLowerCase())));
  }

  function addCargo() {
    setBikes([...bikes, { id: bikes.length + 1, name: `Cargo bike ${bikes.length + 1}` }]);
  }

  return (
    <main>
      <label>
        Search <input value={query} onChange={(e) => search(e.target.value)} />
      </label>
      <button onClick={addCargo}>Add cargo bike</button>
      <ul>
        {bikes.map((bike) => (
          <li key={bike.id}>{bike.name}</li>
        ))}
      </ul>
    </main>
  );
}
== tests
const names = () => screen.queryAllByRole('listitem').map((x) => x.textContent.trim());

test('searching narrows the list', async () => {
  await user.type(screen.getByLabelText('Search'), 'city');
  expect(names()).toEqual(['City bike 7', 'City bike 9']);
});
test('clearing the search brings every bike back', async () => {
  await user.type(screen.getByLabelText('Search'), 'cargo');
  await user.clear(screen.getByLabelText('Search'));
  expect(names()).toHaveLength(3);
});
test('a bike added during a search appears if it matches', async () => {
  await user.type(screen.getByLabelText('Search'), 'cargo');
  await user.click(screen.getByRole('button', { name: 'Add cargo bike' }));
  expect(names()).toEqual(['Cargo bike 2', 'Cargo bike 4']);
});
== hint
`shown` can be worked out from `bikes` and `query` every time the component is drawn.
== hint
Delete the `shown` state and write `const shown = bikes.filter(...)` in the body.
== why
There's nothing to keep in step any more. Filtering a few hundred items on each drawing is quick. For very large lists, React has ways to cache the result, and you should measure before reaching for them.
@end

@ask
? Is the index ever fine as a key?
Yes, when the list never reorders, loses items or gains them anywhere but the end, such as fixed lines of an address. It saves little, so prefer an id when you have one.
? My data has no id. What do I do?
Give each item one when it enters your app, with `crypto.randomUUID()` in the code that creates or loads it. Never call it while drawing.
? How do I give a key when each item is two elements?
Use the long form of a fragment: `<Fragment key={id}>`, imported from `react`. The short `<>` can't take props.
@end

@card What goes wrong with the array index as a key when a list is reordered? :: React matches rows by position, so typed text and component state stay put while the data moves.
@card Where does the `key` go? :: On the outermost element or component that `map` returns.
@card How do you filter a list for display? :: Keep the full list and the search text in state, and filter while drawing.
