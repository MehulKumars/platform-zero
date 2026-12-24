---
kind: challenge
title: Infinite feed
pitch: A feed that loads as you near the end, never repeats a post and recovers when a page fails.
line: react
kit: react
level: 3
hours: 1
skills: IntersectionObserver, pagination, error handling
needs: react/effects, react/server-data
stretch: Restore the scroll position after opening a post and coming back; Keep the page fast with ten thousand posts, and compare windowing with content-visibility
---
Amara runs the notice board for an allotment society. "Members read it on the bus, so it should keep loading as they go and not get stuck when the signal drops in the tunnel. Some of them can't scroll easily, so give them a button as well."

@start
== file src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch('/api/posts?page=1')
      .then((res) => res.json())
      .then((data) => setPosts(data.posts));
  }, []);

  return (
    <main>
      <h1>Notice board</h1>
      {posts.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.text}</p>
        </article>
      ))}
    </main>
  );
}
== file src/style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.6; margin: 0; }
main { max-width: 32rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.5rem; }
article { box-sizing: border-box; min-height: 14rem; padding: 1.25rem; margin-bottom: 1rem; background: #fff; border: 1px solid #d9d5ce; border-radius: 0.75rem; }
article h2 { margin: 0 0 0.5rem; font-size: 1.1rem; }
article p { margin: 0; color: #52606d; }
button { padding: 0.65rem 1rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; background: #fff; color: inherit; font: inherit; cursor: pointer; }
button:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 2px; }
button:disabled { opacity: 0.5; cursor: default; }
.error { border-left: 4px solid #b23a3a; background: #fbeeee; padding: 0.75rem 1rem; }
.end { min-height: 3rem; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock server.js
import express from 'express';

const app = express();
const topics = ['Water butts', 'Seed swap', 'Shed keys', 'Compost bays', 'Path repairs'];
const all = Array.from({ length: 20 }, (_, i) => ({
  id: 101 + i,
  title: `${topics[i % topics.length]}, notice ${i + 1}`,
  text: 'Details are pinned on the gate. Ask the committee if you have questions.',
}));
let failed = false;

app.get('/api/posts', (req, res) => {
  const page = Number(req.query.page) || 1;
  console.log('page:' + page);
  setTimeout(() => {
    // The third page fails the first time it is asked for.
    if (page === 3 && !failed) {
      failed = true;
      return res.status(500).json({ message: 'Try later' });
    }
    // New notices are posted while you read, so each page starts a little before the last one ended.
    const start = (page - 1) * 7;
    const posts = all.slice(start, start + 8);
    res.json({ posts, nextPage: start + 8 < all.length ? page + 1 : null });
  }, 150);
});

app.listen(3000);
@end

@milestone Load the rest
`GET /api/posts?page=1` answers `{ posts, nextPage }`, where `nextPage` is `null` after the last one. The server is locked.

- Load the next page when the reader gets near the end. A **Load more** button does the same.
- Pages overlap, so show each post once. Never ask for the same page twice at once.
- While loading, show **Loading posts…** in an element with `role="status"`.
- If a page fails, keep the posts already there and show a `role="alert"` with a **Try again** button. Don't retry on your own.
- After the last page, show **You're all caught up** and remove **Load more**.
== tests
const posts = () => screen.queryAllByRole('article');
const titles = () => posts().map((a) => within(a).getByRole('heading').textContent);
const asked = (n) => logs().filter((l) => l === `page:${n}`).length;
const loaded = (n) => waitFor(() => expect(posts().length).toBeGreaterThanOrEqual(n), { timeout: 3000 });
const more = () => screen.queryByRole('button', { name: 'Load more' });
const toEnd = async () => {
  for (let i = 0; i < 12 && !screen.queryByText(/You.re all caught up/); i++) {
    const retry = screen.queryByRole('button', { name: 'Try again' });
    const button = more();
    if (retry) await user.click(retry);
    else if (button && !button.disabled) await user.click(button);
    await wait(350);
  }
};
test('the first page arrives, and only that one', async () => {
  await loaded(8);
  await wait(300);
  expect(posts()).toHaveLength(8);
});
test('it says when it is loading', async () => {
  await loaded(8);
  await wait(100);
  network.slow(700);
  await user.click(await screen.findByRole('button', { name: 'Load more' }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Loading posts'));
  await loaded(15);
  expect(screen.queryByText(/Loading posts/)).toBeNull();
});
test('Load more adds the next page without repeats', async () => {
  await loaded(8);
  await user.click(await screen.findByRole('button', { name: 'Load more' }));
  await loaded(15);
  expect(new Set(titles()).size).toBe(titles().length);
  expect(posts()).toHaveLength(15);
});
test('scrolling near the end loads more by itself', async () => {
  await loaded(8);
  await wait(100);
  window.scrollTo(0, document.documentElement.scrollHeight);
  await loaded(15);
  expect(asked(2)).toBe(1);
});
test('pressing twice does not ask twice', async () => {
  await loaded(8);
  const button = await screen.findByRole('button', { name: 'Load more' });
  await user.dblClick(button);
  await loaded(15);
  await wait(300);
  expect(asked(2)).toBe(1);
});
test('a failed page keeps the posts and offers Try again', async () => {
  await loaded(8);
  await user.click(await screen.findByRole('button', { name: 'Load more' }));
  await loaded(15);
  window.scrollTo(0, document.documentElement.scrollHeight);
  await wait(100);
  if (!asked(3)) await user.click(more());
  const alert = await screen.findByRole('alert');
  expect(posts()).toHaveLength(15);
  await wait(600);
  expect(asked(3), 'A failed page should wait to be asked again').toBe(1);
  expect(alert).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  await loaded(20);
  expect(screen.queryByRole('alert')).toBeNull();
});
test('it reaches the end, with all 20 posts once each', async () => {
  await loaded(8);
  await toEnd();
  expect(screen.getByText(/You.re all caught up/)).toBeVisible();
  expect(posts()).toHaveLength(20);
  expect(new Set(titles()).size).toBe(20);
  expect(more()).toBeNull();
});
== hint
Write one `loadMore` function and give it to both the button and the observer. A ref that says "busy" stops the second call, because state updates too late for that.
== hint
When adding a page, keep only ids you don't have yet: build a `Set` from the old posts inside `setPosts((old) => ...)`.
== hint
Watch an empty `div` after the list with `IntersectionObserver` and a `rootMargin`. Only watch while nothing is loading or broken, and disconnect in the effect's cleanup. That also stops retry loops.
== solve src/App.jsx
import { useCallback, useEffect, useRef, useState } from 'react';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [next, setNext] = useState(1);
  const [status, setStatus] = useState('idle');
  const busy = useRef(false);
  const end = useRef(null);

  const loadMore = useCallback(async () => {
    if (busy.current || next === null) return;
    busy.current = true;
    setStatus('loading');
    try {
      const res = await fetch(`/api/posts?page=${next}`);
      if (!res.ok) throw new Error(`Posts answered ${res.status}`);
      const data = await res.json();
      setPosts((old) => {
        const seen = new Set(old.map((p) => p.id));
        return [...old, ...data.posts.filter((p) => !seen.has(p.id))];
      });
      setNext(data.nextPage);
      setStatus('idle');
    } catch {
      setStatus('error');
    } finally {
      busy.current = false;
    }
  }, [next]);

  useEffect(() => {
    if (status !== 'idle' || next === null || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMore(); },
      { rootMargin: '300px' },
    );
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [loadMore, status, next]);

  useEffect(() => {
    if (next === 1) loadMore();
  }, []);

  return (
    <main>
      <h1>Notice board</h1>
      {posts.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.text}</p>
        </article>
      ))}
      <div className="end" ref={end}>
        <p role="status">{status === 'loading' ? 'Loading posts…' : ''}</p>
        {status === 'error' && (
          <div className="error" role="alert">
            <p>Those posts didn't load.</p>
            <button type="button" onClick={loadMore}>Try again</button>
          </div>
        )}
        {next === null && <p>You're all caught up</p>}
        {next !== null && status !== 'error' && (
          <button type="button" disabled={status === 'loading'} onClick={loadMore}>Load more</button>
        )}
      </div>
    </main>
  );
}
== wrong src/App.jsx | adding each page as it comes, so the overlapping posts show twice
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [next, setNext] = useState(1);
  const [status, setStatus] = useState('idle');
  const busy = useRef(false);
  async function loadMore() {
    if (busy.current || next === null) return;
    busy.current = true;
    setStatus('loading');
    try {
      const res = await fetch(`/api/posts?page=${next}`);
      if (!res.ok) throw new Error('bad');
      const data = await res.json();
      setPosts((old) => [...old, ...data.posts]);
      setNext(data.nextPage);
      setStatus('idle');
    } catch { setStatus('error'); } finally { busy.current = false; }
  }
  useEffect(() => { loadMore(); }, []);
  return (
    <main>
      {posts.map((p, i) => <article key={i}><h2>{p.title}</h2><p>{p.text}</p></article>)}
      <p role="status">{status === 'loading' ? 'Loading posts…' : ''}</p>
      {status === 'error' && <div role="alert">Failed <button onClick={loadMore}>Try again</button></div>}
      {next === null && <p>You're all caught up</p>}
      {next !== null && status !== 'error' && <button disabled={status === 'loading'} onClick={loadMore}>Load more</button>}
    </main>
  );
}
== wrong src/App.jsx | a button and nothing else, so scrolling never loads anything
import { useEffect, useState } from 'react';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [next, setNext] = useState(1);
  const [status, setStatus] = useState('idle');
  async function loadMore() {
    setStatus('loading');
    try {
      const res = await fetch(`/api/posts?page=${next}`);
      if (!res.ok) throw new Error('bad');
      const data = await res.json();
      setPosts((old) => [...old, ...data.posts.filter((p) => !old.some((o) => o.id === p.id))]);
      setNext(data.nextPage);
      setStatus('idle');
    } catch { setStatus('error'); }
  }
  useEffect(() => { loadMore(); }, []);
  return (
    <main>
      {posts.map((p) => <article key={p.id}><h2>{p.title}</h2><p>{p.text}</p></article>)}
      <p role="status">{status === 'loading' ? 'Loading posts…' : ''}</p>
      {status === 'error' && <div role="alert">Failed <button onClick={loadMore}>Try again</button></div>}
      {next === null && <p>You're all caught up</p>}
      {next !== null && status !== 'error' && <button disabled={status === 'loading'} onClick={loadMore}>Load more</button>}
    </main>
  );
}
== why
The observer is the part candidates rehearse. The interview is about everything around it: two triggers that must not fetch the same page twice, a list that shifts under you while you read, and a failure that mustn't turn into a request loop. They'll ask why the busy flag is a ref, and what a cursor would fix that page numbers can't. The button is there for keyboard users, for anyone whose browser never fires the observer, and because an endless feed makes the footer unreachable.
@end
