---
title: Transactions, here and across services
goal: Stop concurrent updates corrupting data, inside one database and across several services.
min: 30
needs: sys/consensus
---
A **transaction** is a group of reads and writes that the database treats as one unit. It's **atomic**: all of its writes happen or none do. It's **durable**: once committed, they survive a crash. It's **isolated**: other transactions are kept from interfering, to a degree you choose.

That last part, "to a degree", is where bugs live.

@predict py Two buyers, both inside transactions
stock = 1
sold = []

def buyer(name):
    global stock
    seen = stock          # select stock
    yield
    if seen > 0:
        stock = seen - 1  # update
        sold.append(name)

noor, kai = buyer("Noor"), buyer("Kai")
next(noor)
next(kai)
next(noor, None)
next(kai, None)
print(sold, stock)
== options
['Noor'] 0
['Noor', 'Kai'] 0
['Noor', 'Kai'] -1
== output
['Noor', 'Kai'] 0
== why
`yield` pauses a buyer, which lets you choose the order of the steps. Both read 1 before either writes, so both sell, and the stock says 0, not -1. This is a **lost update**: the second write covered the first.
== step 13
| seen (Noor) = 1
`next(noor)` runs Noor up to her `yield`. She has read the stock.
== step 14
| seen (Kai) = 1
Kai reads before Noor has written.
== step 15
| stock = 0
| row sold: Noor
Noor writes 1 - 1.
== step 16
| row sold: Noor | Kai
Kai's `seen` is still 1, so he writes 0 too.
== step 17
| out: ['Noor', 'Kai'] 0
Two tickets sold, one seat.
@end

## What the default allows

PostgreSQL's default isolation level is **Read Committed**: each statement sees only committed data, as of when the statement starts. The two buyers above can happen under it, because their two `select`s ran before either `update`.

@spot sql Two requests book the last seat with these statements. Which line makes the oversell possible?
== code
begin;
select seats from shows where id = 4;  --!!
-- the app checks that seats > 0, then:
update shows set seats = 0 where id = 4;  ~~ it writes what the app told it to. The mistake is in what the app believed
insert into tickets (show_id, buyer) values (4, 'kai');  ~~ a new row for the ticket, correct if the seat really was free
commit;  ~~ committing is right, and the transaction is atomic
== why
A plain `select` doesn't stop anyone else reading or changing the row. Between it and the `update`, the answer can go stale. This pattern is **check-then-act**.
@end

@rule Four ways to close the gap
1. **One statement.** `update shows set seats = seats - 1 where id = 4 and seats > 0`. Check the number of rows changed. If it's 0, the seat was gone.
2. **Lock the row you read.** `select ... for update` makes others who want to update or lock that row wait until you commit.
3. **Version column.** Read `version`, then `update ... set ..., version = version + 1 where id = 4 and version = 7`. 0 rows changed means someone got there first: read again. This is **optimistic** locking.
4. **A unique constraint.** `unique (show_id, seat_no)` makes the second insert fail.
@end

The first works in Read Committed because a second `update` of the same row waits for the first to commit, then **checks its `where` again** against the new row.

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

## Write skew

Some rules span several rows. A pool needs at least one lifeguard on duty, and two are on. Each asks to leave. Each transaction counts 2, and each updates **its own** row. Neither update touches the other's row, so nothing waits, and nobody is on duty. This is **write skew**.

Fix it by locking the rows you counted (`for update`), or use **Serializable** isolation, which makes the outcome equal to some one-at-a-time order. PostgreSQL does that by aborting one of the transactions with error code `40001`. Repeatable Read can abort with it too, on two updates of one row, but it lets write skew through. In both cases your code must **retry the whole transaction**, reads included, because what it read is what went stale.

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
The single statement leaves no gap for another request. A real system also needs to give the seat back if the charge fails, which is where the next part goes.
@end

## Across services there's no shared transaction

Suppose orders, payments and stock are three services with three databases. `commit` in one does nothing to the others.

**Two-phase commit** asks everyone to **prepare** (do the work, hold the locks, promise you can commit) and then, if all said yes, tells them to commit. If the coordinator dies between the two, the participants have promised and can't decide alone. They hold their locks and wait.

A **saga** instead runs a chain of local transactions, each committed at once. For each step you write a **compensating action** that makes up for it. It's run by one **orchestrator** that calls each step, or by **choreography**, where each service reacts to the previous one's event.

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

A compensation isn't an undo. A refund shows on the statement, and a sent email can only be followed by another. A saga gives no isolation, so mark half-done things as **pending** and let other code treat them that way.

@code py Run a saga
`steps` is a list of `(do, undo)` functions. Run each `do` in order. If one raises, run the `undo` of every step that **completed**, newest first, and return `False`. Return `True` if all succeed.
== starter
def run_saga(steps):
    for do, undo in steps:
        do()
    return True
== solution
def run_saga(steps):
    done = []
    for do, undo in steps:
        try:
            do()
        except Exception:
            for compensate in reversed(done):
                compensate()
            return False
        done.append(undo)
    return True
== tests
log = []
def step(n, fail=False):
    def do():
        if fail: raise ValueError(n)
        log.append("do " + n)
    return (do, lambda: log.append("undo " + n))
check("all succeed", (run_saga([step("a"), step("b")]), log), (True, ["do a", "do b"]))
log.clear()
check("third fails", run_saga([step("a"), step("b"), step("c", True), step("d")]), False)
check("undone newest first, not the failed one", log, ["do a", "do b", "undo b", "undo a"])
log.clear()
check("first fails", (run_saga([step("a", True)]), log), (False, []))
== wrong
def run_saga(steps):
    done = []
    for do, undo in steps:
        done.append(undo)
        try: do()
        except Exception:
            for u in reversed(done): u()
            return False
    return True
== hint
Add an `undo` to your list only after its `do` has returned.
== hint
`reversed(done)` gives the newest first.
== why
A real orchestrator also saves its progress to a database, so that after a crash it can carry on, and each step must be safe to run twice.
@end

## The dual write

A service often has to change its database **and** tell others. Write to the database, then send a message, and a crash in between loses the message. Send first, and a failed database write leaves a message about something that didn't happen. No ordering fixes it.

The **outbox** pattern writes the change and the message to the same database in one local transaction. A separate relay reads unsent messages, publishes them and marks them sent. It may publish one twice if it dies before marking, so receivers must cope with repeats.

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

@why Why not one big transaction over everything
A transaction holds locks until it ends. Across services that would mean payments holding locks while it waits for stock, and any slow or dead service freezing the others. Sagas and outboxes keep each commit local and short. The price is that in between, others can see half-finished work, and you write the compensations yourself.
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

@deep Where two-phase commit is used
Inside one product, such as a distributed database, two-phase commit works well, because the coordinator's decision can itself be stored by a consensus group. Then a dead coordinator is replaced and the participants get their answer.
@end

@ask
? Does a transaction prevent all races?
No. It depends on the isolation level and on what you lock. Under Read Committed, a `select` followed by an `update` can still act on old data.
? Should I set everything to Serializable?
It's a reasonable choice for correctness if you retry on `40001` everywhere. Under heavy contention many transactions abort and repeat, so measure.
? What if a compensation is impossible?
Then that step goes last, after everything that can still fail. A parcel that has left the building can't be called back reliably.
@end

@card Why can two Read Committed transactions oversell? :: Each reads before the other writes, so both act on the same old value.
@card What is a compensating action? :: A new local transaction that makes up for a committed saga step. It doesn't erase that anyone saw it.
@card What problem does the outbox solve? :: Saving a change and sending a message can't be done atomically, so the message is saved with the change and sent later.
