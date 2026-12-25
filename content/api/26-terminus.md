---
title: "Terminus: a link shortener that lasts"
goal: Build a link service that survives retries, abuse, restarts and change.
min: 45
needs: api/sql-from-code, api/transactions-pools, api/schema-changes, api/errors-logs, api/permissions, api/security, api/rate-limits, api/speed, api/jobs-webhooks, api/webhooks
capstone: yes
---
A restaurant group prints short links on its menus and posters. Paper can't be edited, so a link printed today has to work next year, lead where its owner meant, and survive strangers poking at it. You'll build it in five steps, each starting where the last one ended.

The habit for every step is the same: decide what each request may do and what it gets back when it may not, let the database settle anything two requests could fight over, and check the failures as carefully as the successes.

@web api Create and redirect
`POST /links` with `{ "url": ... }` stores it under a code from `codes.next()` and answers `201` with `{ code, url }`. `GET /:code` redirects with `302`, or answers `404`.
== file server.js
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';

const app = express();
app.use(express.json());

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table links (code text primary key, url text not null)');
== lock codes.js
import { randomBytes } from 'node:crypto';

// Tests can replace codes.next to force two links to collide.
export const codes = { next: () => randomBytes(4).toString('hex') };
== solve server.js
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';

const app = express();
app.use(express.json());

app.post('/links', (req, res) => {
  const { url } = req.body ?? {};
  const code = codes.next();
  db.prepare('insert into links (code, url) values (?, ?)').run(code, url);
  res.status(201).json({ code, url });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== wrong server.js | a permanent redirect, which browsers may remember for good
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';

const app = express();
app.use(express.json());

app.post('/links', (req, res) => {
  const { url } = req.body ?? {};
  const code = codes.next();
  db.prepare('insert into links (code, url) values (?, ?)').run(code, url);
  res.status(201).json({ code, url });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.redirect(301, link.url);
});

app.listen(3000);
== wrong server.js | sending unknown codes to the front page instead of saying 404
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';

const app = express();
app.use(express.json());

app.post('/links', (req, res) => {
  const { url } = req.body ?? {};
  const code = codes.next();
  db.prepare('insert into links (code, url) values (?, ?)').run(code, url);
  res.status(201).json({ code, url });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  res.redirect(302, link?.url ?? '/');
});

app.listen(3000);
== tests
const create = (url) => api.post('/links', { url });

test('POST /links answers 201 with a code and the address', async () => {
  const r = await create('https://example.com/menu');
  expect(r.status).toBe(201);
  expect(r.data.url).toBe('https://example.com/menu');
  expect(r.data.code).toMatch(/^[a-z0-9-]{3,32}$/i);
});
test('GET /:code redirects there with 302', async () => {
  const { code } = (await create('https://example.com/menu')).data;
  const r = await api.get('/' + code);
  expect(r.status).toBe(302);
  expect(r.headers.location).toBe('https://example.com/menu');
});
test('each link gets its own code', async () => {
  const a = await create('https://example.com/a');
  const b = await create('https://example.com/b');
  expect(a.data.code).not.toBe(b.data.code);
});
test('an unknown code gets 404', async () => {
  expect((await api.get('/nothing-here')).status).toBe(404);
});
== hint
`codes.next()` gives you a code. Insert it with the address, using parameters.
== hint
`res.redirect(302, link.url)` sends the status and the `Location` header.
== why
A browser may cache a `301` and never ask you again. Then you can't change where the link goes, and you can't count visits.
@end

@predict js Before you validate. What does this print?
console.log(new URL('javascript:alert(1)').protocol);
console.log(URL.canParse('example.com/menu'));
== options
javascript:\nfalse
https:\ntrue
javascript:\ntrue
== output
javascript:
false
== why
A `javascript:` address parses fine, so "is it a URL?" isn't enough. You have to check the protocol. And without a protocol, text isn't a full address.
@end

@web api Bad input and collisions
Accept only `http` and `https` addresses of at most 2000 characters, else `422`. A caller may choose `code`: 3 to 32 of `a-z`, `0-9` and `-`, and not `links`, else `422`. A taken code gets `409`. If a random code is taken, try up to 5 times, then answer `503`.
== file server.js
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';

const app = express();
app.use(express.json());

app.post('/links', (req, res) => {
  const { url } = req.body ?? {};
  const code = codes.next();
  db.prepare('insert into links (code, url) values (?, ?)').run(code, url);
  res.status(201).json({ code, url });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table links (code text primary key, url text not null)');
== lock codes.js
import { randomBytes } from 'node:crypto';

// Tests can replace codes.next to force two links to collide.
export const codes = { next: () => randomBytes(4).toString('hex') };
== solve server.js
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const insert = db.prepare('insert or ignore into links (code, url) values (?, ?)');

app.post('/links', (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== wrong server.js | accepting anything that parses, including javascript addresses
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return true;
}

const insert = db.prepare('insert or ignore into links (code, url) values (?, ?)');

app.post('/links', (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== wrong server.js | assuming a random code is never taken
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const insert = db.prepare('insert or ignore into links (code, url) values (?, ?)');

app.post('/links', (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  const code = codes.next();
  insert.run(code, url);
  res.status(201).json({ code, url });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== tests
const create = (body) => api.post('/links', body);
const count = () => db('select count(*) as n from links')[0].n;
const url = 'https://example.com/menu';

test('only http and https addresses are accepted', async () => {
  for (const bad of [undefined, 42, 'menu', 'javascript:alert(1)', 'ftp://example.com/x', url + 'x'.repeat(2000)]) {
    expect((await create({ url: bad })).status, String(bad).slice(0, 30) + ' should get 422').toBe(422);
  }
  expect(count()).toBe(0);
});
test('a chosen code works', async () => {
  expect((await create({ url, code: 'spring-menu' })).status).toBe(201);
  expect((await api.get('/spring-menu')).headers.location).toBe(url);
});
test('a taken code gets 409 and keeps its address', async () => {
  await create({ url, code: 'menu' });
  expect((await create({ url: 'https://evil.test/', code: 'menu' })).status).toBe(409);
  expect((await api.get('/menu')).headers.location).toBe(url);
});
test('codes that are too short, odd or reserved get 422', async () => {
  for (const code of ['a', 'has space', 'a/b', 'links', 7]) {
    expect((await create({ url, code })).status, code + ' should get 422').toBe(422);
  }
});
test('a random collision is retried with a new code', async () => {
  const queue = ['aaaa', 'aaaa', 'bbbb'];
  load('codes.js').codes.next = () => queue.shift();
  expect((await create({ url })).data.code).toBe('aaaa');
  const second = await create({ url });
  expect(second.status).toBe(201);
  expect(second.data.code).toBe('bbbb');
});
test('endless collisions end in 503, not a hang', async () => {
  load('codes.js').codes.next = () => 'same';
  await create({ url });
  expect((await create({ url })).status).toBe(503);
});
== hint
Check in order: the address, then the chosen code if there is one, then the random path.
== hint
`insert or ignore` answers `changes: 0` when the code exists. That's one step, so there's no gap between checking and inserting.
== why
Letting the primary key decide is safer than looking first and inserting second. Two requests can both look before either inserts.
@end

@quiz Visits are counted with `update links set clicks = clicks + 1`. Why not read the number, add one and write it back?
+ Two visits at once could both read the same number, and one count is lost | Right. One statement lets the database do the whole step.
- Reading a number is much slower than updating it | Speed isn't the problem. Correctness is.
- SQLite doesn't allow a read before a write | It does. The danger is what happens in between, once there's more than one server.

@end

@web api Owners and counts
Callers now send an API key, and `requireUser` sets `req.user`. Creating needs a key and records the owner. `GET /links` lists your `code`, `url` and `clicks`. `DELETE /links/:code` deletes your own with `204`, else `404`. Visits stay public, count one click and send `Cache-Control: no-store`.
== file server.js
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const insert = db.prepare('insert or ignore into links (code, url) values (?, ?)');

app.post('/links', (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text not null, key_hash text unique not null);
  create table links (
    code text primary key,
    url text not null,
    owner_id integer not null references users(id),
    clicks integer not null default 0
  );
`);
const add = db.prepare('insert into users (id, name, key_hash) values (?, ?, ?)');
add.run(1, 'ada', sha256('key-ada'));
add.run(2, 'ben', sha256('key-ben'));
== lock auth.js
import { db, sha256 } from './db.js';

// API keys, stored as hashes. Callers send: Authorization: Bearer key-ada
export function requireUser(req, res, next) {
  const key = /^Bearer (.+)$/.exec(req.get('authorization') ?? '')?.[1];
  const user = key && db.prepare('select id, name from users where key_hash = ?').get(sha256(key));
  if (!user) return res.status(401).json({ error: 'A valid API key is required' });
  req.user = user;
  next();
}
== lock codes.js
import { randomBytes } from 'node:crypto';

// Tests can replace codes.next to force two links to collide.
export const codes = { next: () => randomBytes(4).toString('hex') };
== solve server.js
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.listen(3000);
== wrong server.js | deleting by code alone, so anyone with a key can remove any link
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ?')
    .run(req.params.code);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.listen(3000);
== wrong server.js | listing everyone's links
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links').all());
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.listen(3000);
== wrong server.js | leaving caching to chance
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== tests
const ada = { authorization: 'Bearer key-ada' };
const ben = { authorization: 'Bearer key-ben' };
const url = 'https://example.com/menu';
const create = (who, code) => api.post('/links', { url, code }, who);
const list = async (who) => (await api.get('/links', undefined, who)).data;

test('creating needs a valid key', async () => {
  expect((await create({}, 'menu')).status).toBe(401);
  expect((await create({ authorization: 'Bearer nope' }, 'menu')).status).toBe(401);
  expect((await create(ada, 'menu')).status).toBe(201);
});
test('each person lists only their own links', async () => {
  await create(ada, 'menu');
  await create(ben, 'bens');
  expect((await list(ada)).map((l) => l.code)).toEqual(['menu']);
});
test('every visit is counted', async () => {
  await create(ada, 'menu');
  for (let i = 0; i < 3; i++) await api.get('/menu');
  expect((await list(ada))[0].clicks).toBe(3);
});
test('the redirect says not to store it', async () => {
  await create(ada, 'menu');
  expect((await api.get('/menu')).headers['cache-control']).toContain('no-store');
});
test('you can delete your own link', async () => {
  await create(ada, 'menu');
  expect((await api.delete('/links/menu', undefined, ada)).status).toBe(204);
  expect((await api.get('/menu')).status).toBe(404);
});
test('you cannot delete someone else\'s', async () => {
  await create(ada, 'menu');
  expect((await api.delete('/links/menu', undefined, ben)).status).toBe(404);
  expect((await api.get('/menu')).status).toBe(302);
});
test('bad addresses are still refused', async () => {
  expect((await api.post('/links', { url: 'javascript:alert(1)' }, ada)).status).toBe(422);
});
== hint
Add `requireUser` as a second argument on the three private routes, and `owner_id` to the insert.
== hint
Declare `GET /links` before `GET /:code`, or the word `links` is treated as a code.
== hint
`update links set clicks = clicks + 1 where code = ? returning url` counts and finds the address at once.
== why
The keys are stored as SHA-256 hashes. A fast hash is fine here because the keys are long and random in a real system, unlike passwords. The ones in `db.js` are short for practice.
@end

@web api Limits and failures
Each person may create 5 links at once, then 1 more every 10 seconds. Over that, answer `429` with `Retry-After` in seconds. Use `clock.now()`. Refuse bodies over `10kb`, keep `400` and `413`, and turn anything unexpected into a plain `500`.
== file server.js
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.use(express.json());

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text not null, key_hash text unique not null);
  create table links (
    code text primary key,
    url text not null,
    owner_id integer not null references users(id),
    clicks integer not null default 0
  );
`);
const add = db.prepare('insert into users (id, name, key_hash) values (?, ?, ?)');
add.run(1, 'ada', sha256('key-ada'));
add.run(2, 'ben', sha256('key-ben'));
== lock auth.js
import { db, sha256 } from './db.js';

// API keys, stored as hashes. Callers send: Authorization: Bearer key-ada
export function requireUser(req, res, next) {
  const key = /^Bearer (.+)$/.exec(req.get('authorization') ?? '')?.[1];
  const user = key && db.prepare('select id, name from users where key_hash = ?').get(sha256(key));
  if (!user) return res.status(401).json({ error: 'A valid API key is required' });
  req.user = user;
  next();
}
== lock codes.js
import { randomBytes } from 'node:crypto';

// Tests can replace codes.next to force two links to collide.
export const codes = { next: () => randomBytes(4).toString('hex') };
== lock clock.js
export const clock = { now: () => Date.now() };
== solve server.js
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '10kb' }));

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const BURST = 5;
const REFILL = 10000; // one token every 10 seconds
const buckets = new Map();

function limit(req, res, next) {
  const now = clock.now();
  const bucket = buckets.get(req.user.id) ?? { tokens: BURST, last: now };
  bucket.tokens = Math.min(BURST, bucket.tokens + (now - bucket.last) / REFILL);
  bucket.last = now;
  buckets.set(req.user.id, bucket);
  if (bucket.tokens < 1) {
    res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * REFILL) / 1000)));
    return res.status(429).json({ error: 'Slow down' });
  }
  bucket.tokens -= 1;
  next();
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, limit, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== wrong server.js | one bucket for everyone, so a busy customer blocks the rest
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '10kb' }));

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const BURST = 5;
const REFILL = 10000; // one token every 10 seconds
const buckets = new Map();

function limit(req, res, next) {
  const now = clock.now();
  const bucket = buckets.get('all') ?? { tokens: BURST, last: now };
  bucket.tokens = Math.min(BURST, bucket.tokens + (now - bucket.last) / REFILL);
  bucket.last = now;
  buckets.set('all', bucket);
  if (bucket.tokens < 1) {
    res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * REFILL) / 1000)));
    return res.status(429).json({ error: 'Slow down' });
  }
  bucket.tokens -= 1;
  next();
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, limit, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== wrong server.js | never refilling the bucket
import express from 'express';
import { db } from './db.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '10kb' }));

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const BURST = 5;
const REFILL = 10000; // one token every 10 seconds
const buckets = new Map();

function limit(req, res, next) {
  const now = clock.now();
  const bucket = buckets.get(req.user.id) ?? { tokens: BURST, last: now };
  bucket.last = now;
  buckets.set(req.user.id, bucket);
  if (bucket.tokens < 1) {
    res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * REFILL) / 1000)));
    return res.status(429).json({ error: 'Slow down' });
  }
  bucket.tokens -= 1;
  next();
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, limit, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== tests
const ada = { authorization: 'Bearer key-ada' };
const ben = { authorization: 'Bearer key-ben' };
const url = 'https://example.com/menu';
const create = (who = ada) => api.post('/links', { url }, who);
const burst = async () => { for (let i = 0; i < 5; i++) expect((await create()).status).toBe(201); };

test('the sixth quick link gets 429 with Retry-After', async () => {
  await burst();
  const r = await create();
  expect(r.status).toBe(429);
  expect(Number(r.headers['retry-after'])).toBeGreaterThan(0);
  expect(Number(r.headers['retry-after'])).toBeLessThanOrEqual(10);
});
test('one more is allowed every 10 seconds', async () => {
  const { clock } = load('clock.js');
  let time = 1000000;
  clock.now = () => time;
  await burst();
  time += 10000;
  expect((await create()).status).toBe(201);
  expect((await create()).status).toBe(429);
});
test('one person\'s limit does not slow another', async () => {
  await burst();
  expect((await create(ben)).status).toBe(201);
});
test('visits are never limited', async () => {
  const { code } = (await create()).data;
  for (let i = 0; i < 8; i++) expect((await api.get('/' + code)).status).toBe(302);
});
test('broken JSON gets 400 and a huge body gets 413', async () => {
  const headers = { ...ada, 'content-type': 'application/json' };
  expect((await api.post('/links', '{"url', headers)).status).toBe(400);
  expect((await api.post('/links', { url, note: 'x'.repeat(20000) }, ada)).status).toBe(413);
});
test('an unexpected failure reveals nothing', async () => {
  load('codes.js').codes.next = () => { throw new Error('secret path /srv/links'); };
  const r = await create();
  expect(r.status).toBe(500);
  expect(r.text).not.toContain('secret');
});
== hint
A middleware placed after `requireUser` knows who is asking: `app.post('/links', requireUser, limit, ...)`.
== hint
Keep `{ tokens, last }` per user id. On each call add `(now - last) / 10000`, capped at 5.
== hint
The error handler takes four arguments and goes after the routes. Trust `err.status` only between 400 and 499.
== why
You now have a service that validates input, settles collisions, checks ownership, counts correctly and limits abuse. Each of those is a few lines, and each is tested.
@end

## The restaurants want more

The service has been live for a few months. Their ordering app sometimes retries a request and ends up with two links for one poster. Visitors wait while their click is written. Seasonal menus should stop working on a date. And when something breaks, nobody can tell which request did it.

The table is already full of printed links, and the ordering app won't be updated for a while. Every old call has to keep working.

@web api A change that breaks nothing
1. In `migrate.js`, add `expires_at` to `links`, a table `click_jobs` with `id` and `code`, and a table for idempotency keys.
2. `POST /links` takes an optional `expiresInDays`, a whole number from 1 to 365. An expired link answers `410 Gone`.
3. It also takes an optional `Idempotency-Key` header. A repeat from the same user gets the first reply. The same key with a different request gets `422`.
4. A visit only adds a row to `click_jobs`. `runClickJobs()` in `worker.js` adds the rows to `clicks`. The checks call it, so don't call it from the server.
5. Send `X-Request-Id`, and log one JSON line per finished request with `id`, `method`, `path`, `status` and `ms`.
== file server.js
import express from 'express';
import { db } from './db.js';
import './migrate.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '10kb' }));

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const BURST = 5;
const REFILL = 10000; // one token every 10 seconds
const buckets = new Map();

function limit(req, res, next) {
  const now = clock.now();
  const bucket = buckets.get(req.user.id) ?? { tokens: BURST, last: now };
  bucket.tokens = Math.min(BURST, bucket.tokens + (now - bucket.last) / REFILL);
  bucket.last = now;
  buckets.set(req.user.id, bucket);
  if (bucket.tokens < 1) {
    res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * REFILL) / 1000)));
    return res.status(429).json({ error: 'Slow down' });
  }
  bucket.tokens -= 1;
  next();
}

const insert = db.prepare('insert or ignore into links (code, url, owner_id) values (?, ?, ?)');

app.post('/links', requireUser, limit, (req, res) => {
  const { url, code: wanted } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });

  if (wanted !== undefined) {
    if (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links') {
      return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
    }
    if (!insert.run(wanted, url, req.user.id).changes) return res.status(409).json({ error: 'That code is taken' });
    return res.status(201).json({ code: wanted, url });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, req.user.id).changes) return res.status(201).json({ code, url });
  }
  res.status(503).json({ error: 'Try again' });
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('update links set clicks = clicks + 1 where code = ? returning url').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== file migrate.js
import { db } from './db.js';

// The links table already has rows. Change it here.
== file worker.js
import { db } from './db.js';

export function runClickJobs() {}
== lock db.js
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

// The database as it is in production today, with a link already printed on menus.
export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text not null, key_hash text unique not null);
  create table links (
    code text primary key,
    url text not null,
    owner_id integer not null references users(id),
    clicks integer not null default 0
  );
`);
const add = db.prepare('insert into users (id, name, key_hash) values (?, ?, ?)');
add.run(1, 'ada', sha256('key-ada'));
add.run(2, 'ben', sha256('key-ben'));
db.exec("insert into links values ('oldmenu', 'https://example.com/old', 1, 7)");
== lock auth.js
import { db, sha256 } from './db.js';

// API keys, stored as hashes. Callers send: Authorization: Bearer key-ada
export function requireUser(req, res, next) {
  const key = /^Bearer (.+)$/.exec(req.get('authorization') ?? '')?.[1];
  const user = key && db.prepare('select id, name from users where key_hash = ?').get(sha256(key));
  if (!user) return res.status(401).json({ error: 'A valid API key is required' });
  req.user = user;
  next();
}
== lock codes.js
import { randomBytes } from 'node:crypto';

// Tests can replace codes.next to force two links to collide.
export const codes = { next: () => randomBytes(4).toString('hex') };
== lock clock.js
export const clock = { now: () => Date.now() };
== solve server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { db } from './db.js';
import './migrate.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  const id = randomUUID();
  const started = performance.now();
  res.set('X-Request-Id', id);
  res.on('finish', () => {
    const ms = Math.round(performance.now() - started);
    console.log(JSON.stringify({ id, method: req.method, path: req.path, status: res.statusCode, ms }));
  });
  next();
});
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '10kb' }));

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const BURST = 5;
const REFILL = 10000; // one token every 10 seconds
const buckets = new Map();

function limit(req, res, next) {
  const now = clock.now();
  const bucket = buckets.get(req.user.id) ?? { tokens: BURST, last: now };
  bucket.tokens = Math.min(BURST, bucket.tokens + (now - bucket.last) / REFILL);
  bucket.last = now;
  buckets.set(req.user.id, bucket);
  if (bucket.tokens < 1) {
    res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * REFILL) / 1000)));
    return res.status(429).json({ error: 'Slow down' });
  }
  bucket.tokens -= 1;
  next();
}

const DAY = 24 * 60 * 60 * 1000;
const insert = db.prepare('insert or ignore into links (code, url, owner_id, expires_at) values (?, ?, ?, ?)');
const seen = db.prepare('select fingerprint, body from idempotency_keys where user_id = ? and key = ?');
const remember = db.prepare('insert into idempotency_keys (user_id, key, fingerprint, body) values (?, ?, ?, ?)');

function createLink(userId, url, wanted, expiresAt) {
  if (wanted !== undefined) {
    return insert.run(wanted, url, userId, expiresAt).changes ? wanted : null;
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, userId, expiresAt).changes) return code;
  }
  return null;
}

app.post('/links', requireUser, limit, (req, res) => {
  const { url, code: wanted, expiresInDays: days } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });
  if (wanted !== undefined && (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links')) {
    return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
  }
  if (days !== undefined && !(Number.isInteger(days) && days >= 1 && days <= 365)) {
    return res.status(422).json({ error: 'expiresInDays is a whole number from 1 to 365' });
  }

  const key = req.get('idempotency-key');
  const fingerprint = JSON.stringify([url, wanted ?? null, days ?? null]);
  const old = key && seen.get(req.user.id, key);
  if (old) {
    if (old.fingerprint !== fingerprint) return res.status(422).json({ error: 'That key was used for another request' });
    return res.status(201).json(JSON.parse(old.body));
  }

  const expiresAt = days === undefined ? null : clock.now() + days * DAY;
  db.exec('begin');
  try {
    const code = createLink(req.user.id, url, wanted, expiresAt);
    if (code === null) {
      db.exec('rollback');
      return res.status(wanted ? 409 : 503).json({ error: wanted ? 'That code is taken' : 'Try again' });
    }
    const body = { code, url };
    if (key) remember.run(req.user.id, key, fingerprint, JSON.stringify(body));
    db.exec('commit');
    res.status(201).json(body);
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url, expires_at from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  if (link.expires_at !== null && clock.now() >= link.expires_at) {
    return res.status(410).json({ error: 'This link has expired' });
  }
  db.prepare('insert into click_jobs (code) values (?)').run(req.params.code);
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== solve migrate.js
import { db } from './db.js';

db.exec(`
  alter table links add column expires_at integer;
  create table idempotency_keys (
    user_id integer not null,
    key text not null,
    fingerprint text not null,
    body text not null,
    primary key (user_id, key)
  );
  create table click_jobs (id integer primary key, code text not null);
`);
== solve worker.js
import { db } from './db.js';

export function runClickJobs() {
  db.exec('begin');
  try {
    const jobs = db.prepare('delete from click_jobs returning code').all();
    const count = db.prepare('update links set clicks = clicks + 1 where code = ?');
    for (const job of jobs) count.run(job.code);
    db.exec('commit');
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
}
== wrong migrate.js | a default of 0, which says every printed link expired in 1970
import { db } from './db.js';

db.exec(`
  alter table links add column expires_at integer default 0;
  create table idempotency_keys (
    user_id integer not null,
    key text not null,
    fingerprint text not null,
    body text not null,
    primary key (user_id, key)
  );
  create table click_jobs (id integer primary key, code text not null);
`);
== wrong worker.js | removing the jobs first, outside a transaction, so a failure loses them
import { db } from './db.js';

export function runClickJobs() {
  const jobs = db.prepare('delete from click_jobs returning code').all();
  const count = db.prepare('update links set clicks = clicks + 1 where code = ?');
  for (const job of jobs) count.run(job.code);
}
== wrong server.js | looking the key up without the user, so strangers share replies
import express from 'express';
import { randomUUID } from 'node:crypto';
import { db } from './db.js';
import './migrate.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  const id = randomUUID();
  const started = performance.now();
  res.set('X-Request-Id', id);
  res.on('finish', () => {
    const ms = Math.round(performance.now() - started);
    console.log(JSON.stringify({ id, method: req.method, path: req.path, status: res.statusCode, ms }));
  });
  next();
});
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '10kb' }));

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const BURST = 5;
const REFILL = 10000; // one token every 10 seconds
const buckets = new Map();

function limit(req, res, next) {
  const now = clock.now();
  const bucket = buckets.get(req.user.id) ?? { tokens: BURST, last: now };
  bucket.tokens = Math.min(BURST, bucket.tokens + (now - bucket.last) / REFILL);
  bucket.last = now;
  buckets.set(req.user.id, bucket);
  if (bucket.tokens < 1) {
    res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * REFILL) / 1000)));
    return res.status(429).json({ error: 'Slow down' });
  }
  bucket.tokens -= 1;
  next();
}

const DAY = 24 * 60 * 60 * 1000;
const insert = db.prepare('insert or ignore into links (code, url, owner_id, expires_at) values (?, ?, ?, ?)');
const seen = db.prepare('select fingerprint, body from idempotency_keys where user_id = ? and key = ?');
const remember = db.prepare('insert into idempotency_keys (user_id, key, fingerprint, body) values (?, ?, ?, ?)');

function createLink(userId, url, wanted, expiresAt) {
  if (wanted !== undefined) {
    return insert.run(wanted, url, userId, expiresAt).changes ? wanted : null;
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, userId, expiresAt).changes) return code;
  }
  return null;
}

app.post('/links', requireUser, limit, (req, res) => {
  const { url, code: wanted, expiresInDays: days } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });
  if (wanted !== undefined && (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links')) {
    return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
  }
  if (days !== undefined && !(Number.isInteger(days) && days >= 1 && days <= 365)) {
    return res.status(422).json({ error: 'expiresInDays is a whole number from 1 to 365' });
  }

  const key = req.get('idempotency-key');
  const fingerprint = JSON.stringify([url, wanted ?? null, days ?? null]);
  const old = key && db.prepare('select fingerprint, body from idempotency_keys where key = ?').get(key);
  if (old) {
    if (old.fingerprint !== fingerprint) return res.status(422).json({ error: 'That key was used for another request' });
    return res.status(201).json(JSON.parse(old.body));
  }

  const expiresAt = days === undefined ? null : clock.now() + days * DAY;
  db.exec('begin');
  try {
    const code = createLink(req.user.id, url, wanted, expiresAt);
    if (code === null) {
      db.exec('rollback');
      return res.status(wanted ? 409 : 503).json({ error: wanted ? 'That code is taken' : 'Try again' });
    }
    const body = { code, url };
    if (key) remember.run(req.user.id, key, fingerprint, JSON.stringify(body));
    db.exec('commit');
    res.status(201).json(body);
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url, expires_at from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  if (link.expires_at !== null && clock.now() >= link.expires_at) {
    return res.status(410).json({ error: 'This link has expired' });
  }
  db.prepare('insert into click_jobs (code) values (?)').run(req.params.code);
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== wrong server.js | replaying the old reply even when the request is different
import express from 'express';
import { randomUUID } from 'node:crypto';
import { db } from './db.js';
import './migrate.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  const id = randomUUID();
  const started = performance.now();
  res.set('X-Request-Id', id);
  res.on('finish', () => {
    const ms = Math.round(performance.now() - started);
    console.log(JSON.stringify({ id, method: req.method, path: req.path, status: res.statusCode, ms }));
  });
  next();
});
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '10kb' }));

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const BURST = 5;
const REFILL = 10000; // one token every 10 seconds
const buckets = new Map();

function limit(req, res, next) {
  const now = clock.now();
  const bucket = buckets.get(req.user.id) ?? { tokens: BURST, last: now };
  bucket.tokens = Math.min(BURST, bucket.tokens + (now - bucket.last) / REFILL);
  bucket.last = now;
  buckets.set(req.user.id, bucket);
  if (bucket.tokens < 1) {
    res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * REFILL) / 1000)));
    return res.status(429).json({ error: 'Slow down' });
  }
  bucket.tokens -= 1;
  next();
}

const DAY = 24 * 60 * 60 * 1000;
const insert = db.prepare('insert or ignore into links (code, url, owner_id, expires_at) values (?, ?, ?, ?)');
const seen = db.prepare('select fingerprint, body from idempotency_keys where user_id = ? and key = ?');
const remember = db.prepare('insert into idempotency_keys (user_id, key, fingerprint, body) values (?, ?, ?, ?)');

function createLink(userId, url, wanted, expiresAt) {
  if (wanted !== undefined) {
    return insert.run(wanted, url, userId, expiresAt).changes ? wanted : null;
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, userId, expiresAt).changes) return code;
  }
  return null;
}

app.post('/links', requireUser, limit, (req, res) => {
  const { url, code: wanted, expiresInDays: days } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });
  if (wanted !== undefined && (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links')) {
    return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
  }
  if (days !== undefined && !(Number.isInteger(days) && days >= 1 && days <= 365)) {
    return res.status(422).json({ error: 'expiresInDays is a whole number from 1 to 365' });
  }

  const key = req.get('idempotency-key');
  const fingerprint = JSON.stringify([url, wanted ?? null, days ?? null]);
  const old = key && seen.get(req.user.id, key);
  if (old) {
    return res.status(201).json(JSON.parse(old.body));
  }

  const expiresAt = days === undefined ? null : clock.now() + days * DAY;
  db.exec('begin');
  try {
    const code = createLink(req.user.id, url, wanted, expiresAt);
    if (code === null) {
      db.exec('rollback');
      return res.status(wanted ? 409 : 503).json({ error: wanted ? 'That code is taken' : 'Try again' });
    }
    const body = { code, url };
    if (key) remember.run(req.user.id, key, fingerprint, JSON.stringify(body));
    db.exec('commit');
    res.status(201).json(body);
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url, expires_at from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  if (link.expires_at !== null && clock.now() >= link.expires_at) {
    return res.status(410).json({ error: 'This link has expired' });
  }
  db.prepare('insert into click_jobs (code) values (?)').run(req.params.code);
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== wrong server.js | logging the headers, API key included
import express from 'express';
import { randomUUID } from 'node:crypto';
import { db } from './db.js';
import './migrate.js';
import { codes } from './codes.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  const id = randomUUID();
  const started = performance.now();
  res.set('X-Request-Id', id);
  res.on('finish', () => {
    const ms = Math.round(performance.now() - started);
    console.log(JSON.stringify({ id, headers: req.headers, method: req.method, path: req.path, status: res.statusCode, ms }));
  });
  next();
});
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '10kb' }));

const CODE = /^[a-z0-9-]{3,32}$/;

function goodUrl(url) {
  if (typeof url !== 'string' || url.length > 2000 || !URL.canParse(url)) return false;
  return ['http:', 'https:'].includes(new URL(url).protocol);
}

const BURST = 5;
const REFILL = 10000; // one token every 10 seconds
const buckets = new Map();

function limit(req, res, next) {
  const now = clock.now();
  const bucket = buckets.get(req.user.id) ?? { tokens: BURST, last: now };
  bucket.tokens = Math.min(BURST, bucket.tokens + (now - bucket.last) / REFILL);
  bucket.last = now;
  buckets.set(req.user.id, bucket);
  if (bucket.tokens < 1) {
    res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * REFILL) / 1000)));
    return res.status(429).json({ error: 'Slow down' });
  }
  bucket.tokens -= 1;
  next();
}

const DAY = 24 * 60 * 60 * 1000;
const insert = db.prepare('insert or ignore into links (code, url, owner_id, expires_at) values (?, ?, ?, ?)');
const seen = db.prepare('select fingerprint, body from idempotency_keys where user_id = ? and key = ?');
const remember = db.prepare('insert into idempotency_keys (user_id, key, fingerprint, body) values (?, ?, ?, ?)');

function createLink(userId, url, wanted, expiresAt) {
  if (wanted !== undefined) {
    return insert.run(wanted, url, userId, expiresAt).changes ? wanted : null;
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = codes.next();
    if (insert.run(code, url, userId, expiresAt).changes) return code;
  }
  return null;
}

app.post('/links', requireUser, limit, (req, res) => {
  const { url, code: wanted, expiresInDays: days } = req.body ?? {};
  if (!goodUrl(url)) return res.status(422).json({ error: 'Send an http or https address' });
  if (wanted !== undefined && (typeof wanted !== 'string' || !CODE.test(wanted) || wanted === 'links')) {
    return res.status(422).json({ error: 'Codes are 3 to 32 of a-z, 0-9 and -' });
  }
  if (days !== undefined && !(Number.isInteger(days) && days >= 1 && days <= 365)) {
    return res.status(422).json({ error: 'expiresInDays is a whole number from 1 to 365' });
  }

  const key = req.get('idempotency-key');
  const fingerprint = JSON.stringify([url, wanted ?? null, days ?? null]);
  const old = key && seen.get(req.user.id, key);
  if (old) {
    if (old.fingerprint !== fingerprint) return res.status(422).json({ error: 'That key was used for another request' });
    return res.status(201).json(JSON.parse(old.body));
  }

  const expiresAt = days === undefined ? null : clock.now() + days * DAY;
  db.exec('begin');
  try {
    const code = createLink(req.user.id, url, wanted, expiresAt);
    if (code === null) {
      db.exec('rollback');
      return res.status(wanted ? 409 : 503).json({ error: wanted ? 'That code is taken' : 'Try again' });
    }
    const body = { code, url };
    if (key) remember.run(req.user.id, key, fingerprint, JSON.stringify(body));
    db.exec('commit');
    res.status(201).json(body);
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
});

app.get('/links', requireUser, (req, res) => {
  res.json(db.prepare('select code, url, clicks from links where owner_id = ?').all(req.user.id));
});

app.delete('/links/:code', requireUser, (req, res) => {
  const { changes } = db.prepare('delete from links where code = ? and owner_id = ?')
    .run(req.params.code, req.user.id);
  if (!changes) return res.status(404).json({ error: 'No such link' });
  res.status(204).end();
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url, expires_at from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'No such link' });
  if (link.expires_at !== null && clock.now() >= link.expires_at) {
    return res.status(410).json({ error: 'This link has expired' });
  }
  db.prepare('insert into click_jobs (code) values (?)').run(req.params.code);
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.url);
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
});

app.listen(3000);
== tests
const ada = { authorization: 'Bearer key-ada' };
const ben = { authorization: 'Bearer key-ben' };
const url = 'https://example.com/menu';
const create = (body = {}, headers = ada) => api.post('/links', { url, ...body }, headers);
const clicks = async (code) => (await api.get('/links', undefined, ada)).data.find((l) => l.code === code).clicks;
const rows = (table) => db(`select count(*) as n from ${table}`)[0].n;
const work = () => load('worker.js').runClickJobs();

test('the printed link and the old kind of request still work', async () => {
  const { clock } = load('clock.js');
  let time = 1_000_000;
  clock.now = () => time;
  expect((await api.get('/oldmenu')).status).toBe(302);
  const made = await create();
  expect(made.status).toBe(201);
  time += 3650 * 86_400_000;
  expect((await api.get('/' + made.data.code)).status).toBe(302);
  expect((await api.get('/oldmenu')).status).toBe(302);
});
test('a link with expiresInDays answers 410 once it has passed', async () => {
  const { clock } = load('clock.js');
  let time = 1_000_000;
  clock.now = () => time;
  await create({ code: 'spring', expiresInDays: 2 });
  time += 86_400_000;
  expect((await api.get('/spring')).status).toBe(302);
  time += 2 * 86_400_000;
  expect((await api.get('/spring')).status).toBe(410);
});
test('an expiresInDays that is not 1 to 365 gets 422', async () => {
  for (const expiresInDays of [0, 1.5, '3', 999]) {
    expect((await create({ expiresInDays })).status, expiresInDays + ' should get 422').toBe(422);
  }
});
test('a repeat with the same Idempotency-Key gives the same reply and one link', async () => {
  const headers = { ...ada, 'idempotency-key': 'k-1' };
  const first = await create({}, headers);
  const again = await create({}, headers);
  expect(first.status).toBe(201);
  expect(again.status).toBe(201);
  expect(again.data).toEqual(first.data);
  expect(rows('links')).toBe(2);
});
test('the same key with a different request gets 422', async () => {
  const headers = { ...ada, 'idempotency-key': 'k-1' };
  await create({}, headers);
  expect((await create({ url: 'https://example.com/other' }, headers)).status).toBe(422);
});
test('two people can use the same key without meeting', async () => {
  const a = await create({}, { ...ada, 'idempotency-key': 'k-1' });
  const b = await create({}, { ...ben, 'idempotency-key': 'k-1' });
  expect(b.status).toBe(201);
  expect(b.data.code).not.toBe(a.data.code);
});
test('visits wait in click_jobs until the worker counts them, once', async () => {
  for (let i = 0; i < 3; i++) await api.get('/oldmenu');
  expect(rows('click_jobs')).toBe(3);
  work();
  work();
  expect(await clicks('oldmenu')).toBe(10);
  expect(rows('click_jobs')).toBe(0);
});
test('a worker that fails half way loses no visits', async () => {
  await create({ code: 'bad-one' });
  await api.get('/oldmenu');
  await api.get('/bad-one');
  load('db.js').db.exec("create trigger boom before update on links when old.code = 'bad-one' begin select raise(abort, 'boom'); end");
  try { work(); } catch { /* the worker is allowed to fail */ }
  const counted = db('select sum(clicks) as n from links')[0].n - 7;
  expect(counted + rows('click_jobs')).toBe(2);
});
test('each request writes one JSON log line with its id, and no key', async () => {
  const r = await api.get('/nothing-here', undefined, ada);
  await wait(50);
  const entries = logs().filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
  const mine = entries.filter((e) => e.path === '/nothing-here');
  expect(mine).toHaveLength(1);
  expect(mine[0]).toMatchObject({ method: 'GET', status: 404, id: r.headers['x-request-id'] });
  expect(logs().join('\n')).not.toContain('key-ada');
});
== hint
Do it in the order of the list. `alter table links add column expires_at integer` leaves every old row with `null`, which you can read as "never".
== hint
For the key: look up `(user id, key)`. If it's there, compare what was asked with what's asked now. If not, insert the link and the key in one transaction.
== hint
In the worker: `begin`, then `delete from click_jobs returning code`, then one update per job, then `commit`. Roll back in `catch`.
== hint
`res.on('finish', ...)` runs after the reply is sent, when the status is known. Put that middleware first, so refused requests are logged too.
== why
The new column can be empty and the new fields and header are optional, so the old app notices nothing. The key and the link are saved together: after a crash you have both or neither, and with several servers the primary key lets only one of them win. Deleting jobs and adding counts share a transaction for the same reason. The price is that counts now lag behind visits.
@end

@open The group wants to run three copies of this server behind a load balancer. What breaks, and what would you change?
== model
The `Map` of buckets is per copy, so a person gets about three times the limit, depending on where requests land. I'd move the buckets to a shared store such as Redis. The in-memory database is worse: each copy would have different links, so they need one shared database, for example PostgreSQL, with the code still unique there. The click jobs would then sit in that shared database, and I'd have to check that two workers can't count the same job. I'd add backups, readiness checks and a polite shutdown too, because printed links must keep working. If visits grow large, I might cache code lookups, accepting that a changed or expired link takes a moment to be noticed.
== rubric
- Says that rate limit state is split between copies
- Says the data needs one shared, lasting database
- Mentions a risk to printed links, such as backups or downtime
- Proposes a change and names what it costs
@end

@ask
? Should codes be sequential numbers?
Sequential codes are short and never collide, and they let anyone walk through every link. Use random ones when links shouldn't be guessable.
? What about links to harmful sites?
Public shorteners get abused for this. You'd want accounts you can suspend, a way to report a link and checks against lists of known bad addresses.
? Can a deleted code be used again?
Here it can, so someone else could claim the code that's still on a printed menu. A real service keeps the row and marks it deleted.
? What's missing before real users?
HTTPS, a database that persists, a tool that records which migrations have run, something that runs the worker, backups and alerts. Old idempotency keys need deleting after a while. Then delete the practice keys.
@end

@card Why 302 and not 301 for a short link? :: Browsers may cache a 301, so you couldn't change the target or count visits.
@card How do you handle two requests claiming one code? :: A unique constraint, and check whether the insert happened.
@card How do you add a column that old callers know nothing about? :: Let it be empty or give it a harmless default, and keep the new request fields optional.
