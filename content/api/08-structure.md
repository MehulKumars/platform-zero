---
title: Structure and configuration
goal: Split a server by job and by feature, and keep settings and secrets out of the code.
min: 16
needs: api/sql-from-code
---
A new teammate is asked to change how late fees are worked out. In one project that means reading a 900-line `server.js`. In another, opening `loans/service.js`. The second one is split by job.

- **Routes** turn HTTP into a function call, and the result back into HTTP.
- A **service** holds the rules: who may borrow, what a fee is.
- A **repository** (data access) is the only place that writes SQL.

@sort A library server. Where does each line belong?
== buckets
Routes
Service
Repository
== items
1 Reply 409 when the copy is already out | Choosing a status is HTTP's business.
2 A member may have at most 5 books at once | A rule of the library, true with or without HTTP.
3 select count(*) from loans where member_id = ? | SQL lives in one place.
1 Read bookId from req.body | Only the routes know there's a request.
2 The fee is 2 rupees per day late, up to 200 | Pure rule, worth testing on its own.
3 Turn member_id into memberId | Database names stop here.
== why
The routes can change from Express to Hono, or the database from SQLite to PostgreSQL, without touching the rules.
@end

## Pass in what you depend on

If a service imports the database and calls `new Date()` itself, testing "three weeks late" means building a database and waiting. Hand those things in instead. This is **dependency passing**, and it needs no library: a function that takes an object.

@web api Pull the rules out
Write `createLoanService({ repo, today })` so that `lend(bookId, member)` returns `{ error: 'taken' }` if `repo.findOpen(bookId)` finds a loan. Otherwise it calls `repo.add(bookId, member, due)`, where `due` is 14 days after `today()`, and returns `{ due }`. Dates are `YYYY-MM-DD` text.
== file loans/service.js
export function createLoanService({ repo, today }) {
  return {
    lend(bookId, member) {
      // the rules go here
    },
  };
}
== lock loans/repo.js
const loans = [];
export const repo = {
  findOpen: (bookId) => loans.find((l) => l.bookId === bookId),
  add: (bookId, member, due) => loans.push({ bookId, member, due }),
};
== lock loans/routes.js
import express from 'express';

export function loanRoutes(service) {
  const router = express.Router();
  router.post('/', (req, res) => {
    const result = service.lend(req.body.bookId, req.body.member);
    res.status(result.error ? 409 : 201).json(result);
  });
  return router;
}
== lock server.js
import express from 'express';
import { repo } from './loans/repo.js';
import { createLoanService } from './loans/service.js';
import { loanRoutes } from './loans/routes.js';

const today = () => new Date().toISOString().slice(0, 10);
const app = express();
app.use(express.json());
app.use('/loans', loanRoutes(createLoanService({ repo, today })));
app.listen(3000);
== solve loans/service.js
const addDays = (date, days) => {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export function createLoanService({ repo, today }) {
  return {
    lend(bookId, member) {
      if (repo.findOpen(bookId)) return { error: 'taken' };
      const due = addDays(today(), 14);
      repo.add(bookId, member, due);
      return { due };
    },
  };
}
== wrong loans/service.js | reading the real clock instead of the today() that was passed in
export function createLoanService({ repo }) {
  return {
    lend(bookId, member) {
      if (repo.findOpen(bookId)) return { error: 'taken' };
      const d = new Date();
      d.setUTCDate(d.getUTCDate() + 14);
      const due = d.toISOString().slice(0, 10);
      repo.add(bookId, member, due);
      return { due };
    },
  };
}
== tests
test('due 14 days after the day it is given, across a month end', () => {
  const added = [];
  const fake = { findOpen: () => undefined, add: (...a) => added.push(a) };
  const service = load('loans/service.js').createLoanService({ repo: fake, today: () => '2027-01-25' });
  expect(service.lend(4, 'Asha')).toEqual({ due: '2027-02-08' });
  expect(added).toEqual([[4, 'Asha', '2027-02-08']]);
});
test('a book that is out is not lent again', () => {
  const added = [];
  const fake = { findOpen: () => ({ bookId: 4 }), add: (...a) => added.push(a) };
  const service = load('loans/service.js').createLoanService({ repo: fake, today: () => '2027-01-25' });
  expect(service.lend(4, 'Ben')).toEqual({ error: 'taken' });
  expect(added).toHaveLength(0);
});
test('over HTTP: 201 the first time, 409 the second', async () => {
  expect((await api.post('/loans', { bookId: 1, member: 'Asha' })).status).toBe(201);
  expect((await api.post('/loans', { bookId: 1, member: 'Ben' })).status).toBe(409);
});
== hint
Ask the repository first: `if (repo.findOpen(bookId)) return { error: 'taken' };`.
== hint
`const d = new Date(today()); d.setUTCDate(d.getUTCDate() + 14);` then `d.toISOString().slice(0, 10)`.
== why
The tests ran your rules with a fake repository and a fixed day. No database, no waiting, and the month end is checked on purpose.
@end

@quiz A nightly job has to charge the same late fee that the route shows. Where does the rule belong?
+ In a service function that both the route and the job call | Right. The rule needs no request, so anything can use it.
- In the route, and the job sends a request to it | The job now depends on the web server being up, just to do sums.
- Copied into both places | They'll disagree the first time the fee changes.

@end

Group files **by feature**, `loans/routes.js`, `loans/service.js`, `members/...`, more than by kind. A change usually touches one feature, and its files sit together. A tiny app can stay in one or two files. Split when finding things gets slow.

## Settings and secrets

The port, database address and API keys differ between your laptop and production. They come from **environment variables**, read through `process.env`. Locally you can list them in a `.env` file and start with `node --env-file=.env server.js`. (This workspace reads `.env` for you.)

@spot js Which line must never be committed?
== code
const PORT = process.env.PORT ?? 3000;  ~~ A default port is harmless.
const PAY_URL = 'https://api.payments.example';  ~~ A public address, not a secret.
const PAY_KEY = 'pay_live_9fQ2xT7bLmZ4'; //!!
const app = express();
== why
Anyone who can read the repository now holds the key, and it stays in Git history after you delete the line. Read it from `process.env`, and if it was ever committed, replace the key.
@end

@web api Fail at start, not at midnight
Write `loadConfig(env)`. It returns `{ port, payKey }`, with `port` a number (3000 if unset). If `PAY_KEY` is missing, it throws an error that names it. `GET /config-check` answers `{"payments": true}` and never shows the key.
== file config.js
export function loadConfig(env) {
  return { port: env.PORT, payKey: env.PAY_KEY };
}
== file server.js
import express from 'express';
import { loadConfig } from './config.js';

const config = loadConfig(process.env);
const app = express();

app.get('/config-check', (req, res) => res.json(config));

app.listen(config.port);
== lock .env
PAY_KEY=sk_test_local_only
== solve config.js
export function loadConfig(env) {
  if (!env.PAY_KEY) throw new Error('Missing environment variable: PAY_KEY');
  return { port: Number(env.PORT ?? 3000), payKey: env.PAY_KEY };
}
== solve server.js
import express from 'express';
import { loadConfig } from './config.js';

const config = loadConfig(process.env);
const app = express();

app.get('/config-check', (req, res) => res.json({ payments: Boolean(config.payKey) }));

app.listen(config.port);
== wrong config.js | falling back to a made-up key, so a missing one goes unnoticed until a payment fails
export function loadConfig(env) {
  return { port: Number(env.PORT ?? 3000), payKey: env.PAY_KEY ?? 'test-key' };
}
== tests
test('a missing key stops the start and says which', () => {
  const { loadConfig } = load('config.js');
  expect(() => loadConfig({})).toThrow('PAY_KEY');
});
test('the port is a number, 3000 by default', () => {
  const { loadConfig } = load('config.js');
  expect(loadConfig({ PAY_KEY: 'k', PORT: '8080' }).port).toBe(8080);
  expect(loadConfig({ PAY_KEY: 'k' }).port).toBe(3000);
});
test('the check answers without revealing the key', async () => {
  const r = await api.get('/config-check');
  expect(r.data).toEqual({ payments: true });
  expect(r.text).not.toContain('sk_test');
});
== hint
Everything in `env` is text or `undefined`. Use `Number(...)` for the port.
== hint
`if (!env.PAY_KEY) throw new Error('Missing environment variable: PAY_KEY');`
== why
Read the settings once, check them, and pass the result around. A deploy with a missing key then fails straight away, where you're watching.
@end

@ask
? Should `.env` be in Git?
No. Add it to `.gitignore`, and commit a `.env.example` with the names and dummy values so others know what to set.
? Where do production secrets live?
In your host's settings or a secret manager, which puts them into the environment when the app starts.
? Do I need these layers for a weekend project?
No. Start small, and keep SQL and rules out of the route handlers when you can. That makes splitting later much less work.
@end

@card What does each layer do: routes, service, repository? :: Routes speak HTTP, the service holds the rules, the repository runs the SQL.
@card Why pass the clock and database into a service? :: So it can be tested with a fixed date and a fake store.
@card A secret was committed. What do you do? :: Replace it. Deleting the line leaves it in history.
