---
title: Testing an API
goal: Test through HTTP with a fresh database, a fake clock and a fake mailbox.
min: 16
needs: api/structure, work/testing
---
A bike rental service holds a bike for 15 minutes after booking and emails the rider. You want to know it still works after every change, without waiting 15 minutes or emailing anyone.

A **unit test** calls one function. An **integration test** sends a request and checks what comes back after routing, validation and the database have all had their turn.

@quiz A route validates fine and its price function is correct, yet every booking is saved with the wrong rider. Which test is most likely to catch that?
- A unit test of the price function | That function is right. The fault is elsewhere.
+ A test that books over HTTP, then reads the booking back | Right. Mistakes in how parts are joined only show when the parts run together.
- A unit test of the validation schema | The input was accepted correctly. It was saved wrongly afterwards.

@end

Tests that share a database affect each other. Watch.

@predict js The same two checks, in two orders. What prints?
const db = [];
const add = () => { db.push('booking'); return db.length === 1; };
const empty = () => db.length === 0;

console.log(add(), empty());
db.length = 0;
console.log(empty(), add());
== options
true false\ntrue true
true true\ntrue true
true false\nfalse true
== output
true false
true true
== why
`empty` passes or fails depending on what ran before it. A suite like that fails at random, and people stop believing it. Give each test its own data.
@end

The app below is built by a function, `createApp`, that **receives** its database, clock and email sender. A test can hand it stand-ins, called **fakes**.

@web api Give every test its own world
Change `startApp` so that each call gets a new database and an empty `inbox`, and its own clock that starts at 0 and moves only when the test calls `advance(minutes)`.
== file helpers.js
import { createApp } from './app.js';
import { createDb } from './db.js';

const db = createDb();
const inbox = [];
let port = 4000;

export function startApp({ off = [] } = {}) {
  const app = createApp({
    db,
    now: () => Date.now(),
    sendEmail: (to, text) => inbox.push({ to, text }),
    off,
  });
  const base = `http://localhost:${++port}`;
  app.listen(port);

  const call = async (path, options) => {
    const r = await fetch(base + path, options);
    return { status: r.status, body: await r.json() };
  };

  return {
    inbox,
    advance(minutes) {},
    get: (path) => call(path),
    post: (path, body) =>
      call(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  };
}
== lock app.js
import express from 'express';

// "off" switches rules off. The next exercise uses it to check your tests.
export function createApp({ db, now, sendEmail, off = [] }) {
  const app = express();
  app.use(express.json());

  const holdOn = (bike) =>
    db.prepare('select id from bookings where bike = ? and expires_at > ?')
      .get(bike, off.includes('expiry') ? -1 : now());

  app.post('/bookings', (req, res) => {
    const { bike, email } = req.body ?? {};
    if (!Number.isInteger(bike) || !String(email).includes('@')) {
      return res.status(422).json({ error: 'A bike number and an email, please' });
    }
    if (!off.includes('taken') && holdOn(bike)) return res.status(409).json({ error: 'That bike is taken' });
    const { lastInsertRowid } = db.prepare('insert into bookings (bike, email, expires_at) values (?, ?, ?)')
      .run(bike, email, now() + 15 * 60 * 1000);
    if (!off.includes('email')) sendEmail(email, `Bike ${bike} is yours for 15 minutes`);
    res.status(201).json({ id: Number(lastInsertRowid) });
  });

  app.get('/bikes/:bike', (req, res) => res.json({ free: !holdOn(Number(req.params.bike)) }));

  return app;
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export function createDb() {
  const db = new DatabaseSync(':memory:');
  db.exec('create table bookings (id integer primary key, bike integer not null, email text not null, expires_at integer not null)');
  return db;
}
== solve helpers.js
import { createApp } from './app.js';
import { createDb } from './db.js';

let port = 4000;

export function startApp({ off = [] } = {}) {
  const inbox = [];
  let time = 0;
  const app = createApp({
    db: createDb(),
    now: () => time,
    sendEmail: (to, text) => inbox.push({ to, text }),
    off,
  });
  const base = `http://localhost:${++port}`;
  app.listen(port);

  const call = async (path, options) => {
    const r = await fetch(base + path, options);
    return { status: r.status, body: await r.json() };
  };

  return {
    inbox,
    advance(minutes) { time += minutes * 60 * 1000; },
    get: (path) => call(path),
    post: (path, body) =>
      call(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  };
}
== wrong helpers.js | a fresh database, but one clock shared by every app
import { createApp } from './app.js';
import { createDb } from './db.js';

let port = 4000;
let time = 0;

export function startApp({ off = [] } = {}) {
  const inbox = [];
  const app = createApp({ db: createDb(), now: () => time, sendEmail: (to, text) => inbox.push({ to, text }), off });
  const base = `http://localhost:${++port}`;
  app.listen(port);
  const call = async (path, options) => {
    const r = await fetch(base + path, options);
    return { status: r.status, body: await r.json() };
  };
  return {
    inbox,
    advance(minutes) { time += minutes * 60 * 1000; },
    get: (path) => call(path),
    post: (path, body) => call(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  };
}
== tests
const rider = { bike: 1, email: 'sam@example.com' };
const start = () => load('helpers.js').startApp();

test('two apps share no bookings', async () => {
  const a = start();
  const b = start();
  expect((await a.post('/bookings', rider)).status).toBe(201);
  expect((await b.post('/bookings', rider)).status).toBe(201);
});
test('each app has its own inbox', async () => {
  const a = start();
  const b = start();
  await a.post('/bookings', rider);
  expect(a.inbox).toHaveLength(1);
  expect(b.inbox).toHaveLength(0);
});
test('time moves only when the test says so', async () => {
  const a = start();
  await a.post('/bookings', rider);
  const real = Date.now;
  Date.now = () => real() + 24 * 60 * 60 * 1000;
  expect((await a.get('/bikes/1')).body.free).toBe(false);
  a.advance(16);
  expect((await a.get('/bikes/1')).body.free).toBe(true);
});
test('moving one clock leaves the other alone', async () => {
  const a = start();
  const b = start();
  await b.post('/bookings', rider);
  a.advance(16);
  expect((await b.get('/bikes/1')).body.free).toBe(false);
});
== hint
Anything declared outside `startApp` is shared by every app it starts.
== hint
Keep a `let time = 0` inside the function. Pass `now: () => time`, and let `advance` add `minutes * 60 * 1000`.
== why
This is why `createApp` takes its clock and mailer as arguments. Code that calls `Date.now()` or a real email service deep inside is much harder to test.
@end

A test is worth something only if it fails when the code is wrong.

@web api Write tests that catch bugs
Add tests to `bookings.test.js`. The checker runs them against the working app, then switches off one rule at a time: no double booking, the email, and the 15 minute expiry. Some test must fail each time. Use the `startApp` your test is given.
== file bookings.test.js
import { strict as assert } from 'node:assert';

const rider = { bike: 1, email: 'sam@example.com' };

export const tests = {
  'a free bike can be booked': async (startApp) => {
    const app = startApp();
    const r = await app.post('/bookings', rider);
    assert.equal(r.status, 201);
  },
};
== lock helpers.js
import { createApp } from './app.js';
import { createDb } from './db.js';

let port = 4000;

export function startApp({ off = [] } = {}) {
  const inbox = [];
  let time = 0;
  const app = createApp({ db: createDb(), now: () => time, sendEmail: (to, text) => inbox.push({ to, text }), off });
  const base = `http://localhost:${++port}`;
  app.listen(port);

  const call = async (path, options) => {
    const r = await fetch(base + path, options);
    return { status: r.status, body: await r.json() };
  };

  return {
    inbox,
    advance(minutes) { time += minutes * 60 * 1000; },
    get: (path) => call(path),
    post: (path, body) =>
      call(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  };
}
== lock app.js
import express from 'express';

export function createApp({ db, now, sendEmail, off = [] }) {
  const app = express();
  app.use(express.json());

  const holdOn = (bike) =>
    db.prepare('select id from bookings where bike = ? and expires_at > ?')
      .get(bike, off.includes('expiry') ? -1 : now());

  app.post('/bookings', (req, res) => {
    const { bike, email } = req.body ?? {};
    if (!Number.isInteger(bike) || !String(email).includes('@')) {
      return res.status(422).json({ error: 'A bike number and an email, please' });
    }
    if (!off.includes('taken') && holdOn(bike)) return res.status(409).json({ error: 'That bike is taken' });
    const { lastInsertRowid } = db.prepare('insert into bookings (bike, email, expires_at) values (?, ?, ?)')
      .run(bike, email, now() + 15 * 60 * 1000);
    if (!off.includes('email')) sendEmail(email, `Bike ${bike} is yours for 15 minutes`);
    res.status(201).json({ id: Number(lastInsertRowid) });
  });

  app.get('/bikes/:bike', (req, res) => res.json({ free: !holdOn(Number(req.params.bike)) }));

  return app;
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export function createDb() {
  const db = new DatabaseSync(':memory:');
  db.exec('create table bookings (id integer primary key, bike integer not null, email text not null, expires_at integer not null)');
  return db;
}
== solve bookings.test.js
import { strict as assert } from 'node:assert';

const rider = { bike: 1, email: 'sam@example.com' };

export const tests = {
  'a free bike can be booked': async (startApp) => {
    const app = startApp();
    const r = await app.post('/bookings', rider);
    assert.equal(r.status, 201);
  },
  'a held bike cannot be booked again': async (startApp) => {
    const app = startApp();
    await app.post('/bookings', rider);
    const r = await app.post('/bookings', { bike: 1, email: 'lee@example.com' });
    assert.equal(r.status, 409);
  },
  'the rider is emailed': async (startApp) => {
    const app = startApp();
    await app.post('/bookings', rider);
    assert.equal(app.inbox.length, 1);
    assert.equal(app.inbox[0].to, 'sam@example.com');
  },
  'the hold ends after 15 minutes': async (startApp) => {
    const app = startApp();
    await app.post('/bookings', rider);
    app.advance(16);
    const r = await app.get('/bikes/1');
    assert.equal(r.body.free, true);
  },
};
== wrong bookings.test.js | checking only the happy path, more than once
import { strict as assert } from 'node:assert';

export const tests = {
  'bike 1 can be booked': async (startApp) => {
    const r = await startApp().post('/bookings', { bike: 1, email: 'sam@example.com' });
    assert.equal(r.status, 201);
  },
  'bike 2 can be booked': async (startApp) => {
    const r = await startApp().post('/bookings', { bike: 2, email: 'lee@example.com' });
    assert.equal(r.status, 201);
  },
};
== wrong bookings.test.js | advancing the clock without ever checking that the hold existed or ended
import { strict as assert } from 'node:assert';

const rider = { bike: 1, email: 'sam@example.com' };

export const tests = {
  'a held bike cannot be booked again': async (startApp) => {
    const app = startApp();
    await app.post('/bookings', rider);
    assert.equal((await app.post('/bookings', rider)).status, 409);
  },
  'the rider is emailed': async (startApp) => {
    const app = startApp();
    await app.post('/bookings', rider);
    assert.equal(app.inbox.length, 1);
    app.advance(16);
  },
};
== tests
const run = async (off) => {
  const { tests } = load('bookings.test.js');
  const { startApp } = load('helpers.js');
  const failed = [];
  for (const [name, body] of Object.entries(tests)) {
    try { await body(() => startApp({ off })); } catch (e) { failed.push(name); }
  }
  return failed;
};

test('your tests pass against the working app', async () => {
  expect(await run([])).toEqual([]);
});
test('a test fails when double booking is allowed', async () => {
  expect((await run(['taken'])).length).toBeGreaterThan(0);
});
test('a test fails when no email is sent', async () => {
  expect((await run(['email'])).length).toBeGreaterThan(0);
});
test('a test fails when holds never expire', async () => {
  expect((await run(['expiry'])).length).toBeGreaterThan(0);
});
== hint
For each rule, ask: what would a rider see if it were gone? Test exactly that.
== hint
Book the same bike twice. Look in `app.inbox`. Book, `app.advance(16)`, then `GET /bikes/1`.
== why
Breaking the code on purpose to see whether tests notice is called **mutation testing**. You can do it by hand: comment out a rule, run the tests, and expect red.
@end

On your own machine, Node's built-in runner does the job with `node --test`:

```js
import test from 'node:test';
import { strict as assert } from 'node:assert';

test('unknown bikes are free', async (t) => {
  const server = createApp(fakes()).listen(0); // 0 means any free port
  t.after(() => server.close());
  const r = await fetch(`http://localhost:${server.address().port}/bikes/9`);
  assert.equal((await r.json()).free, true);
});
```

@sort Time is short. What deserves a test?
== buckets
Test it
Skip it
== items
1 A refund can't exceed what was paid | Money, and mistakes at the limit are common.
1 One customer can't open another's booking | A refusal that breaks silently.
2 `express.json()` parses JSON | The Express authors test their own library.
2 The exact wording of a log line | It changes often and nobody depends on it.
1 A bug that reached users last week | Write the failing test first, then fix it.
== why
Spend tests where a mistake costs money, leaks data or has happened before.
@end

@ask
? Should the tests use SQLite if production uses PostgreSQL?
Test against the database you run. The two differ in types, constraints and SQL. A throwaway PostgreSQL in a container works well.
? How much coverage is enough?
Coverage shows which lines ran, not whether anything was checked. Use it to find areas with no tests at all.
? Where do end-to-end tests fit?
A few, driving a real browser with a tool such as Playwright, through the journeys that matter most. They're slower and break more often, so keep most checks at the API level.
@end

@card What makes tests independent? :: Each one creates its own data, clock and fakes.
@card How do you test something that happens in 15 minutes? :: Pass the clock in, and move a fake one.
@card How do you know a test is worth having? :: It fails when you break the thing it covers.
