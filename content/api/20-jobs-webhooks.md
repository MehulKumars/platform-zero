---
title: Jobs and queues
goal: Move slow work to a queue that survives crashes, and make running a job twice harmless.
min: 20
v: 2
needs: api/transactions-pools, js/async
---
A ticket shop saves your order, makes a PDF and emails it. The email service takes four seconds. You shouldn't have to.

@flow Waiting for somebody else's service
== between You | Ticket shop | Email service
== steps
1 > 2 buy a ticket
2 . saves the order
2 > 3 send this PDF
2 . waits four seconds
3 > 2 sent
2 > 1 done
@end

The obvious fix is to send the reply without waiting. Try to predict what that does.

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
== step 1 2 3 4
`sendTicket` is only described here. It will wait 20 ms before it prints.
== step 7
| out: order saved
`handleOrder` starts, and the order is logged.
== step 8
`sendTicket()` starts, reaches its `await` and hands back a promise. Nobody keeps the promise.
== step 9
| out: response sent
So the handler carries straight on.
== step 13
| out: email sent
20 ms later the rest of `sendTicket` runs, long after the reply has gone.
@end

## A job waits in a queue

A **job** is a piece of work written down to be done later. A **queue** is where jobs wait, and it can be an ordinary database table. A **worker** is a separate loop or process that takes a job, does it, and records what happened.

@flow Write it down, reply, do it later
== between You | Ticket shop | Jobs table | Worker
== steps
1 > 2 buy a ticket
2 > 3 insert: email this ticket
2 > 1 done
4 > 3 anything waiting?
3 > 4 email this ticket
4 . sends it, records `done`
@end

@word ~job, jobs :: A piece of work written down to be done later, such as "email this ticket".
@word ~queue, queues :: The place where jobs wait their turn, which can be a database table.
@word ~worker, workers :: A separate loop or process that takes jobs from a queue and does them.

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

## The life of a job

A job is a row, and one column, `state`, says where it is in its life.

@pic Four states
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="120" height="50" rx="10"/>
  <text x="70" y="50">queued</text>
  <rect class="main" x="190" y="20" width="120" height="50" rx="10"/>
  <text x="250" y="50">running</text>
  <rect class="good" x="340" y="20" width="110" height="50" rx="10"/>
  <text x="395" y="50">done</text>
  <path d="M130 37h48"/>
  <path class="solid" d="M178 29l12 8-12 8z"/>
  <path d="M310 45h18"/>
  <path class="solid" d="M328 37l12 8-12 8z"/>
  <path d="M250 70v34H70V84"/>
  <path class="solid" d="M62 84l8-14 8 14z"/>
  <text class="soft" x="160" y="126">failed: try later</text>
  <rect class="bad" x="190" y="134" width="120" height="46" rx="10"/>
  <text x="250" y="162">dead</text>
  <path d="M290 70v50"/>
  <path class="solid" d="M282 120l8 14 8-14z"/>
  <text class="soft start" x="318" y="120">failed too often</text>
</svg>
== alt
A job goes from queued to running, then to done. A failure sends it back to queued, and too many failures make it dead.
@end

### Waiting longer each time

Outside services often fail for a moment and then recover. Retrying at once, again and again, piles load on a service that's struggling. **Exponential backoff** waits twice as long each time.

@word ~backoff, exponential backoff :: Waiting longer after each failure, such as 1, 2, 4 then 8 seconds, before trying again.

@code js Retry with backoff
`retry(fn, { tries, delay, wait })` calls the async `fn` up to `tries` times. After a failure it awaits `wait(delay)`, then `wait(delay * 2)`, then `wait(delay * 4)`, and so on. It returns the first success, or throws the last error without a final wait.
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
A thousand jobs that failed together would also return together, so real queues add **jitter**: some randomness in each wait, for instance a random time between zero and the doubled value.
@end

A job that can never work, such as an email to a malformed address, mustn't retry forever. After a fixed number of attempts it's moved to `dead`, often called the **dead letter** list, and someone is told.

## Build the worker

Your worker runs one job at a time. The column `run_at` says not before when, and `attempts` counts the failures. `send` is given to you and returns a promise.

@anatomy js The query that picks the next job
db.prepare("select * from jobs where state = 'queued' and run_at <= ? order by id").get(now);
== part state = 'queued' :: Waiting | Not running, done or dead.
== part run_at <= ? :: Due | Its waiting time has passed.
== part order by id :: Oldest first | `.get` returns only the first row.
@end

@web api Work through the queue
`runOnce(now, send)` handles the oldest job that is `queued` with `run_at <= now`, and resolves to `false` if there's none, otherwise `true`. It awaits `send(payload)`. Success makes the job `done`. Failure adds 1 to `attempts` and saves the message in `last_error`. Below 3 attempts, the job stays `queued` with `run_at` set to `now` plus 1000 ms, then 2000 ms. At 3 it becomes `dead`.
== file worker.js
import { db } from './db.js';

export async function runOnce(now, send) {
  const job = db.prepare("select * from jobs where state = 'queued' order by id").get();
  if (!job) return false;
  send(job.payload);
  db.prepare("update jobs set state = 'done' where id = ?").run(job.id);
  return true;
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table jobs (
    id integer primary key,
    payload text not null,
    state text not null default 'queued',
    attempts integer not null default 0,
    run_at integer not null default 0,
    last_error text
  );
  insert into jobs (payload) values ('ticket for Asha'), ('ticket for Ben');
`);
== lock server.js
import express from 'express';
import './worker.js';

express().listen(3000);
== solve worker.js
import { db } from './db.js';

export async function runOnce(now, send) {
  const job = db.prepare("select * from jobs where state = 'queued' and run_at <= ? order by id").get(now);
  if (!job) return false;
  try {
    await send(job.payload);
    db.prepare("update jobs set state = 'done' where id = ?").run(job.id);
  } catch (error) {
    const attempts = job.attempts + 1;
    db.prepare('update jobs set attempts = ?, last_error = ?, state = ?, run_at = ? where id = ?').run(
      attempts,
      error.message,
      attempts >= 3 ? 'dead' : 'queued',
      now + 1000 * 2 ** (attempts - 1),
      job.id,
    );
  }
  return true;
}
== wrong worker.js | marking the job done without waiting to see whether sending worked
import { db } from './db.js';

export async function runOnce(now, send) {
  const job = db.prepare("select * from jobs where state = 'queued' and run_at <= ? order by id").get(now);
  if (!job) return false;
  send(job.payload).catch((error) => {
    db.prepare('update jobs set attempts = attempts + 1, last_error = ? where id = ?').run(error.message, job.id);
  });
  db.prepare("update jobs set state = 'done' where id = ?").run(job.id);
  return true;
}
== wrong worker.js | retrying for ever, with no dead state
import { db } from './db.js';

export async function runOnce(now, send) {
  const job = db.prepare("select * from jobs where state = 'queued' and run_at <= ? order by id").get(now);
  if (!job) return false;
  try {
    await send(job.payload);
    db.prepare("update jobs set state = 'done' where id = ?").run(job.id);
  } catch (error) {
    db.prepare('update jobs set attempts = attempts + 1, last_error = ?, run_at = ? where id = ?')
      .run(error.message, now + 1000 * 2 ** job.attempts, job.id);
  }
  return true;
}
== tests
const rows = () => db('select state, attempts, run_at, last_error from jobs order by id');
const ok = async () => {};
const fails = async () => { throw new Error('mail server busy'); };
const run = (now, send) => load('worker.js').runOnce(now, send);

test('a job that works is sent once and marked done', async () => {
  const sent = [];
  expect(await run(0, async (p) => sent.push(p))).toBe(true);
  expect(sent).toEqual(['ticket for Asha']);
  expect(rows().map((r) => r.state)).toEqual(['done', 'queued']);
});
test('a failed job waits a second before it is due again', async () => {
  await run(0, fails);
  expect(rows()[0]).toEqual({ state: 'queued', attempts: 1, run_at: 1000, last_error: 'mail server busy' });
  const sent = [];
  await run(500, async (p) => sent.push(p));
  expect(sent).toEqual(['ticket for Ben']);
  expect(await run(500, ok)).toBe(false);
});
test('the third failure makes it dead', async () => {
  db("delete from jobs where id = 2");
  await run(0, fails);
  await run(1000, fails);
  expect(rows()[0].run_at).toBe(3000);
  await run(3000, fails);
  expect(rows()[0]).toMatchObject({ state: 'dead', attempts: 3 });
  expect(await run(999999, ok)).toBe(false);
});
== hint
The query needs `run_at <= ?`, and `send` needs an `await` inside `try`.
== hint
In `catch`, work out `attempts = job.attempts + 1` first. The state and the next `run_at` both follow from it.
== why
Everything the worker knows is in the table. If the process restarts, the queued jobs are still there with their attempt counts.
@end

## When a worker goes quiet

The worker you wrote has a gap between sending and marking. Watch a process die inside it.

@walk text One ticket, sent twice
== step
| job = queued
| inbox = empty
The order's email is waiting.
== step
| job = running
Worker A claims it, with a time limit of 60 seconds. This limit is called a **lease**.
== step
| inbox = 1 ticket
A sends the email, and the mail service accepts it.
== step
| job = running
The server loses power before A can write `done`. From the table, nobody can tell whether the email went.
== step
| ask: 60 seconds pass. What should happen to the job? :: another worker takes it and sends again | it's marked done | it stays running for good
| job = running, lease over
Marking it done would lose emails from workers that died **before** sending. Leaving it would lose the job for good.
== step
| job = done
| inbox = 2 tickets
Worker B claims it, sends and records `done`. The customer got the ticket twice.
@end

Record first, and a crash loses the work: **at most once**. Record after, and a crash repeats it: **at least once**, which is what queues normally give you.

So write handlers that are idempotent. Set `status = 'paid'` rather than adding to a counter. Give the other service a key such as `ticket-for-order-812`, if it accepts one, so it can ignore the repeat.

@word ~lease, leases :: A claim on a job that runs out by itself, such as "worker A has it for 60 seconds".

### Two workers, one job

You'll run more than one worker. If each reads the job and then updates it, both can read `queued` before either writes: a lost update again.

@flow Read, then write, goes wrong
== between Worker A | Jobs table | Worker B
== steps
1 > 2 is there a queued job?
3 > 2 is there a queued job?
2 > 1 job 1
2 > 3 job 1
1 > 2 mark job 1 running
3 > 2 mark job 1 running
@end

The fix is one statement that finds and takes the job together: `update ... returning` changes a row and hands it back.

A slow worker is the other trap: its lease ends, another takes the job, and then the first wakes up. Each claim adds 1 to `attempts`, so an old claim carries an old number.

@web api Claim with a lease
`claim(now)` takes one job that is `queued` and due, or `running` with `lease_until <= now`. It sets it to `running`, adds 1 to `attempts`, leases it until `now + 60000`, and resolves to the row, or `undefined`. `finish(job)` marks it `done` only if nobody has claimed it since, and resolves to whether it did. This database is `async`, like one across a network, so other work runs between your queries.
== file queue.js
import { get, run } from './db.js';

export async function claim(now) {
  const job = await get("select * from jobs where state = 'queued' and run_at <= ? order by id", now);
  if (!job) return undefined;
  await run("update jobs set state = 'running', attempts = attempts + 1, lease_until = ? where id = ?", now + 60000, job.id);
  return { ...job, attempts: job.attempts + 1 };
}

export async function finish(job) {
  await run("update jobs set state = 'done' where id = ?", job.id);
  return true;
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table jobs (
    id integer primary key,
    state text not null default 'queued',
    attempts integer not null default 0,
    run_at integer not null default 0,
    lease_until integer not null default 0
  );
  insert into jobs (id) values (1), (2);
`);

// Each call waits a moment, as a trip to a database server would.
const trip = () => new Promise((done) => setTimeout(done, 5));
export const get = async (sql, ...params) => (await trip(), db.prepare(sql).get(...params));
export const run = async (sql, ...params) => (await trip(), db.prepare(sql).run(...params));
== lock server.js
import express from 'express';
import './queue.js';

express().listen(3000);
== solve queue.js
import { get, run } from './db.js';

export async function claim(now) {
  return get(
    `update jobs set state = 'running', attempts = attempts + 1, lease_until = ?
     where id = (
       select id from jobs
       where (state = 'queued' and run_at <= ?) or (state = 'running' and lease_until <= ?)
       order by id limit 1
     )
     returning *`,
    now + 60000,
    now,
    now,
  );
}

export async function finish(job) {
  const { changes } = await run(
    "update jobs set state = 'done' where id = ? and attempts = ? and state = 'running'",
    job.id,
    job.attempts,
  );
  return changes === 1;
}
== wrong queue.js | selecting first and updating second, so two workers take the same job
import { get, run } from './db.js';

export async function claim(now) {
  const job = await get("select * from jobs where (state = 'queued' and run_at <= ?) or (state = 'running' and lease_until <= ?) order by id", now, now);
  if (!job) return undefined;
  await run("update jobs set state = 'running', attempts = attempts + 1, lease_until = ? where id = ?", now + 60000, job.id);
  return { ...job, attempts: job.attempts + 1 };
}

export async function finish(job) {
  const { changes } = await run("update jobs set state = 'done' where id = ? and attempts = ? and state = 'running'", job.id, job.attempts);
  return changes === 1;
}
== wrong queue.js | letting a worker whose lease was taken over still finish the job
import { get, run } from './db.js';

export async function claim(now) {
  return get(
    "update jobs set state = 'running', attempts = attempts + 1, lease_until = ? where id = (select id from jobs where (state = 'queued' and run_at <= ?) or (state = 'running' and lease_until <= ?) order by id limit 1) returning *",
    now + 60000, now, now,
  );
}

export async function finish(job) {
  await run("update jobs set state = 'done' where id = ?", job.id);
  return true;
}
== wrong queue.js | never taking back a job whose worker died
import { get, run } from './db.js';

export async function claim(now) {
  return get(
    "update jobs set state = 'running', attempts = attempts + 1, lease_until = ? where id = (select id from jobs where state = 'queued' and run_at <= ? order by id limit 1) returning *",
    now + 60000, now,
  );
}

export async function finish(job) {
  const { changes } = await run("update jobs set state = 'done' where id = ? and attempts = ? and state = 'running'", job.id, job.attempts);
  return changes === 1;
}
== tests
const q = () => load('queue.js');

test('two workers at once get different jobs', async () => {
  const [a, b] = await Promise.all([q().claim(0), q().claim(0)]);
  expect([a.id, b.id].sort()).toEqual([1, 2]);
  expect(await q().claim(0)).toBeUndefined();
});
test('a job is taken back only after its lease ends', async () => {
  db('delete from jobs where id = 2');
  await q().claim(0);
  expect(await q().claim(59999)).toBeUndefined();
  expect(await q().claim(60000)).toMatchObject({ id: 1, attempts: 2 });
});
test('only the newest claim can finish the job', async () => {
  db('delete from jobs where id = 2');
  const slow = await q().claim(0);
  const fresh = await q().claim(70000);
  expect(await q().finish(slow)).toBe(false);
  expect(db('select state from jobs')[0].state).toBe('running');
  expect(await q().finish(fresh)).toBe(true);
  expect(db('select state from jobs')[0].state).toBe('done');
});
== hint
`update jobs set ... where id = (select id from jobs where ... limit 1) returning *` does the finding and the taking in one statement. Run it with `get`.
== hint
The inner `where` has two cases joined by `or`: queued and due, or running with an expired lease.
== hint
`finish` needs `and attempts = ?` in its `where`. `changes` tells you whether a row matched.
== why
SQLite runs one write at a time, so the second `update` sees the first one's change. PostgreSQL lets many run at once, and there you add `for update skip locked` to the inner `select`, so each worker passes over rows that another is taking.
@end

## Getting the job into the queue

The order and the job are two writes, and a crash can fall between those too.

@pic One transaction holds both rows
<svg viewBox="0 0 460 170">
  <rect class="dash" x="10" y="10" width="440" height="100" rx="12"/>
  <text class="soft" x="230" y="34">one transaction</text>
  <rect class="box" x="30" y="48" width="190" height="46" rx="8"/>
  <text x="125" y="76">orders: order 812</text>
  <rect class="main" x="240" y="48" width="190" height="46" rx="8"/>
  <text x="335" y="76">outbox: email it</text>
  <path d="M335 94v34"/>
  <path class="solid" d="M327 128l8 12 8-12z"/>
  <text x="335" y="160">a worker reads it later</text>
</svg>
== alt
The order row and the email row are written in one transaction, and a worker reads the email row later.
@end

@quiz Your server saves an order, then crashes before it can queue the email. What prevents this?
- Queue the email first, then save the order | A crash in between now sends a ticket for an order that doesn't exist.
+ Save the order and an "email to send" row in one transaction, and let a worker read the rows | Right. Both are stored or neither is, and the worker finds the row after any restart.
- Put `try` and `catch` around both steps | A crashed process runs no `catch`.

@end

This is the **outbox pattern**. It works because both are rows in the same database. With a separate queue service, a small relay reads the outbox table and passes each row on, and it too may pass one twice.

@word ~outbox :: A table of things still to be sent, written in the same transaction as the change that caused them.

@deep Order, schedules and jitter
Jobs don't necessarily finish in the order they were added. If "account closed" must follow "account opened", check the current state inside the job.

Scheduled jobs can start twice, when two servers both run the 9:00 timer. Give the run a name such as `daily-report:2026-03-02` in a column with a unique constraint, and only the first insert succeeds.

A thousand jobs that failed together would also return together, so real queues add **jitter**: some randomness in each wait.

SQLite runs one write at a time. PostgreSQL lets many run at once, and there you add `for update skip locked` to the inner `select`.
@end

@ask
? Which queue should I use?
Start with what you run already. With PostgreSQL, a library such as pg-boss keeps jobs in the database. BullMQ uses Redis. Cloud providers offer hosted queues.
? Why not `setTimeout` or an array in memory?
Both live in one process. A deploy or a crash empties them, and another server can't see them.
? An interviewer asks for "exactly once". What do you say?
A queue can't promise it for work outside the queue, such as an email. I take at least once and make the handler idempotent.
@end

@card What does "at least once" delivery ask of a handler? :: To be idempotent: a second run leaves things as one run would.
@card How does a worker take a job safely? :: One statement that finds and marks it, with a lease that runs out if the worker dies.
@card What is the outbox pattern? :: Save the data and the job in one transaction. A worker acts on the job afterwards.
@card What happens to a job that keeps failing? :: It waits longer after each try, and after a limit it's set aside for a person.
