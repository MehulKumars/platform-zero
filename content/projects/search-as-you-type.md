---
kind: challenge
title: Search as you type
pitch: A search box that waits for you to pause, drops stale answers and says what is going on.
line: react
kit: react
level: 2
hours: 1
skills: effects, fetch, debouncing
needs: react/effects, react/server-data
stretch: Put the search words in the address so a result page can be shared; Move the logic into a useSearch hook, or swap in TanStack Query and say what you no longer need to write
---
Sofia manages a homeware shop and uses the stock search while a customer waits at the till. "It hits the server on every letter, and sometimes the results for 'la' land after the results for 'lamp' and replace them. And when the wifi drops it shows nothing, so we tell people we don't stock things we do."

@start
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [query, setQuery] = useState('');

  return (
    <main>
      <h1>Stock search</h1>
      <label htmlFor="q">Search products</label>
      <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
    </main>
  );
}
== file src/style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 30rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.5rem; }
label { display: block; font-weight: 600; margin-bottom: 0.25rem; }
input { box-sizing: border-box; width: 100%; padding: 0.6rem 0.75rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; font: inherit; }
input:focus-visible, button:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 1px; }
.status { min-height: 1.5em; color: #52606d; }
ul { list-style: none; padding: 0; margin: 0; }
li { padding: 0.6rem 0; border-bottom: 1px solid #d9d5ce; }
.error { border-left: 4px solid #b23a3a; background: #fbeeee; padding: 0.75rem 1rem; }
button { padding: 0.45rem 0.9rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; background: #fff; color: inherit; font: inherit; cursor: pointer; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock server.js
import express from 'express';

const app = express();
const products = ['Desk lamp', 'Floor lamp', 'Lamp shade', 'Lantern', 'Oak chair', 'Oak table', 'Wool blanket', 'Clay mug', 'Linen apron', 'Wall clock'];

app.get('/api/search', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  console.log('search:' + q);
  // Some searches are much slower than others, as on a real server.
  setTimeout(() => {
    if (q === 'error') return res.status(500).json({ message: 'The stock system is down' });
    res.json({ results: products.filter((name) => name.toLowerCase().includes(q)) });
  }, q === 'la' ? 900 : 120);
});

app.listen(3000);
@end

@milestone Search without the mess
`GET /api/search?q=lamp` answers `{ results: ['Desk lamp', ...] }`. The server is locked. It logs every search to the console.

- Send a request 300 ms after the last key, not on every letter. An empty box sends nothing and shows no results.
- When the words change, cancel the request that is still on its way.
- Show the results as a list, one item per product.
- An element with `role="status"`, always on the page, reads **Searching…** while waiting. With no matches it reads **No products match "xyz"**, using the words searched for.
- If the request fails, show an element with `role="alert"` containing **Something went wrong** and a button **Try again**. A 500 answer counts as failing.
== tests
const box = () => screen.getByRole('searchbox', { name: 'Search products' });
const names = () => screen.queryAllByRole('listitem').map((li) => li.textContent.trim());
const searches = () => logs().filter((l) => l.startsWith('search:'));
const has = (...want) => waitFor(() => expect(names()).toEqual(want));
test('one request for a whole word, not one per letter', async () => {
  await user.type(box(), 'lamp');
  await has('Desk lamp', 'Floor lamp', 'Lamp shade');
  expect(searches()).toEqual(['search:lamp']);
});
test('it says it is searching while it waits', async () => {
  network.slow(600);
  await user.type(box(), 'oak');
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Searching'));
  await has('Oak chair', 'Oak table');
  expect(screen.getByRole('status')).not.toHaveTextContent('Searching');
});
test('a slow old answer never replaces a newer one', async () => {
  const real = window.fetch;
  const signals = [];
  window.fetch = (input, init) => { signals.push(init?.signal ?? input.signal); return real(input, init); };
  await user.type(box(), 'la');
  await waitFor(() => expect(signals.length, 'Nothing was searched').toBeGreaterThan(0), { timeout: 4000 });
  await user.type(box(), 'mp');
  await wait(1200);
  expect(names()).toEqual(['Desk lamp', 'Floor lamp', 'Lamp shade']);
  expect(signals[0]?.aborted, 'The request for "la" should have been cancelled').toBe(true);
  expect(screen.queryByRole('alert'), 'Cancelling is not an error').toBeNull();
});
test('no matches is said in words', async () => {
  await user.type(box(), 'piano');
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/No products match .piano./));
  expect(names()).toEqual([]);
});
test('clearing the box clears the results and asks nothing', async () => {
  await user.type(box(), 'mug');
  await has('Clay mug');
  await user.clear(box());
  await wait(500);
  expect(names()).toEqual([]);
  expect(searches()).toEqual(['search:mug']);
});
test('a server error is shown as an error, not as no results', async () => {
  await user.type(box(), 'error');
  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent('Something went wrong');
  expect(screen.getByRole('status')).not.toHaveTextContent('No products match');
});
test('Try again repeats the search after the connection returns', async () => {
  network.offline(true);
  await user.type(box(), 'lantern');
  await screen.findByRole('alert');
  network.offline(false);
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  await has('Lantern');
  expect(screen.queryByRole('alert')).toBeNull();
});
== hint
One effect that depends on the words can do it all: start a 300 ms timer, and in the cleanup clear the timer.
== hint
Make an `AbortController` in the same effect, pass `signal` to `fetch`, and abort in the cleanup. In the `catch`, ignore errors named `AbortError`.
== hint
Keep one state value with a `status` of idle, loading, done or error. `fetch` doesn't throw on a 500, so check `res.ok`. For retry, add a counter to the effect's dependencies.
== solve src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState({ status: 'idle' });
  const words = query.trim();

  useEffect(() => {
    if (!words) {
      setSearch({ status: 'idle' });
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearch({ status: 'loading' });
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(words)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Search answered ${res.status}`);
        const { results } = await res.json();
        setSearch({ status: 'done', results, words });
      } catch (error) {
        if (error.name !== 'AbortError') setSearch({ status: 'error' });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [words, attempt]);

  let message = '';
  if (search.status === 'loading') message = 'Searching…';
  if (search.status === 'done') {
    const n = search.results.length;
    message = n === 0 ? `No products match "${search.words}"` : `${n} ${n === 1 ? 'product' : 'products'}`;
  }

  return (
    <main>
      <h1>Stock search</h1>
      <label htmlFor="q">Search products</label>
      <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p className="status" role="status">{message}</p>
      {search.status === 'error' && (
        <div className="error" role="alert">
          <p>Something went wrong. Check the connection.</p>
          <button type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button>
        </div>
      )}
      {search.status === 'done' && search.results.length > 0 && (
        <ul>{search.results.map((name) => <li key={name}>{name}</li>)}</ul>
      )}
    </main>
  );
}
== wrong src/App.jsx | debouncing but not cancelling, so a slow old answer lands on top of a newer one
import { useEffect, useState } from 'react';

export default function App() {
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState({ status: 'idle' });
  const words = query.trim();
  useEffect(() => {
    if (!words) return setSearch({ status: 'idle' });
    const timer = setTimeout(async () => {
      setSearch({ status: 'loading' });
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(words)}`);
        if (!res.ok) throw new Error('bad');
        const { results } = await res.json();
        setSearch({ status: 'done', results, words });
      } catch {
        setSearch({ status: 'error' });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [words, attempt]);
  return (
    <main>
      <h1>Stock search</h1>
      <label htmlFor="q">Search products</label>
      <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p role="status">{search.status === 'loading' ? 'Searching…' : search.results?.length === 0 ? `No products match "${search.words}"` : ''}</p>
      {search.status === 'error' && <div role="alert">Something went wrong <button onClick={() => setAttempt(attempt + 1)}>Try again</button></div>}
      <ul>{search.results?.map((name) => <li key={name}>{name}</li>)}</ul>
    </main>
  );
}
== wrong src/App.jsx | trusting fetch to throw on a 500, so a broken server looks like an empty shelf
import { useEffect, useState } from 'react';

export default function App() {
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState({ status: 'idle' });
  const words = query.trim();
  useEffect(() => {
    if (!words) return setSearch({ status: 'idle' });
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearch({ status: 'loading' });
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(words)}`, { signal: controller.signal });
        const { results = [] } = await res.json();
        setSearch({ status: 'done', results, words });
      } catch (error) {
        if (error.name !== 'AbortError') setSearch({ status: 'error' });
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [words, attempt]);
  return (
    <main>
      <h1>Stock search</h1>
      <label htmlFor="q">Search products</label>
      <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p role="status">{search.status === 'loading' ? 'Searching…' : search.results?.length === 0 ? `No products match "${search.words}"` : ''}</p>
      {search.status === 'error' && <div role="alert">Something went wrong <button onClick={() => setAttempt(attempt + 1)}>Try again</button></div>}
      <ul>{search.results?.map((name) => <li key={name}>{name}</li>)}</ul>
    </main>
  );
}
== why
The first thing an interviewer listens for is that debouncing and cancelling solve different problems. The delay saves requests. It does nothing about two that are already flying, and those can land in either order. Then they count your states: nothing typed, waiting, results, no results, failed. Most weak answers show the same blank space for the last two, which is Sofia's complaint about the wifi.
@end
