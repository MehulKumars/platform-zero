---
title: Speed
goal: Find out why a screen is slow, then fix the cause with the smallest change.
min: 20
v: 2
needs: react/rendering, react/reducers-context
---
A dashboard's search box stutters. Each key press changes one short string, yet the letters lag behind the fingers. Nothing about the search is expensive, so something else must be running on every press.

@quiz `App` holds the search text and contains `<Chart />`, which gets no search text at all. You type a letter. Is `Chart` rendered again?
- No, because none of its props changed | A sensible guess, and a common wrong belief about React.
+ Yes, because its parent rendered | Right. By default, when a component renders, so does everything it renders.
- Only if it reads some state of its own | Its own state would be one more reason to render, and it isn't the only one.
@end

@flow What one key press sets off
== between You | React | The page
== steps
1 > 2 a letter
2 . calls `App`, `Chart` and everything below
2 . compares the result with last time
2 > 3 changes only what differs
== note
The call is the **render**. Changing the page is the **commit**.
@end

A render doesn't mean the page changed. Calling a function and comparing what it returns usually takes well under a millisecond, so extra renders matter only when one is slow, or there are thousands.

## Measure first

Guessing which part is slow wastes hours. Use the React DevTools extension on your own computer.

@flow Recording one slow action
== between You | The Profiler tab
== steps
1 > 2 press record
1 . do the slow thing once
1 > 2 press stop
2 > 1 one bar for each commit
1 > 2 click a tall bar
2 > 1 which components rendered, and for how long
== note
Coloured components rendered and grey ones didn't. A wider coloured bar took longer.
@end

The Profiler's settings have an option to record why each component rendered. Development mode runs much slower than the built app, so confirm anything important on a production build.

@quiz A table has 200 rows. A clock in the same component ticks, so React renders all 200 rows again. Their text is the same as before. What happens to the 200 rows in the DOM?
+ Nothing, because React finds no difference and leaves them alone | Right. The cost was 200 function calls and a comparison. The browser has nothing to redraw in those rows.
- They're removed and built again with the same text | That would lose focus and scroll position every second. React keeps the existing elements.
- Each one has its text set again, to the same value | React compares its new description with its previous one, not with the page, and writes nothing where they match.
@end

## Move state before reaching for tools

A state change renders only the component that owns the state, and what's below it. So the first fix is to own the state lower down.

@pic The same state, owned lower down
<svg viewBox="0 0 460 190">
  <text class="soft" x="110" y="20">state in App</text>
  <rect class="mark" x="50" y="32" width="120" height="44" rx="8"/>
  <text x="110" y="59">App</text>
  <path d="M90 76L60 120M130 76l30 44"/>
  <rect class="mark" x="10" y="120" width="100" height="44" rx="8"/>
  <text x="60" y="147">input</text>
  <rect class="bad" x="120" y="120" width="100" height="44" rx="8"/>
  <text x="170" y="147">Chart</text>
  <text class="soft" x="345" y="20">state in Search</text>
  <rect class="box" x="285" y="32" width="120" height="44" rx="8"/>
  <text x="345" y="59">App</text>
  <path d="M325 76l-30 44M365 76l30 44"/>
  <rect class="mark" x="240" y="120" width="100" height="44" rx="8"/>
  <text x="290" y="147">Search</text>
  <rect class="box" x="350" y="120" width="100" height="44" rx="8"/>
  <text x="400" y="147">Chart</text>
</svg>
== alt
With state in App, a keystroke renders App, the input and the slow chart. With state in Search, only Search renders.
@end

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

### When the box must contain the slow part

A panel that changes its own width has to hold the slow part. You can't move that part out. You can still move who creates it.

@anatomy jsx Who writes the element
<Panel><Timetable /></Panel>
== part Panel :: Wrapper | Owns the width. It receives an element in `children`.
== part <Timetable /> :: Element | Made by the parent, which doesn't render when the width changes.
@end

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

## memo, and why it seems to do nothing

When you can't move state or elements, `memo(Component)` asks React to check the props first. If each new prop is the same as before by `Object.is`, React skips the component.

@rule When a memo component renders again
1. Its own state changes.
2. A context it reads changes.
3. Its parent renders and at least one prop fails `Object.is`: a different number or string, or a **different** object, array or function, even with equal contents.

If none of these happens, React may skip it. Treat that as a speed-up React is allowed to ignore, so your code must still be correct if the component renders anyway.
@end

@word memo :: A function that wraps a component so React can skip rendering it when its props haven't changed.

### One prop undoes it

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

### Keeping props the same

A value that never changes can live outside the component. For values built from props or state, two hooks keep a result between renders.

| Hook | Keeps | Written as |
|---|---|---|
| `useMemo` | a value | `useMemo(() => value, deps)` |
| `useCallback` | a function | `useCallback(fn, deps)` |

Each gives back last time's result while every dependency passes `Object.is`. React may throw a cached result away, so never store what you can't rebuild.

@word useCallback :: A hook that hands back the same function on every render until a dependency changes.

@web react Pin one, render one
Each row is given an `onPin` function, and pinning a ticket renders all three rows. Make it render only the row that changed.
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

## Load later, draw less

Two kinds of slowness aren't about rendering again. A first visit can download code the reader never uses. A long list can create thousands of elements at once.

For the first, `lazy` with `Suspense`, from the lesson on boundaries, downloads a screen's code when it's opened.

```jsx
const Report = lazy(() => import('./Report.jsx')); // outside the component
```

### Draw only the rows in view

@pic A window onto a long list
<svg viewBox="0 0 460 220">
  <rect class="dash" x="120" y="10" width="220" height="200" rx="8"/>
  <text class="soft" x="230" y="36">space for 5,000 rows</text>
  <rect class="main" x="90" y="70" width="280" height="84" rx="8"/>
  <text x="230" y="98">Booking #101</text>
  <text x="230" y="120">Booking #102</text>
  <text x="230" y="142">Booking #103</text>
  <text class="soft" x="230" y="190">nothing drawn here</text>
  <text class="soft" x="420" y="116">in view</text>
</svg>
== alt
A tall empty space stands for all the rows. Only the few rows inside the visible window are real elements.
@end

This is **windowing**. The list keeps its full height, so the scrollbar stays honest, and only the rows in view exist.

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

The price is that page search and screen readers can't reach rows that don't exist. Try paging first, or a library such as TanStack Virtual when rows differ in height.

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

## The compiler, and a real screen

**React Compiler** is a tool you add to your build. It rewrites your components and hooks so that values, functions and elements are reused when their inputs haven't changed. It works with React 17, 18 and 19, and it relies on your code following the Rules of React. It doesn't run on this site.

@pic What it can do, and what it can't
<svg viewBox="0 0 460 190">
  <rect class="good" x="10" y="12" width="210" height="166" rx="10"/>
  <text x="115" y="40">it does</text>
  <text x="115" y="80">reuse values</text>
  <text x="115" y="112">reuse functions</text>
  <text x="115" y="144">reuse elements</text>
  <rect class="bad" x="240" y="12" width="210" height="166" rx="10"/>
  <text x="345" y="40">it can't</text>
  <text x="345" y="80">move state down</text>
  <text x="345" y="112">shorten a list</text>
  <text x="345" y="144">share a cache</text>
</svg>
== alt
The compiler reuses values, functions and elements. It can't move state down, shorten a long list or share a cache between components.
@end

It looks only inside components and hooks. A slow helper called from three components is still worked out in each, because their caches are separate.

### Three causes on one screen

A slow screen often has more than one fault, and each needs its own fix.

@web react Five thousand bookings
The list creates 5,000 elements to show ten. Render only the rows in view, plus a few spare. Keep the scrollbar honest: it should still be as long as all the rows. `Math.floor` rounds a number down and `Math.ceil` rounds it up.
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

@why Why React doesn't skip for you
Calling a component again is the simplest rule that can't show stale data: whatever the function reads, it reads fresh. Skipping is only safe when nothing the output depends on has changed, and JavaScript lets a component read things React can't watch. So React made skipping something you ask for, and accepted that some renders are wasted.

The cost of asking by hand is code that's noisy and breaks quietly, as you've seen. **React Compiler** was built to take that work over.
@end

@ask
? An interviewer asks: "A screen is slow. What do you do?"
Name the symptom first: slow to load, slow to react or slow to scroll. Then say you'd measure with the Profiler on a production build, find the cause, and make the smallest fix: move state, pass elements, stabilise a prop, then memo. Finish by measuring again.
? An interviewer asks: "What makes a component render?"
Its own state, a context it reads, or its parent rendering. Props changing isn't on the list: without `memo`, a child renders with its parent even when its props are equal. Say that a render isn't a DOM change.
? Why not wrap everything in `memo`?
Comparing props costs a little, one unstable prop makes it wasted work, and the code gets harder to read. Add it where the Profiler showed a slow component, or let the compiler do it.
? Does `memo` help when the slow part is a context change?
No. A component that reads a context renders whenever its value changes. Split the context, or read it higher up and pass a smaller prop down.
@end

@card By default, when does a component render again? :: When its state or a context it reads changes, or when its parent renders.
@card Why can <code>memo</code> seem to do nothing? :: One prop is new each time, such as an object, array or function written during render.
@card What should you try before <code>memo</code>? :: Moving state down, or passing elements as children, so less depends on the change.
@card Why don't elements passed as <code>children</code> re-render with their wrapper? :: The element was made by the parent above. The wrapper gets the same object as last time, so React skips it.
