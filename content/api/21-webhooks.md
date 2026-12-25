---
title: Webhooks and idempotency
goal: Receive and send events that may arrive twice, late, out of order or forged.
min: 30
needs: api/jobs-webhooks, api/passwords-tokens
---
A customer pays on a payment company's page. A few seconds later the company sends your server `POST /webhooks/payments` to say the money arrived. A **webhook** is this reverse of your usual traffic: another service calls you when something happens on its side.

The address is public. Anyone who finds it can send `{"order": 812, "paid": true}`.

## Proving who sent it

You and the provider share a secret. For every message the provider computes an **HMAC**, a hash that needs a key, over what it's sending, and puts the result in a header. You compute it again. Only someone with the secret gets the same value.

The layout below follows Standard Webhooks, a shared specification. Providers differ in header names and details, so read yours.

@rule Checking a webhook, in order
1. Take three things: the `webhook-id` header, the `webhook-timestamp` header (seconds since 1970) and the body **exactly as it arrived**, byte for byte.
2. Join them with full stops: `id.timestamp.body`.
3. Compute HMAC-SHA256 of that with your secret, written in base64, and put `v1,` in front.
4. Compare with `webhook-signature` using `timingSafeEqual`, which takes the same time wherever two values differ. The header may hold several signatures separated by spaces, so that a secret can be changed without a gap. One match is enough.
5. Refuse a timestamp too far from your clock, either way.
6. Only now parse the body.
@end

The signature covers the timestamp, so a captured message can't be given a fresh one. The specification leaves the allowed difference to you. This lesson uses 5 minutes.

Step 1 is where most first attempts fail.

@predict js The sender signed the raw text. What prints?
const raw = '{ "order": 812, "amount": 5.00 }';
const parsed = JSON.parse(raw);
const again = JSON.stringify(parsed);

console.log(parsed.amount);
console.log(again);
console.log(again === raw);
== options
5.00\n{ "order": 812, "amount": 5.00 }\ntrue
5\n{"order":812,"amount":5}\nfalse
5\n{ "order": 812, "amount": 5 }\nfalse
== output
5
{"order":812,"amount":5}
false
== why
Parsing keeps the meaning and throws away the spelling: the spaces and the `.00` are gone. A hash of different text is a completely different value, so a genuine message would be refused. A JSON parser that runs before your check has already lost what you need, so ask for the raw body, for instance with `express.raw`.
== step 1
| raw = '{ "order": 812, "amount": 5.00 }'
These are the characters the sender signed.
== step 2
| parsed = { order: 812, amount: 5 }
The object holds the number five. A number doesn't remember how it was written.
== step 3
| again = '{"order":812,"amount":5}'
`JSON.stringify` writes its own spelling of the object, without spaces.
== step 5
| out: 5
The amount prints as `5`, not `5.00`.
== step 6
| out: {"order":812,"amount":5}
This is what a check on the parsed body would hash.
== step 7
| out: false
The two texts mean the same and aren't the same characters, so their signatures differ.
@end

## Repeats are normal

The provider resends until it gets a `2xx` status. If your `200` is lost on the way back, you get the same message again, with the same `webhook-id`. So store each id you've handled, under a unique key, **in the same transaction** as the change it causes. Stored before the change, a crash loses the payment, because the resend looks like a repeat. Stored after, a crash applies it twice.

Answer quickly. The sender waits only so long before it counts a failure and tries again, so record the event, queue any slow work as a job, and reply.

@web api Trust only signed, fresh events
The body looks like `{"order": 1}`. Verify it by the rule, with `process.env.WEBHOOK_SECRET`. A missing or wrong signature, or a timestamp more than 300 seconds off, gets `401`. Otherwise mark the order paid once per `webhook-id` and answer `200`, for repeats too.
== file server.js
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/webhooks/payments', (req, res) => {
  db.prepare("update orders set status = 'paid', payments = payments + 1 where id = ?").run(req.body.order);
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
export const sign = (id, time, body, secret) =>
  'v1,' + createHmac('sha256', secret).update(`${id}.${time}.${body}`).digest('base64');
== solve server.js
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();

function verified(req) {
  const id = req.get('webhook-id');
  const time = req.get('webhook-timestamp');
  if (!id || !time) return false;
  if (!(Math.abs(Date.now() / 1000 - Number(time)) <= 300)) return false;

  const mac = createHmac('sha256', process.env.WEBHOOK_SECRET).update(`${id}.${time}.`).update(req.body);
  const expected = Buffer.from('v1,' + mac.digest('base64'));
  return (req.get('webhook-signature') ?? '').split(' ').some((part) => {
    const given = Buffer.from(part);
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

app.post('/webhooks/payments', express.raw({ type: 'application/json' }), (req, res) => {
  if (!verified(req)) return res.status(401).json({ error: 'Bad signature' });

  const event = JSON.parse(req.body.toString());
  db.exec('begin');
  try {
    const { changes } = db.prepare('insert or ignore into events (id) values (?)').run(req.get('webhook-id'));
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
== wrong server.js | signing the parsed object again, which isn't the text that was sent
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/webhooks/payments', (req, res) => {
  const id = req.get('webhook-id');
  const time = req.get('webhook-timestamp');
  const expected = Buffer.from('v1,' + createHmac('sha256', process.env.WEBHOOK_SECRET).update(`${id}.${time}.${JSON.stringify(req.body)}`).digest('base64'));
  const given = Buffer.from(req.get('webhook-signature') ?? '');
  if (Math.abs(Date.now() / 1000 - Number(time)) > 300 || given.length !== expected.length || !timingSafeEqual(given, expected)) return res.status(401).end();
  const { changes } = db.prepare('insert or ignore into events (id) values (?)').run(id);
  if (changes) db.prepare("update orders set status = 'paid', payments = payments + 1 where id = ?").run(req.body.order);
  res.json({ received: true });
});

app.listen(3000);
== wrong server.js | checking the signature and not the age, so a captured message works for ever
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();

app.post('/webhooks/payments', express.raw({ type: 'application/json' }), (req, res) => {
  const id = req.get('webhook-id');
  const time = req.get('webhook-timestamp');
  const expected = Buffer.from('v1,' + createHmac('sha256', process.env.WEBHOOK_SECRET).update(`${id}.${time}.`).update(req.body).digest('base64'));
  const given = Buffer.from(req.get('webhook-signature') ?? '');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return res.status(401).end();
  const event = JSON.parse(req.body.toString());
  const { changes } = db.prepare('insert or ignore into events (id) values (?)').run(id);
  if (changes) db.prepare("update orders set status = 'paid', payments = payments + 1 where id = ?").run(event.order);
  res.json({ received: true });
});

app.listen(3000);
== wrong server.js | verifying properly and then counting every delivery
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const app = express();

app.post('/webhooks/payments', express.raw({ type: 'application/json' }), (req, res) => {
  const id = req.get('webhook-id');
  const time = req.get('webhook-timestamp');
  const expected = Buffer.from('v1,' + createHmac('sha256', process.env.WEBHOOK_SECRET).update(`${id}.${time}.`).update(req.body).digest('base64'));
  const given = Buffer.from(req.get('webhook-signature') ?? '');
  if (Math.abs(Date.now() / 1000 - Number(time)) > 300 || given.length !== expected.length || !timingSafeEqual(given, expected)) return res.status(401).end();
  const event = JSON.parse(req.body.toString());
  db.prepare("update orders set status = 'paid', payments = payments + 1 where id = ?").run(event.order);
  res.json({ received: true });
});

app.listen(3000);
== tests
const body = '{"order":1}';
const now = () => String(Math.floor(Date.now() / 1000));
const send = ({ text = body, id = 'msg_1', time = now(), signature } = {}) =>
  api.post('/webhooks/payments', text, {
    'content-type': 'application/json',
    'webhook-id': id,
    'webhook-timestamp': time,
    'webhook-signature': signature ?? load('sign.js').sign(id, time, text, 'whsec_practice_only'),
  });
const order = () => db('select status, payments from orders where id = 1')[0];

test('a signed event marks the order paid', async () => {
  expect((await send()).status).toBe(200);
  expect(order()).toEqual({ status: 'paid', payments: 1 });
});
test('the signature is checked against the exact text sent', async () => {
  expect((await send({ text: '{ "order":   1 }' })).status).toBe(200);
});
test('one good signature among several is enough', async () => {
  const time = now();
  const good = load('sign.js').sign('msg_1', time, body, 'whsec_practice_only');
  expect((await send({ time, signature: 'v1,bm90IHRoaXM= ' + good })).status).toBe(200);
});
test('a changed body or a nonsense signature gets 401', async () => {
  const time = now();
  const other = load('sign.js').sign('msg_1', time, '{"order":2}', 'whsec_practice_only');
  expect((await send({ time, signature: other })).status).toBe(401);
  expect((await send({ signature: 'zz' })).status).toBe(401);
  expect(order().status).toBe('waiting');
});
test('an old or far future timestamp gets 401', async () => {
  expect((await send({ time: String(Number(now()) - 600) })).status).toBe(401);
  expect((await send({ time: String(Number(now()) + 600) })).status).toBe(401);
  expect(order().status).toBe('waiting');
});
test('the same message delivered twice counts once', async () => {
  await send();
  expect((await send()).status).toBe(200);
  expect(order().payments).toBe(1);
});
test('signatures are compared with timingSafeEqual', () => {
  expect(source('server.js')).toMatch(/timingSafeEqual\(\s*[^)\s]/);
});
== hint
Give this route `express.raw({ type: 'application/json' })` and remove the global `express.json()`, so `req.body` is the bytes.
== hint
Split the signature header at spaces and use `some`. `timingSafeEqual` throws on different lengths, so compare lengths first.
== hint
`insert or ignore into events` reports `changes: 0` for an id you've seen. Do it and the update between `begin` and `commit`.
== why
Each check stops a different attack or accident: the signature stops forgeries, the timestamp stops replays of old messages, and the stored id stops the provider's own retries from counting twice.
@end

## The other direction: a client retrying you

Your caller has the same problem. A phone sends `POST /payments`, the signal drops, and no reply comes. Did the payment happen? Trying again might charge twice. In API design you met the answer: the caller makes up an **idempotency key** once per intended action and sends it with every attempt. Here is everything the server has to do with it.

@walk text One payment, tried three times
== step
| client = key K, "pay 500"
| server = no record of K
The app makes up key `K` when the user presses **Pay**.
== step
| server = K: in progress
Attempt 1 arrives. The server writes `K` down **before** charging, with a **fingerprint** of the request (a copy or hash of its contents), and starts to charge.
== step
| ask: Attempt 2 arrives with K while the charge is still running. What's the right reply? :: 409, still in progress | 201, paid | charge again
| client = retrying
The client gave up waiting and sent `K` again. There's no result to repeat yet, so the server answers `409 Conflict`.
== step
| server = K: 201, payment 77
The charge succeeds. The payment and the reply are saved in one transaction. The reply is lost on the way to the phone.
== step
| client = got 201, payment 77
Attempt 3 arrives. `K` has a stored reply, so the server sends it again and charges nothing.
@end

@rule What a server does with an idempotency key
| Situation | Reply |
|---|---|
| the endpoint requires a key and none came | `400` |
| new key | claim it, do the work, store the reply |
| same key, different request | `422` |
| same key, first attempt still running | `409` |
| same key, finished | the stored reply again |

Claiming means **inserting** the key into a column that's unique, and letting the insert fail if it's there. "Look it up, then insert" lets two requests both find nothing.
@end

These status codes come from an IETF draft for an `Idempotency-Key` header. It isn't a standard yet, and existing APIs differ.

@web api One key, one charge
`POST /payments` takes `{ "amount": 500 }` and calls `charge(amount)`, which is slow and can fail. Follow the table. If the charge fails, answer `502` and release the key, so a retry can try again. A success is `201` with `{ id, amount }`.
== file server.js
import express from 'express';
import { db } from './db.js';
import { charge } from './bank.js';

const app = express();
app.use(express.json());

app.post('/payments', async (req, res) => {
  const { amount } = req.body;
  await charge(amount);
  const { lastInsertRowid } = db.prepare('insert into payments (amount) values (?)').run(amount);
  res.status(201).json({ id: Number(lastInsertRowid), amount });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table payments (id integer primary key, amount integer not null);
  create table keys (key text primary key, request text not null, response text);
`);
== lock bank.js
export const bank = { charges: 0, down: false };

export async function charge(amount) {
  await new Promise((done) => setTimeout(done, 40));
  if (bank.down) throw new Error('the bank did not answer');
  bank.charges += 1;
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { charge } from './bank.js';

const app = express();
app.use(express.json());

app.post('/payments', async (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ error: 'Send an Idempotency-Key header' });
  const { amount } = req.body;
  const request = JSON.stringify({ amount });

  const claim = db.prepare('insert or ignore into keys (key, request) values (?, ?)').run(key, request);
  if (!claim.changes) {
    const seen = db.prepare('select * from keys where key = ?').get(key);
    if (seen.request !== request) return res.status(422).json({ error: 'Key already used for another payment' });
    if (!seen.response) return res.status(409).json({ error: 'Still in progress' });
    return res.status(201).json(JSON.parse(seen.response));
  }

  try {
    await charge(amount);
  } catch {
    db.prepare('delete from keys where key = ?').run(key);
    return res.status(502).json({ error: 'The bank did not answer' });
  }

  db.exec('begin');
  const { lastInsertRowid } = db.prepare('insert into payments (amount) values (?)').run(amount);
  const reply = { id: Number(lastInsertRowid), amount };
  db.prepare('update keys set response = ? where key = ?').run(JSON.stringify(reply), key);
  db.exec('commit');
  res.status(201).json(reply);
});

app.listen(3000);
== wrong server.js | looking the key up first and storing it only after the charge
import express from 'express';
import { db } from './db.js';
import { charge } from './bank.js';

const app = express();
app.use(express.json());

app.post('/payments', async (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).end();
  const { amount } = req.body;
  const request = JSON.stringify({ amount });
  const seen = db.prepare('select * from keys where key = ?').get(key);
  if (seen) {
    if (seen.request !== request) return res.status(422).end();
    return res.status(201).json(JSON.parse(seen.response));
  }
  try { await charge(amount); } catch { return res.status(502).end(); }
  const { lastInsertRowid } = db.prepare('insert into payments (amount) values (?)').run(amount);
  const reply = { id: Number(lastInsertRowid), amount };
  db.prepare('insert or ignore into keys values (?, ?, ?)').run(key, request, JSON.stringify(reply));
  res.status(201).json(reply);
});

app.listen(3000);
== wrong server.js | keeping the key after a failed charge, so the payment can never be retried
import express from 'express';
import { db } from './db.js';
import { charge } from './bank.js';

const app = express();
app.use(express.json());

app.post('/payments', async (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).end();
  const { amount } = req.body;
  const request = JSON.stringify({ amount });
  const claim = db.prepare('insert or ignore into keys (key, request) values (?, ?)').run(key, request);
  if (!claim.changes) {
    const seen = db.prepare('select * from keys where key = ?').get(key);
    if (seen.request !== request) return res.status(422).end();
    if (!seen.response) return res.status(409).end();
    return res.status(201).json(JSON.parse(seen.response));
  }
  try { await charge(amount); } catch { return res.status(502).end(); }
  const { lastInsertRowid } = db.prepare('insert into payments (amount) values (?)').run(amount);
  const reply = { id: Number(lastInsertRowid), amount };
  db.prepare('update keys set response = ? where key = ?').run(JSON.stringify(reply), key);
  res.status(201).json(reply);
});

app.listen(3000);
== tests
const pay = (key, amount = 500) => api.post('/payments', { amount }, key ? { 'idempotency-key': key } : {});
const bank = () => load('bank.js').bank;

test('a payment without a key is refused', async () => {
  expect((await pay()).status).toBe(400);
  expect(bank().charges).toBe(0);
});
test('a retry after success gets the same reply and no new charge', async () => {
  const first = await pay('k1');
  const second = await pay('k1');
  expect(second.status).toBe(201);
  expect(second.data).toEqual(first.data);
  expect(bank().charges).toBe(1);
});
test('a retry while the first is running gets 409', async () => {
  const replies = await Promise.all([pay('k1'), pay('k1')]);
  expect(replies.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(bank().charges).toBe(1);
});
test('a used key with a different amount gets 422', async () => {
  await pay('k1');
  expect((await pay('k1', 900)).status).toBe(422);
  expect(bank().charges).toBe(1);
});
test('after a failed charge the same key can try again', async () => {
  bank().down = true;
  expect((await pay('k1')).status).toBe(502);
  bank().down = false;
  expect((await pay('k1')).status).toBe(201);
  expect(bank().charges).toBe(1);
});
== hint
`insert or ignore into keys` before the charge. `changes: 0` means someone has the key already.
== hint
A row with no `response` yet is one that's still running.
== hint
In `catch`, delete the key row before answering `502`.
== why
The insert is the lock: only one request can create the row. One gap remains. If the process dies after the bank took the money and before you stored the reply, the key stays "in progress". Real systems pass the same key on to the bank, so asking it again is safe, and a job resolves stuck keys.
@end

Keys are kept for a while, often a day or more, then deleted. Keep them per account, so two customers can't collide or read each other's replies.

## Sending webhooks

When you're the sender, you owe the receiver what you wanted from your provider. Sign each message. Keep the same `webhook-id` across retries, and use a fresh timestamp for each attempt, or a late retry is refused as old. Retry with growing, jittered delays over hours, since a receiver can be down for a morning. Log every attempt, so you can answer "did you send it?".

Treat the address as hostile too. A customer types it in, and could type one that points inside your own network. That's SSRF, from the security lesson: require `https`, block private addresses after the name is looked up, and don't follow redirects.

@web api Deliver until it lands
`deliver(url, event, { send, wait })` posts `event.data` as JSON with the three headers. `send(url, { headers, body })` resolves to `{ status }` or rejects. A `2xx` resolves to `'delivered'`. `410` means the receiver is gone: resolve to `'disabled'` at once. Anything else, a redirect included, is retried after waiting 5 s, then 5 min, then 30 min. If the fourth attempt fails, resolve to `'failed'`.
== file sender.js
import { createHmac } from 'node:crypto';

export async function deliver(url, event, { send, wait }) {
  const body = JSON.stringify(event.data);
  await send(url, { headers: { 'content-type': 'application/json' }, body });
  return 'delivered';
}
== lock server.js
import express from 'express';
import './sender.js';

express().listen(3000);
== lock .env
WEBHOOK_SECRET=whsec_practice_only
== solve sender.js
import { createHmac } from 'node:crypto';

const DELAYS = [5_000, 300_000, 1_800_000];

export async function deliver(url, event, { send, wait }) {
  const body = JSON.stringify(event.data);

  for (let attempt = 0; ; attempt++) {
    const time = String(Math.floor(Date.now() / 1000));
    const mac = createHmac('sha256', process.env.WEBHOOK_SECRET).update(`${event.id}.${time}.${body}`).digest('base64');
    const headers = {
      'content-type': 'application/json',
      'webhook-id': event.id,
      'webhook-timestamp': time,
      'webhook-signature': 'v1,' + mac,
    };

    try {
      const { status } = await send(url, { headers, body });
      if (status >= 200 && status < 300) return 'delivered';
      if (status === 410) return 'disabled';
    } catch {
      // No answer counts as a failure.
    }
    if (attempt === DELAYS.length) return 'failed';
    await wait(DELAYS[attempt]);
  }
}
== wrong sender.js | giving up the first time the network fails, because nothing catches the error
import { createHmac } from 'node:crypto';

export async function deliver(url, event, { send, wait }) {
  const body = JSON.stringify(event.data);
  for (const delay of [5000, 300000, 1800000, null]) {
    const time = String(Math.floor(Date.now() / 1000));
    const mac = createHmac('sha256', process.env.WEBHOOK_SECRET).update(`${event.id}.${time}.${body}`).digest('base64');
    const { status } = await send(url, { headers: { 'content-type': 'application/json', 'webhook-id': event.id, 'webhook-timestamp': time, 'webhook-signature': 'v1,' + mac }, body });
    if (status >= 200 && status < 300) return 'delivered';
    if (status === 410) return 'disabled';
    if (delay) await wait(delay);
  }
  return 'failed';
}
== wrong sender.js | signing once, so every retry carries the first attempt's timestamp
import { createHmac } from 'node:crypto';

export async function deliver(url, event, { send, wait }) {
  const body = JSON.stringify(event.data);
  const time = String(Math.floor(Date.now() / 1000));
  const mac = createHmac('sha256', process.env.WEBHOOK_SECRET).update(`${event.id}.${time}.${body}`).digest('base64');
  const headers = { 'content-type': 'application/json', 'webhook-id': event.id, 'webhook-timestamp': time, 'webhook-signature': 'v1,' + mac };
  for (const delay of [5000, 300000, 1800000, null]) {
    try {
      const { status } = await send(url, { headers, body });
      if (status >= 200 && status < 300) return 'delivered';
      if (status === 410) return 'disabled';
    } catch {}
    if (delay) await wait(delay);
  }
  return 'failed';
}
== tests
const event = { id: 'msg_9', data: { order: 7 } };
const attempt = async (answers) => {
  const real = Date.now;
  let clock = 1_000_000_000_000;
  Date.now = () => clock;
  const sent = [];
  const waits = [];
  try {
    const result = await load('sender.js').deliver('https://shop.example/hooks', event, {
      send: async (url, request) => {
        sent.push(request);
        const answer = answers[sent.length - 1] ?? answers.at(-1);
        if (answer === 'offline') throw new Error('offline');
        return { status: answer };
      },
      wait: async (ms) => { waits.push(ms); clock += ms; },
    });
    return { result, sent, waits };
  } finally {
    Date.now = real;
  }
};

test('each attempt is signed over id, timestamp and body', async () => {
  const { sent } = await attempt([200]);
  const bytes = (t) => new TextEncoder().encode(t);
  const key = await crypto.subtle.importKey('raw', bytes('whsec_practice_only'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, bytes('msg_9.1000000000.' + sent[0].body)));
  const h = sent[0].headers;
  expect(h['webhook-id']).toBe('msg_9');
  expect(h['webhook-timestamp']).toBe('1000000000');
  expect(h['webhook-signature']).toBe('v1,' + btoa(String.fromCharCode(...mac)));
});
test('failures are retried after growing waits', async () => {
  const { result, waits, sent } = await attempt([500, 'offline', 302, 204]);
  expect(result).toBe('delivered');
  expect(sent).toHaveLength(4);
  expect(waits).toEqual([5000, 300000, 1800000]);
});
test('retries keep the id and renew the timestamp', async () => {
  const { sent } = await attempt([500, 200]);
  expect(sent[1].headers['webhook-id']).toBe('msg_9');
  expect(sent[1].headers['webhook-timestamp']).toBe('1000000005');
});
test('410 stops at once', async () => {
  const { result, sent } = await attempt([410]);
  expect(result).toBe('disabled');
  expect(sent).toHaveLength(1);
});
test('after four failures it gives up', async () => {
  const { result, sent, waits } = await attempt([503]);
  expect(result).toBe('failed');
  expect([sent.length, waits.length]).toEqual([4, 3]);
});
== hint
Loop over the attempts. Make the timestamp and signature **inside** the loop.
== hint
Put `send` in `try`, so a rejected promise counts as one failed attempt.
== why
This loop keeps its place in memory, so a restart forgets it. In a real service each attempt is a job with a `run_at`, as in the last lesson, and the schedule runs for a day or more with some jitter.
@end

## Order isn't promised

A retry of `subscription.paused` can arrive after `subscription.resumed`. If you apply events as they come, the older one wins. The sturdy habit is to treat an event as a nudge: ask the provider what the thing looks like **now**, and store that.

@code js The late event
`createHandler({ fetchSubscription, store })` returns `handle(event)`, where an event is `{ id, subscription }`. Fetch the subscription's current state, `{ status, version }`, and save it with `store.set(subscription, state)` unless the store already holds that version or a newer one. Skip event ids that were handled successfully. If the fetch fails, let the error out, so the provider sends the event again.
== starter
function createHandler({ fetchSubscription, store }) {
  const seen = new Set();

  return async function handle(event) {
    if (seen.has(event.id)) return;
    seen.add(event.id);
    const state = await fetchSubscription(event.subscription);
    store.set(event.subscription, state);
  };
}
== solution
function createHandler({ fetchSubscription, store }) {
  const seen = new Set();

  return async function handle(event) {
    if (seen.has(event.id)) return;
    const state = await fetchSubscription(event.subscription);
    const saved = store.get(event.subscription);
    if (!saved || state.version > saved.version) store.set(event.subscription, state);
    seen.add(event.id);
  };
}
== tests
const waiting = [];
let fetches = 0;
const store = new Map();
const handle = createHandler({
  fetchSubscription: () => { fetches++; return new Promise((resolve, reject) => waiting.push({ resolve, reject })); },
  store,
});

const older = handle({ id: "e1", subscription: "s1" });
const newer = handle({ id: "e2", subscription: "s1" });
waiting[1].resolve({ status: "active", version: 3 });
await newer;
waiting[0].resolve({ status: "paused", version: 2 });
await older;
check("a slow, older answer does not overwrite a newer one", store.get("s1"), { status: "active", version: 3 });

await handle({ id: "e2", subscription: "s1" });
check("a handled event is not fetched again", fetches, 2);

const failing = handle({ id: "e3", subscription: "s2" });
waiting[2].reject(new Error("provider down"));
check("a failed fetch is reported", await failing.catch((e) => e.message), "provider down");
const again = handle({ id: "e3", subscription: "s2" });
waiting[3]?.resolve({ status: "active", version: 1 });
await again;
check("the resent event is handled", store.get("s2"), { status: "active", version: 1 });
== hint
Two fetches can be running at once. The one that started first may finish last.
== hint
Read `store.get` **after** the `await`, then compare versions.
== hint
When should an id count as handled? Move `seen.add` to where the work has succeeded.
== why
Fetching current state removes most ordering problems, and the version check removes the one left: answers that overtake each other. Here `seen` and `store` are in memory. In a service they're tables, written in one transaction.
@end

@why Why both sides have to assume repeats
A lost reply and a lost request look the same to the side that's waiting. It can give up, and the event is lost, or send again, and the receiver may get it twice. Senders choose to repeat and hand the receiver a stable id, because a receiver can recognise a repeat and can't recognise something that never came.
@end

@deep The header's exact form
In the IETF draft, `Idempotency-Key` is a structured header field whose value is a quoted string: `Idempotency-Key: "8e03978e-40d5-43e8-bc93-6894a57f9324"`. Many APIs that used the idea earlier take the value without quotes, so follow the documentation of the one you call. The draft also makes the fingerprint optional. Without it, a reused key with a different body is treated as a repeat, which hides a client bug.
@end

@ask
? Is HTTPS not enough to trust a webhook?
HTTPS hides the message on the way and proves to the sender that it reached your server. It says nothing about who is calling you.
? Some providers only list the IP addresses they send from. Is that enough?
It helps as an extra filter. Addresses change and can be shared, so keep checking signatures.
? My provider has a library for this. Should I use it?
Yes. It follows their exact scheme. You still have to hand it the raw body and handle repeats yourself.
@end

@card Which body do you verify in a webhook? :: The raw bytes as they arrived, before any parsing.
@card Why is a timestamp part of the signature? :: So an old captured message can be refused, and nobody can give it a new time.
@card How do you claim an idempotency key? :: Insert it under a unique constraint before doing the work.
@card How do you cope with events out of order? :: Fetch the current state, and don't replace a newer version with an older one.
