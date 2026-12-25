---
title: Sharing state
goal: Put each fact in the component that fits, and pass it to whoever needs it.
min: 26
needs: react/lists
---
This help page should only ever have one answer open. But each question keeps its own `open`, so none of them knows about the others.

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

Here is that move taken one step at a time, so you can repeat it on your own components.

@walk jsx Lifting openId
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
**Find the fact.** "Which question is open" concerns all of them at once, because opening one closes another. No single `Question` can hold it.
== step 2
| openId = null
**Move it up** to the closest component that contains every question, here `App`. One id can't name two open questions, so the rule "only one" can't be broken.
== step 5
| row open: false | false | false
**Pass it down.** Each question is told whether it's the open one. It doesn't need to know the id of any other.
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

@rule Where state lives
1. List every component that reads the fact or changes it.
2. Find the closest parent they all share. The state goes there.
3. If only one component uses it, it stays inside that component.
4. Each fact has one owner. Everyone else receives it as a prop.
@end

@why Why data only flows down
A parent can give a child values, and a child can't reach up and change them. That feels like a restriction when you want to set something from below, and you have to pass a function instead.

What you get back is that a wrong value on screen has one place to have come from. Follow the prop upwards until you find the `useState`, and every change to it goes through that setter. If any component could write to any other's values, you'd have to search the whole app.
@end

## Don't keep a second copy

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

The same trap has a second form. Storing "the selected bike" as a whole object copies it out of the list. Store its id, and find the bike while rendering.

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

## Start again with a new key

Sometimes you want a child to forget what it remembers. A different `key` makes React treat it as a new component.

@web react A reply sent to the wrong person
An agent writes to Priya, clicks Tom, and the half-written reply is still there, now addressed to Tom. Make each ticket start with an empty box.
== file src/App.jsx
import { useState } from 'react';
import ReplyBox from './ReplyBox.jsx';

const tickets = [
  { id: 't1', name: 'Priya' },
  { id: 't2', name: 'Tom' },
];

export default function App() {
  const [ticketId, setTicketId] = useState('t1');
  const ticket = tickets.find((t) => t.id === ticketId);

  return (
    <main>
      {tickets.map((t) => (
        <button key={t.id} onClick={() => setTicketId(t.id)}>{t.name}</button>
      ))}
      <ReplyBox name={ticket.name} />
    </main>
  );
}
== file src/ReplyBox.jsx
import { useState } from 'react';

export default function ReplyBox({ name }) {
  const [draft, setDraft] = useState('');

  return (
    <label>
      Reply to {name}
      <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
    </label>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import ReplyBox from './ReplyBox.jsx';

const tickets = [
  { id: 't1', name: 'Priya' },
  { id: 't2', name: 'Tom' },
];

export default function App() {
  const [ticketId, setTicketId] = useState('t1');
  const ticket = tickets.find((t) => t.id === ticketId);

  return (
    <main>
      {tickets.map((t) => (
        <button key={t.id} onClick={() => setTicketId(t.id)}>{t.name}</button>
      ))}
      <ReplyBox key={ticket.id} name={ticket.name} />
    </main>
  );
}
== wrong src/App.jsx | adding a key that is the same for every ticket
import { useState } from 'react';
import ReplyBox from './ReplyBox.jsx';

const tickets = [
  { id: 't1', name: 'Priya' },
  { id: 't2', name: 'Tom' },
];

export default function App() {
  const [ticketId, setTicketId] = useState('t1');
  const ticket = tickets.find((t) => t.id === ticketId);

  return (
    <main>
      {tickets.map((t) => (
        <button key={t.id} onClick={() => setTicketId(t.id)}>{t.name}</button>
      ))}
      <ReplyBox key="reply" name={ticket.name} />
    </main>
  );
}
== tests
test('typing works', async () => {
  await user.type(screen.getByRole('textbox'), 'Hi Priya');
  expect(screen.getByRole('textbox')).toHaveValue('Hi Priya');
});
test('switching to Tom gives an empty box', async () => {
  await user.type(screen.getByRole('textbox'), 'Your refund is on its way');
  await user.click(screen.getByRole('button', { name: 'Tom' }));
  expect(screen.getByRole('textbox', { name: /Tom/ })).toHaveValue('');
});
== hint
React sees a `ReplyBox` in the same place as before, so it keeps the draft. What would tell it that this is a different box?
== hint
Add `key={ticket.id}` where `ReplyBox` is used.
== why
One prop, and no code that clears things by hand. If you should keep each person's draft instead, lift the drafts into `App` and store them by ticket id. Which you want is a product decision, and the state's owner follows from it.
@end

## Keep state low

State that only one component uses belongs inside it. The higher it sits, the more gets rendered again when it changes.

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

Lifting has a cost in the other direction too. Passing `user` through `Page`, `Header` and `Toolbar`, none of which reads it, is called **prop drilling**.

@quiz Only `Avatar` needs `user`. How do you stop `Layout` from having to pass it on?
- Keep `user` in a variable outside all components | Nothing renders again when it changes, and on a server it would be shared between visitors.
+ Let `Layout` accept `children`, and write `<Layout><Avatar user={user} /></Layout>` | Right. The component that has `user` creates the element, and `Layout` only decides where it goes.
- Give `Avatar` its own copy with `useState` | A second copy starts to disagree with the first.
@end

## Controlled or not

Your first `Question` owned its `open` state. After lifting, the parent owned it. React borrows two words from form inputs for this. A component is **controlled** when its parent passes the value in and hears about changes, and **uncontrolled** when it keeps the value itself and takes at most a starting value.

| | The parent passes | Who holds the value |
|---|---|---|
| Uncontrolled | `defaultOpen` (optional) | the component |
| Controlled | `open` and `onOpenChange` | the parent |

Reusable components often support both, the way `<input>` does. The rule is short: if the `open` prop is `undefined`, use your own state. Otherwise use the prop and ignore your own.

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
The controlled branch holds no state of its own, so it can't drift from the parent. A component should stay one or the other for its whole life. Passing `undefined` first and a value later switches the owner halfway, which React warns about for inputs.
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
