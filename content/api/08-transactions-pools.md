---
title: Transactions and pools
goal: Keep writes of several steps correct when requests overlap, and share database connections safely.
min: 30
needs: api/sql-from-code
---
One seat is left for tonight's show. Noor and Kai press **Book** at almost the same moment. The code reads the number of seats, takes a moment to do other work, then writes the new number.

@predict js What does the box office print?
let seats = 1;

async function buy(name) {
  const seen = seats;
  await wait(10); // talking to the payment service
  if (seen > 0) {
    seats = seen - 1;
    console.log(name + " got a seat");
  } else {
    console.log(name + " sold out");
  }
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
await Promise.all([buy("Noor"), buy("Kai")]);
console.log("seats left: " + seats);
== options
Noor got a seat\nKai sold out\nseats left: 0
Noor got a seat\nKai got a seat\nseats left: 0
Noor got a seat\nKai got a seat\nseats left: -1
== output
Noor got a seat
Kai got a seat
seats left: 0
== why
One seat was sold twice, and the counter still looks sensible. This is a **lost update**: two requests read the same value, each works out a new one from it, and the second write covers the first as if it never happened.
== step 4
| seats = 1
| seen (Noor) = 1
`buy("Noor")` starts. It copies the seat count into its own `seen`.
== step 5
Noor's request reaches `await` and pauses. The program is free to run something else.
== step 4
| seen (Kai) = 1
`buy("Kai")` starts. Noor hasn't written anything yet, so Kai also sees 1.
== step 7
| seats = 0
| out: Noor got a seat
Noor resumes. Her `seen` is 1, so she writes 1 - 1.
== step 7
| out: Kai got a seat
Kai resumes. His `seen` is still the old 1, so he also writes 0. Noor's sale is gone from the count.
== step 16
| out: seats left: 0
Two people hold a ticket for one seat.
@end

## All of it or none of it

Start with a different problem. Booking a seat takes two writes: add a row to `bookings`, and take one from `seats_left`. If the server crashes or the second write fails, the first must not stay.

A **transaction** groups statements so that the database treats them as one change. `begin` opens it, `commit` keeps everything since `begin`, and `rollback` throws all of it away.

```js
db.exec('begin');
try {
  db.prepare('insert into bookings (email) values (?)').run(email);
  db.prepare('update shows set seats_left = seats_left - 1 where id = ?').run(showId);
  db.exec('commit');
} catch (error) {
  db.exec('rollback');
  throw error;
}
```

@rule What a transaction promises
1. After `commit`, every change in it is saved. After `rollback`, or a crash before `commit`, none of them is.
2. Other connections don't see the changes before `commit`.
3. A failed statement doesn't close the transaction. It stays open until `commit` or `rollback`, so put `rollback` in `catch`.
4. It does **not** promise that nothing else changed between your read and your write.
@end

Point 4 is the one people miss. A transaction around Noor's read and write can still lose an update, depending on the database and its settings. You need one of the fixes below.

@walk sql Two transactions, one seat, in PostgreSQL
A and B are two connections to PostgreSQL, a database that runs as a server of its own, with its normal settings. A **connection** is one open line from your program to the database.
== code
-- A (Noor)
begin;
select seats_left from shows where id = 7;
update shows set seats_left = 0 where id = 7;
commit;
-- B (Kai) runs the same four statements
== step 2
| seats_left (saved) = 1
| A = open
| B = open
Both requests open a transaction. Neither blocks the other.
== step 3
| A read = 1
| B read = 1
Both select the row and get 1. Reading takes no lock here, so neither waits.
== step 4
| A wants = 0
A updates the row. The database locks that row for A until A ends.
== step 4
| B wants = 0
| ask: What happens to B's update now? :: it waits until A commits or rolls back | it fails at once | it overwrites A's change immediately
B tries to update the same row, so it has to wait for the lock.
== step 5
| seats_left (saved) = 0
| A = committed
A commits. B wakes and writes what it decided earlier, `seats_left = 0`. Both buyers are told yes.
@end

## Four ways to stop a lost update

**Let one statement do the read and the write.** Put the rule in `where`, and count the rows changed.

```js
const result = db
  .prepare('update shows set seats_left = seats_left - 1 where id = ? and seats_left > 0')
  .run(showId);
if (result.changes === 0) { /* sold out */ }
```

The database reads the current value while it holds the row. In PostgreSQL, a second update that had to wait checks its `where` again against the new row, finds `seats_left = 0` and changes nothing. The subtraction must be in the SQL: `set seats_left = ?` with a number your code worked out brings the bug back.

**Let a constraint refuse the second write.** "One booking per email per show" is `unique (show_id, email)`. No amount of overlap gets two such rows in.

**Check a version number.** A person may spend ten minutes editing a page, far too long to hold anything locked. Store a `version` column, send it with the page, and write only if it hasn't moved:

```sql
update pages set body = ?, version = version + 1 where id = ? and version = ?
```

If `changes` is 0, someone saved first. Reply `409` and let the person look at the new text. This is called **optimistic** locking: you don't stop others, you detect them.

**Lock the row when you read it.** PostgreSQL and MySQL have `select ... for update`. The row is locked from the read until your transaction ends, so a second `for update` on it waits and then sees the new value. It suits decisions too involved for one `where`. SQLite has no such clause; it lets only one connection write at a time.

@quiz Two editors open a recipe and both press Save, five minutes apart. The second save silently wipes the first. What fits best?
+ A version column checked in the `where` of the update | Right. The second save changes 0 rows, and you can tell that editor instead of losing work.
- Wrap each save in a transaction | Each save is already a single statement. The second one started long after the first committed, so there's no overlap for a transaction to handle.
- `select ... for update` when the page is opened, commit on save | A transaction would stay open for minutes, holding a lock and a connection while a person thinks.
- A `unique` constraint on the recipe's title | It stops two recipes with one title. It says nothing about two saves of one recipe.

@end

@web api The last seat
`POST /bookings` with `{"email"}` books one seat. It first asks `quote()` for the price, which takes a moment. Reply `201` when booked, `409` when sold out or when that email already has a booking. A refused request changes nothing. Five requests may arrive together.
== file server.js
import express from 'express';
import { db } from './db.js';
import { quote } from './quote.js';

const app = express();
app.use(express.json());

app.post('/bookings', async (req, res) => {
  const { email } = req.body;
  const { seats_left } = db.prepare('select seats_left from show').get();
  if (seats_left === 0) return res.status(409).json({ error: 'Sold out' });
  const cents = await quote();
  db.prepare('insert into bookings (email, cents) values (?, ?)').run(email, cents);
  db.prepare('update show set seats_left = ?').run(seats_left - 1);
  res.status(201).json({ cents });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table show (seats_left integer not null);
  create table bookings (id integer primary key, email text not null unique, cents integer not null);
  insert into show values (2);
`);
== lock quote.js
export const quote = () => new Promise((done) => setTimeout(() => done(900), 20));
== solve server.js
import express from 'express';
import { db } from './db.js';
import { quote } from './quote.js';

const app = express();
app.use(express.json());

app.post('/bookings', async (req, res) => {
  const { email } = req.body;
  const cents = await quote();

  db.exec('begin');
  try {
    const took = db.prepare('update show set seats_left = seats_left - 1 where seats_left > 0').run();
    if (took.changes === 0) {
      db.exec('rollback');
      return res.status(409).json({ error: 'Sold out' });
    }
    db.prepare('insert into bookings (email, cents) values (?, ?)').run(email, cents);
    db.exec('commit');
  } catch (error) {
    db.exec('rollback');
    if (!error.message.includes('UNIQUE constraint failed')) throw error;
    return res.status(409).json({ error: 'Already booked' });
  }
  res.status(201).json({ cents });
});

app.listen(3000);
== wrong server.js | opening the transaction first and awaiting inside it
import express from 'express';
import { db } from './db.js';
import { quote } from './quote.js';

const app = express();
app.use(express.json());

app.post('/bookings', async (req, res) => {
  const { email } = req.body;
  try {
    db.exec('begin');
    const took = db.prepare('update show set seats_left = seats_left - 1 where seats_left > 0').run();
    if (took.changes === 0) {
      db.exec('rollback');
      return res.status(409).json({ error: 'Sold out' });
    }
    const cents = await quote();
    db.prepare('insert into bookings (email, cents) values (?, ?)').run(email, cents);
    db.exec('commit');
    res.status(201).json({ cents });
  } catch (error) {
    db.exec('rollback');
    res.status(409).json({ error: 'Already booked' });
  }
});

app.listen(3000);
== wrong server.js | guarding the seat count but leaving the two writes outside a transaction
import express from 'express';
import { db } from './db.js';
import { quote } from './quote.js';

const app = express();
app.use(express.json());

app.post('/bookings', async (req, res) => {
  const { email } = req.body;
  const cents = await quote();
  const took = db.prepare('update show set seats_left = seats_left - 1 where seats_left > 0').run();
  if (took.changes === 0) return res.status(409).json({ error: 'Sold out' });
  try {
    db.prepare('insert into bookings (email, cents) values (?, ?)').run(email, cents);
  } catch {
    return res.status(409).json({ error: 'Already booked' });
  }
  res.status(201).json({ cents });
});

app.listen(3000);
== tests
const book = (email) => api.post('/bookings', { email });
const seats = () => db('select seats_left from show')[0].seats_left;
const rows = () => db('select count(*) as n from bookings')[0].n;
test('five buyers at once get exactly two seats', async () => {
  const replies = await Promise.all(['a', 'b', 'c', 'd', 'e'].map((n) => book(n + '@x.in')));
  expect(replies.map((r) => r.status).sort()).toEqual([201, 201, 409, 409, 409]);
  expect(seats()).toBe(0);
  expect(rows()).toBe(2);
});
test('two buyers at once both succeed', async () => {
  const replies = await Promise.all([book('a@x.in'), book('b@x.in')]);
  expect(replies.map((r) => r.status)).toEqual([201, 201]);
  expect(seats()).toBe(0);
});
test('a repeated email gets 409 and takes no seat', async () => {
  await book('a@x.in');
  expect((await book('a@x.in')).status).toBe(409);
  expect(seats()).toBe(1);
  expect(rows()).toBe(1);
});
== hint
Get the price before you touch the database. Then nothing between `begin` and `commit` needs `await`.
== hint
Replace the `select` and the later write with one `update ... set seats_left = seats_left - 1 where seats_left > 0`, and check `changes`.
== hint
The insert can fail on a repeated email after the seat is taken. A `rollback` gives the seat back.
== why
The guard stops overselling, and the transaction ties the seat to the booking. There is no `await` between `begin` and `commit`, so no other request can run in between.
@end

That last rule matters here because this server has **one** database connection, and a transaction belongs to a connection, not to a request. If you `await` after `begin`, another request's queries run on the same connection and join your transaction. Its `begin` fails with `cannot start a transaction within a transaction`, and your `rollback` can throw away its writes.

Even with a connection to yourself, don't wait for a payment service or an email inside a transaction. Your locks stay held the whole time, and everyone who needs those rows queues behind you. A `rollback` can't unsend the email either.

## Isolation levels

**Isolation** is how much overlapping transactions can see of each other. Stronger isolation rules out more surprises and makes the database refuse more work. These are PostgreSQL's levels.

| Level | A second read in the same transaction can show | On a clash of writes |
|---|---|---|
| Read Committed (the default) | newer rows that others have committed | the later update waits, then works on the new row |
| Repeatable Read | the same data as the first | the later transaction fails with error `40001` |
| Serializable | the same data, and the result is as if transactions had run one at a time | any that would break that fails with `40001` |

`40001` is a **serialization failure**: the database is saying that it can't fit your transaction in with the others. Nothing of it is saved. Roll back and run the **whole** transaction again, including the reads, because the values you decided on are out of date. The SQL course goes through each kind of surprise in detail.

## The pool

A server database such as PostgreSQL accepts connections over the network. Opening one takes several messages back and forth and a new process on the database's side, so you don't want one per request. You also can't share a single connection between requests, for the reason you just saw.

A **pool** keeps a few connections open and lends them out. This is how the `pg` package (node-postgres) does it. It isn't available in this workspace, so run it on your own machine.

```js
const client = await pool.connect();      // borrow one
try {
  await client.query('begin');
  await client.query('update shows set seats_left = seats_left - 1 where id = $1', [7]);
  await client.query('commit');
} catch (error) {
  await client.query('rollback');
  throw error;
} finally {
  client.release();                       // give it back, whatever happened
}
```

PostgreSQL writes its parameters as `$1`, `$2` instead of `?`.

@rule Using a pool
1. A single query on its own: `pool.query(...)`. It borrows, runs and returns a connection for you.
2. A transaction: borrow one client with `pool.connect()` and send **every** statement, from `begin` to `commit`, through that client. Two `pool.query` calls may use two different connections.
3. Release in `finally`, so that errors and early returns give the connection back.
4. The `pg` pool holds at most 10 connections by default. When all are lent out, `connect()` waits, and by default it waits with no time limit. Set `connectionTimeoutMillis` so you get an error instead.
@end

A connection that is never released is a **leak**. Ten leaks later the pool is empty, and every request that needs the database hangs. No error appears, because waiting is what the pool was asked to do.

@spot js After a few hours this server stops answering. Which line causes it?
== code
async function renameList(listId, userId, title) {
  const client = await pool.connect();  ~~ Borrowing is fine when every path gives it back.
  const found = await client.query('select owner from lists where id = $1', [listId]);  ~~ A parameterised read on the borrowed client.
  if (found.rows[0]?.owner !== userId) return false; //!!
  await client.query('update lists set title = $1 where id = $2', [title, listId]);
  client.release();  ~~ Correct for the happy path. It is skipped by the return above and by any thrown error.
  return true;
}
== why
The early `return` leaves with the client still borrowed. Each attempt to rename someone else's list costs one connection. Put everything after `connect()` in `try`, and `client.release()` in `finally`.
@end

@code js Build a small pool
`createPool(connections)` gets an array of connections. `connect()` returns a promise of one, waiting while all are borrowed, and the one who asked first is served first. `release(c)` gives it back. `use(work)` borrows one, returns what `await work(c)` returns, and always gives it back.
== starter
function createPool(connections) {
  const free = [...connections];
  return {
    async connect() {
      return free.pop();
    },
    release(c) {
      free.push(c);
    },
    async use(work) {
      const c = await this.connect();
      const result = await work(c);
      this.release(c);
      return result;
    },
  };
}
== solution
function createPool(connections) {
  const free = [...connections];
  const waiting = [];
  return {
    connect() {
      if (free.length > 0) return Promise.resolve(free.pop());
      return new Promise((resolve) => waiting.push(resolve));
    },
    release(c) {
      const next = waiting.shift();
      if (next) next(c);
      else free.push(c);
    },
    async use(work) {
      const c = await this.connect();
      try {
        return await work(c);
      } finally {
        this.release(c);
      }
    },
  };
}
== tests
const pool = createPool(["c1"]);
const got = [];
const first = await pool.connect();
pool.connect().then((c) => got.push("second:" + c));
pool.connect().then((c) => got.push("third:" + c));
await sleep(5);
check("nobody else gets one while it is borrowed", got, []);
pool.release(first);
await sleep(5);
check("the one who asked first is served first", got, ["second:c1"]);
pool.release("c1");
await sleep(5);
check("then the next one", got, ["second:c1", "third:c1"]);
const small = createPool(["c1"]);
check("use returns what the work returns", await small.use(async () => 42), 42);
let message = "";
try { await small.use(async () => { throw new Error("boom"); }); } catch (e) { message = e.message; }
check("the error still reaches the caller", message, "boom");
let again = "nothing";
small.connect().then((c) => (again = c));
await sleep(5);
check("after an error the connection is free again", again, "c1");
== wrong
function createPool(connections) {
  const free = [...connections];
  const waiting = [];
  return {
    connect() {
      if (free.length > 0) return Promise.resolve(free.pop());
      return new Promise((resolve) => waiting.push(resolve));
    },
    release(c) {
      const next = waiting.pop();
      if (next) next(c);
      else free.push(c);
    },
    async use(work) {
      const c = await this.connect();
      try {
        return await work(c);
      } finally {
        this.release(c);
      }
    },
  };
}
== hint
A waiting caller is a promise that hasn't been resolved yet. Keep each one's `resolve` function in an array.
== hint
`release` has two cases. If someone is waiting, hand them the connection directly. Otherwise put it in `free`.
== hint
In `use`, wrap the work in `try` and release in `finally`. Write `return await work(c)`, so the release happens after the work ends.
== why
Waiting callers are served from the front of the queue, so nobody is overtaken for ever. A real pool also opens connections as needed, drops broken ones and gives up waiting after a time limit.
@end

@code js Retry a transfer that lost the race
`inTransaction(pool, work, tries)` runs `work(client)` between `begin` and `commit` and returns its result. If anything, including `commit`, fails with `error.code === '40001'`, roll back and run the whole transaction again, at most `tries` attempts in total. Any other error rolls back and is thrown at once. Never keep a client you've finished with.
== starter
async function inTransaction(pool, work, tries) {
  const client = await pool.connect();
  await client.query("begin");
  const result = await work(client);
  await client.query("commit");
  client.release();
  return result;
}
== solution
async function inTransaction(pool, work, tries) {
  for (let attempt = 1; ; attempt++) {
    const client = await pool.connect();
    try {
      await client.query("begin");
      const result = await work(client);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback");
      if (error.code !== "40001" || attempt === tries) throw error;
    } finally {
      client.release();
    }
  }
}
== tests
function fakePool(commitFailures = 0) {
  const log = [];
  let held = 0, most = 0;
  return {
    log,
    held: () => held,
    most: () => most,
    async connect() {
      held++;
      most = Math.max(most, held);
      return {
        async query(sql) {
          const s = sql.trim().toLowerCase();
          log.push(s);
          if (s === "commit" && commitFailures-- > 0) throw Object.assign(new Error("could not serialize"), { code: "40001" });
        },
        release() { held--; },
      };
    },
  };
}
const clash = () => Object.assign(new Error("could not serialize"), { code: "40001" });

let pool = fakePool();
check("a clean run returns the result", await inTransaction(pool, async (c) => { await c.query("move"); return "moved"; }, 3), "moved");
check("begin, work, commit", pool.log, ["begin", "move", "commit"]);
check("the client is given back", pool.held(), 0);

pool = fakePool();
let runs = 0;
check("a clash in the work is retried", await inTransaction(pool, async (c) => { runs++; await c.query("move"); if (runs < 3) throw clash(); return runs; }, 5), 3);
check("each attempt is a whole new transaction", pool.log, ["begin", "move", "rollback", "begin", "move", "rollback", "begin", "move", "commit"]);
check("no client is left borrowed, and never two at once", [pool.held(), pool.most()], [0, 1]);

pool = fakePool(1);
runs = 0;
await inTransaction(pool, async () => { runs++; }, 3);
check("a clash at commit reruns the work", runs, 2);

pool = fakePool();
runs = 0;
let code = "";
try { await inTransaction(pool, async () => { runs++; throw clash(); }, 3); } catch (e) { code = e.code; }
check("after the last try the error is thrown", [code, runs, pool.held()], ["40001", 3, 0]);

pool = fakePool();
runs = 0;
let message = "";
try { await inTransaction(pool, async () => { runs++; throw new Error("no funds"); }, 3); } catch (e) { message = e.message; }
check("other errors are not retried", [message, runs], ["no funds", 1]);
check("other errors roll back and release", [pool.log, pool.held()], [["begin", "rollback"], 0]);
== wrong
async function inTransaction(pool, work, tries) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const result = await work(client);
    for (let attempt = 1; ; attempt++) {
      try {
        await client.query("commit");
        return result;
      } catch (error) {
        if (error.code !== "40001" || attempt === tries) throw error;
      }
    }
  } finally {
    client.release();
  }
}
== wrong
async function inTransaction(pool, work, tries) {
  for (let attempt = 1; ; attempt++) {
    const client = await pool.connect();
    try {
      await client.query("begin");
      const result = await work(client);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback");
      if (attempt === tries) throw error;
    } finally {
      client.release();
    }
  }
}
== hint
The loop goes around everything: borrowing, `begin`, the work and `commit`.
== hint
In `catch`, always roll back. Then throw if the code isn't `40001` or this was the last attempt. Otherwise let the loop go round.
== hint
`finally` runs on `return`, on `throw` and before the next round of the loop, so one `client.release()` there covers all three.
== why
Retrying only the `commit` would save decisions made from stale reads, and the transaction has already been refused anyway. Because `work` may run several times, it must not send emails or charge cards. Do those after `inTransaction` returns.
@end

@why Why the database does this part
Your code can't tell what other requests are doing, and with two copies of your server, neither one can see the other's variables. A lock or a queue in JavaScript only covers one process. Every write does pass through the database, so it's the one place that can put them in order.

It could put all transactions in a single line, which is correct and slow. Isolation levels let you choose how much it overlaps them, and what you're willing to check or retry in return.
@end

@ask
? Should I use Serializable for everything and stop worrying?
It's a sound choice for some apps, and you then have to retry `40001` on every transaction. Many apps stay on Read Committed and protect the few risky writes with a guarded update, a constraint or `for update`.
? How big should the pool be?
Small. Start with the default and measure. The database has its own limit on connections, shared by every copy of your server, so ten copies with a pool of 10 need 100.
? Does a transaction slow things down?
A short one costs very little. A long one is the problem, because it holds locks and a connection, so keep slow work outside.
@end

@card What is a lost update? :: Two requests read the same value, each writes a result based on it, and the second wipes out the first.
@card How do you take one from a stock count safely? :: One update that subtracts in SQL with the condition in <code>where</code>, then check the number of rows changed.
@card Why must a transaction on a pool use one client? :: A transaction belongs to a connection, and <code>pool.query</code> may use a different one each time.
@card What do you do on error 40001? :: Roll back and run the whole transaction again, reads included.
