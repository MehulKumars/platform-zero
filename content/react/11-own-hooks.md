---
title: Your own hooks
goal: Move repeated logic into custom hooks, and know why hooks have rules.
min: 30
needs: react/effects, react/reducers-context
---
A bike rental app has two panels that can each be opened and closed. Both need the same three lines, so someone moved them into a function:

```jsx
function useToggle() {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen((o) => !o);
  return [open, toggle];
}
```

@quiz `Prices` and `Opening hours` both call `useToggle()`. You open the prices. What happens to the opening hours?
- They open too, because both use the same hook | The hook is shared **code**. Each call creates its own state.
+ Nothing, they stay closed | Right. `useState` belongs to the component that's rendering, wherever the line is written.
- React throws an error for calling one hook twice | You call `useState` many times already. That's fine.
@end

A **custom hook** is a function whose name starts with `use` and that calls other hooks. It reuses logic. Calling it is like having its lines written inside your component: each caller gets its own state and its own Effects. To share the value itself, lift the state up or use context.

## The two rules

@rule Where hooks may be called
1. Only in a component or in another hook. Not in ordinary functions or event handlers.
2. Only at the top level of it: not inside an `if`, a loop or a nested function, and not after an early `return`.
@end

The second rule comes from how React stores state. It never sees your variable names. For each component on screen it keeps a list of slots, and on every render it hands them out **in the order the hooks are called**.

@walk jsx The slot list over two renders
== code
const [name, setName] = useState('Ada');
const [days, setDays] = useState(1);
useEffect(() => { document.title = name; }, [name]);
== step 1
| row slots: name "Ada"
**First render.** The first hook call gets slot 1. It's empty, so React fills it with the starting value.
== step 2
| row slots: name "Ada" | days 1
The second call gets slot 2.
== step 3
| row slots: name "Ada" | days 1 | effect ["Ada"]
The third gets slot 3, which remembers the Effect and its dependencies. The labels here are for you; React only knows the positions.
== step
| row slots: name "Ada" | days 3 | effect ["Ada"]
Someone calls `setDays(3)`. The new value is queued for slot 2, and the component renders again.
== step 1
**Second render.** The first call gets slot 1 again. The argument `'Ada'` is ignored, because the slot is filled.
== step 2
| ask: If line 1 sat inside an if that is now false, what would days receive? :: The name "Ada", from slot 1 | The number 3, from slot 2 | Nothing, React would find it by name
The second call gets slot 2, so `days` is 3. That only works because one call came before it, as last time.
@end

@why Why order, and not names
Matching by order means a hook needs no key or registration. You call `useState` as often as you like, and a custom hook can call it inside itself without clashing with yours, even when both call their variable `open`.

The cost is the rule you just read: the calls must happen in the same order every time. A linter, a tool that reads your code and warns about mistakes, checks this for you. It finds hooks by the `use` prefix, which is why the prefix matters.
@end

@spot jsx This component crashes once the bike has loaded. Which line breaks the rules?
== code
function BikeCard({ bike }) {
  const [saved, setSaved] = useState(false);  ~~ Top level, runs every time.
  if (!bike) return <p>Loading</p>;  ~~ Returning early is fine, as long as no hook comes after it.
  const [days, setDays] = useState(1); //!!
  const total = days * bike.price;  ~~ Not a hook, only a calculation.
  return <button onClick={() => setDays(days + 1)}>{total}</button>;
}
== why
The first render calls one hook and the next calls two. React stops with "Rendered more hooks than during the previous render". Move the line above the `return`.
@end

One function breaks the pattern: `use`, which reads a context (or a promise, as you'll see with loading screens). It may be called inside an `if` or a loop. Despite its name it isn't a Hook, because it needs no slot: the thing it reads already exists elsewhere.

```jsx
if (showPrices) {
  const currency = use(CurrencyContext); // allowed
}
```

## Hooks you'll write again and again

A search box shouldn't ask the server on every key. `useDebounced(value, delay)` hands back the value only after it has stopped changing for `delay` milliseconds.

@web react Wait for a pause
Finish `useDebounced`. Right now every letter starts a search, as the console shows.
== file src/useDebounced.js
import { useEffect, useState } from 'react';

export function useDebounced(value, delay) {
  return value;
}
== file src/App.jsx
import { useEffect, useState } from 'react';
import { useDebounced } from './useDebounced.js';

export default function App() {
  const [query, setQuery] = useState('');
  const settled = useDebounced(query, 400);

  useEffect(() => {
    if (settled) console.log('search: ' + settled);
  }, [settled]);

  return (
    <main>
      <label>
        Find a bike <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <p>Showing results for: {settled}</p>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/useDebounced.js
import { useEffect, useState } from 'react';

export function useDebounced(value, delay) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return settled;
}
== wrong src/useDebounced.js | delaying every value instead of cancelling the earlier timers
import { useEffect, useState } from 'react';

export function useDebounced(value, delay) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    setTimeout(() => setSettled(value), delay);
  }, [value, delay]);

  return settled;
}
== tests
test('the box updates while you type', async () => {
  await user.type(screen.getByLabelText('Find a bike'), 'tandem');
  expect(screen.getByLabelText('Find a bike')).toHaveValue('tandem');
});
test('one search, after you stop', async () => {
  await user.type(screen.getByLabelText('Find a bike'), 'tandem');
  await wait(900);
  expect(logs().filter((l) => l.startsWith('search'))).toEqual(['search: tandem']);
  expect($('p')).toHaveTextContent('tandem');
});
== hint
The hook needs its own state for the settled value, and an Effect that sets it later.
== hint
An Effect can return a cleanup. It runs before the Effect runs again, which is the moment to `clearTimeout`.
== why
Each new letter cleans up the previous timer, so only the last one survives long enough to fire.
@end

@web react Remember the shift note
Staff keep a note for the next shift, and it vanishes when the panel closes. Write `useLocalStorage(key, initial)`. It works like `useState`, and it keeps the value in the browser's `localStorage`. Stored text can be damaged, so a bad value must not crash the page.
== file src/useLocalStorage.js
import { useEffect, useState } from 'react';

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(initial);
  return [value, setValue];
}
== file src/App.jsx
import { useState } from 'react';
import Note from './Note.jsx';

export default function App() {
  const [open, setOpen] = useState(true);
  return (
    <main>
      <button onClick={() => setOpen(!open)}>{open ? 'Close note' : 'Open note'}</button>
      {open && <Note />}
    </main>
  );
}
== file src/Note.jsx
import { useLocalStorage } from './useLocalStorage.js';

export default function Note() {
  const [note, setNote] = useLocalStorage('shift-note', '');
  return (
    <label>
      Note for the next shift
      <textarea value={note} onChange={(e) => setNote(e.target.value)} />
    </label>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/useLocalStorage.js
import { useEffect, useState } from 'react';

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial : JSON.parse(saved);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
== wrong src/useLocalStorage.js | trusting that whatever is stored can be parsed
import { useEffect, useState } from 'react';

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved === null ? initial : JSON.parse(saved);
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
== tests
test('the note survives closing the panel', async () => {
  await user.type(screen.getByRole('textbox'), 'Bike 7 has a flat');
  await user.click(screen.getByRole('button', { name: 'Close note' }));
  await user.click(screen.getByRole('button', { name: 'Open note' }));
  expect(screen.getByRole('textbox')).toHaveValue('Bike 7 has a flat');
});
test('the note is in localStorage', async () => {
  await user.type(screen.getByRole('textbox'), 'Call Sam');
  expect(localStorage.getItem('shift-note')).toContain('Call Sam');
});
test('a damaged stored value does not crash the page', async () => {
  await user.click(screen.getByRole('button', { name: 'Close note' }));
  localStorage.setItem('shift-note', '{oops');
  await user.click(screen.getByRole('button', { name: 'Open note' }));
  expect(screen.getByRole('textbox')).toBeVisible();
});
== hint
Pass `useState` a function. React calls it only on the first render, so storage is read once.
== hint
Read with `localStorage.getItem`, parse inside `try`, and fall back to `initial`. Save in an Effect with `JSON.stringify`.
== why
`useState(readIt())` would read storage on every render and throw the result away. Passing a function reads once. Writing can fail too, when storage is full or blocked, so production code wraps that in `try` as well.
@end

## Functions that a hook returns

A hook often returns a function for the caller to use later. That function closes over the values of the render that made it, and the caller may keep it for a long time.

@predict js This model has a hook-like function, called once per render. What does it print?
let count = 0;

function render() {
  const seen = count;
  return {
    addFromValue: () => { count = seen + 1; },
    addWithUpdater: () => { count = ((c) => c + 1)(count); },
  };
}

const first = render();
first.addFromValue();
first.addFromValue();
console.log(count);
first.addWithUpdater();
first.addWithUpdater();
console.log(count);
== options
1\n3
2\n4
1\n2
== output
1
3
== why
`addFromValue` was made when `count` was 0, so both calls store 0 + 1. The updater form asks for the latest value at the moment it runs. So a returned function should use `setCount((c) => c + 1)`, which is correct however old the function is.
== step 11
| seen = 0
| count = 0
This render saw `seen = 0`.
== step 12
| count = 1
`count` becomes 0 + 1.
== step 13
| count = 1
`seen` is still 0 in this closure, so `count` becomes 1 again.
== step 15
| count = 2
It reads the current 1 and stores 2.
== step 16
| count = 3
Then 2 and stores 3.
@end

`useEffectEvent` also reads latest values, but its functions may only be called from Effects inside the same hook. Don't return one to the caller.

## Values that live outside React

Some facts change without React knowing: whether you're online, the window's size, a store from another library. `useSyncExternalStore` reads them. You give it two functions.

- `subscribe(onChange)` starts listening, calls `onChange` when something changes, and returns a function that stops listening.
- `getSnapshot()` returns the current value.

@web react Say when the line drops
A courier's app must warn when there's no connection. Write `useOnline` with `useSyncExternalStore`, reading `navigator.onLine` and listening for the window's `online` and `offline` events. The button below the app stands in for pulling the cable.
== file src/useOnline.js
import { useSyncExternalStore } from 'react';

export function useOnline() {
  return true;
}
== file src/App.jsx
import { useOnline } from './useOnline.js';

export default function App() {
  const online = useOnline();
  return (
    <main>
      <p role="status">{online ? 'Connected' : 'Offline. Deliveries will sync later.'}</p>
      <button disabled={!online}>Mark as delivered</button>
    </main>
  );
}
== lock src/Cable.jsx
let online = true;
Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => online });

export default function Cable() {
  function flip() {
    online = !online;
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  }
  return <p><button onClick={flip}>Pull or plug the cable</button></p>;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import Cable from './Cable.jsx';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<><App /><Cable /></>);
== solve src/useOnline.js
import { useSyncExternalStore } from 'react';

function subscribe(onChange) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine);
}
== wrong src/useOnline.js | reading the value once and never subscribing to changes
import { useState } from 'react';

export function useOnline() {
  const [online] = useState(navigator.onLine);
  return online;
}
== wrong src/useOnline.js | listening for the connection dropping, but not for it coming back
import { useSyncExternalStore } from 'react';

function subscribe(onChange) {
  window.addEventListener('offline', onChange);
  return () => window.removeEventListener('offline', onChange);
}

export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine);
}
== tests
test('starts out connected', () => {
  expect(screen.getByRole('status')).toHaveTextContent('Connected');
  expect(screen.getByRole('button', { name: 'Mark as delivered' })).toBeEnabled();
});
test('warns when the connection drops', async () => {
  await user.click(screen.getByRole('button', { name: /cable/i }));
  expect(screen.getByRole('status')).toHaveTextContent('Offline');
  expect(screen.getByRole('button', { name: 'Mark as delivered' })).toBeDisabled();
});
test('recovers when it comes back', async () => {
  const cable = screen.getByRole('button', { name: /cable/i });
  await user.click(cable);
  await user.click(cable);
  expect(screen.getByRole('status')).toHaveTextContent('Connected');
});
== hint
`subscribe(onChange)` adds `onChange` as a listener for both events and returns a function that removes them.
== hint
`return useSyncExternalStore(subscribe, () => navigator.onLine);` with `subscribe` written outside the hook, so it stays the same function.
== why
React subscribes, reads, and renders again when the value changes. Two details matter. `subscribe` should be the same function every time, or React unsubscribes and subscribes again on each render. And `getSnapshot` has a rule of its own, which the next exercise breaks.
@end

@spot jsx This component dies with "The result of getSnapshot should be cached", then an endless loop. Which line is to blame?
== code
const subscribe = (onChange) => {  ~~ Defined once, outside the component. That's what you want.
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);  ~~ It removes what it added.
};

function Size() {
  const size = useSyncExternalStore(subscribe, () => ({ width: window.innerWidth })); //!!
  return <p>{size.width}px wide</p>;  ~~ Reading a field of the snapshot is fine.
}
== why
React calls `getSnapshot` to ask whether anything changed, and compares answers with `Object.is`. A new object every time means "changed" every time, so React renders, asks again, and never settles. Return the number, `window.innerWidth`, or keep the last object and build a new one only when the data changed.
@end

@sort Should this be a hook?
== buckets
A hook, named use...
A plain function
== items
1 Keeps the window width up to date | It needs a subscription, so it calls hooks.
2 Turns 1250 into the text "12.50" | No state, no Effect. A `use` prefix would only limit where you can call it.
1 Reads the current user from context | It calls `useContext`.
2 Sorts bikes by price | A calculation. Call it anywhere, even in a loop.
1 Starts a timer when a component appears and stops it when it leaves | It needs an Effect.
== why
Name a hook after the job it does, such as `useChatRoom(id)`, and not after the moment it runs, such as `useMount`. A job name tells the caller what they get.
@end

## A whole hook

The last one combines state, an Effect, cancelling and a returned function. An `AbortController` cancels a `fetch`: pass its `signal` to the request and call `abort()` when the answer is no longer wanted.

@web react useFetch with cancel and reload
Write `useFetch(url)`. It returns `{ data, error, loading, reload }`. When the URL changes, the old request is aborted and its answer never shown. `reload()` asks again. A response with `ok: false` is an error. `fakeFetch` works like `fetch`, and the harbour shop is slow.
== file src/useFetch.js
import { useEffect, useState } from 'react';
import { fakeFetch } from './fakeFetch.js';

export function useFetch(url) {
  const [data, setData] = useState(null);

  useEffect(() => {
    fakeFetch(url)
      .then((response) => response.json())
      .then(setData);
  }, []);

  return { data, error: null, loading: data === null, reload: () => {} };
}
== lock src/fakeFetch.js
const delays = { harbour: 600, station: 100, depot: 100 };
const asked = {};

export function fakeFetch(url, { signal } = {}) {
  const shop = url.split('/').pop();
  asked[shop] = (asked[shop] ?? 0) + 1;
  const visit = asked[shop];
  console.log(`request ${shop}`);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const ok = shop !== 'depot' || visit > 1;
      resolve({ ok, status: ok ? 200 : 503, json: async () => ({ shop, free: visit }) });
    }, delays[shop]);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      console.log(`abort ${shop}`);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}
== lock src/App.jsx
import { useState } from 'react';
import { useFetch } from './useFetch.js';

export default function App() {
  const [shop, setShop] = useState('station');
  const { data, error, loading, reload } = useFetch(`/api/bikes/${shop}`);

  return (
    <main>
      {['station', 'harbour', 'depot'].map((s) => (
        <button key={s} onClick={() => setShop(s)}>{s}</button>
      ))}
      <button onClick={reload}>Reload</button>
      {loading && <p>Loading</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && data && <p role="status">{data.shop}: answer {data.free}</p>}
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/useFetch.js
import { useEffect, useState } from 'react';
import { fakeFetch } from './fakeFetch.js';

export function useFetch(url) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const key = `${url}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fakeFetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`The server answered ${response.status}`);
        const data = await response.json();
        if (!controller.signal.aborted) setResult({ key, data, error: null });
      } catch (problem) {
        if (!controller.signal.aborted) setResult({ key, data: null, error: problem.message });
      }
    }

    load();
    return () => controller.abort();
  }, [url, key]);

  const loading = result.key !== key;

  return {
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload: () => setAttempt((n) => n + 1),
  };
}
== wrong src/useFetch.js | refetching on a URL change but never cancelling, so a slow old answer wins
import { useEffect, useState } from 'react';
import { fakeFetch } from './fakeFetch.js';

export function useFetch(url) {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setData(null);
    setError(null);
    fakeFetch(url).then(async (response) => {
      if (!response.ok) setError(`The server answered ${response.status}`);
      else setData(await response.json());
    });
  }, [url, attempt]);

  return { data, error, loading: !data && !error, reload: () => setAttempt((n) => n + 1) };
}
== wrong src/useFetch.js | a reload that clears the data but starts no new request
import { useEffect, useState } from 'react';
import { fakeFetch } from './fakeFetch.js';

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError(null);
    fakeFetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) setError(`The server answered ${response.status}`);
        else setData(await response.json());
      })
      .catch(() => {});
    return () => controller.abort();
  }, [url]);

  return { data, error, loading: !data && !error, reload: () => setData(null) };
}
== tests
const press = (name) => user.click(screen.getByRole('button', { name }));

test('shows the answer for the first shop', async () => {
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('station'));
});
test('a slow old request is aborted and never shown', async () => {
  await press('harbour');
  await press('station');
  await wait(900);
  expect(screen.getByRole('status')).toHaveTextContent('station');
  expect(logs()).toContain('abort harbour');
});
test('Reload asks the server again', async () => {
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('answer 1'));
  await press('Reload');
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('answer 2'));
});
test('a failed request shows an error, and Reload can recover', async () => {
  await press('depot');
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('503'));
  await press('Reload');
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('depot'));
  expect(screen.queryByRole('alert')).toBeNull();
});
== hint
The Effect reads `url`, so it can't have `[]`. Its cleanup should call `controller.abort()`.
== hint
For `reload`, keep a counter in state and put it in the dependencies. Changing it runs the Effect again.
== hint
An aborted request rejects. Catch it, and don't record an error when `controller.signal.aborted` is true.
== hint
One way to get `loading` without setting state at the start of the Effect: store which request a result belongs to, and compare it with the current one.
== why
The solution stores a `key` with each result, so "loading" is calculated: the result we hold isn't for what we're asking now. Setting `loading` to true inside the Effect works too, at the price of an extra render. Real apps usually take this hook from a data library, which adds caching.
@end

@deep Returning a stable function
Sometimes a caller puts your returned function in an Effect's dependencies. A new function on every render would restart that Effect every time. `useCallback(fn, [])` hands back the same function across renders, and a setter or `dispatch` is already stable. The speed lesson covers `useCallback`, and the React Compiler can add it for you.
@end

@ask
? Should every group of hooks become a custom hook?
No. Extract one when two components need it, or when a name such as `useOnline` explains a block better than the block does.
? Can a custom hook return JSX?
It can, but then callers can't tell whether it's a hook or a component. Return data and functions, and let components draw.
? Where can I find hooks that others have written?
Libraries cover most common ones. Before adding a dependency for ten lines, try writing them. You'll have to debug them either way.
@end

@card Two components call the same custom hook. Do they share state? :: No. Each call gets its own. Only the logic is shared.
@card Why must hooks be called in the same order every time? :: React matches each call to stored state by its position in the list, not by name.
@card What must <code>getSnapshot</code> return while nothing has changed? :: The same value as last time, by <code>Object.is</code>.
@card How should a function returned by a hook update state? :: With an updater, such as <code>setCount((c) => c + 1)</code>, so an old copy of the function still works.
