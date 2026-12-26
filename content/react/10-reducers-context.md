---
title: Reducers and context
goal: Gather changes into a reducer, and share state without threading it through every layer.
min: 20
v: 2
needs: react/sharing-state
---
A tea shop's basket can be changed from many places. **Add** buttons on the menu, a bin icon in the cart, an **Empty** link in the header. Each one calls `setItems` with its own rule.

@pic Three buttons, three copies of the rules
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="14" width="150" height="40" rx="8"/>
  <text x="85" y="39">Add button</text>
  <rect class="box" x="10" y="74" width="150" height="40" rx="8"/>
  <text x="85" y="99">Bin icon</text>
  <rect class="box" x="10" y="134" width="150" height="40" rx="8"/>
  <text x="85" y="159">Empty link</text>
  <path d="M160 34l140 56M160 94h140M160 154l140-56"/>
  <rect class="bad" x="300" y="64" width="150" height="60" rx="10"/>
  <text class="code" x="375" y="99">setItems(...)</text>
</svg>
== alt
Three separate controls each call setItems with their own logic.
@end

A **reducer** moves those rules into one function. It takes the current state and an **action**, an object saying what happened, and returns the next state.

@word ~reducer, reducers :: A function that takes the state and an action and returns the next state.
@word ~action, actions :: An object that says what happened, such as `{ type: 'added', by: 2 }`.

@predict js What does this print?
function reducer(count, action) {
  if (action.type === 'added') return count + action.by;
  if (action.type === 'cleared') return 0;
  return count;
}
const actions = [
  { type: 'added', by: 2 },
  { type: 'added', by: 3 },
  { type: 'cleared' },
  { type: 'added', by: 1 },
];

console.log(actions.reduce(reducer, 0));
== options
1
6
0
== output
1
== why
Each action is applied to the result of the one before: 2, 5, 0, 1. A reducer is an ordinary function, so you can test it without any screen.
@end

## One function decides

### Write the rules once

The buttons stop deciding what happens. They only report it, and the reducer decides. It's an ordinary function, so you can test it without any screen.

Reducers are often written with `switch`, which takes one value and runs the `case` that matches it. `default` runs when none does.

@code js Write a basket reducer
`items` looks like `[{ id: 'tea', qty: 2 }]`. Handle `added` (a new line with `qty` 1, or one more of an existing one), `removed` (the whole line) and `emptied`. Never change the array or the objects you were given, and throw an `Error` for an unknown type.
== starter
function basket(items, action) {
  switch (action.type) {
    case 'added':
      items.push({ id: action.id, qty: 1 });
      return items;
    default:
      return items;
  }
}
== solution
function basket(items, action) {
  switch (action.type) {
    case 'added':
      if (!items.some((i) => i.id === action.id)) return [...items, { id: action.id, qty: 1 }];
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case 'removed':
      return items.filter((i) => i.id !== action.id);
    case 'emptied':
      return [];
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
== tests
const start = [{ id: "tea", qty: 1 }];
check("adds a new line", basket(start, { type: "added", id: "bun" }), [{ id: "tea", qty: 1 }, { id: "bun", qty: 1 }]);
check("adding again raises the quantity", basket(start, { type: "added", id: "tea" }), [{ id: "tea", qty: 2 }]);
check("removes a line", basket(start, { type: "removed", id: "tea" }), []);
check("empties", basket(start, { type: "emptied" }), []);
check("the old state is untouched", start, [{ id: "tea", qty: 1 }]);
let threw = false;
try { basket(start, { type: "addd" }); } catch (e) { threw = true; }
check("a misspelt action is an error", threw, true);
== hint
`some` tells you whether the item is already there. `map` can replace one line with a copy.
== hint
For the existing line return `{ ...i, qty: i.qty + 1 }`. `i.qty++` would change the old object.
== why
Throwing for an unknown type matters. If the reducer returned the old state instead, a misspelt `'addd'` would do nothing, and you'd hunt for it on screen.
@end

### Plug it into a component

`useReducer` holds the state and hands you `dispatch`, a function that sends an action.

@anatomy jsx useReducer, taken apart
const [items, dispatch] = useReducer(basket, []);
dispatch({ type: 'added', id: 'tea' });
== part items :: State | The current basket.
== part dispatch :: Sender | The same function on every render.
== part basket :: Reducer | Your function. React calls it while rendering.
== part { type: 'added', id: 'tea' } :: Action | What happened.
@end

@rule How useReducer behaves
1. `dispatch(action)` changes nothing in the running code. `items` keeps its value until the next render.
2. During that render React calls your reducer with the state and each queued action, in order.
3. If the result is the same value as before (by `Object.is`), React can skip the render. That's why changing the old object and returning it shows nothing.
4. `dispatch` is the same function on every render.
5. A reducer must be **pure**: no requests, no timers, no changes to its arguments. Strict Mode calls it twice in development to help you notice.
6. A third argument builds the first state once: `useReducer(basket, savedText, parseBasket)` calls `parseBasket(savedText)` on the first render only.
@end

@why Why actions instead of setters
With `setItems` everywhere, the rules of the basket are spread over every button that touches it. An action names what **happened**, such as `added`, and one function decides what that means. You can read all the rules in one place and test them with plain values.

The price is more ceremony. For a single checkbox it isn't worth it, and `useState` stays the better choice. Requests don't go in the reducer: make the request in a handler, and dispatch an action when the answer arrives.
@end

## Skip the layers

The **Add** buttons sit three components below the header that counts the basket. Passing the items and `dispatch` through every layer is tedious, and the layers in between don't care.

**Context** lets a component offer a value to everything below it, however deep, with no props in between.

@pic Passed down by hand, or offered to all below
<svg viewBox="0 0 460 240">
  <text class="soft" x="110" y="22">props</text>
  <rect class="box" x="40" y="34" width="140" height="38" rx="8"/>
  <text x="110" y="59">App</text>
  <path d="M110 72v18"/>
  <rect class="mark" x="40" y="90" width="140" height="38" rx="8"/>
  <text x="110" y="115">Menu</text>
  <path d="M110 128v18"/>
  <rect class="mark" x="40" y="146" width="140" height="38" rx="8"/>
  <text x="110" y="171">Row</text>
  <path d="M110 184v18"/>
  <rect class="main" x="40" y="202" width="140" height="38" rx="8"/>
  <text x="110" y="227">AddButton</text>
  <text class="soft" x="350" y="22">context</text>
  <rect class="main" x="280" y="34" width="140" height="38" rx="8"/>
  <text x="350" y="59">App</text>
  <path d="M350 72v18M350 128v18M350 184v18"/>
  <rect class="box" x="280" y="90" width="140" height="38" rx="8"/>
  <text x="350" y="115">Menu</text>
  <rect class="box" x="280" y="146" width="140" height="38" rx="8"/>
  <text x="350" y="171">Row</text>
  <rect class="main" x="280" y="202" width="140" height="38" rx="8"/>
  <text x="350" y="227">AddButton</text>
  <path class="dash" d="M420 53h24v168h-24"/>
</svg>
== alt
On the left, the value is passed through Menu and Row to reach AddButton. On the right, App offers it and AddButton takes it directly.
@end

@anatomy jsx Create, offer, read
const ThemeContext = createContext('light');
<ThemeContext value="dark"><Page /></ThemeContext>
const theme = useContext(ThemeContext);
== part createContext('light') :: Create | Once, outside any component. 'light' is the default.
== part value="dark" :: Offer | Everything inside can read it.
== part useContext(ThemeContext) :: Read | Gets the nearest value above.
@end

@word ~context :: A way to offer a value to every component below one point in the tree, with no props in between.

Before reaching for it, try passing `children`, as in the last lesson. Context hides where a value comes from, so keep it for values that many components at different depths need.

@web react The basket nobody can reach
The **Add** buttons are three layers below the header that counts the basket. Provide the basket through `BasketContext`, so buttons can dispatch and the header can count.
== file src/App.jsx
import Header from './Header.jsx';
import Menu from './Menu.jsx';

export default function App() {
  return (
    <>
      <Header />
      <Menu />
    </>
  );
}
== file src/Header.jsx
export default function Header() {
  return <h2>Basket: 0</h2>;
}
== file src/AddButton.jsx
export default function AddButton({ name }) {
  return <button>Add {name}</button>;
}
== file src/basket.js
import { createContext } from 'react';

export const BasketContext = createContext(null);

export function basket(items, action) {
  if (action.type === 'added') return [...items, action.name];
  throw new Error(`Unknown action: ${action.type}`);
}
== lock src/Menu.jsx
import AddButton from './AddButton.jsx';

function Row({ name }) {
  return (
    <li>
      <AddButton name={name} />
    </li>
  );
}

export default function Menu() {
  return (
    <ul>
      <Row name="tea" />
      <Row name="bun" />
    </ul>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useReducer } from 'react';
import { BasketContext, basket } from './basket.js';
import Header from './Header.jsx';
import Menu from './Menu.jsx';

export default function App() {
  const [items, dispatch] = useReducer(basket, []);

  return (
    <BasketContext value={{ items, dispatch }}>
      <Header />
      <Menu />
    </BasketContext>
  );
}
== solve src/Header.jsx
import { useContext } from 'react';
import { BasketContext } from './basket.js';

export default function Header() {
  const { items } = useContext(BasketContext);
  return <h2>Basket: {items.length}</h2>;
}
== solve src/AddButton.jsx
import { useContext } from 'react';
import { BasketContext } from './basket.js';

export default function AddButton({ name }) {
  const { dispatch } = useContext(BasketContext);
  return <button onClick={() => dispatch({ type: 'added', name })}>Add {name}</button>;
}
== wrong src/Header.jsx | calling useReducer again, which makes a second basket of its own
import { useReducer } from 'react';
import { basket } from './basket.js';

export default function Header() {
  const [items] = useReducer(basket, []);
  return <h2>Basket: {items.length}</h2>;
}
== tests
test('the basket starts empty', () => {
  expect(screen.getByRole('heading')).toHaveTextContent('Basket: 0');
});
test('every button adds to the count in the header', async () => {
  await user.click(screen.getByRole('button', { name: 'Add tea' }));
  await user.click(screen.getByRole('button', { name: 'Add bun' }));
  await user.click(screen.getByRole('button', { name: 'Add tea' }));
  expect(screen.getByRole('heading')).toHaveTextContent('Basket: 3');
});
== hint
`App` calls `useReducer` once and wraps both children in `<BasketContext value={{ items, dispatch }}>`.
== hint
Anything inside can then write `const { dispatch } = useContext(BasketContext);`.
== why
`Menu` and `Row` never mention the basket. In older code you'll see `<BasketContext.Provider>`, which does the same job.
@end

## Which value, and who renders

### One press, all the way to the header

@walk jsx One dispatch, followed to the header
== code
const [items, dispatch] = useReducer(basket, []);       // App
<BasketContext value={{ items, dispatch }}>             // App
dispatch({ type: 'added', name: 'tea' });               // AddButton
const { items } = useContext(BasketContext);            // Header
return <h2>Basket: {items.length}</h2>;                 // Header
== step 3
| items = []
You press **Add tea**. The action is queued. Nothing has changed yet.
== step 1
| items = ["tea"]
**Render.** `App` renders because its reducer's state has a queued action. React calls `basket([], action)`.
== step 2
| ask: Menu and Row don't read the context. Do they render? :: Yes, because their parent App rendered | No, because they don't read the context | No, because their props are unchanged
`App` builds a new value object for the context.
They render because `App`'s JSX creates them again. Context has nothing to do with it.
== step 4
`Header` reads the nearest `BasketContext` above it and gets the new object.
== step 5
| DOM shows = Basket: 1
It renders the new count, and React changes one number in the DOM.
@end

@rule Which value useContext gives
1. React looks **up** from the component for the nearest `<SomeContext>` and takes its `value`.
2. A provider in the same component's own JSX doesn't count, because it's below the component.
3. The default from `createContext` is used only when there is no provider above at all. `value={undefined}` gives `undefined`.
4. When a provider gets a value that differs by `Object.is`, every component that reads it renders again. Wrapping them in `memo` doesn't stop that.
@end

`memo` wraps a component so React can skip it when its props haven't changed. You'll use it in full in the speed lesson.

### Test the rule on this tree

`A` shows whatever it's given.

```jsx
const Lang = createContext('en');

function App() {
  return <Lang value="fr"><Panel /></Lang>;
}
function Panel() {
  const mine = useContext(Lang);
  return (
    <Lang value="de">
      <A>{mine}</A>
      <B />
    </Lang>
  );
}
function B() {
  return <p>{useContext(Lang)}</p>;
}
```

@quiz What do `A` and `B` show?
+ `A` shows fr, `B` shows de | Right. `Panel` looked above itself and found `fr`. `B` sits under the `de` provider.
- `A` shows de, `B` shows de | `Panel`'s own provider is below `Panel`, so `Panel` can't see it.
- `A` shows fr, `B` shows fr | The nearest provider above `B` is the `de` one, which hides the outer one for that part of the tree.
- `A` shows en, `B` shows de | `en` is the default, used only when there's no provider above. `App` has one.
@end

## Split the context

"Differs" means a different object, even with the same contents. `value={{ items, dispatch }}` builds a new object on every render, so every reader renders again.

@flow Two contexts, two audiences
== between Provider | Header | AddButton
== steps
1 . a button dispatches, `items` changes
1 > 2 new value in the items context
1 . `dispatch` is the same function
1 . so the dispatch context doesn't change
3 . isn't rendered again
@end

Put the state in one context and `dispatch` in another. Components that only send actions are then left alone.

A provider that receives `children` can change its own state without rendering them all again. Only those that read a changed context do.

@web react Buttons that stay still
Every press renders every **Add** button again, although the buttons show nothing about the basket. Split the context so that only the header renders when items change.
== file src/Basket.jsx
import { createContext, useContext, useReducer } from 'react';

const BasketContext = createContext(null);

function basket(items, action) {
  if (action.type === 'added') return [...items, action.name];
  throw new Error(`Unknown action: ${action.type}`);
}

export function BasketProvider({ children }) {
  const [items, dispatch] = useReducer(basket, []);
  return <BasketContext value={{ items, dispatch }}>{children}</BasketContext>;
}

export const useItems = () => useContext(BasketContext).items;
export const useDispatch = () => useContext(BasketContext).dispatch;
== lock src/App.jsx
import { BasketProvider, useItems, useDispatch } from './Basket.jsx';

function Header() {
  return <h2>Basket: {useItems().length}</h2>;
}

function AddButton({ name }) {
  const dispatch = useDispatch();
  console.log('button rendered');
  return <button onClick={() => dispatch({ type: 'added', name })}>Add {name}</button>;
}

export default function App() {
  return (
    <BasketProvider>
      <Header />
      <AddButton name="tea" />
      <AddButton name="bun" />
    </BasketProvider>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Basket.jsx
import { createContext, useContext, useReducer } from 'react';

const ItemsContext = createContext(null);
const DispatchContext = createContext(null);

function basket(items, action) {
  if (action.type === 'added') return [...items, action.name];
  throw new Error(`Unknown action: ${action.type}`);
}

export function BasketProvider({ children }) {
  const [items, dispatch] = useReducer(basket, []);
  return (
    <DispatchContext value={dispatch}>
      <ItemsContext value={items}>{children}</ItemsContext>
    </DispatchContext>
  );
}

export const useItems = () => useContext(ItemsContext);
export const useDispatch = () => useContext(DispatchContext);
== wrong src/Basket.jsx | splitting in two but wrapping dispatch in a new object each time
import { createContext, useContext, useReducer } from 'react';

const ItemsContext = createContext(null);
const DispatchContext = createContext(null);

function basket(items, action) {
  if (action.type === 'added') return [...items, action.name];
  throw new Error(`Unknown action: ${action.type}`);
}

export function BasketProvider({ children }) {
  const [items, dispatch] = useReducer(basket, []);
  return (
    <DispatchContext value={{ dispatch }}>
      <ItemsContext value={items}>{children}</ItemsContext>
    </DispatchContext>
  );
}

export const useItems = () => useContext(ItemsContext);
export const useDispatch = () => useContext(DispatchContext).dispatch;
== tests
test('the header still counts', async () => {
  await user.click(screen.getByRole('button', { name: 'Add tea' }));
  await user.click(screen.getByRole('button', { name: 'Add bun' }));
  expect(screen.getByRole('heading')).toHaveTextContent('Basket: 2');
});
test('adding does not render the buttons again', async () => {
  const count = () => logs().filter((l) => l === 'button rendered').length;
  const before = count();
  await user.click(screen.getByRole('button', { name: 'Add tea' }));
  expect(count()).toBe(before);
});
== hint
The buttons read the context, so they render whenever its value is a new object. Which part of that value do they need?
== hint
Make two contexts. Give one `value={items}` and the other `value={dispatch}`, with no object around it.
== why
Notice the shape of the provider file, which you'll see in many codebases: the contexts stay private, and the file exports a provider component and small `use...` functions. The rest of the app doesn't know how the value is delivered.
@end

## Choosing a tool

### A store, for busy state

For state that many distant parts change often, a **store** outside React is another choice. With the library **zustand**, each component picks the slice it wants and renders only when that slice changes.

```js
const unread = useInbox((state) => state.messages.filter((m) => !m.read).length);
```

The function passed to the hook is a **selector**. Return something that stays the same while nothing changed, such as a number. In zustand 5 a selector that builds a new array each time can loop forever.

@sort What would you reach for first?
== buckets
useState
useReducer
Context
A store
== items
1 Whether one dropdown is open | One component, one value.
2 A multi-step checkout where many events change the same object | Naming each event keeps the rules in one place.
3 The signed-in person, read all over the app and rarely changed | Many readers, few changes.
4 A music player queue, changed and read by distant panels all the time | Selectors let each panel watch only its part.
== why
Start with the first that works. Context only **delivers** a value: the state still lives in a `useState` or `useReducer` somewhere. Data that comes from a server is a different matter, and a framework or query library should cache it for you.
@end

### A reducer that remembers

A reducer returns a new state and never edits the old one, so old states stay intact. Keep them, and you have undo. `past.at(-1)` reads the last item of an array without removing it.

@code js Undo and redo
Wrap any reducer so it also handles `undo` and `redo`. The state is `{ past, present, future }`, where `past` and `future` are arrays of earlier and undone states, nearest last in `past` and nearest first in `future`. A new action empties `future`. If the inner reducer returns the same state, nothing changes. `undo` or `redo` with nothing to use returns the state as it was.
== starter
function withUndo(reducer) {
  return (state, action) => {
    return { ...state, present: reducer(state.present, action) };
  };
}
== solution
function withUndo(reducer) {
  return (state, action) => {
    const { past, present, future } = state;
    if (action.type === 'undo') {
      if (past.length === 0) return state;
      return { past: past.slice(0, -1), present: past.at(-1), future: [present, ...future] };
    }
    if (action.type === 'redo') {
      if (future.length === 0) return state;
      return { past: [...past, present], present: future[0], future: future.slice(1) };
    }
    const next = reducer(present, action);
    if (next === present) return state;
    return { past: [...past, present], present: next, future: [] };
  };
}
== tests
const add = (n, a) => (a.type === "add" ? n + a.by : n);
const run = (...actions) => actions.reduce(withUndo(add), { past: [], present: 0, future: [] });
const one = { type: "add", by: 1 }, ten = { type: "add", by: 10 }, undo = { type: "undo" }, redo = { type: "redo" };
check("an action is applied and the old value kept", run(one, ten), { past: [0, 1], present: 11, future: [] });
check("undo steps back", run(one, ten, undo), { past: [0], present: 1, future: [11] });
check("redo steps forward again", run(one, ten, undo, undo, redo), { past: [0], present: 1, future: [11] });
check("a new action forgets what was undone", run(one, ten, undo, one), { past: [0, 1], present: 2, future: [] });
check("undo with no past does nothing", run(undo), { past: [], present: 0, future: [] });
check("redo with no future does nothing", run(one, redo), { past: [0], present: 1, future: [] });
check("an action that changes nothing is not recorded", run(one, { type: "other" }), { past: [0], present: 1, future: [] });
== hint
Handle `undo` and `redo` first and return early. Everything else goes to the inner reducer.
== hint
Undo: the last item of `past` becomes `present`, and the old `present` goes to the front of `future`. Redo is the mirror image.
== hint
`past.slice(0, -1)` is everything but the last, and `past.at(-1)` is the last. Don't use `pop`, which changes the array.
== wrong
function withUndo(reducer) {
  return (state, action) => {
    const { past, present, future } = state;
    if (action.type === 'undo') {
      if (past.length === 0) return state;
      return { past: past.slice(0, -1), present: past.at(-1), future: [present, ...future] };
    }
    if (action.type === 'redo') {
      if (future.length === 0) return state;
      return { past: [...past, present], present: future[0], future: future.slice(1) };
    }
    return { past: [...past, present], present: reducer(present, action), future };
  };
}
== why
`withUndo(basket)` is a reducer too, so `useReducer(withUndo(basket), { past: [], present: [], future: [] })` gives any basket an undo button without changing `basket`. It works only because reducers never edit old states.
@end

@ask
? Do I need Redux?
Not to start. You'll meet it in existing codebases, usually as Redux Toolkit, and it rests on the same actions and reducers you wrote here.
? Should the value object always be split or memoised?
No. If few components read it and it changes when they need to change anyway, one object is fine. Split when you've seen renders that cost something.
? Why export useItems instead of the context itself?
The rest of the app then depends on a small function. You can change how the value is stored, or throw a clear error when the provider is missing, in one file.
@end

@card What is a reducer? :: A pure function that takes the state and an action and returns the next state.
@card Which provider does <code>useContext</code> read? :: The nearest one above the component. Never one the component renders itself.
@card When does a component that reads a context render again? :: When the provided value differs by <code>Object.is</code>. <code>memo</code> doesn't prevent it.
@card Why put <code>dispatch</code> in its own context? :: It never changes, so components that only send actions aren't rendered when the state changes.
