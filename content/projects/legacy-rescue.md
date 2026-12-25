---
kind: capstone
title: Legacy rescue
pitch: An order server that works and frightens everyone. Pin it down, close the holes, fix the pennies and take it apart.
line: ship
kit: api
level: 3
hours: 7
skills: characterization tests, security, money arithmetic, refactoring, logging
needs: ship/looking-after, api/express, api/security
stretch: Move the price list into the database; Give a missing order a 404 after asking the till team; Add an idempotency key so a double tap makes one order
---
A shop that sells baking supplies takes orders from two tills and a phone. This server prices them. Ramesh wrote it and has moved on. Lata runs the shop now, and you're the first developer she's had in a year.

> It works, mostly, and nobody will touch it. Last week the accountant said the GST is a few paise out on some bills. A customer paid one rupee for a cake tin and I don't know how. Please don't break anything. The tills can't be updated until spring.

What the shop counts on: ten or more of one item gets 10% off that item, the code `welcome10` takes 10% off in any capitals, delivery is Rs 60 and free from Rs 1,000, and GST is 5%. One more thing, from the till supplier in passing: a till sometimes sends a code for something no longer stocked, and expects the rest of the order to go through.

You have no tests, no documentation and no right to surprise anyone.

@start
== file server.js
// orders thing for the shop. started by Ramesh, "fixed" by many
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const app = express();
app.use(express.json());
const d = new DatabaseSync(':memory:');
d.exec('create table o (id integer primary key, n text, ph text, items text, tax real, dlv real, tot real, cp text)');

// prices in rupees. DONT CHANGE without telling Ramesh
var P = { tin: 240, whisk: 85.5, butter: 57.5, flour: 44, sprinkles: 18.25 };

app.post('/order', function (req, res) {
  var b = req.body;
  var t = 0;
  var x = [];
  for (var i = 0; i < b.items.length; i++) {
    var it = b.items[i];
    if (P[it.sku]) {
      var pr = P[it.sku];
      if (it.price) pr = it.price; // new till sends price
      var l = pr * it.qty;
      if (it.qty >= 10) l = l - l * 0.1; // bulk
      t = t + l;
      x.push({ sku: it.sku, qty: it.qty, price: pr, line: l });
    }
  }
  if (b.coupon) {
    if (b.coupon.toLowerCase() == 'welcome10') t = t - t * 0.1;
  }
  var tx = parseInt(t * 0.05 * 100) / 100; // gst
  var dl = 60;
  if (t >= 1000) dl = 0;
  var tot = t + tx + dl;
  console.log('order from ' + b.name + ' ' + b.phone);
  var r = d.prepare('insert into o (n,ph,items,tax,dlv,tot,cp) values (?,?,?,?,?,?,?)')
    .run(b.name || '', b.phone || '', JSON.stringify(x), tx, dl, tot, b.coupon || '');
  res.json({ id: r.lastInsertRowid, items: x, subtotal: t, tax: tx, delivery: dl, total: tot });
});

app.get('/order/:id', function (req, res) {
  var r = d.prepare('select * from o where id = ?').get(req.params.id);
  if (!r) {
    res.json({});
    return;
  }
  res.json({ id: r.id, name: r.n, items: JSON.parse(r.items), tax: r.tax, delivery: r.dlv, total: r.tot });
});

// for the phone: "what did I order last time"
app.get('/orders', function (req, res) {
  var q = "select * from o where ph = '" + req.query.phone + "' order by id";
  var rows = d.prepare(q).all();
  var out = [];
  for (var i = 0; i < rows.length; i++) out.push({ id: rows[i].id, items: JSON.parse(rows[i].items), total: rows[i].tot });
  res.json(out);
});

app.listen(3000);
== file orders.test.js
import { strict as assert } from 'node:assert';

// send(method, path, body) resolves to { status, body }
export const tests = {
  'one tin can be ordered': async (send) => {
    const r = await send('POST', '/order', { items: [{ sku: 'tin', qty: 1 }] });
    assert.equal(r.status, 200);
  },
};
@end

@milestone Pin it down
Change no behaviour yet. In `orders.test.js`, write tests that record what the server does **today**. Each test gets `send(method, path, body)`, which resolves to `{ status, body }`, and uses `assert` from `node:assert`.

The checks run your tests against the server, and then against altered copies of its behaviour. Some test must fail for each alteration, so aim at the edges of the rules Lata listed. Which cases to write is your decision.

Where today's behaviour looks wrong, pin it anyway. When you change it later, that test will fail, and you'll update it on purpose.
== tests
{
const PRICE = { tin: 240, whisk: 85.5, butter: 57.5, flour: 44, sprinkles: 18.25 };
const real = async (method, path, body) => {
  const r = await api.call(method, path, body);
  return { status: r.status, body: r.data };
};
const run = async (send) => {
  const failed = [];
  for (const [name, body] of Object.entries(load('orders.test.js').tests)) {
    try {
      await body(send);
    } catch (e) {
      failed.push(`${name}: ${e.message}`);
    }
  }
  return failed;
};
const isOrder = (method, path, body) => method === 'POST' && path === '/order' && Array.isArray(body?.items);
const caught = async (send, what) => expect((await run(send)).length > 0, `No test noticed when ${what}.`).toBe(true);

test('your tests pass against the server as it is', async () => {
  expect(await run(real)).toEqual([]);
});
test('they notice if the bulk discount starts at 11 instead of 10', async () => {
  await caught(async (method, path, body) => {
    const r = await real(method, path, body);
    if (isOrder(method, path, body) && r.status === 200) {
      for (const item of body.items) {
        if (item.qty !== 10 || !PRICE[item.sku]) continue;
        const saved = PRICE[item.sku];
        r.body.subtotal += saved;
        r.body.total += saved;
        for (const line of r.body.items) if (line.sku === item.sku) line.line += saved;
      }
    }
    return r;
  }, 'ten items got no discount');
});
test('they notice if delivery stops being free on big orders', async () => {
  await caught(async (method, path, body) => {
    const r = await real(method, path, body);
    if (isOrder(method, path, body) && r.body.delivery === 0) {
      r.body.delivery = 60;
      r.body.total += 60;
    }
    return r;
  }, 'delivery was never free');
});
test('they notice if the coupon only works in small letters', async () => {
  await caught(async (method, path, body) => {
    if (isOrder(method, path, body) && typeof body.coupon === 'string' && body.coupon !== body.coupon.toLowerCase()) {
      return real(method, path, { ...body, coupon: undefined });
    }
    return real(method, path, body);
  }, 'the coupon became case sensitive');
});
test('they notice if an unknown item starts being refused', async () => {
  await caught(async (method, path, body) => {
    if (isOrder(method, path, body) && body.items.some((i) => !PRICE[i.sku])) return { status: 400, body: { error: 'Unknown item' } };
    return real(method, path, body);
  }, 'an unknown item got the whole order refused');
});
}
== hint
For each rule, ask what would change if it were off by one. "Ten or more" needs a test with exactly ten.
== hint
For delivery, one small order and one well over Rs 1,000. For the coupon, type it in capitals.
== hint
The till's rule needs an order with a real item and a made-up code, checked for what is still charged: `assert.equal(r.body.subtotal, 240)`.
== solve orders.test.js
import { strict as assert } from 'node:assert';

// send(method, path, body) resolves to { status, body }
const order = async (send, items, extra = {}) => (await send('POST', '/order', { items, ...extra })).body;

export const tests = {
  'one tin costs tin, tax and delivery': async (send) => {
    const r = await order(send, [{ sku: 'tin', qty: 1 }]);
    assert.equal(r.subtotal, 240);
    assert.equal(r.total, 312);
  },
  'ten of a thing get ten percent off, nine do not': async (send) => {
    assert.equal((await order(send, [{ sku: 'flour', qty: 9 }])).subtotal, 396);
    assert.equal((await order(send, [{ sku: 'flour', qty: 10 }])).subtotal, 396);
  },
  'delivery is free on a big order': async (send) => {
    assert.equal((await order(send, [{ sku: 'tin', qty: 5 }])).delivery, 0);
  },
  'the coupon works in capitals': async (send) => {
    assert.equal((await order(send, [{ sku: 'tin', qty: 1 }], { coupon: 'WELCOME10' })).subtotal, 216);
  },
  'an unknown item is skipped, not refused': async (send) => {
    const r = await order(send, [{ sku: 'tin', qty: 1 }, { sku: 'old-thing', qty: 2 }]);
    assert.equal(r.subtotal, 240);
    assert.equal(r.items.length, 1);
  },
  'gst as it is today': async (send) => {
    assert.equal((await order(send, [{ sku: 'butter', qty: 1 }])).tax, 2.87);
  },
};
== wrong orders.test.js | testing comfortable numbers far from every edge
import { strict as assert } from 'node:assert';
export const tests = {
  'a tin': async (send) => {
    const r = await send('POST', '/order', { items: [{ sku: 'tin', qty: 1 }] });
    assert.equal(r.body.total, 312);
  },
  'lots of flour': async (send) => {
    const r = await send('POST', '/order', { items: [{ sku: 'flour', qty: 20 }] });
    assert.equal(r.body.subtotal, 792);
  },
};
== why
These are **characterization tests**. They don't say the server is right. They say what it does, so that any change you didn't intend rings a bell. Choosing cases is the skill: a test at exactly ten is worth five tests at twenty.
@end

@milestone Close the doors
A caller can get things they shouldn't in three ways. Close all three.

- The server must charge **its own** prices, whatever the request says. The new till will go on sending `price`, so ignore it and don't refuse the order.
- `GET /orders?phone=...` must only ever return orders for that exact phone number.
- An order needs a list of `items`, each with a whole `qty` of 1 or more. Otherwise reply `400`, so nobody can order minus three tins and be owed money.

Your own tests must still pass.
== tests
{
const post = (items, extra = {}) => api.post('/order', { items, ...extra });
const tin = [{ sku: 'tin', qty: 1 }];

test('the till cannot set the price', async () => {
  const r = await post([{ sku: 'tin', qty: 1, price: 1 }]);
  expect(r.status).toBe(200);
  expect(r.data.subtotal).toBe(240);
  expect(r.data.items[0].price).toBe(240);
});
test('a phone lookup returns only that number', async () => {
  await post(tin, { phone: '9800000001', name: 'Farida' });
  await post(tin, { phone: '9800000002', name: 'Joseph' });
  expect((await api.get('/orders?phone=9800000001')).data).toHaveLength(1);
  expect((await api.get('/orders?phone=' + encodeURIComponent("' or '1'='1"))).data).toEqual([]);
  expect((await api.get('/orders')).data).toEqual([]);
});
test('an apostrophe in the lookup is not a crash', async () => {
  const r = await api.get('/orders?phone=' + encodeURIComponent("98'00"));
  expect(r.status).toBe(200);
  expect(r.data).toEqual([]);
});
test('quantities must be whole and positive', async () => {
  for (const qty of [-3, 0, 1.5, '2', undefined]) {
    expect((await post([{ sku: 'tin', qty }])).status, `qty ${qty} should be refused`).toBe(400);
  }
  expect((await api.post('/order', {})).status).toBe(400);
});
test('a made up item name prices nothing', async () => {
  const r = await post([{ sku: 'constructor', qty: 1 }, { sku: 'tin', qty: 1 }]);
  expect(r.data.subtotal).toBe(240);
});
}
== hint
Delete the line that takes the price from the request. Nothing else needs it.
== hint
Never build SQL by joining strings. Use `where ph = ?` and pass the phone as a value.
== hint
`P['constructor']` exists on every object. `Object.hasOwn(P, it.sku)` asks only about your own list. `Number.isInteger(qty) && qty >= 1` covers the quantities.
== solve server.js
// orders thing for the shop. started by Ramesh, "fixed" by many
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const app = express();
app.use(express.json());
const d = new DatabaseSync(':memory:');
d.exec('create table o (id integer primary key, n text, ph text, items text, tax real, dlv real, tot real, cp text)');

// prices in rupees. DONT CHANGE without telling Ramesh
var P = { tin: 240, whisk: 85.5, butter: 57.5, flour: 44, sprinkles: 18.25 };

app.post('/order', function (req, res) {
  var b = req.body || {};
  var wrong = !Array.isArray(b.items) || b.items.some((i) => !i || !Number.isInteger(i.qty) || i.qty < 1);
  if (wrong) return res.status(400).json({ error: 'Each item needs a whole quantity of 1 or more' });
  var t = 0;
  var x = [];
  for (var i = 0; i < b.items.length; i++) {
    var it = b.items[i];
    if (Object.hasOwn(P, it.sku)) {
      var pr = P[it.sku]; // our price, whatever the till says
      var l = pr * it.qty;
      if (it.qty >= 10) l = l - l * 0.1; // bulk
      t = t + l;
      x.push({ sku: it.sku, qty: it.qty, price: pr, line: l });
    }
  }
  if (b.coupon) {
    if (b.coupon.toLowerCase() == 'welcome10') t = t - t * 0.1;
  }
  var tx = parseInt(t * 0.05 * 100) / 100; // gst
  var dl = 60;
  if (t >= 1000) dl = 0;
  var tot = t + tx + dl;
  console.log('order from ' + b.name + ' ' + b.phone);
  var r = d.prepare('insert into o (n,ph,items,tax,dlv,tot,cp) values (?,?,?,?,?,?,?)')
    .run(b.name || '', b.phone || '', JSON.stringify(x), tx, dl, tot, b.coupon || '');
  res.json({ id: r.lastInsertRowid, items: x, subtotal: t, tax: tx, delivery: dl, total: tot });
});

app.get('/order/:id', function (req, res) {
  var r = d.prepare('select * from o where id = ?').get(req.params.id);
  if (!r) {
    res.json({});
    return;
  }
  res.json({ id: r.id, name: r.n, items: JSON.parse(r.items), tax: r.tax, delivery: r.dlv, total: r.tot });
});

// for the phone: "what did I order last time"
app.get('/orders', function (req, res) {
  var rows = d.prepare('select * from o where ph = ? order by id').all(String(req.query.phone || ''));
  var out = [];
  for (var i = 0; i < rows.length; i++) out.push({ id: rows[i].id, items: JSON.parse(rows[i].items), total: rows[i].tot });
  res.json(out);
});

app.listen(3000);
== wrong server.js | refusing any request that mentions a price, which stops the new till taking orders
// orders thing for the shop. started by Ramesh, "fixed" by many
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const app = express();
app.use(express.json());
const d = new DatabaseSync(':memory:');
d.exec('create table o (id integer primary key, n text, ph text, items text, tax real, dlv real, tot real, cp text)');

// prices in rupees. DONT CHANGE without telling Ramesh
var P = { tin: 240, whisk: 85.5, butter: 57.5, flour: 44, sprinkles: 18.25 };

app.post('/order', function (req, res) {
  var b = req.body || {};
  var wrong = !Array.isArray(b.items) || b.items.some((i) => !i || !Number.isInteger(i.qty) || i.qty < 1 || 'price' in i);
  if (wrong) return res.status(400).json({ error: 'Each item needs a whole quantity of 1 or more' });
  var t = 0;
  var x = [];
  for (var i = 0; i < b.items.length; i++) {
    var it = b.items[i];
    if (Object.hasOwn(P, it.sku)) {
      var pr = P[it.sku]; // our price, whatever the till says
      var l = pr * it.qty;
      if (it.qty >= 10) l = l - l * 0.1; // bulk
      t = t + l;
      x.push({ sku: it.sku, qty: it.qty, price: pr, line: l });
    }
  }
  if (b.coupon) {
    if (b.coupon.toLowerCase() == 'welcome10') t = t - t * 0.1;
  }
  var tx = parseInt(t * 0.05 * 100) / 100; // gst
  var dl = 60;
  if (t >= 1000) dl = 0;
  var tot = t + tx + dl;
  console.log('order from ' + b.name + ' ' + b.phone);
  var r = d.prepare('insert into o (n,ph,items,tax,dlv,tot,cp) values (?,?,?,?,?,?,?)')
    .run(b.name || '', b.phone || '', JSON.stringify(x), tx, dl, tot, b.coupon || '');
  res.json({ id: r.lastInsertRowid, items: x, subtotal: t, tax: tx, delivery: dl, total: tot });
});

app.get('/order/:id', function (req, res) {
  var r = d.prepare('select * from o where id = ?').get(req.params.id);
  if (!r) {
    res.json({});
    return;
  }
  res.json({ id: r.id, name: r.n, items: JSON.parse(r.items), tax: r.tax, delivery: r.dlv, total: r.tot });
});

// for the phone: "what did I order last time"
app.get('/orders', function (req, res) {
  var rows = d.prepare('select * from o where ph = ? order by id').all(String(req.query.phone || ''));
  var out = [];
  for (var i = 0; i < rows.length; i++) out.push({ id: rows[i].id, items: JSON.parse(rows[i].items), total: rows[i].tot });
  res.json(out);
});

app.listen(3000);
== wrong server.js | stripping quotes out by hand
// orders thing for the shop. started by Ramesh, "fixed" by many
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const app = express();
app.use(express.json());
const d = new DatabaseSync(':memory:');
d.exec('create table o (id integer primary key, n text, ph text, items text, tax real, dlv real, tot real, cp text)');

// prices in rupees. DONT CHANGE without telling Ramesh
var P = { tin: 240, whisk: 85.5, butter: 57.5, flour: 44, sprinkles: 18.25 };

app.post('/order', function (req, res) {
  var b = req.body || {};
  var wrong = !Array.isArray(b.items) || b.items.some((i) => !i || !Number.isInteger(i.qty) || i.qty < 1);
  if (wrong) return res.status(400).json({ error: 'Each item needs a whole quantity of 1 or more' });
  var t = 0;
  var x = [];
  for (var i = 0; i < b.items.length; i++) {
    var it = b.items[i];
    if (Object.hasOwn(P, it.sku)) {
      var pr = P[it.sku]; // our price, whatever the till says
      var l = pr * it.qty;
      if (it.qty >= 10) l = l - l * 0.1; // bulk
      t = t + l;
      x.push({ sku: it.sku, qty: it.qty, price: pr, line: l });
    }
  }
  if (b.coupon) {
    if (b.coupon.toLowerCase() == 'welcome10') t = t - t * 0.1;
  }
  var tx = parseInt(t * 0.05 * 100) / 100; // gst
  var dl = 60;
  if (t >= 1000) dl = 0;
  var tot = t + tx + dl;
  console.log('order from ' + b.name + ' ' + b.phone);
  var r = d.prepare('insert into o (n,ph,items,tax,dlv,tot,cp) values (?,?,?,?,?,?,?)')
    .run(b.name || '', b.phone || '', JSON.stringify(x), tx, dl, tot, b.coupon || '');
  res.json({ id: r.lastInsertRowid, items: x, subtotal: t, tax: tx, delivery: dl, total: tot });
});

app.get('/order/:id', function (req, res) {
  var r = d.prepare('select * from o where id = ?').get(req.params.id);
  if (!r) {
    res.json({});
    return;
  }
  res.json({ id: r.id, name: r.n, items: JSON.parse(r.items), tax: r.tax, delivery: r.dlv, total: r.tot });
});

// for the phone: "what did I order last time"
app.get('/orders', function (req, res) {
  var rows = d.prepare("select * from o where ph = '" + String(req.query.phone).replace("'", '') + "' order by id").all();
  var out = [];
  for (var i = 0; i < rows.length; i++) out.push({ id: rows[i].id, items: JSON.parse(rows[i].items), total: rows[i].tot });
  res.json(out);
});

app.listen(3000);
== why
The tills can't change until spring, so the fix has to live with what they send. Ignoring an extra field keeps them working. Refusing it would be stricter and would close the shop's new till on a Saturday. The cost of ignoring it is that nobody finds out which till is sending odd prices, which the logging in the last milestone fixes.

One door stays open. Anyone who can reach the server can read orders 1, 2, 3, or the history for any phone number. Closing it needs a login the tills don't have, so tell Lata and keep the server off the public internet.
@end

@milestone Fix the pennies
The accountant's rule: every amount is rounded to the nearest paisa, **half a paisa up**, and no amount in a reply has more than two decimals.

Do the sums in whole paise inside, and reply in rupees as before. One of your pinned tests may now fail. Read it, decide it was pinning the bug, and update it.
== tests
{
const post = (items, extra = {}) => api.post('/order', { items, ...extra });
const tin = [{ sku: 'tin', qty: 1 }];

const money = async (items, extra) => (await post(items, extra)).data;

test('half a paisa of GST rounds up', async () => {
  expect((await money([{ sku: 'butter', qty: 1 }])).tax).toBe(2.88);
  expect((await money([{ sku: 'butter', qty: 1 }])).total).toBe(120.38);
});
test('the bulk discount rounds the same way', async () => {
  const r = await money([{ sku: 'sprinkles', qty: 11 }]);
  expect(r.items[0].line).toBe(180.68);
  expect(r.subtotal).toBe(180.68);
});
test('no reply carries a long tail of decimals', async () => {
  for (const qty of [3, 7, 11, 13, 17]) {
    const r = await money([{ sku: 'sprinkles', qty }, { sku: 'whisk', qty }, { sku: 'flour', qty: 1 }], { coupon: 'welcome10' });
    for (const n of [r.subtotal, r.tax, r.delivery, r.total, ...r.items.map((i) => i.line)]) {
      expect(String(n)).toMatch(/^\d+(\.\d{1,2})?$/);
    }
    expect(Math.round(r.total * 100)).toBe(Math.round(r.subtotal * 100) + Math.round(r.tax * 100) + Math.round(r.delivery * 100));
  }
});
test('the whole order comes out as the accountant has it', async () => {
  const r = await money([{ sku: 'butter', qty: 1 }], { coupon: 'welcome10' });
  expect(r).toMatchObject({ subtotal: 51.75, tax: 2.59, delivery: 60, total: 114.34 });
  const saved = (await api.get('/order/' + r.id)).data;
  expect(saved).toMatchObject({ tax: 2.59, total: 114.34 });
});
}
== hint
Turn each price into paise with `Math.round(price * 100)` and keep every sum a whole number until the reply.
== hint
Rounding at the very end is not enough. `Math.round(1.005 * 100)` gives 100, because the number held is a hair below 1.005. With whole paise, a half stays an exact half.
== hint
Apply `Math.round` straight after each percentage: the bulk line, the coupon and the GST. Delivery and its limit become 6000 and 100000.
== solve server.js
// orders thing for the shop. started by Ramesh, "fixed" by many
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const app = express();
app.use(express.json());
const d = new DatabaseSync(':memory:');
d.exec('create table o (id integer primary key, n text, ph text, items text, tax real, dlv real, tot real, cp text)');

// prices in rupees. DONT CHANGE without telling Ramesh
var P = { tin: 240, whisk: 85.5, butter: 57.5, flour: 44, sprinkles: 18.25 };

app.post('/order', function (req, res) {
  var b = req.body || {};
  var wrong = !Array.isArray(b.items) || b.items.some((i) => !i || !Number.isInteger(i.qty) || i.qty < 1);
  if (wrong) return res.status(400).json({ error: 'Each item needs a whole quantity of 1 or more' });
  var t = 0;
  var x = [];
  for (var i = 0; i < b.items.length; i++) {
    var it = b.items[i];
    if (Object.hasOwn(P, it.sku)) {
      var pr = P[it.sku]; // our price, whatever the till says
      var l = Math.round(pr * 100) * it.qty; // paise from here on
      if (it.qty >= 10) l = Math.round((l * 90) / 100); // bulk
      t = t + l;
      x.push({ sku: it.sku, qty: it.qty, price: pr, line: l / 100 });
    }
  }
  if (b.coupon) {
    if (b.coupon.toLowerCase() == 'welcome10') t = Math.round((t * 90) / 100);
  }
  var tx = Math.round((t * 5) / 100); // gst, to the nearest paisa
  var dl = 6000;
  if (t >= 100000) dl = 0;
  var tot = (t + tx + dl) / 100;
  t = t / 100;
  tx = tx / 100;
  dl = dl / 100;
  console.log('order from ' + b.name + ' ' + b.phone);
  var r = d.prepare('insert into o (n,ph,items,tax,dlv,tot,cp) values (?,?,?,?,?,?,?)')
    .run(b.name || '', b.phone || '', JSON.stringify(x), tx, dl, tot, b.coupon || '');
  res.json({ id: r.lastInsertRowid, items: x, subtotal: t, tax: tx, delivery: dl, total: tot });
});

app.get('/order/:id', function (req, res) {
  var r = d.prepare('select * from o where id = ?').get(req.params.id);
  if (!r) {
    res.json({});
    return;
  }
  res.json({ id: r.id, name: r.n, items: JSON.parse(r.items), tax: r.tax, delivery: r.dlv, total: r.tot });
});

// for the phone: "what did I order last time"
app.get('/orders', function (req, res) {
  var rows = d.prepare('select * from o where ph = ? order by id').all(String(req.query.phone || ''));
  var out = [];
  for (var i = 0; i < rows.length; i++) out.push({ id: rows[i].id, items: JSON.parse(rows[i].items), total: rows[i].tot });
  res.json(out);
});

app.listen(3000);
== solve orders.test.js
import { strict as assert } from 'node:assert';

// send(method, path, body) resolves to { status, body }
const order = async (send, items, extra = {}) => (await send('POST', '/order', { items, ...extra })).body;

export const tests = {
  'one tin costs tin, tax and delivery': async (send) => {
    const r = await order(send, [{ sku: 'tin', qty: 1 }]);
    assert.equal(r.subtotal, 240);
    assert.equal(r.total, 312);
  },
  'ten of a thing get ten percent off, nine do not': async (send) => {
    assert.equal((await order(send, [{ sku: 'flour', qty: 9 }])).subtotal, 396);
    assert.equal((await order(send, [{ sku: 'flour', qty: 10 }])).subtotal, 396);
  },
  'delivery is free on a big order': async (send) => {
    assert.equal((await order(send, [{ sku: 'tin', qty: 5 }])).delivery, 0);
  },
  'the coupon works in capitals': async (send) => {
    assert.equal((await order(send, [{ sku: 'tin', qty: 1 }], { coupon: 'WELCOME10' })).subtotal, 216);
  },
  'an unknown item is skipped, not refused': async (send) => {
    const r = await order(send, [{ sku: 'tin', qty: 1 }, { sku: 'old-thing', qty: 2 }]);
    assert.equal(r.subtotal, 240);
    assert.equal(r.items.length, 1);
  },
  'gst rounds half a paisa up': async (send) => {
    assert.equal((await order(send, [{ sku: 'butter', qty: 1 }])).tax, 2.88);
  },
};
== wrong server.js | rounding the floating point result, where half a paisa has already slipped below half
// orders thing for the shop. started by Ramesh, "fixed" by many
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const app = express();
app.use(express.json());
const d = new DatabaseSync(':memory:');
d.exec('create table o (id integer primary key, n text, ph text, items text, tax real, dlv real, tot real, cp text)');

// prices in rupees. DONT CHANGE without telling Ramesh
var P = { tin: 240, whisk: 85.5, butter: 57.5, flour: 44, sprinkles: 18.25 };

app.post('/order', function (req, res) {
  var b = req.body || {};
  var wrong = !Array.isArray(b.items) || b.items.some((i) => !i || !Number.isInteger(i.qty) || i.qty < 1);
  if (wrong) return res.status(400).json({ error: 'Each item needs a whole quantity of 1 or more' });
  var t = 0;
  var x = [];
  for (var i = 0; i < b.items.length; i++) {
    var it = b.items[i];
    if (Object.hasOwn(P, it.sku)) {
      var pr = P[it.sku]; // our price, whatever the till says
      var l = pr * it.qty;
      if (it.qty >= 10) l = l - l * 0.1; // bulk
      t = t + l;
      x.push({ sku: it.sku, qty: it.qty, price: pr, line: l });
    }
  }
  if (b.coupon) {
    if (b.coupon.toLowerCase() == 'welcome10') t = t - t * 0.1;
  }
  var tx = Math.round(t * 0.05 * 100) / 100;
  var dl = 60;
  if (t >= 1000) dl = 0;
  var tot = Math.round((t + tx + dl) * 100) / 100;
  console.log('order from ' + b.name + ' ' + b.phone);
  var r = d.prepare('insert into o (n,ph,items,tax,dlv,tot,cp) values (?,?,?,?,?,?,?)')
    .run(b.name || '', b.phone || '', JSON.stringify(x), tx, dl, tot, b.coupon || '');
  res.json({ id: r.lastInsertRowid, items: x, subtotal: t, tax: tx, delivery: dl, total: tot });
});

app.get('/order/:id', function (req, res) {
  var r = d.prepare('select * from o where id = ?').get(req.params.id);
  if (!r) {
    res.json({});
    return;
  }
  res.json({ id: r.id, name: r.n, items: JSON.parse(r.items), tax: r.tax, delivery: r.dlv, total: r.tot });
});

// for the phone: "what did I order last time"
app.get('/orders', function (req, res) {
  var rows = d.prepare('select * from o where ph = ? order by id').all(String(req.query.phone || ''));
  var out = [];
  for (var i = 0; i < rows.length; i++) out.push({ id: rows[i].id, items: JSON.parse(rows[i].items), total: rows[i].tot });
  res.json(out);
});

app.listen(3000);
== why
Fractions such as 0.05 can't be held exactly in the numbers JavaScript uses, so a value you expect to end in .5 may sit a hair below it. Whole paise avoid the problem, because whole numbers of this size are exact. Note what you did to the old test: you changed it **because the behaviour was meant to change**. A test edited just to get green hides the next bug.
@end

@milestone Take it apart
Split the file, without changing any answer:

- `pricing.js` exports `priceOrder(items, coupon)`, which returns `{ items, subtotal, tax, delivery, total }` in rupees. No database, no Express.
- `store.js` exports `saveOrder(order)`, `getOrder(id)` and `ordersFor(phone)`. `saveOrder` takes the priced order plus `name`, `phone` and `coupon`, and returns the new id. `getOrder` returns the order in the shape `GET /order/:id` replies with, or nothing.
- `server.js` keeps the routes and uses both.

The routes' replies must stay exactly as they are, including `{}` for an order that doesn't exist.
== tests
{
const post = (items, extra = {}) => api.post('/order', { items, ...extra });
const tin = [{ sku: 'tin', qty: 1 }];

const big = [{ sku: 'tin', qty: 5 }, { sku: 'sprinkles', qty: 11 }, { sku: 'gone', qty: 2 }];
const expected = {
  items: [{ sku: 'tin', qty: 5, price: 240, line: 1200 }, { sku: 'sprinkles', qty: 11, price: 18.25, line: 180.68 }],
  subtotal: 1380.68,
  tax: 69.03,
  delivery: 0,
  total: 1449.71,
};

test('pricing works on its own', () => {
  expect(load('pricing.js').priceOrder(big)).toEqual(expected);
});
test('the routes answer exactly as before', async () => {
  const r = await post(big, { name: 'Farida', phone: '9800000001' });
  expect(r.data).toEqual({ id: 1, ...expected });
  expect((await api.get('/order/1')).data).toEqual({ id: 1, name: 'Farida', items: expected.items, tax: 69.03, delivery: 0, total: 1449.71 });
  expect((await api.get('/orders?phone=9800000001')).data).toEqual([{ id: 1, items: expected.items, total: 1449.71 }]);
  expect((await api.get('/order/99')).data).toEqual({});
});
test('the route asks the pricing module', async () => {
  const pricing = load('pricing.js');
  pricing.priceOrder = () => ({ items: [], subtotal: 1, tax: 2, delivery: 3, total: 6 });
  expect((await post(tin)).data.total).toBe(6);
});
test('the route asks the store', async () => {
  const store = load('store.js');
  store.getOrder = () => ({ id: 7, note: 'from the store' });
  expect((await api.get('/order/7')).data.note).toBe('from the store');
});
test('the store can be used without a request', () => {
  const store = load('store.js');
  const id = store.saveOrder({ name: 'A', phone: '1', items: [], tax: 0, delivery: 60, total: 60, coupon: '' });
  expect(store.getOrder(id)).toMatchObject({ id, total: 60 });
  expect(store.ordersFor('1')).toHaveLength(1);
});
}
== hint
Move the pricing first and run your tests. Then move the database. One move at a time tells you which one broke it.
== hint
`priceOrder` takes plain data and returns plain data. If it needs `req` or `res`, something is in the wrong file.
== hint
Export with `export function priceOrder(...)` and import it with `import { priceOrder } from './pricing.js'`. Match the old column names in what `getOrder` returns.
== solve pricing.js
export const PRICES = { tin: 240, whisk: 85.5, butter: 57.5, flour: 44, sprinkles: 18.25 };

const percent = (paise, p) => Math.round((paise * p) / 100);

/** All sums are done in whole paise. Rupees only on the way out. */
export function priceOrder(items, coupon) {
  const lines = items
    .filter((item) => Object.hasOwn(PRICES, item.sku))
    .map(({ sku, qty }) => {
      const full = Math.round(PRICES[sku] * 100) * qty;
      return { sku, qty, price: PRICES[sku], paise: qty >= 10 ? percent(full, 90) : full };
    });
  let subtotal = lines.reduce((sum, l) => sum + l.paise, 0);
  if (String(coupon ?? '').toLowerCase() === 'welcome10') subtotal = percent(subtotal, 90);
  const tax = percent(subtotal, 5);
  const delivery = subtotal >= 100000 ? 0 : 6000;

  return {
    items: lines.map(({ paise, ...line }) => ({ ...line, line: paise / 100 })),
    subtotal: subtotal / 100,
    tax: tax / 100,
    delivery: delivery / 100,
    total: (subtotal + tax + delivery) / 100,
  };
}
== solve store.js
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('create table orders (id integer primary key, name text, phone text, items text, tax real, delivery real, total real, coupon text)');

const read = (row) => ({ ...row, items: JSON.parse(row.items) });

export function saveOrder({ name, phone, items, tax, delivery, total, coupon }) {
  return db
    .prepare('insert into orders (name, phone, items, tax, delivery, total, coupon) values (?, ?, ?, ?, ?, ?, ?)')
    .run(name, phone, JSON.stringify(items), tax, delivery, total, coupon).lastInsertRowid;
}

export function getOrder(id) {
  const row = db.prepare('select id, name, items, tax, delivery, total from orders where id = ?').get(id);
  return row && read(row);
}

export function ordersFor(phone) {
  return db.prepare('select id, items, total from orders where phone = ? order by id').all(phone).map(read);
}
== solve server.js
import express from 'express';
import { priceOrder } from './pricing.js';
import { getOrder, ordersFor, saveOrder } from './store.js';

const app = express();
app.use(express.json());

const wholeAndPositive = (i) => Number.isInteger(i?.qty) && i.qty >= 1;

app.post('/order', (req, res) => {
  const { items, coupon, name, phone } = req.body ?? {};
  if (!Array.isArray(items) || !items.every(wholeAndPositive)) {
    return res.status(400).json({ error: 'Each item needs a whole quantity of 1 or more' });
  }
  const priced = priceOrder(items, coupon);
  const id = saveOrder({ ...priced, name: String(name ?? ''), phone: String(phone ?? ''), coupon: String(coupon ?? '') });
  res.json({ id, ...priced });
});

app.get('/order/:id', (req, res) => res.json(getOrder(req.params.id) ?? {}));

app.get('/orders', (req, res) => res.json(ordersFor(String(req.query.phone ?? ''))));

app.listen(3000);
== wrong store.js | returning the whole row, which leaks the phone number into replies
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('create table orders (id integer primary key, name text, phone text, items text, tax real, delivery real, total real, coupon text)');

const read = (row) => ({ ...row, items: JSON.parse(row.items) });

export function saveOrder({ name, phone, items, tax, delivery, total, coupon }) {
  return db
    .prepare('insert into orders (name, phone, items, tax, delivery, total, coupon) values (?, ?, ?, ?, ?, ?, ?)')
    .run(name, phone, JSON.stringify(items), tax, delivery, total, coupon).lastInsertRowid;
}

export function getOrder(id) {
  const row = db.prepare('select * from orders where id = ?').get(id);
  return row && read(row);
}

export function ordersFor(phone) {
  return db.prepare('select id, items, total from orders where phone = ? order by id').all(phone).map(read);
}
== why
The money rules now have a home that needs no server to test, and the SQL has another. The replies your tests recorded are the safety net for the move. Notice the one odd answer you kept, `{}` for a missing order. A `404` would be better and the old tills might not cope. Changing behaviour is a separate job, with Lata's agreement.
@end

@milestone Leave a trail
When Lata next says "it did something odd on Tuesday", there should be something to read.

- Every request logs one line of JSON with `method`, `path`, `status` and `ms`. The path has no query string.
- When a request sent a price that differs from yours, log a line with `"level":"warn"`, `"event":"price-ignored"`, `sku`, `sent` and `charged`.
- **No log line may hold a customer's name or phone number.** The old code prints both.
- A body that isn't valid JSON gets `400`. An unexpected failure gets `500` with `{"error":"Something went wrong"}`, and its `stack` is logged.
== tests
{
const post = (items, extra = {}) => api.post('/order', { items, ...extra });
const tin = [{ sku: 'tin', qty: 1 }];

const lines = () => logs().flatMap((text) => {
  try {
    const entry = JSON.parse(text);
    return entry && typeof entry === 'object' ? [entry] : [];
  } catch {
    return [];
  }
});

test('each request leaves one line', async () => {
  await api.get('/order/1');
  await post(tin);
  await wait(30);
  const requests = lines().filter((l) => l.status !== undefined);
  expect(requests.map((l) => [l.method, l.path, l.status])).toEqual([['GET', '/order/1', 200], ['POST', '/order', 200]]);
  expect(typeof requests[0].ms).toBe('number');
});
test('an ignored price is logged, a matching one is not', async () => {
  await post([{ sku: 'tin', qty: 1, price: 1 }, { sku: 'flour', qty: 1, price: 44 }]);
  const warnings = lines().filter((l) => l.event === 'price-ignored');
  expect(warnings).toHaveLength(1);
  expect(warnings[0]).toMatchObject({ level: 'warn', sku: 'tin', sent: 1, charged: 240 });
});
test('names and phone numbers stay out of the logs', async () => {
  await post([{ sku: 'tin', qty: 1, price: 1 }], { name: 'Farida', phone: '9800000001' });
  await api.get('/orders?phone=9800000001');
  await wait(30);
  await waitFor(() => expect(lines().length).toBeGreaterThan(0));
  expect(logs().join(' ')).not.toContain('9800000001');
  expect(logs().join(' ')).not.toContain('Farida');
});
test('broken JSON is a 400', async () => {
  const r = await api.post('/order', '{"items": [', { 'content-type': 'application/json' });
  expect(r.status).toBe(400);
});
test('an unexpected failure says little and logs much', async () => {
  load('store.js').saveOrder = () => {
    throw new Error('disk full at /var/shop/orders.db');
  };
  const r = await post(tin, { phone: '9800000001' });
  expect(r.status).toBe(500);
  expect(r.data).toEqual({ error: 'Something went wrong' });
  expect(lines().some((l) => String(l.stack).includes('disk full'))).toBe(true);
  expect(logs().join(' ')).not.toContain('9800000001');
});
}
== hint
A first middleware can note the start time and log on `res.on('finish', ...)`. Read `req.path`, which leaves out the query.
== hint
Compare what was sent with what `priceOrder` charged, in the route, and log only the difference.
== hint
The error handler takes four arguments and goes after the routes. Keep a 4xx status the error already has, such as the JSON parser's 400.
== solve log.js
const write = (entry) => console.log(JSON.stringify(entry));

export const warn = (event, details) => write({ level: 'warn', event, ...details });

/** One line per request. The path only: a query string can carry a phone number. */
export function requestLog(req, res, next) {
  const started = Date.now();
  const path = req.path;
  res.on('finish', () => write({ level: 'info', method: req.method, path, status: res.statusCode, ms: Date.now() - started }));
  next();
}

export function errorHandler(err, req, res, next) {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) write({ level: 'error', method: req.method, path: req.path, stack: err.stack });
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'That request could not be read' });
}
== solve server.js
import express from 'express';
import { priceOrder } from './pricing.js';
import { getOrder, ordersFor, saveOrder } from './store.js';
import { errorHandler, requestLog, warn } from './log.js';

const app = express();
app.use(requestLog);
app.use(express.json());

const wholeAndPositive = (i) => Number.isInteger(i?.qty) && i.qty >= 1;

app.post('/order', (req, res) => {
  const { items, coupon, name, phone } = req.body ?? {};
  if (!Array.isArray(items) || !items.every(wholeAndPositive)) {
    return res.status(400).json({ error: 'Each item needs a whole quantity of 1 or more' });
  }
  const priced = priceOrder(items, coupon);
  for (const sent of items) {
    const charged = priced.items.find((i) => i.sku === sent.sku)?.price;
    if (charged !== undefined && sent.price !== undefined && sent.price !== charged) {
      warn('price-ignored', { sku: sent.sku, sent: sent.price, charged });
    }
  }
  const id = saveOrder({ ...priced, name: String(name ?? ''), phone: String(phone ?? ''), coupon: String(coupon ?? '') });
  res.json({ id, ...priced });
});

app.get('/order/:id', (req, res) => res.json(getOrder(req.params.id) ?? {}));

app.get('/orders', (req, res) => res.json(ordersFor(String(req.query.phone ?? ''))));

app.use(errorHandler);

app.listen(3000);
== wrong log.js | logging the full address, query string and all
const write = (entry) => console.log(JSON.stringify(entry));

export const warn = (event, details) => write({ level: 'warn', event, ...details });

/** One line per request. The path only: a query string can carry a phone number. */
export function requestLog(req, res, next) {
  const started = Date.now();
  const path = req.originalUrl;
  res.on('finish', () => write({ level: 'info', method: req.method, path, status: res.statusCode, ms: Date.now() - started }));
  next();
}

export function errorHandler(err, req, res, next) {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) write({ level: 'error', method: req.method, path: req.path, stack: err.stack });
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'That request could not be read' });
}
== why
A log is copied to places the database never goes, and is read by people who have no need for a customer's number. Log what helps you fix things: which route, what happened, how long. The warnings will tell Lata which till to update in spring.
@end
