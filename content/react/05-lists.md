---
title: Lists and keys
goal: Draw, change and filter a list without mixing up its rows.
min: 20
v: 2
needs: react/forms, react/rendering
---
Three customers wait at a coffee counter, and you keep a note next to each name. What happens to the notes when the first customer moves to the back of the line?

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

## How React tells rows apart

To draw a list you turn an array of data into an array of elements with `map`. After a change React has the old array and the new one, and must work out which row is which. It goes by the `key` on each element.

@word ~key, keys :: A name you give an element in a list, such as `key={ticket.id}`, so React can tell it from its neighbours after a change.

@pic Keys that are positions
<svg viewBox="0 0 460 200">
  <text class="soft start" x="10" y="22">before</text>
  <rect class="box" x="10" y="34" width="140" height="56" rx="8"/>
  <text class="soft" x="80" y="56">key 0</text>
  <text x="80" y="78">Priya, latte</text>
  <rect class="box" x="160" y="34" width="140" height="56" rx="8"/>
  <text class="soft" x="230" y="56">key 1</text>
  <text x="230" y="78">Tom</text>
  <rect class="box" x="310" y="34" width="140" height="56" rx="8"/>
  <text class="soft" x="380" y="56">key 2</text>
  <text x="380" y="78">Lena</text>
  <text class="soft start" x="10" y="124">after Priya goes to the back</text>
  <rect class="bad" x="10" y="136" width="140" height="56" rx="8"/>
  <text class="soft" x="80" y="158">key 0</text>
  <text x="80" y="180">Tom, latte</text>
  <rect class="box" x="160" y="136" width="140" height="56" rx="8"/>
  <text class="soft" x="230" y="158">key 1</text>
  <text x="230" y="180">Lena</text>
  <rect class="box" x="310" y="136" width="140" height="56" rx="8"/>
  <text class="soft" x="380" y="158">key 2</text>
  <text x="380" y="180">Priya</text>
</svg>
== alt
With positions as keys, the typed word latte stays in the first row while the names move, so it ends up beside Tom.
@end

@rule How React matches items
1. Among one parent's children, React pairs an old element with a new one that has the **same key and type**. Without a key it pairs by **position**.
2. A paired component keeps its state and its DOM. Only what differs is updated.
3. An old element with no partner is removed with its state. A new one is created fresh.
4. Keys must be unique among **siblings** only.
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
+ The ticket's own `id` | Right. It belongs to that ticket and never changes.
- The ticket's title | Two customers can write the same title, and keys must be unique among siblings.

@end

## Put the key where the list is made

The key goes on the outermost thing that `map` returns. It's for React only, and the component doesn't receive it as a prop. If a component needs the id, pass it twice: `<Row key={t.id} id={t.id} />`.

@anatomy jsx A keyed list
{tickets.map((ticket) => (
  <Row key={ticket.id} ticket={ticket} />
))}
== part map :: One each | Makes one element per ticket.
== part key={ticket.id} :: Name | Read by React when it compares.
== part ticket={ticket} :: Data | The prop the component reads.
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

`Math.random()` silences that warning and is worse than no key. Every render hands out new names, so React finds no partner for any row. It builds them all again, and typed text and focus are lost.

## Change a list by making a new one

The rule for state holds for arrays: don't edit the one you have. Some familiar methods edit it anyway.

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

| Instead of | Use |
|---|---|
| `sort`, `reverse`, `splice` | `toSorted`, `toReversed`, `toSpliced` |
| `push` | `[...items, extra]` |
| `items[2] = changed` | `map`, returning the new object for that one |

An updated item keeps its id, so React keeps its row and changes only what differs.

## Show part of a list

A search box tempts you to keep a second array in state called `shown`. Then there are two lists to keep in step. Keep the full list and the search text, and work out what to show while rendering.

@pic One list in state, one worked out
<svg viewBox="0 0 460 140">
  <rect class="main" x="10" y="16" width="150" height="44" rx="8"/>
  <text x="85" y="44">all bikes</text>
  <rect class="main" x="10" y="76" width="150" height="44" rx="8"/>
  <text x="85" y="104">"cargo"</text>
  <path d="M160 38h50v30M160 98h50v-30M210 68h48"/>
  <path class="solid" d="M270 68l-12-7v14z"/>
  <rect class="good" x="270" y="46" width="180" height="44" rx="8"/>
  <text x="360" y="74">shown bikes</text>
</svg>
== alt
The full list and the search text are state. The shown list is calculated from them.
@end

A row that's filtered out leaves the tree, and any state **inside** it goes too. If a note must survive filtering, keep it with the data in the parent.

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
There's nothing to keep in step any more. Filtering a few hundred items on each drawing is quick. For very large lists, React has ways to keep the result, and you should measure before reaching for them.
@end

## Put it all together

This uses the whole unit: components and props, updates that copy, controlled inputs, a form and keys. Before you write, decide where each fact lives.

@web react The rota
A shop manager keeps a rota. Build it in `App.jsx`, with a `Row` component in `Row.jsx` if you like. A row can report a change to its parent through a prop such as `onChange(person)`.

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
label { display: block; margin-bottom: 8px; }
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
Yes, when the list never reorders and gains or loses items only at the end. Say that in an interview, and add that an id is safer when you have one.
? My data has no id. What do I do?
Give each item one when it enters your app, with `crypto.randomUUID()` in the code that creates or loads it. Never call it while rendering.
? How do I give a key when each item is two elements?
Use the long form of a fragment, `<Fragment key={id}>`, imported from `react`. The short `<>` can't take props.
@end

@card What goes wrong with the array index as a key when a list is reordered? :: React matches rows by position, so typed text and component state stay put while the data moves.
@card Where does the <code>key</code> go? :: On the outermost element or component that <code>map</code> returns.
@card How do you filter or sort a list for display? :: Keep the full list and the choice in state, and work out the shown list while rendering.
