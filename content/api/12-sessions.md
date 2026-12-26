---
title: Sessions and cookies
goal: Run a login's whole life, from the first cookie to logging out and expiry.
min: 20
v: 2
needs: api/express, api/sql-from-code
---
Ada signs in to her gym's booking site with her password. A second later she taps "My classes". To the server that's a new request from nobody in particular, because HTTP keeps nothing between requests.

@flow The server forgets at once
== between Ada's browser | Gym server
== steps
1 > 2 `POST /login` with my name and password
2 . checks the password: it's Ada
2 > 1 Welcome, Ada.
1 > 2 `GET /me`, a second later
2 . no idea who is asking
@end

A **cookie** fills the gap. The server sends a small piece of text, and the browser sends it back with later requests.

@word ~cookie, cookies :: A small piece of text a server gives a browser, which the browser sends back with later requests to that server, such as `user=ada`.

In the demo below, `readCookie` picks one cookie out of the request's `cookie` header, using `.startsWith()` to find the right name.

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
A cookie lives on the caller's machine. They can read it, change it or type a new one into a request. The server has to treat it as something the caller says, not as a fact.
@end

## Keep the facts on the server

A name in the cookie fails, because whoever sends the request picks the name. So the cookie holds something that means nothing by itself: a long random **session id**. A table on the server says whose it is.

@pic Who holds what
<svg viewBox="0 0 460 190">
  <text class="soft" x="90" y="24">Ada's browser</text>
  <rect class="box" x="10" y="40" width="160" height="96" rx="10"/>
  <text class="soft" x="90" y="74">cookie</text>
  <text class="code" x="90" y="106">sid = 9f2c…</text>
  <path d="M182 88h40"/>
  <path class="solid" d="M222 80l12 8-12 8z"/>
  <text class="soft" x="344" y="24">the server's table</text>
  <rect class="main" x="240" y="40" width="210" height="96" rx="10"/>
  <text class="code" x="345" y="74">hash(9f2c) → Ada</text>
  <text class="code" x="345" y="106">ends at 17:00</text>
  <text class="soft" x="230" y="172">The browser never learns what the id stands for.</text>
</svg>
== alt
The browser holds a cookie with a random id. The server holds a table row that says which user a hash of that id belongs to, and when it ends.
@end

One row of that table is a **session**: one login on one browser. The row holds a **hash** of the id, a scrambled fingerprint that can't be turned back into the id. A stolen copy of the table then gets nobody in.

@word ~session, sessions :: One login on one browser, kept as a row on the server, such as "this id is Ada until 17:00".
@word hash, hashes, hashing :: A fixed-length fingerprint of some data: the same input always gives the same result, and you can't work backwards to the input.

### Unguessable

Randomness is counted in **bits**, and each bit is one coin flip a guesser has to get right. OWASP, a foundation that publishes security guidance, asks for at least 64. The `node:crypto` module gives you both tools.

@anatomy js The two lines that make a session id
const id = randomBytes(32).toString('hex');
const hash = createHash('sha256').update(id).digest('hex');
== part randomBytes(32) :: 256 bits | 32 random bytes of 8 bits each, from a source made for secrets.
== part 'hex' :: As text | Writes the bytes as 64 characters, 0 to 9 and a to f.
== part createHash('sha256') :: Fingerprint | SHA-256 is a fast hash. Fast is fine here, because nobody can guess a 256 bit input.
== part .digest('hex') :: The result | Finishes the hash and writes it as text.
@end

@walk http Five requests and the table behind them
Read the `sessions` row under each step. The hash and the id are shortened.
== step
| row Request: POST /login
| row Reply: 200 | Set-Cookie: __Host-sid=9f2c
| row sessions: hash(9f2c) ada, expires 17:00
Ada's password is right. The server makes a new random id, stores its **hash** (a fingerprint that can't be turned back into the id) with her user id and an end time, and sends the id itself to her browser.
== step
| row Request: GET /me | Cookie: __Host-sid=9f2c
| row Reply: 200 ada
The browser adds the `Cookie` header on its own. The server hashes what arrived and looks for that row. It's there and not expired, so this is Ada.
== step
| row Request: POST /logout | Cookie: __Host-sid=9f2c
| row Reply: 204 | Set-Cookie: __Host-sid=; expired
| row sessions:
Two things happen. The row is deleted, and the browser is asked to drop its cookie.
== step
| ask: Someone copied the cookie before logout and sends it now. What do they get? :: 401, there is no row | 200, the cookie is still well formed | 200 until the original end time
| row Request: GET /me | Cookie: __Host-sid=9f2c
| row Reply: 401
The id still looks fine, but the server looks it up and finds nothing. Deleting the row is what ended the session.
== step
| row Request: POST /login
| row Reply: 200 | Set-Cookie: __Host-sid=b71d
| row sessions: hash(b71d) ada, expires 17:05
Logging in again makes a different id. The old one stays dead.
@end

## Rules that travel with the cookie

The server sets a cookie with a response header. After the first `;` come **attributes**: orders to the browser about when to send it back.

@anatomy http One Set-Cookie header
Set-Cookie: __Host-sid=9f2c; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=Lax
== part __Host-sid :: Name | The `__Host-` start is a promise the browser checks: `Secure`, `Path=/` and no `Domain`, or it refuses the cookie.
== part Max-Age=86400 :: Lifetime | Forget it after this many seconds.
== part HttpOnly :: No scripts | Page scripts can't read it.
== part Secure :: HTTPS only | Never sent over plain `http://` (localhost is usually an exception).
== part SameSite=Lax :: Other sites | Limits when requests started by another site carry it.
@end

### A site is wider than an origin

You know an **origin**: scheme, host and port. A **site** is only the scheme and the domain somebody registered. `SameSite` asks about the site.

@pic Two origins, one site
<svg viewBox="0 0 460 180">
  <rect class="dash" x="10" y="10" width="440" height="120" rx="12"/>
  <text x="230" y="38">one site: https + shop.com</text>
  <rect class="box" x="26" y="56" width="196" height="56" rx="8"/>
  <text class="code" x="124" y="89">app.shop.com</text>
  <rect class="box" x="238" y="56" width="196" height="56" rx="8"/>
  <text class="code" x="336" y="89">blog.shop.com</text>
  <text class="soft" x="230" y="158">each box is an origin of its own</text>
</svg>
== alt
A dashed outline for the site https and shop.com holds two solid boxes, app.shop.com and blog.shop.com, which are separate origins.
@end

So a request that a hacked `blog.shop.com` sends to your app is still "same site", and your cookie goes with it.

@rule Choosing SameSite and friends
| Setting | The browser sends the cookie |
|---|---|
| `SameSite=Strict` | never on a request coming from another site |
| `SameSite=Lax` | from another site only when the whole page navigates with a safe method, such as following a link |
| `SameSite=None` | from anywhere. Requires `Secure` |
| no `Domain` | only to the exact host that set it |
| `Domain=shop.com` | to `shop.com` **and every subdomain**, so it's wider |

Always write a `SameSite`: browsers choose different defaults.
@end

@sort Which protection deals with this?
== buckets
HttpOnly
Secure
SameSite
Expiry checked on the server
== items
1 A script injected into your page tries to read `document.cookie` | HttpOnly hides the cookie from page scripts. They can still send requests that carry it, so you must still prevent injected scripts.
2 Someone on the café Wi-Fi watches a request go out over plain `http://` | A Secure cookie is sent over HTTPS only.
3 A form on another website posts to your `/transfer` while you're logged in | With Lax or Strict, the browser leaves the cookie off that cross-site request. This attack is called CSRF.
4 A cookie copied from a library computer is replayed next month | Only the server's own expiry date stops a copy.
== why
None of the three flags helps once someone holds the value. That's what expiry and logging out are for.
@end

@quiz Your session cookie is `HttpOnly`, with `SameSite=None` because the page and API are on different sites. Another website submits a hidden form to your `/transfer`. What happens?
- The browser holds the cookie back, because it's `HttpOnly` | `HttpOnly` is about scripts **reading** the cookie. It has no say in which requests carry it.
+ The browser sends the cookie, and a server that only checks the session does the transfer | Right. This is CSRF (cross-site request forgery). The attacker never sees the cookie and doesn't need to.
- The form can't be submitted to another origin | Forms have always been able to post anywhere. The same origin rule stops the other page **reading** the reply.
@end

**CSRF** means another site gets your browser to send a request you didn't intend. `Lax` or `Strict` stops most of it, and the security lesson covers the rest.

## Build the login

Here's the whole login as a conversation. You'll write the server's side of it.

@flow What your two routes do
== between Browser | Your server | Database
== steps
1 > 2 `POST /login`, name and password
2 > 3 insert: hash of a new id, user, end time
2 > 1 `Set-Cookie` with the id itself
1 > 2 `GET /me`, cookie added by the browser
2 > 3 find a live row with hash of that id
2 > 1 `{"name": "ada"}`, or `401`
@end

In Express, `res.cookie` writes the header for you. Its options are the attributes, spelled in camelCase.

@anatomy js Setting the cookie
res.cookie('__Host-sid', id, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: DAY });
== part '__Host-sid' :: Name | `Path=/` is added unless you say otherwise.
== part id :: Value | The id itself. Only the hash goes in the table.
== part maxAge: DAY :: Lifetime | In **milliseconds** here, although the header counts seconds.
@end

The password check is written for you: `checkLogin(name, password)` returns the user, or `undefined`.

@web api Log in with a session
On a successful login, make a random id with `randomBytes(32).toString('hex')`. Save its SHA-256 hash in `sessions`, set to expire in one day, and send the id itself as a cookie named `__Host-sid` with `HttpOnly`, `Secure`, `SameSite=Lax` and `Path=/`. `GET /me` answers `{"name": ...}` for a live session, and `401` otherwise.
== file server.js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { readCookie } from './cookies.js';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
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
    id_hash text primary key,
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
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { readCookie } from './cookies.js';

const DAY = 24 * 60 * 60 * 1000;
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id_hash, user_id, expires_at) values (?, ?, ?)')
    .run(sha256(sid), user.id, Date.now() + DAY);
  res.cookie('__Host-sid', sid, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: DAY });
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const user = db.prepare(`
    select users.name from sessions
    join users on users.id = sessions.user_id
    where sessions.id_hash = ? and sessions.expires_at > ?
  `).get(sha256(readCookie(req, '__Host-sid') ?? ''), Date.now());
  if (!user) return res.status(401).json({ error: 'Log in first' });
  res.json(user);
});

app.listen(3000);
== wrong server.js | trusting the browser to drop the cookie, and never checking the expiry on the server
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { readCookie } from './cookies.js';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id_hash, user_id, expires_at) values (?, ?, ?)')
    .run(sha256(sid), user.id, Date.now() + 86400000);
  res.cookie('__Host-sid', sid, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 86400000 });
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const user = db.prepare('select users.name from sessions join users on users.id = sessions.user_id where sessions.id_hash = ?')
    .get(sha256(readCookie(req, '__Host-sid') ?? ''));
  if (!user) return res.status(401).json({ error: 'Log in first' });
  res.json(user);
});

app.listen(3000);
== wrong server.js | a random id, but no cookie flags
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { readCookie } from './cookies.js';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const user = checkLogin(req.body?.name, req.body?.password);
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });
  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id_hash, user_id, expires_at) values (?, ?, ?)')
    .run(sha256(sid), user.id, Date.now() + 86400000);
  res.cookie('__Host-sid', sid);
  res.json({ name: user.name });
});

app.get('/me', (req, res) => {
  const user = db.prepare('select users.name from sessions join users on users.id = sessions.user_id where sessions.id_hash = ? and expires_at > ?')
    .get(sha256(readCookie(req, '__Host-sid') ?? ''), Date.now());
  if (!user) return res.status(401).json({ error: 'Log in first' });
  res.json(user);
});

app.listen(3000);
== tests
const login = (name = 'ada') => api.post('/login', { name, password: name === 'ada' ? 'tandem-bicycle-river' : 'orange-window-kettle' });
const sidOf = (r) => /^__Host-sid=([^;]*)/.exec(r.cookies[0] ?? '')?.[1] ?? '';

test('the cookie is HttpOnly, Secure, SameSite and for this host only', async () => {
  const cookie = (await login()).cookies[0];
  expect(cookie).toMatch(/^__Host-sid=/);
  expect(cookie).toMatch(/Path=\/(;|$)/i);
  expect(cookie).not.toMatch(/Domain=/i);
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
test('the table holds a hash of the id, not the id', async () => {
  const sid = sidOf(await login());
  const rows = db('select id_hash from sessions');
  expect(rows).toHaveLength(1);
  expect(rows[0].id_hash).toMatch(/^[0-9a-f]{64}$/);
  expect(rows[0].id_hash).not.toBe(sid);
});
test('GET /me knows who is logged in', async () => {
  await login('grace');
  expect((await api.get('/me')).data.name).toBe('grace');
});
test('a made-up cookie gets 401', async () => {
  expect((await api.get('/me', undefined, { cookie: '__Host-sid=1' })).status).toBe(401);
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
`GET /me` hashes the id from the cookie, finds the row with that hash, and accepts it only if `expires_at` is still later than `Date.now()`.
== hint
One query can do it: `from sessions join users on users.id = sessions.user_id where sessions.id_hash = ? and sessions.expires_at > ?`.
== why
`maxAge` asks the browser to forget the cookie. A thief's script ignores that, so the date in your table is the one that counts. And because the table holds only hashes, somebody who reads it gets nothing they can put in a cookie.
@end

## Ending a session

Logging out means deleting the row. Clearing the cookie only tidies one browser, while a copy of the id elsewhere works for as long as the row exists.

@pic What each kind of logout removes
<svg viewBox="0 0 460 200">
  <text class="soft" x="230" y="22">Ada's rows</text>
  <rect class="mark" x="10" y="36" width="138" height="56" rx="8"/>
  <text x="79" y="69">laptop</text>
  <rect class="box" x="161" y="36" width="138" height="56" rx="8"/>
  <text x="230" y="69">phone</text>
  <rect class="box" x="312" y="36" width="138" height="56" rx="8"/>
  <text x="381" y="69">library PC</text>
  <path d="M10 112h138"/>
  <text x="79" y="138">log out</text>
  <text class="soft" x="79" y="162">this one row</text>
  <path d="M10 180h440"/>
  <text x="300" y="138">log out everywhere</text>
  <text class="soft" x="300" y="162">all of her rows</text>
</svg>
== alt
Three session rows for Ada, one for each device. Logging out removes only the laptop's row. Logging out everywhere removes all three.
@end

"Everywhere" is for a lost phone. You can offer it because the server holds the list.

@why Why not put the name in the cookie and sign it?
It can be done, and the next lesson builds that kind of signed text. It's believed until it expires, because the server looks nothing up. With a session table you stay in control: delete the row and the login is over at the next request. The price is one database read per request.
@end

Those steps are now two helpers: `createSession(res, userId)` and `findSession(req)`, which returns the live row or `undefined`.

@web api Log out here, and everywhere
Add `POST /logout`, which deletes this session's row and clears the cookie. To clear a `__Host-` cookie, give `res.clearCookie` the same `options` you set it with. Add `POST /logout-all`, which deletes every session row of the logged-in user, and answers `401` without one.
== file server.js
import express from 'express';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { createSession, findSession, options } from './sessions.js';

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
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const DAY = 24 * 60 * 60 * 1000;
export const options = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' };

export function createSession(res, userId) {
  const id = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id_hash, user_id, expires_at) values (?, ?, ?)')
    .run(sha256(id), userId, Date.now() + DAY);
  res.cookie('__Host-sid', id, { ...options, maxAge: DAY });
}

// The live session for this request: { id_hash, user_id }, or undefined.
export function findSession(req) {
  const id = /(?:^|;\s*)__Host-sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  return db.prepare('select id_hash, user_id from sessions where id_hash = ? and expires_at > ?')
    .get(sha256(id ?? ''), Date.now());
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text unique not null);
  create table sessions (
    id_hash text primary key,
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
import { createSession, findSession, options } from './sessions.js';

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
  if (session) db.prepare('delete from sessions where id_hash = ?').run(session.id_hash);
  res.clearCookie('__Host-sid', options);
  res.status(204).end();
});

app.post('/logout-all', (req, res) => {
  const session = findSession(req);
  if (!session) return res.status(401).json({ error: 'Log in first' });
  db.prepare('delete from sessions where user_id = ?').run(session.user_id);
  res.clearCookie('__Host-sid', options);
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | clearing the cookie and leaving the session alive
import express from 'express';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { createSession, findSession, options } from './sessions.js';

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
  res.clearCookie('__Host-sid', options);
  res.status(204).end();
});

app.post('/logout-all', (req, res) => {
  if (!findSession(req)) return res.status(401).json({ error: 'Log in first' });
  res.clearCookie('__Host-sid', options);
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | "everywhere" deleting every user's sessions
import express from 'express';
import { db } from './db.js';
import { checkLogin } from './accounts.js';
import { createSession, findSession, options } from './sessions.js';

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
  if (session) db.prepare('delete from sessions where id_hash = ?').run(session.id_hash);
  res.clearCookie('__Host-sid', options);
  res.status(204).end();
});

app.post('/logout-all', (req, res) => {
  if (!findSession(req)) return res.status(401).json({ error: 'Log in first' });
  db.exec('delete from sessions');
  res.clearCookie('__Host-sid', options);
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
  expect(r.cookies.join('\n')).toMatch(/^__Host-sid=;(?=.*Secure).*(Max-Age=0|1970)/im);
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
`findSession(req)` already gives you the session's `id_hash` and `user_id`.
== hint
One route deletes `where id_hash = ?`, the other `where user_id = ?`. Both then call `res.clearCookie('__Host-sid', options)`.
== why
Call "log out everywhere" after a password change too. If someone else was signed in, changing the password alone wouldn't remove them.
@end

## New ids and two clocks

Suppose an attacker manages to put a session id **they chose** into your browser, and then you log in.

@flow Planting an id
== between Attacker | Your browser | Server
== steps
1 > 2 plants the cookie `sid=abc`
2 > 3 logs in, sending `sid=abc`
3 . keeps the id and ties it to you
1 > 3 `GET /me` with `sid=abc`
3 > 1 here's your account page
@end

The attacker's request works because the server accepted an id it didn't make. In the code below, `saveSession(id, userId)` inserts the row.

@spot js Which line lets the attacker share your session?
== code
app.post('/login', (req, res) => {
  const user = checkLogin(req.body.name, req.body.password);  ~~ The password is checked before anything is created.
  if (!user) return res.status(401).json({ error: 'Wrong name or password' });  ~~ One message for both mistakes. That's what you want.
  const sid = readCookie(req, '__Host-sid') ?? randomBytes(32).toString('hex'); //!!
  saveSession(sid, user.id);  ~~ Storing the id against the user is how sessions work.
  res.cookie('__Host-sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });  ~~ These three flags are right.
  res.json({ name: user.name });
});
== why
This is **session fixation**. The id the attacker planted becomes a logged-in id, and they already know it. Always make a new id at login, and never adopt one the caller sent.
@end

The attack is called session **fixation**. Give a **new id** whenever someone gains power: at login, at a password change, on unlocking admin mode.

### Two timeouts

An **idle timeout** ends a session after a while with no requests. An **absolute timeout** ends it a fixed time after login, however busy it was.

@pic Every request restarts one clock and not the other
<svg viewBox="0 0 460 170">
  <path d="M20 90h420"/>
  <circle class="solid" cx="40" cy="90" r="6"/>
  <text class="soft" x="40" y="118">login</text>
  <circle class="solid" cx="130" cy="90" r="5"/>
  <circle class="solid" cx="200" cy="90" r="5"/>
  <circle class="solid" cx="260" cy="90" r="5"/>
  <text class="soft" x="195" y="118">requests</text>
  <path class="open" d="M260 74v-20h90v20"/>
  <text x="305" y="42">30 min quiet</text>
  <path class="dash" d="M420 30v110"/>
  <text x="396" y="160">8 h: the end</text>
</svg>
== alt
A time line. Login is at the left, then several requests. Thirty quiet minutes are counted from the last request. A fixed line eight hours after login ends the session whatever happens.
@end

The first protects a laptop left open. The second limits how long a stolen id is worth anything, since a thief can keep it busy. OWASP's examples for idle time are 2 to 5 minutes where a lot is at stake and 15 to 30 where little is.

@web api Idle, absolute and a fresh id
Finish `sessions.js`. A session dies after 30 minutes without use (at exactly 30 it is dead), and 8 hours after login however busy it was. Each successful `find` restarts the idle clock, and finding a dead session deletes its row. `rotate(id)` is for privilege changes: it returns a new id for the same user, kills the old one, and must not give the session any extra hours. It returns `null` for a dead session. Read the time from `clock.now()`.
== file sessions.js
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { clock } from './clock.js';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const IDLE = 30 * 60 * 1000;
const ABSOLUTE = 8 * 60 * 60 * 1000;

export function create(userId) {
  const id = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id_hash, user_id, created_at, seen_at) values (?, ?, ?, ?)')
    .run(sha256(id), userId, clock.now(), clock.now());
  return id;
}

// Returns the user id, or null.
export function find(id) {
  const row = db.prepare('select * from sessions where id_hash = ?').get(sha256(id));
  return row ? row.user_id : null;
}

export function rotate(id) {
  return null;
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`create table sessions (
  id_hash text primary key,
  user_id integer not null,
  created_at integer not null,
  seen_at integer not null
)`);
== lock clock.js
export const clock = { now: () => Date.now() };
== lock server.js
import express from 'express';
import { create, find } from './sessions.js';

const app = express();
// A small page to try it by hand: POST /start, then GET /who?id=...
app.post('/start', (req, res) => res.json({ id: create(1) }));
app.get('/who', (req, res) => res.json({ user: find(String(req.query.id)) }));
app.listen(3000);
== solve sessions.js
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { clock } from './clock.js';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const IDLE = 30 * 60 * 1000;
const ABSOLUTE = 8 * 60 * 60 * 1000;

export function create(userId) {
  const id = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id_hash, user_id, created_at, seen_at) values (?, ?, ?, ?)')
    .run(sha256(id), userId, clock.now(), clock.now());
  return id;
}

function live(id) {
  const hash = sha256(id);
  const row = db.prepare('select * from sessions where id_hash = ?').get(hash);
  if (!row) return null;
  const now = clock.now();
  if (now - row.seen_at >= IDLE || now - row.created_at >= ABSOLUTE) {
    db.prepare('delete from sessions where id_hash = ?').run(hash);
    return null;
  }
  return row;
}

export function find(id) {
  const row = live(id);
  if (!row) return null;
  db.prepare('update sessions set seen_at = ? where id_hash = ?').run(clock.now(), row.id_hash);
  return row.user_id;
}

export function rotate(id) {
  const row = live(id);
  if (!row) return null;
  const next = randomBytes(32).toString('hex');
  db.prepare('update sessions set id_hash = ?, seen_at = ? where id_hash = ?')
    .run(sha256(next), clock.now(), row.id_hash);
  return next;
}
== wrong sessions.js | only the idle clock, so a busy stolen session lives for ever
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { clock } from './clock.js';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const IDLE = 30 * 60 * 1000;

export function create(userId) {
  const id = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id_hash, user_id, created_at, seen_at) values (?, ?, ?, ?)')
    .run(sha256(id), userId, clock.now(), clock.now());
  return id;
}

function live(id) {
  const row = db.prepare('select * from sessions where id_hash = ?').get(sha256(id));
  if (!row) return null;
  if (clock.now() - row.seen_at >= IDLE) {
    db.prepare('delete from sessions where id_hash = ?').run(row.id_hash);
    return null;
  }
  return row;
}

export function find(id) {
  const row = live(id);
  if (!row) return null;
  db.prepare('update sessions set seen_at = ? where id_hash = ?').run(clock.now(), row.id_hash);
  return row.user_id;
}

export function rotate(id) {
  const row = live(id);
  if (!row) return null;
  const next = randomBytes(32).toString('hex');
  db.prepare('update sessions set id_hash = ? where id_hash = ?').run(sha256(next), row.id_hash);
  return next;
}
== wrong sessions.js | rotating by making a brand new session, which restarts the 8 hours
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { clock } from './clock.js';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const IDLE = 30 * 60 * 1000;
const ABSOLUTE = 8 * 60 * 60 * 1000;

export function create(userId) {
  const id = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id_hash, user_id, created_at, seen_at) values (?, ?, ?, ?)')
    .run(sha256(id), userId, clock.now(), clock.now());
  return id;
}

function live(id) {
  const row = db.prepare('select * from sessions where id_hash = ?').get(sha256(id));
  if (!row) return null;
  if (clock.now() - row.seen_at >= IDLE || clock.now() - row.created_at >= ABSOLUTE) {
    db.prepare('delete from sessions where id_hash = ?').run(row.id_hash);
    return null;
  }
  return row;
}

export function find(id) {
  const row = live(id);
  if (!row) return null;
  db.prepare('update sessions set seen_at = ? where id_hash = ?').run(clock.now(), row.id_hash);
  return row.user_id;
}

export function rotate(id) {
  const row = live(id);
  if (!row) return null;
  db.prepare('delete from sessions where id_hash = ?').run(row.id_hash);
  return create(row.user_id);
}
== tests
const MIN = 60 * 1000;
let t = 1000000;
const setup = () => {
  load('clock.js').clock.now = () => t;
  t = 1000000;
  return load('sessions.js');
};

test('a session used every 20 minutes stays alive', () => {
  const s = setup();
  const id = s.create(7);
  for (let i = 0; i < 6; i++) {
    t += 20 * MIN;
    expect(s.find(id)).toBe(7);
  }
});
test('30 quiet minutes end it, and the row is deleted', () => {
  const s = setup();
  const id = s.create(7);
  t += 30 * MIN;
  expect(s.find(id)).toBeNull();
  expect(db('select count(*) as n from sessions')[0].n).toBe(0);
});
test('8 hours after login it ends, however busy it was', () => {
  const s = setup();
  const id = s.create(7);
  for (let i = 0; i < 23; i++) {
    t += 20 * MIN;
    s.find(id);
  }
  t += 20 * MIN;
  expect(s.find(id)).toBeNull();
});
test('rotate gives a new id and kills the old one', () => {
  const s = setup();
  const old = s.create(7);
  const next = s.rotate(old);
  expect(typeof next).toBe('string');
  expect(next).not.toBe(old);
  expect(s.find(old)).toBeNull();
  expect(s.find(next)).toBe(7);
});
test('rotating does not reset the 8 hours', () => {
  const s = setup();
  let id = s.create(7);
  for (let i = 0; i < 23; i++) {
    t += 20 * MIN;
    id = s.rotate(id);
  }
  t += 20 * MIN;
  expect(s.find(id)).toBeNull();
});
test('a dead or unknown session cannot be rotated', () => {
  const s = setup();
  const id = s.create(7);
  t += 31 * MIN;
  expect(s.rotate(id)).toBeNull();
  expect(s.rotate('made-up')).toBeNull();
});
== hint
You need the same "is it still alive?" test in `find` and in `rotate`. Write it once, as a function that returns the row or `null`.
== hint
Idle is `now - seen_at >= IDLE`. Absolute is `now - created_at >= ABSOLUTE`. Either one means delete and return `null`.
== hint
For `rotate`, keep the row and change its `id_hash`. Then `created_at` stays what it was.
== why
The two limits use two different columns, and only one of them ever moves. Changing the hash in place, rather than making a new row, is what keeps the original `created_at`. Any path that creates a fresh `created_at` without a password check is a way to live for ever.
@end

@deep Path, and who does this for you at work
`Path=/admin` sends a cookie only for paths under `/admin`. It tidies, but it doesn't protect: a script on another path of the same origin can still get at it.

At work a library such as `express-session`, or your framework's auth package, usually stores the sessions. You still choose the attributes and the two timeouts, and you should check that its login makes a new id.
@end

@ask
? Why not keep the session id in `localStorage`?
Any script on your page can read `localStorage`, including one an attacker managed to inject. An `HttpOnly` cookie can't be read that way, and the browser attaches it for you.
? An interviewer asks how you log a user out. What do you say?
"I delete the session on the server, and I clear the cookie." Then say why clearing alone isn't enough: a copy of the id still works.
? Will a `Secure` cookie work on my own machine?
Most browsers accept it on `http://localhost`, but not all behave alike. If it vanishes, run your development server over HTTPS and keep the flag on.
@end

@card What should a session cookie contain? :: A long random id that means nothing by itself. The server keeps who it belongs to, under a hash of the id.
@card What does logging out have to do on the server? :: Delete the session row. Clearing the cookie alone leaves copies of the id working.
@card When must a session get a new id? :: At login and whenever its privileges change, so an id known earlier gains nothing.
@card Idle timeout and absolute timeout :: One ends a session after quiet time. The other ends it a fixed time after login, however busy it is.
