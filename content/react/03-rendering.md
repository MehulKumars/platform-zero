---
title: Render, commit and purity
goal: Predict when components run, what reaches the page and whether state survives.
min: 30
needs: react/state
---
@quiz A page has a heading, a list of 200 songs and a volume number, all inside `App`. The volume is state in `App`. You press **Louder** once. What happens?
- React changes the volume number and runs no other code | It does change only that on the page, but it has to run your code first to find out that nothing else differs.
- React runs `App` again and rebuilds the whole page from scratch | It runs `App` again, but it doesn't throw the page away.
+ React runs `App` and the components inside it again, then changes only the number on the page | Right. Running your functions and changing the page are two separate steps.
@end

The word **render** causes much of the trouble people have with React. It doesn't mean "draw on the screen". It means **React calls your component** and gets back elements, the plain objects you saw in the first lesson.

## Four steps from a click to the screen

@rule How React updates the screen
1. **Trigger.** Something asks for a render: the first `render()` call that starts the app, or a state setter in a component.
2. **Render.** React calls that component. Then it calls every component in the elements it returned, then theirs, all the way down. It does this **whether or not their props changed**. Components above the one with the state aren't called.
3. **Commit.** React compares the new elements with the last ones and applies only the differences to the DOM.
4. **Paint.** The browser draws the changed DOM.

Effects, two lessons from now, run after the commit.
@end

The **DOM** is the browser's tree of real elements, the thing `document.querySelector` searches. Creating your element objects is cheap. Changing the DOM costs more and can disturb what the person is doing, so React changes as little as it can.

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

You don't have to take this on trust. The demo below logs every call, and a watcher in `main.jsx` logs every change to the DOM.

@demo react Calls against changes
Press **Add a cup** and compare the `render` lines with the `DOM` lines in the console.
== file src/App.jsx
import { useState } from 'react';

function Heading() {
  console.log('render Heading');
  return <h1>Tea bar</h1>;
}

function Price({ cups }) {
  console.log('render Price');
  return <p>€{cups * 3}</p>;
}

export default function App() {
  const [cups, setCups] = useState(1);
  console.log('render App');
  return (
    <main>
      <Heading />
      <Price cups={cups} />
      <button onClick={() => setCups(cups + 1)}>Add a cup</button>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

const root = document.getElementById('root');
createRoot(root).render(<App />);

// Report every change React makes to the page from now on.
setTimeout(() => {
  new MutationObserver((changes) => {
    for (const change of changes) console.log(`DOM ${change.type}: ${change.target.textContent}`);
  }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true });
}, 0);
== tests
test('every component is called, and one piece of text changes', async () => {
  await wait(50);
  const before = logs().length;
  await user.click(screen.getByRole('button'));
  await wait(50);
  const after = logs().slice(before);
  expect(after).toContain('render App');
  expect(after).toContain('render Heading');
  expect(after).toContain('render Price');
  expect(after.filter((l) => l.startsWith('DOM'))).toEqual(['DOM characterData: 6']);
});
== why
Three functions ran and one text changed. So "this component re-rendered" tells you your function was called, and nothing about whether the page changed.
@end

## Rendering must be pure

React decides when to call your components, and how often. That only works if calling one has no effect on the world.

@rule A pure component
While rendering, a component:
1. returns the same elements for the same props and state;
2. changes nothing that existed before the call: no outer variables, no props, no DOM;
3. starts nothing: no requests, no timers, no saving.

Changing a variable or array that you **created during this same call** is fine. Changing the world belongs in event handlers, and sometimes in Effects.
@end

To help you catch breaks of this rule, wrapping your app in `<StrictMode>` makes React call each component **twice** per render while you're developing. A pure function gives the same answer both times, so you notice nothing. An impure one shows odd results early. The published app calls once.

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
If calling a component changes nothing, React is free to call it when it likes. It can skip a component whose result it already has, stop halfway through a big update to answer a key press, or throw a half-finished render away and start again. None of that would be safe if a render saved an order or bumped a counter.

The price is that you must put changes somewhere else, in handlers and Effects.
@end

## Several setters, one render

React doesn't render in the middle of your handler. It collects the updates, waits until the handler has finished and then renders once. This is **batching**. It works the same for setters called in a `setTimeout` or after an `await`: those called together are applied together.

@rule The update queue
Each setter call adds one item to a queue for that piece of state. During the next render React starts with the old value and goes through the queue **in order**:

| Item in the queue | What it does to the value |
|---|---|
| a plain value, `set(5)` | replaces it with 5 |
| an updater, `set((n) => n + 1)` | calls the function with the value so far and takes the result |

What's left at the end is the new state.
@end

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

@predict js What is the new state after each handler? The old state is 10 both times.
// Handler A
//   setN(n + 5);  setN((v) => v * 2);
// Handler B
//   setN((v) => v * 2);  setN(n + 5);
const n = 10;
const run = (queue) => queue.reduce((value, item) => (typeof item === 'function' ? item(value) : item), n);

console.log(run([n + 5, (v) => v * 2]));
console.log(run([(v) => v * 2, n + 5]));
== options
30\n15
25\n25
30\n25
== output
30
15
== why
`n + 5` is worked out in the handler, from the snapshot, so it's the plain value 15 either way. In A the updater then doubles 15. In B the updater makes 20, and then 15 replaces it.
@end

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

On the rare occasion that you need the DOM updated **right now**, such as to scroll to a row you've added, `flushSync` from `react-dom` renders and commits before the next line runs:

```js
flushSync(() => setMessages([...messages, text]));
list.lastElementChild.scrollIntoView(); // the new row is already there
```

## Where state lives

`useState` is called inside your function, yet the value survives between calls. So it's kept outside the function, by React, and React has to decide which value belongs to which component on screen. It goes by **position in the tree**.

@rule Keeping and losing state
After a render, React looks at each place in the tree:
1. **Same component type in the same place:** the state is kept. New props don't matter.
2. **A different type there**, a component or a tag such as `div`: the old one and everything inside it is destroyed, state and all.
3. **Nothing there any more:** destroyed.
4. **A different `key`:** treated as a different thing, so destroyed and started fresh.

A place is counted among siblings. In `{show && <Tip />}<Counter />`, the `false` left by `&&` still holds the first place, so `Counter` stays second.
@end

The rule is about the **returned tree**, so how you wrote the code doesn't matter. A `key` is a name you can put on any element. You'll use it for lists soon.

@quiz `Counter` holds a count in state. In which cases does the count survive the change? Choose all.
+ `if (dark) return <div className="dark"><Counter /></div>;` followed by `return <div><Counter /></div>;`, and `dark` flips | Two `return` lines, but the same tree: a `div` with a `Counter` first inside it.
+ `{big ? <Counter size="big" /> : <Counter />}`, and `big` flips | Same type, same place. Only the prop is new.
- `{boxed ? <div><Counter /></div> : <section><Counter /></section>}`, and `boxed` flips | `div` to `section` is a different type, so the whole subtree is replaced.
- `{show && <Counter />}`, and `show` goes false and then true | While it was false there was no `Counter`, so its state was thrown away.
- `<Counter key={playerId} />`, and `playerId` changes | A new key means a new `Counter`. This is the usual way to reset on purpose.
@end

The "type" in rule 2 is the function itself, compared by identity. That explains a warning from the first lesson.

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

@deep Children that are passed in can be skipped
"React calls every component inside" means every element the component **creates** in that render. If `Panel` receives `children` and renders `{children}`, it didn't create those elements. When only `Panel`'s own state changes, it gets the very same element objects as before, and React can skip them. The lesson on speed uses this.

The commit itself runs in one go, so you never see half of an update.
@end

@ask
? If React calls everything below, isn't that slow?
Calling a few hundred small functions takes a fraction of the time between two frames. It becomes a problem when a component does heavy work or the tree is very large, and there's a lesson on measuring and fixing that.
? Why do I see each log twice?
Your app is wrapped in `StrictMode`, which calls components twice in development to expose impure ones. The published build calls once.
? Does a parent's render reset a child's state?
No. Rendering calls the child again, and `useState` hands it what it had. Only the four cases in the rule above, a new type, removal or a new key, lose state.
@end

@card What does it mean that a component "renders"? :: React calls the function and gets elements back. The DOM changes later, and only where the result differs.
@card Which components does React call after a state change? :: The one with the state and every component in what it returns, all the way down, changed props or not.
@card When does a component keep its state? :: While the same component type is in the same place in the tree with the same key.
@card What does <code>set(5); set(n =&gt; n + 1)</code> leave behind? :: 6. A value replaces, then the updater works on what's there.
