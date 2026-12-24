---
kind: challenge
title: Delete with undo
pitch: Items vanish at once, can be brought back, and return by themselves if the server says no.
line: react
kit: react
level: 2
hours: 1
skills: optimistic updates, timers, rollback
needs: react/effects, react/server-data
stretch: Make sure a waiting deletion still happens if the person closes the tab; Pause the countdown while the pointer or keyboard focus is on the message, and say who that helps
---
Lena coordinates volunteers for a food bank and ticks through a task list all morning. "Stop asking me 'are you sure', let me delete straight away and take it back if I slip. And if a delete doesn't go through, tell me, because last week one stayed there for everyone else."

@start
== file src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetch('/api/tasks')
      .then((res) => res.json())
      .then(setTasks);
  }, []);

  function remove(task) {
    setTasks(tasks.filter((t) => t.id !== task.id));
  }

  return (
    <main>
      <h1>Today's tasks</h1>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <span>{task.title}</span>
            <button type="button" aria-label={`Delete ${task.title}`} onClick={() => remove(task)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
== file src/style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 32rem; margin: 0 auto; padding: 2rem 1rem 8rem; }
h1 { font-size: 1.5rem; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.6rem 0; border-bottom: 1px solid #d9d5ce; }
button { padding: 0.45rem 0.9rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; background: #fff; color: #1f2933; font: inherit; cursor: pointer; }
button:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 2px; }
.toasts { position: fixed; left: 1rem; right: 1rem; bottom: 1rem; display: grid; justify-items: center; gap: 0.5rem; }
.toast { display: flex; align-items: center; gap: 1rem; padding: 0.6rem 0.75rem 0.6rem 1rem; border-radius: 0.6rem; background: #243447; color: #fff; box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 0.2); }
.error { border-left: 4px solid #b23a3a; background: #fbeeee; padding: 0.75rem 1rem; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock server.js
import express from 'express';

const app = express();
let tasks = [
  { id: 1, title: 'Call the bakery' },
  { id: 2, title: 'Print the rota' },
  { id: 3, title: 'Check the fridge log' },
  { id: 4, title: 'Order crates' },
];

app.get('/api/tasks', (req, res) => res.json(tasks));

app.delete('/api/tasks/:id', (req, res) => {
  console.log('delete:' + req.params.id);
  setTimeout(() => {
    // The fridge log is required by the health inspector, so the server refuses.
    if (req.params.id === '3') return res.status(403).json({ message: 'Required task' });
    tasks = tasks.filter((t) => t.id !== Number(req.params.id));
    res.status(204).end();
  }, 100);
});

app.listen(3000);
@end

@milestone Delete now, send later
- **Delete** removes the task from the list at once, without asking.
- A message in an element with `role="status"` reads **Deleted Print the rota**, with a button named **Undo deleting Print the rota**. Each waiting deletion has its own message.
- Send `DELETE /api/tasks/:id` two seconds later, and not before. Real apps wait longer. Two is enough to test with.
- **Undo** puts the task back where it was, and nothing is sent.
- If the server refuses, the task returns to its place and a `role="alert"` says **Couldn't delete Check the fridge log**.
== tests
const titles = () => screen.queryAllByRole('button', { name: /^Delete / }).map((b) => (b.getAttribute('aria-label') ?? b.textContent).replace(/^Delete /, '').trim());
const said = () => screen.queryAllByRole('status').map((s) => s.textContent).join(' ').replace(/\s+/g, ' ');
const all = ['Call the bakery', 'Print the rota', 'Check the fridge log', 'Order crates'];
const ready = () => screen.findByRole('button', { name: 'Delete Order crates' });
const del = (t) => user.click(screen.getByRole('button', { name: `Delete ${t}` }));
const undo = (t) => screen.queryByRole('button', { name: `Undo deleting ${t}` });
const sent = () => logs().filter((l) => l.startsWith('delete:'));
const onServer = async () => (await api.get('/api/tasks')).data.map((t) => t.id);
test('a deleted task goes at once, with a message and Undo', async () => {
  await ready();
  await del('Print the rota');
  expect(screen.queryByRole('button', { name: 'Delete Print the rota' })).toBeNull();
  expect(said()).toContain('Deleted Print the rota');
  expect(undo('Print the rota')).toBeVisible();
  expect(sent(), 'Nothing should be sent yet').toEqual([]);
});
test('Undo puts it back in the same place and sends nothing', async () => {
  await ready();
  await del('Print the rota');
  await user.click(undo('Print the rota'));
  expect(titles()).toEqual(all);
  expect(undo('Print the rota')).toBeNull();
  await wait(2600);
  expect(sent()).toEqual([]);
  expect(await onServer()).toEqual([1, 2, 3, 4]);
});
test('after two seconds it is deleted on the server', async () => {
  await ready();
  await del('Print the rota');
  await wait(1200);
  expect(sent(), 'Too early. Give the person time to undo').toEqual([]);
  await waitFor(() => expect(sent()).toEqual(['delete:2']), { timeout: 2500 });
  await wait(300);
  expect(await onServer()).toEqual([1, 3, 4]);
  expect(undo('Print the rota')).toBeNull();
  expect(titles()).toEqual(['Call the bakery', 'Check the fridge log', 'Order crates']);
});
test('two deletions in a row are both sent', async () => {
  await ready();
  await del('Call the bakery');
  await del('Order crates');
  await wait(2800);
  expect(sent().sort()).toEqual(['delete:1', 'delete:4']);
  expect(await onServer()).toEqual([2, 3]);
});
test('undoing one leaves the other deleted', async () => {
  await ready();
  await del('Call the bakery');
  await del('Order crates');
  await user.click(undo('Call the bakery'));
  await wait(2800);
  expect(sent()).toEqual(['delete:4']);
  expect(titles()).toEqual(['Call the bakery', 'Print the rota', 'Check the fridge log']);
});
test('a refused deletion comes back and says why', async () => {
  await ready();
  await del('Check the fridge log');
  const alert = await screen.findByRole('alert', {}, { timeout: 3500 });
  expect(alert).toHaveTextContent(/Couldn.t delete Check the fridge log/);
  expect(titles()).toEqual(all);
});
== hint
Don't remove the task from `tasks` when Delete is pressed. Keep a separate list of the ones waiting, and hide those while rendering. Undo and rollback then only take an id off that list.
== hint
Each deletion needs its own timer. Store them in a `Map` in a ref, keyed by task id, and `clearTimeout` the right one on Undo.
== hint
After the wait, send the request and check `res.ok`. On success, filter the task out of `tasks`. Either way, remove it from the waiting list. Use `setTasks((old) => ...)`, since two seconds have passed.
== solve src/App.jsx
import { useEffect, useRef, useState } from 'react';

const WAIT = 2000;

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [waiting, setWaiting] = useState([]); // ids hidden from the list
  const [undoable, setUndoable] = useState([]); // tasks not sent yet
  const [error, setError] = useState('');
  const timers = useRef(new Map());

  useEffect(() => {
    fetch('/api/tasks')
      .then((res) => res.json())
      .then(setTasks);
  }, []);

  const drop = (id) => setUndoable((list) => list.filter((t) => t.id !== id));
  const show = (id) => setWaiting((ids) => ids.filter((x) => x !== id));

  function remove(task) {
    setError('');
    setWaiting((ids) => [...ids, task.id]);
    setUndoable((list) => [...list, task]);
    timers.current.set(task.id, setTimeout(() => send(task), WAIT));
  }

  async function send(task) {
    drop(task.id);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Delete answered ${res.status}`);
      setTasks((old) => old.filter((t) => t.id !== task.id));
    } catch {
      setError(`Couldn't delete ${task.title}. It's back in your list.`);
    }
    show(task.id);
  }

  function undo(task) {
    clearTimeout(timers.current.get(task.id));
    drop(task.id);
    show(task.id);
  }

  return (
    <main>
      <h1>Today's tasks</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <ul>
        {tasks.filter((t) => !waiting.includes(t.id)).map((task) => (
          <li key={task.id}>
            <span>{task.title}</span>
            <button type="button" aria-label={`Delete ${task.title}`} onClick={() => remove(task)}>Delete</button>
          </li>
        ))}
      </ul>
      <div className="toasts" role="status">
        {undoable.map((task) => (
          <div className="toast" key={task.id}>
            <span>Deleted {task.title}</span>
            <button type="button" aria-label={`Undo deleting ${task.title}`} onClick={() => undo(task)}>Undo</button>
          </div>
        ))}
      </div>
    </main>
  );
}
== wrong src/App.jsx | sharing one timer, so a second delete cancels the first and it is never sent
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [waiting, setWaiting] = useState([]);
  const [error, setError] = useState('');
  const timer = useRef(null);
  useEffect(() => { fetch('/api/tasks').then((r) => r.json()).then(setTasks); }, []);
  const show = (id) => setWaiting((l) => l.filter((t) => t.id !== id));
  function remove(task) {
    setWaiting((l) => [...l, task]);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const res = await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
      if (res.ok) setTasks((old) => old.filter((t) => t.id !== task.id));
      else setError(`Couldn't delete ${task.title}`);
      show(task.id);
    }, 2000);
  }
  return (
    <main>
      {error && <p role="alert">{error}</p>}
      <ul>{tasks.filter((t) => !waiting.some((w) => w.id === t.id)).map((t) => <li key={t.id}><span>{t.title}</span><button aria-label={`Delete ${t.title}`} onClick={() => remove(t)}>Delete</button></li>)}</ul>
      <div role="status">{waiting.map((t) => <div key={t.id}>Deleted {t.title} <button aria-label={`Undo deleting ${t.title}`} onClick={() => { clearTimeout(timer.current); show(t.id); }}>Undo</button></div>)}</div>
    </main>
  );
}
== wrong src/App.jsx | assuming the server agrees, so a refused delete disappears from this screen only
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [waiting, setWaiting] = useState([]);
  const timers = useRef(new Map());
  useEffect(() => { fetch('/api/tasks').then((r) => r.json()).then(setTasks); }, []);
  const show = (id) => setWaiting((l) => l.filter((t) => t.id !== id));
  function remove(task) {
    setWaiting((l) => [...l, task]);
    timers.current.set(task.id, setTimeout(() => {
      fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
      setTasks((old) => old.filter((t) => t.id !== task.id));
      show(task.id);
    }, 2000));
  }
  return (
    <main>
      <ul>{tasks.filter((t) => !waiting.some((w) => w.id === t.id)).map((t) => <li key={t.id}><span>{t.title}</span><button aria-label={`Delete ${t.title}`} onClick={() => remove(t)}>Delete</button></li>)}</ul>
      <div role="status">{waiting.map((t) => <div key={t.id}>Deleted {t.title} <button aria-label={`Undo deleting ${t.title}`} onClick={() => { clearTimeout(timers.current.get(t.id)); show(t.id); }}>Undo</button></div>)}</div>
    </main>
  );
}
== why
This is optimistic updating with the lid off. The interviewer wants the screen, the pending work and the server kept apart. Hiding an item is reversible for free. Deleting it from your state and re-inserting it later means remembering where it was, and goes wrong when two are in flight. They'll also ask what happens if the tab closes during those two seconds. Know your answer: the task survives, which is the safer way to fail, and `fetch` with `keepalive` on `pagehide` can change that. A message that disappears is hard to reach for some people, so say you'd offer longer, or pause it on focus.
@end
