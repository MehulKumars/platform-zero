---
title: "Terminus: the leaky tool library"
goal: Repair a small app piece by piece and prove each repair.
min: 75
needs: api/express, sql/select
capstone: yes
---
Toolshed's committee has had an email. "I could see my neighbour's loans, and I think someone else has been using my account." It was written by a member who isn't technical and isn't angry yet. You have the code, a few evenings and the whole course behind you.

Everything here runs in your own preview. Outside it, test only systems you own or have written permission to test.

@rule The method
1. **Draw** the app: people, processes, stores, flows and trust boundaries.
2. **List** what could go wrong at each boundary.
3. **Rank** by likelihood times impact.
4. **Fix** the highest first, and look for the same mistake elsewhere.
5. For each fix, a test that the bad thing is **refused** and a test that honest use **still works**.
6. **Write down** what you chose to leave, why, and who owns it.
@end

@why Why in this order
Real apps have several weaknesses at once, and they combine: a guessable session matters more when one account can read everybody's loans. Fixing them in the order you happen to find them spends your best hour on whatever was nearest.

The honest-use test is there because a fix can break something. A server that refuses everyone passes every security test and lends no tools.
@end

@walk text Triage of the email
== step
| report = "saw my neighbour's loans" and "someone used my account"
Two symptoms. Treat them as two questions until something shows they're one.
== step
| first = keep the evidence: copy the logs, note the time
Before changing code, keep what could tell you what happened.
== step
| loans = a route returns rows without asking whose they are
The first symptom points at access control. Every route that reads loans is suspect, including exports.
== step
| ask: "Someone used my account." Which areas would you look at? :: sign-in, sessions and attempt limits | the colour of the buttons | only the loans table
| account = passwords guessed, or a session copied or never ended
Three places can produce the same symptom, so check all three.
== step
| order = sign-in first, then loans, then input handling, then settings
An account takeover opens everything that account can do, so it goes first.
@end

## Before you touch code

@open Toolshed has members and branch staff. Members sign in, borrow tools from their branch, return them, write reviews with a photo, and get deposits refunded by staff through a payment service. Name the assets and trust boundaries, then give your top five threats in order, with a reason for the order.
== model
**Assets:** member accounts, home addresses and loan history, deposits, the tools and their stock, the payment key, the service staying up.

**Boundaries:** browser to server; server to database and files (stored text comes back out); server to payment service; the deployment's settings and secrets into the server.

**Top five.** (1) Taking over an account through guessing or weak sessions: likely, and opens everything that member can do. (2) Reading or changing other people's loans or deposits: one changed number, affects everyone. (3) The payment key leaking from code: less likely, but direct money loss. (4) Script or query injection through reviews and search: needs some skill, reaches many users or the whole database. (5) Two people borrowing the last tool, or one loan returned twice: happens by accident, corrupts stock and money records.

Accepted for now: an attacker flooding the site. The hosting provider's limits are the only defence, and the committee has been told.
== rubric
- Lists assets beyond passwords, including addresses and deposits
- Marks the boundaries, including stored data coming back
- Gives an order with likelihood and impact as reasons
- Includes at least one rule or race problem, not only injection
- Writes down something accepted, with why
@end

## Repair 1: who's signing in

@web fullstack Sessions that can't be guessed or replayed
The server hands out a token made from your name and the time, and the page keeps it in `localStorage`. Make it right.
- Session ids come from `randomBytes(32)`, are stored on the server, and are new at every sign-in.
- The id travels in a cookie named `session`, `HttpOnly`, `SameSite=Lax`, `Secure`. The page stores nothing itself.
- `POST /api/logout` ends the session on the server.
- After 5 wrong passwords for one name within 15 minutes, answer `429`, even to the right password.
== file server/index.js
import express from 'express';
import { checkPassword } from './members.js';
import { clock } from './clock.js';

const app = express();
app.use(express.json());
const sessions = new Map();

app.post('/api/login', (req, res) => {
  const { name, password } = req.body ?? {};
  if (!checkPassword(name, password)) return res.sendStatus(401);
  const token = `${name}-${clock.now()}`;
  sessions.set(token, name);
  res.json({ token });
});

app.get('/api/me', (req, res) => {
  const name = sessions.get(req.get('x-token'));
  if (!name) return res.sendStatus(401);
  res.json({ name });
});

app.post('/api/logout', (req, res) => {
  res.sendStatus(204);
});

app.listen(3000);
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');

  async function signIn(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    if (!res.ok) return setError('Could not sign you in');
    const { token } = await res.json();
    localStorage.setItem('token', token);
    const who = await fetch('/api/me', { headers: { 'x-token': token } });
    setMe((await who.json()).name);
  }

  if (me) return <p>Signed in as {me}</p>;
  return (
    <form onSubmit={signIn}>
      <label>Name <input name="name" /></label>
      <label>Password <input name="password" type="password" /></label>
      <button>Sign in</button>
      <p role="alert">{error}</p>
    </form>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock server/members.js
// Plain text only to keep this file short. A real app stores slow salted hashes.
const passwords = { ada: 'ladder-kettle-moss', ben: 'orange-window-pliers' };
export const checkPassword = (name, password) => Object.hasOwn(passwords, name) && passwords[name] === password;
== lock server/clock.js
export const clock = { now: () => Date.now() };
== solve server/index.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { checkPassword } from './members.js';
import { clock } from './clock.js';

const app = express();
app.use(express.json());
const sessions = new Map();
const failures = new Map();
const WINDOW = 15 * 60 * 1000;

const sessionId = (req) => /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];

app.post('/api/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const now = clock.now();
  let record = failures.get(name);
  if (!record || now - record.since >= WINDOW) record = { count: 0, since: now };
  if (record.count >= 5) return res.sendStatus(429);
  if (!checkPassword(name, password)) {
    record.count += 1;
    failures.set(name, record);
    return res.sendStatus(401);
  }
  failures.delete(name);
  sessions.delete(sessionId(req));
  const id = randomBytes(32).toString('hex');
  sessions.set(id, name);
  res.cookie('session', id, { httpOnly: true, sameSite: 'lax', secure: true });
  res.json({ name });
});

app.get('/api/me', (req, res) => {
  const name = sessions.get(sessionId(req));
  if (!name) return res.sendStatus(401);
  res.json({ name });
});

app.post('/api/logout', (req, res) => {
  sessions.delete(sessionId(req));
  res.clearCookie('session');
  res.sendStatus(204);
});

app.listen(3000);
== solve src/App.jsx
import { useState } from 'react';

export default function App() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');

  async function signIn(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    if (!res.ok) return setError('Could not sign you in');
    setMe((await res.json()).name);
  }

  if (me) return <p>Signed in as {me}</p>;
  return (
    <form onSubmit={signIn}>
      <label>Name <input name="name" /></label>
      <label>Password <input name="password" type="password" /></label>
      <button>Sign in</button>
      <p role="alert">{error}</p>
    </form>
  );
}
== wrong server/index.js | clearing the cookie on logout but keeping the session on the server
import express from 'express';
import { randomBytes } from 'node:crypto';
import { checkPassword } from './members.js';
import { clock } from './clock.js';

const app = express();
app.use(express.json());
const sessions = new Map();
const failures = new Map();
const sessionId = (req) => /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
app.post('/api/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const now = clock.now();
  let r = failures.get(name);
  if (!r || now - r.since >= 900000) r = { count: 0, since: now };
  if (r.count >= 5) return res.sendStatus(429);
  if (!checkPassword(name, password)) { r.count += 1; failures.set(name, r); return res.sendStatus(401); }
  failures.delete(name);
  const id = randomBytes(32).toString('hex');
  sessions.set(id, name);
  res.cookie('session', id, { httpOnly: true, sameSite: 'lax', secure: true });
  res.json({ name });
});
app.get('/api/me', (req, res) => {
  const name = sessions.get(sessionId(req));
  if (!name) return res.sendStatus(401);
  res.json({ name });
});
app.post('/api/logout', (req, res) => { res.clearCookie('session'); res.sendStatus(204); });
app.listen(3000);
== wrong server/index.js | keeping whatever session id the browser arrived with
import express from 'express';
import { randomBytes } from 'node:crypto';
import { checkPassword } from './members.js';
import { clock } from './clock.js';

const app = express();
app.use(express.json());
const sessions = new Map();
const failures = new Map();
const sessionId = (req) => /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
app.post('/api/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const now = clock.now();
  let r = failures.get(name);
  if (!r || now - r.since >= 900000) r = { count: 0, since: now };
  if (r.count >= 5) return res.sendStatus(429);
  if (!checkPassword(name, password)) { r.count += 1; failures.set(name, r); return res.sendStatus(401); }
  failures.delete(name);
  const id = sessionId(req) ?? randomBytes(32).toString('hex');
  sessions.set(id, name);
  res.cookie('session', id, { httpOnly: true, sameSite: 'lax', secure: true });
  res.json({ name });
});
app.get('/api/me', (req, res) => {
  const name = sessions.get(sessionId(req));
  if (!name) return res.sendStatus(401);
  res.json({ name });
});
app.post('/api/logout', (req, res) => { sessions.delete(sessionId(req)); res.clearCookie('session'); res.sendStatus(204); });
app.listen(3000);
== tests
const good = { name: 'ada', password: 'ladder-kettle-moss' };
const idFrom = (r) => /^session=([^;]*)/.exec(r.cookies[0] ?? '')?.[1];

test('signing in on the page still works, and stores no token', async () => {
  await user.type(screen.getByLabelText(/name/i), 'ada');
  await user.type(screen.getByLabelText(/password/i), 'ladder-kettle-moss');
  await user.click(screen.getByRole('button', { name: /sign in/i }));
  await waitFor(() => expect(document.body.textContent).toContain('Signed in as ada'));
  expect(localStorage.length).toBe(0);
});
test('the cookie is long, random and locked down', async () => {
  const a = await api.post('/api/login', good);
  const b = await api.post('/api/login', good);
  expect(idFrom(a)).toBeTruthy();
  expect(idFrom(a).length).toBeGreaterThan(30);
  expect(idFrom(a)).not.toBe(idFrom(b));
  expect(a.cookies[0]).toMatch(/httponly/i);
  expect(a.cookies[0]).toMatch(/samesite=lax/i);
  expect(a.cookies[0]).toMatch(/secure/i);
});
test('an id chosen before sign-in is never used', async () => {
  const r = await api.post('/api/login', good, { cookie: 'session=planted-by-someone' });
  expect(idFrom(r)).not.toBe('planted-by-someone');
  expect(idFrom(r)).toBeTruthy();
});
test('the cookie signs you in, and logout really ends it', async () => {
  const id = idFrom(await api.post('/api/login', good));
  expect((await api.get('/api/me')).data).toEqual({ name: 'ada' });
  await api.post('/api/logout');
  expect((await api.get('/api/me', undefined, { cookie: `session=${id}` })).status).toBe(401);
});
test('five wrong guesses lock that name for a while, and only that name', async () => {
  const { clock } = load('server/clock.js');
  clock.now = () => 1000000;
  for (let i = 0; i < 5; i++) await api.post('/api/login', { name: 'ada', password: 'no' });
  expect((await api.post('/api/login', good)).status).toBe(429);
  expect((await api.post('/api/login', { name: 'ben', password: 'orange-window-pliers' })).status).toBe(200);
  clock.now = () => 1000000 + 15 * 60 * 1000 + 1;
  expect((await api.post('/api/login', good)).status).toBe(200);
});
== hint
`res.cookie('session', id, { httpOnly: true, sameSite: 'lax', secure: true })` sets the cookie. The browser sends it back in `req.headers.cookie`, so the page needs no token.
== hint
Never read the incoming cookie to decide the new id. Make a fresh one after the password check.
== hint
Logout has two halves: `sessions.delete(...)` on the server and `res.clearCookie` for the browser. Keep failures in a `Map` of `{ count, since }` per name.
== why
A token built from a name and a clock can be worked out. A random one can't. A cookie-based sign-in also means other sites can cause requests to be sent with it, which `SameSite=Lax` limits. A real app would add the CSRF layers from earlier in the course, and rethink the lock: a limit on the name alone lets anyone lock a member out on purpose, so count by address too and slow attempts down rather than shutting the name completely.
@end

## Repair 2: whose loan is it

@web fullstack Loans across members and branches
`currentUser(req)` (locked) says who is asking. Fix the loan routes.
- `GET /api/loans`: a member sees their own loans. Staff see their branch's.
- `POST /api/loans` with `{ toolId }`: only a tool from your own branch (`404` otherwise). The borrower is the signed-in user. With no stock left, `409`, **even if two requests arrive together**.
- `POST /api/loans/:id/return`: the borrower, or staff of that branch. Anyone else gets `404`. A loan is returned once (`409` after).
- When borrowing gets `409`, the page says `Someone got there first`.
== file server/index.js
import express from 'express';
import { db } from './db.js';
import { currentUser, checkStanding } from './auth.js';

const app = express();
app.use(express.json());

app.get('/api/tools', (req, res) => {
  const user = currentUser(req);
  res.json(db.prepare('select * from tools where branch = ?').all(user.branch));
});

app.get('/api/loans', (req, res) => {
  res.json(db.prepare('select * from loans').all());
});

app.post('/api/loans', async (req, res) => {
  const user = currentUser(req);
  const tool = db.prepare('select * from tools where id = ?').get(req.body.toolId);
  if (!tool || tool.stock < 1) return res.sendStatus(409);
  await checkStanding(user);
  db.prepare('update tools set stock = stock - 1 where id = ?').run(tool.id);
  db.prepare('insert into loans (tool_id, member, branch) values (?, ?, ?)')
    .run(tool.id, req.body.member ?? user.name, tool.branch);
  res.status(201).json({ ok: true });
});

app.post('/api/loans/:id/return', (req, res) => {
  const loan = db.prepare('select * from loans where id = ?').get(req.params.id);
  db.prepare('update loans set returned = 1 where id = ?').run(loan.id);
  db.prepare('update tools set stock = stock + 1 where id = ?').run(loan.tool_id);
  res.json({ ok: true });
});

app.listen(3000);
== file src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [tools, setTools] = useState([]);
  const [message, setMessage] = useState('');
  const headers = { 'x-user': 'ada', 'content-type': 'application/json' };

  const load = () => fetch('/api/tools', { headers }).then((r) => r.json()).then(setTools);
  useEffect(() => { load(); }, []);

  async function borrow(toolId) {
    await fetch('/api/loans', { method: 'POST', headers, body: JSON.stringify({ toolId }) });
    setMessage('Borrowed');
    load();
  }

  return (
    <main>
      <h1>Toolshed, north branch</h1>
      <ul>
        {tools.map((t) => (
          <li key={t.id}>
            {t.name} ({t.stock} left) <button onClick={() => borrow(t.id)}>Borrow {t.name}</button>
          </li>
        ))}
      </ul>
      <p role="status">{message}</p>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock server/auth.js
// Stands in for the session you built in repair 1.
const users = {
  ada: { name: 'ada', role: 'member', branch: 'north' },
  cy: { name: 'cy', role: 'member', branch: 'north' },
  ben: { name: 'ben', role: 'member', branch: 'south' },
  sana: { name: 'sana', role: 'staff', branch: 'north' },
};
export const currentUser = (req) => users[req.get('x-user')] ?? users.ada;
// Asks another service whether the member owes fees. It takes a moment.
export const checkStanding = () => new Promise((done) => setTimeout(done, 20));
== lock server/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table tools (id integer primary key, name text, branch text, stock integer);
  create table loans (id integer primary key, tool_id integer, member text, branch text, returned integer default 0);
  insert into tools values (1, 'Drill', 'north', 1), (2, 'Saw', 'north', 3), (3, 'Ladder', 'south', 2);
  insert into loans (tool_id, member, branch) values (2, 'cy', 'north'), (3, 'ben', 'south');
`);
== solve server/index.js
import express from 'express';
import { db } from './db.js';
import { currentUser, checkStanding } from './auth.js';

const app = express();
app.use(express.json());

app.get('/api/tools', (req, res) => {
  const user = currentUser(req);
  res.json(db.prepare('select * from tools where branch = ?').all(user.branch));
});

app.get('/api/loans', (req, res) => {
  const user = currentUser(req);
  const rows = user.role === 'staff'
    ? db.prepare('select * from loans where branch = ?').all(user.branch)
    : db.prepare('select * from loans where member = ?').all(user.name);
  res.json(rows);
});

app.post('/api/loans', async (req, res) => {
  const user = currentUser(req);
  const tool = db.prepare('select * from tools where id = ? and branch = ?').get(req.body?.toolId ?? null, user.branch);
  if (!tool) return res.sendStatus(404);
  await checkStanding(user);
  const taken = db.prepare('update tools set stock = stock - 1 where id = ? and stock > 0').run(tool.id);
  if (taken.changes !== 1) return res.sendStatus(409);
  db.prepare('insert into loans (tool_id, member, branch) values (?, ?, ?)').run(tool.id, user.name, tool.branch);
  res.status(201).json({ ok: true });
});

app.post('/api/loans/:id/return', (req, res) => {
  const user = currentUser(req);
  const loan = db.prepare('select * from loans where id = ?').get(req.params.id);
  const mayReturn = loan && (loan.member === user.name || (user.role === 'staff' && loan.branch === user.branch));
  if (!mayReturn) return res.sendStatus(404);
  const changed = db.prepare('update loans set returned = 1 where id = ? and returned = 0').run(loan.id);
  if (changed.changes !== 1) return res.sendStatus(409);
  db.prepare('update tools set stock = stock + 1 where id = ?').run(loan.tool_id);
  res.json({ ok: true });
});

app.listen(3000);
== solve src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [tools, setTools] = useState([]);
  const [message, setMessage] = useState('');
  const headers = { 'x-user': 'ada', 'content-type': 'application/json' };

  const load = () => fetch('/api/tools', { headers }).then((r) => r.json()).then(setTools);
  useEffect(() => { load(); }, []);

  async function borrow(toolId) {
    const res = await fetch('/api/loans', { method: 'POST', headers, body: JSON.stringify({ toolId }) });
    setMessage(res.status === 409 ? 'Someone got there first' : res.ok ? 'Borrowed' : 'Could not borrow that');
    load();
  }

  return (
    <main>
      <h1>Toolshed, north branch</h1>
      <ul>
        {tools.map((t) => (
          <li key={t.id}>
            {t.name} ({t.stock} left) <button onClick={() => borrow(t.id)}>Borrow {t.name}</button>
          </li>
        ))}
      </ul>
      <p role="status">{message}</p>
    </main>
  );
}
== wrong server/index.js | checking the stock again after the wait but never looking at who returns a loan
import express from 'express';
import { db } from './db.js';
import { currentUser, checkStanding } from './auth.js';

const app = express();
app.use(express.json());
app.get('/api/tools', (req, res) => res.json(db.prepare('select * from tools where branch = ?').all(currentUser(req).branch)));
app.get('/api/loans', (req, res) => {
  const u = currentUser(req);
  res.json(u.role === 'staff' ? db.prepare('select * from loans where branch = ?').all(u.branch) : db.prepare('select * from loans where member = ?').all(u.name));
});
app.post('/api/loans', async (req, res) => {
  const u = currentUser(req);
  const tool = db.prepare('select * from tools where id = ? and branch = ?').get(req.body.toolId, u.branch);
  if (!tool) return res.sendStatus(404);
  await checkStanding(u);
  const taken = db.prepare('update tools set stock = stock - 1 where id = ? and stock > 0').run(tool.id);
  if (taken.changes !== 1) return res.sendStatus(409);
  db.prepare('insert into loans (tool_id, member, branch) values (?, ?, ?)').run(tool.id, u.name, tool.branch);
  res.status(201).json({ ok: true });
});
app.post('/api/loans/:id/return', (req, res) => {
  const loan = db.prepare('select * from loans where id = ?').get(req.params.id);
  const changed = db.prepare('update loans set returned = 1 where id = ? and returned = 0').run(loan.id);
  if (changed.changes !== 1) return res.sendStatus(409);
  db.prepare('update tools set stock = stock + 1 where id = ?').run(loan.tool_id);
  res.json({ ok: true });
});
app.listen(3000);
== wrong server/index.js | scoping every route but still checking stock before the wait and writing after it
import express from 'express';
import { db } from './db.js';
import { currentUser, checkStanding } from './auth.js';

const app = express();
app.use(express.json());
app.get('/api/tools', (req, res) => res.json(db.prepare('select * from tools where branch = ?').all(currentUser(req).branch)));
app.get('/api/loans', (req, res) => {
  const u = currentUser(req);
  res.json(u.role === 'staff' ? db.prepare('select * from loans where branch = ?').all(u.branch) : db.prepare('select * from loans where member = ?').all(u.name));
});
app.post('/api/loans', async (req, res) => {
  const u = currentUser(req);
  const tool = db.prepare('select * from tools where id = ? and branch = ?').get(req.body.toolId, u.branch);
  if (!tool) return res.sendStatus(404);
  if (tool.stock < 1) return res.sendStatus(409);
  await checkStanding(u);
  db.prepare('update tools set stock = stock - 1 where id = ?').run(tool.id);
  db.prepare('insert into loans (tool_id, member, branch) values (?, ?, ?)').run(tool.id, u.name, tool.branch);
  res.status(201).json({ ok: true });
});
app.post('/api/loans/:id/return', (req, res) => {
  const u = currentUser(req);
  const loan = db.prepare('select * from loans where id = ?').get(req.params.id);
  if (!loan || !(loan.member === u.name || (u.role === 'staff' && loan.branch === u.branch))) return res.sendStatus(404);
  const changed = db.prepare('update loans set returned = 1 where id = ? and returned = 0').run(loan.id);
  if (changed.changes !== 1) return res.sendStatus(409);
  db.prepare('update tools set stock = stock + 1 where id = ?').run(loan.tool_id);
  res.json({ ok: true });
});
app.listen(3000);
== tests
const as = (name) => ({ 'x-user': name });
const borrow = (name, toolId, extra) => api.post('/api/loans', { toolId, ...extra }, as(name));
const give = (name, id) => api.post(`/api/loans/${id}/return`, {}, as(name));
const stock = (id) => db('select stock from tools where id = ?', id)[0].stock;

test('members see their own loans, staff see their branch', async () => {
  await borrow('ada', 2);
  expect((await api.get('/api/loans', undefined, as('ada'))).data.map((l) => l.member)).toEqual(['ada']);
  expect((await api.get('/api/loans', undefined, as('sana'))).data.map((l) => l.member).sort()).toEqual(['ada', 'cy']);
});
test('the borrower is whoever is signed in, from their own branch', async () => {
  expect((await borrow('ada', 2, { member: 'cy' })).status).toBe(201);
  expect(db('select member from loans where id = 3')[0].member).toBe('ada');
  expect((await borrow('ada', 3)).status).toBe(404);
  expect(stock(3)).toBe(2);
});
test('two people cannot both take the last drill', async () => {
  const both = await Promise.all([borrow('ada', 1), borrow('cy', 1)]);
  expect(both.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(stock(1)).toBe(0);
});
test('only the borrower or their branch staff can return a loan', async () => {
  expect((await give('ada', 1)).status).toBe(404);
  expect((await give('ben', 1)).status).toBe(404);
  expect((await give('sana', 2)).status).toBe(404);
  expect((await give('cy', 1)).status).toBe(200);
});
test('a loan is returned once, and a missing one is 404', async () => {
  expect((await give('sana', 1)).status).toBe(200);
  expect((await give('sana', 1)).status).toBe(409);
  expect(stock(2)).toBe(4);
  expect((await give('sana', 99)).status).toBe(404);
});
test('the page says when someone got there first', async () => {
  const button = await screen.findByRole('button', { name: /borrow drill/i });
  await borrow('cy', 1);
  await user.click(button);
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Someone got there first'));
});
== hint
The list, the borrow and the return each need their own question: whose rows, whose tool, whose loan.
== hint
Let the database decide the race: `update tools set stock = stock - 1 where id = ? and stock > 0`, then look at `changes`.
== hint
The same pattern stops a double return: `where id = ? and returned = 0`.
== why
Three routes had the same missing question, which is why fixing only the reported one isn't enough. The race needed no attacker, only two neighbours and one drill. A real database would also wrap the stock change and the insert in a transaction.
@end

## Repair 3: what people type

@web fullstack Reviews, search and photo names
Three inputs are trusted that shouldn't be.
- Review text must show as text, with its line breaks kept.
- `GET /api/reviews?q=` must treat `q` as text to find, including `'`, `%` and `_`.
- `GET /api/photos/:name` may only ever read files inside `photos`. Anything else gets `404`.
== file server/index.js
import express from 'express';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { db } from './db.js';

const app = express();

app.get('/api/reviews', (req, res) => {
  const q = req.query.q ?? '';
  res.json(db.prepare(`select id, body, photo from reviews where body like '%${q}%'`).all());
});

app.get('/api/photos/:name', (req, res) => {
  const file = path.join('photos', req.params.name);
  res.type('image/svg+xml').send(readFileSync(file, 'utf8'));
});

app.listen(3000);
== file src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch('/api/reviews').then((r) => r.json()).then(setReviews);
  }, []);

  return (
    <main>
      <h1>Reviews</h1>
      <ul>
        {reviews.map((r) => (
          <li key={r.id} dangerouslySetInnerHTML={{ __html: r.body.replaceAll('\n', '<br>') }} />
        ))}
      </ul>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock server/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table reviews (id integer primary key, body text, photo text)');
const add = db.prepare('insert into reviews (body, photo) values (?, ?)');
add.run('Good drill.\nBattery was full.', 'drill.svg');
add.run('<img src="x" onerror="document.title=1"> nice saw', 'saw.svg');
add.run("Ladder's 100% solid", 'ladder.svg');
== lock photos/drill.svg
<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="12"/></svg>
== lock secrets.txt
PAYMENT_KEY=test_do_not_serve
== solve server/index.js
import express from 'express';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { db } from './db.js';

const app = express();

app.get('/api/reviews', (req, res) => {
  const q = String(req.query.q ?? '').replace(/[\\%_]/g, '\\$&');
  res.json(db.prepare("select id, body, photo from reviews where body like ? escape '\\'").all(`%${q}%`));
});

app.get('/api/photos/:name', (req, res) => {
  const base = path.resolve('photos');
  const file = path.resolve(base, req.params.name);
  if (!file.startsWith(base + path.sep) || !existsSync(path.join('photos', path.relative(base, file)))) return res.sendStatus(404);
  res.set('X-Content-Type-Options', 'nosniff');
  res.type('image/svg+xml').send(readFileSync(path.join('photos', path.relative(base, file)), 'utf8'));
});

app.listen(3000);
== solve src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch('/api/reviews').then((r) => r.json()).then(setReviews);
  }, []);

  return (
    <main>
      <h1>Reviews</h1>
      <ul>
        {reviews.map((r) => (
          <li key={r.id} style={{ whiteSpace: 'pre-wrap' }}>{r.body}</li>
        ))}
      </ul>
    </main>
  );
}
== wrong server/index.js | binding the search but leaving % and _ as wildcards
import express from 'express';
import { readFileSync, existsSync } from 'node:fs';
import { db } from './db.js';

const app = express();
app.get('/api/reviews', (req, res) => {
  res.json(db.prepare('select id, body, photo from reviews where body like ?').all(`%${req.query.q ?? ''}%`));
});
app.get('/api/photos/:name', (req, res) => {
  if (!/^[a-z]+\.svg$/.test(req.params.name) || !existsSync('photos/' + req.params.name)) return res.sendStatus(404);
  res.type('image/svg+xml').send(readFileSync('photos/' + req.params.name, 'utf8'));
});
app.listen(3000);
== wrong server/index.js | removing "../" once from the photo name
import express from 'express';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { db } from './db.js';

const app = express();
app.get('/api/reviews', (req, res) => {
  const q = String(req.query.q ?? '').replace(/[\\%_]/g, '\\$&');
  res.json(db.prepare("select id, body, photo from reviews where body like ? escape '\\'").all(`%${q}%`));
});
app.get('/api/photos/:name', (req, res) => {
  const file = path.join('photos', req.params.name.replace('../', ''));
  if (!existsSync(file)) return res.sendStatus(404);
  res.type('image/svg+xml').send(readFileSync(file, 'utf8'));
});
app.listen(3000);
== tests
const find = async (q) => (await api.get('/api/reviews?' + new URLSearchParams({ q }))).data.map((r) => r.id);

test('review text is shown as text, not turned into elements', async () => {
  await screen.findByText(/nice saw/);
  expect($$('li img')).toHaveLength(0);
  expect(screen.getByText(/nice saw/).textContent).toContain('<img');
});
test('line breaks are kept', async () => {
  const item = await screen.findByText(/Battery was full/);
  expect(item.textContent).toContain('\n');
  expect(css(item, 'whiteSpace')).toMatch(/pre/);
});
test('search finds ordinary words and apostrophes', async () => {
  expect(await find('drill')).toEqual([1]);
  expect(await find("Ladder's")).toEqual([3]);
});
test('% and _ are searched for, not treated as wildcards', async () => {
  expect(await find('%')).toEqual([3]);
  expect(await find('_')).toEqual([]);
});
test('search text cannot change the query', async () => {
  expect(await find("zzz' or 1=1 --")).toEqual([]);
});
test('a real photo is served', async () => {
  const r = await api.get('/api/photos/drill.svg');
  expect(r.status).toBe(200);
  expect(r.text).toContain('<svg');
});
test('names that climb out of the folder get 404', async () => {
  for (const name of ['..%2Fsecrets.txt', '..%2F..%2Fsecrets.txt', '....%2F%2F..%2Fsecrets.txt', '..%2Fphotos%2F..%2Fsecrets.txt', 'nothing.svg']) {
    const r = await api.get('/api/photos/' + name);
    expect(r.status, name).toBe(404);
    expect(r.text).not.toContain('PAYMENT');
  }
});
== hint
React already shows `{r.body}` as text. `white-space: pre-wrap` keeps the line breaks without any HTML.
== hint
Bind the search value, and put a backslash before `\`, `%` and `_` in it. Then add `escape '\'` to the `like`.
== hint
Resolve the full path first, then require it to start with the `photos` folder plus `path.sep`.
== why
All three were the same mistake: a value that should be data was allowed to act as HTML, SQL or a path. In a real app, storing photos under names you generate would remove the path question altogether.
@end

## Repair 4: what the server gives away

@web api Headers, errors, logs and the key
The old payment key sits in the code and has been revoked. The new one is in `.env`. Also: send `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'` on every reply; give each request an id in `x-request-id`; make unexpected errors say only `Something went wrong`; and replace the body dump with one JSON log line per refund attempt: `event: 'refund'`, `requestId`, `actor`, `loanId`, `outcome` (`'ok'` or `'refused'`).
== file server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { pay } from './payments.js';

const KEY = 'test_old_91c4';
const app = express();
app.use(express.json());

app.post('/refunds', (req, res) => {
  console.log('refund', JSON.stringify(req.body), JSON.stringify(req.headers));
  if (req.get('x-role') !== 'staff') return res.sendStatus(403);
  res.json(pay(KEY, req.body.loanId, req.body.card));
});

app.use((err, req, res, next) => res.status(500).send(err.stack));

app.listen(3000);
== lock payments.js
// A pretend payment service.
export function pay(key, loanId, card) {
  if (key !== 'test_new_5e07') throw new Error('payment key revoked at api.pay.internal:8443');
  if (loanId === 13) throw new Error('timeout talking to api.pay.internal:8443');
  return { ok: true, loanId };
}
== lock .env
PAYMENT_KEY=test_new_5e07
== solve server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { pay } from './payments.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  req.id = randomUUID();
  res.set({
    'x-request-id': req.id,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
  });
  next();
});
app.use(express.json({ limit: '10kb' }));

function record(req, outcome) {
  console.log(JSON.stringify({
    event: 'refund',
    requestId: req.id,
    actor: String(req.get('x-user') ?? 'unknown').replace(/[\r\n]/g, ''),
    loanId: Number(req.body?.loanId),
    outcome,
  }));
}

app.post('/refunds', (req, res) => {
  if (req.get('x-role') !== 'staff') {
    record(req, 'refused');
    return res.sendStatus(403);
  }
  const result = pay(process.env.PAYMENT_KEY, req.body?.loanId, req.body?.card);
  record(req, 'ok');
  res.json(result);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(JSON.stringify({ requestId: req.id, stack: err.stack }));
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request', requestId: req.id });
});

app.listen(3000);
== wrong server.js | logging only the refunds that succeed, so attempts that were refused leave no trace
import express from 'express';
import { randomUUID } from 'node:crypto';
import { pay } from './payments.js';

const app = express();
app.use((req, res, next) => {
  req.id = randomUUID();
  res.set({ 'x-request-id': req.id, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" });
  next();
});
app.use(express.json());
app.post('/refunds', (req, res) => {
  if (req.get('x-role') !== 'staff') return res.sendStatus(403);
  const result = pay(process.env.PAYMENT_KEY, req.body.loanId, req.body.card);
  console.log(JSON.stringify({ event: 'refund', requestId: req.id, actor: req.get('x-user'), loanId: req.body.loanId, outcome: 'ok' }));
  res.json(result);
});
app.use((err, req, res, next) => res.status(500).json({ error: 'Something went wrong' }));
app.listen(3000);
== tests
const card = '4000-TEST-CARD';
const refund = (role, loanId = 7) => api.post('/refunds', { loanId, card }, { 'x-role': role, 'x-user': 'sana' });
const events = () => logs().flatMap((t) => { try { const o = JSON.parse(t); return o.event ? [o] : []; } catch { return []; } });

test('staff can still refund, with the new key', async () => {
  expect((await refund('staff')).data).toEqual({ ok: true, loanId: 7 });
  expect(source('server.js')).not.toContain('test_old');
  expect(source('server.js')).not.toContain('test_new');
});
test('every reply carries both headers and its own id', async () => {
  for (const r of [await refund('staff'), await refund('member'), await refund('staff', 13)]) {
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.headers['content-security-policy']).toContain("default-src 'none'");
    expect(r.headers['x-request-id']).toBeTruthy();
  }
});
test('a failure says nothing about the inside', async () => {
  const r = await refund('staff', 13);
  expect(r.status).toBe(500);
  expect(r.data.error).toBe('Something went wrong');
  expect(r.text).not.toContain('internal');
});
test('allowed and refused attempts are both recorded', async () => {
  const ok = await refund('staff');
  await refund('member');
  expect(events().map((e) => e.outcome)).toEqual(['ok', 'refused']);
  expect(events()[0]).toMatchObject({ event: 'refund', actor: 'sana', loanId: 7, requestId: ok.headers['x-request-id'] });
});
test('card details never reach the log', async () => {
  await refund('staff');
  await refund('member');
  await refund('staff', 13);
  expect(logs().join(' ')).not.toContain('TEST-CARD');
});
== hint
`process.env.PAYMENT_KEY` reads the new key. Set the headers and the id in a middleware placed first.
== hint
Write one small function that logs a refund attempt, and call it both where you refuse and where you succeed.
== why
The key had to be revoked before anything else, because the old one stays in the code's history. The dump of body and headers would have put card numbers and session cookies in a file that many people can read.
@end

## Tell the committee

@open Write the report to Toolshed's committee: what was wrong, what you fixed, what members need to do and what's left. They aren't programmers.
== model
**What happened.** A member could see other people's loans, and accounts could be taken over. We can't yet say whether anyone else's data was viewed, because the old logs didn't record it.

**Fixed, each with a test.** Sign-in now uses unguessable sessions and limits wrong passwords. Members see only their own loans, and staff only their branch's. Two people can no longer borrow the same last tool. Reviews, search and photos treat what people type as plain text. The exposed payment key was cancelled and replaced, and refunds are now recorded.

**Please do.** Everyone will be signed out once. Please choose a new password that you use nowhere else, and if you used the old one on other sites, change it there too. A named committee member should decide, with advice, whether this must be reported to the data protection authority, noting when we learned of it.

**Still open.** No second sign-in step for staff (planned next month, owner: Sam). No defence against someone flooding the site beyond the host's (accepted for now). Backups haven't been test restored (owner: Jo, this week).
== rubric
- Uses words a non-programmer follows
- Says what is known and what can't be known
- Says what members or the committee must do, including the notification decision
- Lists what's left, each as accepted or owned
- Claims no more safety than the tests show
@end

@ask
? Is Toolshed secure now?
It's safer in the ways you tested. Nobody can prove there's no other weakness, so keep the tests, review each change and keep watching the logs.
? Which habit from this course matters most?
Asking, at every boundary, who is sending this, what they're allowed to do and what happens if the value is hostile.
? Where do I go from here?
Read the OWASP ASVS requirements against something you've built and write down where it falls short. Then fix the top one.
@end

@card After fixing a security bug, which two tests do you keep? :: One that the bad request is refused, and one that honest use still works.
@card Why look for siblings of a bug? :: A missing check is usually a habit, so other routes often lack it too.
