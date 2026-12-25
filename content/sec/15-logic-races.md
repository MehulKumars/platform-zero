---
title: Rules that break under pressure
goal: Protect money and stock rules from odd order and timing.
min: 30
needs: api/express, sql/select
---
Toolshed has one hammer drill left. Two members press "Borrow" at almost the same moment. The code checks the stock before it lends anything, so only one should get it.

@predict js What does this print?
let drills = 1;
const pause = () => new Promise((resolve) => setTimeout(resolve, 10));

async function borrow(name) {
  if (drills < 1) return console.log(name, 'refused');
  await pause(); // saving the loan takes a moment
  drills = drills - 1;
  console.log(name, 'got a drill');
}

await Promise.all([borrow('Amara'), borrow('Bo')]);
console.log(drills);
== options
Amara got a drill\nBo got a drill\n-1
Amara got a drill\nBo refused\n0
Bo refused\nAmara got a drill\n0
== output
Amara got a drill
Bo got a drill
-1
== why
Both checks ran before either subtraction. `await` hands control back, and the next request starts while the first is halfway.
== step 1
| drills = 1
One drill in stock.
== step 6
Amara's call checks: 1 is not less than 1, so it goes on and reaches `await`, where it pauses.
== step 6
Bo's call starts now. It reads `drills`, which is still 1, passes and pauses too.
== step 7
| drills = 0
Amara resumes and subtracts.
== step 7
| drills = -1
Bo resumes and subtracts. His check was true when he made it and isn't any more.
@end

Nobody broke in. Each of them was allowed to borrow, and each request was well formed. The **order** of events broke a rule.

## Write the rules down as invariants

A **business logic flaw** is a gap in your app's own rules: every single request is permitted, but some sequence or value gets an outcome you'd never agree to. Negative quantities that turn a charge into a refund, a voucher used twice, a payment step skipped, a price taken from the browser. Automated scanners mostly miss these, because they don't know your rules.

Start by writing each rule as an **invariant**, a sentence that must be true at all times: stock is never below zero. A voucher is used at most once. Refunds on a deposit never add up to more than the deposit. Then enforce each one on the server, with the server's own prices and states. A greyed-out button in the page enforces nothing.

@spot js A member paid 0.01 for a week's hire of the generator. Which line allowed it?
== code
app.post('/hire', requireMember, (req, res) => {
  const tool = db.prepare('select * from tools where id = ?').get(req.body.toolId);  ~~ Looking up the tool by id is right.
  const days = Number(req.body.days);
  if (!Number.isInteger(days) || days < 1 || days > 14) return res.status(422).end();  ~~ A whole number inside limits. This blocks zero and negative days.
  const total = Number(req.body.total); //!!
  charge(req.member.id, total);  ~~ Charging the signed-in member is right.
  res.json({ total });
});
== why
The page worked out the total and the server believed it. Anything from the browser is a request, never a fact. Compute `tool.day_price * days` on the server.
@end

## Check then act

When two requests can both pass a check before either records the result, you have a **race condition**. The pattern is called **check then act**.

@walk text The last drill, line by line
== step
| row Database: stock 1
| row Request A:
| row Request B:
Two requests arrive. Each will read the stock, decide, and write.
== step
| row Request A: read 1
A reads the stock, and waits for something (a database call, an email, anything with `await`).
== step
| row Request B: read 1
B runs while A waits. It reads the same 1.
== step
| row Database: stock 0
| row Request A: read 1 | lend
A decides yes and writes.
== step
| ask: B already passed its check. What happens? :: It lends a drill that isn't there | It reads again and refuses | The database stops it
| row Database: stock -1
| row Request B: read 1 | lend
B acts on what it read earlier. Nothing makes it look again.
@end

"JavaScript runs one thing at a time" is true of one stretch of code between two `await`s. A handler with an `await` between check and write can be interleaved with any other.

@why Why the fix belongs in the data store
A flag in your program, such as `busy = true`, works until you run two copies of the server, and each has its own flag. The database is the one place every copy goes through, and it already applies one write at a time to a row. So ask it to check and change in a **single statement**, or give it a rule it enforces itself. The cost is that your rule now lives partly in SQL, and you have to read the result to learn whether you won.
@end

@rule Making a rule hold under concurrency
1. **One conditional update**: `update tools set stock = stock - 1 where id = ? and stock > 0`. Then check `changes`, the number of rows changed. 0 means refused.
2. **A unique constraint** for "at most once": the database rejects the second insert.
3. **A transaction** when several writes must all happen or none.
4. **An idempotency key** when a client may send the same request again.
@end

About rule 3: a **transaction** groups writes so they succeed or fail together. It doesn't by itself make your earlier read still true. That depends on the database's **isolation level**, how much concurrent transactions can see of and do to each other.

@quiz In PostgreSQL at its default level, two transactions each run `select stock`, see 1, then run `update tools set stock = 0`. Both commit. What did the transaction protect?
- Only one of them can succeed | At the default level (read committed), the second update waits for the first and then goes ahead. Nothing re-runs its earlier `select`.
+ Each one's writes happen completely or not at all, but both can act on the old read | Right. Put the condition in the update, lock the row when reading (`select ... for update`), or use the serializable level and retry.
- Nothing, because the reads are outside the transaction | The reads were inside it. Being inside doesn't lock them.
@end

@web api Lend the last one once
Two members ask at once. Exactly one must get the loan, and stock must end at 0. The `await notify()` line stays.
== file server.js
import express from 'express';
import { db } from './db.js';
import { notify } from './notify.js';

const app = express();

app.post('/tools/:id/borrow', async (req, res) => {
  const tool = db.prepare('select * from tools where id = ?').get(req.params.id);
  if (!tool) return res.status(404).json({ error: 'No such tool' });
  if (tool.stock < 1) return res.status(409).json({ error: 'None left' });
  await notify('A loan is being prepared');
  db.prepare('update tools set stock = ? where id = ?').run(tool.stock - 1, tool.id);
  db.prepare('insert into loans (tool_id) values (?)').run(tool.id);
  res.status(201).json({ ok: true });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table tools (id integer primary key, name text, stock integer not null);
  create table loans (id integer primary key, tool_id integer not null);
  insert into tools values (1, 'hammer drill', 1), (2, 'ladder', 3);
`);
== lock notify.js
export const notify = (message) => new Promise((resolve) => setTimeout(resolve, 20));
== solve server.js
import express from 'express';
import { db } from './db.js';
import { notify } from './notify.js';

const app = express();

app.post('/tools/:id/borrow', async (req, res) => {
  const tool = db.prepare('select * from tools where id = ?').get(req.params.id);
  if (!tool) return res.status(404).json({ error: 'No such tool' });
  const { changes } = db.prepare('update tools set stock = stock - 1 where id = ? and stock > 0').run(tool.id);
  if (!changes) return res.status(409).json({ error: 'None left' });
  db.prepare('insert into loans (tool_id) values (?)').run(tool.id);
  await notify('A loan has been made');
  res.status(201).json({ ok: true });
});

app.listen(3000);
== wrong server.js | subtracting in SQL but still deciding from the earlier read
import express from 'express';
import { db } from './db.js';
import { notify } from './notify.js';

const app = express();

app.post('/tools/:id/borrow', async (req, res) => {
  const tool = db.prepare('select * from tools where id = ?').get(req.params.id);
  if (!tool) return res.status(404).json({ error: 'No such tool' });
  if (tool.stock < 1) return res.status(409).json({ error: 'None left' });
  await notify('A loan is being prepared');
  db.prepare('update tools set stock = stock - 1 where id = ?').run(tool.id);
  db.prepare('insert into loans (tool_id) values (?)').run(tool.id);
  res.status(201).json({ ok: true });
});

app.listen(3000);
== tests
const borrow = (id) => api.post(`/tools/${id}/borrow`);
const stock = (id) => db('select stock from tools where id = ?', id)[0].stock;

test('two at once: one loan, one refusal', async () => {
  const replies = await Promise.all([borrow(1), borrow(1)]);
  expect(replies.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(db('select count(*) as n from loans')[0].n).toBe(1);
  expect(stock(1)).toBe(0);
});
test('five at once for three ladders gives three loans', async () => {
  const replies = await Promise.all([1, 2, 3, 4, 5].map(() => borrow(2)));
  expect(replies.filter((r) => r.status === 201)).toHaveLength(3);
  expect(stock(2)).toBe(0);
});
test('an unknown tool is 404', async () => {
  expect((await borrow(99)).status).toBe(404);
});
== hint
One `update` can both test the stock and lower it. `run(...)` returns an object with `changes`.
== hint
Do the conditional update first, refuse if `changes` is 0, and only then insert the loan. Notify afterwards.
== why
A test that sends requests one at a time would have passed the broken version. To test a race, send them together.
@end

@web api One voucher, one use
Each member may use a voucher code once. Change `db.js` so the database refuses a second use, and `server.js` so that refusal becomes a `409`. To keep it short, `memberId` comes in the body; a real app takes it from the session.
== file server.js
import express from 'express';
import { db } from './db.js';
import { check } from './check.js';

const app = express();
app.use(express.json());

app.post('/redeem', async (req, res) => {
  const { memberId, code } = req.body;
  const used = db.prepare('select 1 from redemptions where member_id = ? and code = ?').get(memberId, code);
  if (used) return res.status(409).json({ error: 'Already used' });
  await check(code);
  db.prepare('insert into redemptions (member_id, code) values (?, ?)').run(memberId, code);
  res.status(201).json({ credit: 5 });
});

app.listen(3000);
== file db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table redemptions (member_id integer not null, code text not null)');
== lock check.js
export const check = (code) => new Promise((resolve) => setTimeout(resolve, 20));
== solve db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table redemptions (member_id integer not null, code text not null, unique (member_id, code))');
== solve server.js
import express from 'express';
import { db } from './db.js';
import { check } from './check.js';

const app = express();
app.use(express.json());

app.post('/redeem', async (req, res) => {
  const { memberId, code } = req.body;
  await check(code);
  const { changes } = db.prepare('insert or ignore into redemptions (member_id, code) values (?, ?)').run(memberId, code);
  if (!changes) return res.status(409).json({ error: 'Already used' });
  res.status(201).json({ credit: 5 });
});

app.listen(3000);
== wrong db.js | a rule that only allows each code once for everybody
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table redemptions (member_id integer not null, code text not null unique)');
== wrong server.js | checking again after the wait, and relying on that alone
import express from 'express';
import { db } from './db.js';
import { check } from './check.js';

const app = express();
app.use(express.json());

app.post('/redeem', async (req, res) => {
  const { memberId, code } = req.body;
  await check(code);
  const used = db.prepare('select 1 from redemptions where member_id = ? and code = ?').get(memberId, code);
  if (used) return res.status(409).json({ error: 'Already used' });
  db.prepare('insert into redemptions (member_id, code) values (?, ?)').run(memberId, code);
  res.status(201).json({ credit: 5 });
});

app.listen(3000);
== also db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table redemptions (member_id integer not null, code text not null)');
== tests
const redeem = (memberId) => api.post('/redeem', { memberId, code: 'SPRING' });

test('ten at once give one credit', async () => {
  const replies = await Promise.all(Array.from({ length: 10 }, () => redeem(1)));
  expect(replies.filter((r) => r.status === 201)).toHaveLength(1);
  expect(replies.filter((r) => r.status === 409)).toHaveLength(9);
});
test('another member can use the same code', async () => {
  await redeem(1);
  expect((await redeem(2)).status).toBe(201);
});
test('the database itself refuses a duplicate', () => {
  load('db.js').db.prepare("insert into redemptions values (7, 'X')").run();
  expect(() => load('db.js').db.prepare("insert into redemptions values (7, 'X')").run()).toThrow();
});
== hint
`unique (member_id, code)` at the end of the table definition means the **pair** can appear once.
== hint
`insert or ignore` adds nothing when the constraint is hit, and `changes` is then 0.
== why
The `select` before the insert is gone, because the constraint answers the question at the moment of writing. Other databases spell it `on conflict do nothing`.
@end

## Order of steps

Toolshed loans move `reserved` to `out` to `returned`, and a reservation can be `cancelled`. A **state machine** is that list of allowed moves. Without it, a request can return a tool that never left, or cancel one that's already in someone's shed.

@web api Refuse skipped steps
`POST /loans/:id/:action` with `collect`, `return` or `cancel`. Allow only: reserved to out (collect), out to returned (return), reserved to cancelled (cancel). Anything else gets `409` and changes nothing.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
const next = { collect: 'out', return: 'returned', cancel: 'cancelled' };

app.post('/loans/:id/:action', (req, res) => {
  const to = next[req.params.action];
  if (!to) return res.status(404).json({ error: 'Unknown action' });
  db.prepare('update loans set status = ? where id = ?').run(to, req.params.id);
  res.json({ status: to });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table loans (id integer primary key, status text not null);
  insert into loans values (1, 'reserved'), (2, 'reserved');
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
const moves = {
  collect: { from: 'reserved', to: 'out' },
  return: { from: 'out', to: 'returned' },
  cancel: { from: 'reserved', to: 'cancelled' },
};

app.post('/loans/:id/:action', (req, res) => {
  if (!Object.hasOwn(moves, req.params.action)) return res.status(404).json({ error: 'Unknown action' });
  const { from, to } = moves[req.params.action];
  const { changes } = db.prepare('update loans set status = ? where id = ? and status = ?').run(to, req.params.id, from);
  if (!changes) return res.status(409).json({ error: 'Not possible now' });
  res.json({ status: to });
});

app.listen(3000);
== wrong server.js | only refusing to repeat the same step
import express from 'express';
import { db } from './db.js';

const app = express();
const next = { collect: 'out', return: 'returned', cancel: 'cancelled' };

app.post('/loans/:id/:action', (req, res) => {
  const to = next[req.params.action];
  if (!to) return res.status(404).json({ error: 'Unknown action' });
  const { changes } = db.prepare('update loans set status = ? where id = ? and status != ?').run(to, req.params.id, to);
  if (!changes) return res.status(409).json({ error: 'Not possible now' });
  res.json({ status: to });
});

app.listen(3000);
== tests
const act = (action, id = 1) => api.post(`/loans/${id}/${action}`);
const status = () => db('select status from loans where id = 1')[0].status;

test('collect then return works', async () => {
  expect((await act('collect')).status).toBe(200);
  expect((await act('return')).status).toBe(200);
  expect(status()).toBe('returned');
});
test('a reserved loan cannot be returned', async () => {
  expect((await act('return')).status).toBe(409);
  expect(status()).toBe('reserved');
});
test('a collected loan cannot be cancelled', async () => {
  await act('collect');
  expect((await act('cancel')).status).toBe(409);
  expect(status()).toBe('out');
});
test('a cancelled loan cannot be collected', async () => {
  await act('cancel');
  expect((await act('collect')).status).toBe(409);
});
== hint
Each action needs a `from` as well as a `to`.
== hint
`where id = ? and status = ?` with the `from` state does the check and the change together.
== why
This is rule 1 again. The condition is "the loan is still in the state this move starts from".
@end

## The same request twice

A phone on bad signal may send a refund, lose the reply and send it again. An **idempotency key** is a random value the client makes once per intended action and resends with every retry. The server stores it with a uniqueness rule, so a repeat returns the earlier result and does nothing new.

This last one uses the previous lesson too: only staff of the deposit's branch may refund it.

@web api Refund a deposit safely
Deposit 1 is 50, held at `north`. `POST /deposits/1/refunds` takes `{ amount, key }`. Rules: only that branch's staff (others get `404`). `amount` is a positive whole number. All refunds together never exceed the deposit (`409`). A repeated `key` returns the first result with `200` and pays nothing more. A new refund is `201`. The reply is `{ refunded }`, that refund's amount. Keep `await bank.check()`.
== file server.js
import express from 'express';
import { db } from './db.js';
import { bank } from './bank.js';

const app = express();
app.use(express.json());
const branches = { priya: 'north', femi: 'river' }; // x-staff stands in for the session

app.post('/deposits/:id/refunds', async (req, res) => {
  const branch = branches[req.get('x-staff')];
  if (!branch) return res.status(401).json({ error: 'Sign in first' });
  const { amount, key } = req.body;
  const deposit = db.prepare('select * from deposits where id = ?').get(req.params.id);
  await bank.check();
  db.prepare('insert into refunds (key, deposit_id, amount) values (?, ?, ?)').run(key, deposit.id, amount);
  bank.pay(amount);
  res.status(201).json({ refunded: amount });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table deposits (id integer primary key, branch text not null, amount integer not null);
  create table refunds (key text primary key, deposit_id integer not null, amount integer not null);
  insert into deposits values (1, 'north', 50);
`);
== lock bank.js
export const bank = {
  paid: [],
  check: () => new Promise((resolve) => setTimeout(resolve, 20)),
  pay(amount) {
    this.paid.push(amount);
  },
};
== solve server.js
import express from 'express';
import { db } from './db.js';
import { bank } from './bank.js';

const app = express();
app.use(express.json());
const branches = { priya: 'north', femi: 'river' }; // x-staff stands in for the session

app.post('/deposits/:id/refunds', async (req, res) => {
  const branch = branches[req.get('x-staff')];
  if (!branch) return res.status(401).json({ error: 'Sign in first' });
  const { amount, key } = req.body;
  const deposit = db.prepare('select * from deposits where id = ? and branch = ?').get(req.params.id, branch);
  if (!deposit) return res.status(404).json({ error: 'Not found' });
  if (!Number.isInteger(amount) || amount <= 0 || typeof key !== 'string' || !key) {
    return res.status(422).json({ error: 'Bad amount or key' });
  }
  await bank.check();
  // From here to the payment there is no await, and the insert checks the total itself.
  const earlier = db.prepare('select amount from refunds where key = ? and deposit_id = ?').get(key, deposit.id);
  if (earlier) return res.status(200).json({ refunded: earlier.amount });
  const { changes } = db.prepare(`
    insert into refunds (key, deposit_id, amount)
    select ?, ?, ?
    where (select coalesce(sum(amount), 0) from refunds where deposit_id = ?) + ? <= ?
  `).run(key, deposit.id, amount, deposit.id, amount, deposit.amount);
  if (!changes) return res.status(409).json({ error: 'More than the deposit' });
  bank.pay(amount);
  res.status(201).json({ refunded: amount });
});

app.listen(3000);
== wrong server.js | adding up the earlier refunds before the wait
import express from 'express';
import { db } from './db.js';
import { bank } from './bank.js';

const app = express();
app.use(express.json());
const branches = { priya: 'north', femi: 'river' };

app.post('/deposits/:id/refunds', async (req, res) => {
  const branch = branches[req.get('x-staff')];
  if (!branch) return res.status(401).json({ error: 'Sign in first' });
  const { amount, key } = req.body;
  const deposit = db.prepare('select * from deposits where id = ? and branch = ?').get(req.params.id, branch);
  if (!deposit) return res.status(404).json({ error: 'Not found' });
  if (!Number.isInteger(amount) || amount <= 0 || !key) return res.status(422).json({ error: 'Bad amount or key' });
  const earlier = db.prepare('select amount from refunds where key = ?').get(key);
  if (earlier) return res.status(200).json({ refunded: earlier.amount });
  const { total } = db.prepare('select coalesce(sum(amount), 0) as total from refunds where deposit_id = ?').get(deposit.id);
  if (total + amount > deposit.amount) return res.status(409).json({ error: 'More than the deposit' });
  await bank.check();
  db.prepare('insert into refunds (key, deposit_id, amount) values (?, ?, ?)').run(key, deposit.id, amount);
  bank.pay(amount);
  res.status(201).json({ refunded: amount });
});

app.listen(3000);
== wrong server.js | a limit that holds, but negative amounts and other branches get through
import express from 'express';
import { db } from './db.js';
import { bank } from './bank.js';

const app = express();
app.use(express.json());
const branches = { priya: 'north', femi: 'river' };

app.post('/deposits/:id/refunds', async (req, res) => {
  const branch = branches[req.get('x-staff')];
  if (!branch) return res.status(401).json({ error: 'Sign in first' });
  const { amount, key } = req.body;
  const deposit = db.prepare('select * from deposits where id = ?').get(req.params.id);
  await bank.check();
  const earlier = db.prepare('select amount from refunds where key = ?').get(key);
  if (earlier) return res.status(200).json({ refunded: earlier.amount });
  const { changes } = db.prepare(`
    insert into refunds (key, deposit_id, amount)
    select ?, ?, ? where (select coalesce(sum(amount), 0) from refunds where deposit_id = ?) + ? <= ?
  `).run(key, deposit.id, amount, deposit.id, amount, deposit.amount);
  if (!changes) return res.status(409).json({ error: 'More than the deposit' });
  bank.pay(amount);
  res.status(201).json({ refunded: amount });
});

app.listen(3000);
== tests
const refund = (amount, key, staff = 'priya') => api.post('/deposits/1/refunds', { amount, key }, { 'x-staff': staff });
const paid = () => load('bank.js').bank.paid;

test('a part refund and then the rest both work', async () => {
  expect((await refund(20, 'a')).status).toBe(201);
  expect((await refund(30, 'b')).status).toBe(201);
  expect(paid()).toEqual([20, 30]);
});
test('a retry with the same key pays once and repeats the answer', async () => {
  await refund(20, 'a');
  const again = await refund(20, 'a');
  expect(again.status).toBe(200);
  expect(again.data).toEqual({ refunded: 20 });
  expect(paid()).toEqual([20]);
});
test('two retries at the same moment pay once', async () => {
  await Promise.all([refund(20, 'a'), refund(20, 'a')]);
  expect(paid()).toEqual([20]);
});
test('two different refunds at once cannot exceed the deposit', async () => {
  const replies = await Promise.all([refund(40, 'a'), refund(40, 'b')]);
  expect(replies.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(paid()).toEqual([40]);
});
test('negative, zero and fractional amounts are refused', async () => {
  for (const [i, amount] of [-100, 0, 0.5].entries()) {
    expect((await refund(amount, `k${i}`)).status).toBe(422);
  }
  expect(paid()).toEqual([]);
});
test('another branch cannot refund it', async () => {
  expect((await refund(10, 'a', 'femi')).status).toBe(404);
  expect(paid()).toEqual([]);
});
== hint
Check branch and input first. Put the reads that decide anything **after** the `await`, or make the write itself do the deciding.
== hint
Look up the key first and return its amount if found. Then `insert ... select ?, ?, ? where (select coalesce(sum(amount), 0) ...) + ? <= ?` and check `changes`.
== why
The total is checked inside the statement that adds the refund, so it holds with several servers on a database that runs such writes one at a time. On PostgreSQL you'd lock the deposit row first, inside a transaction. A real payment call can also fail after you've recorded the refund, so record its status and pass your key to the payment provider.
@end

As before, send bursts of requests only at your own app or one you have written permission to test.

@ask
? How do I find these before someone else does?
List your invariants, then for each ask: what if this runs twice at once, out of order, or with a negative or huge value? Write that as a test with `Promise.all`.
? Is rate limiting a fix for races?
No. It lowers how often someone can try. Two requests are enough, so the rule has to hold on its own.
? Do idempotency keys expire?
Keep them at least as long as a client might retry, often a day or more. Tie each to the member and the operation, so one person's key can't fetch another's result.
@end

@card Why can Node have race conditions with one thread? :: At each <code>await</code>, other requests run. A check made before it may no longer be true after.
@card What's the usual fix for check then act on a counter? :: One conditional update, then check that a row changed.
@card What does an idempotency key do? :: Lets a retry be recognised, so the action happens once.
@card What is a business logic flaw? :: Allowed requests whose order or values break one of the app's own rules.
