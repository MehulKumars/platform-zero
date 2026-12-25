---
title: Testing an API
goal: Prove that success, refusals and races behave, with tests that give the same answer every run.
min: 30
needs: api/structure
---
A bike rental service holds a bike for 15 minutes after booking and emails the rider. You want to know it still works after every change, without waiting 15 minutes or emailing anyone.

A **test** is a program that uses your code and fails when the result is wrong. A **unit test** calls one function. An **integration test** sends a request and checks what comes back after routing, validation and the database have all had their turn.

@quiz A route validates fine and its price function is correct, yet every booking is saved with the wrong rider. Which test is most likely to catch that?
- A unit test of the price function | That function is right. The fault is elsewhere.
+ A test that books over HTTP, then reads the booking back | Right. Mistakes in how parts are joined only show when the parts run together.
- A unit test of the validation schema | The input was accepted correctly. It was saved wrongly afterwards.

@end

## Three parts of a test

Every test has the same three parts, and you can usually point at the line where one ends and the next starts.

```js
// Arrange: build the situation the test needs
const app = startApp();
await app.post('/bookings', { bike: 1, email: 'sam@example.com' });

// Act: do the one thing under test
const reply = await app.post('/bookings', { bike: 1, email: 'lee@example.com' });

// Assert: compare what happened with what should happen
assert.equal(reply.status, 409);
```

`assert.equal(got, want)` comes with Node. When the two differ it throws an error, and a thrown error is how a test fails. A **test runner** is the program that calls your tests one by one and reports which ones threw. Writing a small one shows there's nothing hidden in it.

@code js Write a test runner
`run(tests)` receives an object of name and function pairs. A test may be `async`. Run them one after another, in order, and resolve to `{ passed, failed }`: `passed` lists names, `failed` lists `"name: error message"`. One failure must not stop the others.
== starter
async function run(tests) {
  const passed = [];
  const failed = [];
  for (const [name, body] of Object.entries(tests)) {
    body();
    passed.push(name);
  }
  return { passed, failed };
}
== solution
async function run(tests) {
  const passed = [];
  const failed = [];
  for (const [name, body] of Object.entries(tests)) {
    try {
      await body();
      passed.push(name);
    } catch (error) {
      failed.push(name + ": " + error.message);
    }
  }
  return { passed, failed };
}
== tests
const later = () => new Promise((done) => setTimeout(done, 5));
const order = [];
const result = await run({
  adds: () => {},
  breaks: () => { throw new Error("got 3, want 4"); },
  slowFail: async () => { await later(); order.push("slow"); throw new Error("too late"); },
  last: () => { order.push("last"); },
});
check("passing tests are listed", result.passed, ["adds", "last"]);
check("failures are listed with their messages", result.failed, ["breaks: got 3, want 4", "slowFail: too late"]);
check("one test finishes before the next starts", order, ["slow", "last"]);
== wrong
async function run(tests) {
  const passed = [];
  const failed = [];
  for (const [name, body] of Object.entries(tests)) {
    try {
      body()?.catch?.((error) => failed.push(name + ": " + error.message));
      passed.push(name);
    } catch (error) {
      failed.push(name + ": " + error.message);
    }
  }
  return { passed, failed };
}
== hint
A failing test throws. What construct lets a loop carry on after something throws?
== hint
An async test fails by rejecting its promise. `try` only sees that if you `await` the call inside it.
== hint
Inside the loop: `try { await body(); passed.push(name); } catch (error) { failed.push(...) }`.
== why
Forgetting `await` is the classic way to get a test that can't fail: it's marked as passed before the check inside it has run. The same mistake hides inside your own tests when you leave out `await` in front of a request.
@end

## Each test builds its own world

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
== step 1 2 3
| db = []
`add` pushes a booking and then asks whether there's exactly one. `empty` asks whether there are none. Both read and change the same list.
== step 5
| db = ['booking']
| out: true false
`add` runs first: the list grows to one, so it passes. Then `empty` finds that booking, left behind, and fails.
== step 6
| db = []
The list is cleared by hand.
== step 7
| db = ['booking']
| out: true true
This time `empty` runs first, on a clean list, and both pass. The checks didn't change. Only the order did.
@end

The fix is a rule about where state comes from.

@rule What a repeatable test may depend on
1. **Data:** only what the test created itself. Use a new database per test, or wrap each test in a transaction that's rolled back at the end.
2. **Time:** a clock the test controls, never the real one.
3. **Randomness:** fixed values or a fixed seed (the starting number that decides a random sequence).
4. **Network:** nothing outside your machine. Stand-ins answer instead.
5. **Order:** none. Each test passes alone and in any order.
@end

A test that passes on one run and fails on the next, with the same code, is called **flaky**. Nearly always one of those five lines was broken. A sixth cause is waiting a fixed time, such as 50 ms, for work that sometimes takes longer: await the thing itself.

The transaction trick needs one condition. The test and the code must use the same database connection, because other connections can't see uncommitted rows. If the code under test commits its own transactions, use a fresh database.

The app below is built by a function, `createApp`, that **receives** its database, clock and email sender, as in the structure lesson. A test can hand it stand-ins.

| Stand-in | What it is | Example |
|---|---|---|
| **Stub** | returns a fixed answer | a payment call that always says "declined" |
| **Fake** | a working, lighter version | an inbox that is an array, a clock you move by hand |
| **Mock** | records its calls so the test can check them | "was `sendEmail` called once, with Sam's address?" |

People often say "mock" for all three.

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

@spot js This test passes even after someone deletes the whole double booking check. Which line is the reason?
== code
test('a held bike is refused', async () => {
  const bookings = createBookingService({ repo: fakeRepo(), now: () => 0 });  ~~ A fake repository and a fixed clock are stand-ins for the things around the rule.
  bookings.book = async () => ({ status: 409 }); //!!
  const reply = await bookings.book(1, 'lee@example.com');  ~~ This is the act step, and it's the right call to make.
  assert.equal(reply.status, 409);  ~~ The expected status is correct.
});
== why
The test replaces `book`, the very thing it claims to test, and then checks what its own replacement returned. No real code runs between arrange and assert. Stand in for what your code **calls**, such as the mailer or the payment service, and never for the code you're testing.
@end

## Which cases to write

One successful request proves very little. For each endpoint, go down this list and write down what should happen.

@rule The cases of an endpoint
| Case | For `POST /bookings` | Expected |
|---|---|---|
| Success | a free bike | 201, and it's saved |
| Bad input | bike is `"one"` | 422 |
| Not signed in | no session | 401 |
| Not yours | cancelling another rider's booking | 404 or 403 |
| Clash | the bike is already held, or two riders at once | 409 |
| Dependency down | the payment service fails | 503, and nothing saved |

A refusal test checks the status **and** that nothing changed.
@end

The clash row needs two tests. Booking twice in a row checks the rule. Two requests sent **together**, with `Promise.all`, check that nothing slips between the check and the save, which is the lost update from the transactions lesson.

@web api Write tests that catch bugs
Now write tests for the first app. A test is worth something only if it fails when the code is wrong. Add tests to `bookings.test.js`. The checker runs them against the working app, then switches off one rule at a time: no double booking, the email, and the 15 minute expiry. Some test must fail each time. Use the `startApp` your test is given.
== file bookings.test.js
import assert from 'node:assert/strict';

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
import assert from 'node:assert/strict';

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
import assert from 'node:assert/strict';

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
import assert from 'node:assert/strict';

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

## Bugs get a test first

A rider reports that pressing "Refund" twice paid them twice. Before fixing it, write a test that fails because of it.

@walk js A failing test, then the fix
== code
let paid = 500, refunded = 0;
let refund = (amount) => { refunded += amount; };

function test() {
  refunded = 0;
  refund(500);
  refund(500);
  console.log(refunded <= paid ? "pass" : "FAIL: refunded " + refunded);
}

test();
refund = (amount) => { if (refunded + amount <= paid) refunded += amount; };
test();
== step 1 2
| paid = 500
This is the code as it is. `refund` adds without looking at anything.
== step 4 5 6 7
The test does what the rider did: start from nothing, then refund the full amount twice.
== step 8
| ask: What should a test written for this bug do on its first run? :: fail | pass | be skipped
It states what must be true: you never refund more than was paid.
== step 11
| refunded = 1000
| out: FAIL: refunded 1000
It fails, and that's the proof you've reproduced the bug. A test that passed here would be testing something else.
== step 12
The fix refuses a refund that would pass the amount paid.
== step 13
| refunded = 500
| out: pass
Now it passes. Keep the test, so the bug can't return without anyone noticing.
@end

@why Why tests go through HTTP, with stand-ins at the edges
A test is only worth its failures: it should go red when a user would be hurt, and stay green when you merely rearrange code. A request and its reply are the promise you made to callers, so tests written there survive a rewrite of the inside. The price is that they're slower than calling a function, and a failure says less about which line broke. That's why fiddly rules, such as fee sums, also get unit tests.
@end

**Coverage** is the share of your lines that ran during the tests. It doesn't say that anything was checked.

@quiz A test books a bike, has no assert at all, and every line of the route runs. What do you know?
+ The route didn't throw on that input | Right. That is all. The status could be wrong and nothing saved.
- The route is fully tested | Every line ran, but no result was compared with anything.
- Coverage tools would count those lines as not run | They count lines that execute. They can't tell whether you looked at the result.
@end

## The whole list, against a harder app

Now the app has riders who sign in, a cancel button and a payment call. To keep it short, an `x-rider` header stands in for the session cookie you'd use for real.

@web api Catch four broken rules
Add tests to `bookings.test.js`. The checker runs them against the working app, then against four broken copies: one lets anyone book without signing in, one lets a rider cancel another's booking, one saves the booking even when payment fails, and one lets two riders who press **Book** together both get the bike. Each broken copy must make a test fail.
== file bookings.test.js
import assert from 'node:assert/strict';

export const tests = {
  'a signed-in rider can book a free bike': async (startApp) => {
    const app = startApp();
    const r = await app.as('sam').post('/bookings', { bike: 1 });
    assert.equal(r.status, 201);
  },
};
== lock app.js
import express from 'express';

export function createApp({ pay, off = [] }) {
  const app = express();
  app.use(express.json());
  const bookings = [];
  const inProgress = new Set();

  const rider = (req) => req.get('x-rider') || (off.includes('signin') ? 'guest' : undefined);
  const holds = (bike) => bookings.some((b) => b.bike === bike);

  app.post('/bookings', async (req, res) => {
    if (!rider(req)) return res.status(401).json({ error: 'Sign in first' });
    const { bike } = req.body ?? {};
    if (!Number.isInteger(bike)) return res.status(422).json({ error: 'A bike number, please' });
    const busy = !off.includes('race') && inProgress.has(bike);
    if (holds(bike) || busy) return res.status(409).json({ error: 'That bike is taken' });
    inProgress.add(bike);
    try {
      try {
        await pay(rider(req));
      } catch {
        if (!off.includes('payment')) return res.status(503).json({ error: 'Payments are down' });
      }
      const booking = { id: bookings.length + 1, bike, rider: rider(req) };
      bookings.push(booking);
      res.status(201).json(booking);
    } finally {
      inProgress.delete(bike);
    }
  });

  app.delete('/bookings/:id', (req, res) => {
    if (!rider(req)) return res.status(401).json({ error: 'Sign in first' });
    const i = bookings.findIndex((b) => b.id === Number(req.params.id));
    const mine = i >= 0 && (off.includes('owner') || bookings[i].rider === rider(req));
    if (!mine) return res.status(404).json({ error: 'No such booking' });
    bookings.splice(i, 1);
    res.json({ cancelled: true });
  });

  app.get('/bikes/:bike', (req, res) => res.json({ free: !holds(Number(req.params.bike)) }));

  return app;
}
== lock helpers.js
import { createApp } from './app.js';

let port = 5000;

export function startApp({ off = [] } = {}) {
  const payments = { down: false };
  const pay = () => new Promise((done, fail) =>
    setTimeout(() => (payments.down ? fail(new Error('no answer')) : done()), 20));
  const app = createApp({ pay, off });
  const base = `http://localhost:${++port}`;
  app.listen(port);

  const call = async (method, path, rider, body) => {
    const headers = { 'content-type': 'application/json' };
    if (rider) headers['x-rider'] = rider;
    const r = await fetch(base + path, { method, headers, body: body && JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  const client = (rider) => ({
    get: (path) => call('GET', path, rider),
    post: (path, body) => call('POST', path, rider, body),
    delete: (path) => call('DELETE', path, rider),
  });

  // app.get(...) is a visitor. app.as('sam').get(...) is signed in as Sam.
  return { ...client(), as: client, payments };
}
== solve bookings.test.js
import assert from 'node:assert/strict';

export const tests = {
  'a signed-in rider can book a free bike': async (startApp) => {
    const app = startApp();
    const r = await app.as('sam').post('/bookings', { bike: 1 });
    assert.equal(r.status, 201);
  },
  'a visitor cannot book': async (startApp) => {
    const app = startApp();
    const r = await app.post('/bookings', { bike: 1 });
    assert.equal(r.status, 401);
    assert.equal((await app.get('/bikes/1')).body.free, true);
  },
  'another rider cannot cancel my booking': async (startApp) => {
    const app = startApp();
    const mine = await app.as('sam').post('/bookings', { bike: 1 });
    const r = await app.as('lee').delete('/bookings/' + mine.body.id);
    assert.equal(r.status, 404);
    assert.equal((await app.get('/bikes/1')).body.free, false);
  },
  'nothing is booked when payment fails': async (startApp) => {
    const app = startApp();
    app.payments.down = true;
    const r = await app.as('sam').post('/bookings', { bike: 1 });
    assert.equal(r.status, 503);
    assert.equal((await app.get('/bikes/1')).body.free, true);
  },
  'two riders at once get one bike between them': async (startApp) => {
    const app = startApp();
    const replies = await Promise.all([
      app.as('sam').post('/bookings', { bike: 1 }),
      app.as('lee').post('/bookings', { bike: 1 }),
    ]);
    assert.deepEqual(replies.map((r) => r.status).sort(), [201, 409]);
  },
};
== wrong bookings.test.js | booking one after the other, which never lets the two requests overlap
import assert from 'node:assert/strict';

export const tests = {
  'a visitor cannot book': async (startApp) => {
    assert.equal((await startApp().post('/bookings', { bike: 1 })).status, 401);
  },
  'another rider cannot cancel my booking': async (startApp) => {
    const app = startApp();
    const mine = await app.as('sam').post('/bookings', { bike: 1 });
    assert.equal((await app.as('lee').delete('/bookings/' + mine.body.id)).status, 404);
  },
  'nothing is booked when payment fails': async (startApp) => {
    const app = startApp();
    app.payments.down = true;
    assert.equal((await app.as('sam').post('/bookings', { bike: 1 })).status, 503);
  },
  'the second rider is refused': async (startApp) => {
    const app = startApp();
    await app.as('sam').post('/bookings', { bike: 1 });
    assert.equal((await app.as('lee').post('/bookings', { bike: 1 })).status, 409);
  },
};
== wrong bookings.test.js | checking only that the owner can cancel, never that others can't
import assert from 'node:assert/strict';

export const tests = {
  'a visitor cannot book': async (startApp) => {
    assert.equal((await startApp().post('/bookings', { bike: 1 })).status, 401);
  },
  'a rider can cancel': async (startApp) => {
    const app = startApp();
    const mine = await app.as('sam').post('/bookings', { bike: 1 });
    assert.equal((await app.as('sam').delete('/bookings/' + mine.body.id)).status, 200);
  },
  'nothing is booked when payment fails': async (startApp) => {
    const app = startApp();
    app.payments.down = true;
    assert.equal((await app.as('sam').post('/bookings', { bike: 1 })).status, 503);
  },
  'two riders at once': async (startApp) => {
    const app = startApp();
    const replies = await Promise.all([app.as('sam').post('/bookings', { bike: 1 }), app.as('lee').post('/bookings', { bike: 1 })]);
    assert.deepEqual(replies.map((r) => r.status).sort(), [201, 409]);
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
test('a test fails when visitors can book', async () => {
  expect((await run(['signin'])).length).toBeGreaterThan(0);
});
test("a test fails when riders can cancel each other's bookings", async () => {
  expect((await run(['owner'])).length).toBeGreaterThan(0);
});
test('a test fails when a failed payment still books', async () => {
  expect((await run(['payment'])).length).toBeGreaterThan(0);
});
test('a test fails when two riders can get one bike', async () => {
  expect((await run(['race'])).length).toBeGreaterThan(0);
});
== hint
Go down the table of cases. Which rows have no test yet?
== hint
`app.payments.down = true` makes the next payment fail. For "not yours", book as one rider and cancel as another.
== hint
For the race, don't `await` the first booking before starting the second. Pass both calls to `Promise.all` and check the two statuses, in either order.
== why
The race test works because the payment call takes 20 ms, so both requests are waiting inside the route at the same moment. In production the same guard has to live in the database, as a unique constraint or a conditional update, because a `Set` in memory isn't shared between servers.
@end

On your own machine, Node's built-in runner does the job. `node --test` finds files such as `bookings.test.js` and runs their tests:

```js
import test from 'node:test';
import assert from 'node:assert/strict';

test('unknown bikes are free', async (t) => {
  const server = createApp(fakes()).listen(0); // 0 means any free port
  t.after(() => server.close());               // runs even if the test fails
  const r = await fetch(`http://localhost:${server.address().port}/bikes/9`);
  assert.equal((await r.json()).free, true);
});
```

@deep Contract tests: is the stand-in telling the truth?
Your stub says the payment service answers `{ "status": "declined" }`. If the real service changes that to `"state"`, every test stays green while production breaks. A **contract test** checks the agreement between two sides. You run the same checks against your fake and against the provider's test environment, or the caller writes down the requests and replies it relies on and the provider's build verifies them. Tools such as Pact do the second. It's also worth having on your own API: a test that lists the fields a reply must contain fails when someone renames one that an old phone app still reads.
@end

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
No number answers it. Use coverage to find code with no tests at all, then ask of each rule whether breaking it would turn a test red.
? Where do end-to-end tests fit?
A few, driving a real browser with a tool such as Playwright, through the journeys that matter most. They're slower and break more often, so keep most checks at the API level.
@end

@card What are the three parts of a test? :: Arrange the situation, act once, assert the result.
@card What makes a test repeatable? :: It creates its own data and controls time, randomness and the network, so order doesn't matter.
@card What may a test replace with a stand-in? :: What the code calls, never the code being tested.
@card How do you know a test is worth having? :: It fails when you break the thing it covers.
