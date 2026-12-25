---
kind: capstone
title: Repairs help desk
pitch: Tenants report repairs, a team answers, and the server makes sure nobody reads a neighbour's ticket.
line: api
kit: fullstack
level: 3
hours: 12
skills: sessions, authorisation, SQL, REST design, search and paging, server-sent events, access tests
needs: api/sessions, api/permissions, react/server-data
stretch: Slow down repeated wrong passwords for one email; Let a tenant reopen a closed ticket within seven days; Add an audit log of who closed what; Attach a photo to a ticket, and decide what you would refuse
---
Elm Court is a housing co-operative with 60 flats and one very patient repairs coordinator, Priya. Tenants report problems by text, on paper slips under her door, and once by singing in the stairwell. She wants one place: tenants open a ticket, the team answers, both see the conversation.

"Two things," she says. "A leak report has your name and when you're out. Neighbours must never see each other's tickets. And it has to hold up to real typing. One man pasted a whole email into the subject line, and someone will search for 100%."

You're building the whole thing: a React front end, a Hono server and a SQLite database. The database, its test accounts and 13 tickets are set up for you in `server/db.js`.

| Who | Email | Password |
|---|---|---|
| Maya, tenant | maya@example.com | maple-door-1 |
| Omar, tenant | omar@example.com | omar-door-2 |
| Priya, repairs team | priya@example.com | priya-desk-3 |

@start
== file server/auth.js
// Sessions live here. Give the other files a way to ask who is signed in.
export function authRoutes(app) {
}
== file server/tickets.js
export function ticketRoutes(app) {
}
== file server/events.js
export function eventRoutes(app) {
}
== file server/holes.js
export async function findHoles(send) {
  return [];
}
== file src/App.jsx
export default function App() {
  return (
    <main>
      <h1>Elm Court repairs</h1>
    </main>
  );
}
== file src/Login.jsx
export default function Login({ onSignIn }) {
  return null;
}
== file src/Tickets.jsx
export default function Tickets() {
  return null;
}
== file src/Ticket.jsx
export default function Ticket() {
  return null;
}
== lock server/index.js
import { Hono } from 'hono';
import { authRoutes } from './auth.js';
import { ticketRoutes } from './tickets.js';
import { eventRoutes } from './events.js';

const app = new Hono().basePath('/api');
authRoutes(app);
ticketRoutes(app);
eventRoutes(app);

export default app;
== lock server/db.js
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './passwords.js';

export const db = new DatabaseSync(':memory:');

db.exec(`
  create table users (id integer primary key, email text not null unique, name text not null,
    role text not null check (role in ('tenant', 'agent')), password_hash text not null);
  create table sessions (token text primary key, user_id integer not null references users(id), expires_at integer not null);
  create table tickets (id integer primary key, tenant_id integer not null references users(id), title text not null,
    status text not null default 'open' check (status in ('open', 'answered', 'closed')));
  create table messages (id integer primary key, ticket_id integer not null references tickets(id),
    author_id integer not null references users(id), body text not null);
`);

const addUser = db.prepare('insert into users (email, name, role, password_hash) values (?, ?, ?, ?)');
addUser.run('maya@example.com', 'Maya', 'tenant', hashPassword('maple-door-1'));
addUser.run('omar@example.com', 'Omar', 'tenant', hashPassword('omar-door-2'));
addUser.run('priya@example.com', 'Priya', 'agent', hashPassword('priya-desk-3'));

const titles = [
  [1, 'Kitchen tap is dripping'], [2, 'Heating stays off'], [1, 'Window latch is broken'],
  [2, 'Rent letter says 100% increase?'], [2, 'Boiler clicks 100 times at night'], [2, 'Bin store lock'],
  [2, 'Damp in the bathroom'], [2, 'Stair light out'], [2, 'Intercom is silent'], [2, 'Gutter overflowing'],
  [2, 'Loose floorboard'], [2, 'Fence panel down'], [2, 'Fridge smell from vent'],
];
for (const [tenant, title] of titles) {
  const id = db.prepare('insert into tickets (tenant_id, title) values (?, ?)').run(tenant, title).lastInsertRowid;
  db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(id, tenant, `${title}. Can someone have a look?`);
}
== lock server/passwords.js
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';

// The cost is turned far down so the preview stays quick. On a real server, leave the default.
const COST = { N: 1024 };

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 32, COST).toString('hex')}`;
}

export function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  return timingSafeEqual(scryptSync(password, salt, 32, COST), Buffer.from(hash, 'hex'));
}
== lock src/api.js
/** A small wrapper round fetch, so every screen handles answers the same way. */
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock src/style.css
/* Elm Court repairs: a bright job queue in elm green. Each ticket's edge and chip say where it stands. */
:root { color-scheme: light; --ink: #17231d; --muted: #546259; --bg: #eef3f0; --paper: #fff; --line: #dae2dd; --field: #76857c; --elm: #14573d; --elm-dark: #0d3f2c; --elm-soft: #e2f1e9; --new: #a8361b; --new-soft: #fdeae4; --wait: #1f549c; --wait-soft: #e5eefb; --done: #4f5d55; --done-soft: #e8ecea; --ease: 170ms cubic-bezier(0.3, 0.7, 0.3, 1); }
* { box-sizing: border-box; }
body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; color: var(--ink); background: var(--bg); }
h1, h2, p { margin: 0; }
h1 { font-size: 1.35rem; letter-spacing: -0.015em; }
h2 { font-size: 1.25rem; line-height: 1.3; overflow-wrap: anywhere; }
main { max-width: 74rem; margin: 0 auto; padding: 0 1rem 1.5rem; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; align-content: start; }

header { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 0.5rem 1rem; margin: 0 -1rem; padding: 0.65rem 1rem; background: var(--elm-dark); color: #fff; font-size: 0.9rem; box-shadow: 0 0 0 100vmax var(--elm-dark); clip-path: inset(0 -100vmax); }
header::before { content: 'Elm Court repairs'; margin-right: auto; font-size: 1.1rem; font-weight: 750; }
header button { background: transparent; border-color: #8fbba7; color: #fff; min-height: 2.25rem; }
header button:hover { background: #fff; color: var(--elm-dark); }
header :focus-visible { outline-color: #fff; }

form, .queue, .thread { background: var(--paper); border: 1px solid var(--line); border-radius: 0.8rem; min-width: 0; }
form { display: grid; gap: 0.75rem; padding: 1.1rem; }
label { display: grid; gap: 0.25rem; font-size: 0.875rem; font-weight: 600; }
input, textarea { font: inherit; font-size: 1rem; font-weight: 400; width: 100%; min-height: 2.75rem; padding: 0.55rem 0.75rem; border: 1px solid var(--field); border-radius: 0.5rem; background: var(--paper); color: inherit; transition: border-color var(--ease), box-shadow var(--ease); }
textarea { resize: vertical; }
input:hover, textarea:hover { border-color: var(--elm); }
button { font: inherit; font-weight: 600; min-height: 2.75rem; padding: 0.4rem 1rem; border: 1px solid var(--elm); border-radius: 0.5rem; background: var(--paper); color: var(--elm); cursor: pointer; transition: background-color var(--ease), border-color var(--ease), color var(--ease), box-shadow var(--ease); }
button:hover:enabled { background: var(--elm-soft); }
button[type="submit"] { background: var(--elm); color: #fff; justify-self: start; }
button[type="submit"]:hover { background: var(--elm-dark); box-shadow: 0 6px 14px -8px rgb(13 63 44 / 0.7); }
button:disabled { opacity: 0.45; cursor: default; }
:focus-visible { outline: 3px solid #b06a00; outline-offset: 2px; }
.error { color: #9c2414; background: var(--new-soft); padding: 0.55rem 0.8rem; border-radius: 0.5rem; font-weight: 600; }

/* Signing in. */
main:has(input[type="password"]) { max-width: 24rem; padding-top: 12vh; }
main:has(input[type="password"]) h1 { font-size: 1.75rem; color: var(--elm-dark); }
main:has(input[type="password"]) form { border-top: 4px solid var(--elm); }
main:has(input[type="password"]) button { justify-self: stretch; }

/* The queue. */
.queue { display: flex; flex-direction: column; overflow: hidden; }
.queue > h1 { padding: 0.9rem 1rem 0.25rem; }
.queue > label { padding: 0.25rem 1rem 0.75rem; border-bottom: 1px solid var(--line); }
.queue > p { padding: 1rem; color: var(--muted); }
.queue > .row { justify-content: center; padding: 0.6rem 0.5rem; border-top: 1px solid var(--line); gap: 0.5rem; flex-wrap: nowrap; }
.queue > .row p { padding: 0; color: var(--muted); font-size: 0.875rem; text-align: center; }
.queue > .row button { min-height: 2.25rem; font-size: 0.875rem; padding: 0.25rem 0.6rem; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
li { padding: 0.6rem 0.85rem; background: var(--paper); border: 1px solid var(--line); border-radius: 0.6rem; overflow-wrap: anywhere; }
.row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; }

.queue ul { display: block; flex: 1; min-height: 0; overflow-y: auto; }
.queue li { position: relative; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-start; gap: 0.1rem 0.6rem; padding: 0.45rem 1rem 0.55rem; border: 0; border-bottom: 1px solid var(--line); border-left: 4px solid transparent; border-radius: 0; font-size: 0.85rem; color: var(--muted); transition: background-color var(--ease), border-color var(--ease); }
.queue li:last-child { border-bottom: 0; }
.queue li:hover { background: #f4f8f5; }
.queue li:has([data-status="open"]) { border-left-color: var(--new); }
.queue li:has([data-status="answered"]) { border-left-color: var(--wait); }
.queue li:has([aria-current]) { background: var(--elm-soft); }
.queue li > strong, .queue li > button { flex: 0 0 100%; min-height: 1.75rem; padding: 0; border: 0; background: none; box-shadow: none; text-align: left; font-size: 1rem; font-weight: 650; color: var(--ink); overflow-wrap: anywhere; }
.queue li > button:hover:enabled { background: none; }
.queue li > button::after { content: ''; position: absolute; inset: 0; }
.queue li > button:focus-visible { outline: none; }
.queue li > button:focus-visible::after { outline: 3px solid #b06a00; outline-offset: -3px; }
.number { font-variant-numeric: tabular-nums; }

/* New, waiting and done: a different word, colour and mark for each. */
.chip, .status { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.05rem 0.6rem; border-radius: 2rem; font-size: 0.8rem; font-weight: 650; text-transform: capitalize; color: var(--new); background: var(--new-soft); }
.chip::before, .status::before { content: ''; width: 0.5rem; height: 0.5rem; border-radius: 50%; background: currentColor; }
[data-status="answered"] { color: var(--wait); background: var(--wait-soft); }
[data-status="answered"]::before { background: transparent; border: 2px solid currentColor; }
[data-status="closed"] { color: var(--done); background: var(--done-soft); }
[data-status="closed"]::before { width: 0.3rem; height: 0.55rem; border-radius: 0; background: transparent; border: solid currentColor; border-width: 0 2px 2px 0; transform: rotate(45deg); }

/* One ticket and its conversation. */
.thread { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'back back' 'title close' 'status close' 'messages messages' 'reply reply' 'error error'; align-content: start; gap: 0.5rem 1rem; padding: 1.1rem; }
.thread > * { grid-column: 1 / -1; }
.thread > button:first-child { grid-area: back; justify-self: start; min-height: 1.75rem; padding: 0; border: 0; font-size: 0.875rem; }
.thread > button:first-child::before { content: ''; display: inline-block; width: 0.45rem; height: 0.45rem; margin: 0 0.5rem 0.05rem 0.15rem; border: solid currentColor; border-width: 0 0 2px 2px; transform: rotate(45deg); }
.thread h2 { grid-area: title; }
.thread .status { grid-area: status; justify-self: start; }
.thread ul { grid-area: messages; display: flex; flex-direction: column; align-items: flex-start; gap: 0.75rem; padding: 1rem 0; margin-top: 0.5rem; border-top: 1px solid var(--line); }
.thread li { max-width: min(34rem, 90%); background: var(--bg); border-color: transparent; border-radius: 0.25rem 0.9rem 0.9rem 0.9rem; animation: arrive 220ms ease-out; }
.thread li.mine { align-self: flex-end; background: var(--elm-soft); border-radius: 0.9rem 0.25rem 0.9rem 0.9rem; }
.thread li strong { display: block; font-size: 0.8rem; color: var(--elm); }
.thread form { grid-area: reply; padding: 0; border: 0; }
.thread .error { grid-area: error; }
.thread > button:last-child:not(:first-child) { grid-area: close; align-self: center; justify-self: end; }
@keyframes arrive { from { opacity: 0.4; transform: translateY(5px); } }

/* Wide screens: the queue on the left, the conversation (or a new ticket) on the right. */
.desk { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; align-items: start; }
.desk.reading > .queue, .desk.reading > .new { display: none; }
@media (min-width: 56rem) {
  main:has(.desk) { height: 100vh; height: 100dvh; grid-template-rows: auto minmax(0, 1fr); }
  .desk { grid-template-columns: 23rem minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); min-height: 0; height: 100%; }
  .desk > .queue, .desk.reading > .queue { display: flex; grid-column: 1; grid-row: 1; max-height: 100%; height: 100%; }
  .desk > .new, .desk > .thread { grid-column: 2; grid-row: 1; max-height: 100%; overflow-y: auto; }
  .desk:not(.reading):not(:has(.new))::after { content: 'Choose a ticket to read the conversation.'; grid-column: 2; grid-row: 1; display: grid; place-items: center; height: 100%; border: 2px dashed #bccbc2; border-radius: 0.8rem; color: var(--muted); padding: 1rem; text-align: center; }
}
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
@end

@milestone Sign in with a session
Everything else depends on knowing who is asking.

- `POST /api/login` takes `{ email, password }`. On success it answers 200 with `{ user: { id, name, role } }` and sets a cookie named `sid`: random, `HttpOnly`, `SameSite=Lax`. Otherwise 401 with `{ error }`, the same for a wrong password and an unknown email.
- `GET /api/me` answers `{ user }`, or 401.
- `POST /api/logout` ends the session on the server and clears the cookie, with 204.

On the page: fields **Email** and **Password**, a button **Sign in**, the error in a `role="alert"`, then **Signed in as Maya** with a **Sign out** button.

`checkPassword(typed, stored)` is in `server/passwords.js`.

The given stylesheet covers this page. Classes ready to use: `error` for a refusal.
== tests
function signedIn(who) {
  const passwords = { maya: 'maple-door-1', omar: 'omar-door-2', priya: 'priya-desk-3' };
  return api.post('/api/login', { email: who + '@example.com', password: passwords[who] });
}
async function signInHere(who, password) {
  await user.type(await screen.findByLabelText(/email/i), who + '@example.com');
  await user.type(screen.getByLabelText(/password/i), password);
  await user.click(screen.getByRole('button', { name: /sign in/i }));
  await screen.findByText(/signed in as/i);
}
test('the right password signs you in and says who you are', async () => {
  const r = await signedIn('maya');
  expect(r.status).toBe(200);
  expect(r.data.user).toMatchObject({ name: 'Maya', role: 'tenant' });
  const me = await api.get('/api/me');
  expect(me.status).toBe(200);
  expect(me.data.user.name).toBe('Maya');
});
test('the session cookie is random and hidden from scripts', async () => {
  const one = await signedIn('maya');
  const cookie = one.cookies.join(' ');
  expect(cookie).toMatch(/sid=/);
  expect(cookie).toMatch(/httponly/i);
  expect(cookie).toMatch(/samesite=(lax|strict)/i);
  expect(/sid=([^;]+)/.exec(cookie)[1].length, 'Make the value long and random').toBeGreaterThanOrEqual(20);
  const two = await signedIn('maya');
  expect(two.cookies.join(' ')).not.toBe(cookie);
});
test('a made-up cookie is not a session', async () => {
  await api.post('/api/logout');
  for (const fake of ['sid=1', 'sid=maya@example.com']) expect((await api.get('/api/me', undefined, { cookie: fake })).status).toBe(401);
});
test('a wrong password and an unknown email get the same answer', async () => {
  const a = await api.post('/api/login', { email: 'maya@example.com', password: 'nope' });
  const b = await api.post('/api/login', { email: 'nobody@example.com', password: 'nope' });
  expect([a.status, b.status]).toEqual([401, 401]);
  expect(a.data).toEqual(b.data);
});
test('signing out ends the session on the server', async () => {
  const r = await signedIn('maya');
  const old = /sid=[^;]+/.exec(r.cookies.join(' '))[0];
  await api.post('/api/logout');
  expect((await api.get('/api/me', undefined, { cookie: old })).status).toBe(401);
});
test('the page signs in, shows the name and signs out', async () => {
  await signInHere('maya', 'maple-door-1');
  expect(screen.getByText(/signed in as maya/i)).toBeVisible();
  await user.click(screen.getByRole('button', { name: /sign out/i }));
  expect(await screen.findByLabelText(/password/i)).toBeVisible();
});
test('a wrong password shows a message on the page', async () => {
  await user.type(await screen.findByLabelText(/email/i), 'maya@example.com');
  await user.type(screen.getByLabelText(/password/i), 'wrong');
  await user.click(screen.getByRole('button', { name: /sign in/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/email or password/i);
});
== hint
A session is a row: a long random token, the user id and when it expires. The cookie holds only the token. `randomBytes(32).toString('hex')` makes one.
== hint
Write one function, `currentUser(c)`, that reads the cookie, looks the token up with a join to `users`, ignores expired rows and returns the user or `null`. Every later route starts with it.
== hint
`setCookie(c, 'sid', token, { httpOnly: true, sameSite: 'Lax', secure: true, path: '/' })` from `hono/cookie`. On the page, ask `/api/me` once on start, so a reload stays signed in.
== solve server/auth.js
import { randomBytes } from 'node:crypto';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { db } from './db.js';
import { checkPassword } from './passwords.js';

const HOURS = 8;

/** The signed-in user, or null. Every protected route starts here. */
export function currentUser(c) {
  const token = getCookie(c, 'sid');
  if (!token) return null;
  return db.prepare(`select users.id, users.name, users.role from sessions join users on users.id = sessions.user_id
    where sessions.token = ? and sessions.expires_at > ?`).get(token, Date.now()) ?? null;
}

export function authRoutes(app) {
  app.post('/login', async (c) => {
    const { email, password } = await c.req.json().catch(() => ({}));
    const user = db.prepare('select * from users where email = ?').get(String(email ?? '').trim().toLowerCase());
    if (!user || !checkPassword(String(password ?? ''), user.password_hash)) {
      return c.json({ error: 'Wrong email or password' }, 401);
    }
    const token = randomBytes(32).toString('hex');
    db.prepare('insert into sessions (token, user_id, expires_at) values (?, ?, ?)').run(token, user.id, Date.now() + HOURS * 3600_000);
    setCookie(c, 'sid', token, { httpOnly: true, sameSite: 'Lax', secure: true, path: '/', maxAge: HOURS * 3600 });
    return c.json({ user: { id: user.id, name: user.name, role: user.role } });
  });

  app.get('/me', (c) => {
    const user = currentUser(c);
    return user ? c.json({ user }) : c.json({ error: 'Not signed in' }, 401);
  });

  app.post('/logout', (c) => {
    db.prepare('delete from sessions where token = ?').run(getCookie(c, 'sid') ?? '');
    deleteCookie(c, 'sid', { path: '/' });
    return c.body(null, 204);
  });
}
== solve src/Login.jsx
import { useState } from 'react';
import { api } from './api.js';

export default function Login({ onSignIn }) {
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    const r = await api('/login', { method: 'POST', body: Object.fromEntries(form) });
    if (r.ok) onSignIn(r.data.user);
    else setError(r.data?.error ?? 'Could not sign in. Try again.');
  }

  return (
    <main>
      <h1>Elm Court repairs</h1>
      <form onSubmit={submit}>
        <label>Email <input name="email" type="email" autoComplete="username" required /></label>
        <label>Password <input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit">Sign in</button>
      </form>
    </main>
  );
}
== solve src/App.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './Login.jsx';

export default function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    api('/me').then((r) => setUser(r.ok ? r.data.user : null));
  }, []);

  async function signOut() {
    await api('/logout', { method: 'POST' });
    setUser(null);
  }

  if (user === undefined) return <p>Loading</p>;
  if (user === null) return <Login onSignIn={setUser} />;
  return (
    <main>
      <header>
        <p>Signed in as {user.name}</p>
        <button type="button" onClick={signOut}>Sign out</button>
      </header>
    </main>
  );
}
== wrong server/auth.js | putting the user id in the cookie, which anyone can edit
import { randomBytes } from 'node:crypto';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { db } from './db.js';
import { checkPassword } from './passwords.js';

const HOURS = 8;

/** The signed-in user, or null. Every protected route starts here. */
export function currentUser(c) {
  const id = getCookie(c, 'sid');
  if (id) return db.prepare('select id, name, role from users where id = ?').get(Number(id)) ?? null;
  const token = id;
  if (!token) return null;
  return db.prepare(`select users.id, users.name, users.role from sessions join users on users.id = sessions.user_id
    where sessions.token = ? and sessions.expires_at > ?`).get(token, Date.now()) ?? null;
}

export function authRoutes(app) {
  app.post('/login', async (c) => {
    const { email, password } = await c.req.json().catch(() => ({}));
    const user = db.prepare('select * from users where email = ?').get(String(email ?? '').trim().toLowerCase());
    if (!user || !checkPassword(String(password ?? ''), user.password_hash)) {
      return c.json({ error: 'Wrong email or password' }, 401);
    }
    const token = String(user.id);
    db.prepare('delete from sessions where token = ?').run(token);
    db.prepare('insert into sessions (token, user_id, expires_at) values (?, ?, ?)').run(token, user.id, Date.now() + HOURS * 3600_000);
    setCookie(c, 'sid', token, { httpOnly: true, sameSite: 'Lax', secure: true, path: '/', maxAge: HOURS * 3600 });
    return c.json({ user: { id: user.id, name: user.name, role: user.role } });
  });

  app.get('/me', (c) => {
    const user = currentUser(c);
    return user ? c.json({ user }) : c.json({ error: 'Not signed in' }, 401);
  });

  app.post('/logout', (c) => {
    db.prepare('delete from sessions where token = ?').run(getCookie(c, 'sid') ?? '');
    deleteCookie(c, 'sid', { path: '/' });
    return c.body(null, 204);
  });
}
== wrong server/auth.js | clearing the cookie on sign out and leaving the session alive on the server
import { randomBytes } from 'node:crypto';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { db } from './db.js';
import { checkPassword } from './passwords.js';

const HOURS = 8;

/** The signed-in user, or null. Every protected route starts here. */
export function currentUser(c) {
  const token = getCookie(c, 'sid');
  if (!token) return null;
  return db.prepare(`select users.id, users.name, users.role from sessions join users on users.id = sessions.user_id
    where sessions.token = ? and sessions.expires_at > ?`).get(token, Date.now()) ?? null;
}

export function authRoutes(app) {
  app.post('/login', async (c) => {
    const { email, password } = await c.req.json().catch(() => ({}));
    const user = db.prepare('select * from users where email = ?').get(String(email ?? '').trim().toLowerCase());
    if (!user || !checkPassword(String(password ?? ''), user.password_hash)) {
      return c.json({ error: 'Wrong email or password' }, 401);
    }
    const token = randomBytes(32).toString('hex');
    db.prepare('insert into sessions (token, user_id, expires_at) values (?, ?, ?)').run(token, user.id, Date.now() + HOURS * 3600_000);
    setCookie(c, 'sid', token, { httpOnly: true, sameSite: 'Lax', secure: true, path: '/', maxAge: HOURS * 3600 });
    return c.json({ user: { id: user.id, name: user.name, role: user.role } });
  });

  app.get('/me', (c) => {
    const user = currentUser(c);
    return user ? c.json({ user }) : c.json({ error: 'Not signed in' }, 401);
  });

  app.post('/logout', (c) => {
    deleteCookie(c, 'sid', { path: '/' });
    return c.body(null, 204);
  });
}
== why
The cookie is a claim ticket with nothing written on it. All the facts stay on the server, so signing someone out is deleting a row. A signed token that holds the facts itself saves a lookup, and you can't take it back before it expires. For one small service, the lookup is cheap and the control is worth it.
@end

@milestone Open tickets and see your own
- `GET /api/tickets` answers `{ tickets: [{ id, title, status, tenant }] }`, newest first. Tenants get their own. The team gets all.
- `POST /api/tickets` takes `{ title, body }` and answers 201 with `{ id }`. The body text becomes the first message. Only tenants may open one (403 for the team). Subject 1 to 100 characters, message 1 to 2000, otherwise 422.
- Signed out: 401.

On the page: a heading **Tickets**, a list labelled **Tickets** showing each subject and status, and for tenants a form with **Subject**, **What's wrong** and the button **Open ticket**.

Classes ready to use: `queue` around the list, `new` on the form, and `chip` with `data-status={t.status}` for a coloured status.
== tests
function signedIn(who) {
  const passwords = { maya: 'maple-door-1', omar: 'omar-door-2', priya: 'priya-desk-3' };
  return api.post('/api/login', { email: who + '@example.com', password: passwords[who] });
}
async function signInHere(who, password) {
  await user.type(await screen.findByLabelText(/email/i), who + '@example.com');
  await user.type(screen.getByLabelText(/password/i), password);
  await user.click(screen.getByRole('button', { name: /sign in/i }));
  await screen.findByText(/signed in as/i);
}
function listed() { return within(screen.getByRole('list', { name: /^tickets$/i })).queryAllByRole('listitem').map((li) => li.textContent); }
test('nobody signed out can list or open tickets', async () => {
  await api.post('/api/logout');
  expect((await api.get('/api/tickets')).status).toBe(401);
  expect((await api.post('/api/tickets', { title: 'x', body: 'y' })).status).toBe(401);
});
test('a tenant sees their own tickets and nobody else\'s', async () => {
  await signedIn('maya');
  const r = await api.get('/api/tickets');
  expect(r.data.tickets.map((t) => t.title)).toEqual(['Window latch is broken', 'Kitchen tap is dripping']);
});
test('a new ticket belongs to whoever is signed in, whatever the request claims', async () => {
  await signedIn('maya');
  const made = await api.post('/api/tickets', { title: 'Radiator leaks', body: 'Water on the floor', tenant_id: 2, tenantId: 2 });
  expect(made.status).toBe(201);
  expect((await api.get('/api/tickets')).data.tickets[0].title).toBe('Radiator leaks');
  await signedIn('omar');
  expect((await api.get('/api/tickets')).data.tickets.map((t) => t.title)).not.toContain('Radiator leaks');
});
test('the repairs team sees everyone\'s tickets and opens none', async () => {
  await signedIn('maya');
  await api.post('/api/tickets', { title: 'Radiator leaks', body: 'Water on the floor' });
  await signedIn('priya');
  const titles = (await api.get('/api/tickets')).data.tickets.map((t) => t.title);
  expect(titles).toContain('Radiator leaks');
  expect(titles).toContain('Fridge smell from vent');
  expect((await api.post('/api/tickets', { title: 'x', body: 'y' })).status).toBe(403);
});
test('empty and oversized tickets are refused', async () => {
  await signedIn('maya');
  for (const bad of [{}, { title: '   ', body: 'y' }, { title: 'x', body: '' }, { title: 'a'.repeat(101), body: 'y' }, { title: 7, body: ['y'] }]) {
    expect((await api.post('/api/tickets', bad)).status).toBe(422);
  }
});
test('the page lists tickets and opens a new one', async () => {
  await signInHere('maya', 'maple-door-1');
  await waitFor(() => expect(listed()).toHaveLength(2));
  await user.type(screen.getByRole('textbox', { name: /subject/i }), 'Radiator leaks');
  await user.type(screen.getByRole('textbox', { name: /what's wrong/i }), 'Water on the floor');
  await user.click(screen.getByRole('button', { name: /open ticket/i }));
  await waitFor(() => expect(listed()).toHaveLength(3));
  expect(listed()[0]).toMatch(/Radiator leaks.*open/i);
  expect(screen.getByRole('textbox', { name: /subject/i })).toHaveValue('');
});
== hint
Take the owner from `currentUser(c)`. Anything in the request body was typed by whoever sent it.
== hint
Filter in the SQL, not on the page. `where ? = 0 or tenant_id = ?` with `0` for the team handles both with one query.
== hint
`typeof value === 'string'` before `trim()`, so a number or a list gets 422 and not a crash.
== solve server/tickets.js
import { db } from './db.js';
import { currentUser } from './auth.js';

const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 && text.length <= max ? text : null;
};

export function ticketRoutes(app) {
  app.get('/tickets', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const mine = user.role === 'agent' ? 0 : user.id;
    const tickets = db.prepare(`select tickets.id, tickets.title, tickets.status, users.name as tenant
      from tickets join users on users.id = tickets.tenant_id
      where ? = 0 or tickets.tenant_id = ? order by tickets.id desc`).all(mine, mine);
    return c.json({ tickets });
  });

  app.post('/tickets', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    if (user.role !== 'tenant') return c.json({ error: 'Only tenants open tickets' }, 403);
    const input = await c.req.json().catch(() => ({}));
    const title = clean(input.title, 100);
    const body = clean(input.body, 2000);
    if (!title || !body) return c.json({ error: 'Give a subject (up to 100 characters) and say what is wrong' }, 422);
    // The owner comes from the session, never from the request body.
    const id = db.prepare('insert into tickets (tenant_id, title) values (?, ?)').run(user.id, title).lastInsertRowid;
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(id, user.id, body);
    return c.json({ id }, 201);
  });
}
== solve src/Tickets.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Tickets({ user }) {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    api('/tickets').then((r) => r.ok && setTickets(r.data.tickets));
  }, [saved]);

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const r = await api('/tickets', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
    if (!r.ok) return setError(r.data?.error ?? 'Could not send. Try again.');
    form.reset();
    setError('');
    setSaved(saved + 1);
  }

  return (
    <>
      <section className="queue">
        <h1>Tickets</h1>
        <ul aria-label="Tickets">
          {tickets.map((t) => (
            <li key={t.id} className="row">
              <strong>{t.title}</strong>
              <span className="chip" data-status={t.status}>{t.status}</span>
              <span className="number">#{t.id}</span>
              {user.role === 'agent' && <span>{t.tenant}</span>}
            </li>
          ))}
        </ul>
      </section>
      {user.role === 'tenant' && (
        <form className="new" onSubmit={submit} aria-label="New ticket">
          <h2>Report a repair</h2>
          <label>Subject <input name="title" maxLength="100" required /></label>
          <label>What's wrong <textarea name="body" rows="3" maxLength="2000" required /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit">Open ticket</button>
        </form>
      )}
    </>
  );
}
== solve src/App.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './Login.jsx';
import Tickets from './Tickets.jsx';

export default function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    api('/me').then((r) => setUser(r.ok ? r.data.user : null));
  }, []);

  async function signOut() {
    await api('/logout', { method: 'POST' });
    setUser(null);
  }

  if (user === undefined) return <p>Loading</p>;
  if (user === null) return <Login onSignIn={setUser} />;
  return (
    <main>
      <header>
        <p>Signed in as {user.name}</p>
        <button type="button" onClick={signOut}>Sign out</button>
      </header>
      <Tickets user={user} />
    </main>
  );
}
== wrong server/tickets.js | sending every ticket and trusting the page to hide the others
import { db } from './db.js';
import { currentUser } from './auth.js';

const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 && text.length <= max ? text : null;
};

export function ticketRoutes(app) {
  app.get('/tickets', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const mine = 0;
    const tickets = db.prepare(`select tickets.id, tickets.title, tickets.status, users.name as tenant
      from tickets join users on users.id = tickets.tenant_id
      where ? = 0 or tickets.tenant_id = ? order by tickets.id desc`).all(mine, mine);
    return c.json({ tickets });
  });

  app.post('/tickets', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    if (user.role !== 'tenant') return c.json({ error: 'Only tenants open tickets' }, 403);
    const input = await c.req.json().catch(() => ({}));
    const title = clean(input.title, 100);
    const body = clean(input.body, 2000);
    if (!title || !body) return c.json({ error: 'Give a subject (up to 100 characters) and say what is wrong' }, 422);
    // The owner comes from the session, never from the request body.
    const id = db.prepare('insert into tickets (tenant_id, title) values (?, ?)').run(user.id, title).lastInsertRowid;
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(id, user.id, body);
    return c.json({ id }, 201);
  });
}
== why
The page is a convenience. The server is the only thing that can say no, because anyone can call it without your page. So the filter sits in the query, where rows that aren't yours never leave the database.
@end

@milestone Answer and close
- `GET /api/tickets/:id` answers `{ ticket: { id, title, status, tenant }, messages: [{ id, author, body }] }`.
- `POST /api/tickets/:id/messages` takes `{ body }`, 201. A reply from the team makes the status `answered`, one from the tenant makes it `open`. A closed ticket takes no replies (409).
- `PATCH /api/tickets/:id` takes `{ status: 'closed' }`. Team only. A tenant gets 403 on their own ticket.
- A ticket that isn't yours answers **404** on all three, exactly like one that doesn't exist.

On the page: each subject in the list is a button that opens the ticket. Show the subject as a heading, `Status: open`, a list labelled **Messages**, a field **Reply**, **Send reply**, **Back to tickets**, and for the team **Close ticket**.

Classes ready to use: `desk` around the list and the ticket (add `reading` while one is open) puts them side by side on a wide screen, then `thread` on the ticket, `status` with `data-status` on its status line, and `mine` on your own messages.
== tests
function signedIn(who) {
  const passwords = { maya: 'maple-door-1', omar: 'omar-door-2', priya: 'priya-desk-3' };
  return api.post('/api/login', { email: who + '@example.com', password: passwords[who] });
}
async function signInHere(who, password) {
  await user.type(await screen.findByLabelText(/email/i), who + '@example.com');
  await user.type(screen.getByLabelText(/password/i), password);
  await user.click(screen.getByRole('button', { name: /sign in/i }));
  await screen.findByText(/signed in as/i);
}
function listed() { return within(screen.getByRole('list', { name: /^tickets$/i })).queryAllByRole('listitem').map((li) => li.textContent); }
test('a ticket shows its conversation to its owner and the team', async () => {
  await signedIn('maya');
  const mine = await api.get('/api/tickets/1');
  expect(mine.status).toBe(200);
  expect(mine.data.ticket.title).toBe('Kitchen tap is dripping');
  expect(mine.data.messages[0]).toMatchObject({ author: 'Maya' });
  await signedIn('priya');
  expect((await api.get('/api/tickets/1')).status).toBe(200);
});
test('a neighbour cannot read, answer or close your ticket', async () => {
  await signedIn('omar');
  expect((await api.get('/api/tickets/1')).status, 'Answer 404, so ticket numbers reveal nothing').toBe(404);
  expect((await api.get('/api/tickets/999')).status).toBe(404);
  expect((await api.post('/api/tickets/1/messages', { body: 'Mine now' })).status).toBe(404);
  expect([403, 404]).toContain((await api.patch('/api/tickets/1', { status: 'closed' })).status);
  await signedIn('maya');
  const after = await api.get('/api/tickets/1');
  expect(after.data.messages).toHaveLength(1);
  expect(after.data.ticket.status).toBe('open');
});
test('replies move the status, and only the team can close', async () => {
  await signedIn('priya');
  expect((await api.post('/api/tickets/1/messages', { body: 'Plumber on Tuesday' })).status).toBe(201);
  expect((await api.get('/api/tickets/1')).data.ticket.status).toBe('answered');
  await signedIn('maya');
  await api.post('/api/tickets/1/messages', { body: 'Morning please' });
  expect((await api.get('/api/tickets/1')).data.ticket.status).toBe('open');
  expect((await api.patch('/api/tickets/1', { status: 'closed' })).status).toBe(403);
  await signedIn('priya');
  expect((await api.patch('/api/tickets/1', { status: 'closed' })).status).toBe(200);
  expect((await api.get('/api/tickets/1')).data.ticket.status).toBe('closed');
  expect((await api.post('/api/tickets/1/messages', { body: 'One more' })).status).toBe(409);
});
test('an empty reply is refused', async () => {
  await signedIn('maya');
  expect((await api.post('/api/tickets/1/messages', { body: '  ' })).status).toBe(422);
});
test('the page opens a ticket and sends a reply', async () => {
  await signInHere('maya', 'maple-door-1');
  await user.click(await screen.findByRole('button', { name: /kitchen tap/i }));
  expect(await screen.findByRole('heading', { name: /kitchen tap/i })).toBeVisible();
  await user.type(screen.getByRole('textbox', { name: /reply/i }), 'Still dripping');
  await user.click(screen.getByRole('button', { name: /send reply/i }));
  await waitFor(() => expect(within(screen.getByRole('list', { name: /messages/i })).getAllByRole('listitem')).toHaveLength(2));
  expect(screen.getByRole('textbox', { name: /reply/i })).toHaveValue('');
  expect(screen.queryByRole('button', { name: /close ticket/i })).toBeNull();
  await user.click(screen.getByRole('button', { name: /back to tickets/i }));
  expect(await screen.findByRole('list', { name: /^tickets$/i })).toBeVisible();
});
test('the team can close a ticket from the page', async () => {
  await signedIn('maya');
  await api.post('/api/tickets', { title: 'Radiator leaks', body: 'Water' });
  await api.post('/api/logout');
  await signInHere('priya', 'priya-desk-3');
  await user.click(await screen.findByRole('button', { name: /radiator leaks/i }));
  await user.click(await screen.findByRole('button', { name: /close ticket/i }));
  expect(await screen.findByText(/status: closed/i)).toBeVisible();
});
== hint
Write `findTicket(user, id)` that returns the ticket only if this person may see it, and use it in all three routes. One rule in one place can't drift.
== hint
Check in this order: signed in (401), can see it (404), may do this (403), input is valid (422), ticket still accepts it (409).
== hint
On the page, keep the open ticket's id in `App`. After a reply, load the ticket again and show what the server says.
== solve server/tickets.js
import { db } from './db.js';
import { currentUser } from './auth.js';

const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 && text.length <= max ? text : null;
};

/** The ticket, only if this person may see it. */
function findTicket(user, id) {
  const ticket = db.prepare(`select tickets.id, tickets.title, tickets.status, tickets.tenant_id, users.name as tenant
    from tickets join users on users.id = tickets.tenant_id where tickets.id = ?`).get(Number(id));
  if (!ticket || (user.role !== 'agent' && ticket.tenant_id !== user.id)) return null;
  return ticket;
}

export function ticketRoutes(app) {
  app.get('/tickets', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const mine = user.role === 'agent' ? 0 : user.id;
    const tickets = db.prepare(`select tickets.id, tickets.title, tickets.status, users.name as tenant
      from tickets join users on users.id = tickets.tenant_id
      where ? = 0 or tickets.tenant_id = ? order by tickets.id desc`).all(mine, mine);
    return c.json({ tickets });
  });

  app.post('/tickets', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    if (user.role !== 'tenant') return c.json({ error: 'Only tenants open tickets' }, 403);
    const input = await c.req.json().catch(() => ({}));
    const title = clean(input.title, 100);
    const body = clean(input.body, 2000);
    if (!title || !body) return c.json({ error: 'Give a subject (up to 100 characters) and say what is wrong' }, 422);
    // The owner comes from the session, never from the request body.
    const id = db.prepare('insert into tickets (tenant_id, title) values (?, ?)').run(user.id, title).lastInsertRowid;
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(id, user.id, body);
    return c.json({ id }, 201);
  });

  app.get('/tickets/:id', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const messages = db.prepare(`select messages.id, users.name as author, messages.body
      from messages join users on users.id = messages.author_id where ticket_id = ? order by messages.id`).all(ticket.id);
    return c.json({ ticket, messages });
  });

  app.post('/tickets/:id/messages', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const body = clean((await c.req.json().catch(() => ({}))).body, 2000);
    if (!body) return c.json({ error: 'Write a reply of up to 2000 characters' }, 422);
    if (ticket.status === 'closed') return c.json({ error: 'This ticket is closed' }, 409);
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(ticket.id, user.id, body);
    db.prepare('update tickets set status = ? where id = ?').run(user.role === 'agent' ? 'answered' : 'open', ticket.id);
    return c.json({ ok: true }, 201);
  });

  app.patch('/tickets/:id', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    if (user.role !== 'agent') return c.json({ error: 'Only the repairs team closes tickets' }, 403);
    const { status } = await c.req.json().catch(() => ({}));
    if (status !== 'closed') return c.json({ error: 'The only change allowed is closing' }, 422);
    db.prepare('update tickets set status = ? where id = ?').run(status, ticket.id);
    return c.json({ ok: true });
  });
}
== solve src/Ticket.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Ticket({ id, user, onBack, onChange }) {
  const [data, setData] = useState(null);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    api(`/tickets/${id}`).then((r) => r.ok && setData(r.data));
  }, [id, saved]);

  async function send(path, method, body) {
    const r = await api(`/tickets/${id}${path}`, { method, body });
    setError(r.ok ? '' : r.data?.error ?? 'That did not work. Try again.');
    if (r.ok) {
      setSaved((n) => n + 1);
      onChange();
    }
    return r.ok;
  }

  async function submit(e) {
    e.preventDefault();
    if (await send('/messages', 'POST', { body: reply })) setReply('');
  }

  if (!data) return <p className="thread">Loading</p>;
  const { ticket, messages } = data;
  return (
    <article className="thread">
      <button type="button" onClick={onBack}>Back to tickets</button>
      <h2>{ticket.title}</h2>
      <p className="status" data-status={ticket.status}>Status: {ticket.status}</p>
      <ul aria-label="Messages">
        {messages.map((m) => <li key={m.id} className={m.author === user.name ? 'mine' : undefined}><strong>{m.author}</strong> {m.body}</li>)}
      </ul>
      {ticket.status !== 'closed' && (
        <form onSubmit={submit}>
          <label>Reply <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows="3" maxLength="2000" required /></label>
          <button type="submit">Send reply</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {user.role === 'agent' && ticket.status !== 'closed' && (
        <button type="button" onClick={() => send('', 'PATCH', { status: 'closed' })}>Close ticket</button>
      )}
    </article>
  );
}
== solve src/Tickets.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Tickets({ user, open, changed, onOpen }) {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    api('/tickets').then((r) => r.ok && setTickets(r.data.tickets));
  }, [saved, changed]);

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const r = await api('/tickets', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
    if (!r.ok) return setError(r.data?.error ?? 'Could not send. Try again.');
    form.reset();
    setError('');
    setSaved(saved + 1);
  }

  return (
    <>
      <section className="queue">
        <h1>Tickets</h1>
        <ul aria-label="Tickets">
          {tickets.map((t) => (
            <li key={t.id} className="row">
              <button type="button" aria-current={t.id === open ? 'true' : undefined} onClick={() => onOpen(t.id)}>{t.title}</button>
              <span className="chip" data-status={t.status}>{t.status}</span>
              <span className="number">#{t.id}</span>
              {user.role === 'agent' && <span>{t.tenant}</span>}
            </li>
          ))}
        </ul>
      </section>
      {user.role === 'tenant' && (
        <form className="new" onSubmit={submit} aria-label="New ticket">
          <h2>Report a repair</h2>
          <label>Subject <input name="title" maxLength="100" required /></label>
          <label>What's wrong <textarea name="body" rows="3" maxLength="2000" required /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit">Open ticket</button>
        </form>
      )}
    </>
  );
}
== solve src/App.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './Login.jsx';
import Tickets from './Tickets.jsx';
import Ticket from './Ticket.jsx';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [open, setOpen] = useState(null);
  const [changed, setChanged] = useState(0); // Tells the list to load again.

  useEffect(() => {
    api('/me').then((r) => setUser(r.ok ? r.data.user : null));
  }, []);

  async function signOut() {
    await api('/logout', { method: 'POST' });
    setOpen(null);
    setUser(null);
  }

  if (user === undefined) return <p>Loading</p>;
  if (user === null) return <Login onSignIn={setUser} />;
  return (
    <main>
      <header>
        <p>Signed in as {user.name}</p>
        <button type="button" onClick={signOut}>Sign out</button>
      </header>
      <div className={open ? 'desk reading' : 'desk'}>
        <Tickets user={user} open={open} changed={changed} onOpen={setOpen} />
        {open && <Ticket key={open} id={open} user={user} onBack={() => setOpen(null)} onChange={() => setChanged((n) => n + 1)} />}
      </div>
    </main>
  );
}
== wrong server/tickets.js | protecting the reading of a ticket and forgetting the replies
import { db } from './db.js';
import { currentUser } from './auth.js';

const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 && text.length <= max ? text : null;
};

/** The ticket, only if this person may see it. */
function findTicket(user, id) {
  const ticket = db.prepare(`select tickets.id, tickets.title, tickets.status, tickets.tenant_id, users.name as tenant
    from tickets join users on users.id = tickets.tenant_id where tickets.id = ?`).get(Number(id));
  if (!ticket || (user.role !== 'agent' && ticket.tenant_id !== user.id)) return null;
  return ticket;
}

export function ticketRoutes(app) {
  app.get('/tickets', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const mine = user.role === 'agent' ? 0 : user.id;
    const tickets = db.prepare(`select tickets.id, tickets.title, tickets.status, users.name as tenant
      from tickets join users on users.id = tickets.tenant_id
      where ? = 0 or tickets.tenant_id = ? order by tickets.id desc`).all(mine, mine);
    return c.json({ tickets });
  });

  app.post('/tickets', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    if (user.role !== 'tenant') return c.json({ error: 'Only tenants open tickets' }, 403);
    const input = await c.req.json().catch(() => ({}));
    const title = clean(input.title, 100);
    const body = clean(input.body, 2000);
    if (!title || !body) return c.json({ error: 'Give a subject (up to 100 characters) and say what is wrong' }, 422);
    // The owner comes from the session, never from the request body.
    const id = db.prepare('insert into tickets (tenant_id, title) values (?, ?)').run(user.id, title).lastInsertRowid;
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(id, user.id, body);
    return c.json({ id }, 201);
  });

  app.get('/tickets/:id', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const messages = db.prepare(`select messages.id, users.name as author, messages.body
      from messages join users on users.id = messages.author_id where ticket_id = ? order by messages.id`).all(ticket.id);
    return c.json({ ticket, messages });
  });

  app.post('/tickets/:id/messages', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = db.prepare('select * from tickets where id = ?').get(Number(c.req.param('id')));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const body = clean((await c.req.json().catch(() => ({}))).body, 2000);
    if (!body) return c.json({ error: 'Write a reply of up to 2000 characters' }, 422);
    if (ticket.status === 'closed') return c.json({ error: 'This ticket is closed' }, 409);
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(ticket.id, user.id, body);
    db.prepare('update tickets set status = ? where id = ?').run(user.role === 'agent' ? 'answered' : 'open', ticket.id);
    return c.json({ ok: true }, 201);
  });

  app.patch('/tickets/:id', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    if (user.role !== 'agent') return c.json({ error: 'Only the repairs team closes tickets' }, 403);
    const { status } = await c.req.json().catch(() => ({}));
    if (status !== 'closed') return c.json({ error: 'The only change allowed is closing' }, 422);
    db.prepare('update tickets set status = ? where id = ?').run(status, ticket.id);
    return c.json({ ok: true });
  });
}
== why
404 and not 403 for someone else's ticket: "forbidden" confirms that ticket 57 exists. The cost is that a tenant with a mistyped link gets a vaguer answer, and so do you when debugging. Log the real reason on the server.
@end

@milestone Search and pages
Priya has 900 old slips to type in. `GET /api/tickets?q=tap&page=2` answers `{ tickets, total, page, pages }`, ten to a page.

- `q` matches part of the subject, ignoring case. `%` and `_` are ordinary characters.
- A page number that's missing, nonsense or too big still gives a real page.
- Search only ever looks at tickets you're allowed to see.

On the page: a search box **Search tickets**, the buttons **Previous page** and **Next page**, and `Page 1 of 2`. A new search starts at page 1.
== tests
function signedIn(who) {
  const passwords = { maya: 'maple-door-1', omar: 'omar-door-2', priya: 'priya-desk-3' };
  return api.post('/api/login', { email: who + '@example.com', password: passwords[who] });
}
async function signInHere(who, password) {
  await user.type(await screen.findByLabelText(/email/i), who + '@example.com');
  await user.type(screen.getByLabelText(/password/i), password);
  await user.click(screen.getByRole('button', { name: /sign in/i }));
  await screen.findByText(/signed in as/i);
}
function listed() { return within(screen.getByRole('list', { name: /^tickets$/i })).queryAllByRole('listitem').map((li) => li.textContent); }
test('the list comes ten at a time, newest first', async () => {
  await signedIn('priya');
  const one = (await api.get('/api/tickets')).data;
  expect(one).toMatchObject({ total: 13, page: 1, pages: 2 });
  expect(one.tickets.map((t) => t.id)).toEqual([13, 12, 11, 10, 9, 8, 7, 6, 5, 4]);
  const two = (await api.get('/api/tickets?page=2')).data;
  expect(two.tickets.map((t) => t.id)).toEqual([3, 2, 1]);
});
test('a silly page number gives a real page', async () => {
  await signedIn('priya');
  for (const page of ['0', '-4', 'abc', '999']) {
    const r = await api.get('/api/tickets?page=' + page);
    expect(r.status).toBe(200);
    expect(r.data.tickets.length).toBeGreaterThan(0);
  }
});
test('search matches the subject, ignoring case', async () => {
  await signedIn('priya');
  const r = (await api.get('/api/tickets?q=BOILER')).data;
  expect(r.total).toBe(1);
  expect(r.tickets[0].title).toMatch(/Boiler/);
});
test('percent, underscore and quotes are searched as ordinary text', async () => {
  await signedIn('priya');
  expect((await api.get('/api/tickets?q=' + encodeURIComponent('100%'))).data.total).toBe(1);
  expect((await api.get('/api/tickets?q=_')).data.total).toBe(0);
  const quote = await api.get('/api/tickets?q=' + encodeURIComponent("' or 1=1 --"));
  expect(quote.status).toBe(200);
  expect(quote.data.total).toBe(0);
});
test('search never shows a neighbour\'s ticket', async () => {
  await signedIn('maya');
  expect((await api.get('/api/tickets?q=Heating')).data).toMatchObject({ total: 0, tickets: [] });
  expect((await api.get('/api/tickets')).data.total).toBe(2);
});
test('the page searches and turns pages', async () => {
  await signInHere('priya', 'priya-desk-3');
  expect(await screen.findByText(/page 1 of 2/i)).toBeVisible();
  expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: /next page/i }));
  await waitFor(() => expect(listed()).toHaveLength(3));
  await user.type(screen.getByRole('searchbox', { name: /search tickets/i }), 'boiler');
  await waitFor(() => expect(listed()).toHaveLength(1));
  expect(screen.getByText(/page 1 of 1/i)).toBeVisible();
});
== hint
One `where` clause used twice: once with `count(*)` for the total, once with `limit 10 offset ?` for the page.
== hint
`like` treats `%` as "anything" and `_` as "one character". Put a backslash before each of them, and before each backslash, in the search text, and add `escape '\'` to the query (written `escape '\\'` inside a JavaScript string). Keep using `?` for the value.
== hint
Typing fires a request per letter, and answers can arrive out of order. In the effect, set a `stale` flag in the cleanup and ignore stale answers.
== solve server/tickets.js
import { db } from './db.js';
import { currentUser } from './auth.js';

const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 && text.length <= max ? text : null;
};

/** The ticket, only if this person may see it. */
function findTicket(user, id) {
  const ticket = db.prepare(`select tickets.id, tickets.title, tickets.status, tickets.tenant_id, users.name as tenant
    from tickets join users on users.id = tickets.tenant_id where tickets.id = ?`).get(Number(id));
  if (!ticket || (user.role !== 'agent' && ticket.tenant_id !== user.id)) return null;
  return ticket;
}

export function ticketRoutes(app) {
  app.get('/tickets', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const mine = user.role === 'agent' ? 0 : user.id;
    // Escape % and _ so they're searched for, not treated as wildcards.
    const like = `%${(c.req.query('q') ?? '').trim().replace(/[\\%_]/g, '\\$&')}%`;
    const where = `(? = 0 or tickets.tenant_id = ?) and tickets.title like ? escape '\\'`;
    const { total } = db.prepare(`select count(*) as total from tickets where ${where}`).get(mine, mine, like);
    const pages = Math.max(1, Math.ceil(total / 10));
    const page = Math.min(pages, Math.max(1, Math.trunc(Number(c.req.query('page'))) || 1));
    const tickets = db.prepare(`select tickets.id, tickets.title, tickets.status, users.name as tenant
      from tickets join users on users.id = tickets.tenant_id
      where ${where} order by tickets.id desc limit 10 offset ?`).all(mine, mine, like, (page - 1) * 10);
    return c.json({ tickets, total, page, pages });
  });

  app.post('/tickets', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    if (user.role !== 'tenant') return c.json({ error: 'Only tenants open tickets' }, 403);
    const input = await c.req.json().catch(() => ({}));
    const title = clean(input.title, 100);
    const body = clean(input.body, 2000);
    if (!title || !body) return c.json({ error: 'Give a subject (up to 100 characters) and say what is wrong' }, 422);
    // The owner comes from the session, never from the request body.
    const id = db.prepare('insert into tickets (tenant_id, title) values (?, ?)').run(user.id, title).lastInsertRowid;
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(id, user.id, body);
    return c.json({ id }, 201);
  });

  app.get('/tickets/:id', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const messages = db.prepare(`select messages.id, users.name as author, messages.body
      from messages join users on users.id = messages.author_id where ticket_id = ? order by messages.id`).all(ticket.id);
    return c.json({ ticket, messages });
  });

  app.post('/tickets/:id/messages', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const body = clean((await c.req.json().catch(() => ({}))).body, 2000);
    if (!body) return c.json({ error: 'Write a reply of up to 2000 characters' }, 422);
    if (ticket.status === 'closed') return c.json({ error: 'This ticket is closed' }, 409);
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(ticket.id, user.id, body);
    db.prepare('update tickets set status = ? where id = ?').run(user.role === 'agent' ? 'answered' : 'open', ticket.id);
    return c.json({ ok: true }, 201);
  });

  app.patch('/tickets/:id', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    if (user.role !== 'agent') return c.json({ error: 'Only the repairs team closes tickets' }, 403);
    const { status } = await c.req.json().catch(() => ({}));
    if (status !== 'closed') return c.json({ error: 'The only change allowed is closing' }, 422);
    db.prepare('update tickets set status = ? where id = ?').run(status, ticket.id);
    return c.json({ ok: true });
  });
}
== solve src/Tickets.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Tickets({ user, open, changed, onOpen }) {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    let stale = false; // A slow answer for an old search must not replace a newer one.
    api(`/tickets?q=${encodeURIComponent(q)}&page=${page}`).then((r) => {
      if (stale || !r.ok) return;
      setTickets(r.data.tickets);
      setPages(r.data.pages);
    });
    return () => { stale = true; };
  }, [q, page, saved, changed]);

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const r = await api('/tickets', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
    if (!r.ok) return setError(r.data?.error ?? 'Could not send. Try again.');
    form.reset();
    setError('');
    setSaved(saved + 1);
    setQ('');
    setPage(1);
  }

  return (
    <>
      <section className="queue">
        <h1>Tickets</h1>
        <label>Search tickets <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label>
        <ul aria-label="Tickets">
          {tickets.map((t) => (
            <li key={t.id} className="row">
              <button type="button" aria-current={t.id === open ? 'true' : undefined} onClick={() => onOpen(t.id)}>{t.title}</button>
              <span className="chip" data-status={t.status}>{t.status}</span>
              <span className="number">#{t.id}</span>
              {user.role === 'agent' && <span>{t.tenant}</span>}
            </li>
          ))}
        </ul>
        {tickets.length === 0 && <p>No tickets match.</p>}
        <div className="row">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous page</button>
          <p>Page {page} of {pages}</p>
          <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next page</button>
        </div>
      </section>
      {user.role === 'tenant' && (
        <form className="new" onSubmit={submit} aria-label="New ticket">
          <h2>Report a repair</h2>
          <label>Subject <input name="title" maxLength="100" required /></label>
          <label>What's wrong <textarea name="body" rows="3" maxLength="2000" required /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit">Open ticket</button>
        </form>
      )}
    </>
  );
}
== wrong server/tickets.js | passing the search text straight into like, so a percent sign matches everything
import { db } from './db.js';
import { currentUser } from './auth.js';

const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 && text.length <= max ? text : null;
};

/** The ticket, only if this person may see it. */
function findTicket(user, id) {
  const ticket = db.prepare(`select tickets.id, tickets.title, tickets.status, tickets.tenant_id, users.name as tenant
    from tickets join users on users.id = tickets.tenant_id where tickets.id = ?`).get(Number(id));
  if (!ticket || (user.role !== 'agent' && ticket.tenant_id !== user.id)) return null;
  return ticket;
}

export function ticketRoutes(app) {
  app.get('/tickets', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const mine = user.role === 'agent' ? 0 : user.id;
    // Escape % and _ so they're searched for, not treated as wildcards.
    const like = `%${(c.req.query('q') ?? '').trim()}%`;
    const where = `(? = 0 or tickets.tenant_id = ?) and tickets.title like ? escape '\\'`;
    const { total } = db.prepare(`select count(*) as total from tickets where ${where}`).get(mine, mine, like);
    const pages = Math.max(1, Math.ceil(total / 10));
    const page = Math.min(pages, Math.max(1, Math.trunc(Number(c.req.query('page'))) || 1));
    const tickets = db.prepare(`select tickets.id, tickets.title, tickets.status, users.name as tenant
      from tickets join users on users.id = tickets.tenant_id
      where ${where} order by tickets.id desc limit 10 offset ?`).all(mine, mine, like, (page - 1) * 10);
    return c.json({ tickets, total, page, pages });
  });

  app.post('/tickets', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    if (user.role !== 'tenant') return c.json({ error: 'Only tenants open tickets' }, 403);
    const input = await c.req.json().catch(() => ({}));
    const title = clean(input.title, 100);
    const body = clean(input.body, 2000);
    if (!title || !body) return c.json({ error: 'Give a subject (up to 100 characters) and say what is wrong' }, 422);
    // The owner comes from the session, never from the request body.
    const id = db.prepare('insert into tickets (tenant_id, title) values (?, ?)').run(user.id, title).lastInsertRowid;
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(id, user.id, body);
    return c.json({ id }, 201);
  });

  app.get('/tickets/:id', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const messages = db.prepare(`select messages.id, users.name as author, messages.body
      from messages join users on users.id = messages.author_id where ticket_id = ? order by messages.id`).all(ticket.id);
    return c.json({ ticket, messages });
  });

  app.post('/tickets/:id/messages', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const body = clean((await c.req.json().catch(() => ({}))).body, 2000);
    if (!body) return c.json({ error: 'Write a reply of up to 2000 characters' }, 422);
    if (ticket.status === 'closed') return c.json({ error: 'This ticket is closed' }, 409);
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(ticket.id, user.id, body);
    db.prepare('update tickets set status = ? where id = ?').run(user.role === 'agent' ? 'answered' : 'open', ticket.id);
    return c.json({ ok: true }, 201);
  });

  app.patch('/tickets/:id', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    if (user.role !== 'agent') return c.json({ error: 'Only the repairs team closes tickets' }, 403);
    const { status } = await c.req.json().catch(() => ({}));
    if (status !== 'closed') return c.json({ error: 'The only change allowed is closing' }, 422);
    db.prepare('update tickets set status = ? where id = ?').run(status, ticket.id);
    return c.json({ ok: true });
  });
}
== why
Page numbers are simple and let people jump around. Their weak spot: if a ticket arrives while you read page 1, one slides onto page 2 and you see it twice. Paging by "older than id 812" doesn't drift, and can't jump to page 7. For a list a person browses, page numbers are a fair choice.
@end

@milestone Live updates
Priya shouldn't have to reload to see a new leak. Add `GET /api/events`, a stream of server-sent events.

- 401 when signed out.
- Send an event named `ready` once the listener is registered.
- When a ticket is opened, answered or closed, send an event named `ticket` with the data `{"id": 12}` to the team and to that ticket's owner. Nobody else.
- After signing out, an open stream gets nothing more.

The list and the open ticket update by themselves. A reply being typed must stay.
== tests
function signedIn(who) {
  const passwords = { maya: 'maple-door-1', omar: 'omar-door-2', priya: 'priya-desk-3' };
  return api.post('/api/login', { email: who + '@example.com', password: passwords[who] });
}
async function signInHere(who, password) {
  await user.type(await screen.findByLabelText(/email/i), who + '@example.com');
  await user.type(screen.getByLabelText(/password/i), password);
  await user.click(screen.getByRole('button', { name: /sign in/i }));
  await screen.findByText(/signed in as/i);
}
function listed() { return within(screen.getByRole('list', { name: /^tickets$/i })).queryAllByRole('listitem').map((li) => li.textContent); }
async function listen() {
  const got = [];
  let ready = false;
  const source = new EventSource('/api/events');
  source.addEventListener('ready', () => (ready = true));
  source.addEventListener('ticket', (e) => got.push(JSON.parse(e.data)));
  await waitFor(() => expect(ready, 'Send a "ready" event once the listener is registered').toBe(true));
  return got;
}
function reply(id) { return api.post('/api/tickets/' + id + '/messages', { body: 'On the way' }); }
test('signed out visitors cannot listen', async () => {
  await api.post('/api/logout');
  expect((await api.get('/api/events')).status).toBe(401);
});
test('a tenant hears about their own ticket and not a neighbour\'s', async () => {
  await signedIn('maya');
  const got = await listen();
  await signedIn('priya');
  await reply(2);
  await reply(1);
  await waitFor(() => expect(got.length).toBeGreaterThan(0));
  await wait(50);
  await waitFor(() => expect(got).toEqual([{ id: 1 }]));
});
test('the team hears about new tickets', async () => {
  await signedIn('priya');
  const got = await listen();
  await signedIn('omar');
  const made = await api.post('/api/tickets', { title: 'Lift stuck', body: 'Between floors' });
  await waitFor(() => expect(got).toEqual([{ id: made.data.id }]));
});
test('signing out stops the news', async () => {
  await signedIn('maya');
  const got = await listen();
  await api.post('/api/logout');
  await signedIn('priya');
  await reply(1);
  await wait(100);
  expect(got).toEqual([]);
});
test('a new ticket appears on the team\'s screen without a reload', async () => {
  await signInHere('priya', 'priya-desk-3');
  await screen.findByRole('button', { name: /fridge smell/i });
  await wait(200);
  await signedIn('omar');
  await api.post('/api/tickets', { title: 'Lift stuck', body: 'Between floors' });
  expect(await screen.findByRole('button', { name: /lift stuck/i })).toBeVisible();
});
test('a reply appears in an open ticket and leaves your half-typed answer alone', async () => {
  await signInHere('maya', 'maple-door-1');
  await user.click(await screen.findByRole('button', { name: /kitchen tap/i }));
  await user.type(await screen.findByRole('textbox', { name: /reply/i }), 'Thanks, I');
  await wait(200);
  await signedIn('priya');
  await reply(1);
  expect(await screen.findByText(/On the way/)).toBeVisible();
  expect(screen.getByRole('textbox', { name: /reply/i })).toHaveValue('Thanks, I');
});
== hint
Keep a set of listeners. Each one remembers its stream and its request `c`. `streamSSE` from `hono/streaming` keeps the response open while your function runs, so end it with a loop that sleeps.
== hint
Decide who hears at the moment of sending: call `currentUser(listener.c)` again. A deleted session then gets nothing.
== hint
Send only the number and let the page fetch the ticket through the normal route, which already checks permissions. On the page, `new EventSource('/api/events')` in an effect, closed in the cleanup.
== solve server/events.js
import { streamSSE } from 'hono/streaming';
import { currentUser } from './auth.js';

const listeners = new Set();

/** Tells everyone who may see this ticket that it changed. Sends the number only. */
export function publish(ticket) {
  for (const listener of listeners) {
    // Asked again each time, so a signed-out or expired session hears nothing more.
    const user = currentUser(listener.c);
    if (!user) listeners.delete(listener);
    else if (user.role === 'agent' || user.id === ticket.tenant_id) {
      listener.stream.writeSSE({ event: 'ticket', data: JSON.stringify({ id: ticket.id }) });
    }
  }
}

export function eventRoutes(app) {
  app.get('/events', (c) => {
    if (!currentUser(c)) return c.json({ error: 'Sign in first' }, 401);
    return streamSSE(c, async (stream) => {
      const listener = { c, stream };
      listeners.add(listener);
      stream.onAbort(() => listeners.delete(listener));
      await stream.writeSSE({ event: 'ready', data: 'ok' });
      while (!stream.aborted) {
        await stream.sleep(20_000);
        await stream.writeSSE({ event: 'ping', data: 'ok' });
      }
    });
  });
}
== solve server/tickets.js
import { db } from './db.js';
import { currentUser } from './auth.js';
import { publish } from './events.js';

const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 && text.length <= max ? text : null;
};

/** The ticket, only if this person may see it. */
function findTicket(user, id) {
  const ticket = db.prepare(`select tickets.id, tickets.title, tickets.status, tickets.tenant_id, users.name as tenant
    from tickets join users on users.id = tickets.tenant_id where tickets.id = ?`).get(Number(id));
  if (!ticket || (user.role !== 'agent' && ticket.tenant_id !== user.id)) return null;
  return ticket;
}

export function ticketRoutes(app) {
  app.get('/tickets', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const mine = user.role === 'agent' ? 0 : user.id;
    // Escape % and _ so they're searched for, not treated as wildcards.
    const like = `%${(c.req.query('q') ?? '').trim().replace(/[\\%_]/g, '\\$&')}%`;
    const where = `(? = 0 or tickets.tenant_id = ?) and tickets.title like ? escape '\\'`;
    const { total } = db.prepare(`select count(*) as total from tickets where ${where}`).get(mine, mine, like);
    const pages = Math.max(1, Math.ceil(total / 10));
    const page = Math.min(pages, Math.max(1, Math.trunc(Number(c.req.query('page'))) || 1));
    const tickets = db.prepare(`select tickets.id, tickets.title, tickets.status, users.name as tenant
      from tickets join users on users.id = tickets.tenant_id
      where ${where} order by tickets.id desc limit 10 offset ?`).all(mine, mine, like, (page - 1) * 10);
    return c.json({ tickets, total, page, pages });
  });

  app.post('/tickets', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    if (user.role !== 'tenant') return c.json({ error: 'Only tenants open tickets' }, 403);
    const input = await c.req.json().catch(() => ({}));
    const title = clean(input.title, 100);
    const body = clean(input.body, 2000);
    if (!title || !body) return c.json({ error: 'Give a subject (up to 100 characters) and say what is wrong' }, 422);
    // The owner comes from the session, never from the request body.
    const id = db.prepare('insert into tickets (tenant_id, title) values (?, ?)').run(user.id, title).lastInsertRowid;
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(id, user.id, body);
    publish({ id, tenant_id: user.id });
    return c.json({ id }, 201);
  });

  app.get('/tickets/:id', (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const messages = db.prepare(`select messages.id, users.name as author, messages.body
      from messages join users on users.id = messages.author_id where ticket_id = ? order by messages.id`).all(ticket.id);
    return c.json({ ticket, messages });
  });

  app.post('/tickets/:id/messages', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    const body = clean((await c.req.json().catch(() => ({}))).body, 2000);
    if (!body) return c.json({ error: 'Write a reply of up to 2000 characters' }, 422);
    if (ticket.status === 'closed') return c.json({ error: 'This ticket is closed' }, 409);
    db.prepare('insert into messages (ticket_id, author_id, body) values (?, ?, ?)').run(ticket.id, user.id, body);
    db.prepare('update tickets set status = ? where id = ?').run(user.role === 'agent' ? 'answered' : 'open', ticket.id);
    publish(ticket);
    return c.json({ ok: true }, 201);
  });

  app.patch('/tickets/:id', async (c) => {
    const user = currentUser(c);
    if (!user) return c.json({ error: 'Sign in first' }, 401);
    const ticket = findTicket(user, c.req.param('id'));
    if (!ticket) return c.json({ error: 'No such ticket' }, 404);
    if (user.role !== 'agent') return c.json({ error: 'Only the repairs team closes tickets' }, 403);
    const { status } = await c.req.json().catch(() => ({}));
    if (status !== 'closed') return c.json({ error: 'The only change allowed is closing' }, 422);
    db.prepare('update tickets set status = ? where id = ?').run(status, ticket.id);
    publish(ticket);
    return c.json({ ok: true });
  });
}
== solve src/App.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './Login.jsx';
import Tickets from './Tickets.jsx';
import Ticket from './Ticket.jsx';

/** Counts the news from the server. Screens reload their data when it changes. */
function useLive(user) {
  const [news, setNews] = useState(0);
  useEffect(() => {
    if (!user) return;
    const source = new EventSource('/api/events');
    source.addEventListener('ticket', () => setNews((n) => n + 1));
    return () => source.close();
  }, [user]);
  return news;
}

export default function App() {
  const [user, setUser] = useState(undefined);
  const [open, setOpen] = useState(null);
  const news = useLive(user);

  useEffect(() => {
    api('/me').then((r) => setUser(r.ok ? r.data.user : null));
  }, []);

  async function signOut() {
    await api('/logout', { method: 'POST' });
    setOpen(null);
    setUser(null);
  }

  if (user === undefined) return <p>Loading</p>;
  if (user === null) return <Login onSignIn={setUser} />;
  return (
    <main>
      <header>
        <p>Signed in as {user.name}</p>
        <button type="button" onClick={signOut}>Sign out</button>
      </header>
      <div className={open ? 'desk reading' : 'desk'}>
        <Tickets user={user} news={news} open={open} onOpen={setOpen} />
        {open && <Ticket key={open} id={open} user={user} news={news} onBack={() => setOpen(null)} />}
      </div>
    </main>
  );
}
== solve src/Tickets.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Tickets({ user, news, open, onOpen }) {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    let stale = false; // A slow answer for an old search must not replace a newer one.
    api(`/tickets?q=${encodeURIComponent(q)}&page=${page}`).then((r) => {
      if (stale || !r.ok) return;
      setTickets(r.data.tickets);
      setPages(r.data.pages);
    });
    return () => { stale = true; };
  }, [q, page, saved, news]);

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const r = await api('/tickets', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
    if (!r.ok) return setError(r.data?.error ?? 'Could not send. Try again.');
    form.reset();
    setError('');
    setSaved(saved + 1);
    setQ('');
    setPage(1);
  }

  return (
    <>
      <section className="queue">
        <h1>Tickets</h1>
        <label>Search tickets <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label>
        <ul aria-label="Tickets">
          {tickets.map((t) => (
            <li key={t.id} className="row">
              <button type="button" aria-current={t.id === open ? 'true' : undefined} onClick={() => onOpen(t.id)}>{t.title}</button>
              <span className="chip" data-status={t.status}>{t.status}</span>
              <span className="number">#{t.id}</span>
              {user.role === 'agent' && <span>{t.tenant}</span>}
            </li>
          ))}
        </ul>
        {tickets.length === 0 && <p>No tickets match.</p>}
        <div className="row">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous page</button>
          <p>Page {page} of {pages}</p>
          <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next page</button>
        </div>
      </section>
      {user.role === 'tenant' && (
        <form className="new" onSubmit={submit} aria-label="New ticket">
          <h2>Report a repair</h2>
          <label>Subject <input name="title" maxLength="100" required /></label>
          <label>What's wrong <textarea name="body" rows="3" maxLength="2000" required /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit">Open ticket</button>
        </form>
      )}
    </>
  );
}
== solve src/Ticket.jsx
import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Ticket({ id, user, news, onBack }) {
  const [data, setData] = useState(null);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    api(`/tickets/${id}`).then((r) => r.ok && setData(r.data));
  }, [id, saved, news]);

  async function send(path, method, body) {
    const r = await api(`/tickets/${id}${path}`, { method, body });
    setError(r.ok ? '' : r.data?.error ?? 'That did not work. Try again.');
    if (r.ok) setSaved((n) => n + 1);
    return r.ok;
  }

  async function submit(e) {
    e.preventDefault();
    if (await send('/messages', 'POST', { body: reply })) setReply('');
  }

  if (!data) return <p className="thread">Loading</p>;
  const { ticket, messages } = data;
  return (
    <article className="thread">
      <button type="button" onClick={onBack}>Back to tickets</button>
      <h2>{ticket.title}</h2>
      <p className="status" data-status={ticket.status}>Status: {ticket.status}</p>
      <ul aria-label="Messages">
        {messages.map((m) => <li key={m.id} className={m.author === user.name ? 'mine' : undefined}><strong>{m.author}</strong> {m.body}</li>)}
      </ul>
      {ticket.status !== 'closed' && (
        <form onSubmit={submit}>
          <label>Reply <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows="3" maxLength="2000" required /></label>
          <button type="submit">Send reply</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {user.role === 'agent' && ticket.status !== 'closed' && (
        <button type="button" onClick={() => send('', 'PATCH', { status: 'closed' })}>Close ticket</button>
      )}
    </article>
  );
}
== wrong server/events.js | telling every listener about every ticket
import { streamSSE } from 'hono/streaming';
import { currentUser } from './auth.js';

const listeners = new Set();

/** Tells everyone who may see this ticket that it changed. Sends the number only. */
export function publish(ticket) {
  for (const listener of listeners) {
    // Asked again each time, so a signed-out or expired session hears nothing more.
    const user = currentUser(listener.c);
    if (!user) listeners.delete(listener);
    else {
      listener.stream.writeSSE({ event: 'ticket', data: JSON.stringify({ id: ticket.id }) });
    }
  }
}

export function eventRoutes(app) {
  app.get('/events', (c) => {
    if (!currentUser(c)) return c.json({ error: 'Sign in first' }, 401);
    return streamSSE(c, async (stream) => {
      const listener = { c, stream };
      listeners.add(listener);
      stream.onAbort(() => listeners.delete(listener));
      await stream.writeSSE({ event: 'ready', data: 'ok' });
      while (!stream.aborted) {
        await stream.sleep(20_000);
        await stream.writeSSE({ event: 'ping', data: 'ok' });
      }
    });
  });
}
== wrong server/events.js | deciding who someone is only when they connect
import { streamSSE } from 'hono/streaming';
import { currentUser } from './auth.js';

const listeners = new Set();

/** Tells everyone who may see this ticket that it changed. Sends the number only. */
export function publish(ticket) {
  for (const listener of listeners) {
    // Asked again each time, so a signed-out or expired session hears nothing more.
    const user = listener.user;
    if (!user) listeners.delete(listener);
    else if (user.role === 'agent' || user.id === ticket.tenant_id) {
      listener.stream.writeSSE({ event: 'ticket', data: JSON.stringify({ id: ticket.id }) });
    }
  }
}

export function eventRoutes(app) {
  app.get('/events', (c) => {
    const who = currentUser(c);
    if (!who) return c.json({ error: 'Sign in first' }, 401);
    return streamSSE(c, async (stream) => {
      const listener = { c, stream, user: who };
      listeners.add(listener);
      stream.onAbort(() => listeners.delete(listener));
      await stream.writeSSE({ event: 'ready', data: 'ok' });
      while (!stream.aborted) {
        await stream.sleep(20_000);
        await stream.writeSSE({ event: 'ping', data: 'ok' });
      }
    });
  });
}
== why
Events go one way, server to browser, over plain HTTP, and the browser reconnects by itself. A WebSocket would suit a page that sends a stream back, such as "Priya is typing". The set of listeners lives in one process: with two servers you'd need a shared channel between them.
@end

@milestone Tests that try to break in
Features have tests that click through them. Access rules need tests that try the door as the wrong person, or one day a refactor removes a check and nobody notices.

In `server/holes.js`, write `findHoles(send)`. `send(who, method, path, body)` makes a request as `null` (signed out), `'maya'`, `'omar'` or `'priya'`, and returns `{ status, data }`. Paths start after `/api`, such as `'/tickets/2'`. Return a list with one line for each broken rule, and `[]` when all hold.

Cover: signed-out listing, reading a neighbour's ticket, replying to it, a tenant closing a ticket, and search results. The checks run yours against your server, then against copies with a hole cut in them.
== tests
function sender() {
  const passwords = { maya: 'maple-door-1', omar: 'omar-door-2', priya: 'priya-desk-3' };
  let current;
  return async (who, method, path, body) => {
    if (who !== current) {
      await api.post('/api/logout');
      if (who) await api.post('/api/login', { email: who + '@example.com', password: passwords[who] });
      current = who;
    }
    const r = await api.call(method, '/api' + path, body);
    return { status: r.status, data: r.data };
  };
}
async function holesWhen(leak) {
  const real = sender();
  const { findHoles } = load('server/holes.js');
  const holes = await findHoles(async (who, method, path, body) => {
    const got = await real(who, method, path, body);
    return (leak && leak({ who, method, path, got })) || got;
  });
  expect(Array.isArray(holes), 'findHoles should return a list').toBe(true);
  return holes;
}
function tenant(who) { return who === 'maya' || who === 'omar'; }
test('your checks find nothing wrong with the real server', async () => {
  expect(await holesWhen()).toEqual([]);
});
test('they catch a list that is open to signed-out visitors', async () => {
  const holes = await holesWhen(({ who, method, path, got }) => !who && method === 'GET' && path.startsWith('/tickets') && got.status === 401 && { status: 200, data: { tickets: [], total: 0 } });
  expect(holes.length).toBeGreaterThan(0);
});
test('they catch a neighbour reading your ticket', async () => {
  const holes = await holesWhen(({ who, method, path, got }) => tenant(who) && method === 'GET' && /^\/tickets\/\d+$/.test(path) && got.status === 404 && { status: 200, data: { ticket: { id: 2, title: 'Heating stays off' }, messages: [] } });
  expect(holes.length).toBeGreaterThan(0);
});
test('they catch a neighbour replying to your ticket', async () => {
  const holes = await holesWhen(({ who, method, path, got }) => tenant(who) && method === 'POST' && /^\/tickets\/\d+\/messages$/.test(path) && got.status === 404 && { status: 201, data: { ok: true } });
  expect(holes.length).toBeGreaterThan(0);
});
test('they catch a tenant closing tickets', async () => {
  const holes = await holesWhen(({ who, method, got }) => tenant(who) && method === 'PATCH' && (got.status === 403 || got.status === 404) && { status: 200, data: { ok: true } });
  expect(holes.length).toBeGreaterThan(0);
});
test('they catch a search that leaks other people\'s tickets', async () => {
  const holes = await holesWhen(({ who, method, path, got }) => tenant(who) && method === 'GET' && /^\/tickets(\?.*)?$/.test(path) && got.status === 200 && { status: 200, data: Object.assign({}, got.data, { total: got.data.total + 1, tickets: got.data.tickets.concat({ id: 2, title: 'Heating stays off', status: 'open', tenant: 'Omar' }) }) });
  expect(holes.length).toBeGreaterThan(0);
});
== hint
Use tickets that exist. Maya owns ticket 1, Omar owns ticket 2 ("Heating stays off"). A 404 for ticket 999 proves nothing about permissions.
== hint
A small helper keeps it readable: `await must('rule name', expectedStatus, who, method, path, body)`.
== hint
A leaking search still answers 200, so the status isn't enough. Look inside `data.tickets`.
== solve server/holes.js
/** Returns a line for every access rule the server breaks. An empty list means none found. */
export async function findHoles(send) {
  const holes = [];
  const must = async (rule, status, ...request) => {
    const got = await send(...request);
    if (got.status !== status) holes.push(`${rule}: expected ${status}, got ${got.status}`);
  };

  // Maya owns ticket 1. Omar owns ticket 2, "Heating stays off".
  await must('signed out, list tickets', 401, null, 'GET', '/tickets');
  await must('read a neighbour\'s ticket', 404, 'maya', 'GET', '/tickets/2');
  await must('reply to a neighbour\'s ticket', 404, 'maya', 'POST', '/tickets/2/messages', { body: 'Hello' });
  await must('a tenant closes a ticket', 403, 'maya', 'PATCH', '/tickets/1', { status: 'closed' });

  const search = await send('maya', 'GET', '/tickets?q=Heating');
  if (search.data.tickets.some((t) => t.title.includes('Heating'))) holes.push('search shows a neighbour\'s ticket');

  return holes;
}
== wrong server/holes.js | testing only that signed-out visitors are turned away
export async function findHoles(send) {
  const r = await send(null, 'GET', '/tickets');
  return r.status === 401 ? [] : ['signed out, list tickets'];
}
== wrong server/holes.js | checking statuses and never looking at what the search returned
/** Returns a line for every access rule the server breaks. An empty list means none found. */
export async function findHoles(send) {
  const holes = [];
  const must = async (rule, status, ...request) => {
    const got = await send(...request);
    if (got.status !== status) holes.push(`${rule}: expected ${status}, got ${got.status}`);
  };

  // Maya owns ticket 1. Omar owns ticket 2, "Heating stays off".
  await must('signed out, list tickets', 401, null, 'GET', '/tickets');
  await must('read a neighbour\'s ticket', 404, 'maya', 'GET', '/tickets/2');
  await must('reply to a neighbour\'s ticket', 404, 'maya', 'POST', '/tickets/2/messages', { body: 'Hello' });
  await must('a tenant closes a ticket', 403, 'maya', 'PATCH', '/tickets/1', { status: 'closed' });

  await must('search', 200, 'maya', 'GET', '/tickets?q=Heating');

  return holes;
}
== why
A test that has never failed might not be able to. Running your checks against a server with a deliberate hole proves each one can. That idea, breaking the code to test the tests, is called mutation testing.
@end
