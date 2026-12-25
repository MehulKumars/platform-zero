---
title: Sessions and cookies
goal: Run a login's whole life, from the first cookie to logging out and expiry.
min: 30
needs: api/express, api/sql-from-code
---
HTTP keeps nothing between requests. The server that checked your password a second ago gets your next request with no idea that it's you. A **cookie** fills the gap: the server sends a small piece of text, and the browser sends it back with later requests.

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

That's the trouble with putting a name in a cookie: whoever sends the request picks the name.

## Send a pointer, keep the facts

So the cookie holds something that means nothing by itself: a long random **session id**. The server has a table that says which id belongs to whom. A **session** is one row of that table, which stands for one login on one browser.

"Random" has to mean unguessable. Randomness is counted in **bits**, and each bit is one coin flip the guesser has to get right. OWASP, a foundation that publishes security guidance, asks for at least 64. `randomBytes(32)` gives 32 bytes of 8 bits each, 256 bits, which nobody will guess.

@why Why not put the user's name in the cookie and sign it?
It can be done, and the next lesson builds that kind of token. A signed cookie is believed until it expires, because the server looks nothing up. With a session table the server stays in control: delete the row and the login is over on the next request, whoever holds the cookie. The price is one database read per request.
@end

## How the cookie travels

The server sets a cookie with a response header. What follows the first `;` is a list of **attributes**, instructions to the browser about when to send it back.

```http
Set-Cookie: __Host-sid=9f2c...; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=Lax
```

Two words need defining first. An **origin** is scheme, host and port, such as `https://app.shop.com` (port 443). A **site** is wider: the scheme plus the domain someone registered, here `https` and `shop.com`. So `app.shop.com` and `blog.shop.com` are two origins on one site.

@rule What each attribute does
| Attribute | Effect |
|---|---|
| `Max-Age=86400` | the browser forgets it after that many seconds. With neither this nor `Expires`, it goes when the browser session ends |
| `Domain` left out | only the exact host that set it gets it back |
| `Domain=shop.com` | `shop.com` **and every subdomain** get it, so it's wider, not stricter |
| `Path=/admin` | sent only for paths under `/admin`. It tidies, but it doesn't protect: a script on another path of the same origin can still get at them |
| `Secure` | sent over HTTPS only (browsers make an exception for localhost) |
| `HttpOnly` | page scripts can't read it |
| `SameSite=Strict` | never sent on a request coming from another site |
| `SameSite=Lax` | from another site, sent only when the whole page navigates with a safe method such as GET, like following a link |
| `SameSite=None` | sent from anywhere, and requires `Secure` |

A name starting `__Host-` is a promise the browser enforces: it refuses the cookie unless it has `Secure`, has `Path=/` and has no `Domain`. Without a `SameSite`, browsers choose different defaults, so always write one.
@end

@sort Same site, or cross-site? Each line is the page that makes a request, then where it goes.
== buckets
Same site
Cross-site
== items
1 `https://app.shop.com` calls `https://api.shop.com` | Different hosts, so different origins, but both belong to `shop.com` over https.
1 `https://shop.com:3000` calls `https://shop.com` | The port is part of an origin and not part of a site.
2 `https://shop-deals.com` posts a form to `https://shop.com` | They're two registered domains. Looking alike means nothing.
2 `http://shop.com` posts to `https://shop.com` | The scheme counts for a site too.
2 `https://ada.github.io` calls `https://grace.github.io` | `github.io` is on a public list of domains that hand out subdomains to strangers, so each one is its own site.
== why
`SameSite` asks about the site, which is the coarser of the two. A hostile or hacked subdomain of yours is still "same site", and your cookie goes along with its requests.
@end

## One login, from start to end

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

The table stores a hash for the same reason you don't store passwords as they are: if a copy leaks, its rows can't be used to log in. A fast hash such as SHA-256 is enough here, because nobody can guess a 256 bit input.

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

The three flags each cover a different danger.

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

Logging out means deleting the row. Clearing the cookie tidies one browser, while a copy of the id elsewhere keeps working for as long as the row exists. "Log out everywhere", for a lost phone, deletes every row for that user, and you can do that because the server holds the list.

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

@quiz Your session cookie is `HttpOnly`, with `SameSite=None` because the page and API are on different sites. Another website posts a hidden form to your `/transfer`. What happens?
- The browser holds the cookie back, because it's `HttpOnly` | `HttpOnly` is about scripts **reading** the cookie. It has no say in which requests carry it.
+ The browser sends the cookie, and a server that only checks the session does the transfer | Right. This is CSRF (cross-site request forgery). The attacker never sees the cookie and doesn't need to.
- The form can't be submitted to another origin | Forms have always been able to post anywhere. The same origin rule stops the other page **reading** the reply.
@end

The attack you met in that question is mostly stopped by `SameSite=Lax` or `Strict`. The security lesson adds the checks that cover the rest.

One more trap. Suppose an attacker manages to put a session id they chose into your browser, and then you log in.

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

The same rule applies whenever someone gains power, such as when a user unlocks admin mode or changes their password: give them a **new id**, so an id that leaked earlier doesn't inherit the new rights.

## Two clocks

One end time isn't enough. A session needs an **idle timeout**, which ends it after a while with no requests, and an **absolute timeout**, which ends it after a fixed time however busy it is. The first protects a laptop left open. The second limits how long a stolen id is worth anything, since a thief can keep it busy.

OWASP's examples for idle time are 2 to 5 minutes where a lot is at stake and 15 to 30 where little is. Both clocks are checked on the server.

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

@ask
? Why not keep the session id in `localStorage`?
Any script on your page can read `localStorage`, including one an attacker managed to inject. An `HttpOnly` cookie can't be read that way, and the browser attaches it for you.
? Will a `Secure` cookie work on my own machine?
Most browsers accept it on `http://localhost`, but not all behave alike. If it vanishes, run your development server over HTTPS and keep the flag on.
? Do I write all this myself at work?
Usually a library such as `express-session` or your framework's auth package stores the sessions. You still choose the attributes and the two timeouts, and you should check that its login makes a new id.
@end

@card What should a session cookie contain? :: A long random id that means nothing by itself. The server keeps who it belongs to, under a hash of the id.
@card What does logging out have to do on the server? :: Delete the session row. Clearing the cookie alone leaves copies of the id working.
@card When must a session get a new id? :: At login and whenever its privileges change, so an id known earlier gains nothing.
@card Idle timeout and absolute timeout :: One ends a session after quiet time. The other ends it a fixed time after login, however busy it is.
