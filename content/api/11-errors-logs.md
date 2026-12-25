---
title: Errors, logs and staying up
goal: Answer failures clearly, find their cause afterwards, and stop without dropping work.
min: 30
needs: api/express, api/structure
---
A support team gets one message: "it didn't work at about three". The server log says `Error` forty times. What would you want written down?

You can't pause a server yesterday afternoon and look at its variables. Whatever you'll need to know later, the program has to record while it runs.

## Two kinds of failure

An **expected** error is part of normal life: a missing record, bad input, a sold-out item. An **unexpected** one is a bug or a broken dependency, meaning something your server relies on, such as its database. The first gets a clear 4xx reply. The second gets a plain 500, with the details kept for you.

@sort Which kind is it?
== buckets
Expected
Unexpected
== items
1 The voucher code has already been used | A rule said no. Tell the caller.
2 Reading a property of undefined in the pricing code | A bug. You need the stack trace.
1 The request body isn't valid JSON | The caller's mistake, so 400.
2 The database's disk is full | Nothing the caller can fix.
1 No order has the id 9999 | 404 is a normal answer.
== why
Expected errors shouldn't wake anyone up. If they're logged like bugs, the real bugs get lost among them.
@end

## Logs you can search

A **log** is a record of one thing that happened, written as the program runs. A **structured log** is one JSON object per line, so tools can filter by field: every line with `status` 500, or every line for one user.

A **request id** is a random string made for each request, written on each of its log lines and sent back in a response header. It ties a user's report to those lines. When your server calls another service, send the id along, usually in an `x-request-id` header, and have that service log it too. An id used this way is called a **correlation id**.

@rule What goes into a log
1. Each line has a time, a level, a message or event name, and the request id.
2. Levels say how much it matters. `error`: something failed and someone should look. `warn`: odd, but handled. `info`: normal events worth keeping, such as one line per request. `debug`: detail you switch on while hunting a fault.
3. Never write passwords, session ids, tokens, API keys or card numbers. Don't log whole requests or whole user records, because those contain them. Choose the fields, or replace the sensitive ones, which is called **redaction**.
4. Log an unexpected error once, with its stack trace, at the place that handles it.
5. Don't catch an error and do nothing. Handle it, or let it reach the handler that logs it.
@end

@web api One handler, one trail
Give every request an id (`randomUUID`), in an `x-request-id` header. When it finishes, log one JSON line with `requestId`, `method`, `path`, `status` and `ms`. Errors reply `{error, requestId}`: an `AppError` keeps its status and message, other 4xx errors keep their status, the rest are `500` with `"Something went wrong"`. For each 500, also log a JSON line with its `requestId` and `stack`.
== file server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { AppError } from './errors.js';
import { findOrder } from './orders.js';

const app = express();
app.use(express.json());

app.get('/orders/:id', async (req, res) => {
  res.json(await findOrder(req.params.id));
});

app.listen(3000);
== lock errors.js
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
== lock orders.js
import { AppError } from './errors.js';

export async function findOrder(id) {
  if (id === '13') throw new Error('connect ECONNREFUSED db-primary:5432');
  if (id !== '1') throw new AppError(404, 'No such order');
  return { id: 1, total: 4200 };
}
== solve server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { AppError } from './errors.js';
import { findOrder } from './orders.js';

const app = express();

app.use((req, res, next) => {
  const started = Date.now();
  req.id = randomUUID();
  res.set('x-request-id', req.id);
  res.on('finish', () => {
    console.log(JSON.stringify({ requestId: req.id, method: req.method, path: req.originalUrl, status: res.statusCode, ms: Date.now() - started }));
  });
  next();
});

app.use(express.json());

app.get('/orders/:id', async (req, res) => {
  res.json(await findOrder(req.params.id));
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(JSON.stringify({ requestId: req.id, stack: err.stack }));
  const message = err instanceof AppError ? err.message : status === 500 ? 'Something went wrong' : 'Bad request';
  res.status(status).json({ error: message, requestId: req.id });
});

app.listen(3000);
== wrong server.js | sending err.message for every error, which shows callers the database address
import express from 'express';
import { randomUUID } from 'node:crypto';
import { findOrder } from './orders.js';

const app = express();

app.use((req, res, next) => {
  req.id = randomUUID();
  res.set('x-request-id', req.id);
  res.on('finish', () => console.log(JSON.stringify({ requestId: req.id, method: req.method, path: req.originalUrl, status: res.statusCode, ms: 0 })));
  next();
});
app.use(express.json());
app.get('/orders/:id', async (req, res) => res.json(await findOrder(req.params.id)));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status ?? 500).json({ error: err.message, requestId: req.id });
});

app.listen(3000);
== tests
const lines = () => logs().flatMap((t) => { try { const o = JSON.parse(t); return o.requestId ? [o] : []; } catch { return []; } });
test('each request has its own id and one log line', async () => {
  const a = await api.get('/orders/1');
  const b = await api.get('/orders/1');
  expect(a.headers['x-request-id']).toBeTruthy();
  expect(a.headers['x-request-id']).not.toBe(b.headers['x-request-id']);
  const line = lines().find((l) => l.requestId === a.headers['x-request-id']);
  expect(line).toMatchObject({ method: 'GET', path: '/orders/1', status: 200 });
  expect(typeof line.ms).toBe('number');
});
test('an expected error keeps its status and message', async () => {
  const r = await api.get('/orders/7');
  expect(r.status).toBe(404);
  expect(r.data).toEqual({ error: 'No such order', requestId: r.headers['x-request-id'] });
});
test('a broken body is still a 400', async () => {
  const r = await api.post('/orders/1', '{bad', { 'content-type': 'application/json' });
  expect(r.status).toBe(400);
});
test('a bug gets a safe 500', async () => {
  const r = await api.get('/orders/13');
  expect(r.status).toBe(500);
  expect(r.data.error).toBe('Something went wrong');
  expect(r.text).not.toContain('5432');
});
test('the stack is logged under the request id', async () => {
  const r = await api.get('/orders/13');
  expect(lines().some((l) => l.requestId === r.headers['x-request-id'] && String(l.stack).includes('ECONNREFUSED'))).toBe(true);
});
== hint
The first middleware makes the id, sets the header and listens with `res.on('finish', ...)`. Register it before everything else.
== hint
The error handler has four arguments and goes last. `express.json()` gives its errors a `status` of 400.
== why
Now the user can quote an id, and you can find that exact request and its stack. The `finish` event fires when the reply has been sent, so one middleware records the true status of every request, including the ones that failed.
@end

@quiz Which log line helps most when a customer reports a failed payment?
- `Error in payment` | Which payment, for whom, and what failed?
+ `{"level":"error","requestId":"b41c","path":"/payments","status":502,"cause":"bank timeout"}` | Right. It can be found by id and says what broke.
- `{"level":"info","body":{"card":"4111111111111111","cvv":"123"}}` | Card data must never be written to a log. It also doesn't say that anything failed.
- `{"level":"error","message":"Something went wrong"}` | That's the right text for the customer's screen. The log is where the detail belongs.

@end

## Metrics and traces

Logs answer "what happened to this request". Two other questions need other tools, and the three together are often called the three **signals**.

| Signal | What it is | Answers |
|---|---|---|
| Logs | records of single events | What happened to order 812? |
| Metrics | numbers counted or timed over a period | How many requests are failing right now? |
| Traces | the path of one request, as timed steps | Which of the six things we did was slow? |

Each timed step in a trace is a **span**: "database query, 12 ms". A span knows which span it happened inside, so a tool can draw the whole request as bars, across several services. OpenTelemetry is the common open standard for producing all three.

For a web service, start with three metrics per endpoint: request **rate**, **errors**, and **duration**.

@walk text From "it failed" to the slow step
A customer sends a screenshot showing an error with the id `b41c`.
== step
| clue = request id b41c
The id is the way in. Without it you'd be guessing by the time of day.
== step
| log = POST /checkout, status 504, ms 5004, requestId b41c
Searching the logs for `b41c` finds the request. It ran for five seconds and ended in 504, a gateway timeout.
== step
| row trace b41c: check cart 8 ms | save order 15 ms | call bank 4980 ms
| ask: Where is the time going? :: waiting for the bank | saving the order | checking the cart
The trace for the same id shows its spans.
== step
| metric = /checkout errors 0.1% before 14:50, 9% since
Now ask whether this is one unlucky customer. The error metric shows a jump, so many people are affected.
== step
| cause = the bank's replies slowed at 14:50
You know which dependency, since when, and how widely. That took three lookups and no new code.
@end

## Averages hide the slow ones

Nineteen requests take 100 ms and one takes 8 seconds. The average is 495 ms, a time that no request took. The **95th percentile**, written p95, is a time that 95% of requests are at or under. With p50 (the middle one), p95 and p99 you see both the usual experience and the bad one.

@code js Work out a percentile
Use the **nearest rank** method: sort the times from small to large, take `p / 100 × count`, round **up**, and that's the position, counting from 1. Return `null` for an empty list, and leave the input as it was.
== starter
function percentile(times, p) {
  let sum = 0;
  for (const t of times) sum += t;
  return sum / times.length;
}
== solution
function percentile(times, p) {
  if (times.length === 0) return null;
  const sorted = [...times].sort((a, b) => a - b);
  const rank = Math.ceil((p * sorted.length) / 100);
  return sorted[Math.max(rank, 1) - 1];
}
== tests
const ten = [40, 10, 100, 20, 90, 30, 80, 50, 70, 60];
check("p50 of ten times", percentile(ten, 50), 50);
check("p95 of ten times", percentile(ten, 95), 100);
check("p90 of ten times", percentile(ten, 90), 90);
check("numbers are compared as numbers", percentile([9, 80, 700], 100), 700);
check("one time only", percentile([42], 99), 42);
check("p0 is the smallest", percentile(ten, 0), 10);
check("no times", percentile([], 95), null);
check("the input is not reordered", ten[0], 40);
const spiky = Array(99).fill(100).concat(8000);
check("one slow request in 100 doesn't move p95", percentile(spiky, 95), 100);
== wrong
function percentile(times, p) {
  if (times.length === 0) return null;
  const sorted = [...times].sort();
  return sorted[Math.max(Math.ceil((p * sorted.length) / 100), 1) - 1];
}
== wrong
function percentile(times, p) {
  if (times.length === 0) return null;
  const sorted = [...times].sort((a, b) => a - b);
  return sorted[Math.floor((p / 100) * (sorted.length - 1))];
}
== hint
Copy before sorting: `[...times]`. Give `sort` a comparing function, or it compares the numbers as text.
== hint
The rank counts from 1 and array positions count from 0, so subtract 1.
== hint
`p` of 0 gives rank 0. Use at least 1.
== why
`sort()` with no argument puts 100 before 20, because it compares text. The last check shows the other limit: a single bad request in a hundred is invisible at p95, so also watch p99 or the slowest.
@end

An **alert** is a message that calls a person. Alert on **symptoms** that users feel, such as "over 2% of checkouts are failing" or "p95 is above 2 seconds for ten minutes". High CPU with happy users can wait until morning.

## Don't wait forever, and retry with care

A call to another service can hang for minutes, and every waiting request holds memory and connections. Give each call a limit. `AbortSignal.timeout(ms)` makes a signal that cancels the call after that long.

@web api The slow supplier
`GET /stock/:sku` asks the supplier with a limit of 300 ms. Too slow gets `504`. Any other supplier failure gets `502`. Success replies with what it sent. Send the supplier an `x-request-id` header: the caller's own if it arrived with one, otherwise a new one, and put the same id on your reply.
== file server.js
import express from 'express';
import { getStock } from './supplier.js';

const app = express();

app.get('/stock/:sku', async (req, res) => {
  res.json(await getStock(req.params.sku));
});

app.listen(3000);
== lock supplier.js
export const sent = []; // the headers the supplier received

export function getStock(sku, { signal, headers = {} } = {}) {
  sent.push(headers);
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(() => {
      if (sku === 'broken') reject(new Error('supplier replied 500'));
      else resolve({ sku, left: 7 });
    }, sku === 'slow' ? 8000 : 20);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}
== solve server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { getStock } from './supplier.js';

const app = express();

app.get('/stock/:sku', async (req, res) => {
  const requestId = req.get('x-request-id') ?? randomUUID();
  res.set('x-request-id', requestId);
  try {
    res.json(await getStock(req.params.sku, {
      signal: AbortSignal.timeout(300),
      headers: { 'x-request-id': requestId },
    }));
  } catch (error) {
    console.error(JSON.stringify({ level: 'error', requestId, cause: error.message }));
    const status = error.name === 'TimeoutError' ? 504 : 502;
    res.status(status).json({ error: 'The supplier is not answering' });
  }
});

app.listen(3000);
== wrong server.js | calling every failure a timeout
import express from 'express';
import { randomUUID } from 'node:crypto';
import { getStock } from './supplier.js';

const app = express();

app.get('/stock/:sku', async (req, res) => {
  const requestId = req.get('x-request-id') ?? randomUUID();
  res.set('x-request-id', requestId);
  try {
    res.json(await getStock(req.params.sku, { signal: AbortSignal.timeout(300), headers: { 'x-request-id': requestId } }));
  } catch {
    res.status(504).json({ error: 'The supplier is not answering' });
  }
});

app.listen(3000);
== wrong server.js | making a new id for the outgoing call, so the two services' logs can't be matched
import express from 'express';
import { randomUUID } from 'node:crypto';
import { getStock } from './supplier.js';

const app = express();

app.get('/stock/:sku', async (req, res) => {
  res.set('x-request-id', req.get('x-request-id') ?? randomUUID());
  try {
    res.json(await getStock(req.params.sku, { signal: AbortSignal.timeout(300), headers: { 'x-request-id': randomUUID() } }));
  } catch (error) {
    res.status(error.name === 'TimeoutError' ? 504 : 502).json({ error: 'The supplier is not answering' });
  }
});

app.listen(3000);
== tests
test('a quick answer is passed on', async () => {
  expect((await api.get('/stock/tea')).data).toEqual({ sku: 'tea', left: 7 });
});
test('a slow supplier gets 504 without the long wait', async () => {
  const started = Date.now();
  expect((await api.get('/stock/slow')).status).toBe(504);
  expect(Date.now() - started).toBeLessThan(3000);
});
test('a failing supplier gets 502', async () => {
  expect((await api.get('/stock/broken')).status).toBe(502);
});
test('the supplier is told the same request id as the caller', async () => {
  const supplier = load('supplier.js');
  const mine = await api.get('/stock/tea', undefined, { 'x-request-id': 'abc-1' });
  expect(mine.headers['x-request-id']).toBe('abc-1');
  expect(supplier.sent.at(-1)['x-request-id']).toBe('abc-1');
  const fresh = await api.get('/stock/tea');
  expect(fresh.headers['x-request-id']).toBeTruthy();
  expect(supplier.sent.at(-1)['x-request-id']).toBe(fresh.headers['x-request-id']);
});
== hint
Pass `{ signal: AbortSignal.timeout(300) }` as the second argument, inside `try`.
== hint
A timed out signal rejects with an error whose `name` is `'TimeoutError'`.
== why
The caller gets an answer in a third of a second, and can show something useful or try later. The id travels with the outgoing call, so one search finds both sides.
@end

When a call fails you may be tempted to try again. After a timeout you **don't know** whether the other side did the work. Retrying is safe for an **idempotent** call, one where doing it twice has the same effect as once, such as a `GET`. Retrying a payment `POST` can charge twice, unless the other service accepts an idempotency key that lets it spot the repeat. Where you do retry, do it a few times, waiting longer each time.

## Health checks and stopping politely

A host asks your server questions over HTTP to decide what to do with it.

| Check | Question | If it fails | Should it test the database? |
|---|---|---|---|
| Liveness | Is this process working at all? | restart it | No. A database outage would restart every server, which fixes nothing. |
| Readiness | Can it take requests now? | stop sending it traffic | Yes, if requests can't be served without it. |

Hosts also stop your server on every deploy, usually by sending it the `SIGTERM` signal, a message from the operating system asking a program to end. A **graceful shutdown** stops taking new work, finishes what's in progress, closes the database and exits.

```js
const server = app.listen(3000);
process.on('SIGTERM', () => {
  server.close(() => { db.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref(); // don't wait forever
});
```

`server.close` stops accepting new connections and calls you back when the open requests are done. In this workspace no host sends the signal, but `process.emit('SIGTERM')` fires the handler.

@predict js A model of a shutdown. What does this print?
let stopping = false;
async function handle(name) {
  if (stopping) return console.log("refused " + name);
  await new Promise((done) => setTimeout(done, 10));
  console.log("finished " + name);
}
const first = handle("A");
stopping = true;
handle("B");
await first;
console.log("exit");
== options
refused B\nfinished A\nexit
finished A\nrefused B\nexit
refused A\nrefused B\nexit
== output
refused B
finished A
exit
== why
A was already in progress, so it completes. B arrives after the stop and is turned away. Only then does the program leave.
@end

@open Read these lines from one afternoon. Say what went wrong, what made it worse, and what you would change.
```text
14:00 info  deploy version=42 change="retry payment calls 3 times, timeout 2s"
14:05 info  metric /pay p95_ms=1900 errors=0.2%
14:20 warn  requestId=7f2 POST /pay attempt=1 cause="bank timeout"
14:20 warn  requestId=7f2 POST /pay attempt=2 cause="bank timeout"
14:20 info  requestId=7f2 POST /pay attempt=3 status=200 ms=4300
14:25 error requestId=9aa cause="health check: database slow" action="host restarted all servers"
14:26 info  metric /pay p95_ms=6100 errors=11%
14:31 info  support "I was charged three times"
```
== model
The bank became slow. Version 42 retried a payment `POST` after a timeout, but a timeout doesn't say whether the bank took the money, so one request could charge up to three times. Request `7f2` made three attempts, and that customer should be checked with the bank and refunded.

The retries also added load to a service that was already slow. Separately, the health check that triggers restarts tested the database, so a slow database restarted every server, cutting off requests in progress and probably adding errors.

Changes: roll back to 41. Retry payments only with an idempotency key the bank honours, and otherwise record the payment as unknown and check its state. Split liveness from readiness. Alert on `/pay` error rate and p95, which would have called someone before a customer did.
== rubric
- Says the retries caused the repeated charges, because a timeout doesn't mean nothing happened
- Proposes an idempotency key, or not retrying the payment and checking its state
- Says restarting all servers over a slow database made things worse, and separates liveness from readiness
- Says what to do now: roll back, and find and refund affected customers
- Names an alert on a symptom users feel
@end

@ask
? Should the server carry on after an unexpected error?
An error inside a request that your error handler catches is fine. After an uncaught exception outside any request, the program's state is unknown, so log it, exit, and let the host start a fresh one.
? Which logging library?
`pino` is a common choice for Node. It writes JSON lines, has levels and can redact fields you name. `console.log` of JSON is a fine start.
? Do I need traces for one small server?
Not at first. Good request logs with a duration cover a lot. Traces earn their keep when a request passes through several services.
@end

@card What does the caller see for an unexpected error? :: A plain 500 with a request id. The stack goes to the log only.
@card Why look at p95 as well as the average? :: An average can hide a few very slow requests, or be a time that nobody experienced.
@card When is it safe to retry a failed call? :: When doing it twice has the same effect as once, or the other side can spot the repeat.
@card What is the difference between liveness and readiness? :: Failing liveness restarts the process. Failing readiness only stops traffic to it.
