---
title: You might not need an Effect
goal: Replace needless Effects with a calculation, an event handler or a key.
min: 30
needs: react/effects
---
@quiz A form keeps `first` and `last` in state. A third state, `full`, is filled by an Effect that runs when either changes. You type one letter into the first name. How many times is the component rendered?
- Once, because one thing changed | The letter causes one render. Then the Effect calls `setFull`, and that's a second state change with a render of its own.
+ Twice | Right. One render for the letter, and another for the `setFull` that the Effect calls afterwards.
- Three times, one for each piece of state | State changes cause renders, not the number of state variables. There are two changes here: the letter, then `full`.
@end

Here's that component, followed through one keystroke.

@walk jsx One letter, two renders
== code
const [first, setFirst] = useState('Ada');
const [last, setLast] = useState('Byron');
const [full, setFull] = useState('Ada Byron');

useEffect(() => {
  setFull(first + ' ' + last);
}, [first, last]);

return <p>{full}</p>;
== step
| first = "Ada!"
| full = "Ada Byron"
| DOM shows = Ada Byron
You add an `!` to the first name. The handler calls `setFirst('Ada!')`.
== step 9
**Render 1.** React calls the component. `first` is new, and `full` is still the old value, so the JSX holds the old name.
== step 9
| DOM shows = Ada Byron
**Commit.** React brings the DOM in line with that JSX. The page now disagrees with the box you typed in.
== step 6
| ask: The Effect runs now. What happens after its setFull call? :: React renders the component again | The text on the page changes directly | Nothing until the next keystroke
| full = "Ada! Byron"
**Effect.** `first` changed, so it runs and asks for another render.
== step 9
| DOM shows = Ada! Byron
**Render 2 and commit.** Only now does the DOM hold the right name.
@end

Between the two commits the DOM holds a name that's out of date. The browser may or may not paint in that gap, and you shouldn't count on either. You also paid for a whole render whose result was thrown away, including every child below this component.

The cure is one line, with no state and no Effect:

```jsx
const full = first + ' ' + last;
```

It runs on every render, so it can't be out of date.

## Ask why the code runs

@rule Where a piece of code belongs
Ask why it has to run, and take the first answer that fits.

1. **Its result follows from props or state.** Calculate it in the component body, while rendering.
2. **Someone did something**, such as pressing, typing or submitting. Put it in that event handler.
3. **The component is on screen**, and something outside React must match it for as long as it is. Use an Effect.
@end

"Outside React" means anything React doesn't draw for you: the network, a timer, a map widget, a browser subscription.

@sort Where does each job belong?
== buckets
In an Effect
Calculated while rendering
In an event handler
== items
1 Keep a map widget centred on the selected clinic | The map has its own code outside React, and it has to follow what's on screen.
2 The total price of a basket | It follows from the items. Storing it makes a second copy to keep in step.
3 Send the order when **Pay** is pressed | It happens because of a press, not because something is on screen.
1 Listen for the window being resized | A subscription to the browser, with a listener to remove afterwards.
2 The rows that match a search box | Filter while rendering.
3 Show "Saved" after someone presses **Save** | The handler already knows what happened.
2 Whether the Pay button is disabled because the basket is empty | It's `items.length === 0`, worked out on the spot.
== why
The wrong belief to drop is that an Effect means "when X changes, do Y". A total changes when items change, and it still isn't an Effect's job. An Effect means "while this is on screen, keep that outside thing matching".
@end

A calculation that runs on every render sounds wasteful. Filtering a few hundred rows takes well under a millisecond, so usually it costs nothing you'd notice. When you've measured one that is slow (React's docs suggest looking once it adds up to 1 millisecond or more), `useMemo` keeps the last result and reuses it until a dependency changes.

@demo react Remember a slow result
Type a note, then switch the depot. Watch when the console says it's planning.
== file src/App.jsx
import { useMemo, useState } from 'react';

function plan(depot) {
  console.log('planning routes for ' + depot);
  return depot === 'North' ? 14 : 9;
}

export default function App() {
  const [depot, setDepot] = useState('North');
  const [note, setNote] = useState('');
  const routes = useMemo(() => plan(depot), [depot]);

  return (
    <main>
      <button onClick={() => setDepot(depot === 'North' ? 'South' : 'North')}>Switch depot</button>
      <p>{depot}: {routes} routes</p>
      <input aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('typing does not plan again, switching does', async () => {
  const count = () => logs().filter((l) => l.startsWith('planning')).length;
  await user.type(screen.getByLabelText('Note'), 'abc');
  expect(count()).toBe(1);
  await user.click(screen.getByRole('button'));
  expect(count()).toBe(2);
});
== why
`useMemo` runs during rendering, so there's no second render and nothing is ever stale. If you use the React Compiler, a build tool that adds this kind of caching for you, you'll rarely write it by hand.
@end

## Store the id, derive the rest

State often points at one thing in a list. If you store a **copy** of the thing, you have to repair the copy whenever the list changes, and an Effect looks like the tool for that. Store its id instead, and look it up while rendering.

@web react The parcel that isn't there
A courier picks a parcel to see its details. After **Delivered** removes it from the list, the details stay on screen. Fix it without any Effect: keep only the id in state.
== file src/App.jsx
import { useState } from 'react';

const start = [
  { id: 'p1', to: 'Mill Lane 4', weight: 2 },
  { id: 'p2', to: 'Dock Road 19', weight: 7 },
];

export default function App() {
  const [parcels, setParcels] = useState(start);
  const [selected, setSelected] = useState(null);

  function deliver(id) {
    setParcels(parcels.filter((p) => p.id !== id));
  }

  return (
    <main>
      <ul>
        {parcels.map((p) => (
          <li key={p.id}>
            <button onClick={() => setSelected(p)}>{p.to}</button>
            <button onClick={() => deliver(p.id)}>Delivered: {p.to}</button>
          </li>
        ))}
      </ul>
      <p role="status">
        {selected ? `${selected.to}, ${selected.weight} kg` : 'Nothing selected'}
      </p>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

const start = [
  { id: 'p1', to: 'Mill Lane 4', weight: 2 },
  { id: 'p2', to: 'Dock Road 19', weight: 7 },
];

export default function App() {
  const [parcels, setParcels] = useState(start);
  const [selectedId, setSelectedId] = useState(null);
  const selected = parcels.find((p) => p.id === selectedId);

  function deliver(id) {
    setParcels(parcels.filter((p) => p.id !== id));
  }

  return (
    <main>
      <ul>
        {parcels.map((p) => (
          <li key={p.id}>
            <button onClick={() => setSelectedId(p.id)}>{p.to}</button>
            <button onClick={() => deliver(p.id)}>Delivered: {p.to}</button>
          </li>
        ))}
      </ul>
      <p role="status">
        {selected ? `${selected.to}, ${selected.weight} kg` : 'Nothing selected'}
      </p>
    </main>
  );
}
== wrong src/App.jsx | clearing the selection on every delivery, even of a different parcel
import { useState } from 'react';

const start = [
  { id: 'p1', to: 'Mill Lane 4', weight: 2 },
  { id: 'p2', to: 'Dock Road 19', weight: 7 },
];

export default function App() {
  const [parcels, setParcels] = useState(start);
  const [selected, setSelected] = useState(null);

  function deliver(id) {
    setParcels(parcels.filter((p) => p.id !== id));
    setSelected(null);
  }

  return (
    <main>
      <ul>
        {parcels.map((p) => (
          <li key={p.id}>
            <button onClick={() => setSelected(p)}>{p.to}</button>
            <button onClick={() => deliver(p.id)}>Delivered: {p.to}</button>
          </li>
        ))}
      </ul>
      <p role="status">
        {selected ? `${selected.to}, ${selected.weight} kg` : 'Nothing selected'}
      </p>
    </main>
  );
}
== tests
const press = (name) => user.click(screen.getByRole('button', { name }));
const status = () => screen.getByRole('status');

test('picking a parcel shows its details', async () => {
  await press('Dock Road 19');
  expect(status()).toHaveTextContent('Dock Road 19, 7 kg');
});
test('delivering the picked parcel empties the details', async () => {
  await press('Dock Road 19');
  await press('Delivered: Dock Road 19');
  expect(status()).toHaveTextContent('Nothing selected');
});
test('delivering another parcel leaves the details alone', async () => {
  await press('Dock Road 19');
  await press('Delivered: Mill Lane 4');
  expect(status()).toHaveTextContent('Dock Road 19, 7 kg');
});
== hint
Replace the `selected` state with `selectedId`. The buttons store `p.id`.
== hint
`const selected = parcels.find((p) => p.id === selectedId);` goes in the component body. When the parcel is gone, `find` gives `undefined`.
== why
There's no copy to repair, so there's nothing that can forget to repair it. This also covers edits: if a parcel's weight changes in the list, the details show the new weight.
@end

## Telling someone else

A switch component often has to tell its parent that it changed. The tempting version watches the state and reports it from an Effect.

@spot jsx The parent's onChange also fires when the switch first appears, before anyone touches it. Which line is the cause?
== code
function Switch({ onChange }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    onChange(on); //!!
  }, [on, onChange]);  ~~ The list is honest about what the Effect reads. The trouble is that there's an Effect here at all.

  function flip() {
    setOn(!on);  ~~ The press is handled in the right place. This is where the parent should be told too.
  }

  return <button onClick={flip}>{on ? 'On' : 'Off'}</button>;  ~~ Passing the function, not calling it. Correct.
}
== why
An Effect runs after the component appears, whether or not anything happened. Report from the handler: `const next = !on; setOn(next); onChange(next);`. React applies both components' updates in one render. Or give the parent the state and pass `on` down.
@end

The same goes for requests that change something on a server. Sending an order, registering or deleting happens because a person asked for it, so it goes in the handler. If two buttons need the same steps, put the steps in a function and call it from both handlers.

@web react The café that orders twice
Two bugs: the total is wrong after you change the size, and changing anything after pressing **Order** sends another order. Fix both, with no Effects.
== file src/App.jsx
import { useEffect, useState } from 'react';
import { send } from './till.js';

const PRICE = { small: 3, large: 4 };

export default function App() {
  const [size, setSize] = useState('small');
  const [cups, setCups] = useState(1);
  const [total, setTotal] = useState(0);
  const [ordered, setOrdered] = useState(false);

  useEffect(() => {
    setTotal(PRICE[size] * cups);
  }, [cups]);

  useEffect(() => {
    if (ordered) send(size, cups);
  }, [ordered, size, cups]);

  return (
    <main>
      <label>
        Size{' '}
        <select value={size} onChange={(e) => setSize(e.target.value)}>
          <option>small</option>
          <option>large</option>
        </select>
      </label>
      <button onClick={() => setCups(cups + 1)}>Add a cup</button>
      <p>{cups} × {size}, total €{total}</p>
      <button onClick={() => setOrdered(true)}>Order</button>
      {ordered && <p role="status">Order sent</p>}
    </main>
  );
}
== lock src/till.js
export function send(size, cups) {
  console.log(`order: ${cups} ${size}`);
}
== lock src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
== solve src/App.jsx
import { useState } from 'react';
import { send } from './till.js';

const PRICE = { small: 3, large: 4 };

export default function App() {
  const [size, setSize] = useState('small');
  const [cups, setCups] = useState(1);
  const [ordered, setOrdered] = useState(false);
  const total = PRICE[size] * cups;

  function order() {
    send(size, cups);
    setOrdered(true);
  }

  return (
    <main>
      <label>
        Size{' '}
        <select value={size} onChange={(e) => setSize(e.target.value)}>
          <option>small</option>
          <option>large</option>
        </select>
      </label>
      <button onClick={() => setCups(cups + 1)}>Add a cup</button>
      <p>{cups} × {size}, total €{total}</p>
      <button onClick={order}>Order</button>
      {ordered && <p role="status">Order sent</p>}
    </main>
  );
}
== wrong src/App.jsx | only adding size to the list, and leaving the sending in an Effect
import { useEffect, useState } from 'react';
import { send } from './till.js';

const PRICE = { small: 3, large: 4 };

export default function App() {
  const [size, setSize] = useState('small');
  const [cups, setCups] = useState(1);
  const [total, setTotal] = useState(0);
  const [ordered, setOrdered] = useState(false);

  useEffect(() => {
    setTotal(PRICE[size] * cups);
  }, [size, cups]);

  useEffect(() => {
    if (ordered) send(size, cups);
  }, [ordered, size, cups]);

  return (
    <main>
      <label>
        Size{' '}
        <select value={size} onChange={(e) => setSize(e.target.value)}>
          <option>small</option>
          <option>large</option>
        </select>
      </label>
      <button onClick={() => setCups(cups + 1)}>Add a cup</button>
      <p>{cups} × {size}, total €{total}</p>
      <button onClick={() => setOrdered(true)}>Order</button>
      {ordered && <p role="status">Order sent</p>}
    </main>
  );
}
== tests
const orders = () => logs().filter((l) => l.startsWith('order:'));

test('the total follows the size and the number of cups', async () => {
  await user.selectOptions(screen.getByLabelText('Size'), 'large');
  await user.click(screen.getByRole('button', { name: 'Add a cup' }));
  expect(document.body).toHaveTextContent('total €8');
});
test('one press of Order sends one order', async () => {
  await user.click(screen.getByRole('button', { name: 'Order' }));
  expect(orders()).toEqual(['order: 1 small']);
});
test('changing the order afterwards sends nothing', async () => {
  await user.click(screen.getByRole('button', { name: 'Order' }));
  await user.click(screen.getByRole('button', { name: 'Add a cup' }));
  await user.selectOptions(screen.getByLabelText('Size'), 'large');
  expect(orders()).toHaveLength(1);
});
== hint
Does `total` need to be remembered, or can you work it out from `size` and `cups`?
== hint
Sending happens because of a press. Call `send` in the button's handler.
== why
Both Effects are gone. The total can't be out of date, and the order goes exactly when someone asks for it.
@end

## Starting over when the subject changes

Sometimes a component must forget everything because it now shows a different person or record. An Effect that resets each field renders once with the old values, and breaks again when someone adds a field and forgets to reset it.

You've seen the tool already. React keeps state for a component in one place in the tree, and a different `key` makes it a different component. The old one is removed with all its state, including its children's.

@web react The next guest's review
A hotel desk records feedback by room. The Effect resets the stars but someone forgot the comment, so one guest's words show up under the next. Make every room start fresh, and delete the Effect.
== file src/App.jsx
import { useState } from 'react';
import Feedback from './Feedback.jsx';

export default function App() {
  const [room, setRoom] = useState('12');

  return (
    <main>
      <button onClick={() => setRoom('12')}>Room 12</button>
      <button onClick={() => setRoom('14')}>Room 14</button>
      <Feedback room={room} />
    </main>
  );
}
== file src/Feedback.jsx
import { useEffect, useState } from 'react';

export default function Feedback({ room }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');

  useEffect(() => {
    setStars(0);
  }, [room]);

  return (
    <section>
      <h2>Feedback for room {room}</h2>
      <button onClick={() => setStars(stars + 1)}>Add a star</button>
      <p>Stars: {stars}</p>
      <label>
        Comment <textarea value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
    </section>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import Feedback from './Feedback.jsx';

export default function App() {
  const [room, setRoom] = useState('12');

  return (
    <main>
      <button onClick={() => setRoom('12')}>Room 12</button>
      <button onClick={() => setRoom('14')}>Room 14</button>
      <Feedback key={room} room={room} />
    </main>
  );
}
== solve src/Feedback.jsx
import { useState } from 'react';

export default function Feedback({ room }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');

  return (
    <section>
      <h2>Feedback for room {room}</h2>
      <button onClick={() => setStars(stars + 1)}>Add a star</button>
      <p>Stars: {stars}</p>
      <label>
        Comment <textarea value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
    </section>
  );
}
== wrong src/App.jsx | adding a key that stays the same for every room
import { useState } from 'react';
import Feedback from './Feedback.jsx';

export default function App() {
  const [room, setRoom] = useState('12');

  return (
    <main>
      <button onClick={() => setRoom('12')}>Room 12</button>
      <button onClick={() => setRoom('14')}>Room 14</button>
      <Feedback key="feedback" room={room} />
    </main>
  );
}
== tests
test('each room starts with no stars and no comment', async () => {
  await user.click(screen.getByRole('button', { name: 'Add a star' }));
  await user.type(screen.getByLabelText('Comment'), 'Loud radiator');
  await user.click(screen.getByRole('button', { name: 'Room 14' }));
  expect(screen.getByRole('heading')).toHaveTextContent('room 14');
  expect(screen.getByLabelText('Comment')).toHaveValue('');
  expect(document.body).toHaveTextContent('Stars: 0');
});
test('typing and starring still work', async () => {
  await user.click(screen.getByRole('button', { name: 'Add a star' }));
  await user.type(screen.getByLabelText('Comment'), 'Quiet');
  expect(document.body).toHaveTextContent('Stars: 1');
  expect(screen.getByLabelText('Comment')).toHaveValue('Quiet');
});
== hint
The key has to differ from room to room.
== hint
`<Feedback key={room} room={room} />`, then delete the Effect. `room` is still passed as a prop, because a component can't read its own key.
== why
The key says which thing this form is about. Every field, now and in the future, starts fresh without a line of code for it.
@end

## Chains of Effects

The worst version is a chain: one Effect sets state, which wakes a second, which sets more state and wakes a third. Each link costs a render, and you can't tell what a click does without tracing all of them.

The handler knows what was clicked, so it can work out every next value at once. State inside the handler still holds the old values, so compute the new ones into names first.

@web react Three Effects in a row
A museum quiz scores visitors. Every press of an answer sets off a chain. Remove all three Effects. The score, the streak and "finished" must still behave the same.
== file src/App.jsx
import { useEffect, useState } from 'react';

const answers = ['bronze', 'silk', 'amber'];
const choices = [['bronze', 'tin'], ['wool', 'silk'], ['amber', 'glass']];

export default function App() {
  const [picked, setPicked] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (picked.length === 0) return;
    const i = picked.length - 1;
    if (picked[i] === answers[i]) setStreak((s) => s + 1);
    else setStreak(0);
  }, [picked]);

  useEffect(() => {
    if (streak > 0) setScore((s) => s + streak);
  }, [streak]);

  useEffect(() => {
    if (picked.length === answers.length) setFinished(true);
  }, [picked]);

  return (
    <main>
      <p>Score: {score}. Streak: {streak}</p>
      {finished ? (
        <p role="status">Finished</p>
      ) : (
        choices[picked.length]?.map((c) => (
          <button key={c} onClick={() => setPicked([...picked, c])}>{c}</button>
        ))
      )}
    </main>
  );
}
== lock src/main.jsx
import { Profiler } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <Profiler id="app" onRender={() => console.log('commit')}>
    <App />
  </Profiler>
);
== solve src/App.jsx
import { useState } from 'react';

const answers = ['bronze', 'silk', 'amber'];
const choices = [['bronze', 'tin'], ['wool', 'silk'], ['amber', 'glass']];

export default function App() {
  const [picked, setPicked] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const finished = picked.length === answers.length;

  function pick(choice) {
    const nextStreak = choice === answers[picked.length] ? streak + 1 : 0;
    setPicked([...picked, choice]);
    setStreak(nextStreak);
    setScore(score + nextStreak);
  }

  return (
    <main>
      <p>Score: {score}. Streak: {streak}</p>
      {finished ? (
        <p role="status">Finished</p>
      ) : (
        choices[picked.length]?.map((c) => (
          <button key={c} onClick={() => pick(c)}>{c}</button>
        ))
      )}
    </main>
  );
}
== wrong src/App.jsx | reading streak right after setting it, so the score uses the old value
import { useState } from 'react';

const answers = ['bronze', 'silk', 'amber'];
const choices = [['bronze', 'tin'], ['wool', 'silk'], ['amber', 'glass']];

export default function App() {
  const [picked, setPicked] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const finished = picked.length === answers.length;

  function pick(choice) {
    setPicked([...picked, choice]);
    setStreak(choice === answers[picked.length] ? streak + 1 : 0);
    setScore(score + streak);
  }

  return (
    <main>
      <p>Score: {score}. Streak: {streak}</p>
      {finished ? (
        <p role="status">Finished</p>
      ) : (
        choices[picked.length]?.map((c) => (
          <button key={c} onClick={() => pick(c)}>{c}</button>
        ))
      )}
    </main>
  );
}
== tests
const press = (name) => user.click(screen.getByRole('button', { name }));
const commits = () => logs().filter((l) => l === 'commit').length;

test('three right answers score 1, then 2, then 3', async () => {
  await press('bronze');
  await press('silk');
  await press('amber');
  expect(document.body).toHaveTextContent('Score: 6. Streak: 3');
  expect(screen.getByRole('status')).toHaveTextContent('Finished');
});
test('a wrong answer ends the streak and keeps the score', async () => {
  await press('bronze');
  await press('wool');
  expect(document.body).toHaveTextContent('Score: 1. Streak: 0');
});
test('one press causes one commit', async () => {
  const before = commits();
  await press('bronze');
  await wait(100);
  expect(commits() - before).toBe(1);
});
== hint
Write one function, `pick(choice)`, and call it from the buttons. Which values change because of that press?
== hint
Work out `const nextStreak = ...` first, then use it for both `setStreak` and `setScore`. `finished` doesn't need state at all.
== why
One press, one render, and the rules of the game are readable from top to bottom in `pick`. `finished` became a calculation because it follows from `picked`.
@end

## The two cases left over

**Once per app load.** Reading a saved session or starting an error reporter belongs to the app, not to a component. An Effect with `[]` runs again in Strict Mode and whenever the component reappears. Code at the top level of a module runs once, when the file is first imported:

```js
if (typeof window !== 'undefined') {
  startErrorReporter(); // once per page load
}
```

The `typeof window` check keeps it off the server, if the app is also rendered there. Keep this for the entry file, because it runs even if nothing from the file is ever shown.

**Reading a value that lives outside React**, such as whether you're online. You could copy it into state from an Effect. React has a hook made for it, `useSyncExternalStore`, and you'll write one in the lesson on your own hooks.

@web react Five Effects, none needed
A workshop's job sheet has five Effects. Get it to zero. Each press or keystroke must cause one commit. Changing the job type must reset the hours to that type's usual time, and `onQuote` must receive the price only when **Send quote** is pressed.
== file src/App.jsx
import { useEffect, useState } from 'react';

const JOBS = { service: { hours: 2, parts: 15 }, rebuild: { hours: 6, parts: 80 } };
const RATE = 30;

export default function App({ onQuote }) {
  const [job, setJob] = useState('service');
  const [hours, setHours] = useState(2);
  const [urgent, setUrgent] = useState(false);
  const [labour, setLabour] = useState(60);
  const [price, setPrice] = useState(75);
  const [warning, setWarning] = useState('');
  const [send, setSend] = useState(false);

  useEffect(() => {
    setHours(JOBS[job].hours);
  }, [job]);

  useEffect(() => {
    setLabour(hours * RATE);
  }, [hours]);

  useEffect(() => {
    const base = labour + JOBS[job].parts;
    setPrice(urgent ? base + 25 : base);
  }, [labour, job, urgent]);

  useEffect(() => {
    setWarning(price > 200 ? 'Phone the customer first' : '');
  }, [price]);

  useEffect(() => {
    if (send) onQuote(price);
  }, [send, price, onQuote]);

  return (
    <main>
      <label>
        Job{' '}
        <select value={job} onChange={(e) => setJob(e.target.value)}>
          <option value="service">service</option>
          <option value="rebuild">rebuild</option>
        </select>
      </label>
      <button onClick={() => setHours(hours + 1)}>One more hour</button>
      <label>
        <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> Urgent
      </label>
      <p>{hours} h, total €{price}</p>
      <p role="alert">{warning}</p>
      <button onClick={() => setSend(true)}>Send quote</button>
    </main>
  );
}
== lock src/main.jsx
import { Profiler } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

const onQuote = (price) => console.log('quote ' + price);

createRoot(document.getElementById('root')).render(
  <Profiler id="app" onRender={() => console.log('commit')}>
    <App onQuote={onQuote} />
  </Profiler>
);
== solve src/App.jsx
import { useState } from 'react';

const JOBS = { service: { hours: 2, parts: 15 }, rebuild: { hours: 6, parts: 80 } };
const RATE = 30;

export default function App({ onQuote }) {
  const [job, setJob] = useState('service');
  const [hours, setHours] = useState(2);
  const [urgent, setUrgent] = useState(false);

  const price = hours * RATE + JOBS[job].parts + (urgent ? 25 : 0);
  const warning = price > 200 ? 'Phone the customer first' : '';

  function changeJob(next) {
    setJob(next);
    setHours(JOBS[next].hours);
  }

  return (
    <main>
      <label>
        Job{' '}
        <select value={job} onChange={(e) => changeJob(e.target.value)}>
          <option value="service">service</option>
          <option value="rebuild">rebuild</option>
        </select>
      </label>
      <button onClick={() => setHours(hours + 1)}>One more hour</button>
      <label>
        <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> Urgent
      </label>
      <p>{hours} h, total €{price}</p>
      <p role="alert">{warning}</p>
      <button onClick={() => onQuote(price)}>Send quote</button>
    </main>
  );
}
== wrong src/App.jsx | calculating the price but keeping the Effect that resets the hours
import { useEffect, useState } from 'react';

const JOBS = { service: { hours: 2, parts: 15 }, rebuild: { hours: 6, parts: 80 } };
const RATE = 30;

export default function App({ onQuote }) {
  const [job, setJob] = useState('service');
  const [hours, setHours] = useState(2);
  const [urgent, setUrgent] = useState(false);

  useEffect(() => {
    setHours(JOBS[job].hours);
  }, [job]);

  const price = hours * RATE + JOBS[job].parts + (urgent ? 25 : 0);
  const warning = price > 200 ? 'Phone the customer first' : '';

  return (
    <main>
      <label>
        Job{' '}
        <select value={job} onChange={(e) => setJob(e.target.value)}>
          <option value="service">service</option>
          <option value="rebuild">rebuild</option>
        </select>
      </label>
      <button onClick={() => setHours(hours + 1)}>One more hour</button>
      <label>
        <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> Urgent
      </label>
      <p>{hours} h, total €{price}</p>
      <p role="alert">{warning}</p>
      <button onClick={() => onQuote(price)}>Send quote</button>
    </main>
  );
}
== tests
const press = (name) => user.click(screen.getByRole('button', { name }));
const commits = () => logs().filter((l) => l === 'commit').length;
const quotes = () => logs().filter((l) => l.startsWith('quote'));

test('the price follows the job, the hours and the urgent box', async () => {
  expect(document.body).toHaveTextContent('2 h, total €75');
  await user.selectOptions(screen.getByLabelText('Job'), 'rebuild');
  expect(document.body).toHaveTextContent('6 h, total €260');
  expect(screen.getByRole('alert')).toHaveTextContent('Phone the customer first');
  await press('One more hour');
  await user.click(screen.getByLabelText('Urgent'));
  expect(document.body).toHaveTextContent('7 h, total €315');
});
test('a quote goes out only when asked for', async () => {
  await press('Send quote');
  await user.click(screen.getByLabelText('Urgent'));
  expect(quotes()).toEqual(['quote 75']);
});
test('each change causes one commit', async () => {
  const before = commits();
  await user.selectOptions(screen.getByLabelText('Job'), 'rebuild');
  await wait(100);
  expect(commits() - before).toBe(1);
});
== hint
Sort the five Effects with the three questions. Which values are state because a person chooses them? The rest can be calculated.
== hint
Only `job`, `hours` and `urgent` are choices. `price` and `warning` are calculations.
== hint
The hours reset happens because someone picked a job. Do both updates in the select's handler. `onQuote(price)` goes in the button's handler.
== why
Seven pieces of state became three, and every bug that could come from them disagreeing is gone. Note that `hours` stays state: a person can change it, so it can't be calculated from `job`. It gets a new starting value at the moment the job is picked.
@end

@why Why React doesn't save you from the extra render
An Effect runs after the commit, because its purpose is to make the outside world match what was committed. A state change made there arrives too late to be part of that render, so React can only render again. React can't move your Effect into the render either: it doesn't know whether the function sends a request or adds two numbers.

A calculation in the body happens before the commit, which is why it costs nothing extra and can't lag behind. The price is that it runs on every render, and `useMemo` is there for the rare time that matters.
@end

@deep Adjusting state while rendering
Once in a while you must change part of your own state because a prop changed, and no id or calculation will do. React allows a `set` call during rendering if it's guarded:

```jsx
const [seenList, setSeenList] = useState(list);
if (list !== seenList) {
  setSeenList(list);
  setPage(1);
}
```

React drops the JSX it was building and renders this component again at once, before the children or the DOM are touched. Without the `if` it loops until React stops with an error. You may only set state of the component that's rendering. It's hard to read, so try a `key` or a calculation first.
@end

@ask
? Is fetching data still an Effect's job?
Yes, if the fetch is needed because something is on screen, such as results for the current search. It needs a cleanup that ignores late answers. The server data lesson covers this and the libraries that do it for you.
? What about logging that a page was viewed?
That's an Effect: it happens because the component appeared. Logging that someone pressed Buy goes in the handler. In development you'll see the view logged twice, because of Strict Mode.
? My Effect only sets state after a timer. Is that fine?
Yes. The timer is outside React. The thing to avoid is setting state straight away from values you already had while rendering.
@end

@card A value follows from props or state. Where is it computed? :: In the component body, while rendering. No state and no Effect.
@card Why is setting derived state in an Effect wasteful? :: React renders and commits with the old value, runs the Effect, and then renders again.
@card How do you reset all of a component's state when its subject changes? :: Give the component a key that names the subject.
@card Where does a POST caused by a button belong? :: In the button's event handler.
