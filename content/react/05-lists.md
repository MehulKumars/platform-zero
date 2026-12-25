---
title: Lists and keys
goal: Draw, change and filter a list without mixing up its rows.
min: 30
needs: react/rendering
---
Three customers are waiting at a coffee counter, and you keep a note next to each name. What happens to the notes when the first customer moves to the back of the line?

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

## Why the notes stayed behind

You draw a list by turning an array of data into an array of elements, usually with `map`. After a state change, React has the old array of elements and the new one, and it must work out which is which. Is the first `li` of the new list the same row as the first `li` of the old one, or a different row that moved there?

It can't know from the data. It goes by the `key` you give each element.

@rule How React matches items in a list
1. Among the children of one parent, React pairs an old element with a new one that has the **same key and the same type**.
2. Without a key, it pairs by **position**: first with first, second with second.
3. A paired component keeps its state and its DOM. Only what differs is updated.
4. An old element with no partner is removed with its state. A new one with no partner is created fresh.
5. Keys must be unique among **siblings**. Two different lists may both use `1`.
6. `key` is for React only. The component doesn't receive it as a prop.
@end

@walk text A new customer joins at the front
Priya has "latte" typed in her note. Sam pushes in at position 0. Follow both ways of keying.
== step
| row Old, index keys: 0 Priya (latte) | 1 Tom
| row New data: Sam | Priya | Tom
With `key={i}` the new keys are 0, 1 and 2, because keys are positions.
== step
| row Pairs: 0 with 0 | 1 with 1 | 2 is new
| ask: Which name ends up beside the typed "latte"? :: Sam | Priya | nobody
| row Result, index keys: 0 Sam (latte) | 1 Priya | 2 Tom
React sees key 0 before and after, so it keeps that row and changes its name from Priya to Sam. The typed text is part of the row, so it stays. The row it builds is the last one, and it's labelled Tom.
== step
| row Old, id keys: p Priya (latte) | t Tom
| row New data: s Sam | p Priya | t Tom
Now the same event with `key={customer.id}`.
== step
| row Pairs: p with p | t with t | s is new
| row Result, id keys: s Sam | p Priya (latte) | t Tom
The keys say that Priya and Tom are the rows they were. React builds one new row, for Sam, and puts it in front. The note is beside Priya.
@end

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

@why Why React needs you to name the rows
Comparing two arrays by position is one quick pass and needs no help from you. It's right when nothing moves, and wrong as soon as something does.

React could try to guess by comparing contents, but two rows may look identical while one holds typed text and the other doesn't. Only your data knows which is which. A key is how you pass that knowledge on.
@end


People sometimes silence the warning with `Math.random()`. The warning goes, and every render now hands out new names, so React finds no partner for any row.

@demo react Keys that never match
Type in either box.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [presses, setPresses] = useState(0);
  return (
    <>
      <button onClick={() => setPresses(presses + 1)}>Ring the bell ({presses})</button>
      <ul>
        {['Priya', 'Tom'].map((name) => (
          <li key={Math.random()}>
            <input aria-label={`Note for ${name}`} />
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
test('every render throws the rows away, typed text included', async () => {
  const first = screen.getByLabelText('Note for Tom');
  await user.type(first, 'oat milk');
  await user.click(screen.getByRole('button'));
  const now = screen.getByLabelText('Note for Tom');
  expect(now).toHaveValue('');
  expect(now === first).toBe(false);
});
== why
Press the button after typing. A new key means "a different row", so rule 4 removes the old input and builds another. Change the key to `name` and the text survives. The waste costs speed, but losing what people typed is the real damage.
@end


## Change the list by making a new one

The rule for objects in state holds for arrays: don't edit the one you have. Some familiar methods edit it anyway.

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

To change one item, `map` over the list and return a new object for that item and the old object for the rest, as you saw in the state lesson. The key stays the same, so React keeps the row and updates what differs.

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

A search box tempts you to keep a second array in state called `shown`. Then there are two lists to keep in step. Keep the full list and the search text, and work out what to show while rendering. Sorting is the same: `toSorted` during render, with only the chosen order in state.

A row that's filtered out leaves the tree, so by rule 4 any state **inside** it is gone when it comes back. If a note or a tick must survive filtering, keep it in the data in the parent.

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

## Put the unit together

This last one uses everything from the first five lessons: components and props, state updates that copy, controlled inputs, a form and keys.

@web react The rota
A shop manager keeps a rota. Build it in `App.jsx`, with a `Row` component in `Row.jsx` if you like.

- Each person in `people.js` is a list item showing their name, a text box labelled **Note for NAME** and a button **Rename NAME**.
- A form with a box **New name** and a button **Add** adds a person. Ignore an empty or all-space name. Empty the box afterwards.
- **Rename** turns the name into a box labelled **Name** with a **Save** button. Saving changes the name and keeps the note.
- A box labelled **Search** shows only names that contain the text, ignoring case.
- A checkbox labelled **A to Z** sorts by name. Unticked, people appear in the order they were added.

A note must survive renaming, searching and sorting.
== file src/App.jsx
import { useState } from 'react';
import { people } from './people.js';

export default function App() {
  const [staff, setStaff] = useState(people);

  return (
    <main>
      <h1>Rota</h1>
      <ul>
        {staff.map((person) => (
          <li key={person.id}>{person.name}</li>
        ))}
      </ul>
    </main>
  );
}
== file src/Row.jsx
// Optional: one person's row.
== file src/style.css
li { margin-bottom: 8px; }
label { margin-right: 8px; }
== lock src/people.js
export const people = [
  { id: 'a', name: 'Meera', note: '' },
  { id: 'b', name: 'Jonas', note: '' },
  { id: 'c', name: 'Adwoa', note: '' },
];
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Row.jsx
import { useState } from 'react';

export default function Row({ person, onChange }) {
  const [draft, setDraft] = useState(null);

  function save(e) {
    e.preventDefault();
    const name = draft.trim();
    if (name) onChange({ ...person, name });
    setDraft(null);
  }

  return (
    <li>
      {draft === null ? (
        <>
          {person.name} <button onClick={() => setDraft(person.name)}>Rename {person.name}</button>
        </>
      ) : (
        <form onSubmit={save}>
          <label>
            Name <input value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
          <button>Save</button>
        </form>
      )}
      <label>
        Note for {person.name}
        <input value={person.note} onChange={(e) => onChange({ ...person, note: e.target.value })} />
      </label>
    </li>
  );
}
== solve src/App.jsx
import { useState } from 'react';
import { people } from './people.js';
import Row from './Row.jsx';

export default function App() {
  const [staff, setStaff] = useState(people);
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [sorted, setSorted] = useState(false);

  const found = staff.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  const shown = sorted ? found.toSorted((a, b) => a.name.localeCompare(b.name)) : found;

  function add(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setStaff([...staff, { id: crypto.randomUUID(), name: name.trim(), note: '' }]);
    setName('');
  }

  function update(changed) {
    setStaff(staff.map((p) => (p.id === changed.id ? changed : p)));
  }

  return (
    <main>
      <h1>Rota</h1>
      <label>
        Search <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <label>
        <input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} /> A to Z
      </label>
      <ul>
        {shown.map((person) => (
          <Row key={person.id} person={person} onChange={update} />
        ))}
      </ul>
      <form onSubmit={add}>
        <label>
          New name <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button>Add</button>
      </form>
    </main>
  );
}
== wrong src/App.jsx | keeping each note inside its row, so a note is lost when search hides the row
import { useState } from 'react';
import { people } from './people.js';
import Row from './Row.jsx';

export default function App() {
  const [staff, setStaff] = useState(people);
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [sorted, setSorted] = useState(false);

  const found = staff.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  const shown = sorted ? found.toSorted((a, b) => a.name.localeCompare(b.name)) : found;

  function add(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setStaff([...staff, { id: crypto.randomUUID(), name: name.trim(), note: '' }]);
    setName('');
  }

  function update(changed) {
    setStaff(staff.map((p) => (p.id === changed.id ? changed : p)));
  }

  return (
    <main>
      <h1>Rota</h1>
      <label>
        Search <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <label>
        <input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} /> A to Z
      </label>
      <ul>
        {shown.map((person) => (
          <Row key={person.id} person={person} onChange={update} />
        ))}
      </ul>
      <form onSubmit={add}>
        <label>
          New name <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button>Add</button>
      </form>
    </main>
  );
}
== also src/Row.jsx
import { useState } from 'react';

export default function Row({ person, onChange }) {
  const [draft, setDraft] = useState(null);
  const [note, setNote] = useState('');

  function save(e) {
    e.preventDefault();
    const name = draft.trim();
    if (name) onChange({ ...person, name });
    setDraft(null);
  }

  return (
    <li>
      {draft === null ? (
        <>
          {person.name} <button onClick={() => setDraft(person.name)}>Rename {person.name}</button>
        </>
      ) : (
        <form onSubmit={save}>
          <label>
            Name <input value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
          <button>Save</button>
        </form>
      )}
      <label>
        Note for {person.name}
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
    </li>
  );
}
== wrong src/App.jsx | sorting the list in state itself, so the added order is lost
import { useState } from 'react';
import { people } from './people.js';
import Row from './Row.jsx';

export default function App() {
  const [staff, setStaff] = useState(people);
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [sorted, setSorted] = useState(false);

  const shown = staff.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

  function add(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setStaff([...staff, { id: crypto.randomUUID(), name: name.trim(), note: '' }]);
    setName('');
  }

  function update(changed) {
    setStaff(staff.map((p) => (p.id === changed.id ? changed : p)));
  }

  function sort(on) {
    setSorted(on);
    if (on) setStaff(staff.toSorted((a, b) => a.name.localeCompare(b.name)));
  }

  return (
    <main>
      <h1>Rota</h1>
      <label>
        Search <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <label>
        <input type="checkbox" checked={sorted} onChange={(e) => sort(e.target.checked)} /> A to Z
      </label>
      <ul>
        {shown.map((person) => (
          <Row key={person.id} person={person} onChange={update} />
        ))}
      </ul>
      <form onSubmit={add}>
        <label>
          New name <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button>Add</button>
      </form>
    </main>
  );
}
== tests
const note = (name) => screen.getByLabelText(`Note for ${name}`);
const names = () => screen.queryAllByRole('listitem').map((li) => ['Meera', 'Jonas', 'Adwoa', 'Bela', 'Noor'].find((n) => li.textContent.includes(n)));
const add = async (name) => {
  await user.type(screen.getByLabelText('New name'), name);
  await user.click(screen.getByRole('button', { name: 'Add' }));
};

test('adding works, empties the box and ignores blank names', async () => {
  await add('Bela');
  expect(names()).toEqual(['Meera', 'Jonas', 'Adwoa', 'Bela']);
  expect(screen.getByLabelText('New name')).toHaveValue('');
  await add('   ');
  expect(screen.getAllByRole('listitem')).toHaveLength(4);
});
test('renaming changes the name and keeps the note', async () => {
  await user.type(note('Jonas'), 'late shift');
  await user.click(screen.getByRole('button', { name: 'Rename Jonas' }));
  const box = screen.getByLabelText('Name');
  await user.clear(box);
  await user.type(box, 'Noor');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(note('Noor')).toHaveValue('late shift');
});
test('search ignores case, and a hidden note comes back', async () => {
  await user.type(note('Meera'), 'keys');
  await user.type(screen.getByLabelText('Search'), 'ADW');
  expect(names()).toEqual(['Adwoa']);
  await user.clear(screen.getByLabelText('Search'));
  expect(note('Meera')).toHaveValue('keys');
});
test('A to Z sorts, and unticking restores the added order', async () => {
  await user.type(note('Meera'), 'keys');
  await user.click(screen.getByLabelText('A to Z'));
  expect(names()).toEqual(['Adwoa', 'Jonas', 'Meera']);
  expect(note('Meera')).toHaveValue('keys');
  await user.click(screen.getByLabelText('A to Z'));
  expect(names()).toEqual(['Meera', 'Jonas', 'Adwoa']);
});
== hint
Start by deciding what's in state: the people (with their notes), the text in the new name box, the search text and whether A to Z is ticked. The visible list is worked out from those.
== hint
A note is a field of the person. Its `onChange` replaces that one person with `map`, by `id`.
== hint
Whether a row is being renamed can be state inside `Row`. Store the draft name there, `null` when not renaming.
== why
The note lives in the data, so it survives anything done to the list's appearance. The rename draft lives in the row, because nobody else needs it and losing it on a search is harmless. Choosing the home of each fact is the skill the next units build on.
@end

@ask
? Is the index ever fine as a key?
Yes, when the list never reorders and never gains or loses items anywhere but the end, and you know it'll stay that way. It saves little, so prefer an id when you have one.
? My data has no id. What do I do?
Give each item one when it enters your app, with `crypto.randomUUID()` in the code that creates or loads it. Never call it while rendering.
? How do I give a key when each item is two elements?
Use the long form of a fragment, `<Fragment key={id}>`, imported from `react`. The short `<>` can't take props.
? My component needs the id. Can it read `key`?
No. Pass it twice: `<Row key={t.id} id={t.id} />`.
@end

@card What goes wrong with the array index as a key when a list is reordered? :: React matches rows by position, so typed text and component state stay put while the data moves.
@card Where does the <code>key</code> go? :: On the outermost element or component that <code>map</code> returns.
@card Why is <code>Math.random()</code> a bad key? :: Every render gives new keys, so every row is destroyed and rebuilt, losing what was in it.
@card How do you filter or sort a list for display? :: Keep the full list and the choice in state, and work out the shown list while rendering.
