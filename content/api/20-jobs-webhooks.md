---
title: Jobs and webhooks
goal: Do slow work after the response, and handle messages that fail, repeat or are forged.
min: 16
needs: api/passwords-tokens, js/async
---
A ticket shop saves your order, makes a PDF and emails it. The email service takes four seconds. You shouldn't have to.

@predict js The handler doesn't await the email. What prints, in order?
async function sendTicket() {
  await new Promise((resolve) => setTimeout(resolve, 20));
  console.log('email sent');
}

function handleOrder() {
  console.log('order saved');
  sendTicket();
  console.log('response sent');
}

handleOrder();
await new Promise((resolve) => setTimeout(resolve, 50));
== options
order saved\nemail sent\nresponse sent
order saved\nresponse sent\nemail sent
== output
order saved
response sent
email sent
== why
The response goes first and the email follows. But nobody is watching it now. If it rejects, nothing catches it, and by default Node stops the whole process. If the server restarts in between, the email is gone for good.
@end

A **job queue** fixes that. You write the task into a table or a queue service, and a separate **worker** picks it up, records failures and tries again.

@sort Should the caller wait for this, or can it be a job?
== buckets
Before replying
In a job
== items
1 Checking that the seat is still free | The answer decides what you reply.
1 Saving the order | Don't say "done" until it's stored.
2 Emailing the PDF ticket | Slow, and it depends on someone else's service.
2 Updating next week's sales report | Nobody is waiting for it.
== why
Keep what the reply depends on. Move the rest, but only to somewhere that survives a restart.
@end

Outside services fail for a moment and then recover. Retrying at once, again and again, piles load onto a service that's struggling. **Exponential backoff** waits twice as long each time.

@code js Retry with backoff
`retry(fn, { tries, delay, wait })` calls the async `fn` up to `tries` times. After a failure it awaits `wait(delay)`, then `wait(delay * 2)`, then four times, and so on. It returns the first success, or throws the last error without a final wait.
== starter
async function retry(fn, { tries, delay, wait }) {
  return fn();
}
== solution
async function retry(fn, { tries, delay, wait }) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= tries) throw error;
      await wait(delay * 2 ** (attempt - 1));
    }
  }
}
== tests
const waits = [];
const wait = async (ms) => { waits.push(ms); };
let n = 0;
const flaky = async () => { n++; if (n < 3) throw new Error("busy"); return "sent"; };
check("returns once it works", await retry(flaky, { tries: 5, delay: 100, wait }), "sent");
check("each wait is twice the last", waits, [100, 200]);
waits.length = 0;
let calls = 0;
const down = async () => { calls++; throw new Error("down " + calls); };
check("gives up with the last error", await retry(down, { tries: 4, delay: 100, wait }).catch((e) => e.message), "down 4");
check("4 tries and 3 waits", [calls, waits], [4, [100, 200, 400]]);
== hint
A `for` loop with `try` and `catch` inside does it.
== hint
Write `return await fn()`. Without `await`, the failure happens after you've left the `try`.
== wrong
async function retry(fn, { tries, delay, wait }) {
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      return fn();
    } catch (error) {
      await wait(delay * 2 ** (attempt - 1));
    }
  }
}
== why
Real queues also add **jitter**, a little randomness, so that a thousand failed jobs don't all return in the same instant.
@end

## Doing it once

Retries have a catch: the first try may have worked, with only the reply lost. So anything that can be retried must be safe to repeat, which is the **idempotency** you met in API design. For a `POST`, the caller sends an `Idempotency-Key`, one per intended action, and the server remembers its answer.

@web api No double orders
Require the header, else `400`. A new key creates the order. A repeated key with the same body returns the first reply with `201` and creates nothing. A repeated key with a different body gets `422`.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/orders', (req, res) => {
  const { show, seats } = req.body;
  const { lastInsertRowid } = db.prepare('insert into orders (show, seats) values (?, ?)').run(show, seats);
  res.status(201).json({ id: Number(lastInsertRowid), show, seats });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table orders (id integer primary key, show text not null, seats integer not null);
  create table replies (key text primary key, request text not null, response text not null);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/orders', (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ error: 'Send an Idempotency-Key header' });

  const request = JSON.stringify(req.body);
  const seen = db.prepare('select * from replies where key = ?').get(key);
  if (seen) {
    if (seen.request !== request) return res.status(422).json({ error: 'Key already used for another order' });
    return res.status(201).json(JSON.parse(seen.response));
  }

  const { show, seats } = req.body;
  const { lastInsertRowid } = db.prepare('insert into orders (show, seats) values (?, ?)').run(show, seats);
  const reply = { id: Number(lastInsertRowid), show, seats };
  db.prepare('insert into replies (key, request, response) values (?, ?, ?)')
    .run(key, request, JSON.stringify(reply));
  res.status(201).json(reply);
});

app.listen(3000);
== wrong server.js | treating any identical order as a repeat, so nobody can buy the same thing twice
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/orders', (req, res) => {
  if (!req.get('idempotency-key')) return res.status(400).end();
  const { show, seats } = req.body;
  const old = db.prepare('select * from orders where show = ? and seats = ?').get(show, seats);
  if (old) return res.status(201).json(old);
  const { lastInsertRowid } = db.prepare('insert into orders (show, seats) values (?, ?)').run(show, seats);
  res.status(201).json({ id: Number(lastInsertRowid), show, seats });
});

app.listen(3000);
== wrong server.js | returning the old reply for a key even when the order has changed
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/orders', (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).end();
  const seen = db.prepare('select * from replies where key = ?').get(key);
  if (seen) return res.status(201).json(JSON.parse(seen.response));
  const { show, seats } = req.body;
  const { lastInsertRowid } = db.prepare('insert into orders (show, seats) values (?, ?)').run(show, seats);
  const reply = { id: Number(lastInsertRowid), show, seats };
  db.prepare('insert into replies (key, request, response) values (?, ?, ?)').run(key, 'x', JSON.stringify(reply));
  res.status(201).json(reply);
});

app.listen(3000);
== tests
const order = { show: 'Friday jazz', seats: 2 };
const post = (key, body = order) => api.post('/orders', body, key ? { 'idempotency-key': key } : {});
const count = () => db('select count(*) as n from orders')[0].n;

test('an order without a key is refused', async () => {
  expect((await post()).status).toBe(400);
  expect(count()).toBe(0);
});
test('sending the same request twice makes one order', async () => {
  const first = await post('k1');
  const second = await post('k1');
  expect(second.status).toBe(201);
  expect(second.data).toEqual(first.data);
  expect(count()).toBe(1);
});
test('the same order under a new key is a new order', async () => {
  await post('k1');
  await post('k2');
  expect(count()).toBe(2);
});
test('an old key with a different order gets 422', async () => {
  await post('k1');
  expect((await post('k1', { show: 'Friday jazz', seats: 6 })).status).toBe(422);
  expect(count()).toBe(1);
});
== hint
Before doing anything, look the key up in `replies`.
== hint
Store `JSON.stringify(req.body)` with the key, so you can compare it next time, and the reply so you can send it again.
== why
In production, write the order and the reply in one database transaction, and let the unique key settle two requests that arrive together. Real services also keep each customer's keys apart, and forget old ones after a day or so.
@end

A **webhook** is the reverse of your usual traffic: another service, say a payment provider, calls you. Anyone can find that address. So the provider signs each message with a secret you share, using an **HMAC**, a hash that needs a key.

@web api Trust only signed payments
The body looks like `{"id": "evt_1", "order": 1}`. Check `x-signature`, the HMAC-SHA256 of the raw body in hex, keyed with `process.env.WEBHOOK_SECRET`, using `timingSafeEqual`. Bad or missing gets `401`. Then mark the order paid, once per event id, and answer `200`, for repeats too.
== file server.js
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/webhooks/payments', (req, res) => {
  const event = req.body;
  db.prepare("update orders set status = 'paid', payments = payments + 1 where id = ?").run(event.order);
  res.json({ received: true });
});

app.listen(3000);
== lock .env
WEBHOOK_SECRET=whsec_practice_only
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table orders (id integer primary key, status text not null, payments integer not null default 0);
  create table events (id text primary key);
  insert into orders (id, status) values (1, 'waiting'), (2, 'waiting');
`);
== lock sign.js
import { createHmac } from 'node:crypto';

// What the payment provider does on its side.
export const sign = (body, secret) => createHmac('sha256', secret).update(body).digest('hex');
== solve server.js
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();

app.post('/webhooks/payments', express.raw({ type: 'application/json' }), (req, res) => {
  const given = Buffer.from(req.get('x-signature') ?? '', 'hex');
  const expected = createHmac('sha256', process.env.WEBHOOK_SECRET).update(req.body).digest();
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return res.status(401).json({ error: 'Bad signature' });
  }

  const event = JSON.parse(req.body.toString());
  db.exec('begin');
  try {
    const { changes } = db.prepare('insert or ignore into events (id) values (?)').run(event.id);
    if (changes) {
      db.prepare("update orders set status = 'paid', payments = payments + 1 where id = ?").run(event.order);
    }
    db.exec('commit');
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
  res.json({ received: true });
});

app.listen(3000);
== wrong server.js | signing the parsed object again, which can differ from the bytes that were sent
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/webhooks/payments', (req, res) => {
  const given = Buffer.from(req.get('x-signature') ?? '', 'hex');
  const expected = createHmac('sha256', process.env.WEBHOOK_SECRET).update(JSON.stringify(req.body)).digest();
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return res.status(401).end();
  const event = req.body;
  const { changes } = db.prepare('insert or ignore into events (id) values (?)').run(event.id);
  if (changes) db.prepare("update orders set status = 'paid', payments = payments + 1 where id = ?").run(event.order);
  res.json({ received: true });
});

app.listen(3000);
== wrong server.js | checking the signature but counting every delivery
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();

app.post('/webhooks/payments', express.raw({ type: 'application/json' }), (req, res) => {
  const given = Buffer.from(req.get('x-signature') ?? '', 'hex');
  const expected = createHmac('sha256', process.env.WEBHOOK_SECRET).update(req.body).digest();
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return res.status(401).end();
  const event = JSON.parse(req.body.toString());
  db.prepare("update orders set status = 'paid', payments = payments + 1 where id = ?").run(event.order);
  res.json({ received: true });
});

app.listen(3000);
== tests
const event = '{"id":"evt_1","order":1}';
const send = (body, signature = load('sign.js').sign(body, 'whsec_practice_only')) =>
  api.post('/webhooks/payments', body, { 'content-type': 'application/json', 'x-signature': signature });
const order = () => db('select status, payments from orders where id = 1')[0];

test('a signed event marks the order paid', async () => {
  expect((await send(event)).status).toBe(200);
  expect(order()).toEqual({ status: 'paid', payments: 1 });
});
test('the signature is checked against the exact text sent', async () => {
  expect((await send('{ "id": "evt_2",   "order": 1 }')).status).toBe(200);
});
test('a changed body is refused', async () => {
  const signature = load('sign.js').sign('{"id":"evt_1","order":2}', 'whsec_practice_only');
  expect((await send(event, signature)).status).toBe(401);
  expect(order().status).toBe('waiting');
});
test('a missing or nonsense signature gets 401', async () => {
  expect((await send(event, '')).status).toBe(401);
  expect((await send(event, 'zz')).status).toBe(401);
});
test('the same event delivered twice counts once', async () => {
  await send(event);
  expect((await send(event)).status).toBe(200);
  expect(order().payments).toBe(1);
});
test('the signature is compared with timingSafeEqual', () => {
  expect(source('server.js')).toMatch(/timingSafeEqual\(\s*[^)\s]/);
});
== hint
You need the bytes as they arrived. Remove the global `express.json()` and give this route `express.raw({ type: 'application/json' })`.
== hint
Check the lengths before `timingSafeEqual`, and parse the JSON only after the signature passes.
== hint
`insert or ignore into events` reports `changes: 0` when you've seen the id before.
== why
Providers resend until they get a `2xx`, so repeats are normal. Record the event and mark the order in one transaction. Otherwise a crash between the two loses the payment, because the resend looks like a repeat. Answer quickly and do slow work in a job. Most providers also sign a timestamp, so you can refuse an old message that someone captured and replayed. Follow your provider's exact scheme, or use its library.
@end

@quiz Your server saves an order, then crashes before it can queue the email. What prevents this?
- Queue the email first, then save the order | A crash in between now sends a ticket for an order that doesn't exist.
+ Save the order and an "email to send" row in one transaction, and let a worker read the rows | Right. Both are stored or neither is. This is the **outbox pattern**.
- Put `try` and `catch` around both steps | A crashed process runs no `catch`.

@end

@ask
? Which queue should I use?
Start with what you run already. With PostgreSQL, a library such as pg-boss keeps jobs in the database. BullMQ uses Redis. Cloud providers offer hosted queues.
? What if a job keeps failing?
Stop after a set number of tries, move it to a **dead letter** list and alert someone. A job that retries forever hides the problem.
? Can the worker run a job twice?
Yes. If it crashes after sending but before marking the job done, another run follows. That's why jobs should be idempotent too.
@end

@card What is an idempotency key for? :: Repeating a request with the same key has the effect of sending it once.
@card How do you verify a webhook? :: HMAC the raw bytes with the shared secret and compare in constant time.
@card What is the outbox pattern? :: Save the data and the message to send in one transaction. A worker sends it afterwards.
