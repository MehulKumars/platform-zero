---
title: Loading and failing
goal: Place Suspense and error boundaries so one slow or broken part doesn't take the whole screen.
min: 20
v: 2
needs: react/actions
---
A bakery's order page has a heading, a list of breads and a small box of reviews. One review arrives from the server without an author.

@demo react One bad review
Press **Show reviews** and see how much of the page is left.
== file src/App.jsx
import { useState } from 'react';

const reviews = [
  { id: 1, text: 'Great rye.', author: { name: 'Noor' } },
  { id: 2, text: 'Still warm at nine.', author: null },
];

function Reviews() {
  return (
    <ul>
      {reviews.map((r) => (
        <li key={r.id}>{r.text} {r.author.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <h1>Crumb & Co</h1>
      <p>Sourdough, rye, focaccia.</p>
      <button onClick={() => setOpen(true)}>Show reviews</button>
      {open && <Reviews />}
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('one crash removes the whole page', async () => {
  await user.click(screen.getByRole('button', { name: 'Show reviews' }));
  await wait(100);
  expect(screen.queryByRole('heading')).toBeNull();
});
== why
`r.author.name` throws for the second review. When an error is thrown while React is rendering and nothing catches it, React removes the **whole** tree. A half-built screen could show wrong prices or buttons that do the wrong thing, so React shows nothing.
@end

@pic What you want, against what you got
<svg viewBox="0 0 460 200">
  <text x="115" y="20">no boundary</text>
  <rect class="bad" x="20" y="32" width="190" height="150" rx="10"/>
  <text class="soft" x="115" y="112">blank page</text>
  <text x="345" y="20">with a boundary</text>
  <rect class="box" x="250" y="32" width="190" height="150" rx="10"/>
  <rect class="good" x="262" y="44" width="166" height="32" rx="6"/>
  <text x="345" y="65">heading</text>
  <rect class="good" x="262" y="84" width="166" height="32" rx="6"/>
  <text x="345" y="105">breads</text>
  <rect class="bad" x="262" y="124" width="166" height="46" rx="6"/>
  <text x="345" y="152">reviews broke</text>
</svg>
== alt
Without a boundary the whole page goes blank. With a boundary around the reviews, the heading and breads stay and only the reviews box shows the failure.
@end

A **boundary** is a component you wrap around part of the tree to say what appears there when that part can't. React has two. **Suspense** covers "not ready yet". An **error boundary** covers "broke".

@word ~boundary, boundaries :: A wrapper around part of the screen that decides what shows when that part is still loading or has crashed.

## Not ready yet

A component can **suspend**: it tells React "I can't render yet, I'm waiting". React then shows the `fallback` of the nearest `<Suspense>` above it, and tries again when the wait is over.

@anatomy jsx Suspense, taken apart
<Suspense fallback={<p>Loading chart…</p>}>
  <Chart />
</Suspense>
== part fallback :: Placeholder | Shown while something inside is waiting.
== part <Chart /> :: Content | Anything that might suspend goes inside.
@end

@word ~suspend, suspends, suspended :: To tell React "not ready yet", so that it shows the nearest placeholder and tries again later.

### Two things that suspend

`use(promise)` reads a promise's value while rendering. `lazy` loads a component's code the first time it's drawn:

```jsx
const Chart = lazy(() => import('./Chart.jsx')); // outside any component
```

The promise given to `use` must be **the same one** on every render. A new promise is never finished when React first looks, so it comes from a cache, a library or a tool such as Next.js.

@flow A promise made new on every render
== between Weather | React
== steps
1 . renders, makes a new fetch
1 > 2 suspends on it
2 . the answer arrives, renders again
1 . makes a new fetch again
1 > 2 suspends on the new one
== note
It goes round for ever. A cache hands back the same promise.
@end

@spot jsx This component shows its fallback over and over and never its content. Which line is to blame?
== code
function Weather({ city }) {
  const promise = fetch(`/api/weather/${city}`).then((r) => r.json()); //!!
  const report = use(promise);  ~~ Reading a promise with use is right. The trouble is which promise it gets.
  return <p>{report.summary}</p>;  ~~ Only reached once there's a report. Fine.
}
== why
Each render makes a new request and a new promise, which React has never seen finish. Keep promises in a cache keyed by `city`, or let a data library hand you one.
@end

In the next exercise `getStop()` in `api.js` does the caching for you.

@web react Stops on demand
Read the stop with `use(getStop(id))`. Show its `name` as a heading, with the `next` departure underneath. Put a Suspense boundary around it, with a `role="status"` fallback. When you switch stops, keep the old one on screen until the new one is ready.
== file src/App.jsx
import { useState } from 'react';
import { getStop } from './api.js';

function Stop({ id }) {
  return <p>Stop: {id}</p>;
}

export default function App() {
  const [id, setId] = useState(null);
  const pick = (next) => setId(next);

  return (
    <main>
      <button onClick={() => pick('harbour')}>Harbour</button>
      <button onClick={() => pick('museum')}>Museum</button>
      {id && <Stop id={id} />}
    </main>
  );
}
== lock src/api.js
const stops = {
  harbour: { name: 'Harbour', next: 'Ferry at 10:15' },
  museum: { name: 'Museum', next: 'Tram at 10:22' },
};
const cache = new Map();

export function getStop(id) {
  if (!cache.has(id)) {
    cache.set(id, new Promise((resolve) => setTimeout(() => resolve(stops[id]), 400)));
  }
  return cache.get(id);
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { Suspense, startTransition, use, useState } from 'react';
import { getStop } from './api.js';

function Stop({ id }) {
  const stop = use(getStop(id));
  return (
    <section>
      <h2>{stop.name}</h2>
      <p>{stop.next}</p>
    </section>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  const pick = (next) => startTransition(() => setId(next));

  return (
    <main>
      <button onClick={() => pick('harbour')}>Harbour</button>
      <button onClick={() => pick('museum')}>Museum</button>
      {id && (
        <Suspense fallback={<p role="status">Loading stop…</p>}>
          <Stop id={id} />
        </Suspense>
      )}
    </main>
  );
}
== wrong src/App.jsx | switching without a transition, so the fallback hides what was already showing
import { Suspense, startTransition, use, useState } from 'react';
import { getStop } from './api.js';

function Stop({ id }) {
  const stop = use(getStop(id));
  return (
    <section>
      <h2>{stop.name}</h2>
      <p>{stop.next}</p>
    </section>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  const pick = (next) => setId(next);

  return (
    <main>
      <button onClick={() => pick('harbour')}>Harbour</button>
      <button onClick={() => pick('museum')}>Museum</button>
      {id && (
        <Suspense fallback={<p role="status">Loading stop…</p>}>
          <Stop id={id} />
        </Suspense>
      )}
    </main>
  );
}
== wrong src/App.jsx | using use() with no Suspense boundary above it
import { Suspense, startTransition, use, useState } from 'react';
import { getStop } from './api.js';

function Stop({ id }) {
  const stop = use(getStop(id));
  return (
    <section>
      <h2>{stop.name}</h2>
      <p>{stop.next}</p>
    </section>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  const pick = (next) => startTransition(() => setId(next));

  return (
    <main>
      <button onClick={() => pick('harbour')}>Harbour</button>
      <button onClick={() => pick('museum')}>Museum</button>
      {id && <Stop id={id} />}
    </main>
  );
}
== tests
test('shows a loading message, then the stop', async () => {
  await user.click(screen.getByRole('button', { name: 'Harbour' }));
  expect(screen.getByRole('status')).toBeVisible();
  expect(await screen.findByRole('heading', { name: 'Harbour' })).toBeVisible();
});
test('the old stop stays while the new one loads', async () => {
  await user.click(screen.getByRole('button', { name: 'Harbour' }));
  await screen.findByRole('heading', { name: 'Harbour' });
  await user.click(screen.getByRole('button', { name: 'Museum' }));
  expect(screen.getByRole('heading', { name: 'Harbour' })).toBeVisible();
  expect(await screen.findByRole('heading', { name: 'Museum' })).toBeVisible();
});
== hint
`const stop = use(getStop(id));` inside `Stop`. The boundary goes in `App`, around `<Stop />`.
== hint
`startTransition(() => setId(next))` tells React to keep the current screen while the next one gets ready.
== hint
If the first load shows nothing at all, your boundary was on screen, empty, before the click. Render it together with the stop: `{id && <Suspense ...>}`.
== why
A transition doesn't swap something already shown for a fallback, even an empty boundary. A boundary that's new on screen does show its fallback.
@end

## Where the boundary goes

Boundaries nest like the layout does. The one that answers is the nearest one above the component that's waiting.

@pic Two boundaries, one inside the other
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="440" height="170" rx="12"/>
  <text class="soft start" x="24" y="34">outer: page spinner</text>
  <rect class="main" x="30" y="50" width="190" height="112" rx="8"/>
  <text x="125" y="112">Header</text>
  <rect class="mark" x="240" y="50" width="190" height="112" rx="8"/>
  <text class="soft" x="335" y="74">inner: placeholder</text>
  <text x="335" y="120">Reviews</text>
</svg>
== alt
The outer boundary holds the header and an inner boundary. The inner boundary holds the reviews.
@end

@rule How Suspense decides what you see
1. A component suspends. The **nearest** `<Suspense>` **above** it shows its fallback.
2. Everything inside one boundary appears **together**.
3. An inner boundary can't appear before the outer one.
4. Content already on screen that suspends again is **replaced** by the fallback, unless the update was a transition or deferred. A new `key` on the boundary does the same.
5. A component that suspends before it first appears keeps no state.
6. Waiting content is revealed at most once every 300 ms.
@end

### Which arrives when

@walk jsx A page that arrives in two parts
The header's data takes 1 second and the reviews take 3. Both requests start at once.
== code
<Suspense fallback={<PageSpinner />}>
  <Header />
  <Suspense fallback={<ReviewsPlaceholder />}>
    <Reviews />
  </Suspense>
</Suspense>
== step 1
| row Screen: page spinner
At 0 s neither is ready. `Header` suspends, and the nearest boundary above it is the outer one.
== step 2 3
| row Screen: header | reviews placeholder
At 1 s the header is ready, so the outer boundary opens. Inside it `Reviews` still waits, and its own boundary takes care of that.
== step 4
| row Screen: header | reviews
At 3 s the reviews replace their placeholder. The header isn't touched.
== step
| ask: Now the header takes 3 s and the reviews take 1 s. When do the reviews appear? :: At 3 s | At 1 s | Never
| row Screen: header | reviews
At 3 s, together with the header. The reviews were ready long before, but they sit inside the outer boundary, which is still waiting.
@end

`use`, `lazy` and data from a tool such as Next.js make a boundary show its fallback. A `fetch` inside an effect or a click handler doesn't.

@web react The film first, the reviews when they come
The film's details are quick and the reviews are slow, but the page shows nothing until both are in. Show "Loading film…" first. Once the film is there, show it with "Loading reviews…" below.
== file src/App.jsx
import { Suspense } from 'react';
import { Film, Reviews } from './parts.jsx';

export default function App() {
  return (
    <Suspense fallback={<p role="status">Loading film…</p>}>
      <Film />
      <Reviews />
    </Suspense>
  );
}
== lock src/parts.jsx
import { use } from 'react';
import { getFilm, getReviews } from './api.js';

export function Film() {
  const film = use(getFilm());
  return <h1>{film.title}</h1>;
}

export function Reviews() {
  const reviews = use(getReviews());
  return <ul>{reviews.map((r) => <li key={r}>{r}</li>)}</ul>;
}
== lock src/api.js
const cache = {};
const later = (value, ms) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

export const getFilm = () => (cache.film ??= later({ title: 'The Long Tide' }, 400));
export const getReviews = () => (cache.reviews ??= later(['Slow and lovely', 'Bring a coat'], 2200));
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { Suspense } from 'react';
import { Film, Reviews } from './parts.jsx';

export default function App() {
  return (
    <Suspense fallback={<p role="status">Loading film…</p>}>
      <Film />
      <Suspense fallback={<p role="status">Loading reviews…</p>}>
        <Reviews />
      </Suspense>
    </Suspense>
  );
}
== wrong src/App.jsx | two boundaries side by side, so the reviews announce themselves before there is a film
import { Suspense } from 'react';
import { Film, Reviews } from './parts.jsx';

export default function App() {
  return (
    <>
      <Suspense fallback={<p role="status">Loading film…</p>}>
        <Film />
      </Suspense>
      <Suspense fallback={<p role="status">Loading reviews…</p>}>
        <Reviews />
      </Suspense>
    </>
  );
}
== tests
test('one loading message at first', async () => {
  expect(screen.getByText('Loading film…')).toBeVisible();
  expect(screen.queryByText('Loading reviews…')).toBeNull();
});
test('the film appears while the reviews are still coming', async () => {
  expect(await screen.findByRole('heading', { name: 'The Long Tide' })).toBeVisible();
  expect(screen.getByText('Loading reviews…')).toBeVisible();
});
test('then the reviews arrive', async () => {
  expect(await screen.findByText('Bring a coat', undefined, { timeout: 5000 })).toBeVisible();
  expect(screen.queryByText(/Loading/)).toBeNull();
});
== hint
Keep the outer boundary. Only one of the two components needs a second one around it.
== hint
Put a `<Suspense>` around `<Reviews />`, inside the first.
== why
The outer boundary covers the film. The inner one only exists on screen once the outer one has opened, so the two messages come in order.
@end

## When something breaks

An error boundary is the one job in modern React that still needs a **class component**: a component written as a class, with methods React calls. You write it once and reuse it.

@word class component, class components :: A component written as a JavaScript class, with a `render()` method, instead of a function.

```jsx
class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };               // the next render uses this
  }

  componentDidCatch(error, info) {
    console.log(error, info.componentStack); // send it to your error log
  }

  render() {
    if (this.state.error) return <p role="alert">Something went wrong.</p>;
    return this.props.children;
  }
}
```

`Component` comes from `react`. `getDerivedStateFromError` must be pure, so logging goes in `componentDidCatch`. To try again, call `this.setState({ error: null })` or give the boundary a new `key`. The `react-error-boundary` package is this class, already written.

### What it catches

@pic Caught and not caught
<svg viewBox="0 0 460 180">
  <text x="115" y="22">caught</text>
  <rect class="good" x="14" y="34" width="202" height="134" rx="10"/>
  <text x="115" y="66">errors in rendering</text>
  <text x="115" y="96">in effects</text>
  <text x="115" y="126">in startTransition</text>
  <text x="115" y="154">rejected use()</text>
  <text x="345" y="22">not caught</text>
  <rect class="bad" x="244" y="34" width="202" height="134" rx="10"/>
  <text x="345" y="66">click handlers</text>
  <text x="345" y="96">timers</text>
  <text x="345" y="126">server rendering</text>
  <text x="345" y="154">its own render</text>
</svg>
== alt
Caught: errors while rendering, in effects, in a startTransition function from useTransition, and rejected promises read with use. Not caught: click handlers, timers, server rendering and the boundary's own render.
@end

@quiz Which of these errors reach an error boundary? Choose all.
+ A grandchild reads `user.name` while rendering and `user` is `null` | It's thrown during rendering, below the boundary. Depth doesn't matter.
- A click handler throws while saving | React isn't rendering at that moment. Use `try` and `catch` in the handler.
+ A promise read with `use` is rejected | The error comes out during rendering, so the boundary shows. Don't wrap `use` in `try`.
- A `setTimeout` callback inside an effect throws | The effect had already finished. The timer runs on its own.
- The boundary's own `render` throws | A boundary can't catch itself. The error goes to the next one up.
@end

@web react A recipe that can't take the kitchen down
One recipe has broken data. Finish `ErrorBoundary` and place it so that only the card is replaced, by a `role="alert"` with a **Try again** button. Picking another recipe must work straight away, without pressing it.
== file src/App.jsx
import { useState } from 'react';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { recipes } from './recipes.js';

function Card({ recipe }) {
  return (
    <article>
      <h2>{recipe.name}</h2>
      <p>{recipe.steps.length} steps</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(0);
  return (
    <main>
      <h1>Recipes</h1>
      {recipes.map((r, i) => (
        <button key={r.name} onClick={() => setId(i)}>{r.name}</button>
      ))}
      <Card recipe={recipes[id]} />
    </main>
  );
}
== file src/ErrorBoundary.jsx
import { Component } from 'react';

export class ErrorBoundary extends Component {
  render() {
    return this.props.children;
  }
}
== lock src/recipes.js
export const recipes = [
  { name: 'Dal', steps: ['Rinse', 'Simmer', 'Temper'] },
  { name: 'Mystery stew' },
  { name: 'Flatbread', steps: ['Mix', 'Rest', 'Fry'] },
];
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/ErrorBoundary.jsx
import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert">
          <p>This recipe didn't load properly.</p>
          <button onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}
== solve src/App.jsx
import { useState } from 'react';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { recipes } from './recipes.js';

function Card({ recipe }) {
  return (
    <article>
      <h2>{recipe.name}</h2>
      <p>{recipe.steps.length} steps</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(0);
  return (
    <main>
      <h1>Recipes</h1>
      {recipes.map((r, i) => (
        <button key={r.name} onClick={() => setId(i)}>{r.name}</button>
      ))}
      <ErrorBoundary key={id}>
        <Card recipe={recipes[id]} />
      </ErrorBoundary>
    </main>
  );
}
== wrong src/App.jsx | leaving the boundary showing its error after another recipe is chosen
import { useState } from 'react';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { recipes } from './recipes.js';

function Card({ recipe }) {
  return (
    <article>
      <h2>{recipe.name}</h2>
      <p>{recipe.steps.length} steps</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(0);
  return (
    <main>
      <h1>Recipes</h1>
      {recipes.map((r, i) => (
        <button key={r.name} onClick={() => setId(i)}>{r.name}</button>
      ))}
      <ErrorBoundary>
        <Card recipe={recipes[id]} />
      </ErrorBoundary>
    </main>
  );
}
== wrong src/App.jsx | putting the boundary inside the component that crashes
import { useState } from 'react';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { recipes } from './recipes.js';

function Card({ recipe }) {
  return (
    <ErrorBoundary>
      <article>
        <h2>{recipe.name}</h2>
        <p>{recipe.steps.length} steps</p>
      </article>
    </ErrorBoundary>
  );
}

export default function App() {
  const [id, setId] = useState(0);
  return (
    <main>
      <h1>Recipes</h1>
      {recipes.map((r, i) => (
        <button key={r.name} onClick={() => setId(i)}>{r.name}</button>
      ))}
      <Card key={id} recipe={recipes[id]} />
    </main>
  );
}
== tests
test('only the broken card is replaced', async () => {
  await user.click(screen.getByRole('button', { name: 'Mystery stew' }));
  expect(await screen.findByRole('alert')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Recipes' })).toBeVisible();
});
test('another recipe works straight away', async () => {
  await user.click(screen.getByRole('button', { name: 'Mystery stew' }));
  await screen.findByRole('alert');
  await user.click(screen.getByRole('button', { name: 'Flatbread' }));
  expect(await screen.findByRole('heading', { name: 'Flatbread' })).toBeVisible();
  expect(screen.queryByRole('alert')).toBeNull();
});
test('Try again renders the card once the data is repaired', async () => {
  await user.click(screen.getByRole('button', { name: 'Mystery stew' }));
  await screen.findByRole('alert');
  const { recipes } = await load('src/recipes.js');
  recipes[1].steps = ['Guess'];
  await user.click(screen.getByRole('button', { name: /try again/i }));
  expect(await screen.findByRole('heading', { name: 'Mystery stew' })).toBeVisible();
});
== hint
Add `state = { error: null }`, `static getDerivedStateFromError(error)` and an `if` in `render`.
== hint
The boundary goes in `App`, around `<Card />`. A boundary inside `Card` is below the line that throws.
== hint
A boundary remembers its error. Give it a `key` that changes with the recipe.
== why
The `key` makes each recipe's boundary a new one, with no memory of the last crash. The button covers the other case: the same thing, tried again.
@end

## Three panels, three fates

Now put both boundaries on one screen. Each panel should wait, fail and recover without touching the others.

@pic One panel, two wrappers, three times
<svg viewBox="0 0 460 170">
  <rect class="bad" x="10" y="14" width="140" height="140" rx="10"/>
  <text x="80" y="38">error</text>
  <rect class="mark" x="22" y="50" width="116" height="94" rx="8"/>
  <text x="80" y="74">Suspense</text>
  <rect class="box" x="32" y="88" width="96" height="44" rx="6"/>
  <text x="80" y="115">Weather</text>
  <rect class="bad" x="160" y="14" width="140" height="140" rx="10"/>
  <text x="230" y="38">error</text>
  <rect class="mark" x="172" y="50" width="116" height="94" rx="8"/>
  <text x="230" y="74">Suspense</text>
  <rect class="box" x="182" y="88" width="96" height="44" rx="6"/>
  <text x="230" y="115">Tides</text>
  <rect class="bad" x="310" y="14" width="140" height="140" rx="10"/>
  <text x="380" y="38">error</text>
  <rect class="mark" x="322" y="50" width="116" height="94" rx="8"/>
  <text x="380" y="74">Suspense</text>
  <rect class="box" x="332" y="88" width="96" height="44" rx="6"/>
  <text x="380" y="115">Bookings</text>
</svg>
== alt
Three panels side by side. Each has an error boundary outside, a Suspense boundary inside it, and the panel in the middle.
@end

`api.js` gives you `getPanel()`, which caches each panel's promise, and `forget()`, which throws a bad one away.

@web react Three panels, three fates
A harbour office screen shows weather, tides and bookings. Each panel needs its own `role="status"` message while loading, and appears as soon as **its** data arrives. The tide service fails the first time: show a `role="alert"` with **Try again** in that panel only, and make the button load it again.
== file src/App.jsx
import { Suspense, use } from 'react';
import { getPanel, forget } from './api.js';

function Panel({ name }) {
  const lines = use(getPanel(name));
  return (
    <section>
      <h2>{name}</h2>
      <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </section>
  );
}

export default function App() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <Panel name="Weather" />
      <Panel name="Tides" />
      <Panel name="Bookings" />
    </Suspense>
  );
}
== lock src/api.js
const data = {
  Weather: [300, ['Calm, 14 degrees']],
  Tides: [600, ['High at 11:20']],
  Bookings: [1600, ['Two kayaks at noon']],
};
const cache = new Map();
let tidesFail = true;

export function getPanel(name) {
  if (!cache.has(name)) {
    const [ms, lines] = data[name];
    cache.set(name, new Promise((resolve, reject) => {
      setTimeout(() => {
        if (name === 'Tides' && tidesFail) {
          tidesFail = false;
          reject(new Error('Tide service is down'));
        } else resolve(lines);
      }, ms);
    }));
  }
  return cache.get(name);
}

// Removes a stored answer, so the next getPanel asks again.
export function forget(name) {
  cache.delete(name);
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { Component, Suspense, use } from 'react';
import { getPanel, forget } from './api.js';

class PanelBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  retry = () => {
    forget(this.props.name);
    this.setState({ failed: false });
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <p>{this.props.name} didn't load.</p>
        <button onClick={this.retry}>Try again</button>
      </div>
    );
  }
}

function Panel({ name }) {
  const lines = use(getPanel(name));
  return (
    <section>
      <h2>{name}</h2>
      <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </section>
  );
}

export default function App() {
  return (
    <>
      {['Weather', 'Tides', 'Bookings'].map((name) => (
        <PanelBoundary key={name} name={name}>
          <Suspense fallback={<p role="status">Loading {name}…</p>}>
            <Panel name={name} />
          </Suspense>
        </PanelBoundary>
      ))}
    </>
  );
}
== wrong src/App.jsx | trying again without forgetting the failed promise, which stays failed for good
import { Component, Suspense, use } from 'react';
import { getPanel } from './api.js';

class PanelBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <button onClick={() => this.setState({ failed: false })}>Try again</button>
      </div>
    );
  }
}

function Panel({ name }) {
  const lines = use(getPanel(name));
  return (
    <section>
      <h2>{name}</h2>
      <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </section>
  );
}

export default function App() {
  return (
    <>
      {['Weather', 'Tides', 'Bookings'].map((name) => (
        <PanelBoundary key={name}>
          <Suspense fallback={<p role="status">Loading {name}…</p>}>
            <Panel name={name} />
          </Suspense>
        </PanelBoundary>
      ))}
    </>
  );
}
== wrong src/App.jsx | one error boundary around everything, so one failure hides all three
import { Component, Suspense, use } from 'react';
import { getPanel, forget } from './api.js';

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  retry = () => {
    forget('Tides');
    this.setState({ failed: false });
  };
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <button onClick={this.retry}>Try again</button>
      </div>
    );
  }
}

function Panel({ name }) {
  const lines = use(getPanel(name));
  return (
    <section>
      <h2>{name}</h2>
      <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </section>
  );
}

export default function App() {
  return (
    <Boundary>
      {['Weather', 'Tides', 'Bookings'].map((name) => (
        <Suspense key={name} fallback={<p role="status">Loading {name}…</p>}>
          <Panel name={name} />
        </Suspense>
      ))}
    </Boundary>
  );
}
== tests
test('each panel arrives on its own', async () => {
  expect(screen.getAllByRole('status')).toHaveLength(3);
  expect(await screen.findByText('Calm, 14 degrees')).toBeVisible();
  expect(screen.queryByText('Two kayaks at noon')).toBeNull();
});
test('the failed panel leaves the others alone', async () => {
  expect(await screen.findByRole('alert')).toBeVisible();
  expect(screen.getByText('Calm, 14 degrees')).toBeVisible();
  expect(await screen.findByText('Two kayaks at noon', undefined, { timeout: 3000 })).toBeVisible();
});
test('Try again brings the tides in', async () => {
  await user.click(await screen.findByRole('button', { name: /try again/i }));
  expect(screen.getByText('Calm, 14 degrees')).toBeVisible();
  expect(await screen.findByText('High at 11:20')).toBeVisible();
  expect(screen.queryByRole('alert')).toBeNull();
});
== hint
Each panel needs its own pair: an error boundary with a Suspense boundary inside it. `map` over the three names.
== hint
The boundary needs to know which panel it guards, so give it a `name` prop as well as the `key`.
== hint
The failed promise is still in the cache. Call `forget(name)` before you reset the boundary, or `use` reads the same failure again.
== why
The pairs of boundaries never affect each other, so each panel has its own waiting, failing and recovering. Retrying has two halves: throw away the bad answer, then render again.
@end

@why Why the fallback sits beside the tree
Without boundaries, every component that waits or can fail needs its own `isLoading` and `error` flags, and its parent can't decide how the area should look. Boundaries move that decision to one line of the layout.

The price is that errors from clicks and timers still need ordinary `try` and `catch`, and data has to come through something Suspense understands.
@end

@deep What happens to content that's hidden again
When visible content suspends outside a transition, React keeps its components and state, hides them and shows the fallback. It cleans up their layout effects while hidden and runs them again when the content returns, so code that measures the page doesn't measure something invisible.
@end

@ask
? Should every component have its own boundary?
No. A boundary marks a part that may appear or fail on its own. Twenty spinners popping in one by one are worse than one. Follow the areas a person would recognise: the page, a sidebar, a panel.
? Does Suspense work with TanStack Query?
Yes. Use `useSuspenseQuery`, which suspends instead of returning `isPending`, and throws errors to the nearest error boundary.
? Why did my clicked button's error only show in the console?
Event handlers aren't rendering. Catch it in the handler and put a message in state.
@end

@card Which boundary shows when a component suspends? :: The nearest <code>&lt;Suspense&gt;</code> above it.
@card How do you stop visible content being swapped for a fallback? :: Make the update that suspends a transition, or defer the value.
@card Name two errors an error boundary doesn't catch. :: Errors in event handlers and in timers. Also server rendering and its own render.
@card Why must the promise given to <code>use</code> be cached? :: A new promise on each render is never finished, so the component keeps suspending.
