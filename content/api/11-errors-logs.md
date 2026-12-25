---
title: Errors, logs and staying up
goal: Answer failures clearly, leave a trail you can search, and stop without dropping work.
min: 16
needs: api/express, api/structure
---
A support team gets one message: "it didn't work at about three". The server log says `Error` forty times. What would you want written down?

First separate two kinds of failure. An **expected** error is part of normal life: a missing record, bad input, a sold-out item. An **unexpected** one is a bug or a broken dependency. The first gets a clear 4xx reply. The second gets a plain 500, with the details kept for you.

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

A **structured log** is one JSON object per line, so tools can filter by field. A **request id**, made for each request and sent back in a header, ties a user's report to those lines.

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
Now the user can quote an id, and you can find that exact request and its stack. Never put passwords, tokens or card numbers in a log.
@end

@quiz Which log line helps most when a customer reports a failed payment?
- `Error in payment` | Which payment, for whom, and what failed?
+ `{"requestId":"b41c","path":"/payments","status":502,"cause":"bank timeout"}` | Right. It can be found by id and says what broke.
- `{"body":{"card":"4111111111111111","cvv":"123"}}` | Card data must never be written to a log.

@end

## Don't wait forever

A call to another service can hang for minutes, and every waiting request holds memory and connections. Give each call a limit. `AbortSignal.timeout(ms)` makes a signal that cancels after that long.

@web api The slow supplier
`GET /stock/:sku` asks the supplier with a limit of 300 ms. Too slow gets `504`. Any other supplier failure gets `502`. Success replies with what it sent.
== file server.js
import express from 'express';
import { getStock } from './supplier.js';

const app = express();

app.get('/stock/:sku', async (req, res) => {
  res.json(await getStock(req.params.sku));
});

app.listen(3000);
== lock supplier.js
export function getStock(sku, { signal } = {}) {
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
import { getStock } from './supplier.js';

const app = express();

app.get('/stock/:sku', async (req, res) => {
  try {
    res.json(await getStock(req.params.sku, { signal: AbortSignal.timeout(300) }));
  } catch (error) {
    console.error(error);
    const status = error.name === 'TimeoutError' ? 504 : 502;
    res.status(status).json({ error: 'The supplier is not answering' });
  }
});

app.listen(3000);
== wrong server.js | calling every failure a timeout
import express from 'express';
import { getStock } from './supplier.js';

const app = express();

app.get('/stock/:sku', async (req, res) => {
  try {
    res.json(await getStock(req.params.sku, { signal: AbortSignal.timeout(300) }));
  } catch {
    res.status(504).json({ error: 'The supplier is not answering' });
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
== hint
Pass `{ signal: AbortSignal.timeout(300) }` as the second argument, inside `try`.
== hint
A timed out signal rejects with an error whose `name` is `'TimeoutError'`.
== why
The caller gets an answer in a third of a second, and can show something useful or try later.
@end

## Stopping politely

Most hosts stop your server on every deploy by sending it the `SIGTERM` signal. A graceful shutdown stops taking new work, finishes what's in progress, closes the database and exits.

```js
const server = app.listen(3000);
process.on('SIGTERM', () => {
  server.close(() => { db.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref(); // don't wait forever
});
```

Here no host will send the signal, but `process.emit('SIGTERM')` fires the handler. A **health check** such as `GET /health` lets the host see whether to send traffic your way.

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

@ask
? Should the server carry on after an unexpected error?
A failed request handled by your error handler is fine. After an uncaught exception outside any request, the program's state is unknown: log it, exit, and let the host start a fresh one.
? Which logging library?
`pino` is a common choice for Node: fast, JSON by default, with levels. `console.log` of JSON is a fine start.
? Should the health check query the database?
A check for "is the process alive" shouldn't, or a database blip restarts every server. A separate "ready for traffic" check may.
@end

@card What does the caller see for an unexpected error? :: A plain 500 with a request id. The stack goes to the log only.
@card Why give each request an id? :: So one user report can be matched to its exact log lines.
@card What are the steps of a graceful shutdown? :: Stop accepting, finish what's running, close resources, exit, with a time limit.
