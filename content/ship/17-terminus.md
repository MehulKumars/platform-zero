---
title: "Terminus: take a product to launch"
goal: Cut a product to size, build its riskiest part, release it and handle its first bad day.
min: 45
capstone: yes
needs: api/express, work/testing, ship/pipelines, ship/releasing, ship/running
---
Rosa runs a bakery. Every December she takes holiday cake orders by phone and on scraps of paper, and last year she promised two more cakes than she could bake. She has ten days and one developer: you. "A website where people order," she says. "With accounts, photos, payments, delivery, the lot."

@sort Cut it to what can launch in ten days.
== buckets
Launch
Later
== items
1 Choose a day and a number of cakes, and leave a phone number | This is the order itself.
1 Stop taking orders for a day when it's full | The problem that cost her last year.
1 Rosa can see the list of orders for each day | Without it she can't bake them.
2 Customer accounts and passwords | A phone number is enough to reach someone, and accounts add weeks and risk.
2 Card payments | People already pay at the counter. Add it once ordering works.
2 Delivery with a map | A second business. See whether ordering is used first.
2 A photo gallery with a slideshow | Nice, and nobody is turned away without it.
== why
Each thing kept is something to build, test and look after. Tell Rosa what's left out, and when you'll look at it again, so it's a decision and not a surprise.
@end

## Write down the one big choice

Where the orders are kept decides what the app can promise. That's worth a [decision record](#/learn/ship/architecture), written before the code.

@open Write a short ADR for Rosa's app: orders go in a database, not in the server's memory. Give it a title, status, context, decision and consequences.
== model
**ADR 1: Keep orders in a database.** Status: accepted.

**Context:** Rosa can bake a limited number of cakes each day, and an order she can't see is a broken promise. The host restarts the app on every deploy and may run more than one copy. There is one developer and ten days.

**Decision:** We will keep orders in one managed database, and check the limit and save the order in a single transaction.

**Consequences:** Orders survive restarts, and every copy sees the same count. We now pay for a database, must write a migration, and must back it up and test a restore. If the database is down, we can't take orders, and the page will say to ring the shop.
== rubric
- The context gives the forces: the limit, restarts or several copies, little time
- The decision is one clear "We will" sentence
- The consequences include at least one cost, not only benefits
- It's short enough to read in a minute
@end

To keep the next two exercises small enough to run here, the server still keeps orders in a list. Your record says that mustn't ship.

The riskiest part isn't the form. It's the promise: never sell a cake that can't be baked, even when a phone on a bad connection sends the same order twice. Build that first.

@web api Never oversell
Make `POST /orders` safe. It takes `day` (`"fri"` or `"sat"`), `cakes` (a whole number, 1 or more), `phone` and `requestId`. Answer 201 with the order, 400 for bad input, and 409 if there aren't enough cakes left. The same `requestId` again returns the same order with 200. `GET /days` shows how many are left.
== file server.js
import express from 'express';

const app = express();
app.use(express.json());

const limits = { fri: 3, sat: 5 };
const orders = [];

app.get('/days', (req, res) => res.json(limits));

app.post('/orders', (req, res) => {
  const order = { id: orders.length + 1, ...req.body };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();
app.use(express.json());

const limits = { fri: 3, sat: 5 };
const orders = [];

const left = (day) => limits[day] - orders.filter((o) => o.day === day).reduce((sum, o) => sum + o.cakes, 0);
const filled = (text) => typeof text === 'string' && text.trim() !== '';

app.get('/days', (req, res) => res.json({ fri: left('fri'), sat: left('sat') }));

app.post('/orders', (req, res) => {
  const { day, cakes, phone, requestId } = req.body ?? {};
  if (!Object.hasOwn(limits, day) || !Number.isInteger(cakes) || cakes < 1 || !filled(phone) || !filled(requestId)) {
    return res.status(400).json({ error: 'Send a day, a number of cakes, a phone number and a request id' });
  }
  const earlier = orders.find((o) => o.requestId === requestId);
  if (earlier) return res.status(200).json(earlier);
  if (cakes > left(day)) return res.status(409).json({ error: 'Not enough cakes left', left: left(day) });
  const order = { id: orders.length + 1, day, cakes, phone, requestId };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(3000);
== wrong server.js | checking for a full day before checking for a repeat, so retrying the last order fails
import express from 'express';

const app = express();
app.use(express.json());

const limits = { fri: 3, sat: 5 };
const orders = [];

const left = (day) => limits[day] - orders.filter((o) => o.day === day).reduce((sum, o) => sum + o.cakes, 0);
const filled = (text) => typeof text === 'string' && text.trim() !== '';

app.get('/days', (req, res) => res.json({ fri: left('fri'), sat: left('sat') }));

app.post('/orders', (req, res) => {
  const { day, cakes, phone, requestId } = req.body ?? {};
  if (!Object.hasOwn(limits, day) || !Number.isInteger(cakes) || cakes < 1 || !filled(phone) || !filled(requestId)) {
    return res.status(400).json({ error: 'Send a day, a number of cakes, a phone number and a request id' });
  }
  if (cakes > left(day)) return res.status(409).json({ error: 'Not enough cakes left', left: left(day) });
  const earlier = orders.find((o) => o.requestId === requestId);
  if (earlier) return res.status(200).json(earlier);
  const order = { id: orders.length + 1, day, cakes, phone, requestId };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(3000);
== wrong server.js | trusting the number of cakes, so "2" or -5 gets in
import express from 'express';

const app = express();
app.use(express.json());

const limits = { fri: 3, sat: 5 };
const orders = [];

const left = (day) => limits[day] - orders.filter((o) => o.day === day).reduce((sum, o) => sum + o.cakes, 0);
const filled = (text) => typeof text === 'string' && text.trim() !== '';

app.get('/days', (req, res) => res.json({ fri: left('fri'), sat: left('sat') }));

app.post('/orders', (req, res) => {
  const { day, cakes, phone, requestId } = req.body ?? {};
  if (!Object.hasOwn(limits, day) || !cakes || !filled(phone) || !filled(requestId)) {
    return res.status(400).json({ error: 'Send a day, a number of cakes, a phone number and a request id' });
  }
  const earlier = orders.find((o) => o.requestId === requestId);
  if (earlier) return res.status(200).json(earlier);
  if (cakes > left(day)) return res.status(409).json({ error: 'Not enough cakes left', left: left(day) });
  const order = { id: orders.length + 1, day, cakes, phone, requestId };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(3000);
== tests
let n = 0;
const order = (day, cakes, more = {}) => api.post('/orders', { day, cakes, phone: '98400 11111', requestId: 'r' + ++n, ...more });
test('an order is taken and the count goes down', async () => {
  const r = await order('fri', 2);
  expect(r.status).toBe(201);
  expect((await api.get('/days')).data).toEqual({ fri: 1, sat: 5 });
});
test('no day is ever oversold', async () => {
  await order('fri', 2);
  expect((await order('fri', 2)).status).toBe(409);
  expect((await order('fri', 1)).status).toBe(201);
  expect((await order('fri', 1)).status).toBe(409);
  expect((await api.get('/days')).data.fri).toBe(0);
});
test('sending the same request twice makes one order', async () => {
  const first = await order('fri', 3, { requestId: 'abc' });
  const again = await order('fri', 3, { requestId: 'abc' });
  expect(again.status).toBe(200);
  expect(again.data.id).toBe(first.data.id);
  expect((await api.get('/days')).data.fri).toBe(0);
});
test('bad input is refused and takes no cakes', async () => {
  for (const bad of [{ cakes: -5 }, { cakes: '2' }, { cakes: 1.5 }, { cakes: 0 }, { day: 'sun' }, { day: 'toString' }, { phone: '' }, { requestId: '' }]) {
    expect((await order('sat', 1, bad)).status).toBe(400);
  }
  expect((await api.get('/days')).data.sat).toBe(5);
});
== hint
The request's JSON arrives as `req.body`. How many cakes are left? Add up the cakes in the orders for that day and take that from the limit.
== hint
Do things in this order: check the input, look for an order with this `requestId`, then check what's left.
== hint
`Number.isInteger(cakes)` rejects both `"2"` and `1.5`. For the day, `Object.hasOwn(limits, day)`.
== why
The browser makes a new `requestId` for each order and reuses it when it retries. The server can then tell a retry from a second order.
@end

## Get it ready to meet people

Before launch you need the list Rosa asked for, a way to ask whether the app is alive, a way to stop taking orders without a deploy, and logs that help without leaking.

@web api Prepare the release
Add `GET /health`, answering 200. Add two routes for Rosa, allowed only with the header `Authorization: Bearer` followed by `ADMIN_TOKEN`: `GET /admin/orders` lists the orders, and `PATCH /admin/orders` takes `{"open": false}` or `true`. While closed, new orders get 503, but a retry of an order already taken still gets it back. Log one line for each new order, without the phone number.
== file server.js
import express from 'express';

const app = express();
app.use(express.json());

const limits = { fri: 3, sat: 5 };
const orders = [];

const left = (day) => limits[day] - orders.filter((o) => o.day === day).reduce((sum, o) => sum + o.cakes, 0);
const filled = (text) => typeof text === 'string' && text.trim() !== '';

app.get('/days', (req, res) => res.json({ fri: left('fri'), sat: left('sat') }));

app.post('/orders', (req, res) => {
  const { day, cakes, phone, requestId } = req.body ?? {};
  if (!Object.hasOwn(limits, day) || !Number.isInteger(cakes) || cakes < 1 || !filled(phone) || !filled(requestId)) {
    return res.status(400).json({ error: 'Send a day, a number of cakes, a phone number and a request id' });
  }
  const earlier = orders.find((o) => o.requestId === requestId);
  if (earlier) return res.status(200).json(earlier);
  if (cakes > left(day)) return res.status(409).json({ error: 'Not enough cakes left', left: left(day) });
  const order = { id: orders.length + 1, day, cakes, phone, requestId };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(3000);
== lock .env
ADMIN_TOKEN=dev-only-token
== solve server.js
import express from 'express';

const app = express();
app.use(express.json());

const limits = { fri: 3, sat: 5 };
const orders = [];
let open = true;

const left = (day) => limits[day] - orders.filter((o) => o.day === day).reduce((sum, o) => sum + o.cakes, 0);
const filled = (text) => typeof text === 'string' && text.trim() !== '';

app.get('/days', (req, res) => res.json({ fri: left('fri'), sat: left('sat') }));

app.get('/health', (req, res) => res.json({ ok: true }));

function staffOnly(req, res, next) {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.get('authorization') !== `Bearer ${token}`) return res.status(401).json({ error: 'Not allowed' });
  next();
}

app.get('/admin/orders', staffOnly, (req, res) => res.json(orders));

app.patch('/admin/orders', staffOnly, (req, res) => {
  if (typeof req.body?.open !== 'boolean') return res.status(400).json({ error: 'Send open: true or false' });
  open = req.body.open;
  res.json({ open });
});

app.post('/orders', (req, res) => {
  const { day, cakes, phone, requestId } = req.body ?? {};
  if (!Object.hasOwn(limits, day) || !Number.isInteger(cakes) || cakes < 1 || !filled(phone) || !filled(requestId)) {
    return res.status(400).json({ error: 'Send a day, a number of cakes, a phone number and a request id' });
  }
  const earlier = orders.find((o) => o.requestId === requestId);
  if (earlier) return res.status(200).json(earlier);
  if (!open) return res.status(503).json({ error: 'Online orders are closed. Please ring the shop.' });
  if (cakes > left(day)) return res.status(409).json({ error: 'Not enough cakes left', left: left(day) });
  const order = { id: orders.length + 1, day, cakes, phone, requestId };
  orders.push(order);
  console.log(JSON.stringify({ event: 'order', id: order.id, day, cakes }));
  res.status(201).json(order);
});

app.listen(3000);
== wrong server.js | leaving the switch and the list open to anyone who finds the address
import express from 'express';

const app = express();
app.use(express.json());

const limits = { fri: 3, sat: 5 };
const orders = [];
let open = true;

const left = (day) => limits[day] - orders.filter((o) => o.day === day).reduce((sum, o) => sum + o.cakes, 0);
const filled = (text) => typeof text === 'string' && text.trim() !== '';

app.get('/days', (req, res) => res.json({ fri: left('fri'), sat: left('sat') }));

app.get('/health', (req, res) => res.json({ ok: true }));

function staffOnly(req, res, next) {
  next();
}

app.get('/admin/orders', staffOnly, (req, res) => res.json(orders));

app.patch('/admin/orders', staffOnly, (req, res) => {
  if (typeof req.body?.open !== 'boolean') return res.status(400).json({ error: 'Send open: true or false' });
  open = req.body.open;
  res.json({ open });
});

app.post('/orders', (req, res) => {
  const { day, cakes, phone, requestId } = req.body ?? {};
  if (!Object.hasOwn(limits, day) || !Number.isInteger(cakes) || cakes < 1 || !filled(phone) || !filled(requestId)) {
    return res.status(400).json({ error: 'Send a day, a number of cakes, a phone number and a request id' });
  }
  const earlier = orders.find((o) => o.requestId === requestId);
  if (earlier) return res.status(200).json(earlier);
  if (!open) return res.status(503).json({ error: 'Online orders are closed. Please ring the shop.' });
  if (cakes > left(day)) return res.status(409).json({ error: 'Not enough cakes left', left: left(day) });
  const order = { id: orders.length + 1, day, cakes, phone, requestId };
  orders.push(order);
  console.log(JSON.stringify({ event: 'order', id: order.id, day, cakes }));
  res.status(201).json(order);
});

app.listen(3000);
== wrong server.js | logging the whole order, phone number and all
import express from 'express';

const app = express();
app.use(express.json());

const limits = { fri: 3, sat: 5 };
const orders = [];
let open = true;

const left = (day) => limits[day] - orders.filter((o) => o.day === day).reduce((sum, o) => sum + o.cakes, 0);
const filled = (text) => typeof text === 'string' && text.trim() !== '';

app.get('/days', (req, res) => res.json({ fri: left('fri'), sat: left('sat') }));

app.get('/health', (req, res) => res.json({ ok: true }));

function staffOnly(req, res, next) {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.get('authorization') !== `Bearer ${token}`) return res.status(401).json({ error: 'Not allowed' });
  next();
}

app.get('/admin/orders', staffOnly, (req, res) => res.json(orders));

app.patch('/admin/orders', staffOnly, (req, res) => {
  if (typeof req.body?.open !== 'boolean') return res.status(400).json({ error: 'Send open: true or false' });
  open = req.body.open;
  res.json({ open });
});

app.post('/orders', (req, res) => {
  const { day, cakes, phone, requestId } = req.body ?? {};
  if (!Object.hasOwn(limits, day) || !Number.isInteger(cakes) || cakes < 1 || !filled(phone) || !filled(requestId)) {
    return res.status(400).json({ error: 'Send a day, a number of cakes, a phone number and a request id' });
  }
  const earlier = orders.find((o) => o.requestId === requestId);
  if (earlier) return res.status(200).json(earlier);
  if (!open) return res.status(503).json({ error: 'Online orders are closed. Please ring the shop.' });
  if (cakes > left(day)) return res.status(409).json({ error: 'Not enough cakes left', left: left(day) });
  const order = { id: orders.length + 1, day, cakes, phone, requestId };
  orders.push(order);
  console.log(JSON.stringify({ event: 'order', ...order }));
  res.status(201).json(order);
});

app.listen(3000);
== tests
let n = 0;
const order = (day, cakes, more = {}) => api.post('/orders', { day, cakes, phone: '98400 11111', requestId: 'r' + ++n, ...more });
const admin = (open) => api.patch('/admin/orders', { open }, { authorization: 'Bearer dev-only-token' });
test('there is a health check', async () => {
  expect((await api.get('/health')).status).toBe(200);
});
test('only someone with the token can close ordering', async () => {
  expect((await api.patch('/admin/orders', { open: false })).status).toBe(401);
  expect((await api.patch('/admin/orders', { open: false }, { authorization: 'Bearer guess' })).status).toBe(401);
  expect((await order('sat', 1)).status).toBe(201);
});
test('closing stops new orders, and opening starts them again', async () => {
  await order('sat', 1, { requestId: 'early' });
  expect((await admin(false)).status).toBe(200);
  expect((await order('sat', 1)).status).toBe(503);
  expect((await order('sat', 1, { requestId: 'early' })).status).toBe(200);
  expect((await api.get('/days')).data.sat).toBe(4);
  await admin(true);
  expect((await order('sat', 1)).status).toBe(201);
});
test('Rosa can read the list, and nobody else can', async () => {
  await order('sat', 2);
  expect((await api.get('/admin/orders')).status).toBe(401);
  const r = await api.get('/admin/orders', undefined, { authorization: 'Bearer dev-only-token' });
  expect(r.data).toHaveLength(1);
  expect(r.data[0]).toMatchObject({ day: 'sat', cakes: 2, phone: '98400 11111' });
});
test('each order is logged, without the phone number', async () => {
  const before = logs().length;
  await order('sat', 2);
  const added = logs().slice(before).join(' ');
  expect(added).toContain('sat');
  expect(added).not.toContain('98400');
});
test('orders still cannot oversell or repeat', async () => {
  await order('fri', 3, { requestId: 'abc' });
  expect((await order('fri', 3, { requestId: 'abc' })).status).toBe(200);
  expect((await order('fri', 1)).status).toBe(409);
});
== hint
`process.env.ADMIN_TOKEN` holds the token, and `req.get('authorization')` reads the header. Write one check and use it on both admin routes. If there's no token set, refuse everyone.
== hint
Keep `let open = true`, and check it after looking for a repeat.
== hint
Log an object with only the fields you choose: the id, the day and the number of cakes.
== why
You now have the pieces of a release: a check for the host to call, a switch for a bad day, and a record that's safe to keep. The list holds phone numbers, so it needs the same lock as the switch.
@end

## Get it to her the same way every time

@order js Put Rosa's pipeline in order, with the quicker check first
== lines
console.log("install from the lockfile");
console.log("lint");
console.log("run the tests");
console.log("build the image once");
console.log("deploy that image to staging");
console.log("try placing an order on staging");
console.log("deploy the same image to production");
console.log("check /health in production");
== extra
console.log("build a new image for production");
console.log("edit the files on the server by hand");
== output
install from the lockfile
lint
run the tests
build the image once
deploy that image to staging
try placing an order on staging
deploy the same image to production
check /health in production
== why
Cheap checks fail first. The image is built once, so what reaches production is what was tried on staging.
@end

@quiz It's Tuesday afternoon. A release from an hour ago answers every new order with an error. The database wasn't migrated, and the morning's orders are safe in it. What do you do?
+ Roll the code back to the previous release, then find the fault | Right. The last version worked against this same data, and no order is lost.
- Restore last night's database backup | The data isn't damaged. Restoring would delete every order taken since last night.
- Fix it live on the server | An untested edit on a running server can add a second fault, and the next deploy wipes it out.
@end

It goes live on Monday. On Wednesday Rosa rings.

@chat The first bad day
Rosa's printed list shows 5 cakes for Friday. The limit is 3.
== goal
9
== script
[a] Rosa: I've got five cakes ordered for Friday. You said that couldn't happen!
> Let me close online ordering now, then find out why. I'll ring you in half an hour either way. -> closed (3) You stop more damage first, and give her a time.
> That's impossible, the tests pass. -> deny (-2) She's holding the list. The tests are what's wrong.
> I'll have a look this evening. -> later (-2) Orders are still coming in.
[deny] Rosa: I can count, you know.
> You're right, sorry. I'm closing online ordering now, and I'll ring you in half an hour. -> closed (1) A plain apology gets you back to work.
> Maybe you added one by hand? -> later (-2) Guessing at her mistake before checking yours.
[closed] Rosa: And the two people I can't bake for? They think they've got a cake.
> Who ordered last for Friday? Let's ring them today, say what happened, and offer Saturday. -> told (3) The sooner they hear, the more choices they have.
> Let's wait and see whether someone cancels. -> gamble (-2) They find out on Friday, at the counter.
[told] You: The logs show two copies of the server since the local paper mentioned the shop. Each keeps its own list in memory.
> Move the orders into a database, and have it check the limit and save the order in one transaction. Run one copy until then. -> fix (3) The count now lives in one place, however many copies run.
> Lower Friday's limit to 2 in the code. -> patch (-1) Each copy would still count alone.
> Just run one copy from now on. -> patch (0) It helps today, but a restart still loses every order.
[later] Rosa: Two more orders came in while you were busy. I'm unplugging the thing.
END The site is off and Rosa is back to paper. Close the door first, then investigate.
[gamble] Rosa: Nobody cancelled. I had to turn a family away on the day.
END The code can be fixed later. That family won't order again.
[patch] Rosa: If you say so. Is it safe to open again?
END Not yet. The list still lives inside the program, where a second copy can't see it and a restart erases it.
[fix] Rosa: Saturday suited them both. So it's sorted?
END Yes. You closed the door, told the people affected, found the real cause and fixed it where it lives. Now write it down, without blame, including why your tests with one copy couldn't see it.
== debrief
Every part of this line was in that half hour: a scope small enough to understand, a switch to close it, logs that showed two copies, and a fix aimed at the cause. The exercise kept orders in memory so it could run here. A real launch needs a database.
@end

@open Write the blameless write-up of Wednesday for Rosa and for your future self.
== model
**Impact:** five cakes were sold for Friday against a limit of three. Two customers were moved to Saturday. Online ordering was closed for part of Wednesday.

**Timeline:** the local paper mentioned the shop and the host started a second copy. Both took Friday orders. Rosa saw five on her list and rang. Ordering was closed, the two customers were rung, and the cause was found in the logs.

**Contributing causes:** orders were kept in each copy's memory, although the decision record said database. The tests only ever ran one copy. Nothing alerted when a day's total passed its limit, so Rosa was the alarm.

**What went well:** the switch closed ordering without a deploy, and the logs showed two copies.

**Actions:** move orders to a database with the limit checked in one transaction (me, before reopening). Add a test that two copies sharing the database can't oversell (me, same day). Alert when any day exceeds its limit (me, this week).
== rubric
- Says what happened to customers, in plain words
- Gives a timeline including how it was noticed
- Names more than one contributing cause, none of them a person's carelessness
- Includes what went well
- Each action has an owner and a time
@end

@ask
? Shouldn't I have used a database from the start?
Yes. Anything you can't afford to lose belongs in one, and it was the real mistake here. Cutting scope means fewer features, not weaker promises.
? What would you do after the holidays?
Ask Rosa what still went wrong, look at what customers actually used, and only then pick from the "later" list. Remove what nobody needs.
@end

@card What should you build first in a new product? :: The part that would hurt most to get wrong.
@card How does a server recognise a retried order? :: The client sends the same request id again, and the server returns the earlier result.
@card Why can't a server's memory be the record of anything important? :: A restart erases it, and a second copy can't see it.
