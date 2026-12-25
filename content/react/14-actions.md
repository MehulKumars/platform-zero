---
title: Actions and waiting
goal: Handle submissions, slow updates and loading with React 19's actions, transitions and Suspense.
min: 16
needs: react/forms, react/server-data
---
You've given a form a function: `<form action={send}>`. React calls it with the **FormData**, waits if it's `async`, and then resets the fields.

@quiz A café's booking form has uncontrolled boxes. The action refuses the booking because the table is too big, and shows a message. What's in the boxes now?
- What the guest typed, because it was refused | React can't tell a refusal from a success. Your function finished, so it resets.
+ Their default values, so the typing is gone | Right. It's the surprise that catches most people, and you'll fix it below.
- Nothing, since React removes the form until you reset it | The form stays on screen. Only the field values change.

@end

A function that React runs this way is called an **Action**. `useActionState` keeps what your action returned last. Your function gets the previous result first, then the FormData. A third value, `isPending`, says whether it's running. `useFormStatus` lets a component **inside** the form ask whether it's still sending.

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

## Show it before it's saved

When an action will almost surely work, waiting feels slow. `useOptimistic` gives you a copy of your state that you can change at once. It lasts only as long as the action. Then React shows the real state again, whatever it is by then.

One catch: after an `await`, wrap state updates in `startTransition`, so they count as part of the same action.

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

## Keep typing smooth

A **transition** marks an update as able to wait. React can pause it when something urgent, like a key press, arrives. You start one with `startTransition`, or with `useTransition`, which also gives you an `isPending` flag. `useDeferredValue` does the same from the receiving end: it gives you a version of a value that lags behind when drawing is slow.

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
`memo` matters here. Without it the list would redraw with the old value on every key press, and block typing anyway. Deferring doesn't make the work faster, and it doesn't cut the number of requests.
@end

## Let Suspense do the loading screen

`use(promise)` reads a promise while drawing. Until it resolves, the component **suspends**, and the closest `<Suspense>` above shows its `fallback`. The promise must be the same one on each drawing, so it comes from a cache, a framework or a library, never a new `fetch` during render.

@web react Stops on demand
Read the stop with `use(getStop(id))`. Show its `name` as a heading, with the `next` departure underneath. Put a Suspense boundary around it, with a `role="status"` fallback. When you switch stops, keep the old one on screen until the new one is ready.
== file src/App.jsx
import { useState } from 'react';
import { getStop } from './api.js';

function Stop({ id }) {
  return <p>Stop: {id}</p>;
}

export default function App() {
  const [id, setId] = useState(null);
  const pick = (next) => setId(next);

  return (
    <main>
      <button onClick={() => pick('harbour')}>Harbour</button>
      <button onClick={() => pick('museum')}>Museum</button>
      {id && <Stop id={id} />}
    </main>
  );
}
== lock src/api.js
const stops = {
  harbour: { name: 'Harbour', next: 'Ferry at 10:15' },
  museum: { name: 'Museum', next: 'Tram at 10:22' },
};
const cache = new Map();

export function getStop(id) {
  if (!cache.has(id)) {
    cache.set(id, new Promise((resolve) => setTimeout(() => resolve(stops[id]), 400)));
  }
  return cache.get(id);
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { Suspense, startTransition, use, useState } from 'react';
import { getStop } from './api.js';

function Stop({ id }) {
  const stop = use(getStop(id));
  return (
    <section>
      <h2>{stop.name}</h2>
      <p>{stop.next}</p>
    </section>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  const pick = (next) => startTransition(() => setId(next));

  return (
    <main>
      <button onClick={() => pick('harbour')}>Harbour</button>
      <button onClick={() => pick('museum')}>Museum</button>
      {id && (
        <Suspense fallback={<p role="status">Loading stop…</p>}>
          <Stop id={id} />
        </Suspense>
      )}
    </main>
  );
}
== wrong src/App.jsx | switching without a transition, so the fallback hides what was already showing
import { Suspense, startTransition, use, useState } from 'react';
import { getStop } from './api.js';

function Stop({ id }) {
  const stop = use(getStop(id));
  return (
    <section>
      <h2>{stop.name}</h2>
      <p>{stop.next}</p>
    </section>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  const pick = (next) => setId(next);

  return (
    <main>
      <button onClick={() => pick('harbour')}>Harbour</button>
      <button onClick={() => pick('museum')}>Museum</button>
      {id && (
        <Suspense fallback={<p role="status">Loading stop…</p>}>
          <Stop id={id} />
        </Suspense>
      )}
    </main>
  );
}
== wrong src/App.jsx | using use() with no Suspense boundary above it
import { Suspense, startTransition, use, useState } from 'react';
import { getStop } from './api.js';

function Stop({ id }) {
  const stop = use(getStop(id));
  return (
    <section>
      <h2>{stop.name}</h2>
      <p>{stop.next}</p>
    </section>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  const pick = (next) => startTransition(() => setId(next));

  return (
    <main>
      <button onClick={() => pick('harbour')}>Harbour</button>
      <button onClick={() => pick('museum')}>Museum</button>
      {id && <Stop id={id} />}
    </main>
  );
}
== tests
test('shows a loading message, then the stop', async () => {
  await user.click(screen.getByRole('button', { name: 'Harbour' }));
  expect(screen.getByRole('status')).toBeVisible();
  expect(await screen.findByRole('heading', { name: 'Harbour' })).toBeVisible();
});
test('the old stop stays while the new one loads', async () => {
  await user.click(screen.getByRole('button', { name: 'Harbour' }));
  await screen.findByRole('heading', { name: 'Harbour' });
  await user.click(screen.getByRole('button', { name: 'Museum' }));
  expect(screen.getByRole('heading', { name: 'Harbour' })).toBeVisible();
  expect(await screen.findByRole('heading', { name: 'Museum' })).toBeVisible();
});
== hint
`const stop = use(getStop(id));` inside `Stop`. The boundary goes in `App`, around `<Stop />`.
== hint
`startTransition(() => setId(next))` tells React to keep the current screen while the next one gets ready.
== hint
If the first load shows nothing at all, your boundary was on screen, empty, before the click. Render it together with the stop: `{id && <Suspense ...>}`.
== why
A transition doesn't swap something already shown for a fallback, even an empty boundary. A boundary that's new on screen does show its fallback.
@end

@ask
? What happens if the promise rejects?
The nearest **error boundary** shows its fallback. React has no hook for this yet, so use a library such as `react-error-boundary`, or a small class component.
? Do actions replace `onSubmit`?
No. `onSubmit` still works, and forms libraries use it. Actions save you the pending and reset bookkeeping.
? Is `useOptimistic` safe for payments?
No. Show optimistic results only where being wrong for a moment is harmless, such as a like or a message.
@end

@card What happens to a form's fields after its action finishes? :: React resets them to their defaults, even when your action returned an error.
@card Where must `useFormStatus` be called? :: In a component rendered inside the `<form>`.
@card How long does a `useOptimistic` value last? :: Until the action ends. Then React shows the real state.
