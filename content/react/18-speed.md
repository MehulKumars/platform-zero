---
title: Speed
goal: Find out why a screen is slow, then fix the cause with the smallest change.
min: 28
needs: react/rendering, react/reducers-context
---
A dashboard's search box stutters. Each key press changes one short string, yet the letters lag behind the fingers. Nothing about the search is expensive, so something else must be running on every press.

@quiz `App` holds the search text and contains `<Chart />`, which gets no search text at all. You type a letter. Is `Chart` rendered again?
- No, because none of its props changed | A sensible guess, and a common wrong belief about React.
+ Yes, because its parent rendered | Right. By default, when a component renders, so does everything it renders.
- Only if it reads some state of its own | Its own state would be one more reason to render, and it isn't the only one.
@end

You met this rule in the rendering lesson: React calls the component whose state changed, then everything that component renders, whether or not their props changed. Usually nobody notices, because calling a function and comparing what it returns takes well under a millisecond.

A **render** is that call. It doesn't mean the page changed. After rendering, React compares the new elements with the last ones and touches the DOM only where they differ, which is the **commit**.

@quiz A table has 200 rows. A clock in the same component ticks, so React renders all 200 rows again. Their text is the same as before. What happens to the 200 rows in the DOM?
+ Nothing, because React finds no difference and leaves them alone | Right. The cost was 200 function calls and a comparison. The browser has nothing to redraw in those rows.
- They're removed and built again with the same text | That would lose focus and scroll position every second. React keeps the existing elements.
- Each one has its text set again, to the same value | React compares its new description with its previous one, not with the page, and writes nothing where they match.
@end

So an extra render is only a problem when it's slow, or when there are thousands of them. **Measure before you change anything.** With the React DevTools extension on your own computer:

1. Open your browser's developer tools and pick the **Profiler** tab that React added.
2. Press the record button, do the slow thing once, and press it again to stop.
3. Each bar in the chart is a commit. Click a tall one. In the chart below, the coloured components rendered and the grey ones didn't. The wider a coloured bar, the longer it took.

In the Profiler's settings you can also tick the option to record why each component rendered. Development mode runs much slower than the built app, so confirm anything important on a production build.

## Move the state before you reach for tools

A state change only renders the component that owns the state, and what's below it. So the first fix is to own the state lower down.

@web react Make typing fast again
`Chart` is slow and has nothing to do with the search. Change `App.jsx` so that typing never renders it. The console shows each time it does.
== file src/App.jsx
import { useState } from 'react';
import Chart from './Chart.jsx';

export default function App() {
  const [query, setQuery] = useState('');

  return (
    <main>
      <label>
        Find an order <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <p>Searching for: {query}</p>
      <Chart options={{ currency: 'EUR' }} />
    </main>
  );
}
== lock src/Chart.jsx
export default function Chart({ options }) {
  console.log('draw chart');
  const start = performance.now();
  while (performance.now() - start < 60) {} // stands in for heavy drawing
  return <p>Takings this week, in {options.currency}</p>;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import Chart from './Chart.jsx';

function Search() {
  const [query, setQuery] = useState('');
  return (
    <>
      <label>
        Find an order <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <p>Searching for: {query}</p>
    </>
  );
}

export default function App() {
  return (
    <main>
      <Search />
      <Chart options={{ currency: 'EUR' }} />
    </main>
  );
}
== wrong src/App.jsx | wrapping in memo while still passing a new object every time
import { memo, useState } from 'react';
import Chart from './Chart.jsx';

const Cached = memo(Chart);

export default function App() {
  const [query, setQuery] = useState('');

  return (
    <main>
      <label>
        Find an order <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <p>Searching for: {query}</p>
      <Cached options={{ currency: 'EUR' }} />
    </main>
  );
}
== tests
test('the search text still shows', async () => {
  await user.type(screen.getByLabelText('Find an order'), 'tea');
  expect(screen.getByText('Searching for: tea')).toBeVisible();
});
test('typing does not render the chart again', async () => {
  await user.type(screen.getByLabelText('Find an order'), 'tea');
  expect(logs().filter((l) => l === 'draw chart')).toHaveLength(1);
});
== hint
Which component really needs `query`? Give that part its own component, with the state inside it.
== why
State that lives lower down renders less. No caching, nothing to keep in step.
@end

Sometimes the state belongs to a box that has to *contain* the slow part, such as a panel that changes its own width. You can't move the slow part out of the box. You can still move **who creates it**.

@web react Widen the panel without redrawing the week
`Panel` has a **Wide** button. `Timetable` is slow and doesn't care how wide the panel is, but every press renders it again. Keep the button working and keep the timetable inside the panel, without using `memo`.
== file src/App.jsx
import { useState } from 'react';
import Timetable from './Timetable.jsx';

function Panel() {
  const [wide, setWide] = useState(false);
  return (
    <section style={{ width: wide ? 600 : 300, border: '1px solid #bbb', padding: 8 }}>
      <button aria-pressed={wide} onClick={() => setWide(!wide)}>Wide</button>
      <Timetable />
    </section>
  );
}

export default function App() {
  return <Panel />;
}
== lock src/Timetable.jsx
export default function Timetable() {
  console.log('draw timetable');
  const start = performance.now();
  while (performance.now() - start < 60) {} // stands in for heavy drawing
  return <p>Monday to Friday, 40 classes</p>;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import Timetable from './Timetable.jsx';

function Panel({ children }) {
  const [wide, setWide] = useState(false);
  return (
    <section style={{ width: wide ? 600 : 300, border: '1px solid #bbb', padding: 8 }}>
      <button aria-pressed={wide} onClick={() => setWide(!wide)}>Wide</button>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <Panel>
      <Timetable />
    </Panel>
  );
}
== wrong src/App.jsx | passing the component itself, so the panel still creates the element on every render
import { useState } from 'react';
import Timetable from './Timetable.jsx';

function Panel({ content: Content }) {
  const [wide, setWide] = useState(false);
  return (
    <section style={{ width: wide ? 600 : 300, border: '1px solid #bbb', padding: 8 }}>
      <button aria-pressed={wide} onClick={() => setWide(!wide)}>Wide</button>
      <Content />
    </section>
  );
}

export default function App() {
  return <Panel content={Timetable} />;
}
== tests
test('the button still widens the panel', async () => {
  const button = screen.getByRole('button', { name: 'Wide' });
  await user.click(button);
  expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(rect('section').width).toBeGreaterThan(500);
});
test('the timetable stays inside the panel', () => {
  expect(within($('section')).getByText(/40 classes/)).toBeVisible();
});
test('pressing Wide does not render the timetable again', async () => {
  await user.click(screen.getByRole('button', { name: 'Wide' }));
  await user.click(screen.getByRole('button', { name: 'Wide' }));
  expect(logs().filter((l) => l === 'draw timetable')).toHaveLength(1);
});
== hint
Which line creates the `<Timetable />` element? Could a component that doesn't re-render when you press the button write that line instead?
== hint
Let `Panel` take `children` and draw them. Write `<Timetable />` between `<Panel>` and `</Panel>` in `App`.
== why
`<Timetable />` is an element, an object made where the JSX is written. `App` made it, and `App` doesn't render when the panel's state changes. `Panel` renders, finds the very same object in `children` as last time, and React skips it.
@end

## memo, and why it often seems to do nothing

When you can't move state or elements, `memo(Component)` asks React to check the props first. When the parent renders, React compares each new prop with the previous one using `Object.is`. If all of them are the same, it skips the component.

@rule When a memo component renders again
1. Its own state changes.
2. A context it reads changes.
3. Its parent renders and at least one prop fails `Object.is`: a different number or string, or a **different** object, array or function, even with equal contents.

If none of these happens, React may skip it. Treat that as a speed-up React is allowed to ignore, so your code must still be correct if the component renders anyway.
@end

Rule 3 is where it goes wrong. Watch one prop undo the whole thing.

@walk js One new array, one wasted memo
`Menu` is wrapped in `memo`. These are the props it gets on two renders of its parent.
== code
const items = ['Tea', 'Soup'];
const before = { items, title: ['Drinks', 'today'] };
const after = { items, title: ['Drinks', 'today'] };

console.log(Object.is(before.items, after.items));
console.log(Object.is(before.title, after.title));
== step 2
| row Menu's last props: items | title
On the first render, `Menu` runs and React keeps the props it ran with.
== step 3
The parent renders again. The code writes `['Drinks', 'today']` a second time, and every time that line runs it builds a **new** array.
== step 5
| out: true
| ask: The two titles hold the same words. Are they the same value? :: no, they are two arrays | yes, the words match
React checks the first prop. `items` was created once, outside the render, so both sets of props hold the same array.
== step 6
| out: false
The titles are two arrays with equal contents, and `Object.is` doesn't look inside. One prop differs, so `Menu` renders, and so does everything inside it.
@end

A value that never changes can live outside the component. For one that's built from props or state, two hooks keep the result between renders: `useMemo(() => value, deps)` for a calculated value and `useCallback(fn, deps)` for a function. Each gives back last time's result while every dependency passes `Object.is`. React may also throw a cached result away and calculate it again, so neither is a place to store something you can't rebuild.

@spot jsx `Menu` is wrapped in `memo`, yet it renders on every key press. Which line undoes it?
== code
const Menu = memo(function Menu({ items, title, onPick }) { /* ... */ });

function Till({ items }) {
  const [note, setNote] = useState('');
  const pick = useCallback((id) => console.log(id), []);  ~~ This function is kept between renders.
  return (
    <>
      <input value={note} onChange={(e) => setNote(e.target.value)} />  ~~ This changes note, which is what you want.
      <Menu items={items} onPick={pick}
        title={['Drinks', 'today']} //!!
      />
    </>
  );
}
== why
The array is new each time, so one prop differs and `memo` renders anyway. Define it outside the component, since it never changes.
@end

@web react Pin one, render one
Pinning a ticket renders all three rows. Make it render only the row that changed.
== file src/App.jsx
import { useState } from 'react';

function Row({ ticket, onPin }) {
  console.log('draw row ' + ticket.id);
  return (
    <li>
      {ticket.title}{' '}
      <button aria-pressed={ticket.pinned} onClick={() => onPin(ticket.id)}>Pin {ticket.id}</button>
    </li>
  );
}

const START = [
  { id: 1, title: 'Refund not received', pinned: false },
  { id: 2, title: 'Cannot sign in', pinned: false },
  { id: 3, title: 'Wrong size sent', pinned: false },
];

export default function App() {
  const [tickets, setTickets] = useState(START);

  function pin(id) {
    setTickets(tickets.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t)));
  }

  return (
    <ul>
      {tickets.map((t) => <Row key={t.id} ticket={t} onPin={pin} />)}
    </ul>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { memo, useCallback, useState } from 'react';

const Row = memo(function Row({ ticket, onPin }) {
  console.log('draw row ' + ticket.id);
  return (
    <li>
      {ticket.title}{' '}
      <button aria-pressed={ticket.pinned} onClick={() => onPin(ticket.id)}>Pin {ticket.id}</button>
    </li>
  );
});

const START = [
  { id: 1, title: 'Refund not received', pinned: false },
  { id: 2, title: 'Cannot sign in', pinned: false },
  { id: 3, title: 'Wrong size sent', pinned: false },
];

export default function App() {
  const [tickets, setTickets] = useState(START);

  const pin = useCallback((id) => {
    setTickets((list) => list.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t)));
  }, []);

  return (
    <ul>
      {tickets.map((t) => <Row key={t.id} ticket={t} onPin={pin} />)}
    </ul>
  );
}
== wrong src/App.jsx | using memo on the row but handing it a new function every time
import { memo, useState } from 'react';

const Row = memo(function Row({ ticket, onPin }) {
  console.log('draw row ' + ticket.id);
  return (
    <li>
      {ticket.title}{' '}
      <button aria-pressed={ticket.pinned} onClick={() => onPin(ticket.id)}>Pin {ticket.id}</button>
    </li>
  );
});

const START = [
  { id: 1, title: 'Refund not received', pinned: false },
  { id: 2, title: 'Cannot sign in', pinned: false },
  { id: 3, title: 'Wrong size sent', pinned: false },
];

export default function App() {
  const [tickets, setTickets] = useState(START);

  function pin(id) {
    setTickets(tickets.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t)));
  }

  return (
    <ul>
      {tickets.map((t) => <Row key={t.id} ticket={t} onPin={pin} />)}
    </ul>
  );
}
== wrong src/App.jsx | keeping the function but never telling the row it may skip
import { useCallback, useState } from 'react';

function Row({ ticket, onPin }) {
  console.log('draw row ' + ticket.id);
  return (
    <li>
      {ticket.title}{' '}
      <button aria-pressed={ticket.pinned} onClick={() => onPin(ticket.id)}>Pin {ticket.id}</button>
    </li>
  );
}

const START = [
  { id: 1, title: 'Refund not received', pinned: false },
  { id: 2, title: 'Cannot sign in', pinned: false },
  { id: 3, title: 'Wrong size sent', pinned: false },
];

export default function App() {
  const [tickets, setTickets] = useState(START);

  const pin = useCallback((id) => {
    setTickets((list) => list.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t)));
  }, []);

  return (
    <ul>
      {tickets.map((t) => <Row key={t.id} ticket={t} onPin={pin} />)}
    </ul>
  );
}
== tests
test('pinning still works', async () => {
  await user.click(screen.getByRole('button', { name: 'Pin 2' }));
  expect(screen.getByRole('button', { name: 'Pin 2' })).toHaveAttribute('aria-pressed', 'true');
});
test('only the pinned row renders again', async () => {
  const before = logs().length;
  await user.click(screen.getByRole('button', { name: 'Pin 2' }));
  await user.click(screen.getByRole('button', { name: 'Pin 3' }));
  expect(logs().slice(before)).toEqual(['draw row 2', 'draw row 3']);
});
== hint
You need both halves: `memo` around `Row`, and `useCallback` around `pin`.
== hint
If `pin` reads `tickets`, it has to change when they do. Use `setTickets((list) => ...)` and the dependency list can be empty.
== why
Unchanged tickets are the same objects as before, and `pin` is the same function, so those rows are skipped.
@end

@why Why React doesn't skip for you
Calling a component again is the simplest rule that can't show stale data: whatever the function reads, it reads fresh. Skipping is only safe when nothing the output depends on has changed, and JavaScript lets a component read things React can't watch. So React made skipping something you ask for, and accepted that some renders are wasted.

The cost of asking by hand is code that's noisy and breaks quietly, as you've seen. **React Compiler** was built to take that work over.
@end

**React Compiler** is a tool you add to your build. It rewrites your components and hooks, before they reach the browser, so that values, functions and elements are reused when their inputs haven't changed. It works with React 17, 18 and 19, and it relies on your code following the Rules of React, such as not changing props or state in place.

It only looks inside components and hooks. A slow helper function called from three components is still calculated in each of them, because their caches are separate. It can't fix state that sits too high either, or a list of 5,000 rows. It doesn't run on this site.

## Three causes on one screen

A real slow screen often has more than one fault, and each needs its own fix.

@web react The slow front desk
Three things lag here. Typing a note draws the floor plan and the guest list. Pressing **Dim** draws the floor plan. Picking a guest draws the guest list, although the list itself didn't change. Fix all three in `App.jsx` and keep the screen working.
== file src/App.jsx
import { useState } from 'react';
import FloorPlan from './FloorPlan.jsx';
import GuestList from './GuestList.jsx';

const GUESTS = [
  { id: 1, name: 'Ines', left: false },
  { id: 2, name: 'Omar', left: false },
  { id: 3, name: 'Kofi', left: true },
];

function Dimmer() {
  const [dim, setDim] = useState(false);
  return (
    <section style={{ opacity: dim ? 0.4 : 1 }}>
      <button aria-pressed={dim} onClick={() => setDim(!dim)}>Dim</button>
      <FloorPlan />
    </section>
  );
}

export default function App() {
  const [note, setNote] = useState('');
  const [picked, setPicked] = useState('nobody');

  return (
    <main>
      <label>
        Note <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <p>{note.length} characters</p>
      <p>Picked: {picked}</p>
      <GuestList guests={GUESTS.filter((g) => !g.left)} onPick={(name) => setPicked(name)} />
      <Dimmer />
    </main>
  );
}
== lock src/FloorPlan.jsx
export default function FloorPlan() {
  console.log('draw plan');
  const start = performance.now();
  while (performance.now() - start < 40) {}
  return <p>Floor plan, 30 tables</p>;
}
== lock src/GuestList.jsx
import { memo } from 'react';

export default memo(function GuestList({ guests, onPick }) {
  console.log('draw guests');
  const start = performance.now();
  while (performance.now() - start < 40) {}
  return (
    <ul>
      {guests.map((g) => (
        <li key={g.id}><button onClick={() => onPick(g.name)}>{g.name}</button></li>
      ))}
    </ul>
  );
});
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import FloorPlan from './FloorPlan.jsx';
import GuestList from './GuestList.jsx';

const GUESTS = [
  { id: 1, name: 'Ines', left: false },
  { id: 2, name: 'Omar', left: false },
  { id: 3, name: 'Kofi', left: true },
];
const HERE = GUESTS.filter((g) => !g.left);

function Note() {
  const [note, setNote] = useState('');
  return (
    <>
      <label>
        Note <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <p>{note.length} characters</p>
    </>
  );
}

function Dimmer({ children }) {
  const [dim, setDim] = useState(false);
  return (
    <section style={{ opacity: dim ? 0.4 : 1 }}>
      <button aria-pressed={dim} onClick={() => setDim(!dim)}>Dim</button>
      {children}
    </section>
  );
}

export default function App() {
  const [picked, setPicked] = useState('nobody');

  return (
    <main>
      <Note />
      <p>Picked: {picked}</p>
      <GuestList guests={HERE} onPick={setPicked} />
      <Dimmer>
        <FloorPlan />
      </Dimmer>
    </main>
  );
}
== wrong src/App.jsx | keeping the function with useCallback while the filtered array is still new each time
import { useCallback, useState } from 'react';
import FloorPlan from './FloorPlan.jsx';
import GuestList from './GuestList.jsx';

const GUESTS = [
  { id: 1, name: 'Ines', left: false },
  { id: 2, name: 'Omar', left: false },
  { id: 3, name: 'Kofi', left: true },
];

function Note() {
  const [note, setNote] = useState('');
  return (
    <>
      <label>
        Note <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <p>{note.length} characters</p>
    </>
  );
}

function Dimmer({ children }) {
  const [dim, setDim] = useState(false);
  return (
    <section style={{ opacity: dim ? 0.4 : 1 }}>
      <button aria-pressed={dim} onClick={() => setDim(!dim)}>Dim</button>
      {children}
    </section>
  );
}

export default function App() {
  const [picked, setPicked] = useState('nobody');
  const pick = useCallback((name) => setPicked(name), []);

  return (
    <main>
      <Note />
      <p>Picked: {picked}</p>
      <GuestList guests={GUESTS.filter((g) => !g.left)} onPick={pick} />
      <Dimmer>
        <FloorPlan />
      </Dimmer>
    </main>
  );
}
== wrong src/App.jsx | fixing the props and the note, but leaving the dimmer to create the floor plan
import { useState } from 'react';
import FloorPlan from './FloorPlan.jsx';
import GuestList from './GuestList.jsx';

const HERE = [
  { id: 1, name: 'Ines' },
  { id: 2, name: 'Omar' },
];

function Note() {
  const [note, setNote] = useState('');
  return (
    <>
      <label>
        Note <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <p>{note.length} characters</p>
    </>
  );
}

function Dimmer() {
  const [dim, setDim] = useState(false);
  return (
    <section style={{ opacity: dim ? 0.4 : 1 }}>
      <button aria-pressed={dim} onClick={() => setDim(!dim)}>Dim</button>
      <FloorPlan />
    </section>
  );
}

export default function App() {
  const [picked, setPicked] = useState('nobody');

  return (
    <main>
      <Note />
      <p>Picked: {picked}</p>
      <GuestList guests={HERE} onPick={setPicked} />
      <Dimmer />
    </main>
  );
}
== tests
const count = (what) => logs().filter((l) => l === what).length;
test('the screen still works', async () => {
  await user.type(screen.getByLabelText('Note'), 'vip');
  expect(screen.getByText('3 characters')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Omar' }));
  expect(screen.getByText('Picked: Omar')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Kofi' })).toBeNull();
  expect(screen.getByText('Floor plan, 30 tables')).toBeVisible();
});
test('typing a note draws nothing slow', async () => {
  const plan = count('draw plan'), guests = count('draw guests');
  await user.type(screen.getByLabelText('Note'), 'vip');
  expect(count('draw plan') - plan).toBe(0);
  expect(count('draw guests') - guests).toBe(0);
});
test('dimming does not draw the floor plan', async () => {
  const plan = count('draw plan');
  await user.click(screen.getByRole('button', { name: 'Dim' }));
  expect(count('draw plan') - plan).toBe(0);
});
test('picking a guest does not draw the guest list', async () => {
  const guests = count('draw guests');
  await user.click(screen.getByRole('button', { name: 'Ines' }));
  await user.click(screen.getByRole('button', { name: 'Omar' }));
  expect(count('draw guests') - guests).toBe(0);
});
== hint
Take them one at a time. Who needs `note`? Where is `<FloorPlan />` written? `GuestList` is already a memo component, so which of its two props is new on every render?
== hint
Both are new. The filtered array can be built once, outside `App`. A state setter such as `setPicked` is already the same function on every render.
== why
Three causes, three small fixes: state moved down, an element created higher up, and two props that stopped changing. No new library and only the `memo` that was already there.
@end

## Send less, and draw less

The other two kinds of slowness aren't about re-rendering. A first visit can download code the reader never uses, and a long list can create thousands of elements at once. You met `lazy` and `Suspense` with boundaries. Use them here.

@web react Load the report when asked
The yearly report is rarely opened, but its code loads for everyone. Use `lazy` and `Suspense` so it loads on the first press.
== file src/App.jsx
import { useState } from 'react';
import Report from './Report.jsx';

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <h1>Front desk</h1>
      <button onClick={() => setOpen(true)}>Show report</button>
      {open && <Report />}
    </main>
  );
}
== lock src/Report.jsx
console.log('report code loaded');

export default function Report() {
  return <h2>Yearly report</h2>;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { Suspense, lazy, useState } from 'react';

const Report = lazy(() => import('./Report.jsx'));

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <h1>Front desk</h1>
      <button onClick={() => setOpen(true)}>Show report</button>
      {open && (
        <Suspense fallback={<p role="status">Loading report…</p>}>
          <Report />
        </Suspense>
      )}
    </main>
  );
}
== wrong src/App.jsx | adding Suspense but still importing the file at the top
import { Suspense, useState } from 'react';
import Report from './Report.jsx';

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <h1>Front desk</h1>
      <button onClick={() => setOpen(true)}>Show report</button>
      <Suspense fallback={<p role="status">Loading report…</p>}>
        {open && <Report />}
      </Suspense>
    </main>
  );
}
== tests
test('the report code is not loaded at the start', () => {
  expect(logs()).not.toContain('report code loaded');
});
test('pressing the button shows the report', async () => {
  await user.click(screen.getByRole('button', { name: 'Show report' }));
  expect(await screen.findByRole('heading', { name: 'Yearly report' })).toBeVisible();
  expect(logs()).toContain('report code loaded');
});
== hint
`const Report = lazy(() => import('./Report.jsx'));` goes outside the component. Remove the normal import.
== why
A dynamic `import()` lets the build tool put that file in a separate download. Declare the lazy component outside `App`, or it's recreated on every render.
@end

@web react Five thousand bookings
The list creates 5,000 elements to show ten. Render only the rows in view, plus a few spare. Keep the scrollbar honest: it should still be as long as all the rows.
== file src/App.jsx
import { useState } from 'react';

const ROWS = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: 'Booking #' + (i + 1) }));
const ROW = 30;
const HEIGHT = 300;

export default function App() {

  return (
    <div role="region" aria-label="Bookings" tabIndex={0} style={{ height: HEIGHT, overflow: 'auto' }}>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {ROWS.map((row) => (
          <li key={row.id} style={{ height: ROW }}>{row.name}</li>
        ))}
      </ul>
    </div>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

const ROWS = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: 'Booking #' + (i + 1) }));
const ROW = 30;
const HEIGHT = 300;

export default function App() {
  const [top, setTop] = useState(0);
  const first = Math.max(0, Math.floor(top / ROW) - 3);
  const last = Math.min(ROWS.length, Math.ceil((top + HEIGHT) / ROW) + 3);

  return (
    <div role="region" aria-label="Bookings" tabIndex={0} style={{ height: HEIGHT, overflow: 'auto' }} onScroll={(e) => setTop(e.currentTarget.scrollTop)}>
      <ul style={{ position: 'relative', height: ROWS.length * ROW, margin: 0, padding: 0, listStyle: 'none' }}>
        {ROWS.slice(first, last).map((row) => (
          <li key={row.id} style={{ position: 'absolute', top: (row.id - 1) * ROW, height: ROW }}>
            {row.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
== wrong src/App.jsx | rendering a slice without giving the list its full height
import { useState } from 'react';

const ROWS = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: 'Booking #' + (i + 1) }));
const ROW = 30;
const HEIGHT = 300;

export default function App() {
  const [top, setTop] = useState(0);
  const first = Math.max(0, Math.floor(top / ROW) - 3);
  const last = Math.min(ROWS.length, Math.ceil((top + HEIGHT) / ROW) + 3);

  return (
    <div role="region" aria-label="Bookings" tabIndex={0} style={{ height: HEIGHT, overflow: 'auto' }} onScroll={(e) => setTop(e.currentTarget.scrollTop)}>
      <ul style={{ position: 'relative', margin: 0, padding: 0, listStyle: 'none' }}>
        {ROWS.slice(first, last).map((row) => (
          <li key={row.id} style={{ height: ROW }}>
            {row.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
== wrong src/App.jsx | working out the slice but never listening for the scroll
import { useState } from 'react';

const ROWS = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: 'Booking #' + (i + 1) }));
const ROW = 30;
const HEIGHT = 300;

export default function App() {
  const [top, setTop] = useState(0);
  const first = Math.max(0, Math.floor(top / ROW) - 3);
  const last = Math.min(ROWS.length, Math.ceil((top + HEIGHT) / ROW) + 3);

  return (
    <div role="region" aria-label="Bookings" tabIndex={0} style={{ height: HEIGHT, overflow: 'auto' }}>
      <ul style={{ position: 'relative', height: ROWS.length * ROW, margin: 0, padding: 0, listStyle: 'none' }}>
        {ROWS.slice(first, last).map((row) => (
          <li key={row.id} style={{ position: 'absolute', top: (row.id - 1) * ROW, height: ROW }}>
            {row.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
== tests
test('only a screenful of rows exists', () => {
  expect($$('li').length).toBeGreaterThan(5);
  expect($$('li').length).toBeLessThan(40);
});
test('the scrollbar covers all the rows', () => {
  expect(screen.getByRole('region', { name: 'Bookings' }).scrollHeight).toBeGreaterThan(149000);
});
test('scrolling brings later rows into view', async () => {
  const box = screen.getByRole('region', { name: 'Bookings' });
  box.scrollTop = 3000;
  fireEvent.scroll(box);
  expect(await screen.findByText('Booking #105')).toBeVisible();
  expect($$('li').length).toBeLessThan(40);
});
== hint
Keep `scrollTop` in state. The first row in view is `Math.floor(scrollTop / ROW)`.
== hint
Give the `ul` a height of `ROWS.length * ROW` and `position: 'relative'`, then place each row with `position: 'absolute'` and its own `top`.
== why
This is **windowing**, and libraries such as TanStack Virtual handle the awkward parts, like rows of different heights. The cost: page search and screen readers can't reach rows that don't exist, so try paging first.
@end

@sort What would you try first?
== buckets
Move or split state
Load later
Render fewer elements
== items
1 Typing in one field re-renders a whole settings page | The field's state is probably too high.
2 The first visit downloads a chart library used on one rare screen | Load that screen's code when it's opened.
3 A table of 20,000 rows takes seconds to appear | Paging or windowing. Memo doesn't help a first render.
2 An emoji picker adds weight to every page | Import it when someone opens it.
== why
Name the symptom first. A slow start, a slow interaction and a slow list have different fixes.
@end

@ask
? Why not wrap everything in `memo`?
Comparing props costs a little, one unstable prop makes the comparison wasted work, and the code gets harder to read. Add it where the Profiler showed a slow component, or let the compiler do it.
? My component renders twice on load. Is that the problem?
In development, `StrictMode` renders twice on purpose to catch side effects. The built app renders once.
? Does `memo` help when the slow part is a context change?
No. A component that reads a context renders whenever its value changes, memo or not. Split the context, or read it higher up and pass a smaller prop down.
? Is a slow page always React's fault?
Often not. Large images, big downloads and slow requests are common causes. Check the browser's performance and network tools too.
@end

@card By default, when does a component render again? :: When its state or a context it reads changes, or when its parent renders.
@card Why can <code>memo</code> seem to do nothing? :: One prop is new each time, such as an object, array or function written during render.
@card What should you try before <code>memo</code>? :: Moving state down, or passing elements as children, so less depends on the change.
@card Why don't elements passed as <code>children</code> re-render with their wrapper? :: The element was made by the parent above. The wrapper gets the same object as last time, so React skips it.
