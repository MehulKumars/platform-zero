---
title: Server data
goal: Load and change data from a server without races, blank screens or stale lists.
min: 20
v: 2
needs: react/effects, react/no-effect, js/async
---
A vet's front desk clicks **Biscuit**, changes their mind and clicks **Mango**. Biscuit's record is large and arrives slowly. The person ends up reading the wrong patient's notes.

The demo has a small server, `server.js`, made with `express()` and started with `.listen(3000)`. You don't need to change it.

@demo react Two quick clicks
Press Biscuit, then Mango straight after, and wait a second. Whose record is showing?
== file src/App.jsx
import { useEffect, useState } from 'react';

function Record({ id }) {
  const [pet, setPet] = useState(null);

  useEffect(() => {
    fetch(`/api/pets/${id}`)
      .then((res) => res.json())
      .then(setPet);
  }, [id]);

  if (!pet) return <p>Choose a patient.</p>;
  return (
    <article>
      <h2>{pet.name}</h2>
      <p>{pet.note}</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  return (
    <main>
      <button onClick={() => setId(1)}>Biscuit</button>
      <button onClick={() => setId(2)}>Mango</button>
      {id && <Record id={id} />}
    </main>
  );
}
== lock server.js
import express from 'express';

const app = express();
const pets = {
  1: { name: 'Biscuit', note: 'Vaccination due in March.', delay: 800 },
  2: { name: 'Mango', note: 'Allergic to penicillin.', delay: 100 },
};

app.get('/api/pets/:id', (req, res) => {
  const { delay, ...pet } = pets[req.params.id];
  setTimeout(() => res.json(pet), delay);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the slow answer overwrites the newer one', async () => {
  await user.click(screen.getByRole('button', { name: 'Biscuit' }));
  await user.click(screen.getByRole('button', { name: 'Mango' }));
  await wait(1200);
  expect(screen.getByRole('heading')).toHaveTextContent('Biscuit');
});
== why
Both requests were sent, and whichever answers last wins. This is a **race**. On a fast office network you may never see it, and on a phone in a car park you will.
@end

@flow What happened
== between The screen | The server
== steps
1 > 2 give me Biscuit (slow)
1 > 2 give me Mango (quick)
2 > 1 here's Mango
2 > 1 here's Biscuit
1 . draws whatever arrived last: Biscuit
@end

Nothing ties an answer to the question that's still being asked. This is called a **race**, and on a fast office network you may never see it.

@word ~race, races :: Two tasks finishing in an order you didn't plan for, so the result depends on luck, as when an old answer lands after a new one.

## Only the latest answer counts

An effect's clean-up runs when `id` changes, before the effect starts again. That's the moment to deal with the old request. There are two ways.

### Ignore the old answer

@anatomy js A flag for each run
useEffect(() => {
  let ignore = false;
  load(id).then((pet) => { if (!ignore) setPet(pet); });
  return () => { ignore = true; };
}, [id]);
== part let ignore = false :: One per run | Every run of the effect gets its own flag.
== part if (!ignore) :: The guard | A late answer is thrown away.
== part ignore = true :: Clean-up | Flips the flag of the run that's being replaced.
@end

This works with any promise, including ones you can't cancel.

### Or cancel the request

An `AbortController` is a built-in object. Its `abort()` stops every `fetch` that was given its `signal`, so you save the download too.

@web react Only the latest answer counts
Make the record match the last button pressed. Cancelling makes `fetch` throw an `AbortError`, which is expected, so don't let it surface as a crash.
== file src/App.jsx
import { useEffect, useState } from 'react';

function Record({ id }) {
  const [pet, setPet] = useState(null);

  useEffect(() => {
    fetch(`/api/pets/${id}`)
      .then((res) => res.json())
      .then(setPet);
  }, [id]);

  if (!pet) return <p>Choose a patient.</p>;
  return (
    <article>
      <h2>{pet.name}</h2>
      <p>{pet.note}</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  return (
    <main>
      <button onClick={() => setId(1)}>Biscuit</button>
      <button onClick={() => setId(2)}>Mango</button>
      {id && <Record id={id} />}
    </main>
  );
}
== lock server.js
import express from 'express';

const app = express();
const pets = {
  1: { name: 'Biscuit', note: 'Vaccination due in March.', delay: 800 },
  2: { name: 'Mango', note: 'Allergic to penicillin.', delay: 100 },
};

app.get('/api/pets/:id', (req, res) => {
  const { delay, ...pet } = pets[req.params.id];
  setTimeout(() => res.json(pet), delay);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useEffect, useState } from 'react';

function Record({ id }) {
  const [pet, setPet] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/pets/${id}`, { signal: controller.signal })
      .then((res) => res.json())
      .then(setPet)
      .catch((error) => {
        if (error.name !== 'AbortError') throw error;
      });
    return () => controller.abort();
  }, [id]);

  if (!pet) return <p>Choose a patient.</p>;
  return (
    <article>
      <h2>{pet.name}</h2>
      <p>{pet.note}</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(null);
  return (
    <main>
      <button onClick={() => setId(1)}>Biscuit</button>
      <button onClick={() => setId(2)}>Mango</button>
      {id && <Record id={id} />}
    </main>
  );
}
== wrong src/App.jsx | making one controller for the whole file, which stays aborted for good
import { useEffect, useState } from 'react';

const controller = new AbortController();

function Record({ id }) {
  const [pet, setPet] = useState(null);

  useEffect(() => {
    fetch(`/api/pets/${id}`, { signal: controller.signal })
      .then((res) => res.json())
      .then(setPet)
      .catch(() => {});
    return () => controller.abort();
  }, [id]);

  return pet ? <h2>{pet.name}</h2> : <p>Choose a patient.</p>;
}

export default function App() {
  const [id, setId] = useState(null);
  return (
    <main>
      <button onClick={() => setId(1)}>Biscuit</button>
      <button onClick={() => setId(2)}>Mango</button>
      {id && <Record id={id} />}
    </main>
  );
}
== tests
test('one click shows that patient', async () => {
  await user.click(screen.getByRole('button', { name: 'Mango' }));
  expect(await screen.findByRole('heading', { name: 'Mango' })).toBeVisible();
});
test('the last click wins, however slow the first answer is', async () => {
  await user.click(screen.getByRole('button', { name: 'Biscuit' }));
  await user.click(screen.getByRole('button', { name: 'Mango' }));
  await wait(1200);
  expect(screen.getByRole('heading')).toHaveTextContent('Mango');
});
== hint
Make `const controller = new AbortController()` inside the effect, pass `{ signal: controller.signal }` to `fetch`, and return `() => controller.abort()`.
== hint
Add a `.catch` that ignores errors whose `name` is `'AbortError'`.
== why
When `id` changes, React cleans up the old effect before running the new one. The old request is dropped, so it can't overwrite anything. The same clean-up covers the double run of effects that `StrictMode` does in development.
@end

## Every request ends four ways

A request can still be **loading**, it can have **failed**, it can succeed with **nothing** in it, or it can bring data. A screen that only draws the last one shows the same blank space for the other three.

@pic One request, four screens
<svg viewBox="0 0 460 190">
  <rect class="main" x="160" y="10" width="140" height="40" rx="8"/>
  <text x="230" y="36">request</text>
  <rect class="box" x="10" y="110" width="100" height="46" rx="8"/>
  <text x="60" y="139">loading</text>
  <rect class="bad" x="122" y="110" width="100" height="46" rx="8"/>
  <text x="172" y="139">failed</text>
  <rect class="box" x="236" y="110" width="100" height="46" rx="8"/>
  <text x="286" y="139">empty</text>
  <rect class="good" x="350" y="110" width="100" height="46" rx="8"/>
  <text x="400" y="139">data</text>
  <path d="M230 50L60 110M230 50L172 110M230 50L286 110M230 50L400 110"/>
  <text class="soft" x="172" y="180">Try again</text>
  <text class="soft" x="286" y="180">No visits</text>
</svg>
== alt
From one request come four possible screens: loading, failed with a Try again button, empty with a short message, and data.
@end

### A failure that looks like success

`fetch` only throws when **no** answer arrives. A 404 or a 500 is still an answer. Check `res.ok`, which is `true` for statuses from 200 to 299, and keep the failure in state with something like `setError()`.

@spot jsx The server answers with status 500. Which line lets it through as if it had worked?
== code
async function loadDiary(day) {
  try {
    const res = await fetch(`/api/appointments?day=${day}`);  ~~ Waits for the answer to arrive. Nothing wrong.
    if (res) { //!!
      setItems(await res.json());  ~~ Fine, once you know the answer is a good one.
    }
  } catch (error) {  ~~ Catches a lost connection, which does make fetch throw.
    setError(error);
  }
}
== why
`fetch` only throws when no answer arrives. A 404 or 500 is still an answer, and the response object is always truthy. Check `res.ok`, which is `true` for statuses from 200 to 299.
@end

@web react Say what's happening
Show a loading message with `role="status"`, "No appointments" for an empty day, and on failure a `role="alert"` with a **Try again** button. A new day must never show the old day's list. Wednesday fails the first time.
== file src/App.jsx
import { useEffect, useState } from 'react';

function Day({ day }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch(`/api/appointments?day=${day}`)
      .then((res) => res.json())
      .then(setItems);
  }, [day]);

  return (
    <ul>
      {items.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
    </ul>
  );
}

const DAYS = ['monday', 'tuesday', 'wednesday'];

export default function App() {
  const [day, setDay] = useState('monday');
  return (
    <main>
      {DAYS.map((d) => (
        <button key={d} aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>
      ))}
      <Day day={day} />
    </main>
  );
}
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const days = {
  monday: [{ id: 1, pet: 'Biscuit', time: '09:00' }, { id: 2, pet: 'Mango', time: '10:30' }],
  tuesday: [],
  wednesday: [{ id: 3, pet: 'Olive', time: '14:00' }],
};
let wednesdayFails = true;

app.get('/api/appointments', (req, res) => {
  const { day } = req.query;
  setTimeout(() => {
    if (day === 'wednesday' && wednesdayFails) {
      wednesdayFails = false;
      return res.status(500).json({ error: 'The diary is busy' });
    }
    res.json(days[day]);
  }, 200);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useEffect, useState } from 'react';

function Day({ day }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const request = day + ':' + attempt;

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/appointments?day=${day}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Server said ${res.status}`);
        return res.json();
      })
      .then((items) => setResult({ request, items }))
      .catch((error) => {
        if (error.name !== 'AbortError') setResult({ request, error });
      });
    return () => controller.abort();
  }, [day, request]);

  if (result?.request !== request) return <p role="status">Loading…</p>;
  if (result.error) {
    return (
      <div role="alert">
        <p>We couldn't load this day.</p>
        <button onClick={() => setAttempt(attempt + 1)}>Try again</button>
      </div>
    );
  }
  if (result.items.length === 0) return <p>No appointments.</p>;
  return (
    <ul>
      {result.items.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
    </ul>
  );
}

const DAYS = ['monday', 'tuesday', 'wednesday'];

export default function App() {
  const [day, setDay] = useState('monday');
  return (
    <main>
      {DAYS.map((d) => (
        <button key={d} aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>
      ))}
      <Day day={day} />
    </main>
  );
}
== wrong src/App.jsx | using an empty list to mean "still loading"
import { useEffect, useState } from 'react';

function Day({ day }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch(`/api/appointments?day=${day}`)
      .then((res) => res.json())
      .then(setItems);
  }, [day]);

  if (items.length === 0) return <p role="status">Loading…</p>;
  return (
    <ul>
      {items.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
    </ul>
  );
}

const DAYS = ['monday', 'tuesday', 'wednesday'];

export default function App() {
  const [day, setDay] = useState('monday');
  return (
    <main>
      {DAYS.map((d) => (
        <button key={d} aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>
      ))}
      <Day day={day} />
    </main>
  );
}
== tests
test('shows that it is loading', async () => {
  network.slow(300);
  await user.click(screen.getByRole('button', { name: 'tuesday' }));
  expect(screen.getByRole('status')).toBeVisible();
  expect(screen.queryByText(/Biscuit/)).toBeNull();
});
test('an empty day says so', async () => {
  await user.click(screen.getByRole('button', { name: 'tuesday' }));
  expect(await screen.findByText(/no appointments/i)).toBeVisible();
});
test('a failed day can be tried again', async () => {
  await user.click(screen.getByRole('button', { name: 'wednesday' }));
  expect(await screen.findByRole('alert')).toBeVisible();
  await user.click(screen.getByRole('button', { name: /try again/i }));
  expect(await screen.findByText(/Olive/)).toBeVisible();
});
== hint
Store the answer together with the question: `{ request: day, items }`. If the stored `request` isn't the one you want now, you're still loading.
== hint
Throw when `!res.ok`, and catch it. To retry, keep an `attempt` number in state and include it in the request and the effect's dependencies.
== why
Keeping the question next to the answer means there's no separate `loading` flag to forget to reset.
@end

## A cache that knows its age

Your diary code is long, and it forgets everything when you leave the screen. It also **queues**: a child that appears only after its parent has data can't start asking until then.

@flow Waterfall: one request after another
== between Parent effect | Child effect | Server
== steps
1 > 3 get the pet
3 > 1 pet (300 ms)
1 . only now does the child appear
2 > 3 get the notes
3 > 2 notes (300 ms more)
@end

That's called a **waterfall**. Starting both requests in the parent, or loading data before the page draws, would halve the wait.

@word waterfall, waterfalls :: Requests that run one after another, each waiting for the one before, even when nothing forced them to.

### A library keeps the answers

**TanStack Query**, a library, keeps each answer in a **cache**, a store in memory, filed under a **query key** such as `['appointments', 'monday']`. A component asking for a key that's already there gets the old answer at once. Then the library fetches a new one if the old one is out of date.

@word ~cache, cached :: A store of answers you already have, so the same question doesn't have to be asked again.
@word ~query, queries :: In TanStack Query, one question to the server together with its cached answer.
@word query key, query keys :: The label an answer is filed under in the cache, such as `['appointments', 'monday']`.

@walk text One afternoon in the cache
`useQuery`, the library's hook, hands you two flags. `isPending` means there's no data yet. `isFetching` means a request is in the air. Here an answer counts as **fresh** for 30 seconds.
== step
| row Cache:
| row Screen: Monday's list is opening
A component asks for Monday. The cache is empty, so `isPending` is true and `isFetching` is true.
== step
| row Cache: monday (fresh)
| row Screen: Monday's list
The answer arrives and is filed under its key. Both flags are now false.
== step
| row Cache: monday (stale, unused) | tuesday (fresh)
| row Screen: Tuesday's list
A minute later you click Tuesday, a different key. Monday is older than 30 seconds, so it's **stale**. Nothing is using it, so its 5 minute countdown to deletion runs.
== step
| ask: You click Monday again after two minutes. What do you see first? :: Monday's old list, at once | A loading message | An empty list
| row Cache: monday (stale, refetching) | tuesday (stale, unused)
| row Screen: Monday's old list
Monday is still there, so it shows at once with `isPending` false. It's stale, so a new request goes out and `isFetching` is true.
== step
| row Cache: monday (fresh) | tuesday (stale, unused)
| row Screen: Monday's new list
The new answer replaces the old one. Tuesday is deleted once it has gone unused for 5 minutes.
@end

@word ~stale :: Old enough that it should be fetched again, though it can still be shown in the meantime.

@rule What TanStack Query does unless you say otherwise
| Setting | Default | Meaning |
|---|---|---|
| `staleTime` | 0 | How long an answer stays fresh, with no new request. |
| `gcTime` | 5 minutes | How long an unused answer is kept before it's deleted. |
| `refetchOnMount`, `refetchOnWindowFocus`, `refetchOnReconnect` | on | A stale query fetches again when a component starts using it, when you return to the tab, or when the connection returns. |
| `retry` | 3 in the browser | A failure is tried 3 more times, after 1, 2 and 4 seconds. |

`staleTime` is **when to ask again**. `gcTime` ("gc" is garbage collection) is **when to forget**.
@end

In code, the hook is `useQuery({ queryKey, queryFn })`, and `main.jsx` wraps the app in a `QueryClientProvider` that holds the cache.

@web react Let the cache remember
Replace the effect with `useQuery`. The provider is already set up in `main.jsx`, with retries off so failures show at once. Include `day` in the query key.
== file src/App.jsx
import { useEffect, useState } from 'react';

function Day({ day }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const request = day + ':' + attempt;

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/appointments?day=${day}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Server said ${res.status}`);
        return res.json();
      })
      .then((items) => setResult({ request, items }))
      .catch((error) => {
        if (error.name !== 'AbortError') setResult({ request, error });
      });
    return () => controller.abort();
  }, [day, request]);

  if (result?.request !== request) return <p role="status">Loading…</p>;
  if (result.error) {
    return (
      <div role="alert">
        <p>We couldn't load this day.</p>
        <button onClick={() => setAttempt(attempt + 1)}>Try again</button>
      </div>
    );
  }
  if (result.items.length === 0) return <p>No appointments.</p>;
  return (
    <ul>
      {result.items.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
    </ul>
  );
}

const DAYS = ['monday', 'tuesday', 'wednesday'];

export default function App() {
  const [day, setDay] = useState('monday');
  return (
    <main>
      {DAYS.map((d) => (
        <button key={d} aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>
      ))}
      <Day day={day} />
    </main>
  );
}
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const days = {
  monday: [{ id: 1, pet: 'Biscuit', time: '09:00' }, { id: 2, pet: 'Mango', time: '10:30' }],
  tuesday: [],
  wednesday: [{ id: 3, pet: 'Olive', time: '14:00' }],
};
let wednesdayFails = true;

app.get('/api/appointments', (req, res) => {
  const { day } = req.query;
  setTimeout(() => {
    if (day === 'wednesday' && wednesdayFails) {
      wednesdayFails = false;
      return res.status(500).json({ error: 'The diary is busy' });
    }
    res.json(days[day]);
  }, 200);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.jsx';

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <App />
  </QueryClientProvider>
);
== solve src/App.jsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

async function getDay(day, signal) {
  const res = await fetch(`/api/appointments?day=${day}`, { signal });
  if (!res.ok) throw new Error(`Server said ${res.status}`);
  return res.json();
}

function Day({ day }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['appointments', day],
    queryFn: ({ signal }) => getDay(day, signal),
  });

  if (isPending) return <p role="status">Loading…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load this day.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No appointments.</p>;
  return (
    <ul>
      {data.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
    </ul>
  );
}

const DAYS = ['monday', 'tuesday', 'wednesday'];

export default function App() {
  const [day, setDay] = useState('monday');
  return (
    <main>
      {DAYS.map((d) => (
        <button key={d} aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>
      ))}
      <Day day={day} />
    </main>
  );
}
== wrong src/App.jsx | leaving the day out of the query key, so every day shares one cache entry
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

async function getDay(day, signal) {
  const res = await fetch(`/api/appointments?day=${day}`, { signal });
  if (!res.ok) throw new Error(`Server said ${res.status}`);
  return res.json();
}

function Day({ day }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['appointments'],
    queryFn: ({ signal }) => getDay(day, signal),
  });

  if (isPending) return <p role="status">Loading…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load this day.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No appointments.</p>;
  return (
    <ul>
      {data.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
    </ul>
  );
}

const DAYS = ['monday', 'tuesday', 'wednesday'];

export default function App() {
  const [day, setDay] = useState('monday');
  return (
    <main>
      {DAYS.map((d) => (
        <button key={d} aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>
      ))}
      <Day day={day} />
    </main>
  );
}
== tests
test('each day shows its own list', async () => {
  expect(await screen.findByText(/Biscuit/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'tuesday' }));
  expect(await screen.findByText(/no appointments/i)).toBeVisible();
});
test('a day you have seen comes back at once', async () => {
  await screen.findByText(/Biscuit/);
  await user.click(screen.getByRole('button', { name: 'tuesday' }));
  await screen.findByText(/no appointments/i);
  network.slow(800);
  await user.click(screen.getByRole('button', { name: 'monday' }));
  expect(screen.getByText(/Biscuit/)).toBeVisible();
});
test('a failed day can still be tried again', async () => {
  await user.click(screen.getByRole('button', { name: 'wednesday' }));
  await screen.findByRole('alert');
  await user.click(screen.getByRole('button', { name: /try again/i }));
  expect(await screen.findByText(/Olive/)).toBeVisible();
});
== hint
`useQuery({ queryKey: ['appointments', day], queryFn: ... })` gives you `data`, `isPending`, `isError` and `refetch`.
== hint
`queryFn` must return a promise of the data, and throw on failure. It receives `{ signal }`, which you can pass to `fetch`.
== why
The key is the cache's filing label. Anything the request depends on goes in it.
@end

Draw `data` straight from the query. Copy it into `useState` and the copy is taken once, so a colleague's new booking never reaches your screen.

@why Why a cache, when useState already holds data
State you own, such as text in a box, is correct by definition. Server data is a **copy**, and it starts going out of date the moment it arrives, because a colleague can book while you look.

So a copy needs a name, so two components can share it, an age, and a rule for throwing it away. Writing those by hand in every component is where stale lists come from.
@end

## Changing data

A request that changes something on the server is a **mutation**. After it succeeds, some cached answers are now wrong. `invalidateQueries` marks them stale and fetches again the ones on screen.

@word ~mutation, mutations :: A request that changes data on the server, such as adding a booking.

@flow Saving, then asking again
== between Screen | Cache | Server
== steps
1 > 3 send the new booking
3 > 1 saved
1 > 2 your "today" answers are wrong now
2 > 3 get today again
3 > 2 the new list
2 > 1 redraw
@end

### In code

`useQueryClient()` gives you the cache. `useMutation({ mutationFn, onSuccess })` gives an object with `.mutate()` and `isPending`. Call `.mutate()` from your submit handler.

@web react Add an appointment
The new booking is saved, but the list doesn't change until you reload. Use `useMutation`. Disable the button while saving, and clear the box after success.
== file src/App.jsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

async function getToday() {
  const res = await fetch('/api/appointments');
  if (!res.ok) throw new Error('Could not load');
  return res.json();
}

async function addAppointment(pet) {
  const res = await fetch('/api/appointments', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pet }),
  });
  if (!res.ok) throw new Error('Could not save');
  return res.json();
}

export default function App() {
  const [pet, setPet] = useState('');
  const { data = [] } = useQuery({ queryKey: ['today'], queryFn: getToday });

  function submit(e) {
    e.preventDefault();
    addAppointment(pet);
    setPet('');
  }

  return (
    <main>
      <form onSubmit={submit}>
        <label>
          Pet <input value={pet} onChange={(e) => setPet(e.target.value)} />
        </label>
        <button>Add at 16:00</button>
      </form>
      <ul>
        {data.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
      </ul>
    </main>
  );
}
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const days = {
  monday: [{ id: 1, pet: 'Biscuit', time: '09:00' }, { id: 2, pet: 'Mango', time: '10:30' }],
  tuesday: [],
  wednesday: [{ id: 3, pet: 'Olive', time: '14:00' }],
};

app.get('/api/appointments', (req, res) => {
  setTimeout(() => res.json(days.monday), 100);
});

app.post('/api/appointments', (req, res) => {
  setTimeout(() => {
    const item = { id: days.monday.length + 10, pet: req.body.pet, time: '16:00' };
    days.monday.push(item);
    res.status(201).json(item);
  }, 100);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.jsx';

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <App />
  </QueryClientProvider>
);
== solve src/App.jsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

async function getToday() {
  const res = await fetch('/api/appointments');
  if (!res.ok) throw new Error('Could not load');
  return res.json();
}

async function addAppointment(pet) {
  const res = await fetch('/api/appointments', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pet }),
  });
  if (!res.ok) throw new Error('Could not save');
  return res.json();
}

export default function App() {
  const [pet, setPet] = useState('');
  const { data = [] } = useQuery({ queryKey: ['today'], queryFn: getToday });
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: addAppointment,
    onSuccess: () => {
      setPet('');
      return client.invalidateQueries({ queryKey: ['today'] });
    },
  });

  function submit(e) {
    e.preventDefault();
    if (pet.trim()) add.mutate(pet.trim());
  }

  return (
    <main>
      <form onSubmit={submit}>
        <label>
          Pet <input value={pet} onChange={(e) => setPet(e.target.value)} />
        </label>
        <button disabled={add.isPending}>Add at 16:00</button>
      </form>
      <ul>
        {data.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
      </ul>
    </main>
  );
}
== wrong src/App.jsx | saving without telling the cache that the list is out of date
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

async function getToday() {
  const res = await fetch('/api/appointments');
  if (!res.ok) throw new Error('Could not load');
  return res.json();
}

async function addAppointment(pet) {
  const res = await fetch('/api/appointments', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pet }),
  });
  if (!res.ok) throw new Error('Could not save');
  return res.json();
}

export default function App() {
  const [pet, setPet] = useState('');
  const { data = [] } = useQuery({ queryKey: ['today'], queryFn: getToday });
  const add = useMutation({ mutationFn: addAppointment, onSuccess: () => setPet('') });

  function submit(e) {
    e.preventDefault();
    if (pet.trim()) add.mutate(pet.trim());
  }

  return (
    <main>
      <form onSubmit={submit}>
        <label>
          Pet <input value={pet} onChange={(e) => setPet(e.target.value)} />
        </label>
        <button disabled={add.isPending}>Add at 16:00</button>
      </form>
      <ul>
        {data.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
      </ul>
    </main>
  );
}
== wrong src/App.jsx | leaving the button live, so an impatient second press books twice
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

async function getToday() {
  const res = await fetch('/api/appointments');
  if (!res.ok) throw new Error('Could not load');
  return res.json();
}

async function addAppointment(pet) {
  const res = await fetch('/api/appointments', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pet }),
  });
  if (!res.ok) throw new Error('Could not save');
  return res.json();
}

export default function App() {
  const [pet, setPet] = useState('');
  const { data = [] } = useQuery({ queryKey: ['today'], queryFn: getToday });
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: addAppointment,
    onSuccess: () => {
      setPet('');
      return client.invalidateQueries({ queryKey: ['today'] });
    },
  });

  function submit(e) {
    e.preventDefault();
    if (pet.trim()) add.mutate(pet.trim());
  }

  return (
    <main>
      <form onSubmit={submit}>
        <label>
          Pet <input value={pet} onChange={(e) => setPet(e.target.value)} />
        </label>
        <button>Add at 16:00</button>
      </form>
      <ul>
        {data.map((a) => <li key={a.id}>{a.time} {a.pet}</li>)}
      </ul>
    </main>
  );
}
== tests
test('the new booking appears in the list', async () => {
  await screen.findByText(/Biscuit/);
  await user.type(screen.getByLabelText('Pet'), 'Pepper');
  await user.click(screen.getByRole('button', { name: /add/i }));
  expect(await screen.findByText(/Pepper/)).toBeVisible();
  await waitFor(() => expect(screen.getByLabelText('Pet')).toHaveValue(''));
});
test('pressing twice while it saves books once', async () => {
  await screen.findByText(/Biscuit/);
  network.slow(300);
  await user.type(screen.getByLabelText('Pet'), 'Pepper');
  const button = screen.getByRole('button');
  await user.click(button);
  await user.click(button);
  await wait(1500);
  const all = await api.get('/api/appointments');
  expect(all.data.filter((a) => a.pet === 'Pepper')).toHaveLength(1);
});
== hint
`const add = useMutation({ mutationFn, onSuccess })`, then `add.mutate(pet)` in the submit handler and `disabled={add.isPending}` on the button.
== hint
In `onSuccess`, call `client.invalidateQueries({ queryKey: ['today'] })`, where `client` comes from `useQueryClient()`.
== why
You don't edit the list by hand. You say it's stale, and the server stays the one source of truth.
@end

### Show it before it's saved

For a tick box, waiting for the server feels broken. An **optimistic update** writes the expected result into the cache first, and puts the old value back if the server refuses.

@anatomy js The four moves, in order
useMutation({
  mutationFn: saveArrived,
  onMutate: async (change) => ({ before: guess(change) }),
  onError: (error, change, saved) => restore(saved.before),
  onSettled: () => client.invalidateQueries({ queryKey }),
});
== part onMutate :: Before | Guess the result, keep the old value.
== part onError :: Refused | Put the old value back.
== part saved :: The return | What `onMutate` returned.
== part onSettled :: Either way | Ask the server what's true.
@end

### Writing the guess

In `onMutate`, first `await client.cancelQueries({ queryKey })`, so an older answer can't land on top. Then keep `client.getQueryData(queryKey)`, and write with `client.setQueryData(queryKey, (list) => ...)`. As with state, return new arrays and objects.

@web react Tick them in at once
The "arrived" box should tick the moment it's clicked. The server is slow, and it refuses Olive. When it does, untick her box straight away and keep the message. A **Refresh** that's still on its way mustn't undo a tick.
== file src/App.jsx
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getVisits, saveArrived } from './api.js';

export default function App() {
  const client = useQueryClient();
  const { data = [], refetch } = useQuery({ queryKey: ['visits'], queryFn: getVisits });
  const save = useMutation({
    mutationFn: saveArrived,
    onSuccess: () => client.invalidateQueries({ queryKey: ['visits'] }),
  });

  return (
    <main>
      <button onClick={() => refetch()}>Refresh</button>
      <ul>
        {data.map((v) => (
          <li key={v.id}>
            <label>
              <input
                type="checkbox"
                checked={v.arrived}
                onChange={(e) => save.mutate({ id: v.id, arrived: e.target.checked })}
              />
              {v.pet}
            </label>
          </li>
        ))}
      </ul>
      {save.isError && <p role="alert">{save.error.message}</p>}
    </main>
  );
}
== lock src/api.js
export async function getVisits() {
  const res = await fetch('/api/visits');
  if (!res.ok) throw new Error('Could not load');
  return res.json();
}

export async function saveArrived({ id, arrived }) {
  const res = await fetch(`/api/visits/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ arrived }),
  });
  if (!res.ok) throw new Error('Not saved. Please check at the desk.');
  return res.json();
}
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const visits = [
  { id: 1, pet: 'Biscuit', arrived: false },
  { id: 2, pet: 'Mango', arrived: false },
  { id: 3, pet: 'Olive', arrived: false },
];

app.get('/api/visits', (req, res) => {
  setTimeout(() => res.json(visits), 500);
});

app.patch('/api/visits/:id', (req, res) => {
  setTimeout(() => {
    const visit = visits.find((v) => v.id === Number(req.params.id));
    if (visit.pet === 'Olive') return res.status(500).json({ error: 'Locked record' });
    visit.arrived = req.body.arrived;
    res.json(visit);
  }, 900);
});

app.listen(3000);
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.jsx';

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <App />
  </QueryClientProvider>
);
== solve src/App.jsx
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getVisits, saveArrived } from './api.js';

export default function App() {
  const client = useQueryClient();
  const { data = [], refetch } = useQuery({ queryKey: ['visits'], queryFn: getVisits });
  const save = useMutation({
    mutationFn: saveArrived,
    onMutate: async ({ id, arrived }) => {
      await client.cancelQueries({ queryKey: ['visits'] });
      const before = client.getQueryData(['visits']);
      client.setQueryData(['visits'], (list) =>
        list.map((v) => (v.id === id ? { ...v, arrived } : v))
      );
      return { before };
    },
    onError: (error, change, saved) => client.setQueryData(['visits'], saved.before),
    onSettled: () => client.invalidateQueries({ queryKey: ['visits'] }),
  });

  return (
    <main>
      <button onClick={() => refetch()}>Refresh</button>
      <ul>
        {data.map((v) => (
          <li key={v.id}>
            <label>
              <input
                type="checkbox"
                checked={v.arrived}
                onChange={(e) => save.mutate({ id: v.id, arrived: e.target.checked })}
              />
              {v.pet}
            </label>
          </li>
        ))}
      </ul>
      {save.isError && <p role="alert">{save.error.message}</p>}
    </main>
  );
}
== wrong src/App.jsx | guessing without stopping the refresh that is already on its way
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getVisits, saveArrived } from './api.js';

export default function App() {
  const client = useQueryClient();
  const { data = [], refetch } = useQuery({ queryKey: ['visits'], queryFn: getVisits });
  const save = useMutation({
    mutationFn: saveArrived,
    onMutate: ({ id, arrived }) => {
      const before = client.getQueryData(['visits']);
      client.setQueryData(['visits'], (list) =>
        list.map((v) => (v.id === id ? { ...v, arrived } : v))
      );
      return { before };
    },
    onError: (error, change, saved) => client.setQueryData(['visits'], saved.before),
    onSettled: () => client.invalidateQueries({ queryKey: ['visits'] }),
  });

  return (
    <main>
      <button onClick={() => refetch()}>Refresh</button>
      <ul>
        {data.map((v) => (
          <li key={v.id}>
            <label>
              <input type="checkbox" checked={v.arrived}
                onChange={(e) => save.mutate({ id: v.id, arrived: e.target.checked })} />
              {v.pet}
            </label>
          </li>
        ))}
      </ul>
      {save.isError && <p role="alert">{save.error.message}</p>}
    </main>
  );
}
== wrong src/App.jsx | never putting the old value back, and hoping the next fetch corrects it
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getVisits, saveArrived } from './api.js';

export default function App() {
  const client = useQueryClient();
  const { data = [], refetch } = useQuery({ queryKey: ['visits'], queryFn: getVisits });
  const save = useMutation({
    mutationFn: saveArrived,
    onMutate: async ({ id, arrived }) => {
      await client.cancelQueries({ queryKey: ['visits'] });
      client.setQueryData(['visits'], (list) =>
        list.map((v) => (v.id === id ? { ...v, arrived } : v))
      );
    },
    onSettled: () => client.invalidateQueries({ queryKey: ['visits'] }),
  });

  return (
    <main>
      <button onClick={() => refetch()}>Refresh</button>
      <ul>
        {data.map((v) => (
          <li key={v.id}>
            <label>
              <input type="checkbox" checked={v.arrived}
                onChange={(e) => save.mutate({ id: v.id, arrived: e.target.checked })} />
              {v.pet}
            </label>
          </li>
        ))}
      </ul>
      {save.isError && <p role="alert">{save.error.message}</p>}
    </main>
  );
}
== tests
test('the box ticks before the server answers', async () => {
  const box = await screen.findByRole('checkbox', { name: 'Biscuit' });
  await user.click(box);
  await wait(100);
  expect(box).toBeChecked();
  await wait(1700);
  expect(box).toBeChecked();
});
test('a refused tick is undone as soon as the server says no', async () => {
  const box = await screen.findByRole('checkbox', { name: 'Olive' });
  await user.click(box);
  await wait(100);
  expect(box).toBeChecked();
  await wait(1100);
  expect(box).not.toBeChecked();
  expect(await screen.findByRole('alert')).toHaveTextContent('Not saved');
});
test('a refresh that was already on its way does not undo the tick', async () => {
  const box = await screen.findByRole('checkbox', { name: 'Mango' });
  await user.click(screen.getByRole('button', { name: 'Refresh' }));
  await user.click(box);
  await wait(650);
  expect(box).toBeChecked();
});
== hint
Add `onMutate`, `onError` and `onSettled` in the shape shown above. The query key is `['visits']`.
== hint
In the updater, `map` over the list and copy only the visit whose `id` matches: `{ ...v, arrived }`.
== hint
The first line of `onMutate` is `await client.cancelQueries({ queryKey: ['visits'] })`. Return `{ before }` at the end, and give it back in `onError`.
== why
Each step covers one way of being wrong. Cancelling stops an older answer from overwriting the guess. The saved copy undoes a refused guess without waiting for another request. Invalidating at the end replaces the guess with what the server really holds.
@end

@deep Lists with pages
For paged lists, put the page number in the query key, and set `placeholderData: keepPreviousData` so the old page stays on screen while the next one loads. `client.prefetchQuery()` fetches the next page before anything asks for it.
@end

@ask
? Should I use TanStack Query in every app?
For one or two requests, an effect with `ignore` or abort is fine. Once several screens share data, or you need retries and refreshing, a library saves you writing a worse cache. Tools such as Next.js have their own data loading.
? How do you stop an old request from overwriting a new one?
Say that each effect run owns a flag or an `AbortController`, and the clean-up retires it. A library does this through the query key.
? `isPending` or `isFetching`?
`isPending` for "I have nothing to show", `isFetching` for a small "updating" mark beside data you're already showing.
@end

@card Why can an older request overwrite a newer one? :: Answers arrive in any order. The effect's clean-up must ignore or abort the old one.
@card When does <code>fetch</code> reject? :: Only when no answer arrives. A 404 or 500 resolves, so check <code>res.ok</code>.
@card <code>staleTime</code> or <code>gcTime</code>? :: <code>staleTime</code> is how long data counts as fresh. <code>gcTime</code> is how long unused data is kept.
@card What are the moves of an optimistic cache update? :: Cancel running fetches, save the old value, write the guess, restore on error, invalidate when settled.
@card What must a query key hold? :: Everything the request depends on.
