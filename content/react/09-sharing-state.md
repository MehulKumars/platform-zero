---
title: Sharing state
goal: Put each fact in the component that fits, and pass it to whoever needs it.
min: 20
v: 2
needs: react/lists
---
A bike rental has a help page. It should only ever have one answer open, but someone has just pressed two questions and both answers are showing.

@pic Each question remembers only itself
<svg viewBox="0 0 460 200">
  <rect class="box" x="90" y="12" width="280" height="44" rx="10"/>
  <text x="230" y="39">App</text>
  <path d="M150 56L80 92M230 56v36M310 56l70 36"/>
  <rect class="mark" x="10" y="92" width="136" height="90" rx="10"/>
  <text x="78" y="122">Question</text>
  <text class="code" x="78" y="156">open: true</text>
  <rect class="mark" x="162" y="92" width="136" height="90" rx="10"/>
  <text x="230" y="122">Question</text>
  <text class="code" x="230" y="156">open: true</text>
  <rect class="box" x="314" y="92" width="136" height="90" rx="10"/>
  <text x="382" y="122">Question</text>
  <text class="code" x="382" y="156">open: false</text>
</svg>
== alt
App has three Question components under it. Each keeps its own open value. Two of them are true at the same time.
@end

@quiz Why can't the second question close the first one when you press it?
- Its button has no handler for the other answer | A handler in one question still couldn't reach the other's state.
+ Each question keeps its own `open`, and no other component can read or set it | Right. State belongs to one component. The fix is to move the fact somewhere both can be told about it.
- React only allows one state change for each press | A handler can call as many setters as you like.
@end

## Move the fact up

"Which one is open" concerns all the questions at once. So it goes in the closest component that contains all of them, and they're told the answer. That move is called lifting state up.

@walk jsx Lifting openId, one step at a time
== code
// in App
const [openId, setOpenId] = useState(null);

<Question
  open={item.id === openId}
  onToggle={() => setOpenId(item.id === openId ? null : item.id)}
/>

// in Question
<button onClick={onToggle}>{q}</button>
{open && <p>{a}</p>}
== step
**Find the fact.** Opening one question closes another, so no single `Question` can hold it.
== step 2
| openId = null
**Move it up** to `App`. One id can't name two open questions, so "only one" can't be broken.
== step 5
| row open: false | false | false
**Pass it down.** Each question is told whether it's the open one. It needn't know about the others.
== step 6
**Pass down a way to change it.** `onToggle` is made in `App`, where `setOpenId` and this item's id are both at hand.
== step 10
| openId = "rain"
| ask: Which components render again? :: App and all three questions | Only the question you pressed | Only App
You press the second question. The button calls what it was given, which runs in `App`.
== step 5
| row open: false | true | false
`App` renders because its state changed, and its children render with it. Exactly one now gets `open={true}`.
@end

@word ~lifting state up, lift state up :: Moving state to the closest parent that everyone who needs it shares.

@web react Only one answer at a time
Move the "which one is open" fact up into `App`. Opening a question closes the others, and pressing the open one closes it.
== file src/App.jsx
import Question from './Question.jsx';

const faq = [
  { id: 'late', q: 'What if I return the bike late?', a: 'We charge €3 an hour.' },
  { id: 'rain', q: 'Can I cancel if it rains?', a: 'Yes, until 9 on the day.' },
  { id: 'helmet', q: 'Is a helmet included?', a: 'Always, at no cost.' },
];

export default function App() {
  return (
    <main>
      {faq.map((item) => (
        <Question key={item.id} q={item.q} a={item.a} />
      ))}
    </main>
  );
}
== file src/Question.jsx
import { useState } from 'react';

export default function Question({ q, a }) {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>{q}</button>
      {open && <p>{a}</p>}
    </section>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import Question from './Question.jsx';

const faq = [
  { id: 'late', q: 'What if I return the bike late?', a: 'We charge €3 an hour.' },
  { id: 'rain', q: 'Can I cancel if it rains?', a: 'Yes, until 9 on the day.' },
  { id: 'helmet', q: 'Is a helmet included?', a: 'Always, at no cost.' },
];

export default function App() {
  const [openId, setOpenId] = useState(null);

  return (
    <main>
      {faq.map((item) => (
        <Question
          key={item.id}
          q={item.q}
          a={item.a}
          open={item.id === openId}
          onToggle={() => setOpenId(item.id === openId ? null : item.id)}
        />
      ))}
    </main>
  );
}
== solve src/Question.jsx
export default function Question({ q, a, open, onToggle }) {
  return (
    <section>
      <button aria-expanded={open} onClick={onToggle}>{q}</button>
      {open && <p>{a}</p>}
    </section>
  );
}
== wrong src/App.jsx | passing down which one is open while the child still keeps its own copy
import { useState } from 'react';
import Question from './Question.jsx';

const faq = [
  { id: 'late', q: 'What if I return the bike late?', a: 'We charge €3 an hour.' },
  { id: 'rain', q: 'Can I cancel if it rains?', a: 'Yes, until 9 on the day.' },
  { id: 'helmet', q: 'Is a helmet included?', a: 'Always, at no cost.' },
];

export default function App() {
  const [openId, setOpenId] = useState(null);

  return (
    <main>
      {faq.map((item) => (
        <Question key={item.id} q={item.q} a={item.a} startOpen={item.id === openId} onOpen={() => setOpenId(item.id)} />
      ))}
    </main>
  );
}
== also src/Question.jsx
import { useState } from 'react';

export default function Question({ q, a, startOpen, onOpen }) {
  const [open, setOpen] = useState(startOpen);

  return (
    <section>
      <button aria-expanded={open} onClick={() => { setOpen(!open); onOpen(); }}>{q}</button>
      {open && <p>{a}</p>}
    </section>
  );
}
== tests
const button = (name) => screen.getByRole('button', { name: new RegExp(name) });

test('pressing a question shows its answer', async () => {
  await user.click(button('late'));
  expect(document.body).toHaveTextContent('€3 an hour');
});
test('opening another closes the first', async () => {
  await user.click(button('late'));
  await user.click(button('rain'));
  expect(document.body).toHaveTextContent('until 9 on the day');
  expect(document.body).not.toHaveTextContent('€3 an hour');
});
test('pressing the open one closes it', async () => {
  await user.click(button('helmet'));
  await user.click(button('helmet'));
  expect(button('helmet')).toHaveAttribute('aria-expanded', 'false');
  expect(document.body).not.toHaveTextContent('at no cost');
});
== hint
`App` needs one value: the `id` of the open question, or `null`.
== hint
Give each `Question` two props: `open` (true or false) and `onToggle` (a function to call). It no longer needs state.
== why
This is **lifting state up**. The value moves to the closest parent of everyone who needs it, comes down as a prop, and changes go back up by calling a function that was passed down too.
@end

## Where state should live

@rule Where state lives
1. List every component that reads the fact or changes it.
2. Find the closest parent they all share. The state goes there.
3. If only one component uses it, it stays inside that component.
4. Each fact has one owner. Everyone else receives it as a prop.
@end

@flow Down as values, back up as calls
== between App | Question
== steps
1 > 2 `open={true}` (a value)
1 > 2 `onToggle` (a function)
2 > 1 the person presses, and `onToggle()` runs
1 . changes `openId` and renders again
@end

@why Why data only flows down
A parent can give a child values, and a child can't reach up and change them. That feels like a restriction when you want to set something from below, and you have to pass a function instead.

What you get back is that a wrong value on screen has one place to have come from. Follow the prop upwards until you find the `useState`, and every change to it goes through that setter. If any component could write to any other's values, you'd have to search the whole app.
@end

### Keep it as low as it can go

State that only one component uses stays inside it. The higher it sits, the more gets rendered again when it changes.

@demo react Where the state lives
Type in each box and watch the console.
== file src/App.jsx
import { useState } from 'react';

function Menu() {
  console.log('Menu rendered');
  return <p>Soup, flatbread, plum cake</p>;
}

function NoteBox() {
  const [note, setNote] = useState('');
  return <input aria-label="Own state" value={note} onChange={(e) => setNote(e.target.value)} />;
}

export default function App() {
  const [name, setName] = useState('');

  return (
    <main>
      <input aria-label="State in App" value={name} onChange={(e) => setName(e.target.value)} />
      <NoteBox />
      <Menu />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('only the state held in App renders the menu again', async () => {
  const count = () => logs().filter((l) => l === 'Menu rendered').length;
  const start = count();
  await user.type(screen.getByLabelText('Own state'), 'abc');
  expect(count()).toBe(start);
  await user.type(screen.getByLabelText('State in App'), 'abc');
  expect(count()).toBeGreaterThan(start);
});
== why
When state changes, React renders that component and the ones it renders. `NoteBox` keeps its typing to itself. This rarely matters for speed, and it does make code easier to follow.
@end

### Passing things through

Lifting has a cost too. Passing `user` through `Page`, `Header` and `Toolbar`, none of which reads it, is called **prop drilling**. Often you can avoid it by changing what you pass.

@quiz Only `Avatar` needs `user`. How do you stop `Layout` from having to pass it on?
- Keep `user` in a variable outside all components | Nothing renders again when it changes, and on a server it would be shared between visitors.
+ Let `Layout` accept `children`, and write `<Layout><Avatar user={user} /></Layout>` | Right. The component that has `user` creates the element, and `Layout` only decides where it goes.
- Give `Avatar` its own copy with `useState` | A second copy starts to disagree with the first.
@end

## One owner, no copies

A fact should be kept in one place. A second copy of it starts out right and goes wrong at the first change.

@pic Two places that can disagree
<svg viewBox="0 0 460 150">
  <rect class="good" x="10" y="20" width="200" height="60" rx="10"/>
  <text class="code" x="110" y="55">name: Amara</text>
  <text class="soft" x="110" y="106">the prop, corrected</text>
  <rect class="bad" x="250" y="20" width="200" height="60" rx="10"/>
  <text class="code" x="350" y="55">name: Amra</text>
  <text class="soft" x="350" y="106">a copy in state</text>
  <text class="soft" x="230" y="138">nothing keeps them in step</text>
</svg>
== alt
The prop holds the corrected name Amara. A copy of it in state still holds the old spelling Amra.
@end

@spot jsx After a customer corrects their name, this badge still shows the old one. Which line is at fault?
== code
function Badge({ customer }) {
  const [name, setName] = useState(customer.name); //!!
  const initial = name[0];  ~~ Worked out while rendering, from whatever name holds. That's fine.

  return (
    <span title={name}>  ~~ It faithfully shows the variable. The variable is what's stale.
      {initial}
    </span>
  );
}
== why
`useState` uses its argument on the first render only. Later props are ignored. Use the prop directly: `const name = customer.name;`. Copy a prop into state only when you mean "start here", and name it to say so, like `initialName`.
@end

### The copy that hides in an object

Storing "the selected bike" as a whole object copies it out of the list. Store its id, and find the bike while rendering.

@predict js What does this print?
let bikes = [{ id: 1, name: 'Red', free: true }];

const savedCopy = bikes[0];
const savedId = 1;

bikes = bikes.map((b) => (b.id === 1 ? { ...b, free: false } : b));

console.log(savedCopy.free);
console.log(bikes.find((b) => b.id === savedId).free);
== options
true\nfalse
false\nfalse
true\ntrue
== output
true
false
== why
An update makes a **new** object and leaves the old one as it was. The saved copy still points at the old one. The id finds whatever the list holds now.
== step 3
| savedCopy = bike 1 (free: true)
`savedCopy` holds the object that's in the list at this moment.
== step 4
| savedId = 1
`savedId` holds only the number 1.
== step 6
| bikes = a new list with a new bike 1 (free: false)
`map` builds a new list, with a new object for bike 1. The old object isn't touched.
== step 8
| out: true
The old object still says it's free.
== step 9
| out: false
Looking up by id reaches the new object.
@end

## Controlled or not

Your first `Question` owned its `open` state. After lifting, the parent owned it. React borrows two words from form inputs for this. A component is controlled when its parent passes the value in and hears about changes. It's uncontrolled when it keeps the value itself and takes at most a starting value.

| | The parent passes | Who holds the value |
|---|---|---|
| Uncontrolled | `defaultOpen` (optional) | the component |
| Controlled | `open` and `onOpenChange` | the parent |

@word ~controlled :: A component or input whose value is passed in by its parent, which also hears about every change.
@word ~uncontrolled :: A component or input that keeps its value itself.

### Supporting both

Reusable components often work both ways, as `<input>` does. If the `open` prop is `undefined`, use your own state. Otherwise use the prop and ignore your own.

@web react One component, both ways
`Details` only works on its own. Make it also obey a parent that passes `open` and `onOpenChange`. In both cases, call `onOpenChange` with the value the press asks for, if it was given.
== file src/Details.jsx
import { useState } from 'react';

export default function Details({ title, children, defaultOpen = false, open, onOpenChange }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section>
      <button aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>{title}</button>
      {isOpen && <div>{children}</div>}
    </section>
  );
}
== lock src/App.jsx
import { useState } from 'react';
import Details from './Details.jsx';

export default function App() {
  const [allOpen, setAllOpen] = useState(false);

  return (
    <main>
      <Details title="Parking" defaultOpen>Behind the shop.</Details>
      <button onClick={() => setAllOpen(true)}>Expand terms</button>
      <button onClick={() => setAllOpen(false)}>Collapse terms</button>
      <Details title="Terms" open={allOpen} onOpenChange={setAllOpen}>
        Bring photo ID.
      </Details>
      <Details title="Locked" open={false}>
        Staff only.
      </Details>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Details.jsx
import { useState } from 'react';

export default function Details({ title, children, defaultOpen = false, open, onOpenChange }) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const controlled = open !== undefined;
  const isOpen = controlled ? open : ownOpen;

  function toggle() {
    if (!controlled) setOwnOpen(!isOpen);
    onOpenChange?.(!isOpen);
  }

  return (
    <section>
      <button aria-expanded={isOpen} onClick={toggle}>{title}</button>
      {isOpen && <div>{children}</div>}
    </section>
  );
}
== wrong src/Details.jsx | starting the state from the open prop, so later changes from the parent are ignored
import { useState } from 'react';

export default function Details({ title, children, defaultOpen = false, open, onOpenChange }) {
  const [isOpen, setIsOpen] = useState(open ?? defaultOpen);

  function toggle() {
    setIsOpen(!isOpen);
    onOpenChange?.(!isOpen);
  }

  return (
    <section>
      <button aria-expanded={isOpen} onClick={toggle}>{title}</button>
      {isOpen && <div>{children}</div>}
    </section>
  );
}
== wrong src/Details.jsx | using || to choose, so open={false} falls through to the component's own state
import { useState } from 'react';

export default function Details({ title, children, defaultOpen = false, open, onOpenChange }) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const isOpen = open || ownOpen;

  function toggle() {
    setOwnOpen(!isOpen);
    onOpenChange?.(!isOpen);
  }

  return (
    <section>
      <button aria-expanded={isOpen} onClick={toggle}>{title}</button>
      {isOpen && <div>{children}</div>}
    </section>
  );
}
== tests
const btn = (name) => screen.getByRole('button', { name });
const isOpen = (name) => btn(name).getAttribute('aria-expanded') === 'true';

test('on its own it starts as defaultOpen says and toggles', async () => {
  expect(isOpen('Parking')).toBe(true);
  await user.click(btn('Parking'));
  expect(isOpen('Parking')).toBe(false);
});
test('the parent can open and close a controlled one', async () => {
  await user.click(btn('Expand terms'));
  expect(isOpen('Terms')).toBe(true);
  await user.click(btn('Collapse terms'));
  expect(isOpen('Terms')).toBe(false);
});
test('pressing a controlled one tells the parent', async () => {
  await user.click(btn('Terms'));
  expect(isOpen('Terms')).toBe(true);
  await user.click(btn('Collapse terms'));
  expect(isOpen('Terms')).toBe(false);
});
test('a parent that never changes its value keeps it closed', async () => {
  await user.click(btn('Locked'));
  expect(isOpen('Locked')).toBe(false);
});
== hint
Don't copy `open` into state. Decide on every render which value to show.
== hint
`const isOpen = open !== undefined ? open : ownOpen;`
== hint
In the handler, change your own state only when uncontrolled, and always call `onOpenChange?.(!isOpen)`. The `?.` does nothing when no function was passed.
== why
A controlled `Details` shows no state of its own, so it can't drift from the parent. A component should stay one or the other for its whole life. Passing `undefined` first and a value later switches the owner halfway, which React warns about for inputs.
@end

@ask
? Isn't passing functions down messy?
For a level or two it's the clearest thing React has, because you can follow where a change comes from. When many distant components need the same value, context helps. That's next.
? Can a child tell its parent something without a function prop?
Not properly. Data goes down as props, and the child reports back by calling what it was given.
? Should I put all state at the top, to be safe?
No. Every change would render the whole app, and the top component would fill with details that only one corner cares about. Lift when a second component needs the fact.
@end

@card What does lifting state up mean? :: Moving it to the closest shared parent, then passing down the value and a function to change it.
@card How should you remember which item is selected? :: Store its id and look the item up while rendering.
@card What happens if you pass a prop to <code>useState</code> and the prop later changes? :: Nothing. The argument is used on the first render only.
@card What makes a component controlled? :: Its parent passes the value in and is told about changes. The component keeps no copy.
