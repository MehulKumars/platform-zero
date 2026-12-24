---
title: Speed
goal: Find out why a screen is slow, then fix the cause with the smallest change.
min: 16
needs: react/state, react/sharing-state
---
A dashboard's search box stutters. Each key press changes one string, yet the letters lag behind the fingers. To fix that you need to know what React actually redraws. A **render** is React calling your component to find out what it should show.

@quiz `App` holds the search text and contains `<Chart />`, which gets no search text at all. You type a letter. Is `Chart` rendered again?
- No, because none of its props changed | A sensible guess, and the most common wrong belief about React.
+ Yes, because its parent rendered | Right. By default, when a component renders, so does everything it renders.
- Only if it reads some state of its own | Its own state would be one more reason, not the only one.

@end

Rendering isn't the same as changing the page. React compares the results and touches only what differs, so most extra renders cost almost nothing. **Measure first.** In a real project, record the slow action with the Profiler in React DevTools and look for what takes the time.

## Move state down before reaching for tools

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

When you can't move the state, `memo(Component)` tells React to skip it if every prop is **the same** as last time. "Same" is stricter than it sounds.

@predict js What does this print?
const before = { currency: 'EUR' };
const after = { currency: 'EUR' };

console.log(Object.is(before, after));
console.log(Object.is(before.currency, after.currency));
console.log(Object.is(before, before));
== options
true\ntrue\ntrue
false\ntrue\ntrue
false\nfalse\ntrue
== output
false
true
true
== why
Two objects with equal contents are still two objects. Objects, arrays and functions written inside a component are new on every render.
@end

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

Two hooks keep a value the same between renders: `useMemo` for a calculated value, `useCallback` for a function. Each recalculates only when its dependencies change.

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

**React Compiler**, a build tool you opt into, adds this kind of caching for you, to components and hooks that follow the rules of React. It doesn't run on this site. In projects that use it, write plain code and keep `useMemo` and `useCallback` for the cases where measuring shows you need control.

## Send less, and draw less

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
Comparing props costs a little, one unstable prop defeats it, and the code gets noisier. The compiler does this better than we do by hand.
? My component renders twice on load. Is that the problem?
In development, `StrictMode` renders twice on purpose to catch side effects. Measure a production build.
? Is a slow page always React's fault?
Often not. Large images, big downloads and slow requests are common causes. Check the browser's performance and network tools too.
@end

@card By default, when does a component render again? :: When its state or a context it reads changes, or when its parent renders.
@card Why can `memo` seem to do nothing? :: One prop is new each time, such as an object, array or function written during render.
@card What should you try before `memo`? :: Moving state down, or passing elements as children, so less depends on the change.
