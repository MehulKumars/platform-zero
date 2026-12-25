---
title: "Terminus: a link shortener that lasts"
goal: Build a link service with validation, ownership, click counts and limits.
min: 16
needs: api/sql-from-code, api/permissions, api/security, api/speed
capstone: yes
---
A restaurant group prints short links on its menus and posters. Paper can't be edited, so a link printed today has to work next year, lead where its owner meant, and survive strangers poking at it. You'll build it in four steps, each starting where the last one ended.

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

@open The group wants to run three copies of this server behind a load balancer. What breaks, and what would you change?
== model
The `Map` of buckets is per copy, so a person gets about three times the limit, depending on where requests land. I'd move the buckets to a shared store such as Redis. The in-memory database is worse: each copy would have different links, so they need one shared database, for example PostgreSQL, with the code still unique there. I'd add backups and a health check too, because printed links must keep working. If visits grow large, I might cache code lookups and count clicks through a queue, accepting counts that lag a little.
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
HTTPS, a database that persists, migrations, backups, logs and alerts. Then delete the practice keys.
@end

@card Why 302 and not 301 for a short link? :: Browsers may cache a 301, so you couldn't change the target or count visits.
@card How do you handle two requests claiming one code? :: A unique constraint, and check whether the insert happened.
