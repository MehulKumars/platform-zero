---
title: Tests
goal: Choose what to test, read a Testing Library test, and write ones that fail only when something is broken.
min: 16
needs: react/forms, react/server-data
---
A teammate renames a CSS class and forty tests fail, though the app works. The next week a checkout button breaks and every test passes. Both happen when tests check how code is built instead of what a person can do.

The usual tools for React are **Vitest**, which runs the tests, and **Testing Library**, which renders a component and finds things on it the way a person would.

@quiz A form has a button that says **Apply**. Which way of finding it is best?
- `container.querySelector('.btn-primary')` | It breaks when the styling changes, and still passes if the text is wrong.
+ `screen.getByRole('button', { name: 'Apply' })` | Right. It finds what a screen reader would announce, so it also fails when the button stops being a button.
- `screen.getByTestId('apply-button')` | It works, and tells you nothing about what people get. Keep test ids for things with no role or text.

@end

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

## Waiting, and faking the network

Screens change after a delay. `getBy` looks once and throws if nothing is there. `findBy` keeps looking for a while. `queryBy` returns `null`, for checking that something is absent.

@spot jsx This test passes on a fast laptop and fails now and then on the build server. Which line is at fault?
== code
test('a booking is confirmed', async () => {
  const user = userEvent.setup();  ~~ Set up before rendering, which is recommended.
  render(<Booking />);
  await user.type(screen.getByLabelText('Name'), 'Ana');  ~~ Awaited, so typing has finished.
  await user.click(screen.getByRole('button', { name: 'Book' }));  ~~ Also awaited.
  expect(screen.getByText('Booked')).toBeInTheDocument(); //!!
});
== why
The confirmation arrives after a request. `await screen.findByText('Booked')` waits for it. A fixed pause such as "sleep 500 ms" would stay flaky and make every run slower.
@end

Tests shouldn't call your real server. A library called **MSW** answers requests inside the test, so you can ask for failures on demand. You'd run this on your own machine:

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

@ask
? How many tests should a component have?
One for each thing a person relies on it for, plus the failures that matter. Three good ones beat twenty that repeat each other.
? What about tests in a real browser?
Playwright drives a whole app in real browsers. Use a few for the journeys that must never break, such as signing in and paying, and component tests for the variations.
? Should I write tests first?
It works well for bugs: write the failing test, then fix. For a screen you're still designing, tests after are fine.
@end

@card Which Testing Library query should you try first? :: `getByRole` with a name. It matches what people and screen readers perceive.
@card `getBy`, `queryBy`, `findBy`: which waits? :: `findBy`. `getBy` throws at once and `queryBy` returns null.
@card Where should test inputs sit? :: On both sides of every limit, and at the maximum and empty cases.
