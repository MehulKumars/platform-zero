---
title: Render, commit and purity
goal: Predict when components run, what reaches the page and whether state survives.
min: 20
v: 2
needs: react/state
---
Your to-do app's `render()` emptied the list and built every row again. React also runs your code again after a change, but it treats the page far more gently. It's worth knowing exactly how.

@quiz A page has a heading, a list of 200 songs and a volume number, all inside `App`. The volume is state in `App`. You press **Louder** once. What happens?
- React changes the volume number and runs no other code | It does change only that on the page, but it has to run your code first to find out that nothing else differs.
- React runs `App` again and rebuilds the whole page from scratch | It runs `App` again, but it doesn't throw the page away.
+ React runs `App` and the components inside it again, then changes only the number on the page | Right. Running your functions and changing the page are two separate steps.
@end

Running your functions and changing the page are two separate steps. The word **render** means the first one.

@word ~render, renders, rendering :: React calling your component to get its elements. It isn't yet a change on the screen.
@word ~commit :: The step where React writes the differences into the page.

## Four steps from click to screen

@flow What one press sets off
== between Your code | React | The page
== steps
1 > 2 `setCups(2)`: trigger
2 > 1 calls your components: render
2 . compares with the last elements
2 > 3 writes the differences: commit
3 . the browser paints
@end

1. **Trigger.** The first `render()` call that starts the app, or a state setter, asks for a render.
2. **Render.** React calls that component, then every component in what it returned, all the way down, **changed props or not**. Components above it aren't called.
3. **Commit.** React changes only what differs from last time. It writes to the **DOM**, the browser's tree of real elements, the thing `querySelector` searches.
4. **Paint.** The browser draws.

@walk jsx Between the press and the new screen
A tea bar. The button holds the number of cups, and a line shows the price at €3 a cup.
== code
function Heading() { return <h1>Tea bar</h1>; }
function Price({ cups }) { return <p>€{cups * 3}</p>; }

function App() {
  const [cups, setCups] = useState(1);
  return (
    <main>
      <Heading />
      <Price cups={cups} />
      <button onClick={() => setCups(cups + 1)}>{cups} cups</button>
    </main>
  );
}
== step 10
| row Waiting updates: set cups to 2
**Trigger.** You press the button. The handler runs `setCups(1 + 1)`. React notes the update, and the handler returns. Nothing on screen has moved yet.
== step 4 5
| row Called: App
| cups = 2
**Call.** React calls `App`. This time `useState` hands it 2.
== step 8 9
| ask: cups is passed to Price but not to Heading. Which of the two is called? :: both | only Price | neither
| row Called: App | Heading | Price
**Call, further down.** `App` returned a `Heading` element and a `Price` element, so React calls both. `Heading` has no props at all and still runs.
== step 7 8 9 10
| row Differences: "€3" to "€6" | "1" to "2"
**Compare.** React sets the new elements beside the old ones. The `main`, the `h1` and its text, the `p` and the `button` are the same kinds in the same places. Two pieces of text differ.
== step 9 10
| row DOM changes: price text | button text
**Commit.** Only those two pieces of text are written to the DOM. The `h1` isn't touched, although `Heading` ran.
== step 7
**Paint.** The browser draws the screen with €6 and 2 cups. There are no Effects here, so React is done.
@end

So "this component rendered again" tells you your function was called. It says nothing about whether the page changed. Making elements is cheap. Changing the DOM costs more and can disturb what someone is typing or reading.

## Rendering must be pure

React decides when to call your components, and how often. That only works if calling one changes nothing.

@pic Pure and impure
<svg viewBox="0 0 460 170">
  <text class="soft start" x="10" y="22">pure</text>
  <rect class="box" x="10" y="34" width="120" height="44" rx="8"/>
  <text x="70" y="62">props</text>
  <rect class="good" x="170" y="34" width="120" height="44" rx="8"/>
  <text x="230" y="62">component</text>
  <rect class="box" x="330" y="34" width="120" height="44" rx="8"/>
  <text x="390" y="62">elements</text>
  <path d="M130 56h28M290 56h28"/>
  <path class="solid" d="M170 56l-12-7v14zM330 56l-12-7v14z"/>
  <text class="soft start" x="10" y="112">impure</text>
  <rect class="bad" x="170" y="120" width="120" height="44" rx="8"/>
  <text x="230" y="148">component</text>
  <rect class="box" x="330" y="120" width="120" height="44" rx="8"/>
  <text x="390" y="148">outside</text>
  <path d="M290 142h28"/>
  <path class="solid" d="M330 142l-12-7v14z"/>
  <text class="soft" x="310" y="112">changes it</text>
</svg>
== alt
A pure component takes props and returns elements. An impure one also reaches out and changes something outside itself.
@end

A **pure** component returns the same elements for the same props and state. While rendering it changes nothing that existed before the call, and starts no requests, timers or saving. Those belong in event handlers.

### StrictMode calls twice to catch you

@anatomy jsx Added to main.jsx
import { StrictMode } from 'react';
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
== part StrictMode :: Import | A component that comes with React and draws nothing of its own.
== part <StrictMode> :: Wrapper | Everything inside it is checked while you develop.
== part <App /> :: Your app | Unchanged.
@end

While you're developing, `StrictMode` makes React call each component **twice** per render. A pure one gives the same answer both times. An impure one shows odd results early. The published app calls once.

@spot jsx The guest list should number people 1, 2, 3. In development it shows 2, 4, 6. Which line is to blame?
== code
let row = 0;  ~~ A variable outside components is allowed. Changing it while rendering isn't.

function Guest({ name }) {
  row = row + 1; //!!
  return <li>{row}. {name}</li>;  ~~ Only reads the number. It shows what the line above did.
}

export default function Guests() {
  return (
    <ol>
      <Guest name="Noor" />  ~~ Plain use of the component.
      <Guest name="Felix" />
      <Guest name="Ines" />
    </ol>
  );
}
== why
Each call changes a variable that lives outside it, so the result depends on how many calls came before. Strict Mode doubles the calls, and every render after the first would push the numbers higher still. Pass the number in, `<Guest number={1} name="Noor" />`, and the component gives the same answer every time.
@end

@why Why React insists on purity
If calling a component changes nothing, React is free to call it when it likes. It can stop halfway through a big update to answer a key press, or throw a half-finished render away and start again. Neither is safe if a render saves an order or bumps a counter.
@end

## Many setters, one render

React doesn't render in the middle of your handler. It collects the updates and renders once the handler has finished. This is **batching**. Setters called together in a timer or after an `await` are batched too.

Each setter call adds an item to a **queue**, a line of waiting items. During the next render React starts from the old value and goes through the queue in order. A plain value replaces what's there. An updater is called with it.

@walk jsx set(5), then add one, then set(42)
`n` is 0 when the button is pressed.
== code
function handleClick() {
  setN(5);
  setN((v) => v + 1);
  setN(42);
}
== step 2
| row Queue: replace with 5
| n on screen = 0
Nothing is calculated. The request is added to the queue.
== step 3
| row Queue: replace with 5 | v + 1
The updater is stored too. It isn't called yet.
== step 4
| row Queue: replace with 5 | v + 1 | replace with 42
| n on screen = 0
The handler ends. Now React renders, and reads the queue while doing it.
== step 2
| value = 5
Start from 0. A plain value replaces it: 5.
== step 3
| value = 6
| ask: The last item is set(42). What is the new state? :: 42 | 48 | 6
The updater is called with 5 and returns 6.
== step 4
| value = 42
| n on screen = 42
A plain value replaces whatever was there, so the 6 is gone. The screen changes once, from 0 to 42.
@end

Now write that rule yourself. For each `item` of the queue, you either store it or, when it's a function, call `item(value)`.

@code js Run the queue yourself
Write `applyQueue(base, queue)`: the value React would end up with. Each item is either a replacement value or an updater function. Don't change the array you're given.
== starter
function applyQueue(base, queue) {
  return base;
}
== solution
function applyQueue(base, queue) {
  let value = base;
  for (const item of queue) {
    value = typeof item === 'function' ? item(value) : item;
  }
  return value;
}
== tests
check("an empty queue changes nothing", applyQueue(3, []), 3);
check("a value replaces", applyQueue(0, [5]), 5);
check("updaters build on each other", applyQueue(1, [(n) => n + 1, (n) => n * 10]), 20);
check("replace, update, replace", applyQueue(0, [5, (n) => n + 1, 42]), 42);
check("an updater after a value sees that value", applyQueue(100, [2, (n) => n + 1]), 3);
check("zero is a real replacement", applyQueue(7, [0]), 0);
check("strings work too", applyQueue("a", ["b", (s) => s + "c"]), "bc");
const q = [1, 2]; applyQueue(0, q);
check("the queue is left as it was", q, [1, 2]);
== wrong
function applyQueue(base, queue) {
  let value = base;
  for (const item of queue) {
    value = typeof item === 'function' ? item(base) : item;
  }
  return value;
}
== wrong
function applyQueue(base, queue) {
  let value = base;
  for (const item of queue) {
    value = typeof item === 'function' ? item(value) : item || value;
  }
  return value;
}
== hint
Keep one variable for "the value so far", starting at `base`.
== hint
`typeof item === 'function'` tells the two kinds apart.
== hint
An updater receives the value so far, not `base`.
== why
This loop is the whole rule. It's also why a setter treats a function specially: the queue has no other way to tell "store this" from "call this".
@end

## State belongs to a place in the tree

`useState` is called inside your function, yet the value survives between calls. So React keeps it outside, and has to decide which value belongs to which component on screen. It goes by **position in the tree**.

@pic Same place, or a different one
<svg viewBox="0 0 460 210">
  <text class="soft" x="75" y="20">before</text>
  <rect class="box" x="30" y="34" width="90" height="40" rx="8"/>
  <text class="code" x="75" y="60">div</text>
  <path d="M75 74v30"/>
  <rect class="main" x="20" y="104" width="110" height="40" rx="8"/>
  <text x="75" y="130">Counter 3</text>
  <text class="soft" x="230" y="20">new prop</text>
  <rect class="box" x="185" y="34" width="90" height="40" rx="8"/>
  <text class="code" x="230" y="60">div</text>
  <path d="M230 74v30"/>
  <rect class="good" x="175" y="104" width="110" height="40" rx="8"/>
  <text x="230" y="130">Counter 3</text>
  <text class="soft" x="385" y="20">new tag above</text>
  <rect class="mark" x="330" y="34" width="110" height="40" rx="8"/>
  <text class="code" x="385" y="60">section</text>
  <path d="M385 74v30"/>
  <rect class="bad" x="330" y="104" width="110" height="40" rx="8"/>
  <text x="385" y="130">Counter 0</text>
  <text class="soft" x="230" y="180">kept</text>
  <text class="soft" x="385" y="180">thrown away</text>
</svg>
== alt
A Counter keeps its count of 3 when only its props change. When the div around it becomes a section, the Counter is replaced and starts at 0.
@end

@rule Keeping and losing state
1. **Same component type in the same place:** kept. New props don't matter.
2. **A different type there,** a component or a tag: the old one and everything inside is destroyed.
3. **Nothing there any more:** destroyed. A `false` left by `&&` still holds its place among the siblings.
4. **A different `key`:** destroyed and started fresh.
@end

A `key` is a name you can put on any element, such as `<Counter key={playerId} />`. The rule looks at the returned tree, so how you wrote the code doesn't matter.

@quiz `Counter` holds a count in state. In which cases does the count survive the change? Choose all.
+ `if (dark) return <div className="dark"><Counter /></div>;` followed by `return <div><Counter /></div>;`, and `dark` flips | Two `return` lines, but the same tree: a `div` with a `Counter` first inside it.
+ `{big ? <Counter size="big" /> : <Counter />}`, and `big` flips | Same type, same place. Only the prop is new.
- `{boxed ? <div><Counter /></div> : <section><Counter /></section>}`, and `boxed` flips | `div` to `section` is a different type, so the whole subtree is replaced.
- `{show && <Counter />}`, and `show` goes false and then true | While it was false there was no `Counter`, so its state was thrown away.
- `<Counter key={playerId} />`, and `playerId` changes | A new key means a new `Counter`. This is the usual way to reset on purpose.
@end

The "type" in rule 2 is the function itself. A function defined inside a component is new on every render, so its type never matches.

@web react The note that empties itself
A waiter opens a note for table 4 and types. Pressing **Add bread** wipes the note. Fix it, keeping the note in a component of its own, so that typing and adding bread both behave.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const table = 4;
  const [bread, setBread] = useState(0);
  const [open, setOpen] = useState(false);

  function NoteBox() {
    const [note, setNote] = useState('');
    return (
      <label>
        Note for table {table} <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
    );
  }

  return (
    <main>
      <button onClick={() => setBread(bread + 1)}>Add bread</button>
      <p>Bread baskets: {bread}</p>
      <button onClick={() => setOpen(!open)}>{open ? 'Hide note' : 'Write note'}</button>
      {open && <NoteBox />}
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

function NoteBox({ table }) {
  const [note, setNote] = useState('');
  return (
    <label>
      Note for table {table} <input value={note} onChange={(e) => setNote(e.target.value)} />
    </label>
  );
}

export default function App() {
  const table = 4;
  const [bread, setBread] = useState(0);
  const [open, setOpen] = useState(false);

  return (
    <main>
      <button onClick={() => setBread(bread + 1)}>Add bread</button>
      <p>Bread baskets: {bread}</p>
      <button onClick={() => setOpen(!open)}>{open ? 'Hide note' : 'Write note'}</button>
      {open && <NoteBox table={table} />}
    </main>
  );
}
== wrong src/App.jsx | moving the state up but leaving the component defined inside, so the input is rebuilt on every key
import { useState } from 'react';

export default function App() {
  const table = 4;
  const [bread, setBread] = useState(0);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');

  function NoteBox() {
    return (
      <label>
        Note for table {table} <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
    );
  }

  return (
    <main>
      <button onClick={() => setBread(bread + 1)}>Add bread</button>
      <p>Bread baskets: {bread}</p>
      <button onClick={() => setOpen(!open)}>{open ? 'Hide note' : 'Write note'}</button>
      {open && <NoteBox />}
    </main>
  );
}
== wrong src/App.jsx | calling the component as a function, which makes its Hooks come and go inside App
import { useState } from 'react';

export default function App() {
  const table = 4;
  const [bread, setBread] = useState(0);
  const [open, setOpen] = useState(false);

  function NoteBox() {
    const [note, setNote] = useState('');
    return (
      <label>
        Note for table {table} <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
    );
  }

  return (
    <main>
      <button onClick={() => setBread(bread + 1)}>Add bread</button>
      <p>Bread baskets: {bread}</p>
      <button onClick={() => setOpen(!open)}>{open ? 'Hide note' : 'Write note'}</button>
      {open && NoteBox()}
    </main>
  );
}
== tests
const box = () => screen.getByLabelText('Note for table 4');

test('a whole sentence can be typed', async () => {
  await user.click(screen.getByRole('button', { name: 'Write note' }));
  await user.type(box(), 'no onions');
  expect(box()).toHaveValue('no onions');
});
test('adding bread leaves the note alone', async () => {
  await user.click(screen.getByRole('button', { name: 'Write note' }));
  await user.type(box(), 'window seat');
  await user.click(screen.getByRole('button', { name: 'Add bread' }));
  expect(document.body).toHaveTextContent('Bread baskets: 1');
  expect(box()).toHaveValue('window seat');
});
== hint
How many different `NoteBox` functions exist after `App` has been called three times?
== hint
Move `NoteBox` above `App`. It can no longer see `table`, so pass it as a prop.
== why
Defined inside `App`, `NoteBox` was a new function on each render, so rule 2 applied every time: different type, old state destroyed. At the top of the file it's one function for the life of the program.
@end

## Use keys to move or reset

A key works two ways. Give siblings keys and React follows each one when their order changes, state and all. Change a key and React starts that part again.

@pic State follows the key
<svg viewBox="0 0 460 170">
  <text class="soft start" x="10" y="22">before</text>
  <rect class="box" x="10" y="34" width="210" height="44" rx="8"/>
  <text x="115" y="62">en: "Hello"</text>
  <rect class="main" x="240" y="34" width="210" height="44" rx="8"/>
  <text x="345" y="62">fr: "Salut"</text>
  <text class="soft start" x="10" y="112">swapped</text>
  <rect class="main" x="10" y="124" width="210" height="44" rx="8"/>
  <text x="115" y="152">fr: "Salut"</text>
  <rect class="box" x="240" y="124" width="210" height="44" rx="8"/>
  <text x="345" y="152">en: "Hello"</text>
</svg>
== alt
Two boxes with keys en and fr swap places. Each takes its typed text with it.
@end

In the next exercise you draw two boxes from an array with `map` and give each a `key`. The text someone typed should travel with its language.

@web react Swap the panels, keep the drafts
A support agent writes replies in two languages. The first panel on screen is wide. **Swap** should put French first and wide, and **each half-written reply must stay with its language**. Choosing another ticket must empty both. `Draft` is locked, so the fix is in how `App` arranges the tree.
== file src/App.jsx
import { useState } from 'react';
import Draft from './Draft.jsx';

export default function App() {
  const [ticket, setTicket] = useState('T-1');
  const [swapped, setSwapped] = useState(false);

  return (
    <main>
      <button onClick={() => setSwapped(!swapped)}>Swap</button>
      <button onClick={() => setTicket(ticket === 'T-1' ? 'T-2' : 'T-1')}>Other ticket</button>
      <h2>Ticket {ticket}</h2>
      <div className="desk">
        <div className="wide">
          <Draft language={swapped ? 'French' : 'English'} />
        </div>
        <div className="narrow">
          <Draft language={swapped ? 'English' : 'French'} />
        </div>
      </div>
    </main>
  );
}
== lock src/Draft.jsx
import { useState } from 'react';

export default function Draft({ language }) {
  const [text, setText] = useState('');
  return (
    <label>
      {language} reply
      <textarea value={text} onChange={(e) => setText(e.target.value)} />
    </label>
  );
}
== lock src/style.css
.desk { display: flex; gap: 12px; align-items: flex-start; }
.wide { flex: 2; }
.narrow { flex: 1; }
textarea { display: block; width: 100%; box-sizing: border-box; min-height: 80px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import Draft from './Draft.jsx';

export default function App() {
  const [ticket, setTicket] = useState('T-1');
  const [swapped, setSwapped] = useState(false);
  const languages = swapped ? ['French', 'English'] : ['English', 'French'];

  return (
    <main>
      <button onClick={() => setSwapped(!swapped)}>Swap</button>
      <button onClick={() => setTicket(ticket === 'T-1' ? 'T-2' : 'T-1')}>Other ticket</button>
      <h2>Ticket {ticket}</h2>
      <div className="desk" key={ticket}>
        {languages.map((language, i) => (
          <div key={language} className={i === 0 ? 'wide' : 'narrow'}>
            <Draft language={language} />
          </div>
        ))}
      </div>
    </main>
  );
}
== wrong src/App.jsx | putting keys on the drafts, which sit inside different boxes, so swapping destroys them
import { useState } from 'react';
import Draft from './Draft.jsx';

export default function App() {
  const [ticket, setTicket] = useState('T-1');
  const [swapped, setSwapped] = useState(false);
  const first = swapped ? 'French' : 'English';
  const second = swapped ? 'English' : 'French';

  return (
    <main>
      <button onClick={() => setSwapped(!swapped)}>Swap</button>
      <button onClick={() => setTicket(ticket === 'T-1' ? 'T-2' : 'T-1')}>Other ticket</button>
      <h2>Ticket {ticket}</h2>
      <div className="desk">
        <div className="wide">
          <Draft key={ticket + first} language={first} />
        </div>
        <div className="narrow">
          <Draft key={ticket + second} language={second} />
        </div>
      </div>
    </main>
  );
}
== wrong src/App.jsx | keeping the drafts with their language but forgetting that a new ticket starts empty
import { useState } from 'react';
import Draft from './Draft.jsx';

export default function App() {
  const [ticket, setTicket] = useState('T-1');
  const [swapped, setSwapped] = useState(false);
  const languages = swapped ? ['French', 'English'] : ['English', 'French'];

  return (
    <main>
      <button onClick={() => setSwapped(!swapped)}>Swap</button>
      <button onClick={() => setTicket(ticket === 'T-1' ? 'T-2' : 'T-1')}>Other ticket</button>
      <h2>Ticket {ticket}</h2>
      <div className="desk">
        {languages.map((language, i) => (
          <div key={language} className={i === 0 ? 'wide' : 'narrow'}>
            <Draft language={language} />
          </div>
        ))}
      </div>
    </main>
  );
}
== tests
const box = (language) => screen.getByLabelText(`${language} reply`);
const swap = () => user.click(screen.getByRole('button', { name: 'Swap' }));

test('Swap makes French the wide panel', async () => {
  expect(box('English').closest('.wide')).toBeTruthy();
  await swap();
  expect(box('French').closest('.wide')).toBeTruthy();
  expect(box('English').closest('.narrow')).toBeTruthy();
});
test('each draft stays with its language through two swaps', async () => {
  await user.type(box('English'), 'Hello');
  await user.type(box('French'), 'Bonjour');
  await swap();
  expect(box('English')).toHaveValue('Hello');
  expect(box('French')).toHaveValue('Bonjour');
  await swap();
  expect(box('English')).toHaveValue('Hello');
  expect(box('French')).toHaveValue('Bonjour');
});
test('another ticket starts with two empty drafts', async () => {
  await user.type(box('English'), 'Hello');
  await user.type(box('French'), 'Bonjour');
  await user.click(screen.getByRole('button', { name: 'Other ticket' }));
  expect(box('English')).toHaveValue('');
  expect(box('French')).toHaveValue('');
});
== hint
In the starter, which things never move? The two boxes and the two `Draft`s stay in place, and only the `language` prop changes. So the text stays in place too.
== hint
React can move state with an element if the things being reordered are **siblings** with keys. Which siblings are there here: the drafts, or the boxes around them?
== hint
Draw the boxes from an array of two languages with `.map`, and give each box `key={language}`. For the ticket, a key on a parent of both resets everything inside it.
== why
Two keys do opposite jobs. `key={language}` lets React follow a box to its new place, so its state travels with it. `key={ticket}` on the desk makes React treat the whole desk as new, so everything in it starts again. A key only helps among siblings: a `Draft` that moves from one parent to another is destroyed whatever it's called.
@end

@deep What can be skipped, and flushSync
"React calls every component inside" means every element the component **creates** in that render. If `Panel` renders `{children}`, it didn't create them. When only `Panel`'s state changes it gets the same element objects back, and React can skip them.

On the rare occasion you need the DOM updated right now, `flushSync` from `react-dom` renders and commits before the next line runs:

```js
flushSync(() => setMessages([...messages, text]));
list.lastElementChild.scrollIntoView(); // the new row is there
```
@end

@ask
? If React calls everything below, isn't that slow?
Calling a few hundred small functions takes a fraction of the time between two frames. It becomes a problem when a component does heavy work or the tree is very large, and a later lesson covers measuring that.
? Does a parent's render reset a child's state?
No. The child is called again and `useState` hands it what it had. In an interview, name what does lose state: a new type in that place, removal, or a new key.
? Why do I see each log twice?
The app is wrapped in `StrictMode`. It calls components twice in development to expose impure ones.
@end

@card What does it mean that a component renders? :: React calls the function and gets elements back. The page changes later, and only where the result differs.
@card Which components does React call after a state change? :: The one with the state and every component in what it returns, all the way down, changed props or not.
@card When does a component keep its state? :: While the same component type is in the same place in the tree with the same key.
@card What does <code>set(5); set(n =&gt; n + 1)</code> leave behind? :: 6. A value replaces, then the updater works on what's there.
