---
title: Reducers and context
goal: Gather changes into a reducer, and share state without threading it through every layer.
min: 16
needs: react/sharing-state
---
When one piece of state can change in many ways, the `set` calls scatter across handlers. A **reducer** collects them in one function: it takes the current state and an **action**, an object saying what happened, and returns the next state.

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

@code js Write a basket reducer
`items` looks like `[{ id: 'tea', qty: 2 }]`. Handle `added` (new item with `qty` 1, or one more of an existing one), `removed` (the whole line) and `emptied`. Never change the array or the objects you were given, and throw an `Error` for an unknown type.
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
Reducers must be **pure**: same input, same answer, nothing else touched. No requests, no timers, no editing. React calls them twice in Strict Mode to help you notice.
@end

In a component, `useReducer` holds the state and gives you `dispatch`, which sends an action.

```jsx
const [items, dispatch] = useReducer(basket, []);
dispatch({ type: 'added', id: 'tea' });
```

## Context skips the layers

**Context** lets a component offer a value to everything below it, however deep, with no props in between. Create it once, wrap a part of the tree, and read it where needed.

```jsx
const ThemeContext = createContext('light');

<ThemeContext value="dark"> <Page /> </ThemeContext>

const theme = useContext(ThemeContext); // anywhere inside Page
```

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
  return items;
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
`Menu` and `Row` never mention the basket. In older code you'll see `<BasketContext.Provider>`, which does the same. React 19 also has `use(BasketContext)`, which may be called inside an `if`.
@end

## Who draws again

When the provided value changes, every component that reads that context draws again. "Changes" means a different object, even with the same contents.

@demo react Same name, new object
Press **Tick** and compare the console lines.
== file src/App.jsx
import { createContext, useContext, useState } from 'react';

const UserContext = createContext(null);

function Provider({ children }) {
  const [ticks, setTicks] = useState(0);
  return (
    <UserContext value={{ name: 'Ada' }}>
      <button onClick={() => setTicks(ticks + 1)}>Tick {ticks}</button>
      {children}
    </UserContext>
  );
}

function Badge() {
  const user = useContext(UserContext);
  console.log('Badge drawn');
  return <p>{user.name}</p>;
}

function Footer() {
  console.log('Footer drawn');
  return <footer>Harbour Bikes</footer>;
}

export default function App() {
  return (
    <Provider>
      <Badge />
      <Footer />
    </Provider>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the reader of the context is redrawn and the footer is not', async () => {
  await user.click(screen.getByRole('button'));
  expect(logs().filter((l) => l === 'Badge drawn')).toHaveLength(2);
  expect(logs().filter((l) => l === 'Footer drawn')).toHaveLength(1);
});
== why
`{ name: 'Ada' }` is a new object on each drawing, so `Badge` is told the value changed. Move the object outside `Provider` and tick again. When the value has to be built inside the component, the Speed lesson shows how to keep it the same. Putting fast-changing and slow-changing values in two contexts helps too.
@end

For state that many distant parts change often, a small **store** outside React is another choice. With **zustand**, each component picks the slice it wants and draws again only when that slice changes.

@web react Two places, one inbox
The header's unread count ignores what happens in the list, because each keeps its own copy. Move the messages into a zustand store that both read.
== file src/store.js
import { create } from 'zustand';

export const useInbox = create((set) => ({
  messages: [
    { id: 1, from: 'Priya', read: false },
    { id: 2, from: 'Tom', read: false },
  ],
  markRead: (id) => {},
}));
== file src/Header.jsx
export default function Header() {
  const unread = 2;
  return <h2>Unread: {unread}</h2>;
}
== file src/List.jsx
import { useState } from 'react';

export default function List() {
  const [messages] = useState([
    { id: 1, from: 'Priya', read: false },
    { id: 2, from: 'Tom', read: false },
  ]);

  return (
    <ul>
      {messages.map((m) => (
        <li key={m.id}>
          {m.from} {m.read ? '(read)' : <button>Mark {m.from} read</button>}
        </li>
      ))}
    </ul>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import Header from './Header.jsx';
import List from './List.jsx';

createRoot(document.getElementById('root')).render(
  <>
    <Header />
    <List />
  </>
);
== solve src/store.js
import { create } from 'zustand';

export const useInbox = create((set) => ({
  messages: [
    { id: 1, from: 'Priya', read: false },
    { id: 2, from: 'Tom', read: false },
  ],
  markRead: (id) =>
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
    })),
}));
== solve src/Header.jsx
import { useInbox } from './store.js';

export default function Header() {
  const unread = useInbox((state) => state.messages.filter((m) => !m.read).length);
  return <h2>Unread: {unread}</h2>;
}
== solve src/List.jsx
import { useInbox } from './store.js';

export default function List() {
  const messages = useInbox((state) => state.messages);
  const markRead = useInbox((state) => state.markRead);

  return (
    <ul>
      {messages.map((m) => (
        <li key={m.id}>
          {m.from} {m.read ? '(read)' : <button onClick={() => markRead(m.id)}>Mark {m.from} read</button>}
        </li>
      ))}
    </ul>
  );
}
== wrong src/store.js | changing the message inside the store instead of making a new array
import { create } from 'zustand';

export const useInbox = create((set) => ({
  messages: [
    { id: 1, from: 'Priya', read: false },
    { id: 2, from: 'Tom', read: false },
  ],
  markRead: (id) =>
    set((state) => {
      state.messages.find((m) => m.id === id).read = true;
      return { messages: state.messages };
    }),
}));
== tests
test('marking a message read updates the list', async () => {
  await user.click(screen.getByRole('button', { name: 'Mark Priya read' }));
  expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('(read)');
});
test('the header count follows the list', async () => {
  expect(screen.getByRole('heading')).toHaveTextContent('Unread: 2');
  await user.click(screen.getByRole('button', { name: 'Mark Tom read' }));
  expect(screen.getByRole('heading')).toHaveTextContent('Unread: 1');
});
== hint
`useInbox((state) => state.messages)` reads from the store. No `useState` and no props are needed.
== hint
`markRead` calls `set` with a new array: `map` over the messages and copy the one that matches.
== why
The **selector**, the function you pass to the hook, decides what a component watches. Return a value that stays the same while nothing changed, such as a number or an existing array. A selector that builds a new array each time can send zustand 5 into an endless redraw loop. Wrap it in `useShallow` if you need one.
@end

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
Start with the first that works. Data that comes from a server is a different matter: a framework or a query library should cache it for you.
@end

@ask
? Is context a state manager?
No. It only delivers a value. The state still lives in `useState` or `useReducer` in the component that provides it.
? Do I need Redux?
Not to start. You'll meet it in existing codebases, usually as Redux Toolkit, and it rests on the same actions and reducers you wrote here.
@end

@card What is a reducer? :: A pure function that takes the state and an action and returns the next state.
@card When does a component that reads a context draw again? :: When the provided value is a different one, compared by identity.
@card Why use a selector with a store? :: The component watches only what the selector returns, so other changes don't redraw it.
