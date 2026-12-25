---
title: Tests
goal: Test what a person can do, so a test fails only when something is broken.
min: 30
needs: react/server-data, react/accessibility
checkpoint: yes
---
A teammate renames a CSS class and forty tests fail, though the app works. The next week a checkout button breaks and every test passes. Both happen when tests check how code is built instead of what a person can do.

The usual tools for React are **Vitest**, which runs the tests, and **Testing Library**, which draws a component and finds things on it the way a person would. A **query** is one of its functions for finding something.

@quiz A form has a button that says **Apply**. Which way of finding it is best?
- `container.querySelector('.btn-primary')` | It breaks when the styling changes, and still passes if the text is wrong.
+ `screen.getByRole('button', { name: 'Apply' })` | Right. It finds what a screen reader would announce, so it also fails when the button stops being a button.
- `screen.getByTestId('apply-button')` | It works, and tells you nothing about what people get. Keep test ids for things with no role or text.
@end

## Which query, and what it does when it fails

The names have two halves. The end says **what** you search by. The start says what happens when there's nothing, or too much.

@rule Picking a query
Search by the first of these that fits: **role** with a name, **label** text, **placeholder**, visible **text**, a field's current **value**, **alt** text, **title**, and last of all a **test id**.

| Starts with | No match | One match | Several | Waits? |
|---|---|---|---|---|
| `getBy` | throws | the element | throws | no |
| `queryBy` | `null` | the element | throws | no |
| `findBy` | rejects in the end | resolves with it | rejects | yes, up to 1,000 ms |

Each has an `All` form, such as `getAllByRole`, which returns a list and is happy with several.
@end

So use `getBy` for what should be there now, `findBy` for what should appear soon, and `queryBy` to check that something is **absent**, since it's the one that can say "nothing" without throwing.

@fill js This small model behaves like the three kinds of query. Choose which to call on each line.
== code
const page = ['Ana', 'Ben', 'Ben'];
const find = (text) => page.filter((x) => x === text);

function getAllBy(text) {
  const m = find(text);
  if (m.length === 0) throw new Error('none');
  return m;
}
function getBy(text) {
  const m = getAllBy(text);
  if (m.length > 1) throw new Error('many');
  return m[0];
}
function queryBy(text) {
  const m = find(text);
  if (m.length > 1) throw new Error('many');
  return m[0] ?? null;
}

console.log([[queryBy]]('Zed'));
console.log([[getAllBy]]('Ben').length);
try { [[getBy||queryBy]]('Ben'); } catch (error) { console.log(error.message); }
== output
null
2
many
== why
Zed isn't there and only `queryBy` answers that with `null`. Two Bens need an `All` query. Both single forms refuse to pick one of two, which protects you from a test that quietly clicks the wrong button.
@end

## The shape of one test

A test has three parts, often called **arrange, act, assert**: set the screen up, do what a person would do, then check what they'd see. `userEvent.setup()` gives you a `user` whose `click` and `type` fire the whole chain of events a real press causes, including focus and key events. Every call is awaited.


## A failing test is a bug report

@web react Read the test, fix the coupon box
`Coupon.test.jsx` is what a colleague wrote. It fails. Read it and change `Coupon.jsx` until a person could do what it describes. Nothing runs that file here; the checks under the preview do the same steps.
== file src/Coupon.jsx
import { useState } from 'react';

export default function Coupon() {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');

  function apply() {
    setMessage(code === 'SPRING' ? '10% off applied' : 'That is not a code we know');
  }

  return (
    <div>
      <input placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} />
      <div className="button" onClick={apply}>Apply</div>
      <p>{message}</p>
    </div>
  );
}
== lock src/Coupon.test.jsx
import { afterEach, expect, test } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Coupon from './Coupon.jsx';

afterEach(cleanup);

test('an unknown code is refused', async () => {
  const user = userEvent.setup();
  render(<Coupon />);
  await user.type(screen.getByLabelText('Discount code'), 'FREEBIKE');
  await user.click(screen.getByRole('button', { name: 'Apply' }));
  expect(screen.getByRole('alert')).toHaveTextContent('not a code');
});

test('a code typed in small letters, with a space, still works', async () => {
  const user = userEvent.setup();
  render(<Coupon />);
  await user.type(screen.getByLabelText('Discount code'), 'spring ');
  await user.keyboard('{Enter}');
  expect(screen.getByRole('status')).toHaveTextContent('10% off');
});
== lock src/App.jsx
import Coupon from './Coupon.jsx';

export default function App() {
  return <Coupon />;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Coupon.jsx
import { useState } from 'react';

export default function Coupon() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);

  function apply(e) {
    e.preventDefault();
    setResult(code.trim().toUpperCase() === 'SPRING' ? 'ok' : 'unknown');
  }

  return (
    <form onSubmit={apply}>
      <label>Discount code <input value={code} onChange={(e) => setCode(e.target.value)} /></label>
      <button>Apply</button>
      {result === 'ok' && <p role="status">10% off applied</p>}
      {result === 'unknown' && <p role="alert">That is not a code we know</p>}
    </form>
  );
}
== wrong src/Coupon.jsx | fixing the markup but not reading the second test
import { useState } from 'react';

export default function Coupon() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);

  function apply(e) {
    e.preventDefault();
    setResult(code === 'SPRING' ? 'ok' : 'unknown');
  }

  return (
    <form onSubmit={apply}>
      <label>Discount code <input value={code} onChange={(e) => setCode(e.target.value)} /></label>
      <button>Apply</button>
      {result === 'ok' && <p role="status">10% off applied</p>}
      {result === 'unknown' && <p role="alert">That is not a code we know</p>}
    </form>
  );
}
== tests
test('the box has a label and Apply is a button', () => {
  expect(screen.getByLabelText('Discount code')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Apply' })).toBeVisible();
});
test('an unknown code is refused', async () => {
  await user.type(screen.getByLabelText('Discount code'), 'FREEBIKE');
  await user.click(screen.getByRole('button', { name: 'Apply' }));
  expect(screen.getByRole('alert')).toHaveTextContent('not a code');
});
test('small letters and a space still work, with Enter', async () => {
  await user.type(screen.getByLabelText('Discount code'), 'spring ');
  await user.keyboard('{Enter}');
  expect(screen.getByRole('status')).toHaveTextContent('10% off');
});
== hint
`getByLabelText` needs a real `<label>`, `getByRole('button')` needs a `<button>`, and Enter submits a `<form>`.
== hint
Compare `code.trim().toUpperCase()`. The refusal needs `role="alert"` and the success `role="status"`.
== why
Each query that failed pointed at something real: a person using a keyboard or a screen reader couldn't have used this either.
@end

## Pick the cases that could break

A test is only as good as its inputs. Bugs gather at limits: the last free minute, the first paid one, the maximum.

@code js Catch three bugs
A late bike costs nothing up to and including 10 minutes. After that it's 2 for every started half hour, counted from the due time, never more than 20. Write `cases`, a list of `[minutesLate, expectedFee]` pairs, that the right code passes and each of three broken versions fails.
== starter
const cases = [
  [0, 0],
];
== solution
const cases = [
  [0, 0],
  [10, 0],
  [11, 2],
  [31, 4],
  [600, 20],
];
== tests
const right = (m) => (m <= 10 ? 0 : Math.min(20, Math.ceil(m / 30) * 2));
const passes = (fee) => cases.length > 0 && cases.every(([minutes, want]) => fee(minutes) === want);
check("your cases agree with the rules", passes(right), true);
check("catches a wrong grace limit", passes((m) => (m < 10 ? 0 : Math.min(20, Math.ceil(m / 30) * 2))), false);
check("catches rounding down", passes((m) => (m <= 10 ? 0 : Math.min(20, Math.floor(m / 30) * 2))), false);
check("catches a missing maximum", passes((m) => (m <= 10 ? 0 : Math.ceil(m / 30) * 2)), false);
== hint
Try the exact minute where "free" ends.
== hint
31 minutes has started a second half hour. And what about someone who's ten hours late?
== wrong
const cases = [
  [0, 0],
  [20, 2],
  [60, 4],
];
== why
Values in the middle of a range rarely find anything. Test each side of every limit.
@end

@sort Worth a test of its own?
== buckets
Test it
Leave it
== items
1 A refused payment shows a message and keeps the basket | Money, and a path you rarely click by hand.
2 The footer's year is inside a `span` | A detail of the markup that no one depends on.
1 A date range that crosses the end of a month | Limits are where the bugs are.
2 That `useState` was called with `0` | It checks how the code is written, not what it does.
1 A bug someone reported last week | A test stops it coming back.
== why
Test what would hurt if it broke. A number for how much code is covered doesn't tell you that.
@end

## Waiting

Most flaky tests, the ones that pass and fail with no code change, are about time. Follow one being repaired.

@walk jsx A test that passes only on a fast machine
Pressing **Book** sends a request, then shows "Booked".
== code
const user = userEvent.setup();
render(<Booking />);
await user.click(screen.getByRole('button', { name: 'Book' }));
expect(screen.getByText('Booked')).toBeInTheDocument();
expect(screen.queryByRole('alert')).toBeNull();
== step 2
| row screen: button Book
Arrange. The component is drawn into a pretend page.
== step 3
| row screen: button Book | "Sending"
Act. `await` waits for the press to be delivered. It doesn't wait for your server.
== step 4
| ask: The answer takes 50 ms. What does getByText do? :: throws at once | waits until the text appears
`getBy` looks once. The text isn't there yet, so the test fails, although the app is fine.
== step 4
| row screen: button Book | "Booked"
The repair is `expect(await screen.findByText('Booked'))`, which looks again and again until it's there or 1,000 ms have passed.
== step 5
This line now means something. Run it **before** the answer has arrived and there's no alert yet either way, so it could never fail. Check for absence only after you've waited for the thing that proves the work is done.
@end

A fixed pause such as "sleep 500 ms" is a worse repair: it stays flaky on a slow machine and makes every run slower.

Sometimes a test prints a warning that an update "was not wrapped in `act(...)`". `act` is React's way of saying "apply the updates this causes before moving on", and Testing Library already calls it for you inside `user` actions and `findBy`. The warning usually means that state changed after your test had stopped watching, so wait for the thing that change puts on screen.

## Fake the network, keep your components

Tests shouldn't call your real server. Replace the **network**, and leave your own components and hooks as they are, so the test still covers how they fit together. A library called **MSW** answers requests inside the test, so you can ask for failures on demand. You'd run this on your own machine:

```js
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
// plus render, screen, cleanup, the Vitest functions and Rides

const server = setupServer(
  http.get('/api/rides', () => HttpResponse.json([]))
);
beforeAll(() => server.listen());
afterEach(() => { server.resetHandlers(); cleanup(); });
afterAll(() => server.close());

test('says when the server fails', async () => {
  server.use(http.get('/api/rides', () => new HttpResponse(null, { status: 500 })));
  render(<Rides />);
  expect(await screen.findByRole('alert')).toBeVisible();
});
```

@web react Survive the bad days
The checks switch a practice server between three moods: normal, no rides and broken. Make the page show "No rides today", or a `role="alert"` on failure, and recover when **Refresh** works again.
== file src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [rides, setRides] = useState([]);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetch('/api/rides')
      .then((res) => res.json())
      .then((data) => { if (!ignore) setRides(data); });
    return () => { ignore = true; };
  }, [version]);

  return (
    <main>
      <h1>Today's rides</h1>
      <button onClick={() => setVersion(version + 1)}>Refresh</button>
      <ul>
        {Array.isArray(rides) && rides.map((r) => <li key={r.id}>{r.rider}</li>)}
      </ul>
    </main>
  );
}
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());
let mode = 'ok';

app.post('/practice/mode', (req, res) => {
  mode = req.body.mode;
  res.json({ mode });
});

app.get('/api/rides', (req, res) => {
  if (mode === 'error') return res.status(500).json({ error: 'down' });
  res.json(mode === 'empty' ? [] : [{ id: 1, rider: 'Noor' }, { id: 2, rider: 'Theo' }]);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [rides, setRides] = useState(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetch('/api/rides')
      .then((res) => {
        if (!res.ok) throw new Error('failed');
        return res.json();
      })
      .then((data) => { if (!ignore) { setRides(data); setFailed(false); } })
      .catch(() => { if (!ignore) setFailed(true); });
    return () => { ignore = true; };
  }, [version]);

  return (
    <main>
      <h1>Today's rides</h1>
      <button onClick={() => setVersion(version + 1)}>Refresh</button>
      {failed && <p role="alert">We couldn't load the rides.</p>}
      {!failed && rides?.length === 0 && <p>No rides today.</p>}
      {!failed && (
        <ul>
          {rides?.map((r) => <li key={r.id}>{r.rider}</li>)}
        </ul>
      )}
    </main>
  );
}
== wrong src/App.jsx | showing an error and never clearing it
import { useEffect, useState } from 'react';

export default function App() {
  const [rides, setRides] = useState(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetch('/api/rides')
      .then((res) => {
        if (!res.ok) throw new Error('failed');
        return res.json();
      })
      .then((data) => { if (!ignore) { setRides(data); } })
      .catch(() => { if (!ignore) setFailed(true); });
    return () => { ignore = true; };
  }, [version]);

  return (
    <main>
      <h1>Today's rides</h1>
      <button onClick={() => setVersion(version + 1)}>Refresh</button>
      {failed && <p role="alert">We couldn't load the rides.</p>}
      {!failed && rides?.length === 0 && <p>No rides today.</p>}
      {!failed && (
        <ul>
          {rides?.map((r) => <li key={r.id}>{r.rider}</li>)}
        </ul>
      )}
    </main>
  );
}
== tests
const mood = async (mode) => {
  await api.post('/practice/mode', { mode });
  await user.click(screen.getByRole('button', { name: 'Refresh' }));
};
test('a normal day lists the riders', async () => {
  expect(await screen.findByText('Noor')).toBeVisible();
});
test('an empty day says so', async () => {
  await screen.findByText('Noor');
  await mood('empty');
  expect(await screen.findByText(/no rides today/i)).toBeVisible();
});
test('a failure shows an alert', async () => {
  await screen.findByText('Noor');
  await mood('error');
  expect(await screen.findByRole('alert')).toBeVisible();
});
test('a good refresh clears the alert', async () => {
  await screen.findByText('Noor');
  await mood('error');
  await screen.findByRole('alert');
  await mood('ok');
  expect(await screen.findByText('Noor')).toBeVisible();
  expect(screen.queryByRole('alert')).toBeNull();
});
== hint
Check `res.ok` and keep a `failed` flag. Start the list as `null`, so "not loaded yet" differs from "empty".
== hint
When a later request succeeds, set `failed` back to `false`.
== why
Failure and empty are states you rarely see while building, so a test is the cheapest way to see them.
@end

@quiz Which of these make a test fail now and then with no code change? Choose all.
+ It depends on today's date | Right. Fix the clock in the test.
+ It uses data left behind by an earlier test | Right. Each test should set up what it needs.
- It finds a button by its role and name | That's stable as long as the button behaves the same.
+ It calls a real service over the network | Right. Services are slow or down at times.

@end

## Hooks, reducers and whole journeys

A reducer is a plain function, so call it: give it a state and an action, and compare what comes back. A custom hook needs a component to run in, and `renderHook` makes one:

```js
const { result } = renderHook(() => useToggle());
act(() => result.current[1]());
expect(result.current[0]).toBe(true);
```

Here you call `act` yourself, because you're changing state without going through `user`. Test a hook this way when many components share it. Otherwise test it through the component that uses it.

A **snapshot test** saves the drawn markup and fails whenever it differs.

@quiz A project snapshots every screen. A developer changes one margin class and 60 snapshots fail. What's the likely result over a few months?
+ People accept the new snapshots without reading them, so a real break slips through | Right. A check that fails for harmless changes teaches its readers to ignore it.
- The team learns to read 60 diffs carefully each time | It's possible for a week. Nothing about the diff says which line matters.
- Nothing, since snapshots only fail when behaviour changes | They compare markup, not behaviour. A renamed class fails them, and a broken click handler doesn't.
@end

Component tests can't show that the real server, router and browser work together. **Playwright** drives your running app in real browsers. Keep it for the few journeys that must never break, such as signing in and paying.


@open A password reset form takes an email address, sends it to the server and says "Check your inbox". Which tests would you write? List them by what a person sees.
== model
1. A valid address: after pressing the button, "Check your inbox" appears, and the request carried that address.
2. An address that isn't one: a message by the box, and no request is sent.
3. The server fails: an alert appears, what was typed is still there, and pressing again can succeed.
4. While it sends, pressing twice sends one request.

I'd find things by role and label, fake the server at the network, and leave styling and state variables alone.
== rubric
- Covers success and at least one failure from the server
- Covers input that should be refused before sending
- Describes what a person sees, not which state or function changes
- Includes a double press or another timing case
@end

## Checkpoint: four tests are failing

@web react The seed swap waiting list
A colleague wrote four tests in `App.test.jsx` and left. The page fails all of them. Change `App.jsx` until a person could do everything the tests describe. Nothing runs that file here. The checks under the preview do the same steps.
== file src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [names, setNames] = useState([]);
  const [name, setName] = useState('');

  useEffect(() => {
    let ignore = false;
    fetch('/api/list')
      .then((res) => res.json())
      .then((data) => { if (!ignore) setNames(data); });
    return () => { ignore = true; };
  }, []);

  function join() {
    fetch('/api/list', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setNames([...names, name]);
    setName('');
  }

  function remove(who) {
    setNames(names.filter((n) => n !== who));
  }

  return (
    <main>
      <h1>Seed swap</h1>
      <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
      <button onClick={join}>Join</button>
      <p>Waiting: {names.length}</p>
      {names.map((n) => (
        <div key={n}>
          {n} <button onClick={() => remove(n)}>x</button>
        </div>
      ))}
    </main>
  );
}
== lock src/App.test.jsx
import { afterEach, expect, test } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
// a fake server with the same rules as server.js is set up elsewhere

afterEach(cleanup);

async function open() {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText('Mira');
  return user;
}

test('a new name joins the list and the box empties', async () => {
  const user = await open();
  await user.type(screen.getByLabelText('Your name'), 'Dev{Enter}');
  const list = screen.getByRole('list', { name: 'Waiting list' });
  expect(await within(list).findByText('Dev')).toBeInTheDocument();
  expect(screen.getByLabelText('Your name')).toHaveValue('');
});

test('a refused name is explained and kept', async () => {
  const user = await open();
  await user.type(screen.getByLabelText('Your name'), 'Mira{Enter}');
  expect(await screen.findByRole('alert')).toHaveTextContent('already on the list');
  expect(screen.getByLabelText('Your name')).toHaveValue('Mira');
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
});

test('a person can be removed by name, for good', async () => {
  const user = await open();
  await user.click(screen.getByRole('button', { name: 'Remove Jonah' }));
  await waitFor(() => expect(screen.queryByText('Jonah')).not.toBeInTheDocument());
  cleanup();
  await open();
  expect(screen.queryByText('Jonah')).not.toBeInTheDocument();
});

test('the count is announced', async () => {
  const user = await open();
  const status = screen.getByRole('status');
  await user.click(screen.getByRole('button', { name: 'Remove Jonah' }));
  await waitFor(() => expect(status).toHaveTextContent('Waiting: 1'));
});
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());
let names = ['Mira', 'Jonah'];

app.get('/api/list', (req, res) => res.json(names));

app.post('/api/list', (req, res) => {
  const name = String(req.body.name ?? '').trim();
  if (names.includes(name)) return res.status(409).json({ error: name + ' is already on the list' });
  names = [...names, name];
  res.status(201).json(names);
});

app.delete('/api/list/:name', (req, res) => {
  names = names.filter((n) => n !== req.params.name);
  res.json(names);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [names, setNames] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    fetch('/api/list')
      .then((res) => res.json())
      .then((data) => { if (!ignore) setNames(data); });
    return () => { ignore = true; };
  }, []);

  async function join(e) {
    e.preventDefault();
    const res = await fetch('/api/list', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setError('');
    setNames(data);
    setName('');
  }

  async function remove(who) {
    const res = await fetch('/api/list/' + encodeURIComponent(who), { method: 'DELETE' });
    if (res.ok) setNames(await res.json());
  }

  return (
    <main>
      <h1>Seed swap</h1>
      <form onSubmit={join}>
        <label>
          Your name <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button>Join</button>
        {error && <p role="alert">{error}</p>}
      </form>
      <p role="status">Waiting: {names.length}</p>
      <ul aria-label="Waiting list">
        {names.map((n) => (
          <li key={n}>
            {n} <button aria-label={'Remove ' + n} onClick={() => remove(n)}>x</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
== wrong src/App.jsx | emptying the box before the server has answered
import { useEffect, useState } from 'react';

export default function App() {
  const [names, setNames] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    fetch('/api/list').then((res) => res.json()).then((data) => { if (!ignore) setNames(data); });
    return () => { ignore = true; };
  }, []);

  async function join(e) {
    e.preventDefault();
    setName('');
    const res = await fetch('/api/list', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setError('');
    setNames(data);
  }

  async function remove(who) {
    const res = await fetch('/api/list/' + encodeURIComponent(who), { method: 'DELETE' });
    if (res.ok) setNames(await res.json());
  }

  return (
    <main>
      <h1>Seed swap</h1>
      <form onSubmit={join}>
        <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <button>Join</button>
        {error && <p role="alert">{error}</p>}
      </form>
      <p role="status">Waiting: {names.length}</p>
      <ul aria-label="Waiting list">
        {names.map((n) => (<li key={n}>{n} <button aria-label={'Remove ' + n} onClick={() => remove(n)}>x</button></li>))}
      </ul>
    </main>
  );
}
== wrong src/App.jsx | removing from the screen and never telling the server
import { useEffect, useState } from 'react';

export default function App() {
  const [names, setNames] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    fetch('/api/list').then((res) => res.json()).then((data) => { if (!ignore) setNames(data); });
    return () => { ignore = true; };
  }, []);

  async function join(e) {
    e.preventDefault();
    const res = await fetch('/api/list', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setError('');
    setNames(data);
    setName('');
  }

  return (
    <main>
      <h1>Seed swap</h1>
      <form onSubmit={join}>
        <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <button>Join</button>
        {error && <p role="alert">{error}</p>}
      </form>
      <p role="status">Waiting: {names.length}</p>
      <ul aria-label="Waiting list">
        {names.map((n) => (<li key={n}>{n} <button aria-label={'Remove ' + n} onClick={() => setNames(names.filter((x) => x !== n))}>x</button></li>))}
      </ul>
    </main>
  );
}
== tests
const ready = () => screen.findByText('Mira');
const typeName = async (name) => { await user.type(screen.getByLabelText('Your name'), name + '{Enter}'); };
test('a new name joins the list and the box empties', async () => {
  await ready();
  await typeName('Dev');
  const list = screen.getByRole('list', { name: 'Waiting list' });
  expect(await within(list).findByText(/Dev/)).toBeVisible();
  await waitFor(() => expect(screen.getByLabelText('Your name')).toHaveValue(''));
});
test('a refused name is explained and kept', async () => {
  await ready();
  await typeName('Mira');
  expect(await screen.findByRole('alert')).toHaveTextContent('already on the list');
  expect(screen.getByLabelText('Your name')).toHaveValue('Mira');
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
});
test('a person can be removed by name, for good', async () => {
  await ready();
  await user.click(screen.getByRole('button', { name: 'Remove Jonah' }));
  await waitFor(() => expect(screen.queryByText(/Jonah/)).toBeNull());
  await waitFor(async () => expect((await api.get('/api/list')).data).toEqual(['Mira']));
});
test('the count is announced', async () => {
  await ready();
  const status = screen.getByRole('status');
  await user.click(screen.getByRole('button', { name: 'Remove Jonah' }));
  await waitFor(() => expect(status).toHaveTextContent('Waiting: 1'));
});
== hint
Read each query in the test as a demand: `getByLabelText` wants a label, `{Enter}` wants a form, `getByRole('list', { name })` wants a named list.
== hint
`aria-label={'Remove ' + n}` names the buttons, and `<p role="status">` announces the count.
== hint
Wait for the answer before changing anything. Check `res.ok`, show the server's `error` in a `role="alert"`, and send a `DELETE` to `/api/list/` plus the name.
== why
Every failing query was a real fault: no label, no Enter key, buttons all called "x", a refusal that looked like success and a removal the server never heard of. A test written from the person's side finds these without knowing anything about your state.
@end

@ask
? How many tests should a component have?
One for each thing a person relies on it for, plus the failures that matter. Three good ones beat twenty that repeat each other.
? Should I write tests first?
It works well for bugs: write the failing test, then fix. For a screen you're still designing, tests after are fine.
? What about code coverage?
It tells you which lines never ran during tests, which is a useful list to look through. A high number doesn't show that anything was checked.
@end

@card Which Testing Library query should you try first? :: <code>getByRole</code> with a name. It matches what people and screen readers perceive.
@card <code>getBy</code>, <code>queryBy</code>, <code>findBy</code>: which one waits, and which can say nothing is there? :: <code>findBy</code> waits. <code>queryBy</code> returns null when there's no match.
@card Where should test inputs sit? :: On both sides of every limit, and at the maximum and empty cases.
@card What should a component test replace with a fake? :: The network, not your own components or hooks.
