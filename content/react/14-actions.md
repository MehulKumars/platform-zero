---
title: Actions and transitions
goal: Handle submissions and slow updates with actions and transitions.
min: 20
v: 2
needs: react/forms, react/server-data
---
A café takes table bookings through a form. You've given a form a function before: `<form action={send}>`. React calls it with the **FormData**, waits if it's `async`, and then resets the form's uncontrolled boxes.

@flow One press of Book
== between The guest | React | Your function
== steps
1 > 2 submits the form
2 > 3 calls it with the FormData
3 . waits for the café's server
3 > 2 finishes
2 > 1 resets the boxes
== note
The last line is the one that surprises people.
@end

@quiz A café's booking form has uncontrolled boxes. The action refuses the booking because the table is too big, and shows a message. What's in the boxes now?
- What the guest typed, because it was refused | React can't tell a refusal from a success. Your function finished, so it resets.
+ Their default values, so the typing is gone | Right. It surprises most people, and you'll fix it below.
- Nothing, since React removes the form until you reset it | The form stays on screen. Only the field values change.
@end

A function that React runs this way is called an **Action**.

@word ~action, actions :: A function that React runs for you on a form or in a transition, such as the one in `<form action={send}>`.

## One hook for the answer

Around every submission you need the same three things: a flag that says it's running, somewhere to keep what came back, and no two submissions trampling each other. `useActionState` gives you all three.

@anatomy jsx The hook, piece by piece
const [state, formAction, isPending] = useActionState(book, {});
<form action={formAction}>
== part state :: What came back | The last thing your function returned.
== part formAction :: The sender | Hand it to the form's `action`.
== part isPending :: Running | True while anything is unfinished.
== part book :: Your function | Gets the previous state first, then the FormData.
== part {} :: Start | The state before anything happened.
@end

So `book` is written `async function book(previous, formData)`. What it returns becomes `state`.

### Calls queue up

@walk js Two quick presses on "Add one"
A basket's action adds one and returns the new quantity. The person presses twice before the server has answered once.
== code
async function addOne(quantity) {
  await save(quantity + 1); // takes one second
  return quantity + 1;
}
const [quantity, add, isPending] = useActionState(addOne, 1);
== step 5
| quantity = 1
| row Queue:
| isPending = false
Nothing has been pressed. The state is the initial 1.
== step 1
| row Queue: press 1
| isPending = true
The first press calls `addOne(1)`, which now waits on the server.
== step 1
| row Queue: press 1 | press 2
The second press doesn't call anything yet. It joins the queue.
== step 3
| ask: What will the second call receive as `quantity`? :: 2 | 1 | undefined
| row Queue: press 2
After one second the first call returns 2. Only now does React start the second, and hands it that 2.
== step 3
| row Queue:
| quantity = 3
| isPending = false
A second later the queue is empty. Two presses gave 3. Had both read the quantity on screen, both would have saved 2.
@end

@rule If the action throws
- Calls still waiting are **cancelled**, and the nearest **error boundary** (a component that catches crashes below it) takes over.
- So **return** the problems you expect, such as "the table is full", as part of the state.
- Call `formAction` from a form's `action`, or inside `startTransition`.
@end

## A form that answers back

A button inside a form often needs to know the form is busy. `useFormStatus`, from `react-dom`, lets a component **inside** a `<form>` ask: `const { pending } = useFormStatus();`.

@pic The hook reads the form above it
<svg viewBox="0 0 460 190">
  <rect class="box" x="30" y="14" width="400" height="160" rx="12"/>
  <text class="code" x="230" y="40">EditProfile renders the form</text>
  <rect class="main" x="90" y="60" width="280" height="86" rx="10"/>
  <text class="code" x="230" y="86">&lt;form&gt;</text>
  <rect class="good" x="140" y="100" width="180" height="34" rx="8"/>
  <text class="code" x="230" y="122">SubmitButton</text>
</svg>
== alt
EditProfile holds a form, and SubmitButton sits inside that form. A hook inside SubmitButton can see the form. A hook in EditProfile can't, since no form is above EditProfile.
@end

In the exercises, a file `api.js` stands in for the server. Here its `bookTable()` takes half a second and refuses big tables.

@web react A booking that answers back
Show the server's message: success in a `role="status"`, a refusal in a `role="alert"`. While sending, the button is disabled and says so. After a refusal, the typed values must still be there.
== file src/App.jsx
import { bookTable } from './api.js';

export default function App() {
  async function book(formData) {
    await bookTable(formData.get('name'), Number(formData.get('guests')));
  }

  return (
    <form action={book}>
      <label>Name <input name="name" required /></label>
      <label>Guests <input name="guests" type="number" min="1" defaultValue="2" /></label>
      <button>Book</button>
    </form>
  );
}
== lock src/api.js
export function bookTable(name, guests) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (guests > 8) reject(new Error('We can seat up to 8. Call us for more.'));
      else resolve(`Table for ${guests}, ${name}. See you soon.`);
    }, 500);
  });
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { bookTable } from './api.js';

async function book(previous, formData) {
  const name = formData.get('name');
  const guests = formData.get('guests');
  try {
    return { done: await bookTable(name, Number(guests)) };
  } catch (error) {
    return { error: error.message, name, guests };
  }
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Booking…' : 'Book'}</button>;
}

export default function App() {
  const [state, formAction] = useActionState(book, {});

  return (
    <form action={formAction}>
      <label>Name <input name="name" required defaultValue={state.name ?? ''} /></label>
      <label>Guests <input name="guests" type="number" min="1" defaultValue={state.guests ?? '2'} /></label>
      <SubmitButton />
      {state.error && <p role="alert">{state.error}</p>}
      {state.done && <p role="status">{state.done}</p>}
    </form>
  );
}
== wrong src/App.jsx | forgetting that the form resets after every action, refused ones too
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { bookTable } from './api.js';

async function book(previous, formData) {
  const name = formData.get('name');
  const guests = formData.get('guests');
  try {
    return { done: await bookTable(name, Number(guests)) };
  } catch (error) {
    return { error: error.message };
  }
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Booking…' : 'Book'}</button>;
}

export default function App() {
  const [state, formAction] = useActionState(book, {});

  return (
    <form action={formAction}>
      <label>Name <input name="name" required defaultValue={state.name ?? ''} /></label>
      <label>Guests <input name="guests" type="number" min="1" defaultValue={state.guests ?? '2'} /></label>
      <SubmitButton />
      {state.error && <p role="alert">{state.error}</p>}
      {state.done && <p role="status">{state.done}</p>}
    </form>
  );
}
== tests
test('a booking is confirmed', async () => {
  await user.type(screen.getByLabelText('Name'), 'Ana');
  await user.click(screen.getByRole('button'));
  expect(await screen.findByRole('status')).toHaveTextContent('Table for 2, Ana');
});
test('the button waits while it sends', async () => {
  await user.type(screen.getByLabelText('Name'), 'Ana');
  await user.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toBeDisabled();
  await waitFor(() => expect(screen.getByRole('button')).toBeEnabled());
});
test('a refusal is shown and nothing typed is lost', async () => {
  await user.type(screen.getByLabelText('Name'), 'Ana');
  await user.clear(screen.getByLabelText('Guests'));
  await user.type(screen.getByLabelText('Guests'), '12');
  await user.click(screen.getByRole('button'));
  expect(await screen.findByRole('alert')).toHaveTextContent('up to 8');
  expect(screen.getByLabelText('Name')).toHaveValue('Ana');
  expect(screen.getByLabelText('Guests')).toHaveValue(12);
});
== hint
`const [state, formAction] = useActionState(book, {})`, then `<form action={formAction}>`. Catch the error inside `book` and return it as data.
== hint
Return the typed values along with the error, and use them as `defaultValue`. The reset then restores them.
== why
Expected problems, such as a full table, are results to return. A thrown error is for the unexpected, and goes to an error boundary.
@end

@spot jsx The button never says "Saving". Which line is the problem?
== code
import { useFormStatus } from 'react-dom';

function EditProfile({ save }) {
  const { pending } = useFormStatus(); //!!
  return (
    <form action={save}>  ~~ Passing a function to action is right.
      <input name="nickname" />  ~~ It has a name, so it's sent.
      <button disabled={pending}>{pending ? 'Saving' : 'Save'}</button>  ~~ This reads pending correctly. The value is wrong before it gets here.
    </form>
  );
}
== why
`useFormStatus` reads the nearest form **above** the component. `EditProfile` renders the form, so it isn't inside it. Move the button into its own component.
@end

### About that reset

A form that sends a message should usually come back empty, so React resets after every action. If you call your action yourself, from `onSubmit` inside `startTransition`, nothing is reset. `requestFormReset(form)`, from `react-dom`, asks for the reset when you want it.

## Show it before it's saved

When an action will almost surely work, waiting feels slow. `useOptimistic` gives you a copy of a value that you can change at once, inside an action.

@pic The optimistic copy lasts as long as the action
<svg viewBox="0 0 460 170">
  <text class="soft start" x="10" y="40">real list</text>
  <rect class="box" x="100" y="20" width="150" height="30" rx="6"/>
  <rect class="good" x="250" y="20" width="200" height="30" rx="6"/>
  <text x="175" y="41">1 message</text>
  <text x="350" y="41">2 messages</text>
  <text class="soft start" x="10" y="90">shown</text>
  <rect class="mark" x="100" y="70" width="150" height="30" rx="6"/>
  <rect class="good" x="250" y="70" width="200" height="30" rx="6"/>
  <text x="175" y="91">2, one sending</text>
  <text x="350" y="91">2 messages</text>
  <path class="dash" d="M250 10v110"/>
  <text class="soft" x="250" y="150">action ends</text>
</svg>
== alt
While the action runs, the shown list has an extra message marked sending. When the action ends, the shown list is the real list again.
@end

Then React shows the real value again, whatever it is by then. A refusal needs no undo code, because you never changed the real value.

### After an await

After an `await`, React no longer knows that your `setState` belongs to the action. Wrap it in `startTransition`, explained below, and it does.

Here `sendMessage()` is the slow server call.

@web react Send without the wait
The message should appear at once, marked "Sending…". If it's refused, it should disappear and the alert should explain. Links are refused.
== file src/App.jsx
import { useState } from 'react';
import { sendMessage } from './api.js';

export default function App() {
  const [messages, setMessages] = useState([{ id: 1, text: 'Gate code is 4411' }]);
  const [error, setError] = useState('');

  async function send(formData) {
    const text = formData.get('text').trim();
    if (!text) return;
    setError('');
    try {
      const saved = await sendMessage(text);
      setMessages((list) => [...list, saved]);
    } catch {
      setError('Not sent: ' + text);
    }
  }

  return (
    <main>
      <ul>
        {messages.map((m) => (
          <li key={m.id}>
            {m.text} {m.sending && <small>Sending…</small>}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
      <form action={send}>
        <label>Message <input name="text" /></label>
        <button>Send</button>
      </form>
    </main>
  );
}
== lock src/api.js
let id = 2;
export function sendMessage(text) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (text.includes('http')) reject(new Error('Links are blocked'));
      else resolve({ id: ++id, text });
    }, 600);
  });
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { startTransition, useOptimistic, useState } from 'react';
import { sendMessage } from './api.js';

export default function App() {
  const [messages, setMessages] = useState([{ id: 1, text: 'Gate code is 4411' }]);
  const [error, setError] = useState('');
  const [shown, addSending] = useOptimistic(messages, (list, text) => [
    ...list,
    { id: `sending-${list.length}`, text, sending: true },
  ]);

  async function send(formData) {
    const text = formData.get('text').trim();
    if (!text) return;
    setError('');
    addSending(text);
    try {
      const saved = await sendMessage(text);
      startTransition(() => setMessages((list) => [...list, saved]));
    } catch {
      startTransition(() => setError('Not sent: ' + text));
    }
  }

  return (
    <main>
      <ul>
        {shown.map((m) => (
          <li key={m.id}>
            {m.text} {m.sending && <small>Sending…</small>}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
      <form action={send}>
        <label>Message <input name="text" /></label>
        <button>Send</button>
      </form>
    </main>
  );
}
== wrong src/App.jsx | putting the draft in real state, inside a transition that waits for the action
import { startTransition, useState } from 'react';
import { sendMessage } from './api.js';

export default function App() {
  const [messages, setMessages] = useState([{ id: 1, text: 'Gate code is 4411' }]);
  const [error, setError] = useState('');

  async function send(formData) {
    const text = formData.get('text').trim();
    if (!text) return;
    setError('');
    startTransition(() => setMessages((list) => [...list, { id: 'sending', text, sending: true }]));
    try {
      const saved = await sendMessage(text);
      startTransition(() => setMessages((list) => [...list, saved]));
    } catch {
      startTransition(() => setError('Not sent: ' + text));
    }
  }

  return (
    <main>
      <ul>
        {messages.map((m) => (
          <li key={m.id}>
            {m.text} {m.sending && <small>Sending…</small>}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
      <form action={send}>
        <label>Message <input name="text" /></label>
        <button>Send</button>
      </form>
    </main>
  );
}
== wrong src/App.jsx | adding the draft to real state and never removing it after a refusal
import { useState } from 'react';
import { sendMessage } from './api.js';

export default function App() {
  const [messages, setMessages] = useState([{ id: 1, text: 'Gate code is 4411' }]);
  const [error, setError] = useState('');

  async function send(formData) {
    const text = formData.get('text').trim();
    if (!text) return;
    setError('');
    const temp = { id: 'sending', text, sending: true };
    setMessages((list) => [...list, temp]);
    try {
      const saved = await sendMessage(text);
      setMessages((list) => list.map((m) => (m === temp ? saved : m)));
    } catch {
      setError('Not sent: ' + text);
    }
  }

  return (
    <main>
      <ul>
        {messages.map((m) => (
          <li key={m.id}>
            {m.text} {m.sending && <small>Sending…</small>}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
      <form action={send}>
        <label>Message <input name="text" /></label>
        <button>Send</button>
      </form>
    </main>
  );
}
== tests
test('the message is there at once, marked as sending', async () => {
  await user.type(screen.getByLabelText('Message'), 'On my way');
  await user.click(screen.getByRole('button', { name: 'Send' }));
  expect(within(screen.getByRole('list')).getByText(/On my way/)).toHaveTextContent('Sending');
  await waitFor(() => expect(screen.queryByText(/Sending/)).toBeNull());
  expect(within(screen.getByRole('list')).getAllByText(/On my way/)).toHaveLength(1);
});
test('a refused message leaves the list', async () => {
  await user.type(screen.getByLabelText('Message'), 'see http://x.test');
  await user.click(screen.getByRole('button', { name: 'Send' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Not sent');
  expect(within(screen.getByRole('list')).queryByText(/x\.test/)).toBeNull();
});
== hint
`const [shown, addSending] = useOptimistic(messages, (list, text) => [...list, ...])`. Draw `shown`, and call `addSending(text)` before the `await`.
== hint
You never remove the optimistic item. On failure, leave `messages` alone and set the error inside `startTransition`.
== why
The optimistic list is thrown away when the action ends. Success adds the saved message to real state. Failure adds nothing.
@end

## Updates that can wait

A **transition** is a state update you've marked as not urgent. Typing and clicking are urgent, because people notice at once when they lag. Redrawing a chart of 5,000 points can wait a moment.

@word ~transition, transitions :: A state update marked as not urgent, so React can draw it in the background and interrupt it for something urgent.

@flow A transition gives way
== between Keyboard | React
== steps
1 > 2 change tab (as a transition)
2 . starts drawing the slow tab
1 > 2 you type a letter (urgent)
2 . stops, draws the letter first
2 . starts the tab again
@end

### The rules

`startTransition(fn)` calls `fn` **immediately**. Only updates made **while `fn` runs** are marked, not ones from a later timer or after an `await`. `const [isPending, startTransition] = useTransition();` adds a flag that stays true until the change is on screen.

A transition can't drive a text box. The box's own value must update urgently. Since React 19.3, separate transitions are drawn independently.

@quiz Which of these updates are transitions? Choose all.
+ `startTransition(() => setTab('prices'))` | The update happens while the function runs, so it's marked.
- `startTransition(() => { setTimeout(() => setTab('prices'), 500); })` | The function has already returned when the timer fires. That update is urgent.
+ A `useActionState` update from `<form action={formAction}>` | React runs a form's action inside a transition for you.
- `startTransition(async () => { await save(); setSaved(true); })`, looking at `setSaved` | After `await`, the mark is lost. Wrap `setSaved` in another `startTransition`.
- `onClick={() => setOpen(true)}` | A plain update in an event handler is urgent.
@end

### From the receiving end

`useDeferredValue` is for when you can't wrap the `set` call, for instance because the value arrives as a prop. It hands you a version that lags behind when drawing is slow.

@demo react A slow list, a quick box
Type quickly. The box keeps up, and the list catches up after. `memo` around `SlowList` tells React to skip it while its props are the same.
== file src/App.jsx
import { memo, useDeferredValue, useState } from 'react';

const SlowList = memo(function SlowList({ text }) {
  const start = performance.now();
  while (performance.now() - start < 150) {} // pretend this is heavy
  return <p>Results for “{text}”</p>;
});

export default function App() {
  const [text, setText] = useState('');
  const later = useDeferredValue(text);
  return (
    <>
      <label>Search <input value={text} onChange={(e) => setText(e.target.value)} /></label>
      <SlowList text={later} />
    </>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the list catches up with the box', async () => {
  await user.type(screen.getByLabelText('Search'), 'oak');
  await waitFor(() => expect($('p')).toHaveTextContent('oak'));
});
== why
`memo` matters here. Without it the list would redraw with the old value on every key press, and block typing anyway. Deferring doesn't make the work faster.
@end

It has no fixed delay, and it doesn't send fewer requests. For that, wait for a pause in typing with a timer (a "debounce").

## Put it together

Several presses, a server that's slow and sometimes refuses, and a number that must always end up truthful.

@pic Two counts, one screen
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="35" width="140" height="50" rx="10"/>
  <text x="80" y="65">saved: 1</text>
  <text x="165" y="66" class="big">+</text>
  <rect class="mark" x="185" y="35" width="140" height="50" rx="10"/>
  <text x="255" y="65">in flight: 2</text>
  <text x="340" y="66" class="big">=</text>
  <rect class="main" x="360" y="35" width="90" height="50" rx="10"/>
  <text x="405" y="65">shows 3</text>
</svg>
== alt
What the screen shows is the saved count plus the presses still waiting. When nothing is waiting, the two agree.
@end

`sendClap()` in `api.js` sends one clap and answers with the new total.

@web react Claps that never lie
Each press of **Clap** must raise the number at once. Send the claps to the server **one at a time**. The third request the server receives fails: take that clap off the number, say "One clap was not saved" in a `role="alert"`, and still send the ones behind it.
== file src/App.jsx
import { useState } from 'react';
import { sendClap } from './api.js';

export default function App() {
  const [claps, setClaps] = useState(0);

  async function clap() {
    const total = await sendClap();
    setClaps(total);
  }

  return (
    <main>
      <p>Claps: <output>{claps}</output></p>
      <button onClick={clap}>Clap</button>
    </main>
  );
}
== lock src/api.js
export const server = { claps: 0, calls: 0, busy: 0, most: 0 };

export function sendClap() {
  const call = ++server.calls;
  server.most = Math.max(server.most, ++server.busy);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      server.busy--;
      if (call === 3) reject(new Error('Busy'));
      else resolve(++server.claps);
    }, 300);
  });
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { startTransition, useActionState, useOptimistic } from 'react';
import { sendClap } from './api.js';

async function clap(previous) {
  try {
    return { ...previous, claps: await sendClap() };
  } catch {
    return { ...previous, failed: true };
  }
}

export default function App() {
  const [state, send] = useActionState(clap, { claps: 0, failed: false });
  const [shown, addOne] = useOptimistic(state.claps, (claps) => claps + 1);

  function press() {
    startTransition(() => {
      addOne();
      send();
    });
  }

  return (
    <main>
      <p>Claps: <output>{shown}</output></p>
      <button onClick={press}>Clap</button>
      {state.failed && <p role="alert">One clap was not saved</p>}
    </main>
  );
}
== wrong src/App.jsx | throwing from the action, which cancels the claps still waiting
import { startTransition, useActionState, useOptimistic } from 'react';
import { sendClap } from './api.js';

async function clap(previous) {
  try {
    return { claps: await sendClap(), failed: false };
  } catch {
    throw new Error('not saved');
  }
}

export default function App() {
  const [state, send] = useActionState(clap, { claps: 0, failed: false });
  const [shown, addOne] = useOptimistic(state.claps, (claps) => claps + 1);

  return (
    <main>
      <p>Claps: <output>{shown}</output></p>
      <button onClick={() => startTransition(() => { addOne(); send(); })}>Clap</button>
      {state.failed && <p role="alert">One clap was not saved</p>}
    </main>
  );
}
== wrong src/App.jsx | counting in ordinary state and sending every press at once
import { useState } from 'react';
import { sendClap } from './api.js';

export default function App() {
  const [claps, setClaps] = useState(0);
  const [failed, setFailed] = useState(false);

  async function clap() {
    setClaps((c) => c + 1);
    try {
      await sendClap();
    } catch {
      setClaps((c) => c - 1);
      setFailed(true);
    }
  }

  return (
    <main>
      <p>Claps: <output>{claps}</output></p>
      <button onClick={clap}>Clap</button>
      {failed && <p role="alert">One clap was not saved</p>}
    </main>
  );
}
== tests
test('the number rises at once, for every press', async () => {
  const button = screen.getByRole('button', { name: 'Clap' });
  await user.click(button);
  await user.click(button);
  expect($('output')).toHaveTextContent('2');
});
test('claps are sent one at a time', async () => {
  const button = screen.getByRole('button', { name: 'Clap' });
  await user.click(button);
  await user.click(button);
  await wait(800);
  const { server } = await load('src/api.js');
  expect(server.calls).toBe(2);
  expect(server.most).toBe(1);
});
test('a failed clap is taken off, and the rest still arrive', async () => {
  const button = screen.getByRole('button', { name: 'Clap' });
  for (let i = 0; i < 4; i++) await user.click(button);
  expect($('output')).toHaveTextContent('4');
  expect(await screen.findByRole('alert', undefined, { timeout: 3000 })).toHaveTextContent('not saved');
  await wait(400);
  const { server } = await load('src/api.js');
  expect(server.claps).toBe(3);
  expect($('output')).toHaveTextContent('3');
});
== hint
`useActionState` queues for you. `useOptimistic` over the action's state gives the number to draw.
== hint
Both calls go in one `startTransition`: `addOne(); send();`. The optimistic update is `(claps) => claps + 1`.
== hint
If the action throws, the queue is cancelled. Catch inside it and return `{ claps: previous.claps, failed: true }`. The fourth clap succeeds after the third fails, so its result mustn't erase the message: copy the old state, `{ ...previous, claps }`.
== why
The real number changes only when the server says so, and the optimistic one is that number plus the presses still in flight. When the queue empties there are none left, so the two agree. Catching the error keeps the queue alive.
@end

@why Why actions exist
Before them, every submit handler rebuilt the same things by hand: `setLoading(true)`, `try`, `setError`, `finally`, and a flag to stop double clicks. Two fast submits could finish in the wrong order.

Giving React the whole function lets it see when the work starts and ends. So it can provide the pending flag, run queued calls in order and send crashes to one place. The price is new rules, such as the reset.
@end

@ask
? Do actions replace `onSubmit`?
No. `onSubmit` still works, and form libraries use it. Actions save you the pending and reset bookkeeping.
? Is `useOptimistic` safe for payments?
No. Show optimistic results only where being wrong for a moment is harmless, such as a like or a message.
? Actions or TanStack Query?
`useActionState` handles one submission and its result. It keeps no shared cache. If several screens read the data you change, you still want a cache to invalidate.
@end

@card What arguments does a <code>useActionState</code> function get? :: The previous state first, then what was passed to the action, such as FormData.
@card What happens to queued actions when one throws? :: They're cancelled, and the nearest error boundary takes over. Return expected errors as state.
@card Does <code>startTransition</code> delay its function? :: No. It runs at once. It marks the updates made during it as interruptible.
@card What happens to a form's fields after its action finishes? :: Uncontrolled ones reset to their defaults, even when the action returned an error.
