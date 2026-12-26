---
title: Transactions, here and across services
goal: Stop concurrent updates corrupting data, inside one database and across several services.
min: 20
v: 2
needs: sys/consensus, sql/transactions
---
One seat is left for tonight's show. Noor and Kai press "Buy" in the same second, on two different app servers. Both are told the seat is theirs.

@flow Both looked before either wrote
== between Noor's server | Database | Kai's server
== steps
1 > 2 seats left?
3 > 2 seats left?
2 > 1 1
2 > 3 1
1 > 2 set seats to 0
3 > 2 set seats to 0
== note
Each write was correct for what its server had read.
@end

You know transactions: all of the writes happen or none do. How far one is kept apart from the others is a setting, and that's where this bug lives. Here it is in a few lines of JavaScript.

@predict js Two buyers, one seat
let seats = 1;
const sold = [];

async function buy(name) {
  const seen = seats; // read
  await null; // the other request runs now
  if (seen > 0) {
    seats = seen - 1; // write
    sold.push(name);
  }
}

await Promise.all([buy("Noor"), buy("Kai")]);
console.log(sold.join(" and "), seats);
== options
Noor 0
Noor and Kai 0
Noor and Kai -1
== output
Noor and Kai 0
== why
Both read 1 before either writes, so both sell. The count says 0, not -1, because the second write covered the first. This is a **lost update**, and reading, deciding and then writing is called **check-then-act**.
@end

## Close the gap in the database

PostgreSQL's default level, read committed, lets this happen. Each statement sees committed data as of when it starts, and both `select`s ran before either `update`.

@rule Four ways to close the gap
1. **One statement.** `update shows set seats = seats - 1 where id = 4 and seats > 0`. 0 rows changed means the seat was gone.
2. **Lock the row you read.** `select ... for update` makes others who want that row wait until you commit.
3. **Version column.** `update ... set version = version + 1 where id = 4 and version = 7`. 0 rows changed means someone got there first: read again. This is **optimistic** locking.
4. **A unique constraint.** `unique (show_id, seat_no)` makes the second insert fail.
@end

The first works because a second `update` of the same row waits for the first to commit, then **checks its `where` again** against the new row.

@walk sql The last seat, with one conditional update
Two sessions, both in Read Committed. The row has `seats = 1`.
== code
update shows set seats = seats - 1 where id = 4 and seats > 0; -- Noor
update shows set seats = seats - 1 where id = 4 and seats > 0; -- Kai
commit; -- Noor
== step 1
| seats committed = 1
| Noor = changed 1 row, not committed
Noor's update locks the row and writes a new version that only her transaction can see.
== step 2
| Kai = waiting for the lock
Kai wants the same row, so his statement pauses.
== step 3
| seats committed = 0
| ask: What happens to Kai's statement now? :: it checks seats > 0 again, finds 0 and changes no rows | it sets seats to -1 | it fails with a syntax error
| Kai = changed 0 rows
Noor commits. Kai's `where` is tested against her version, `seats = 0`, and fails. His app sees 0 rows and says "sold out".
@end

@web api Sell each seat once
`POST /buy` sells one seat of show 4, which has 3 seats. It charges first with `await charge()`, and it oversells when many people buy at once. Fix it so that only 3 requests get `201` and the rest get `409`. Reserve the seat **before** charging.
== file server.js
import express from 'express';
import { db, charge } from './db.js';

const app = express();

app.post('/buy', async (req, res) => {
  const { seats } = db.prepare('select seats from shows where id = 4').get();
  if (seats < 1) return res.status(409).json({ error: 'sold out' });
  await charge();
  db.prepare('update shows set seats = ? where id = 4').run(seats - 1);
  db.prepare('insert into tickets (show_id) values (4)').run();
  res.status(201).json({ ok: true });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table shows (id integer primary key, seats integer not null);
  create table tickets (id integer primary key, show_id integer not null);
  insert into shows values (4, 3);
`);

export const charge = () => new Promise((done) => setTimeout(done, 30));
== solve server.js
import express from 'express';
import { db, charge } from './db.js';

const app = express();

app.post('/buy', async (req, res) => {
  const taken = db.prepare('update shows set seats = seats - 1 where id = 4 and seats > 0').run();
  if (taken.changes === 0) return res.status(409).json({ error: 'sold out' });
  await charge();
  db.prepare('insert into tickets (show_id) values (4)').run();
  res.status(201).json({ ok: true });
});

app.listen(3000);
== wrong server.js | checking again after charging, so people pay and then get refused, and the check and the write are still apart
import express from 'express';
import { db, charge } from './db.js';

const app = express();

app.post('/buy', async (req, res) => {
  const { seats } = db.prepare('select seats from shows where id = 4').get();
  if (seats < 1) return res.status(409).json({ error: 'sold out' });
  await charge();
  db.prepare('update shows set seats = seats - 1 where id = 4').run();
  db.prepare('insert into tickets (show_id) values (4)').run();
  res.status(201).json({ ok: true });
});

app.listen(3000);
== tests
test('three of eight buyers get a seat, the rest get 409', async () => {
  const all = await Promise.all(Array.from({ length: 8 }, () => api.post('/buy', {})));
  expect(all.filter((r) => r.status === 201)).toHaveLength(3);
  expect(all.filter((r) => r.status === 409)).toHaveLength(5);
});
test('exactly three tickets exist and no seats are left', async () => {
  await Promise.all(Array.from({ length: 8 }, () => api.post('/buy', {})));
  expect(db('select count(*) as n from tickets')[0].n).toBe(3);
  expect(db('select seats from shows')[0].seats).toBe(0);
});
== hint
Which two statements have an `await` between them, so that other requests run in the gap?
== hint
Make one `update` do both the check and the change, and look at `.changes` in what `.run()` returns.
== why
The single statement leaves no gap for another request. A real system also needs to give the seat back if the charge fails, which is what a saga does, further down.
@end

## Rules that span several rows

A pool needs at least one lifeguard on duty, and two are on. Each asks to leave. Each transaction counts 2, and each updates **its own** row. Nothing waits, and nobody is on duty.

@pic Two updates that never touch
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="20" width="160" height="60" rx="10"/>
  <text x="90" y="46">Ana counts 2</text>
  <text class="soft" x="90" y="68">"I can go"</text>
  <rect class="box" x="10" y="130" width="160" height="60" rx="10"/>
  <text x="90" y="156">Raj counts 2</text>
  <text class="soft" x="90" y="178">"I can go"</text>
  <path d="M170 50h116M170 160h116"/>
  <path class="solid" d="M286 42l12 8-12 8zM286 152l12 8-12 8z"/>
  <rect class="mark" x="304" y="28" width="146" height="44" rx="8"/>
  <text x="377" y="56">Ana: off</text>
  <rect class="mark" x="304" y="138" width="146" height="44" rx="8"/>
  <text x="377" y="166">Raj: off</text>
  <text class="soft" x="377" y="111">nobody on duty</text>
</svg>
== alt
Two transactions each count two lifeguards, then each changes only its own row to off. Afterwards nobody is on duty.
@end

This is **write skew**. A conditional update on your own row can't see it, because the rule is about other rows.

@word ~write skew :: Two transactions read the same rows, then change different ones, and together break a rule.

@quiz Which of these stops both lifeguards leaving?
- Repeatable read in PostgreSQL | It aborts two updates of one row. These are two different rows, so both commit.
- `update staff set on_duty = false where id = 7 and on_duty` | It checks only Ana's row, which is still on. Raj's version touches another row.
+ Serializable, retrying the transaction that's aborted | Right. The outcome has to equal some one-at-a-time order, so one of the two is refused with error `40001`.
== why
Locking the rows you counted, with `select ... for update`, works too. After a `40001`, retry the **whole** transaction, reads included, because what it read is what went stale.
@end

## Across several services

Suppose orders, payments and stock are three services with three databases. A `commit` in one does nothing to the others.

### Ask everyone first

**Two-phase commit** asks each one to **prepare**: do the work, hold the locks, promise you can commit. If all say yes, it tells them to commit.

@flow Two-phase commit
== between Coordinator | Payments | Stock
== steps
1 > 2 prepare
1 > 3 prepare
2 > 1 yes
3 > 1 yes
1 > 2 commit
1 > 3 commit
@end

If the coordinator dies between the two rounds, the others have promised and can't decide alone. They hold their locks and wait.

@word two-phase commit :: A protocol where every participant first promises it can commit, and is then told to.

### Or commit each step, and make up for it

A **saga** runs a chain of local transactions, each committed at once. For each step you write a **compensating action** that makes up for it. One **orchestrator** can call the steps, or each service can react to the previous one's event.

@word saga, sagas :: A chain of separate transactions, where a failure is handled by further actions that make up for the earlier ones.

@viz An order whose payment fails
An orchestrator runs three steps. Watch what is already visible before anything fails.
== draw
at = {"orchestrator": (2, 0), "orders": (0, 1.5), "stock": (2, 1.5), "payments": (4, 1.5)}
edges = [("orchestrator", "orders"), ("orchestrator", "stock"), ("orchestrator", "payments")]
state = {"orders": "none", "stock": "5", "payments": "none"}
def g(to=None, ok=(), bad=()): return graph(edges, at=at, directed=True, sub=dict(state), path=[("orchestrator", to)] if to else [], ok=list(ok), bad=list(bad))
state["orders"] = "pending"
show(g("orders", ok=["orders"]), note="Step 1: create the order, committed as **pending**.")
state["stock"] = "4"
show(g("stock", ok=["orders", "stock"]), note="Step 2: reserve one item. Committed: other customers now see 4 in stock.")
show(g("payments", bad=["payments"]), note="Step 3: take the payment. The card is declined.", ask=("Can the stock reservation be rolled back?", ["no, it's committed, so a new transaction has to add the item back", "yes, the orchestrator rolls back that transaction", "yes, two-phase commit undoes it"]))
state["stock"] = "5"
show(g("stock", ok=["stock"], bad=["payments"]), note="Compensate step 2: release the item. Stock is 5 again. Anyone who looked in between saw 4, and may have gone elsewhere.")
state["orders"] = "cancelled"
show(g("orders", ok=["orders", "stock"], bad=["payments"]), note="Compensate step 1: mark the order cancelled. It isn't deleted, because it happened.")
@end

A compensation isn't an undo. A refund shows on the statement, and a sent email can only be followed by another. Others saw the half-done state, so mark it **pending** and treat it that way.

@code js Run a saga
`steps` is an array of `{ run, undo }`, all async functions. Await each `run` in order. If one throws, await the `undo` of every step that **completed**, newest first, and return `false`. Return `true` if all succeed.
== starter
async function runSaga(steps) {
  for (const step of steps) {
    await step.run();
  }
  return true;
}
== solution
async function runSaga(steps) {
  const done = [];
  for (const step of steps) {
    try {
      await step.run();
    } catch {
      for (const earlier of done.toReversed()) await earlier.undo();
      return false;
    }
    done.push(step);
  }
  return true;
}
== tests
const log = [];
const step = (name, fail = false) => ({
  run: async () => {
    if (fail) throw new Error(name);
    log.push("do " + name);
  },
  undo: async () => log.push("undo " + name),
});
check("all succeed", [await runSaga([step("a"), step("b")]), [...log]], [true, ["do a", "do b"]]);
log.length = 0;
check("third fails", await runSaga([step("a"), step("b"), step("c", true), step("d")]), false);
check("undone newest first, not the failed one", [...log], ["do a", "do b", "undo b", "undo a"]);
log.length = 0;
check("first fails", [await runSaga([step("a", true)]), [...log]], [false, []]);
== wrong
async function runSaga(steps) {
  const done = [];
  for (const step of steps) {
    done.push(step);
    try {
      await step.run();
    } catch {
      for (const earlier of done.toReversed()) await earlier.undo();
      return false;
    }
  }
  return true;
}
== hint
Add a step to your list of finished ones only after its `run` has returned.
== hint
`done.toReversed()` gives the newest first.
== why
A real orchestrator also saves its progress to a database, so that after a crash it can carry on, and each step must be safe to run twice.
@end

## Save it and send it

A service often has to change its database **and** tell others, by sending a message to a **broker**, a server that passes messages on. Doing both, one after the other, is a **dual write**.

@flow A crash between the two
== between Orders service | Its database | Broker
== steps
1 > 2 save order 81
2 > 1 saved
1 . crashes
== note
The message is never sent. Sending first only moves the problem: the save can fail after the message has gone.
@end

The **outbox** pattern writes the change and the message into the same database, in one local transaction. A separate **relay**, a small job, reads unsent messages, sends them and marks them sent.

@word ~outbox :: A table where a service saves the messages it means to send, in the same transaction as its data.

@web api Put the message in the outbox
`POST /orders` saves the order, then calls `publish` directly, which fails for the item `"flaky"`, and then the message is lost. Change it so the handler only writes the order and an outbox row **in one transaction**. Finish `POST /relay`: publish every unsent row and mark it sent. A failed publish must stay unsent.
== file server.js
import express from 'express';
import { db, publish } from './db.js';

const app = express();
app.use(express.json());

app.post('/orders', async (req, res) => {
  const { lastInsertRowid } = db.prepare('insert into orders (item) values (?)').run(req.body.item);
  try {
    publish({ order: Number(lastInsertRowid), item: req.body.item });
  } catch {}
  res.status(201).json({ id: Number(lastInsertRowid) });
});

app.post('/relay', (req, res) => {
  res.json({ sent: 0 });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table orders (id integer primary key, item text not null);
  create table outbox (id integer primary key, body text not null, sent integer not null default 0);
  create table delivered (body text);
`);

const failed = new Set();
export function publish(message) {
  if (message.item === 'flaky' && !failed.has(message.order)) {
    failed.add(message.order);
    throw new Error('broker unreachable');
  }
  db.prepare('insert into delivered values (?)').run(JSON.stringify(message));
}
== solve server.js
import express from 'express';
import { db, publish } from './db.js';

const app = express();
app.use(express.json());

app.post('/orders', (req, res) => {
  db.exec('begin');
  try {
    const { lastInsertRowid } = db.prepare('insert into orders (item) values (?)').run(req.body.item);
    const id = Number(lastInsertRowid);
    db.prepare('insert into outbox (body) values (?)').run(JSON.stringify({ order: id, item: req.body.item }));
    db.exec('commit');
    res.status(201).json({ id });
  } catch (error) {
    db.exec('rollback');
    res.status(500).json({ error: 'not saved' });
  }
});

app.post('/relay', (req, res) => {
  let sent = 0;
  for (const row of db.prepare('select * from outbox where sent = 0 order by id').all()) {
    try {
      publish(JSON.parse(row.body));
    } catch {
      continue;
    }
    db.prepare('update outbox set sent = 1 where id = ?').run(row.id);
    sent += 1;
  }
  res.json({ sent });
});

app.listen(3000);
== wrong server.js | marking the row sent before publishing, so a failure loses the message
import express from 'express';
import { db, publish } from './db.js';

const app = express();
app.use(express.json());

app.post('/orders', (req, res) => {
  db.exec('begin');
  const id = Number(db.prepare('insert into orders (item) values (?)').run(req.body.item).lastInsertRowid);
  db.prepare('insert into outbox (body) values (?)').run(JSON.stringify({ order: id, item: req.body.item }));
  db.exec('commit');
  res.status(201).json({ id });
});

app.post('/relay', (req, res) => {
  let sent = 0;
  for (const row of db.prepare('select * from outbox where sent = 0').all()) {
    db.prepare('update outbox set sent = 1 where id = ?').run(row.id);
    try { publish(JSON.parse(row.body)); sent += 1; } catch {}
  }
  res.json({ sent });
});

app.listen(3000);
== tests
test('an order writes an outbox row and publishes nothing yet', async () => {
  expect((await api.post('/orders', { item: 'kettle' })).status).toBe(201);
  expect(db('select count(*) as n from outbox where sent = 0')[0].n).toBe(1);
  expect(db('select count(*) as n from delivered')[0].n).toBe(0);
});
test('the relay publishes each message and marks it sent', async () => {
  await api.post('/orders', { item: 'kettle' });
  expect((await api.post('/relay', {})).data.sent).toBe(1);
  await api.post('/relay', {});
  expect(db('select count(*) as n from delivered')[0].n).toBe(1);
});
test('a message that fails to publish is sent on the next run', async () => {
  await api.post('/orders', { item: 'flaky' });
  await api.post('/relay', {});
  expect(db('select count(*) as n from delivered')[0].n).toBe(0);
  await api.post('/relay', {});
  expect(db('select count(*) as n from delivered')[0].n).toBe(1);
});
== hint
`db.exec('begin')`, two inserts, `db.exec('commit')`.
== hint
In the relay, mark a row sent only after `publish` has returned.
== why
The order and the intention to announce it are now saved together or not at all. The relay keeps trying, which gives delivery **at least once**. The next lessons deal with the repeats.
@end

@open A travel site books a hotel and a flight, run by two outside companies, and charges the customer. Two-phase commit or a saga? Give the order of the steps and what happens if the last one fails.
== model
A saga. The outside companies won't hold locks for your coordinator. Create the booking as pending, hold the hotel (free to cancel), hold the flight, then charge, then confirm both. Put the steps that are hard to undo, charging or issuing a ticket, as late as possible.

If the charge fails, release the flight, then the hotel, and mark the booking failed. A compensation can fail too, so retry it and alert a person if it keeps failing.
== rubric
- Chooses a saga and says why two-phase commit doesn't fit
- Orders steps so that the hardest to undo comes last
- Names each compensation
- Handles a pending state or a failing compensation
@end

@why Why not one big transaction over everything
A transaction holds locks until it ends. Across services that would mean payments holding locks while it waits for stock, and any slow service freezing the others. Sagas and outboxes keep each commit local and short. The price is that others can see half-finished work, and you write the compensations yourself.
@end

@deep Where two-phase commit is used
Inside one product, such as a distributed database, two-phase commit works well, because the coordinator's decision can itself be stored by a consensus group. Then a dead coordinator is replaced and the participants get their answer.
@end

@ask
? Should I set everything to serializable?
It's a reasonable choice for correctness if you retry on `40001` everywhere. Under heavy contention many transactions abort and repeat, so measure.
? What if a compensation is impossible?
Then that step goes last, after everything that can still fail. A parcel that has left the building can't be called back reliably.
? An interviewer asks "how do you avoid selling the last seat twice?"
Name the race first. Then make the check and the change one statement, or lock the row. Say what happens when payment fails afterwards: the seat is released.
@end

@card Why can two read committed transactions oversell? :: Each reads before the other writes, so both act on the same old value.
@card What is a compensating action? :: A new local transaction that makes up for a committed saga step. It doesn't erase that anyone saw it.
@card What problem does the outbox solve? :: Saving a change and sending a message can't be done atomically, so the message is saved with the change and sent later.
