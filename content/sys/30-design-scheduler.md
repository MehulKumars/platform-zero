---
title: Design: job scheduler
goal: Run jobs at set times, with each effect happening once, even when machines crash.
min: 40
needs: sys/consensus, sys/delivery, sys/queues
---
Small businesses use Marisol's service to schedule chores: "send my invoices on the 1st at 09:00", "back up the database every night". It runs on one server with `cron`, the Unix program that starts commands at set times. Last month that server was off from 08:50 to 09:40, and nobody's invoices went out.

You're asked to **design a scheduler that survives this.** Decide at each stage before you read the reasoning.

@quiz Marisol writes the first requirement: "every job runs exactly once, at exactly its time". What do you say?
- Agreed, a second server running the same `cron` file gives that | Then every job runs twice, once on each machine.
- Agreed, a lock in the database gives that | A lock can stop two machines starting together. It can't say whether a machine that died had already done the work.
+ We can promise that a job starts within a minute or so, that no run is forgotten, and that repeating a run does no extra harm | Right. "Exactly once" across machines and networks comes from starting at least once and making repeats harmless.
- We should promise nothing, since any machine can fail | Failure is why the promise has to be careful. It still has to be a promise.

@end

## The requirements and the size

Users create a job with a schedule, and they can see its past runs. A run starts within **60 seconds** of its time. A run is never lost without a record. Running the job's own code is done by **workers**, separate from whatever decides that it's time.

Assume 2 million jobs, each running once a day on average. That's about 23 runs a second. The average hides the problem: people like round times, so assume a fifth of all jobs are set for midnight.

@fill py 400,000 runs are due at 00:00 and the workers finish 200 a second. How many minutes until the last one is done, and how many workers-worth of speed would make it one minute?
== code
jobs = 2_000_000
at_midnight = jobs // [[5]]
speed = 200

seconds = at_midnight / [[speed]]
print(at_midnight)
print(round(seconds / 60), "minutes")
print(round(at_midnight / [[60]] / speed, 1), "times the speed")
== output
400000
33 minutes
33.3 times the speed
== why
33 minutes late breaks the 60 second promise. You could pay for 33 times the workers that sit idle the rest of the day, or you could **spread the load**: unless a user needs the exact time, pick a random or hashed offset within a window they accept, such as "some time between 00:00 and 01:00".
@end

## Finding what's due

Each job's row holds `next_run_at`. In memory, the natural structure for "what comes next" is a **heap**: it always gives you the smallest item first. In a database, an index on `next_run_at` does the same job.

@code py Pop everything that's due
`jobs` is a heap of `(next_at, job_id, every)`, times in seconds. `pop_due(jobs, now)` returns a list of `(scheduled_at, job_id)` for **every** run due at or before `now`, earliest first, and leaves each job in the heap with its next time. A job that missed several runs appears several times.
== starter
import heapq

def pop_due(jobs, now):
    due = []
    while jobs and jobs[0][0] <= now:
        next_at, job_id, every = heapq.heappop(jobs)
        due.append((next_at, job_id))
    return due
== solution
import heapq

def pop_due(jobs, now):
    due = []
    while jobs and jobs[0][0] <= now:
        next_at, job_id, every = heapq.heappop(jobs)
        due.append((next_at, job_id))
        heapq.heappush(jobs, (next_at + every, job_id, every))
    return due
== tests
import heapq
q = [(100, "a", 60), (130, "b", 1000)]
heapq.heapify(q)
check("nothing yet", pop_due(q, 99), [])
check("one is due, exactly now", pop_due(q, 100), [(100, "a")])
check("it was put back for 60 seconds later", sorted(q), [(130, "b", 1000), (160, "a", 60)])
check("missed runs are all reported, in time order", pop_due(q, 285), [(130, "b"), (160, "a"), (220, "a"), (280, "a")])
check("times don't drift when you're late", sorted(q)[0], (340, "a", 60))
== wrong
import heapq

def pop_due(jobs, now):
    due = []
    while jobs and jobs[0][0] <= now:
        next_at, job_id, every = heapq.heappop(jobs)
        due.append((next_at, job_id))
        heapq.heappush(jobs, (now + every, job_id, every))
    return due
== hint
After taking a job off the heap, push it back with its next time.
== hint
The next time comes from the **scheduled** time, not from `now`. Otherwise a job that runs 5 seconds late stays 5 seconds late for ever.
== why
Computing from the scheduled time keeps 09:00 at 09:00. It also hands you the list of missed runs after an outage, and what to do with them is a decision you'll make below.
@end

## More than one scheduler

One scheduler is one point of failure, so you run three. Now they mustn't all start the same run.

@spot sql Each scheduler runs this in a loop. Which line lets two of them start the same job?
== code
begin;  ~~ A transaction is needed. It doesn't do the whole job by itself.
select id, next_run_at from jobs where next_run_at <= now() and owner is null limit 10; --!!
update jobs set owner = 'sched-2' where id in (41, 57);  ~~ It writes what the line above found. By then another scheduler may have found the same rows.
commit;  ~~ Ends the transaction as it should.
== why
A plain `select` locks no rows. Under PostgreSQL's default level, two schedulers can both read the rows as unowned and both go on to start them.
@end

PostgreSQL has a locking clause made for tables used as queues. `for update` locks the rows you read, and `skip locked` passes over rows that someone else holds instead of waiting for them. Claim and mark in one statement:

```sql
update jobs set owner = 'sched-2', lease_until = now() + interval '60 seconds'
where id in (
  select id from jobs
  where next_run_at <= now() and (lease_until is null or lease_until < now())
  order by next_run_at
  limit 10
  for update skip locked)
returning id, next_run_at;
```

The other common design elects **one** leader with a consensus system, as you saw in the consensus lesson, and only the leader launches. Google's cron service works this way. It's one path to reason about, while the claiming design lets every instance share the work.

@why Why a claim expires
If `sched-2` claims a job and dies, a plain `owner` column keeps the job stuck for ever. A **lease** is a claim with an end time. The owner extends it with a **heartbeat**, a regular "still working". When the heartbeats stop, the lease runs out and someone else may take the job.

The price: "stopped sending heartbeats" isn't the same as "dead". A paused or cut-off worker can carry on while its successor starts. So each claim gets a higher **fencing token**, and whatever records the result refuses older ones.
@end

@code py A lease with a fencing token
A job is a dict `{"token": 0, "expires": 0, "done": False}`.
`claim(job, now, ttl)`: if the job isn't done and `now >= expires`, add 1 to the token, set `expires` to `now + ttl` and return the token. Otherwise `None`.
`heartbeat(job, token, now, ttl)`: if `token` is the current one and the lease hasn't expired, extend it from `now` and return `True`. Otherwise `False`.
`finish(job, token)`: if `token` is the current one and the job isn't done, mark it done and return `True`. Otherwise `False`.
== starter
def claim(job, now, ttl):
    job["token"] += 1
    return job["token"]

def heartbeat(job, token, now, ttl):
    job["expires"] = now + ttl
    return True

def finish(job, token):
    job["done"] = True
    return True
== solution
def claim(job, now, ttl):
    if job["done"] or now < job["expires"]:
        return None
    job["token"] += 1
    job["expires"] = now + ttl
    return job["token"]

def heartbeat(job, token, now, ttl):
    if token != job["token"] or now >= job["expires"]:
        return False
    job["expires"] = now + ttl
    return True

def finish(job, token):
    if job["done"] or token != job["token"]:
        return False
    job["done"] = True
    return True
== tests
j = {"token": 0, "expires": 0, "done": False}
check("first claim", claim(j, 100, 30), 1)
check("taken while the lease lasts", claim(j, 120, 30), None)
check("a heartbeat extends it", (heartbeat(j, 1, 125, 30), claim(j, 140, 30)), (True, None))
check("then the worker goes quiet and another claims", claim(j, 155, 30), 2)
check("the old worker's heartbeat is refused", heartbeat(j, 1, 160, 30), False)
check("and so is its result", finish(j, 1), False)
check("the new one finishes", finish(j, 2), True)
check("done jobs can't be claimed", claim(j, 999, 30), None)
k = {"token": 0, "expires": 0, "done": False}
claim(k, 0, 10)
check("too late to extend an expired lease", heartbeat(k, 1, 10, 10), False)
check("but a late result counts if nobody took over", finish(k, 1), True)
== wrong
def claim(job, now, ttl):
    if job["done"] or now < job["expires"]:
        return None
    job["token"] += 1
    job["expires"] = now + ttl
    return job["token"]

def heartbeat(job, token, now, ttl):
    if now >= job["expires"]:
        return False
    job["expires"] = now + ttl
    return True

def finish(job, token):
    if job["done"]:
        return False
    job["done"] = True
    return True
== hint
`claim` refuses in two cases: the job is done, or someone's lease is still running.
== hint
Both `heartbeat` and `finish` must compare the caller's token with the job's.
== why
The token stops the old worker overwriting your records. It can't stop it from having sent an email already. That protection has to be where the effect happens.
@end

## Repeats at the other end

So a run can start twice. Give every run a name that any scheduler would work out the same way: **the job's id plus its scheduled time**, such as `invoices-7@2026-03-01T09:00Z`. The code that does the work refuses a name it has already completed. The scheduled time matters: the current time would differ between the two attempts.

@web api One run, one send
A worker calls `POST /runs` with `{"job", "scheduled_at"}`, and the handler calls `send`. For each pair, send **once** successfully. Reply `200` with `{"ran": true}` when you sent it, `200` with `{"ran": false}` when it was already done, `409` while another request is sending it, and `502` when `send` throws. After a `502`, a later request must be able to try again.
== file server.js
import express from 'express';
import { db } from './db.js';
import { send } from './mail.js';

const app = express();
app.use(express.json());

app.post('/runs', async (req, res) => {
  const { job, scheduled_at } = req.body;
  await send(job, scheduled_at);
  res.json({ ran: true });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table runs (job text not null, scheduled_at text not null, state text not null,
                     primary key (job, scheduled_at));
`);
== lock mail.js
export const sent = [];
let flakyFailed = false;
export async function send(job, at) {
  await new Promise((done) => setTimeout(done, 20));
  if (job === 'flaky' && !flakyFailed) {
    flakyFailed = true;
    throw new Error('mail server unreachable');
  }
  sent.push(`${job}@${at}`);
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { send } from './mail.js';

const app = express();
app.use(express.json());

app.post('/runs', async (req, res) => {
  const { job, scheduled_at } = req.body;
  const claimed = db
    .prepare("insert or ignore into runs values (?, ?, 'running')")
    .run(job, scheduled_at);
  if (!claimed.changes) {
    const row = db.prepare('select state from runs where job = ? and scheduled_at = ?').get(job, scheduled_at);
    if (row.state === 'done') return res.json({ ran: false });
    return res.status(409).json({ error: 'Already running' });
  }
  try {
    await send(job, scheduled_at);
  } catch {
    db.prepare('delete from runs where job = ? and scheduled_at = ?').run(job, scheduled_at);
    return res.status(502).json({ error: 'Send failed' });
  }
  db.prepare("update runs set state = 'done' where job = ? and scheduled_at = ?").run(job, scheduled_at);
  res.json({ ran: true });
});

app.listen(3000);
== wrong server.js | looking first and recording after the send, so two requests both get through
import express from 'express';
import { db } from './db.js';
import { send } from './mail.js';

const app = express();
app.use(express.json());

app.post('/runs', async (req, res) => {
  const { job, scheduled_at } = req.body;
  const row = db.prepare('select state from runs where job = ? and scheduled_at = ?').get(job, scheduled_at);
  if (row) return res.json({ ran: false });
  try {
    await send(job, scheduled_at);
  } catch {
    return res.status(502).end();
  }
  db.prepare("insert or ignore into runs values (?, ?, 'done')").run(job, scheduled_at);
  res.json({ ran: true });
});

app.listen(3000);
== wrong server.js | recording first and keeping the record when the send fails
import express from 'express';
import { db } from './db.js';
import { send } from './mail.js';

const app = express();
app.use(express.json());

app.post('/runs', async (req, res) => {
  const { job, scheduled_at } = req.body;
  const claimed = db.prepare("insert or ignore into runs values (?, ?, 'running')").run(job, scheduled_at);
  if (!claimed.changes) {
    const row = db.prepare('select state from runs where job = ? and scheduled_at = ?').get(job, scheduled_at);
    if (row.state === 'done') return res.json({ ran: false });
    return res.status(409).end();
  }
  try {
    await send(job, scheduled_at);
  } catch {
    return res.status(502).end();
  }
  db.prepare("update runs set state = 'done' where job = ? and scheduled_at = ?").run(job, scheduled_at);
  res.json({ ran: true });
});

app.listen(3000);
== tests
const run = (job, at = '2026-03-01T09:00Z') => api.post('/runs', { job, scheduled_at: at });
const sent = () => load('mail.js').sent;
test('a run is sent', async () => {
  const r = await run('invoices');
  expect(r.status).toBe(200);
  expect(r.data).toEqual({ ran: true });
  expect(sent()).toHaveLength(1);
});
test('a repeat after it finished sends nothing', async () => {
  await run('invoices');
  const r = await run('invoices');
  expect(r.data).toEqual({ ran: false });
  expect(sent()).toHaveLength(1);
});
test('two requests at once send once', async () => {
  const replies = await Promise.all([run('invoices'), run('invoices')]);
  expect(replies.map((r) => r.status).sort()).toEqual([200, 409]);
  expect(sent()).toHaveLength(1);
});
test('the next scheduled time is a new run', async () => {
  await run('invoices');
  await run('invoices', '2026-04-01T09:00Z');
  expect(sent()).toHaveLength(2);
});
test('after a failed send, the run can be tried again', async () => {
  expect((await run('flaky')).status).toBe(502);
  const r = await run('flaky');
  expect(r.data).toEqual({ ran: true });
  expect(sent()).toHaveLength(1);
});
== hint
Insert the row **before** sending. The primary key lets only one request succeed.
== hint
If the insert changed nothing, read the row's state to choose between `{ran: false}` and `409`.
== hint
When `send` throws, delete the row you inserted, so that the run is free again.
== why
Inserting first closes the gap between looking and acting. One gap remains: if the process dies during `send`, the row stays `running` and nobody knows whether the mail left. A real service gives the row a lease and passes the run's name to the mail provider as an idempotency key.
@end

## Skip it or run it

When in doubt, you can risk doing a run twice or risk not doing it. Google's cron service prefers skipping, "as much as the infrastructure allows", because a missed run is usually easier to put right than a doubled one. That's a default, and each job can differ.

@sort For each job, which mistake is the safer one?
== buckets
Rather skip than repeat
Rather repeat than skip
== items
1 Send the monthly newsletter | A second copy reaches every reader and can't be taken back. A late or missed one can be sent by hand.
1 Charge every subscriber for the month, on a system with no idempotency | Money taken twice is far worse than money taken late.
2 Delete temporary files older than a week | Deleting what's already gone changes nothing.
2 Renew a security certificate that expires in ten days | Renewing twice does no harm. Never renewing takes the site down.
== why
Idempotent jobs can be repeated freely, so retry them until they succeed. For the others, make them idempotent if you can, and if you can't, choose to skip and alert a person.
@end

## After an outage

The scheduler was down for three hours. An every-minute job now has 180 missed runs.

@code py Decide what to catch up
`to_run(times, now, policy, grace)` gets scheduled times in order, all due. A run is **late** if it's more than `grace` seconds behind `now`. Runs that aren't late always run. Of the late ones, `"all"` runs every one, `"latest"` only the newest late one, and `"skip"` none. Return the chosen times in order.
== starter
def to_run(times, now, policy, grace):
    return times
== solution
def to_run(times, now, policy, grace):
    late = [t for t in times if now - t > grace]
    on_time = [t for t in times if now - t <= grace]
    if policy == "latest":
        late = late[-1:]
    elif policy == "skip":
        late = []
    return late + on_time
== tests
times = [0, 60, 120, 180, 240]
check("all", to_run(times, 250, "all", 30), [0, 60, 120, 180, 240])
check("latest late one, plus what's on time", to_run(times, 250, "latest", 30), [180, 240])
check("skip the late ones", to_run(times, 250, "skip", 30), [240])
check("exactly at the grace limit is on time", to_run([100], 130, "skip", 30), [100])
check("nothing late", to_run([100], 100, "latest", 30), [100])
check("everything late", to_run([0, 60], 1000, "latest", 30), [60])
== wrong
def to_run(times, now, policy, grace):
    if policy == "all":
        return times
    if policy == "latest":
        return times[-1:]
    return [t for t in times if now - t <= grace]
== hint
Split the list into late and on time first. The policy only changes the late part.
== why
"Latest" suits a job that rebuilds a report: one fresh run covers all the missed ones. "All" suits a job that bills each hour separately. "Skip" suits a reminder that's useless once its moment has passed.
@end

@quiz A user in Madrid sets "every day at 02:30". Clocks there jump from 02:00 to 03:00 one night in spring, and go back from 03:00 to 02:00 one night in autumn. What should the design do?
- Store the next run in UTC once and add 24 hours each time | It stays right until the clocks change, then runs at 01:30 or 03:30 local time for months.
+ Store the local time and the time zone, work out each next UTC time from them, and decide what happens to a time that is missing or doubled | Right. In spring 02:30 doesn't exist and in autumn it happens twice. Debian's cron, for example, runs the skipped job soon after the jump and doesn't repeat it in autumn.
- Refuse any time between 02:00 and 03:00 | Other zones change at other hours, and users have reasons for their times.
- Nothing, since servers run on UTC | UTC has no jumps, but the user asked for a Madrid time.

@end

## The crash in the middle

@walk text The scheduler dies between launching a run and recording it
The job is `invoices-7`, due at 09:00.
== step
| row Schedulers: sched-1 | sched-2
| job = next_run_at 09:00, unowned
At 09:00 both look for due rows. `sched-1` locks the row first, and `sched-2` skips it.
== step
| job = owner sched-1, lease until 09:01
`sched-1` commits its claim with a 60 second lease.
== step
| row Queue: invoices-7@09:00
It puts the run on the queue, named by job and scheduled time.
== step
| row Schedulers: sched-2
| ask: sched-1 dies now, before moving next_run_at to next month. What happens at 09:01? :: sched-2 finds an expired lease and launches the run again | nothing, the job is lost | the queue notices and cancels it
The process is gone. The row still says 09:00 and shows an owner.
== step
| job = owner sched-2, lease until 09:02
| row Queue: invoices-7@09:00 | invoices-7@09:00
The lease expires. `sched-2` claims the row and launches it, under the **same name**.
== step
| row Queue: empty
| runs table = invoices-7@09:00 done
A worker takes the first message, inserts the name and sends. The second message meets the existing name and does nothing.
== step
| job = next_run_at 1st of next month, unowned
`sched-2` moves the schedule on. The invoices went out once, after a minute of confusion.
@end

@open Write the design for Marisol: the parts, what's stored, how a run travels, and what you do about outages, midnight and jobs that keep failing.
== model
**Data:** a `jobs` table (schedule, time zone, next run in UTC, policy for late and repeated runs, lease) in a replicated database, and a `runs` table keyed by job and scheduled time with its state and attempts.

**Path:** three schedulers claim due rows with `for update skip locked`, put a message per run on a queue, then move `next_run_at` on. Workers take messages, record the run name, do the work under a lease with heartbeats, and record the result.

**Failures:** a dead scheduler's claims expire. A dead worker's message comes back, so jobs must tolerate repeats, or be marked "skip rather than repeat". Failed runs are retried with growing delays, then go to a dead letter queue with an alert, and the user sees the failure.

**Load:** midnight jobs are spread across a window, and the queue absorbs the rest. **Watching:** alert on the age of the oldest due run, which catches a stuck scheduler.

**Weakest point:** the single database. Without it nothing is scheduled, so it has a standby in another zone, and I'd rehearse the switch.
== rubric
- Says how two schedulers are stopped from launching one run, and why that isn't enough by itself
- Names each run by job and scheduled time
- Chooses a policy for missed runs and for doubtful ones
- Deals with the midnight spike
- Has retries, a dead letter place and an alert
- Names a weakest point
@end

@deep Why Google's cron records launches before making them
Google's cron runs several copies, one of them leader, kept in step with Paxos, a consensus protocol. Before launching, the leader records the intention with a majority, and after the launch it records that too. A new leader can see which launches were started and left unfinished. Launch names include the scheduled time, so it can look them up in the system that runs them instead of launching blind.

The same service lets a schedule use `?` to mean "any value will do", such as any minute of the hour. The service then picks one from a hash of the job's settings, which spreads the load.
@end

@ask
? Why separate the scheduler from the workers?
A job may take an hour. If the thing that watches the clock also did the work, one slow job would make everything after it late.
? Can't the queue just deliver the message at the right time?
Some queues can delay a message, usually up to a limit. A schedule that repeats for years, can be edited and must be listed for the user still wants a table.
? What if a job always crashes?
Cap the attempts, wait longer between them, then stop and tell the owner. An endless retry wastes workers and hides the failure.
@end

@card What names a run so that repeats can be refused? :: The job's id with its scheduled time.
@card Why does a claim on a job expire? :: So that a dead owner's job can be taken over. The old owner may still be alive, so results are fenced.
@card Why compute the next run from the scheduled time? :: Computing from "now" lets lateness add up, so the job drifts.
@card What does Google's cron prefer when unsure? :: To skip a launch rather than risk doing it twice.
