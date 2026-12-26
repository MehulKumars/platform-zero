---
title: Transactions and pools
goal: Keep writes of several steps correct when requests overlap, and share database connections safely.
min: 20
v: 2
needs: api/sql-from-code
---
One seat is left for tonight's show. Noor and Kai press **Book** at almost the same moment. The server reads the number of seats, waits for the payment service, then writes the new number.

@flow Two requests, one seat
== between Noor | Server and database | Kai
== steps
1 > 2 book
2 . reads 1 seat, waits
3 > 2 book
2 . reads 1 seat, waits
2 > 1 you got it
2 > 3 you got it
@end

Here is that server in a few lines. `seats` stands for the number in the database, and `wait(10)` for the payment service.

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

A counter that says 0 looks fine, and two people hold a ticket for one seat. This lesson is about making the database stop that.

## All of it or none of it

Booking a seat takes two writes: add a row to `bookings`, and take one from `seats_left`. If the second one fails, the first must not stay.

A **transaction** groups statements so that the database treats them as one change. `begin` opens it, `commit` keeps everything since `begin`, and `rollback` throws all of it away.

@word ~transaction, transactions :: Several statements that are saved together or not at all, such as taking a seat and recording who took it.

@walk js A booking that fails halfway
== code
db.exec('begin');
try {
  takeSeat(showId);
  addBooking(email);
  db.exec('commit');
} catch (error) {
  db.exec('rollback');
  throw error;
}
== step 1
| seats_left (saved) = 1
| bookings (saved) = none
The transaction opens.
== step 3
| seats_left (in this transaction) = 0
The seat is taken, but only inside the transaction.
== step 4
| ask: This email already has a booking, so the insert fails. What happens to the seat? :: nothing yet, until the code commits or rolls back | it is given back at once | it is saved
| error = UNIQUE constraint failed
The insert throws. A failed statement doesn't end the transaction.
== step 7
| seats_left (in this transaction) gone
| seats_left (saved) = 1
`rollback` throws away everything since `begin`. The seat is free again.
@end

@rule What a transaction promises
1. After `commit`, every change in it is saved. After `rollback`, or a crash before `commit`, none of them is.
2. Other connections don't see the changes before `commit`.
3. A failed statement may leave it open. Always put `rollback` in `catch`.
4. It does **not** promise that nothing else changed between your read and your write.
@end

A **connection** here is one open line from a program to the database. Point 4 is the one people miss, and the next part shows it.

## A transaction isn't enough

This is Noor and Kai again, each with a transaction of their own, on PostgreSQL with its normal settings. PostgreSQL is a database that runs as a server of its own.

While a transaction changes a row, the database **locks** it: others who want to change that row wait.

@word ~lock, locks, locked :: A hold on a row or table that makes others wait until its owner is done.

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

Both reads happened before either write. The two requests read the same value, each worked out a new one from it, and one write covered the other. This is a **lost update**.

### Let one statement read and write

@anatomy sql The rule travels with the write
update shows set seats_left = seats_left - 1 where id = 7 and seats_left > 0;
== part seats_left - 1 :: Subtract in SQL | The database works it out from the value it has now.
== part seats_left > 0 :: The rule | No seat left means no row is changed.
@end

0 rows changed means sold out. In Node, that's `result.changes`.

The database reads the current value while it holds the row. The subtraction must be in the SQL: `set seats_left = ?` with a number your code worked out brings the bug back.

### Three other fixes

| Fix | How | Fits |
|---|---|---|
| A constraint | `unique (show_id, email)` | "one of these per person" |
| A version column | `... where id = ? and version = ?` | a person editing for minutes |
| `select ... for update` | locks the row as you read it | a decision too big for one `where` |

With a version column, each save also adds 1 to it. A save that changes 0 rows means someone else got there first, so reply `409`. This is **optimistic** locking: you detect others and don't stop them.

SQLite has no `for update`. It lets only one connection write at a time.

@quiz Two editors open a recipe and both press Save, five minutes apart. The second save silently wipes the first. What fits best?
+ A version column checked in the `where` of the update | Right. The second save changes 0 rows, and you can tell that editor instead of losing work.
- Wrap each save in a transaction | Each save is already a single statement. The second one started long after the first committed, so there's no overlap for a transaction to handle.
- `select ... for update` when the page is opened, commit on save | A transaction would stay open for minutes, holding a lock and a connection while a person thinks.
- A `unique` constraint on the recipe's title | It stops two recipes with one title. It says nothing about two saves of one recipe.

@end

## One connection, shared by everyone

The workspace's server has **one** connection, and a transaction belongs to a connection, not to a request. Watch what an `await` inside it does.

@flow An await lets another request in
== between Request A | The one connection | Request B
== steps
1 > 2 begin
1 . await the price
3 > 2 begin
2 > 3 error: already in a transaction
3 > 2 rollback
2 . A's work is thrown away
@end

So with a shared connection, finish slow work first, then run `begin` to `commit` without any `await` between them. Then nothing else can run in the middle.

Even with a connection to yourself, don't wait for a payment or an email inside a transaction. Your locks stay held all that time. A `rollback` can't unsend the email either.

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

## Borrow and give back

Opening a connection to a server database takes several messages and a new process on the database's side. So you don't open one per request, and requests can't safely share one.

A **pool** keeps a few connections open and lends them out.

@word ~pool, pools :: A set of open database connections that requests borrow and give back.

@anatomy js The pg package, on your own machine
const client = await pool.connect();
await client.query('begin');
client.release();
== part connect() :: Borrow | Waits while all are lent out.
== part client.query :: Same line | Every statement of a transaction goes through this one.
== part release() :: Give back | Belongs in <code>finally</code>.
@end

A single query on its own can use `pool.query(...)`, which borrows and returns for you. A transaction can't: two `pool.query` calls may use two different connections.

The `pg` pool holds at most 10 by default. When all are out, `connect()` waits with no time limit unless you set `connectionTimeoutMillis`.

A connection that's never released is a **leak**. Ten leaks later, every request that needs the database hangs, with no error.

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

## When the database says try again

**Isolation** is how much overlapping transactions can see of each other. Stronger isolation rules out more surprises and makes the database refuse more work. These are PostgreSQL's levels.

| Level | When two of them clash |
|---|---|
| Read Committed (the default) | the later update waits, then works on the new row |
| Repeatable Read | reads stay as they first were, and the later writer fails |
| Serializable | the result is as if they ran one at a time, or one fails |

A failure of this kind has the code `40001`, a **serialization failure**. Nothing of that transaction is saved. Roll back and run the **whole** transaction again, reads included, because what you decided on is out of date.

The last task has less help. Write that retry, with a pool.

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
? An interviewer asks how you'd stop two people buying the last item. What do I say?
Name the lost update, then the guarded update: subtract in SQL with the condition in <code>where</code>, and check the rows changed. Mention constraints and version columns, and say that a transaction alone may not be enough.
@end

@card What is a lost update? :: Two requests read the same value, each writes a result based on it, and one write wipes out the other.
@card How do you take one from a stock count safely? :: One update that subtracts in SQL with the condition in <code>where</code>, then check the number of rows changed.
@card Why must a transaction on a pool use one client? :: A transaction belongs to a connection, and <code>pool.query</code> may use a different one each time.
@card What do you do on error 40001? :: Roll back and run the whole transaction again, reads included.
