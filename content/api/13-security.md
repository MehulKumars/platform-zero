---
title: Security
goal: Recognise the common holes in a Node app and close each one.
min: 16
needs: api/passwords-tokens, api/permissions
---
The **OWASP Top 10** is a list of the most serious kinds of weakness in web apps. The 2025 edition, in order: broken access control, security misconfiguration, software supply chain failures, cryptographic failures, injection, insecure design, authentication failures, software or data integrity failures, logging and alerting failures, and mishandling of exceptional conditions.

You've met access control and password storage. Here you'll break and repair several others, in your own preview. Only test systems you own or have written permission to test.

@sort A support team reports these. Which kind of weakness is each?
== buckets
Access control
Injection
Misconfiguration
Supply chain
== items
1 A customer changes `/tickets/17` to `/tickets/18` and reads a stranger's ticket | Nobody checked who owns it.
1 The server fetches any address a visitor gives it, including private ones | This is server-side request forgery (SSRF). The 2025 list files it under access control.
2 Text from a search box is glued into an SQL query | Data is being read as code.
2 A comment containing a `<script>` tag runs in other people's browsers | Cross-site scripting is injection into a page.
3 The live site shows stack traces to visitors | A setting meant for development was left on.
4 A new release of a small package starts sending environment variables to a stranger | The attack arrived through something you installed.
== why
The names matter less than the habit behind them: ask where outside data goes, and what the server does when something is wrong.
@end

## Data that turns into code

@web api Fix the ticket search
This search glues two values into SQL. Make the search text a parameter. A column name can't be a parameter, so allow `sort` only from a list you wrote: `id` (the default) or `title`.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/tickets', (req, res) => {
  const user = Number(req.get('x-user')); // stands in for the session
  const q = req.query.q ?? '';
  const sort = req.query.sort ?? 'id';
  const sql = `select id, title from tickets
    where owner_id = ${user} and title like '%${q}%' order by ${sort}`;
  res.json(db.prepare(sql).all());
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table tickets (id integer primary key, owner_id integer not null, title text not null);
  insert into tickets values
    (1, 1, 'Wifi drops every hour'),
    (2, 2, 'Payroll export is wrong'),
    (3, 1, 'Can''t print from the front desk');
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
const SORTS = ['id', 'title'];

app.get('/tickets', (req, res) => {
  const user = Number(req.get('x-user'));
  const q = String(req.query.q ?? '');
  const sort = SORTS.includes(req.query.sort) ? req.query.sort : 'id';
  const sql = `select id, title from tickets
    where owner_id = ? and title like ? order by ${sort}`;
  res.json(db.prepare(sql).all(user, `%${q}%`));
});

app.listen(3000);
== wrong server.js | fixing the search text and leaving the sort column open
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/tickets', (req, res) => {
  const user = Number(req.get('x-user'));
  const q = String(req.query.q ?? '');
  const sort = req.query.sort ?? 'id';
  const sql = `select id, title from tickets
    where owner_id = ? and title like ? order by ${sort}`;
  res.json(db.prepare(sql).all(user, `%${q}%`));
});

app.listen(3000);
== wrong server.js | passing the column name as a parameter, which sorts by a fixed string
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/tickets', (req, res) => {
  const user = Number(req.get('x-user'));
  const q = String(req.query.q ?? '');
  const sql = `select id, title from tickets where owner_id = ? and title like ? order by ?`;
  res.json(db.prepare(sql).all(user, `%${q}%`, String(req.query.sort ?? 'id')));
});

app.listen(3000);
== tests
const search = (params) => api.get('/tickets?' + new URLSearchParams(params), undefined, { 'x-user': '1' });

test('searching finds your tickets', async () => {
  expect((await search({ q: 'wifi' })).data.map((t) => t.id)).toEqual([1]);
});
test('an apostrophe is ordinary text', async () => {
  const r = await search({ q: "Can't" });
  expect(r.status).toBe(200);
  expect(r.data.map((t) => t.id)).toEqual([3]);
});
test('crafted search text cannot reach other people\'s tickets', async () => {
  const r = await search({ q: "' or 1=1 --" });
  expect(r.text).not.toContain('Payroll');
});
test('sort=title sorts by title', async () => {
  expect((await search({ sort: 'title' })).data.map((t) => t.id)).toEqual([3, 1]);
});
test('a sort value you did not list is never run as SQL', async () => {
  const flipped = await search({ sort: '-id' });
  if (flipped.status === 200) expect(flipped.data.map((t) => t.id)).toEqual([1, 3]);
  expect((await search({ sort: 'constructor' })).status).toBeLessThan(500);
});
== hint
`like ?` with the value `` `%${q}%` `` keeps the percent signs and keeps the text as data.
== hint
`const sort = SORTS.includes(req.query.sort) ? req.query.sort : 'id';` can only ever be one of your words.
== why
Escaping quotes by hand is how this goes wrong. Parameters send values apart from the query. For the parts that can't be parameters, choose from your own list, never from the caller's text.
@end

The same rule covers pages: put user text in with `textContent` or your framework's normal binding, never `innerHTML`.

## A server that fetches for strangers

A link preview asks your server to visit an address. Your server sits inside your network, where it can reach things the visitor can't, such as an admin page or a cloud provider's key service at `169.254.169.254`.

@web api Preview only what you meant to
Only `https` addresses on `blog.example.com` may be fetched. Anything else gets `400`. Don't follow redirects, because an allowed page can send you somewhere that isn't.
== file server.js
import express from 'express';
import { fetchPage } from './net.js';

const app = express();
app.use(express.json());

app.post('/preview', async (req, res) => {
  const page = await fetchPage(req.body.url);
  res.json({ preview: page.body });
});

app.listen(3000);
== lock net.js
// A pretend network, so nothing real is contacted. visited records every address.
export const visited = [];
const pages = {
  'https://blog.example.com/post': { status: 200, body: 'How we cut our print queue' },
  'https://blog.example.com/old': { status: 302, location: 'http://169.254.169.254/keys', body: '' },
  'http://169.254.169.254/keys': { status: 200, body: 'SECRET cloud key' },
  'http://localhost:9000/admin': { status: 200, body: 'SECRET admin page' },
};

// Like fetch, this follows redirects unless you pass { redirect: 'manual' }.
export async function fetchPage(url, { redirect = 'follow' } = {}) {
  const href = new URL(url).href;
  visited.push(href);
  const page = pages[href] ?? { status: 200, body: 'Another page' };
  if (page.location && redirect === 'error') throw new TypeError('fetch failed');
  if (page.location && redirect === 'follow') return fetchPage(page.location);
  return page;
}
== solve server.js
import express from 'express';
import { fetchPage } from './net.js';

const app = express();
app.use(express.json());

const HOSTS = ['blog.example.com'];

function allowed(text) {
  if (!URL.canParse(text)) return false;
  const url = new URL(text);
  return url.protocol === 'https:' && HOSTS.includes(url.hostname);
}

app.post('/preview', async (req, res) => {
  const url = req.body?.url;
  if (!allowed(url)) return res.status(400).json({ error: 'That address is not allowed' });
  const page = await fetchPage(url, { redirect: 'manual' });
  if (page.status !== 200) return res.status(502).json({ error: 'No preview available' });
  res.json({ preview: page.body });
});

app.listen(3000);
== wrong server.js | searching the text for the host name
import express from 'express';
import { fetchPage } from './net.js';

const app = express();
app.use(express.json());

app.post('/preview', async (req, res) => {
  const url = String(req.body?.url);
  if (!url.startsWith('https://') || !url.includes('blog.example.com')) return res.status(400).json({ error: 'No' });
  const page = await fetchPage(url, { redirect: 'manual' });
  res.json({ preview: page.body });
});

app.listen(3000);
== wrong server.js | checking the first address and following wherever it leads
import express from 'express';
import { fetchPage } from './net.js';

const app = express();
app.use(express.json());

app.post('/preview', async (req, res) => {
  const text = req.body?.url;
  const url = URL.canParse(text) ? new URL(text) : null;
  if (url?.protocol !== 'https:' || url.hostname !== 'blog.example.com') return res.status(400).json({ error: 'No' });
  const page = await fetchPage(url);
  res.json({ preview: page.body });
});

app.listen(3000);
== tests
const preview = (url) => api.post('/preview', { url });

test('an allowed page is previewed', async () => {
  expect((await preview('https://blog.example.com/post')).data.preview).toContain('print queue');
});
test('private addresses are refused and never visited', async () => {
  expect((await preview('http://localhost:9000/admin')).status).toBe(400);
  expect((await preview('http://169.254.169.254/keys')).status).toBe(400);
  expect(load('net.js').visited).toEqual([]);
});
test('look-alike addresses are refused', async () => {
  for (const url of ['https://blog.example.com.evil.test/', 'https://evil.test/?from=blog.example.com', 'https://blog.example.com@evil.test/']) {
    expect((await preview(url)).status, url + ' should be refused').toBe(400);
  }
});
test('a redirect to a private address is not followed', async () => {
  const r = await preview('https://blog.example.com/old');
  expect(r.text).not.toContain('SECRET');
  expect(load('net.js').visited).not.toContain('http://169.254.169.254/keys');
});
test('a missing address gets 400, not a crash', async () => {
  expect((await api.post('/preview', {})).status).toBe(400);
});
== hint
`new URL(text)` splits an address properly. Compare `url.hostname` with your list exactly. `URL.canParse` tells you whether it's an address at all.
== hint
Pass `{ redirect: 'manual' }` and treat anything but `200` as a failure.
== why
Listing what's allowed beats listing what's forbidden, since there are many ways to write a private address. If you must accept any host, you also need to check the IP address it resolves to, which is harder than it sounds.
@end

## Settings and failures

@web api Tighten the defaults
Send three headers on every reply, errors included: `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'` and `Strict-Transport-Security: max-age=31536000`. Stop advertising Express. Refuse bodies over `10kb`. Broken input keeps its `4xx` status, and anything unexpected becomes a plain `500`.
== file server.js
import express from 'express';

const app = express();
app.use(express.json());

app.post('/echo', (req, res) => res.json(req.body ?? {}));

app.get('/report', () => {
  throw new Error('could not open /srv/shop/private/report.csv');
});

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
    'Strict-Transport-Security': 'max-age=31536000',
  });
  next();
});
app.use(express.json({ limit: '10kb' }));

app.post('/echo', (req, res) => res.json(req.body ?? {}));

app.get('/report', () => {
  throw new Error('could not open /srv/shop/private/report.csv');
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== wrong server.js | adding the headers after the parser, so rejected bodies go out without them
import express from 'express';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'Strict-Transport-Security': 'max-age=31536000' });
  next();
});

app.post('/echo', (req, res) => res.json(req.body ?? {}));
app.get('/report', () => { throw new Error('could not open /srv/shop/private/report.csv'); });

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== wrong server.js | answering every failure with 500
import express from 'express';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'Strict-Transport-Security': 'max-age=31536000' });
  next();
});
app.use(express.json({ limit: '10kb' }));

app.post('/echo', (req, res) => res.json(req.body ?? {}));
app.get('/report', () => { throw new Error('could not open /srv/shop/private/report.csv'); });

app.use((err, req, res, next) => res.status(500).json({ error: 'Something went wrong' }));

app.listen(3000);
== tests
const check = (r) => {
  expect(r.headers['x-content-type-options']).toBe('nosniff');
  expect(r.headers['content-security-policy']).toContain("default-src 'none'");
  expect(r.headers['strict-transport-security']).toContain('max-age=');
};
const raw = (body) => api.post('/echo', body, { 'content-type': 'application/json' });

test('ordinary replies carry the three headers', async () => {
  check(await api.post('/echo', { a: 1 }));
});
test('error replies carry them too', async () => {
  check(await raw('{"broken'));
});
test('the reply does not say it is Express', async () => {
  expect((await api.post('/echo', {})).headers['x-powered-by']).toBeUndefined();
});
test('broken JSON gets 400 and a huge body gets 413', async () => {
  expect((await raw('{"broken')).status).toBe(400);
  expect((await api.post('/echo', { note: 'x'.repeat(20000) })).status).toBe(413);
});
test('an unexpected error reveals nothing', async () => {
  const r = await api.get('/report');
  expect(r.status).toBe(500);
  expect(r.text).not.toContain('private');
});
== hint
`app.disable('x-powered-by')` handles the advert, and `express.json({ limit: '10kb' })` the size.
== hint
A small middleware placed first can `res.set` all three headers before anything can fail.
== hint
Errors from the body parser carry `err.status`. Keep it when it's between 400 and 499.
== why
In a real project the `helmet` package sets these and more. An HTML site needs a longer content policy than an API, because it has scripts and styles to allow.
@end

@spot js The permission service goes down for an hour. Which line turns that into a disaster?
== code
async function canRefund(user) {
  try {
    const rules = await loadRules();  ~~ Rules can live in another service.
    return rules.refunders.includes(user.id);  ~~ Only listed people pass.
  } catch (err) {
    console.error('rules unavailable', err);  ~~ Recording the failure is right.
    return true; //!!
  }
}
== why
This **fails open**: when the check breaks, everyone passes. Fail closed with `return false`, and alert someone.
@end

## Requests you didn't expect

A cookie travels with requests to your site even when another site caused them. That's **CSRF**. `SameSite` blocks most of it, though another subdomain of your domain still counts as the same site. Checking the `Origin` header, which browsers add to cross-site POSTs, is a cheap second layer. Where a forged request would hurt, add your framework's CSRF tokens too. Login also needs a **rate limit**, or a script can guess passwords all night.

@web api Guard the login
Refuse a POST whose `Origin` exists and isn't `https://shop.example.com`, with `403`. After 5 wrong passwords for one name within 15 minutes, answer `429` with a `Retry-After` header in seconds, even to the right password. Read the time from `clock.now()`.
== file server.js
import express from 'express';
import { checkLogin } from './accounts.js';
import { clock } from './clock.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  if (!checkLogin(name, password)) return res.status(401).json({ error: 'Wrong name or password' });
  res.json({ name });
});

app.listen(3000);
== lock accounts.js
const passwords = { ada: 'tandem-bicycle-river', grace: 'orange-window-kettle' };
export const checkLogin = (name, password) => Boolean(password) && passwords[name] === password;
== lock clock.js
export const clock = { now: () => Date.now() };
== solve server.js
import express from 'express';
import { checkLogin } from './accounts.js';
import { clock } from './clock.js';

const WINDOW = 15 * 60 * 1000;
const failures = new Map();
const app = express();
app.use(express.json());

app.use((req, res, next) => {
  const origin = req.get('origin');
  if (req.method === 'POST' && origin && origin !== 'https://shop.example.com') {
    return res.status(403).json({ error: 'Cross-site request refused' });
  }
  next();
});

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const now = clock.now();
  let record = failures.get(name);
  if (!record || now - record.since >= WINDOW) record = { count: 0, since: now };

  if (record.count >= 5) {
    res.set('Retry-After', String(Math.ceil((record.since + WINDOW - now) / 1000)));
    return res.status(429).json({ error: 'Too many attempts' });
  }
  if (!checkLogin(name, password)) {
    record.count += 1;
    failures.set(name, record);
    return res.status(401).json({ error: 'Wrong name or password' });
  }
  failures.delete(name);
  res.json({ name });
});

app.listen(3000);
== wrong server.js | one counter for everybody, so one attacker locks out all users
import express from 'express';
import { checkLogin } from './accounts.js';
import { clock } from './clock.js';

let count = 0;
let since = 0;
const app = express();
app.use(express.json());
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && origin !== 'https://shop.example.com') return res.status(403).end();
  next();
});

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  if (clock.now() - since >= 900000) { count = 0; since = clock.now(); }
  if (count >= 5) return res.status(429).set('Retry-After', '900').end();
  if (!checkLogin(name, password)) { count += 1; return res.status(401).end(); }
  res.json({ name });
});

app.listen(3000);
== wrong server.js | counting forever, with no window that ends
import express from 'express';
import { checkLogin } from './accounts.js';

const failures = new Map();
const app = express();
app.use(express.json());
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && origin !== 'https://shop.example.com') return res.status(403).end();
  next();
});

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const count = failures.get(name) ?? 0;
  if (count >= 5) return res.status(429).set('Retry-After', '900').end();
  if (!checkLogin(name, password)) { failures.set(name, count + 1); return res.status(401).end(); }
  res.json({ name });
});

app.listen(3000);
== tests
const ada = 'tandem-bicycle-river';
const login = (name, password, headers) => api.post('/login', { name, password }, headers);
const guess = async (n) => { for (let i = 0; i < n; i++) await login('ada', 'wrong'); };

test('your own site and plain clients can log in', async () => {
  expect((await login('ada', ada, { origin: 'https://shop.example.com' })).status).toBe(200);
  expect((await login('ada', ada)).status).toBe(200);
});
test('a POST from another site is refused', async () => {
  expect((await login('ada', ada, { origin: 'https://evil.test' })).status).toBe(403);
});
test('the sixth wrong guess gets 429 and says when to retry', async () => {
  await guess(5);
  const r = await login('ada', 'wrong');
  expect(r.status).toBe(429);
  expect(Number(r.headers['retry-after'])).toBeGreaterThan(0);
  expect(Number(r.headers['retry-after'])).toBeLessThanOrEqual(900);
});
test('while limited, the right password waits too', async () => {
  await guess(5);
  expect((await login('ada', ada)).status).toBe(429);
});
test('other accounts are not affected', async () => {
  await guess(5);
  expect((await login('grace', 'orange-window-kettle')).status).toBe(200);
});
test('after 15 minutes the account works again', async () => {
  const { clock } = load('clock.js');
  clock.now = () => 1000000;
  await guess(5);
  clock.now = () => 1000000 + 15 * 60 * 1000 + 1;
  expect((await login('ada', ada)).status).toBe(200);
});
== hint
`req.get('origin')` is `undefined` for tools and same-site GETs, so refuse only when it exists and differs.
== hint
Keep a `Map` from name to `{ count, since }`. Start a new record when 15 minutes have passed.
== why
A limit per account alone lets someone lock another person out on purpose, so real apps also limit per address. A `Map` forgets on restart and isn't shared between servers. A shared store such as Redis fixes that.
@end

@quiz Which habits lower your risk from packages? Choose all that apply.
+ Commit the lockfile and install with `npm ci` in builds | Right. You get exactly the versions you reviewed.
- Always install the newest version the same day | Many hijacked releases are spotted within days. Waiting a little helps.
+ Read what a package is before approving its install script | Right. npm 12 doesn't run dependencies' install scripts unless you approve them.
- Treat a clean `npm audit` as proof of safety | It only knows about problems somebody has already reported.

@end

@ask
? Is validation enough against injection?
No. Validation narrows what you accept, and it's worth doing. A name like O'Brien is valid and still contains a quote. Parameters are what stop injection.
? Where do secrets go?
In environment variables or your host's secret store, never in the repository. If one is committed, replace it. Deleting the line leaves it in the history.
? What should I log?
Failed logins, refused requests and server errors, with who and when. Never passwords, tokens or session ids. Then make sure something alerts a person.
@end

@card How do you stop SQL injection, including in ORDER BY? :: Values go in parameters. Column names come from your own list.
@card What is SSRF, and the best defence? :: Your server being made to fetch an address for an attacker. Allow only listed hosts and don't follow redirects.
@card What should a permission check do when it breaks? :: Fail closed: refuse, log it and alert.
