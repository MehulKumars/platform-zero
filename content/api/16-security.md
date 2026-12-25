---
title: Security
goal: Find the common holes in your own service and close each one for the right reason.
min: 30
needs: api/permissions, api/oauth
---
A service can do everything it was asked to and still hand its data to a stranger. Most of the ways that happens come down to two mistakes: **outside data gets treated as code**, or **authority is assumed** that nobody checked. This lesson takes the common attacks one at a time. The Security course goes further into each.

Before the attacks, a short **threat model**, which is three questions about your own service. What here is worth something? Who can send it requests? What if this caller, or this input, isn't what I expect? A ticket system holds private complaints and staff accounts, anyone on the internet can reach its login, and a ticket title is text a stranger chose.

The **OWASP Top 10** is a public list of the most serious kinds of weakness in web apps. Its 2025 edition, in order: broken access control, security misconfiguration, software supply chain failures, cryptographic failures, injection, insecure design, authentication failures, software or data integrity failures, security logging and alerting failures, and mishandling of exceptional conditions.

Only test systems you own or have written permission to test.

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

**Injection** happens when you build text that some other program will read as instructions, and glue a caller's data into it. SQL is the case you know. A shell command is the same problem with a different reader.

@rule Keeping data as data
| Where it goes | What to do |
|---|---|
| SQL value | a `?` parameter |
| SQL column, table, `asc` or `desc` | pick from your own list |
| Running a program | prefer a library that does the job. Otherwise `execFile` with a list of arguments, never a shell string |
| An HTML page | escape for the exact place it lands |
@end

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

@spot js A thumbnail route runs an image tool. Which line lets a file name run commands?
== code
const name = req.body.fileName;  ~~ Reading input is unavoidable. What matters is where it goes.
if (typeof name !== 'string') return res.status(400).end();  ~~ A type check is worth having.
exec(`convert uploads/${name} -resize 200x200 thumbs/${name}`, done); //!!
log.info('thumbnail requested', { name });  ~~ Recording the request is fine.
== why
`exec` hands the whole string to a shell, and a shell reads `;` as "now run this too". A name such as `a.png; id` runs `id`. `execFile('convert', ['uploads/' + name, ...])` passes each argument to the program directly, with no shell to interpret it. Check the name against what you allow as well: an argument that starts with `-` can still be read as an option.
@end

## Text that becomes a script

**Cross-site scripting** (XSS) is injection into a page: your site sends a visitor's text as part of its HTML, and another visitor's browser runs it. In **stored** XSS the text is saved first, as in a comment. In **reflected** XSS it comes from the request and goes straight back, as in "no results for ...", so the attacker sends the victim a crafted link. The script then acts as the victim on your site.

The fix is **escaping**: writing a special character so the browser shows it and doesn't obey it. Which characters are special depends on the place.

| Place | What's needed |
|---|---|
| Between tags | turn `&` and `<` into `&amp;` and `&lt;` |
| Inside a quoted attribute | those, and the quotes |
| A link's `href` | also allow only `http:` and `https:`, because `javascript:` runs code with no special characters at all |

Template engines and frameworks such as React escape text for you. The holes open where you build HTML as a string or switch escaping off.

@web api A guest book that can't be taken over
`GET /guestbook` renders the entries. Escape the name in both places it appears, escape the message, and turn a website that isn't `http:` or `https:` into `#`.
== file server.js
import express from 'express';
import { entries } from './entries.js';

const app = express();
app.use(express.json());

app.post('/guestbook', (req, res) => {
  const { name, message, website } = req.body ?? {};
  entries.push({ name: String(name), message: String(message), website: String(website) });
  res.status(201).end();
});

app.get('/guestbook', (req, res) => {
  const items = entries.map((e) =>
    `<li><a href="${e.website}" title="${e.name}">${e.name}</a>: ${e.message}</li>`);
  res.type('html').send(`<ul>${items.join('')}</ul>`);
});

app.listen(3000);
== lock entries.js
export const entries = [];
== solve server.js
import express from 'express';
import { entries } from './entries.js';

const app = express();
app.use(express.json());

const escape = (text) => text
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const link = (text) => (URL.canParse(text) && ['http:', 'https:'].includes(new URL(text).protocol) ? text : '#');

app.post('/guestbook', (req, res) => {
  const { name, message, website } = req.body ?? {};
  entries.push({ name: String(name), message: String(message), website: String(website) });
  res.status(201).end();
});

app.get('/guestbook', (req, res) => {
  const items = entries.map((e) =>
    `<li><a href="${escape(link(e.website))}" title="${escape(e.name)}">${escape(e.name)}</a>: ${escape(e.message)}</li>`);
  res.type('html').send(`<ul>${items.join('')}</ul>`);
});

app.listen(3000);
== wrong server.js | escaping angle brackets only, so a quote still breaks out of the attribute
import express from 'express';
import { entries } from './entries.js';

const app = express();
app.use(express.json());
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

app.post('/guestbook', (req, res) => {
  const { name, message, website } = req.body ?? {};
  entries.push({ name: String(name), message: String(message), website: String(website) });
  res.status(201).end();
});
app.get('/guestbook', (req, res) => {
  const items = entries.map((e) => `<li><a href="${/^https?:/.test(e.website) ? escape(e.website) : '#'}" title="${escape(e.name)}">${escape(e.name)}</a>: ${escape(e.message)}</li>`);
  res.type('html').send(`<ul>${items.join('')}</ul>`);
});
app.listen(3000);
== wrong server.js | escaping characters and leaving a javascript: link in place
import express from 'express';
import { entries } from './entries.js';

const app = express();
app.use(express.json());
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

app.post('/guestbook', (req, res) => {
  const { name, message, website } = req.body ?? {};
  entries.push({ name: String(name), message: String(message), website: String(website) });
  res.status(201).end();
});
app.get('/guestbook', (req, res) => {
  const items = entries.map((e) => `<li><a href="${escape(e.website)}" title="${escape(e.name)}">${escape(e.name)}</a>: ${escape(e.message)}</li>`);
  res.type('html').send(`<ul>${items.join('')}</ul>`);
});
app.listen(3000);
== tests
const page = async (entry) => {
  await api.post('/guestbook', { name: 'Noor', message: 'Lovely stay', website: 'https://noor.example', ...entry });
  const html = (await api.get('/guestbook')).text;
  return { html, doc: new DOMParser().parseFromString(html, 'text/html') };
};

test('an ordinary entry shows as written', async () => {
  const { doc } = await page({ name: "O'Brien & sons" });
  expect(doc.querySelector('a').textContent).toBe("O'Brien & sons");
  expect(doc.querySelector('a').getAttribute('href')).toContain('https://noor.example');
});
test('a tag in the message stays text', async () => {
  const { doc } = await page({ message: '<script>alert(1)</script>' });
  expect(doc.querySelector('script')).toBeNull();
  expect(doc.querySelector('li').textContent).toContain('<script>');
});
test('a quote in the name cannot add an attribute', async () => {
  const { doc } = await page({ name: 'x" onmouseover="alert(1)' });
  expect(doc.querySelector('a').getAttribute('onmouseover')).toBeNull();
  expect(doc.querySelector('a').getAttribute('title')).toBe('x" onmouseover="alert(1)');
});
test('a javascript: website is not linked', async () => {
  const { doc } = await page({ website: 'JavaScript:alert(1)' });
  expect(doc.querySelector('a').getAttribute('href')).toBe('#');
});
== hint
Write one `escape` function and call it on every value as it goes into the string. Replace `&` first, or you'll escape your own escapes.
== hint
For the link, `new URL(text).protocol` comes back in lower case, so compare it with `'http:'` and `'https:'`.
== why
Escape when the text goes **out**, for the place it goes, and store what the person typed. The same name may later go into an email or a spreadsheet, where HTML escapes would be wrong.
@end

## A path that climbs out

If a caller names a file, `../` means "up one folder", and enough of them reach any file the server can read. This is **path traversal**. Build the full path first, let it be resolved, and then check that it's still inside your folder.

@web api Serve one folder and nothing else
`GET /files?name=...` must only return files inside `/srv/shop/public`. Anything that resolves outside it gets `400`, a missing file `404`.
== file server.js
import express from 'express';
import path from 'node:path';
import { readFile } from './disk.js';

const ROOT = '/srv/shop/public';
const app = express();

app.get('/files', (req, res) => {
  const text = readFile(ROOT + '/' + req.query.name);
  if (text === undefined) return res.status(404).end();
  res.type('text').send(text);
});

app.listen(3000);
== lock disk.js
// A pretend disk. Like a real one, it follows ".." in a path.
import path from 'node:path';

const files = {
  '/srv/shop/public/menu.txt': 'soup, bread',
  '/srv/shop/public/legal/terms.txt': 'be kind',
  '/srv/shop/.env': 'SECRET=hunter2',
  '/srv/shop/public-drafts/next.txt': 'SECRET new prices',
};

export const readFile = (full) => files[path.normalize(full)];
== solve server.js
import express from 'express';
import path from 'node:path';
import { readFile } from './disk.js';

const ROOT = '/srv/shop/public';
const app = express();

app.get('/files', (req, res) => {
  const full = path.join(ROOT, String(req.query.name ?? ''));
  if (!full.startsWith(ROOT + '/')) return res.status(400).json({ error: 'Not allowed' });
  const text = readFile(full);
  if (text === undefined) return res.status(404).end();
  res.type('text').send(text);
});

app.listen(3000);
== wrong server.js | deleting "../" once, which leaves another one behind
import express from 'express';
import { readFile } from './disk.js';

const app = express();
app.get('/files', (req, res) => {
  const text = readFile('/srv/shop/public/' + String(req.query.name).replace('../', ''));
  if (text === undefined) return res.status(404).end();
  res.type('text').send(text);
});
app.listen(3000);
== wrong server.js | checking the prefix without the slash, so a neighbouring folder passes
import express from 'express';
import path from 'node:path';
import { readFile } from './disk.js';

const ROOT = '/srv/shop/public';
const app = express();
app.get('/files', (req, res) => {
  const full = path.join(ROOT, String(req.query.name));
  if (!full.startsWith(ROOT)) return res.status(400).end();
  const text = readFile(full);
  if (text === undefined) return res.status(404).end();
  res.type('text').send(text);
});
app.listen(3000);
== tests
const get = (name) => api.get('/files?' + new URLSearchParams({ name }));

test('files in the folder are served, including in subfolders', async () => {
  expect((await get('menu.txt')).text).toBe('soup, bread');
  expect((await get('legal/terms.txt')).text).toBe('be kind');
});
test('climbing out is refused', async () => {
  for (const name of ['../.env', 'legal/../../.env', '....//....//.env', '../../shop/.env']) {
    const r = await get(name);
    expect(r.text, name).not.toContain('SECRET');
  }
  expect((await get('../.env')).status).toBe(400);
});
test('a neighbouring folder with a similar name is outside', async () => {
  const r = await get('../public-drafts/next.txt');
  expect(r.status).toBe(400);
});
test('a missing file is 404', async () => {
  expect((await get('nothing.txt')).status).toBe(404);
});
== hint
`path.join(ROOT, name)` works out all the `..` and gives the path that would really be opened. Check that result.
== hint
`startsWith(ROOT)` also matches `/srv/shop/public-drafts`. What one character fixes that?
== why
Checking the input for bad pieces is a guessing game. Checking the finished path asks the only question that matters: where would this open? Better still, don't let callers name files: look up an id in a table and use the path you stored.
@end

## Requests your visitor didn't mean to send

A browser attaches your cookie to a request for your site even when another site's page caused it. **CSRF** (cross-site request forgery) uses that.

@walk text A forged form post, and what stops it
You're signed in to `bank.example`. You open a page on `evil.test` that submits a hidden form to `bank.example/transfer`.
== step
| row Request: POST /transfer | Origin: https://evil.test
The browser builds an ordinary form post. The attacker chose the fields.
== step
| row Request: POST /transfer | Origin: https://evil.test | cookie left off
If the session cookie is `SameSite=Lax`, a cross-site POST doesn't carry it, so the server sees a stranger.
== step
| ask: The attacker controls blog.bank.example instead. Does SameSite still help? :: No, it's the same site, so the cookie goes | Yes, it's a different host | Yes, forms can't post across hosts
| row Request: POST /transfer | Origin: https://blog.bank.example | cookie attached
`SameSite` compares sites, and a subdomain is the same site. This is why it isn't the only layer.
== step
| row Server: Origin is not https://bank.example | 403
Browsers send `Origin` on cross-origin POSTs, and a page can't fake it. The server compares it exactly.
== step
| row Server: form has no valid CSRF token | 403
A **CSRF token** is a random value your own pages put in the form and the server checks. The other site can't read your pages, so it can't know it. Frameworks provide this.
@end

None of this helps if your page has XSS: a script running on your own site passes every one of these checks.

## A server that fetches for strangers

A link preview asks your server to visit an address. Your server sits inside your network and can reach things the visitor can't, such as an admin page, or a cloud provider's credential service at `169.254.169.254`. Making it do so is **server-side request forgery** (SSRF).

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
Listing what's allowed beats listing what's forbidden, since there are many ways to write a private address. A `startsWith` or `includes` test on the text isn't a list: compare the parsed host name exactly.
@end

The list works because you know the hosts. If you must accept any host, you have to resolve the name to its IP addresses, refuse private ones, and connect to that same address, since a name can answer differently a moment later.

## Settings, failures and packages

A few defaults belong on every service. So does the habit of **failing closed**: when a check can't be made, the answer is no. A service inside your network isn't safe because of where it sits, and HTTPS only protects data on the way, so give internal services the same treatment.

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

@quiz Which habits lower your risk from packages? Choose all that apply.
+ Commit the lockfile and install with `npm ci` in builds | Right. You get exactly the versions you reviewed.
- Always install the newest version the same day | Many hijacked releases are spotted within days. Waiting a little helps.
+ Read what a package is before approving its install script | Right. npm 12 doesn't run dependencies' install scripts unless you approve them.
- Treat a clean `npm audit` as proof of safety | It only knows about problems somebody has already reported.

@end

@web api Review a small app
This profile service was written in a hurry. Fix it. Keep `POST /profile` working for `name` and `city` only. Refuse a POST whose `Origin` is present and isn't `https://club.example.com` (`403`). Make `GET /search` safe to show and safe to query. Errors must not describe your insides.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

// x-user stands in for the signed-in member.
app.post('/profile', (req, res) => {
  for (const [field, value] of Object.entries(req.body)) {
    db.prepare(`update members set ${field} = ? where id = ?`).run(value, req.get('x-user'));
  }
  res.status(204).end();
});

app.get('/search', (req, res) => {
  const city = req.query.city;
  const rows = db.prepare(`select name from members where city = '${city}'`).all();
  res.type('html').send(`<h1>Members in ${city}</h1>` + rows.map((r) => `<p>${r.name}</p>`).join(''));
});

app.use((err, req, res, next) => res.status(500).send(err.stack));

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table members (id integer primary key, name text, city text, is_admin integer not null default 0);
  insert into members (name, city) values ('Ines', 'Porto'), ('Ravi', 'Pune');
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.use((req, res, next) => {
  const origin = req.get('origin');
  if (req.method === 'POST' && origin && origin !== 'https://club.example.com') return res.status(403).end();
  next();
});
app.use(express.json());

const escape = (text) => String(text)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

app.post('/profile', (req, res) => {
  const { name, city } = req.body ?? {};
  db.prepare('update members set name = coalesce(?, name), city = coalesce(?, city) where id = ?')
    .run(name ?? null, city ?? null, req.get('x-user') ?? null);
  res.status(204).end();
});

app.get('/search', (req, res) => {
  const city = String(req.query.city ?? '');
  const rows = db.prepare('select name from members where city = ?').all(city);
  res.type('html').send(`<h1>Members in ${escape(city)}</h1>` + rows.map((r) => `<p>${escape(r.name)}</p>`).join(''));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status ?? 500).json({ error: 'Something went wrong' });
});

app.listen(3000);
== wrong server.js | escaping the city and forgetting that stored names are outside data too
import express from 'express';
import { db } from './db.js';

const app = express();
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (req.method === 'POST' && origin && origin !== 'https://club.example.com') return res.status(403).end();
  next();
});
app.use(express.json());
const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

app.post('/profile', (req, res) => {
  const { name, city } = req.body ?? {};
  db.prepare('update members set name = coalesce(?, name), city = coalesce(?, city) where id = ?').run(name ?? null, city ?? null, req.get('x-user') ?? null);
  res.status(204).end();
});
app.get('/search', (req, res) => {
  const city = String(req.query.city ?? '');
  const rows = db.prepare('select name from members where city = ?').all(city);
  res.type('html').send(`<h1>Members in ${escape(city)}</h1>` + rows.map((r) => `<p>${r.name}</p>`).join(''));
});
app.use((err, req, res, next) => res.status(500).json({ error: 'Something went wrong' }));
app.listen(3000);
== wrong server.js | blocking is_admin by name, which other spellings get past
import express from 'express';
import { db } from './db.js';

const app = express();
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (req.method === 'POST' && origin && origin !== 'https://club.example.com') return res.status(403).end();
  next();
});
app.use(express.json());
const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

app.post('/profile', (req, res) => {
  for (const [field, value] of Object.entries(req.body ?? {})) {
    if (field === 'is_admin') continue;
    db.prepare(`update members set ${field} = ? where id = ?`).run(value, req.get('x-user'));
  }
  res.status(204).end();
});
app.get('/search', (req, res) => {
  const city = String(req.query.city ?? '');
  const rows = db.prepare('select name from members where city = ?').all(city);
  res.type('html').send(`<h1>Members in ${escape(city)}</h1>` + rows.map((r) => `<p>${escape(r.name)}</p>`).join(''));
});
app.use((err, req, res, next) => res.status(500).json({ error: 'Something went wrong' }));
app.listen(3000);
== tests
const me = { 'x-user': '1' };
const row = () => db('select * from members where id = 1')[0];
const page = async (city) => new DOMParser().parseFromString((await api.get('/search?' + new URLSearchParams({ city }))).text, 'text/html');

test('name and city can be updated', async () => {
  await api.post('/profile', { name: 'Ines M', city: 'Braga' }, me);
  expect(row()).toMatchObject({ name: 'Ines M', city: 'Braga' });
});
test('no other column can be written', async () => {
  await api.post('/profile', { is_admin: 1, IS_ADMIN: 1, Is_Admin: 1 }, me);
  expect(row().is_admin).toBe(0);
});
test('a POST from another site changes nothing', async () => {
  const r = await api.post('/profile', { name: 'Mallory' }, { ...me, origin: 'https://evil.test' });
  expect(r.status).toBe(403);
  expect(row().name).toBe('Ines');
});
test('search text stays data in the query and in the page', async () => {
  expect((await page("x' or '1'='1")).querySelectorAll('p')).toHaveLength(0);
  expect((await page('<img src=x onerror=alert(1)>')).querySelector('img')).toBeNull();
});
test('a stored name stays text too', async () => {
  await api.post('/profile', { name: '<b>Ines</b>' }, me);
  expect((await page('Porto')).querySelector('b')).toBeNull();
});
test('an error reveals nothing', async () => {
  const r = await api.post('/profile', { name: { deep: 1 } }, me);
  expect(r.text).not.toMatch(/sqlite|server\.js|\bat /i);
});
== hint
There are five things: the column names, the query, the page, the `Origin`, and the error handler. Take them one at a time.
== hint
Name the two fields yourself: `const { name, city } = req.body`. `coalesce(?, name)` keeps the old value when the new one is missing.
== why
Letting the caller's object choose the columns is **mass assignment**: any field in the table becomes writable. SQL column names ignore capitals, so a block list misses `IS_ADMIN`. The rest is the same two mistakes again, data read as code and authority assumed.
@end

@ask
? Is validation enough against injection?
No. Validation narrows what you accept, and it's worth doing. O'Brien is a valid name and still contains a quote. Parameters and escaping are what keep it data.
? Where do secrets go?
In environment variables or your host's secret store, never in the repository. If one is committed, replace it, because deleting the line leaves it in the history.
? What should I log?
Failed logins, refused requests and server errors, with who and when. Never passwords, tokens or session ids. Then make sure something alerts a person.
@end

@card How do you stop SQL injection, including in ORDER BY? :: Values go in parameters. Column names come from your own list.
@card Where do you escape text for a page? :: At output, for the exact place it lands, with links limited to http and https.
@card What is SSRF, and the best defence? :: Your server being made to fetch an address for an attacker. Allow only listed hosts and don't follow redirects.
@card How do you stop path traversal? :: Resolve the full path, then check it's still inside your folder, slash included.
