---
title: Your own hooks
goal: Move repeated logic into a custom hook, and know why hooks have rules.
min: 16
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
+ Nothing, they stay closed | Right. `useState` belongs to the component that's drawing, wherever the line is written.
- React throws an error for calling one hook twice | You call `useState` many times already. That's fine.

@end

@demo react Two panels, one hook
Open one panel. Then look at the other.
== file src/App.jsx
import { useState } from 'react';

function useToggle() {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen((o) => !o);
  return [open, toggle];
}

function Panel({ title, text }) {
  const [open, toggle] = useToggle();
  return (
    <section>
      <button aria-expanded={open} onClick={toggle}>{title}</button>
      {open && <p>{text}</p>}
    </section>
  );
}

export default function App() {
  return (
    <>
      <Panel title="Prices" text="City bike: 12 a day." />
      <Panel title="Opening hours" text="Every day, 8 to 6." />
    </>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('each caller gets its own state', async () => {
  await user.click(screen.getByRole('button', { name: 'Prices' }));
  expect(screen.getByRole('button', { name: 'Prices' })).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('button', { name: 'Opening hours' })).toHaveAttribute('aria-expanded', 'false');
});
== why
A **custom hook** is a function whose name starts with `use` and that calls other hooks. It reuses logic. To share the value itself, lift the state up or use context.
@end

## The two rules

Call hooks only at the top level of a component or another hook, never inside an `if`, a loop, an event handler or after an early `return`. The reason is that React doesn't know your variable names. It remembers each component's state as a list, and matches calls to entries **by their order**.

@predict js This model keeps values the way React does. What does it print?
const slots = ['Ada', 'Engineer'];
let i = 0;
const useSlot = () => slots[i++];

function draw(showName) {
  i = 0;
  let name = '(hidden)';
  if (showName) name = useSlot();
  const job = useSlot();
  console.log(name, '|', job);
}
draw(true);
draw(false);
== options
Ada | Engineer\n(hidden) | Engineer
Ada | Engineer\n(hidden) | Ada
Ada | Engineer\nAda | Engineer
== output
Ada | Engineer
(hidden) | Ada
== why
The second drawing skipped a call, so `job` got the first entry. In React that means one piece of state quietly receiving another's value.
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
The first drawing calls one hook and the next calls two. React stops with "Rendered more hooks than during the previous render". Move the line above the `return`.
@end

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
The hook needs its own state for the settled value, and an effect that sets it later.
== hint
An effect can return a clean-up function. It runs before the effect runs again, which is the moment to `clearTimeout`.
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
Pass `useState` a function. React calls it only for the first drawing, so storage is read once.
== hint
Read with `localStorage.getItem`, parse inside `try`, and fall back to `initial`. Save in an effect with `JSON.stringify`.
== why
`useState(readIt())` would read storage on every drawing and throw the result away. `useState(readIt)` or `useState(() => ...)` reads once. Writing can fail too, when storage is full or blocked, so production code wraps that in `try` as well.
@end

Some facts live outside React: whether you're online, the window's size, a store from another library. `useSyncExternalStore` reads them. You give it a function that subscribes to changes and returns a way to unsubscribe, and a function that reads the current value.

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
React subscribes, reads, and draws again when the value changes. It also avoids showing two different values in one drawing.
@end

## Name it for what it does

A hook's caller should not need to open it. Return what reads well where it's used: one value (`const online = useOnline()`), a pair you'll rename (`[open, toggle]`), or an object once there are three or more things.

@sort Should this be a hook?
== buckets
A hook, named use...
A plain function
== items
1 Keeps the window width in state and updates it on resize | It needs state and a subscription, so it calls hooks.
2 Turns 1250 into the text "12.50" | No state, no effect. A `use` prefix would only limit where you can call it.
1 Reads the current user from context | It calls `useContext`.
2 Sorts bikes by price | A calculation. Call it anywhere, even in a loop.
1 Starts a timer when a component appears and stops it when it leaves | Needs an effect.
== why
The `use` prefix is a promise that the function follows the rules of hooks. The linter relies on it.
@end

@ask
? Why can `use()` be called inside an `if`, when other hooks can't?
`use` is the exception in React 19. It reads a promise or a context that already exists, so it doesn't need a slot in the component's list.
? Should I write a `useMount` hook that runs code once?
Better not. It hides what the effect depends on, and the linter can't help you any more. Name hooks after the job, such as `useChatRoom(id)`, rather than after the moment they run.
? Where can I find hooks that others have written?
Libraries cover most common ones. Before adding a dependency for ten lines, try writing them. You'll have to debug them either way.
@end

@card Two components call the same custom hook. Do they share state? :: No. Each call gets its own. Only the logic is shared.
@card Why must hooks be called in the same order every time? :: React matches each call to stored state by its position in the list, not by name.
@card How do you read a value from outside React that changes over time? :: `useSyncExternalStore(subscribe, getValue)`, where subscribe returns an unsubscribe function.
