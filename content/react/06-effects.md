---
title: Effects
goal: Keep something outside React in step, with correct cleanup.
min: 20
v: 2
needs: react/rendering
---
A shop's screen shows how long it has been open, so something has to tick. This component should add one every half second. Guess what it does before you watch.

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
It counts in twos, because two timers are running. `StrictMode` starts this code, stops it and starts it again while you're developing, and here nothing knows how to stop. By the end of the next section you'll see the two missing lines.
@end

Rendering has to be pure, so a component can't start a timer while it renders. No click causes the timer either. It should run **because the component is on screen**.

An **Effect** is a function you give React to run after it commits, to keep something **outside React** in step with the screen: a timer, a chat connection, a video player, a listener on `window`.

@word ~Effect, Effects :: A function React runs after it updates the page, to keep something outside React, such as a timer, in step with it.

## Say how to start and how to stop

@anatomy jsx The three pieces of an Effect
useEffect(() => {
  const id = setInterval(tick, 500);
  return () => clearInterval(id);
}, []);
== part useEffect :: Hook | Imported from `react`.
== part setInterval(tick, 500) :: Setup | Starts something.
== part clearInterval(id) :: Cleanup | Stops exactly what the setup started.
== part [] :: Dependencies | The values that make React redo it.
@end

@word ~cleanup :: The function an Effect returns, which stops what the Effect started.

@pic One Effect over a component's life
<svg viewBox="0 0 460 190">
  <text class="soft" x="75" y="22">appears</text>
  <text class="soft" x="230" y="22">room changes</text>
  <text class="soft" x="385" y="22">removed</text>
  <rect class="good" x="20" y="36" width="110" height="40" rx="8"/>
  <text x="75" y="62">start a</text>
  <rect class="bad" x="175" y="36" width="110" height="40" rx="8"/>
  <text x="230" y="62">stop a</text>
  <rect class="good" x="175" y="86" width="110" height="40" rx="8"/>
  <text x="230" y="112">start b</text>
  <rect class="bad" x="330" y="86" width="110" height="40" rx="8"/>
  <text x="385" y="112">stop b</text>
  <path d="M30 154h400"/>
  <path class="solid" d="M442 154l-12-7v14z"/>
  <text class="soft" x="230" y="180">time</text>
</svg>
== alt
The Effect starts for room a, stops a and starts b when the room changes, and stops b when the component is removed.
@end

React runs the setup after the first commit. When a dependency has changed, it runs the old cleanup and then the new setup. When the component is removed, it runs the cleanup. `StrictMode` adds one extra start and stop at the beginning, to show you a missing cleanup.

@walk js Room a, then room b, then gone
The program below does by hand what React does for an Effect with `[room]`. `connect` returns the cleanup.
== code
function connect(room) {
  console.log(`open ${room}`);
  return () => console.log(`close ${room}`);
}

// First commit, room is "a"
let cleanup = connect("a");
console.log("same room, another render");
// Commit where room became "b"
cleanup();
cleanup = connect("b");
// Commit that removed the component
cleanup();
== step 6 7
| out: open a
**First commit.** The screen is updated, then the setup runs. It returns a function that remembers `"a"`.
== step 8
| out: same room, another render
The component renders again for some other reason. `room` is still `"a"`, so React leaves the Effect alone.
== step 9 10
| ask: room is now "b". What happens first? :: close a | open b | both at once
| out: close a
**Stop the old one.** The stored cleanup was made when `room` was `"a"`, so it closes `a`, although the screen already says `b`.
== step 11
| out: open b
**Start the new one.** The new setup sees `"b"`.
== step 12 13
| out: close b
The component leaves the screen. Only the cleanup runs.
@end

In the next one, `addEventListener` starts listening and `removeEventListener` stops. The window's `resize` event fires when its size changes.

@web react Follow the window
Show **Width: N px** for the browser window, and keep it right while the window is resized. A **Hide** button removes the readout, and then no `resize` listener may be left on `window`.
== file src/Width.jsx
export default function Width() {
  return <p>Width: {window.innerWidth} px</p>;
}
== lock src/App.jsx
import { useState } from 'react';
import Width from './Width.jsx';

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <main>
      <button onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
      {show && <Width />}
    </main>
  );
}
== lock src/spy.js
// Keeps count of the resize listeners on window, for the checks.
export const listeners = new Set();
const add = window.addEventListener.bind(window);
const remove = window.removeEventListener.bind(window);
window.addEventListener = (type, fn, options) => {
  if (type === 'resize') listeners.add(fn);
  add(type, fn, options);
};
window.removeEventListener = (type, fn, options) => {
  if (type === 'resize') listeners.delete(fn);
  remove(type, fn, options);
};
== lock src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './spy.js';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
== solve src/Width.jsx
import { useEffect, useState } from 'react';

export default function Width() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    function update() {
      setWidth(window.innerWidth);
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return <p>Width: {width} px</p>;
}
== wrong src/Width.jsx | removing a different function from the one that was added
import { useEffect, useState } from 'react';

export default function Width() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    window.addEventListener('resize', () => setWidth(window.innerWidth));
    return () => window.removeEventListener('resize', () => setWidth(window.innerWidth));
  }, []);

  return <p>Width: {width} px</p>;
}
== wrong src/Width.jsx | adding the listener while rendering, which adds one more on each render
import { useState } from 'react';

export default function Width() {
  const [width, setWidth] = useState(window.innerWidth);
  window.addEventListener('resize', () => setWidth(window.innerWidth));
  return <p>Width: {width} px</p>;
}
== tests
test('the number follows the window', async () => {
  await viewport(600);
  await waitFor(() => expect(document.body).toHaveTextContent('Width: 600 px'));
  await viewport(390);
  await waitFor(() => expect(document.body).toHaveTextContent('Width: 390 px'));
});
test('one listener while it shows, none after Hide', async () => {
  const { listeners } = await load('src/spy.js');
  await wait(50);
  expect(listeners.size).toBe(1);
  await user.click(screen.getByRole('button', { name: 'Hide' }));
  await wait(50);
  expect(listeners.size).toBe(0);
});
== hint
Keep the width in state. The Effect's job is to listen and to stop listening.
== hint
`removeEventListener` only removes the **same function** you added. Give it a name inside the setup.
== why
The setup reads nothing reactive, since `window` and `setWidth` never change, so `[]` is right here. Both functions share `update` because they're made in the same setup run.
@end

## The list follows the code

React compares each dependency with `Object.is`. What goes in the list isn't your choice. It must hold every **reactive value** the Effect reads: props, state and anything made in the component's body.

@word reactive value, reactive values :: A value that can differ between renders, such as a prop or state.

| You write | The Effect is redone |
|---|---|
| `useEffect(fn)` | after every commit |
| `useEffect(fn, [])` | never while the component stays |
| `useEffect(fn, [a, b])` | after a commit where `a` or `b` changed |

A state setter is always the same function, and so is anything declared outside the component. Those can be left out.

@quiz An Effect has `[]` as its dependencies and reads the prop `room`. What happens when `room` changes?
- The Effect notices and reconnects | It only compares what's in the list, and the list is empty.
+ Nothing. It stays connected to the first room | Right. The setup that ran still holds the first `room`. The list made a promise, that nothing reactive is read, and the code broke it.
- React stops with an error | The linter, a tool that checks your code as you write it, would warn. React itself runs what you wrote.
@end

In this one, `connect(room)` opens a pretend chat connection and returns a function that closes it.

@web react One room at a time
A support agent switches between chat queues. The old connections stay open and the new room is never joined. Fix `Room.jsx`. The console shows what opens and closes.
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
== wrong src/Room.jsx | closing properly but claiming the Effect depends on nothing
import { useEffect } from 'react';
import { connect } from './chat.js';

export default function Room({ room }) {
  useEffect(() => connect(room), []);

  return <h2>Room: {room}</h2>;
}
== tests
const rooms = () => load('src/chat.js').open.map((l) => l.room);

test('one connection to start with, even in Strict Mode', async () => {
  await wait(50);
  expect(rooms()).toEqual(['billing']);
});
test('switching queue moves the connection', async () => {
  await user.selectOptions(screen.getByLabelText('Queue'), 'repairs');
  await wait(50);
  expect(rooms()).toEqual(['repairs']);
});
test('leaving the chat closes it', async () => {
  await user.click(screen.getByRole('button', { name: 'Leave chat' }));
  await wait(50);
  expect(rooms()).toEqual([]);
});
== hint
`connect` hands you back a function that closes that connection. What should the setup return?
== hint
The code reads `room`, so `room` belongs in the list.
== why
Write the cleanup so that set up, clean up, set up looks the same as setting up once. Then the extra run in Strict Mode is harmless, and so is every real change of room.
@end

## New on every render

An object or function written in the component's body is **new on every render**. In a dependency list it always counts as changed.

@pic Same contents, different object
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="14" width="190" height="70" rx="10"/>
  <text class="soft" x="105" y="38">render 1</text>
  <text class="code" x="105" y="66">{ room: "a" }</text>
  <rect class="box" x="260" y="14" width="190" height="70" rx="10"/>
  <text class="soft" x="355" y="38">render 2</text>
  <text class="code" x="355" y="66">{ room: "a" }</text>
  <rect class="bad" x="140" y="96" width="180" height="30" rx="8"/>
  <text x="230" y="117">not Object.is</text>
</svg>
== alt
Two renders each make an object with the same room in it. They are two different objects.
@end

@spot jsx This chat reconnects on every keystroke in the message box. Which line causes it?
== code
function Room({ room }) {
  const [draft, setDraft] = useState('');  ~~ State for the box. Changing it should render again, and does.
  const options = { room, secure: true }; //!!

  useEffect(() => {
    return connect(options);  ~~ The cleanup is returned, which is right.
  }, [options]);  ~~ The list is complete. The value in it is the problem.

  return <input value={draft} onChange={(e) => setDraft(e.target.value)} />;
}
== why
Each keystroke renders `Room`, which builds a new `options`, which is never `Object.is` the last one. Move the object inside the Effect and depend on `room`, the string it was built from. An object that uses nothing reactive can move outside the component.
@end

To stop reruns, **change the code so it no longer reads the value**. Move the object or function inside the Effect or outside the component, or use an updater, so the Effect needn't read `count`. Deleting a name from the list while the code still reads it leaves the Effect holding an old value.

## Read a value without restarting

A chat should play a sound unless muted, and ticking **Muted** shouldn't reconnect it. `useEffectEvent` wraps a function so it sees the current values when called, and it stays out of the list.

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
  await waitFor(() => expect(logs()).toContain('message (ding)'), { timeout: 3000 });
  await user.click(screen.getByRole('checkbox'));
  await waitFor(() => expect(logs()).toContain('message (quiet)'), { timeout: 3000 });
  expect(logs().filter((l) => l === 'connected')).toHaveLength(1);
  expect(logs()).not.toContain('disconnected');
});
== why
The function from `useEffectEvent` is called an **Effect Event**. Call it only from inside an Effect, don't pass it to other components and don't list it as a dependency. Use it for the part that reacts to something happening. If a change in a value **should** restart the work, that value belongs in the list.
@end

That wrapped function is an **Effect Event**. Call it only from inside an Effect. Use it for the part that reacts to something happening. If a change in a value **should** restart the work, the value belongs in the list.

## One Effect for each job

A component can have many Effects. Give each separate process its own, with its own list.

@pic One list each
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="14" width="210" height="122" rx="12"/>
  <text x="115" y="44">connection</text>
  <rect class="main" x="55" y="66" width="120" height="44" rx="8"/>
  <text class="code" x="115" y="94">[room]</text>
  <rect class="box" x="240" y="14" width="210" height="122" rx="12"/>
  <text x="345" y="44">status reports</text>
  <rect class="main" x="265" y="66" width="160" height="44" rx="8"/>
  <text class="code" x="345" y="94">[room, status]</text>
</svg>
== alt
The connection is one Effect that depends on the room. The reports are another that depends on the room and the status.
@end

Two jobs in one Effect share one list, so a change that matters to either restarts both.

The desk below connects with `connect` and sends a status line with `report(message)`.

@web react The desk that keeps hanging up
An agent's desk does two things: it holds a connection to a room, and every 200 ms it reports the agent's status for that room. The code works, but the connection is closed and reopened when the status changes, and also whenever the agent types a note. Only a change of **room** may reconnect. Reports must carry the current status, and **Leave** must stop both.
== file src/Desk.jsx
import { useEffect, useState } from 'react';
import { connect, report } from './server.js';

export default function Desk({ room }) {
  const [status, setStatus] = useState('free');
  const [note, setNote] = useState('');
  const options = { room, secure: true };

  useEffect(() => {
    const close = connect(options);
    const id = setInterval(() => report(`${room}:${status}`), 200);
    return () => {
      clearInterval(id);
      close();
    };
  }, [options, status]);

  return (
    <section>
      <button onClick={() => setStatus(status === 'free' ? 'busy' : 'free')}>Status: {status}</button>
      <label>
        Note <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
    </section>
  );
}
== lock src/server.js
export const events = [];

export function connect({ room }) {
  events.push(`open ${room}`);
  return () => events.push(`close ${room}`);
}

export function report(message) {
  events.push(message);
}
== lock src/App.jsx
import { useState } from 'react';
import Desk from './Desk.jsx';

export default function App() {
  const [room, setRoom] = useState('billing');
  const [here, setHere] = useState(true);
  return (
    <main>
      <button onClick={() => setRoom(room === 'billing' ? 'repairs' : 'billing')}>Switch room</button>
      <button onClick={() => setHere(!here)}>{here ? 'Leave' : 'Return'}</button>
      {here && <Desk room={room} />}
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Desk.jsx
import { useEffect, useState } from 'react';
import { connect, report } from './server.js';

export default function Desk({ room }) {
  const [status, setStatus] = useState('free');
  const [note, setNote] = useState('');

  useEffect(() => {
    const options = { room, secure: true };
    return connect(options);
  }, [room]);

  useEffect(() => {
    const id = setInterval(() => report(`${room}:${status}`), 200);
    return () => clearInterval(id);
  }, [room, status]);

  return (
    <section>
      <button onClick={() => setStatus(status === 'free' ? 'busy' : 'free')}>Status: {status}</button>
      <label>
        Note <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
    </section>
  );
}
== wrong src/Desk.jsx | shortening the list to room only, so reports carry an old status
import { useEffect, useState } from 'react';
import { connect, report } from './server.js';

export default function Desk({ room }) {
  const [status, setStatus] = useState('free');
  const [note, setNote] = useState('');

  useEffect(() => {
    const close = connect({ room, secure: true });
    const id = setInterval(() => report(`${room}:${status}`), 200);
    return () => {
      clearInterval(id);
      close();
    };
  }, [room]);

  return (
    <section>
      <button onClick={() => setStatus(status === 'free' ? 'busy' : 'free')}>Status: {status}</button>
      <label>
        Note <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
    </section>
  );
}
== wrong src/Desk.jsx | splitting the Effects but leaving the options object in the list
import { useEffect, useState } from 'react';
import { connect, report } from './server.js';

export default function Desk({ room }) {
  const [status, setStatus] = useState('free');
  const [note, setNote] = useState('');
  const options = { room, secure: true };

  useEffect(() => connect(options), [options]);

  useEffect(() => {
    const id = setInterval(() => report(`${room}:${status}`), 200);
    return () => clearInterval(id);
  }, [room, status]);

  return (
    <section>
      <button onClick={() => setStatus(status === 'free' ? 'busy' : 'free')}>Status: {status}</button>
      <label>
        Note <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
    </section>
  );
}
== tests
const server = () => load('src/server.js');
const links = (events) => events.filter((e) => /^(open|close) /.test(e));

test('typing a note and changing status keep the same connection', async () => {
  const { events } = await server();
  await user.type(screen.getByLabelText('Note'), 'call back');
  await user.click(screen.getByRole('button', { name: /status/i }));
  await wait(50);
  expect(links(events)).toEqual(['open billing']);
});
test('reports carry the current status', async () => {
  const { events } = await server();
  await user.click(screen.getByRole('button', { name: /status/i }));
  const from = events.length;
  await wait(600);
  const after = events.slice(from);
  expect(after.length).toBeGreaterThanOrEqual(2);
  expect(after.every((e) => e === 'billing:busy')).toBe(true);
});
test('switching room closes one and opens the other', async () => {
  const { events } = await server();
  await user.click(screen.getByRole('button', { name: 'Switch room' }));
  await wait(50);
  expect(links(events)).toEqual(['open billing', 'close billing', 'open repairs']);
});
test('Leave closes the connection and stops the reports', async () => {
  const { events } = await server();
  await user.click(screen.getByRole('button', { name: 'Leave' }));
  await wait(50);
  const from = events.length;
  await wait(500);
  expect(events.length).toBe(from);
  expect(links(events)).toEqual(['open billing', 'close billing']);
});
== hint
Name the two processes. Which values does each one read?
== hint
The connection reads only `room`. The reports read `room` and `status`. That's two Effects with two lists.
== hint
`options` is new on every render. Build it inside the connection's Effect.
== why
Each Effect now lists exactly what its own job reads, so each restarts only for its own reasons. Removing `status` from the merged list would have traded a reconnect for a stale value.
@end

Many things that look like jobs for an Effect aren't. Working out a total or answering a button press needs none, and the next lesson is about telling them apart.

@deep When exactly it runs
An Effect runs after the commit. When the render wasn't caused by something the person did, React generally lets the browser paint first. After a click or a key press it may run before the paint.

`useLayoutEffect` has the same shape and runs after the DOM changes and **before** the browser paints. Use it to measure an element and move something before anyone sees it, such as a tooltip. It delays the paint, so keep it for that.
@end

@ask
? Can I fetch data in an Effect?
You can. Set a flag such as `let ignore = false` in the setup, make it `true` in the cleanup and drop answers that arrive after that, or a slow old reply can overwrite a new one. A later lesson covers this and the libraries that do it for you.
? Are Effects the same as "on mount" and "on unmount"?
**Mount** means a component appearing and unmount means it leaving. Say that an Effect describes starting and stopping a sync, which also happens whenever a dependency changes.
? Why can't the setup be an `async` function?
An `async` function returns a promise, and React expects nothing or the cleanup. Define an `async` function inside the setup and call it.
@end

@card What are Effects for? :: Keeping something outside React in step with what's on screen.
@card When does an Effect's cleanup run? :: Before the setup runs again with new dependencies, and when the component is removed.
@card What belongs in the dependency list? :: Every reactive value the Effect reads: props, state and anything made in the component's body.
