---
title: Effects
goal: Use an Effect to stay in step with something outside React, and leave it out otherwise.
min: 16
needs: react/state
---
This counter should go up by one, twice a second. Guess what it does before you watch.

@demo react A timer that miscounts
== file src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    setInterval(() => setTicks((t) => t + 1), 500);
  }, []);

  return <p>Ticks: {ticks}</p>;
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
== tests
test('two intervals are running, so it counts in twos', async () => {
  await wait(1300);
  const n = Number($('p').textContent.replace('Ticks: ', ''));
  expect(n).toBeGreaterThanOrEqual(4);
  expect(n % 2).toBe(0);
});
== why
It counts in twos. `StrictMode` is a development check: it sets every Effect up, tears it down and sets it up again. This one has nothing to tear down, so two timers keep running. Add `const id =` before `setInterval`, then `return () => clearInterval(id);` after it.
@end

An **Effect** is code React runs after it has updated the screen, to keep something **outside** React in step: a timer, a chat connection, a map widget, a video player. It has up to three parts.

```jsx
useEffect(() => {
  const chat = connect(room);      // set up
  return () => chat.close();       // clean up
}, [room]);                        // when to do it again
```

The list at the end holds the **dependencies**: every prop, state value or other value from the component that the code reads. When one changes, React cleans up with the old values and sets up with the new ones. It also cleans up when the component leaves the screen.

@quiz What does an Effect with `[]` as its dependencies do?
- Runs after every drawing | That's an Effect with no list at all.
+ Sets up when the component appears and cleans up when it leaves | Right. Nothing it depends on can change. It's only correct when the code reads no props or state.
- Runs once per visit to the site, whatever happens | Each time the component appears it runs again, and in development React deliberately runs it twice.

@end

@web react One room at a time
A support agent switches between chat rooms, but the old connections stay open and the new room is never joined. Fix `Room.jsx`. The console shows what opens and closes.
== file src/Room.jsx
import { useEffect } from 'react';
import { connect } from './chat.js';

export default function Room({ room }) {
  useEffect(() => {
    connect(room);
  }, []);

  return <h2>Room: {room}</h2>;
}
== lock src/chat.js
export const open = [];

export function connect(room) {
  const link = { room };
  open.push(link);
  console.log(`open ${room}`);
  return () => {
    const at = open.indexOf(link);
    if (at >= 0) open.splice(at, 1);
    console.log(`close ${room}`);
  };
}
== lock src/App.jsx
import { useState } from 'react';
import Room from './Room.jsx';

export default function App() {
  const [room, setRoom] = useState('billing');
  const [show, setShow] = useState(true);

  return (
    <main>
      <label>
        Queue{' '}
        <select value={room} onChange={(e) => setRoom(e.target.value)}>
          <option>billing</option>
          <option>repairs</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>{show ? 'Leave chat' : 'Join chat'}</button>
      {show && <Room room={room} />}
    </main>
  );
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
== solve src/Room.jsx
import { useEffect } from 'react';
import { connect } from './chat.js';

export default function Room({ room }) {
  useEffect(() => {
    const close = connect(room);
    return close;
  }, [room]);

  return <h2>Room: {room}</h2>;
}
== wrong src/Room.jsx | fixing the list but never closing anything
import { useEffect } from 'react';
import { connect } from './chat.js';

export default function Room({ room }) {
  useEffect(() => {
    connect(room);
  }, [room]);

  return <h2>Room: {room}</h2>;
}
== tests
const rooms = () => load('src/chat.js').open.map((l) => l.room);

test('one connection to start with, even in Strict Mode', async () => {
  await wait(50);
  await waitFor(() => expect(rooms()).toEqual(['billing']));
});
test('switching queue moves the connection', async () => {
  await user.selectOptions(screen.getByLabelText('Queue'), 'repairs');
  expect(rooms()).toEqual(['repairs']);
});
test('leaving the chat closes it', async () => {
  await user.click(screen.getByRole('button', { name: 'Leave chat' }));
  expect(rooms()).toEqual([]);
});
== hint
`connect` hands you back a function that closes that connection. What should the Effect return?
== hint
The code reads `room`, so `room` belongs in the list.
== why
Write the cleanup so that set up, clean up, set up again looks the same as setting up once. Then Strict Mode's extra run is harmless, and so is every real change of room.
@end

## You often don't need one

Effects are for the outside world. If you only move data around inside React, there's a shorter and safer way.

@sort Where does each job belong?
== buckets
In an Effect
Worked out while drawing
In an event handler
== items
1 Keep a map widget centred on the clinic that's selected | The map has its own code outside React, and it must follow what's on screen.
2 The total price of a basket | It follows from the items. Storing it makes a second copy to keep in step.
3 Send the order when **Pay** is pressed | It happens because of a press, not because something is on screen.
1 Listen for the window being resized | A subscription to the browser, with a listener to remove afterwards.
2 The rows that match a search box | Filter while drawing.
3 Show "Saved" after someone presses **Save** | The handler already knows what happened.
== why
Ask why the code runs. Because the component is showing: Effect. Because someone did something: handler. Because a value follows from other values: ordinary code.
@end

@web react The café that orders twice
Two bugs: the total is wrong after you change the size, and changing anything after pressing **Order** sends another order. Fix both, using as few Effects as you can.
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

## Reading a value without restarting

Sometimes an Effect needs the latest value of something that shouldn't restart it. A chat shouldn't reconnect because you pressed mute. `useEffectEvent` makes a function that always sees current values and stays out of the dependency list.

@demo react Mute without reconnecting
Watch the console, then tick **Muted**.
== file src/App.jsx
import { useEffect, useEffectEvent, useState } from 'react';

export default function App() {
  const [muted, setMuted] = useState(false);

  const onMessage = useEffectEvent(() => {
    console.log(muted ? 'message (quiet)' : 'message (ding)');
  });

  useEffect(() => {
    console.log('connected');
    const id = setInterval(() => onMessage(), 600);
    return () => {
      console.log('disconnected');
      clearInterval(id);
    };
  }, []);

  return (
    <label>
      <input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} /> Muted
    </label>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('muting changes what a message does without reconnecting', async () => {
  await waitFor(() => expect(logs()).toContain('message (ding)'));
  await user.click(screen.getByRole('checkbox'));
  await waitFor(() => expect(logs()).toContain('message (quiet)'));
  expect(logs().filter((l) => l === 'connected')).toHaveLength(1);
  expect(logs()).not.toContain('disconnected');
});
== why
Only call an Effect Event from an Effect, and don't pass it to other components. It isn't a way to quiet the linter: if a change in the value **should** restart the Effect, keep it in the list.
@end

@ask
? Can I fetch data in an Effect?
You can. Set a flag such as `let ignore = false`, set it to `true` in the cleanup, and drop answers that arrive after that, or a slow old reply can overwrite a new one. Frameworks and libraries like TanStack Query handle this and caching for you.
? Should I remove `StrictMode` to stop the double run?
No. It only happens in development, and it's showing you a missing cleanup that would also bite when someone leaves the page and comes back.
? The linter wants a dependency I don't want. Can I leave it out?
Change the code instead: move the value inside the Effect, move an object or function inside it, or use an Effect Event for the part that is event-like. A hidden dependency becomes a stale value later.
@end

@card What are Effects for? :: Keeping something outside React in step with what's on screen.
@card When does an Effect's cleanup run? :: Before it runs again with new dependencies, and when the component leaves the screen.
@card Where does code that runs because of a click belong? :: In the event handler, not in an Effect.
