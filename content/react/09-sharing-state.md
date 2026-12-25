---
title: Sharing state
goal: Put each fact in the component that fits, and pass it to whoever needs it.
min: 14
needs: react/lists
---
This help page should only ever have one answer open. But each question keeps its own `open`, so none of them knows about the others.

@web react Only one answer at a time
Move the "which one is open" fact up into `App`. Opening a question closes the others, and pressing an open one closes it.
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
This is **lifting state up**. The value moves to the closest parent of everyone who needs it. It comes down as a prop, and changes go back up by calling a function that was also passed down.
@end

Now there's one fact in one place. The trouble starts when a component keeps its own copy of something it was given.

@spot jsx After a customer corrects their name, this badge still shows the old one. Which line is at fault?
== code
function Badge({ customer }) {
  const [name, setName] = useState(customer.name); //!!
  const initial = name[0];  ~~ Worked out while drawing, from whatever name holds. That's fine.

  return (
    <span title={name}>  ~~ It faithfully shows the variable. The variable is what's stale.
      {initial}
    </span>
  );
}
== why
`useState` reads its starting value once. Later props are ignored. Use the prop directly: `const name = customer.name;`. Copy a prop into state only when you mean "start here", and name it to say so, like `initialName`.
@end

## Start again with a new key

Sometimes you want the opposite: everything a component remembers should be thrown away. React keeps state for a component as long as the same kind of component sits in the same place. Give it a different `key` and React treats it as a new one.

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
  const [ticket, setTicket] = useState(tickets[0]);

  return (
    <main>
      {tickets.map((t) => (
        <button key={t.id} onClick={() => setTicket(t)}>{t.name}</button>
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
  const [ticket, setTicket] = useState(tickets[0]);

  return (
    <main>
      {tickets.map((t) => (
        <button key={t.id} onClick={() => setTicket(t)}>{t.name}</button>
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
  const [ticket, setTicket] = useState(tickets[0]);

  return (
    <main>
      {tickets.map((t) => (
        <button key={t.id} onClick={() => setTicket(t)}>{t.name}</button>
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
One prop, and no code that clears things by hand. If you should keep each person's draft instead, lift the drafts into `App` and store them by ticket id.
@end

## Keep state low, and pass elements rather than data

State that only one component uses belongs inside it. The higher it sits, the more gets drawn again when it changes.

@demo react Where the state lives
Type in each box and watch the console.
== file src/App.jsx
import { useState } from 'react';

function Menu() {
  console.log('Menu drawn');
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
test('only the state held in App redraws the menu', async () => {
  const drawn = () => logs().filter((l) => l === 'Menu drawn').length;
  const start = drawn();
  await user.type(screen.getByLabelText('Own state'), 'abc');
  expect(drawn()).toBe(start);
  await user.type(screen.getByLabelText('State in App'), 'abc');
  expect(drawn()).toBeGreaterThan(start);
});
== why
When state changes, React draws that component and the ones it renders. `NoteBox` keeps its typing to itself. This rarely matters for speed, and it does make code easier to follow.
@end

The other direction has a cost too. Passing `user` through `Page`, `Header` and `Toolbar`, none of which reads it, is called **prop drilling**.

@quiz Only `Avatar` needs `user`. How do you stop `Layout` from having to pass it on?
- Keep `user` in a variable outside all components | Nothing redraws when it changes, and on a server it would be shared between visitors.
+ Let `Layout` accept `children`, and write `<Layout><Avatar user={user} /></Layout>` | Right. The component that has `user` creates the element, and `Layout` only decides where it goes.
- Give `Avatar` its own copy with `useState` | A second copy starts to disagree with the first.

@end

@ask
? How do I know where state belongs?
List the components that read it or change it. Find the closest parent they share. That's the place. If only one uses it, keep it there.
? Isn't passing functions down messy?
For a level or two it's the clearest thing React has, because you can follow where a change comes from. When many distant components need the same value, context helps. That's next.
? Can a child tell its parent something without a function prop?
Not properly. Data goes down as props, and the child reports back by calling what it was given.
@end

@card What does lifting state up mean? :: Moving it to the closest shared parent, then passing the value and a function to change it down.
@card How do you reset a component's state when it shows a different record? :: Give it that record's id as its `key`.
@card What happens if you pass a prop to `useState` and the prop later changes? :: Nothing. The starting value is read once.
