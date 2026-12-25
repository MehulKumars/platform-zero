---
title: Server data
goal: Load and change data from a server without races, blank screens or stale lists.
min: 30
needs: react/effects, react/no-effect, js/async
---
A vet's front desk clicks **Biscuit**, changes their mind and clicks **Mango**. Biscuit's record is large and arrives slowly.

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

The effect did what you asked. It sent a request for Biscuit, then a request for Mango, and each one calls `setPet` whenever its answer arrives. Nothing ties an answer to the question that's still being asked.

The fix goes in the effect's clean-up, which React runs when `id` changes, before it starts the effect again. There are two ways to use that moment. The first is to **ignore** the old answer:

```js
useEffect(() => {
  let ignore = false;
  fetch(`/api/pets/${id}`)
    .then((res) => res.json())
    .then((data) => { if (!ignore) setPet(data); });
  return () => { ignore = true; };
}, [id]);
```

Each run of the effect has its own `ignore` variable. The clean-up for Biscuit's run flips Biscuit's variable, so when Biscuit's answer lands late, it's thrown away. This works with any promise, including ones you can't cancel.

The second way is to **cancel** the request with an `AbortController`, a built-in object whose `abort()` stops any `fetch` that was given its `signal`. That also saves the download.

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

## Every request has four endings

A request can still be **loading**, it can have **failed**, it can succeed with **nothing** in it, or it can bring data. A screen that only handles the last one shows the same blank space for the other three, and the person at the desk can't tell an empty diary from a broken one.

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

## Requests that wait in a queue

Fetching in effects has a second cost. An effect runs after its component is on screen, so a child that only appears once its parent has data can't even start asking until then.

```jsx
function Patient({ id }) {
  const pet = usePet(id);          // fetches in an effect
  if (!pet) return <Spinner />;
  return <VetNotes petId={id} />;  // fetches in its own effect
}
```

This is called a **waterfall**: one request, then the next, then the next, each waiting for the one before, even when nothing forced them to.

@quiz The pet takes 300 ms to load and the notes take 300 ms. The notes only need the `id`, which `Patient` already has. When do the notes appear?
- After about 300 ms, because both requests leave together | They would if both started at once. `VetNotes` doesn't exist until the pet has arrived, so its effect hasn't run.
+ After about 600 ms, because the second request starts when the first ends | Right. Starting both in the parent, or loading data before the page renders, would halve the wait.
- After about 300 ms, because React starts child effects first | Child effects do run before parent effects, but only for children that are rendered. This one isn't yet.
@end

## A cache that knows its age

The code from the diary exercise is long, and it forgets everything when you leave the screen. **TanStack Query** is a library that keeps each answer in a **cache**, a store in memory, filed under a **query key** such as `['appointments', 'monday']`. When a component asks for a key that's already there, it gets the old answer at once, and the library fetches a new one behind it if the old one is out of date.

@why Why a cache, when useState already holds data
State you own, such as what's typed in a box, is correct by definition: nobody else can change it. Data from a server is a **copy**, and it starts going out of date the moment it arrives, because a colleague can book an appointment while you look at the list.

So a copy needs things that state doesn't: a name, so two components can share it; an age, so you know when to ask again; and a rule for throwing it away. Writing those by hand in every component is where stale lists come from. The price of the library is one more thing to learn, and data that can be old on screen for a moment while the new copy travels.
@end

@rule What TanStack Query does unless you say otherwise
| Setting | Default | Meaning |
|---|---|---|
| `staleTime` | 0 | How long an answer counts as **fresh**. Fresh data is used with no new request. |
| `gcTime` | 5 minutes | How long an answer that **nothing on screen is using** stays in the cache before it's deleted. |
| `refetchOnMount`, `refetchOnWindowFocus`, `refetchOnReconnect` | on | A **stale** query fetches again when a component starts using it, when you come back to the tab, or when the connection returns. |
| `retry` | 3 in the browser | A failed request is tried 3 more times, after 1, 2 and 4 seconds, before you see an error. |

`staleTime` is about **when to ask again**. `gcTime` (the "gc" is for garbage collection, clearing out what's unused) is about **when to forget**.
@end

The result of `useQuery` also has two flags that sound alike. `isPending` means **there's no data yet**. `isFetching` means **a request is in the air**, whether or not you already have something to show.

@walk text One afternoon in the cache
`staleTime` is 30 seconds here, and `gcTime` is the default.
== step
| row Cache:
| row Screen: Monday's list is opening
A component asks for `['appointments', 'monday']`. The cache is empty, so the screen has nothing: `isPending` is true and `isFetching` is true.
== step
| row Cache: monday (fresh)
| row Screen: Monday's list
The answer arrives and is filed under its key. Both flags are now false.
== step
| row Cache: monday (stale, unused) | tuesday (fresh)
| row Screen: Tuesday's list
A minute later you click Tuesday. It's a different key, so it starts its own entry, pending until it arrives. Monday is older than 30 seconds, so it's stale, and nothing is using it, so its 5 minute countdown to deletion is running.
== step
| ask: You click Monday again after two minutes. What do you see first? :: Monday's old list, at once | A loading message | An empty list
| row Cache: monday (stale, refetching) | tuesday (stale, unused)
| row Screen: Monday's old list
Monday's entry is still there. It's shown immediately, with `isPending` false. Because it's stale, a new request goes out, so `isFetching` is true.
== step
| row Cache: monday (fresh) | tuesday (stale, unused)
| row Screen: Monday's new list
The new answer replaces the old one and the screen updates. Tuesday stays in the cache until it has gone unused for 5 minutes, and then it's deleted.
@end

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

Don't copy what `useQuery` gives you into state. The copy is taken once, and the cache keeps moving without it.

@spot jsx A colleague's new booking reaches the cache, but this list never shows it. Which line is to blame?
== code
function Diary() {
  const { data = [] } = useQuery({ queryKey: ['today'], queryFn: getToday });  ~~ This data does change when a new answer arrives.
  const [items, setItems] = useState(data); //!!
  return (
    <ul>
      {items.map((a) => <li key={a.id}>{a.pet}</li>)}  ~~ Draws what it's given. The trouble is what it's given.
    </ul>
  );
}
== why
`useState` uses its argument on the first render only. At that moment `data` is the empty list, and `items` stays that way. Draw `data` itself. If you need a filtered or sorted version, work it out while rendering.
@end

## Changing data

A request that changes something on the server is a **mutation**. After it succeeds, you know some cached answers are now wrong. `invalidateQueries` marks them stale and fetches again the ones on screen.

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

For a tick box, waiting for the server before the tick appears feels broken. An **optimistic update** writes the expected result into the cache first, and puts the old value back if the server refuses. The order matters:

```js
useMutation({
  mutationFn: saveArrived,
  onMutate: async (change) => {                     // before the request
    await client.cancelQueries({ queryKey });       // 1. stop older answers landing on top
    const before = client.getQueryData(queryKey);   // 2. remember
    client.setQueryData(queryKey, (list) => /* a new, changed list */);  // 3. guess
    return { before };
  },
  onError: (error, change, saved) =>
    client.setQueryData(queryKey, saved.before),    // put it back
  onSettled: () => client.invalidateQueries({ queryKey }),  // ask what's true
});
```

`setQueryData` follows the same rule as state: return a new array and new objects, don't edit the old ones. Whatever `onMutate` returns is handed to `onError` as its third argument.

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

## Pages

A list with pages needs the page number in the key, `['patients', page]`. Each page is then a new entry with no data, so the screen would blank on every click. `placeholderData: keepPreviousData` shows the last page's data while the new one loads, and sets `isPlaceholderData` so you can dim it or disable a button. `client.prefetchQuery({ queryKey, queryFn })` goes further and fills an entry **before** anything asks for it.

@web react Turn the page without a wait
This patient list flashes "Loading" on every page. Keep the current names on screen while the next page travels, and fetch the following page ahead of time, so **Next** is instant once you've had a moment to read. **Next** must stop at the last page.
== file src/App.jsx
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getPatients } from './api.js';

export default function App() {
  const [page, setPage] = useState(1);
  const { data, isPending } = useQuery({
    queryKey: ['patients', page],
    queryFn: () => getPatients(page),
  });

  if (isPending) return <p role="status">Loading…</p>;
  return (
    <main>
      <ul>{data.names.map((n) => <li key={n}>{n}</li>)}</ul>
      <p>Page {page} of {data.pages}</p>
      <button onClick={() => setPage(page - 1)} disabled={page === 1}>Previous</button>
      <button onClick={() => setPage(page + 1)} disabled={page === data.pages}>Next</button>
    </main>
  );
}
== lock src/api.js
export async function getPatients(page) {
  const res = await fetch(`/api/patients?page=${page}`);
  if (!res.ok) throw new Error('Could not load');
  return res.json();
}
== lock server.js
import express from 'express';

const app = express();
const pages = [['Biscuit', 'Mango'], ['Olive', 'Pepper'], ['Waffle', 'Juniper']];

app.get('/api/patients', (req, res) => {
  const page = Number(req.query.page);
  setTimeout(() => res.json({ names: pages[page - 1] ?? [], pages: pages.length }), 400);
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
import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { getPatients } from './api.js';

const patientsQuery = (page) => ({
  queryKey: ['patients', page],
  queryFn: () => getPatients(page),
});

export default function App() {
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const { data, isPending, isPlaceholderData } = useQuery({
    ...patientsQuery(page),
    placeholderData: keepPreviousData,
  });
  const pages = data?.pages;

  useEffect(() => {
    if (page < pages) client.prefetchQuery(patientsQuery(page + 1));
  }, [client, page, pages]);

  if (isPending) return <p role="status">Loading…</p>;
  return (
    <main>
      <ul style={{ opacity: isPlaceholderData ? 0.5 : 1 }}>
        {data.names.map((n) => <li key={n}>{n}</li>)}
      </ul>
      <p>Page {page} of {data.pages}</p>
      <button onClick={() => setPage(page - 1)} disabled={page === 1}>Previous</button>
      <button onClick={() => setPage(page + 1)} disabled={page >= data.pages}>Next</button>
    </main>
  );
}
== wrong src/App.jsx | keeping the old page but fetching nothing ahead
import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getPatients } from './api.js';

export default function App() {
  const [page, setPage] = useState(1);
  const { data, isPending } = useQuery({
    queryKey: ['patients', page],
    queryFn: () => getPatients(page),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p role="status">Loading…</p>;
  return (
    <main>
      <ul>{data.names.map((n) => <li key={n}>{n}</li>)}</ul>
      <p>Page {page} of {data.pages}</p>
      <button onClick={() => setPage(page - 1)} disabled={page === 1}>Previous</button>
      <button onClick={() => setPage(page + 1)} disabled={page >= data.pages}>Next</button>
    </main>
  );
}
== wrong src/App.jsx | fetching ahead but still blanking the screen when you click early
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getPatients } from './api.js';

export default function App() {
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const { data, isPending } = useQuery({ queryKey: ['patients', page], queryFn: () => getPatients(page) });
  const pages = data?.pages;

  useEffect(() => {
    if (page < pages) {
      client.prefetchQuery({ queryKey: ['patients', page + 1], queryFn: () => getPatients(page + 1) });
    }
  }, [client, page, pages]);

  if (isPending) return <p role="status">Loading…</p>;
  return (
    <main>
      <ul>{data.names.map((n) => <li key={n}>{n}</li>)}</ul>
      <p>Page {page} of {data.pages}</p>
      <button onClick={() => setPage(page - 1)} disabled={page === 1}>Previous</button>
      <button onClick={() => setPage(page + 1)} disabled={page >= data.pages}>Next</button>
    </main>
  );
}
== tests
test('the old names stay while an unfetched page travels', async () => {
  network.slow(900);
  await screen.findByText('Biscuit');
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await wait(100);
  expect(screen.getByText('Biscuit')).toBeVisible();
  expect(await screen.findByText('Olive', undefined, { timeout: 3000 })).toBeVisible();
});
test('after a moment to read, the next page is instant', async () => {
  await screen.findByText('Biscuit');
  await wait(900);
  network.slow(2000);
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await wait(50);
  expect(screen.getByText('Olive')).toBeVisible();
});
test('Next stops at the last page', async () => {
  await screen.findByText('Biscuit');
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByText('Olive');
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByText('Waffle');
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
});
== hint
`keepPreviousData` comes from `@tanstack/react-query`. Pass it as `placeholderData`.
== hint
Prefetching is keeping an outside store in step with what's on screen, so it fits in an effect that depends on `page`.
== hint
The prefetch must use **exactly** the same key shape as the query, `['patients', page + 1]`, with a number. Only prefetch when `page < data.pages`.
== why
Writing the key and function once, in `patientsQuery`, means the prefetch and the query can't drift apart. If they use different keys, you pay for the request and still wait.
@end

@ask
? Should I ever fetch in an effect again?
For one small request on one screen, yes, with a clean-up. Once screens share data, or you need retries and caching, use a library or your framework's data loading.
? My request is sent twice in development. Is that a bug?
`StrictMode` runs effects, cleans them up and runs them again to test your clean-up. Production runs them once. Don't remove `StrictMode` to hide it.
? Does this replace `useState`?
Only for data that lives on the server. What's typed in a box or which tab is open is still your own state.
@end

@card Why can an older request overwrite a newer one, and what stops it? :: Answers arrive in any order. Ignore or cancel the old one in the effect's clean-up.
@card In TanStack Query, what's the difference between <code>staleTime</code> and <code>gcTime</code>? :: <code>staleTime</code> is how long data counts as fresh (default 0). <code>gcTime</code> is how long unused data is kept (default 5 minutes).
@card What are the steps of an optimistic cache update? :: Cancel running fetches, save the old value, write the guess, restore on error, invalidate when settled.
@card When does <code>fetch</code> throw? :: Only when no response arrives, or it's cancelled. Check <code>res.ok</code> for 404 and 500.
