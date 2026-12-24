---
title: Server data
goal: Load and change data from a server without races, blank screens or stale lists.
min: 16
needs: react/effects, js/async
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

The fix belongs in the effect's clean-up, which runs when `id` changes. There you can cancel the old request with an `AbortController`, a built-in object whose `abort()` stops any `fetch` that was given its `signal`.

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
`fetch` only throws when no answer arrives. A 404 or 500 is still an answer, and the response object is always truthy. Check `res.ok`.
@end

## Every request has four endings

Loading, failed, empty, and here's your data. A screen that handles only the last one shows a blank space for the other three.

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

That's a lot of code for one list, and it still forgets everything when you leave. **TanStack Query** keeps answers in a cache, filed under a **query key**. It shows the cached answer at once and fetches a fresh one behind it.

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

Changing data is a **mutation**. After it succeeds, tell the cache which answers are now out of date with `invalidateQueries`, and it fetches them again.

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
  await user.click(screen.getByRole('button', { name: /add/i }));
  await user.click(screen.getByRole('button', { name: /add/i }));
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

@quiz With TanStack Query's default settings, cached data is considered stale at once. What does that mean on screen?
- It's deleted, so you see "Loading" on every visit | Stale data is kept and shown.
+ You see it straight away while a fresh copy is fetched behind it | Right. `staleTime`, 0 unless you change it, sets how long data counts as fresh. While it's fresh, no new request is made.
- It's never fetched again unless you call `refetch` | Opening the screen again or returning to the window also triggers a fetch.

@end

@ask
? Should I ever fetch in an effect again?
For one small, one-off request, yes. Once several screens share data, or you need retries and caching, use a library or your framework's data loading.
? My request is sent twice in development. Is that a bug?
`StrictMode` mounts, unmounts and mounts again to check your clean-up. Production runs it once. Don't remove `StrictMode` to hide it.
? Does this replace `useState`?
Only for data that lives on the server. What's typed in a box or which tab is open is still your own state.
@end

@card Why can an older request overwrite a newer one, and what stops it? :: Answers arrive in any order. Cancel or ignore the old one in the effect's clean-up.
@card When does `fetch` throw? :: Only when no response arrives, or it's cancelled. Check `res.ok` for 404 and 500.
@card In TanStack Query, what belongs in the query key? :: Everything the request depends on, so each different question has its own cache entry.
