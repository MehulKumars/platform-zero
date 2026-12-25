---
title: Sessions and cookies
goal: Keep someone logged in with a cookie and a session table, and end the session properly.
min: 16
needs: api/express, api/sql-from-code
---
HTTP forgets you between requests. A **cookie** is how you're remembered: the server sends a small piece of text, and the browser sends it back with every later request. This server uses one to remember who logged in. See if you can become `boss`.

@demo api Anyone can be anyone
Before you log in, send `GET /me` with the header `cookie: user=boss`.
== file server.js
import express from 'express';
import { readCookie } from './cookies.js';

const app = express();

app.post('/login', (req, res) => {
  res.cookie('user', 'ada');
  res.json({ loggedIn: 'ada' });
});

app.get('/me', (req, res) => {
  res.json({ you: readCookie(req, 'user') ?? null });
});

app.listen(3000);
== file cookies.js
export function readCookie(req, name) {
  const pairs = (req.headers.cookie ?? '').split(';').map((pair) => pair.trim());
  return pairs.find((pair) => pair.startsWith(name + '='))?.slice(name.length + 1);
}
== tests
test('the server believes whatever the cookie says', async () => {
  const r = await api.get('/me', undefined, { cookie: 'user=boss' });
  expect(r.data).toEqual({ you: 'boss' });
});
== why
A cookie lives on the caller's machine. They can read it, change it or type a new one into a request. The server has to treat it as a claim, not as a fact.
@end

The fix is to send something that means nothing by itself: a long random **session id**. The server keeps a table that says which id belongs to whom. Guessing a valid id is hopeless, and the server can delete a row whenever it likes.

@web api Log in with a session
On a successful login, make a random id with `randomBytes(32).toString('hex')`, save it in `sessions` to expire in one day, and send it as a cookie named `sid` with `HttpOnly`, `Secure` and `SameSite=Lax`. `GET /me` answers `{"name": ...}` for a live session, and `401` otherwise.
== file server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { readCookie } from './cookies.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  res.cookie('sid', String(user.id));
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const id = readCookie(req, 'sid');
  const user = db.prepare('select name from users where id = ?').get(id ?? null);
  if (!user) return res.status(401).json({ error: 'Log in first' });
  res.json(user);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text unique not null);
  create table sessions (
    id text primary key,
    user_id integer not null references users(id),
    expires_at integer not null -- milliseconds, like Date.now()
  );
  insert into users (id, name) values (1, 'ada'), (2, 'grace');
`);
== lock accounts.js
import { db } from './db.js';

// A stand-in. The next lesson stores passwords properly.
const passwords = { ada: 'tandem-bicycle-river', grace: 'orange-window-kettle' };

export function checkLogin(name, password) {
  if (!password || passwords[name] !== password) return undefined;
  return db.prepare('select id, name from users where name = ?').get(name);
}
== lock cookies.js
export function readCookie(req, name) {
  const pairs = (req.headers.cookie ?? '').split(';').map((pair) => pair.trim());
  return pairs.find((pair) => pair.startsWith(name + '='))?.slice(name.length + 1);
}
== solve server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { readCookie } from './cookies.js';

const DAY = 24 * 60 * 60 * 1000;
const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id, user_id, expires_at) values (?, ?, ?)')
    .run(sid, user.id, Date.now() + DAY);
  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: DAY });
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const user = db.prepare(`
    select users.name from sessions
    join users on users.id = sessions.user_id
    where sessions.id = ? and sessions.expires_at > ?
  `).get(readCookie(req, 'sid') ?? null, Date.now());
  if (!user) return res.status(401).json({ error: 'Log in first' });
  res.json(user);
});

app.listen(3000);
== wrong server.js | trusting the browser to drop the cookie, and never checking the expiry on the server
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { readCookie } from './cookies.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id, user_id, expires_at) values (?, ?, ?)')
    .run(sid, user.id, Date.now() + 86400000);
  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 86400000 });
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const user = db.prepare('select users.name from sessions join users on users.id = sessions.user_id where sessions.id = ?')
    .get(readCookie(req, 'sid') ?? null);
  if (!user) return res.status(401).json({ error: 'Log in first' });
  res.json(user);
});

app.listen(3000);
== wrong server.js | a random id, but no cookie flags
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { readCookie } from './cookies.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id, user_id, expires_at) values (?, ?, ?)')
    .run(sid, user.id, Date.now() + 86400000);
  res.cookie('sid', sid);
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const user = db.prepare('select users.name from sessions join users on users.id = sessions.user_id where sessions.id = ? and expires_at > ?')
    .get(readCookie(req, 'sid') ?? null, Date.now());
  if (!user) return res.status(401).json({ error: 'Log in first' });
  res.json(user);
});

app.listen(3000);
== tests
const login = (name = 'ada') => api.post('/login', { name, password: name === 'ada' ? 'tandem-bicycle-river' : 'orange-window-kettle' });
const sidOf = (r) => /^sid=([^;]*)/.exec(r.cookies[0] ?? '')?.[1] ?? '';

test('the sid cookie is HttpOnly, Secure and SameSite', async () => {
  const cookie = (await login()).cookies[0];
  expect(cookie).toMatch(/^sid=/);
  expect(cookie).toMatch(/HttpOnly/i);
  expect(cookie).toMatch(/Secure/i);
  expect(cookie).toMatch(/SameSite=(Lax|Strict)/i);
});
test('the id is long, random and new at every login', async () => {
  const first = sidOf(await login());
  const second = sidOf(await login());
  expect(first.length).toBeGreaterThanOrEqual(32);
  expect(first).not.toBe(second);
});
test('GET /me knows who is logged in', async () => {
  await login('grace');
  expect((await api.get('/me')).data.name).toBe('grace');
});
test('a made-up cookie gets 401', async () => {
  expect((await api.get('/me', undefined, { cookie: 'sid=1' })).status).toBe(401);
});
test('an expired session in the table gets 401', async () => {
  await login();
  expect((await api.get('/me')).status).toBe(200);
  db('update sessions set expires_at = 0');
  expect((await api.get('/me')).status).toBe(401);
});
test('a wrong password gets no cookie', async () => {
  const r = await api.post('/login', { name: 'ada', password: 'guess' });
  expect(r.status).toBe(401);
  expect(r.cookies).toHaveLength(0);
});
== hint
Three things happen at login: make the id, insert the row, set the cookie. `res.cookie(name, value, options)` takes `httpOnly`, `secure`, `sameSite` and `maxAge` in milliseconds.
== hint
`GET /me` has to find the session row by its id, and only if `expires_at` is still later than `Date.now()`.
== hint
One query can do it: `from sessions join users on users.id = sessions.user_id where sessions.id = ? and sessions.expires_at > ?`.
== why
`maxAge` asks the browser to forget the cookie. A thief's script ignores that, so the date in your table is the one that counts.
@end

The three flags each close a different door.

@sort Which protection deals with this?
== buckets
HttpOnly
Secure
SameSite
Expiry checked on the server
== items
1 A script injected into your page tries to read `document.cookie` | HttpOnly hides the cookie from page scripts. They can still send requests that carry it, so you must still prevent injected scripts.
2 Someone on the café Wi-Fi watches a request go out over plain `http://` | A Secure cookie is sent over HTTPS only.
3 A form on another website posts to your `/transfer` while you're logged in | With Lax or Strict, the browser leaves the cookie off that cross-site POST. This attack is called CSRF.
4 A cookie copied from a library computer is replayed next month | Only the server's own expiry date stops a copy.
== why
None of the three flags helps once someone holds the value. That's what expiry and logging out are for.
@end

## Ending a session

Logging out means deleting the row. Clearing the cookie is politeness: it tidies one browser, while a copy of the id elsewhere keeps working for as long as the row exists. "Log out everywhere", for a lost phone, deletes every row for that user. You can do that because the server holds the list.

@web api Log out here, and everywhere
Add `POST /logout`, which deletes this session's row and clears the cookie. Add `POST /logout-all`, which deletes every session row of the logged-in user, and answers `401` without one.
== file server.js
import express from 'express';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { createSession, findSession } from './sessions.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  createSession(res, user.id);
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const session = findSession(req);
  if (!session) return res.status(401).json({ error: 'Log in first' });
  res.json({ userId: session.user_id });
});

// POST /logout and POST /logout-all

app.listen(3000);
== lock sessions.js
import { randomBytes } from 'node:crypto';
import { db } from './db.js';

const DAY = 24 * 60 * 60 * 1000;
const options = { httpOnly: true, secure: true, sameSite: 'lax' };

export function createSession(res, userId) {
  const id = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id, user_id, expires_at) values (?, ?, ?)')
    .run(id, userId, Date.now() + DAY);
  res.cookie('sid', id, { ...options, maxAge: DAY });
}

// The live session for this request: { id, user_id }, or undefined.
export function findSession(req) {
  const id = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  return db.prepare('select id, user_id from sessions where id = ? and expires_at > ?')
    .get(id ?? null, Date.now());
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text unique not null);
  create table sessions (
    id text primary key,
    user_id integer not null references users(id),
    expires_at integer not null
  );
  insert into users (id, name) values (1, 'ada'), (2, 'grace');
`);
== lock accounts.js
import { db } from './db.js';

const passwords = { ada: 'tandem-bicycle-river', grace: 'orange-window-kettle' };

export function checkLogin(name, password) {
  if (!password || passwords[name] !== password) return undefined;
  return db.prepare('select id, name from users where name = ?').get(name);
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { createSession, findSession } from './sessions.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  createSession(res, user.id);
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const session = findSession(req);
  if (!session) return res.status(401).json({ error: 'Log in first' });
  res.json({ userId: session.user_id });
});

app.post('/logout', (req, res) => {
  const session = findSession(req);
  if (session) db.prepare('delete from sessions where id = ?').run(session.id);
  res.clearCookie('sid');
  res.status(204).end();
});

app.post('/logout-all', (req, res) => {
  const session = findSession(req);
  if (!session) return res.status(401).json({ error: 'Log in first' });
  db.prepare('delete from sessions where user_id = ?').run(session.user_id);
  res.clearCookie('sid');
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | clearing the cookie and leaving the session alive
import express from 'express';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { createSession, findSession } from './sessions.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  createSession(res, user.id);
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const session = findSession(req);
  if (!session) return res.status(401).json({ error: 'Log in first' });
  res.json({ userId: session.user_id });
});

app.post('/logout', (req, res) => {
  res.clearCookie('sid');
  res.status(204).end();
});

app.post('/logout-all', (req, res) => {
  if (!findSession(req)) return res.status(401).json({ error: 'Log in first' });
  res.clearCookie('sid');
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | "everywhere" deleting every user's sessions
import express from 'express';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { createSession, findSession } from './sessions.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  createSession(res, user.id);
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const session = findSession(req);
  if (!session) return res.status(401).json({ error: 'Log in first' });
  res.json({ userId: session.user_id });
});

app.post('/logout', (req, res) => {
  const session = findSession(req);
  if (session) db.prepare('delete from sessions where id = ?').run(session.id);
  res.clearCookie('sid');
  res.status(204).end();
});

app.post('/logout-all', (req, res) => {
  if (!findSession(req)) return res.status(401).json({ error: 'Log in first' });
  db.exec('delete from sessions');
  res.clearCookie('sid');
  res.status(204).end();
});

app.listen(3000);
== tests
const login = (name = 'ada') => api.post('/login', { name, password: name === 'ada' ? 'tandem-bicycle-river' : 'orange-window-kettle' });
const count = (userId) => db('select count(*) as n from sessions where user_id = ?', userId)[0].n;

test('logging out deletes the session row', async () => {
  await login();
  const r = await api.post('/logout');
  expect(r.status).toBeLessThan(300);
  expect(count(1)).toBe(0);
});
test('a copy of the old cookie stops working', async () => {
  const copy = (await login()).cookies[0].split(';')[0];
  await api.post('/logout');
  expect((await api.get('/me', undefined, { cookie: copy })).status).toBe(401);
});
test('the browser is told to drop the cookie', async () => {
  await login();
  const r = await api.post('/logout');
  expect(r.cookies.join('\n')).toMatch(/^sid=;.*(Max-Age=0|1970)/im);
});
test('logging out on one device leaves the other signed in', async () => {
  await login();
  await login();
  await api.post('/logout');
  expect(count(1)).toBe(1);
});
test('logging out everywhere ends all your sessions and nobody else\'s', async () => {
  await login('grace');
  await login('ada');
  await login('ada');
  await api.post('/logout-all');
  expect(count(1)).toBe(0);
  expect(count(2)).toBe(1);
});
test('logging out everywhere needs a live session', async () => {
  expect((await api.post('/logout-all')).status).toBe(401);
});
== hint
`findSession(req)` already gives you the session's `id` and `user_id`.
== hint
One route deletes `where id = ?`, the other `where user_id = ?`. Both then call `res.clearCookie('sid')`.
== why
Call "log out everywhere" after a password change too. If someone else was signed in, changing the password alone wouldn't remove them.
@end

One last trap. Suppose an attacker manages to put a `sid` they chose into your browser, and then you log in.

@spot js Which line lets the attacker share your session?
== code
app.post('/login', (req, res) => {
  const user = checkLogin(req.body.name, req.body.password);  ~~ The password is checked before anything is created.
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });  ~~ One message for both mistakes. That's what you want.
  const sid = readCookie(req, 'sid') ?? randomBytes(32).toString('hex'); //!!
  saveSession(sid, user.id);  ~~ Storing the id against the user is how sessions work.
  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });  ~~ These three flags are right.
  res.json({ name: user.name });
});
== why
This is **session fixation**. The id the attacker planted becomes a logged-in id, and they already know it. Always make a new id at login, and never adopt one the caller sent.
@end

@ask
? Why not keep the session id in `localStorage`?
Any script on your page can read `localStorage`, including an injected one. An `HttpOnly` cookie can't be read that way.
? How long should a session last?
It depends on what it protects. A bank might end it after some minutes of no use, a recipe site after weeks. Many apps set both an idle limit and a total limit, and ask for the password again before anything serious.
? Should the table hold the id itself?
Better to store `createHash('sha256').update(sid).digest('hex')` and look up by that. Then a leaked copy of the table can't be used to log in.
? Will a `Secure` cookie work on my own machine?
Browsers differ on plain `http://localhost`. If the cookie vanishes in one of them, run your development server over HTTPS, and keep the flag on in production.
@end

@card What should a session cookie contain? :: A long random id that means nothing by itself. The server keeps who it belongs to.
@card What do HttpOnly, Secure and SameSite each do? :: Hidden from page scripts. Sent over HTTPS only. Left off most cross-site requests.
@card How do you prevent session fixation? :: Issue a new session id at login. Never reuse one the caller sent.
