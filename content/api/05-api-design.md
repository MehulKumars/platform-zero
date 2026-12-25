---
title: Designing an API
goal: Pick paths, verbs, statuses and error shapes that a caller can guess and safely retry.
min: 16
needs: api/express, api/hono
---
A library app ships with these five routes. One of them is going to lose data.

@spot js Which route is dangerous?
== code
app.get('/books', listBooks);  ~~ Reading a list with GET is what GET is for.
app.get('/books/:id/delete', deleteBook); //!!
app.post('/loans', createLoan);  ~~ A loan is a new thing, so POST to the collection.
app.patch('/members/:id', updateMember);  ~~ PATCH changes part of one member.
app.delete('/reservations/:id', cancelReservation);  ~~ The method says what happens, and the path says to what.
== why
`GET` promises not to change anything. Browsers prefetch links, crawlers follow them and tools retry them. Any of those would delete a book.
@end

## Name the things, let the method do the verb

A **resource** is a thing your API lets callers work with: a book, a loan, a member. Give each a plural path, and use the method as the verb: `GET /loans`, `POST /loans`, `GET /loans/7`, `DELETE /loans/7`. A member's loans can live at `/members/3/loans`. Actions that don't fit can be their own resource: returning a book can be `POST /loans/7/return`.

Answer with a status that says what happened: `201` for created (with a `location` header), `204` for done with nothing to send, `409` for a clash with the current state, `429` for too many requests.

A request is **idempotent** when sending it twice leaves the server as if you'd sent it once. It matters because networks fail after the work is done, and then the caller doesn't know whether to try again.

@sort Is it safe to send again after a timeout?
== buckets
Safe to repeat
May do it twice
== items
1 GET /loans/7 | Reading changes nothing.
1 DELETE /reservations/4 | Gone is gone. The second reply may be 404, but the server is in the same state.
1 PUT /members/3 with the whole member | It sets the same values again.
2 POST /loans | Each one creates another loan.
2 PATCH /accounts/3 with {"addCredit": 10} | This patch adds, so two of them add 20.
1 PATCH /members/3 with {"city": "Pune"} | Setting a value twice is harmless. PATCH itself promises nothing, so it depends on what's inside.
@end

## PUT replaces, PATCH changes

`PUT` means "here is the whole thing now". A field you leave out is gone. `PATCH` means "change these parts and leave the rest".

@web api A gym's member records
`PUT /members/1` replaces the member: `name` and `email` are required (else `400`), and a missing `phone` becomes `null`. `PATCH /members/1` changes only the fields sent. Neither may change `id` or add other fields. Both reply with the saved member.
== file server.js
import express from 'express';

const app = express();
app.use(express.json());

let member = { id: 1, name: 'Noor', email: 'noor@example.com', phone: '555-0101' };

app.get('/members/1', (req, res) => res.json(member));

app.put('/members/1', (req, res) => {
  member = { ...member, ...req.body };
  res.json(member);
});

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();
app.use(express.json());

let member = { id: 1, name: 'Noor', email: 'noor@example.com', phone: '555-0101' };

app.get('/members/1', (req, res) => res.json(member));

app.put('/members/1', (req, res) => {
  const { name, email, phone = null } = req.body ?? {};
  if (!name || !email) return res.status(400).json({ error: 'name and email are required' });
  member = { id: member.id, name, email, phone };
  res.json(member);
});

app.patch('/members/1', (req, res) => {
  const changes = {};
  for (const key of ['name', 'email', 'phone']) {
    if (key in (req.body ?? {})) changes[key] = req.body[key];
  }
  member = { ...member, ...changes };
  res.json(member);
});

app.listen(3000);
== wrong server.js | merging in PUT and PATCH alike, and letting the caller overwrite the id
import express from 'express';

const app = express();
app.use(express.json());

let member = { id: 1, name: 'Noor', email: 'noor@example.com', phone: '555-0101' };

app.get('/members/1', (req, res) => res.json(member));

const merge = (req, res) => {
  member = { ...member, ...req.body };
  res.json(member);
};
app.put('/members/1', merge);
app.patch('/members/1', merge);

app.listen(3000);
== tests
test('PATCH changes one field and keeps the rest', async () => {
  const r = await api.patch('/members/1', { phone: '555-0199' });
  expect(r.data).toEqual({ id: 1, name: 'Noor', email: 'noor@example.com', phone: '555-0199' });
});
test('PUT replaces: a phone left out becomes null', async () => {
  const r = await api.put('/members/1', { name: 'Noor K', email: 'nk@example.com' });
  expect(r.data).toEqual({ id: 1, name: 'Noor K', email: 'nk@example.com', phone: null });
});
test('PUT without an email is refused and changes nothing', async () => {
  expect((await api.put('/members/1', { name: 'X' })).status).toBe(400);
  expect((await api.get('/members/1')).data.name).toBe('Noor');
});
test('the id cannot be changed, and unknown fields are not stored', async () => {
  await api.patch('/members/1', { id: 99, admin: true });
  const r = await api.get('/members/1');
  expect(r.data.id).toBe(1);
  expect(r.data.admin).toBeUndefined();
});
== hint
For PUT, build a brand new object from the body, keeping only `id` from the old one.
== hint
For PATCH, copy over only the fields you allow, and only when the body has them: `if (key in req.body)`.
== why
Listing the fields you accept matters as much as the verb. Spreading the whole body into a record lets a caller set things like `admin: true`.
@end

## Retrying a POST

Payment and ordering APIs often accept an `idempotency-key` header: a random id the caller makes up once per purchase and repeats on every retry. The server remembers what it answered for each key.

@web api The double coffee order
A phone retries `POST /orders` when the signal drops. When a request carries an `idempotency-key` the server has seen, send the saved order again without creating another. Requests without a key work as before.
== file server.js
import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();
const orders = [];

app.post('/orders', async (c) => {
  const { drink } = await c.req.json();
  const order = { id: orders.length + 1, drink };
  orders.push(order);
  return c.json(order, 201);
});

app.get('/orders', (c) => c.json(orders));

serve({ fetch: app.fetch, port: 3000 });
== solve server.js
import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();
const orders = [];
const answered = new Map();

app.post('/orders', async (c) => {
  const { drink } = await c.req.json();
  const key = c.req.header('idempotency-key');
  if (key && answered.has(key)) return c.json(answered.get(key), 201);
  const order = { id: orders.length + 1, drink };
  orders.push(order);
  if (key) answered.set(key, order);
  return c.json(order, 201);
});

app.get('/orders', (c) => c.json(orders));

serve({ fetch: app.fetch, port: 3000 });
== wrong server.js | refusing a repeated drink, so two real orders of the same drink become one
import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();
const orders = [];

app.post('/orders', async (c) => {
  const { drink } = await c.req.json();
  const same = orders.find((o) => o.drink === drink);
  if (same) return c.json(same, 201);
  const order = { id: orders.length + 1, drink };
  orders.push(order);
  return c.json(order, 201);
});

app.get('/orders', (c) => c.json(orders));

serve({ fetch: app.fetch, port: 3000 });
== tests
test('the same key twice makes one order and the same answer', async () => {
  const h = { 'idempotency-key': 'a1' };
  const first = await api.post('/orders', { drink: 'latte' }, h);
  const again = await api.post('/orders', { drink: 'latte' }, h);
  expect(again.data).toEqual(first.data);
  expect((await api.get('/orders')).data).toHaveLength(1);
});
test('two keys make two orders, even for the same drink', async () => {
  await api.post('/orders', { drink: 'latte' }, { 'idempotency-key': 'a1' });
  await api.post('/orders', { drink: 'latte' }, { 'idempotency-key': 'b2' });
  expect((await api.get('/orders')).data).toHaveLength(2);
});
test('without a key, every request is a new order', async () => {
  await api.post('/orders', { drink: 'mocha' });
  await api.post('/orders', { drink: 'mocha' });
  expect((await api.get('/orders')).data).toHaveLength(2);
});
== hint
Read the header with `c.req.header('idempotency-key')`. Keep a `Map` from key to the order you made.
== hint
Check the map **before** creating anything, and only when there is a key.
== why
A real system keeps keys in the database, so they survive a restart and work across several servers. It also keeps each caller's keys apart, and refuses a key that comes back with a different body.
@end

## Errors, lists and change

Give every error the same shape, so callers write the handling once:

```json
{ "error": { "code": "book_already_loaned", "message": "That copy is out until 4 May." } }
```

Code checks the `code`, and people read the `message`. There's also a standard shape, Problem Details (RFC 9457). Either is fine if you stick to it.

Never return an unbounded list. Take a `limit` with a maximum, and say how to get the next page. Adding a field breaks few callers. Renaming or removing one breaks them, so that needs a new version, often a `/v2` path, with the old one kept for a while.

@quiz Your own React app and server are both TypeScript, in one repository. Which description is right?
- GraphQL is required whenever the front end is React | They're unrelated. React works with any of these.
+ tRPC lets the client call server functions with shared types, which suits this case | Right. It's less useful when outside developers in other languages must call you.
- REST can't be typed | It can, for example by writing an OpenAPI description and generating types from it.

@end

@ask
? What is GraphQL, then?
One endpoint where the caller asks for exactly the fields it wants, across related things. It helps when many different screens need different shapes of the same data. You take on caching, and guarding against very expensive queries.
? 400 or 422 for bad values?
Both are used. 400 says the request is wrong. 422 says it was readable but its contents aren't acceptable. Pick one rule and keep it.
? Do I need to follow REST strictly?
No. Be predictable: the same naming, statuses and error shape everywhere.
@end

@card What's the difference between PUT and PATCH? :: PUT replaces the whole resource. PATCH changes the parts you send.
@card How can a POST be made safe to retry? :: The caller sends an idempotency key, and the server answers a repeated key with the first result.
@card Why must GET never change data? :: Browsers, crawlers and tools fetch and retry GETs without asking.
