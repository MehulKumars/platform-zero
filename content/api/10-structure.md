---
title: Structure and configuration
goal: Split a server by job and by feature, and keep settings and secrets out of the code.
min: 28
needs: api/sql-from-code
---
A new teammate is asked to change how late fees are worked out. In one project that means reading a 900-line `server.js`, where the fee sits between an SQL query and a status code. In another it means opening `loans/service.js`, which is twenty lines long and only about lending.

The second project is split **by job**. Each part has one reason to change.

- **Routes** turn an HTTP request into a function call, and the result back into an HTTP reply.
- A **service** holds the rules: who may borrow, what a fee is.
- A **repository** is the only place that writes SQL. Some teams call it the data access layer.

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
The routes could move from Express to Hono, or the database from SQLite to PostgreSQL, and the rules would stay as they are.
@end

## One handler, pulled apart

@walk js Splitting a handler into three jobs
This handler works. Watch each line go to the part that owns it.
== code
app.post('/loans', (req, res) => {
  const { bookId, member } = req.body;
  const open = db.prepare('select id from loans where book_id = ?').get(bookId);
  if (open) return res.status(409).json({ error: 'taken' });
  const due = addDays(new Date(), 14);
  db.prepare('insert into loans (book_id, member, due) values (?, ?, ?)').run(bookId, member, due);
  res.status(201).json({ due });
});
== step 2 7
| row routes: read body | send reply
These lines know about requests and replies. They stay in the route.
== step 3
| row repository: findOpen(bookId)
The SQL moves behind a function with a name that says what it answers.
== step 6
| row repository: findOpen(bookId) | add(bookId, member, due)
The second query goes to the same place. Nothing outside this file needs to know the table's columns.
== step 4 5
| row service: taken? | due in 14 days
| ask: The service finds the book is taken. What should it do? :: report that it is taken, in its own words | call res.status(409) | run the insert anyway and let it fail
These two lines are the rules of the library. They move to `lend(bookId, member)`.
== step 4
| row routes: read body | call lend | turn the result into a status
The service has no `res`, so it can't send `409`. It throws or returns something that means "taken", and the route translates that into a status.
@end

@rule Who may know about whom
1. Calls go one way: routes call the service, and the service calls the repository.
2. Nothing calls back up. A repository never imports a service, and a service never touches `req` or `res`.
3. A service reports failure in the library's words, by throwing an error such as `BookTaken` or returning `{ error: 'taken' }`. The routes decide which status that is.
4. A repository returns plain objects with your app's names, such as `memberId`.
@end

With this direction, you can read the service without knowing any HTTP, and use it from somewhere that has none.

@quiz A nightly job has to charge the same late fee that the route shows. Where does the rule belong?
+ In a service function that both the route and the job call | Right. The rule needs no request, so anything can use it.
- In the route, and the job sends a request to it | The job now depends on the web server being up, just to do sums.
- Copied into both places | They'll disagree the first time the fee changes.

@end

## Pass in what a service depends on

If the service imports the database and calls `new Date()` itself, testing "three weeks late" means building a database and waiting three weeks. Hand those things in as arguments. This is **dependency injection**, and it needs no library: a function that takes an object.

```js
export function createLoanService({ repo, today }) { /* ... */ }
```

The real server passes the real repository and the real clock. A test passes a fake repository, which is a few lines that remember calls, and a `today` that always gives the same date.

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

The same move works one level up. Put the code that **builds** the app in a function, `createApp(deps)`, and the line that **starts** it, `app.listen`, in another file. A test can then build an app with fake parts and run it on a port of its own, and importing the file doesn't open a port by surprise.

Group files **by feature**, `loans/routes.js` and `loans/service.js`, more than by kind. A change usually touches one feature, and its files sit together. A tiny app can stay in one or two files. A service function that only passes its arguments to the repository is doing no work, and you can leave it out until there's a rule to put in it.

## Settings and secrets

The port, the database address and API keys differ between your laptop and production, the real system people use. They shouldn't be written in the code. They come from **environment variables**, named values that the operating system or host gives to a program, which Node exposes as `process.env`.

Locally you can list them in a file called `.env` and start with `node --env-file=.env server.js`. This workspace reads `.env` for you.

@rule Where a setting's value comes from
1. A variable already set in the real environment wins over the same name in the `.env` file.
2. Otherwise Node takes the value from the file.
3. Otherwise `process.env.NAME` is `undefined`, and your code may choose a default.
4. A value that is there is always a **string**, whatever it looks like.
@end

@predict js The env object is written out here as Node would fill it. What prints?
const env = { DEBUG: "false", PORT: "3000", WORKERS: "" };

console.log(env.DEBUG ? "debug on" : "debug off");
console.log(env.PORT + 1);
console.log("workers: " + (env.WORKERS ?? 4));
console.log(Number(env.WORKERS || 4));
== options
debug off\n3001\nworkers: 4\n4
debug on\n30001\nworkers: \n4
debug on\n3001\nworkers: \n0
== output
debug on
30001
workers: 
4
== why
`"false"` is a string with five characters, and every non-empty string counts as true. `+` with a string joins. `??` only replaces `null` and `undefined`, so an empty string stays. `||` also replaces empty strings, which is why the last line gets 4.
== step 3
| env.DEBUG = "false"
| out: debug on
Compare with the text instead: `env.DEBUG === "true"`.
== step 4
| out: 30001
Convert with `Number(env.PORT)` before doing arithmetic.
== step 5
| out: workers:
The variable is set, to nothing. `??` accepts the empty string, so no number appears after `workers:`.
== step 6
| out: 4
`""` counts as false for `||`, so the default is used.
@end

So read the settings in **one place**, when the program starts. Convert each to the type you need, and throw if a required one is missing or wrong. A server that refuses to start is noticed by whoever is deploying it. A missing payment key that's first noticed at midnight is noticed by a customer.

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

@spot js Which line must never be committed?
== code
const PORT = process.env.PORT ?? 3000;  ~~ A default port is harmless.
const PAY_URL = 'https://api.payments.example';  ~~ A public address, not a secret.
const PAY_KEY = 'pay_live_9fQ2xT7bLmZ4'; //!!
const app = express();
== why
Anyone who can read the repository now holds the key, and it stays in Git history after you delete the line. Read it from `process.env`, and if it was ever committed, replace the key.
@end

A **secret** is a setting that gives access to something: an API key, a database password. Keep `.env` out of Git by listing it in `.gitignore`, and commit a `.env.example` with the names and dummy values.

If a secret is committed or logged, assume someone has it. Deleting the line doesn't remove it from Git's history, or from copies others have made. **Revoke** it, which means telling the service that issued it to stop accepting it, and issue a new one. Changing secrets now and then, even without a leak, is called **rotation**, and it's painless only if the key comes from configuration.

@why Why split things this way
Code that changes for different reasons is easier to change when it lives apart. HTTP details change when the API does, rules change when the business does, and queries change with the database. The same is true of settings, which change from machine to machine while the code stays the same.

The cost is more files and more passing of arguments. In a 50-line script that cost buys nothing, so split when a file has become hard to find your way around, or a rule has become hard to test.
@end

@web api Refactor without changing behaviour
This route does everything. Move the rules into `createTipService({ repo, limit })` and the SQL into `repo`, and make `createApp(service)` in `app.js` build the app. `service.add(waiter, cents)` returns `{ total }`, the waiter's new total, or `{ error: 'too_big' }` when `cents` is over `limit`. The replies must stay as they are now: `201`, or `422` for too big, or `400` for bad input.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/tips', (req, res) => {
  const { waiter, cents } = req.body;
  if (typeof waiter !== 'string' || !Number.isInteger(cents) || cents <= 0) {
    return res.status(400).json({ error: 'waiter and cents are needed' });
  }
  if (cents > Number(process.env.TIP_LIMIT)) return res.status(422).json({ error: 'That tip is over the limit' });
  db.prepare('insert into tips (waiter, cents) values (?, ?)').run(waiter, cents);
  const { total } = db.prepare('select sum(cents) as total from tips where waiter = ?').get(waiter);
  res.status(201).json({ total });
});

app.listen(3000);
== file repo.js
import { db } from './db.js';

export const repo = {
  // add(waiter, cents) and totalFor(waiter)
};
== file service.js
export function createTipService({ repo, limit }) {
  return {
    add(waiter, cents) {},
  };
}
== file app.js
import express from 'express';

export function createApp(service) {
  const app = express();
  app.use(express.json());
  // routes go here
  return app;
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table tips (id integer primary key, waiter text not null, cents integer not null)');
== lock .env
TIP_LIMIT=10000
== solve repo.js
import { db } from './db.js';

export const repo = {
  add: (waiter, cents) => db.prepare('insert into tips (waiter, cents) values (?, ?)').run(waiter, cents),
  totalFor: (waiter) => db.prepare('select sum(cents) as total from tips where waiter = ?').get(waiter).total,
};
== solve service.js
export function createTipService({ repo, limit }) {
  return {
    add(waiter, cents) {
      if (cents > limit) return { error: 'too_big' };
      repo.add(waiter, cents);
      return { total: repo.totalFor(waiter) };
    },
  };
}
== solve app.js
import express from 'express';

export function createApp(service) {
  const app = express();
  app.use(express.json());

  app.post('/tips', (req, res) => {
    const { waiter, cents } = req.body;
    if (typeof waiter !== 'string' || !Number.isInteger(cents) || cents <= 0) {
      return res.status(400).json({ error: 'waiter and cents are needed' });
    }
    const result = service.add(waiter, cents);
    if (result.error === 'too_big') return res.status(422).json({ error: 'That tip is over the limit' });
    res.status(201).json(result);
  });

  return app;
}
== solve server.js
import { createApp } from './app.js';
import { createTipService } from './service.js';
import { repo } from './repo.js';

const limit = Number(process.env.TIP_LIMIT);
if (!Number.isInteger(limit) || limit <= 0) throw new Error('TIP_LIMIT must be a whole number above 0');

createApp(createTipService({ repo, limit })).listen(3000);
== wrong service.js | reading the limit from the environment inside the rules, so whatever is passed in is ignored
export function createTipService({ repo }) {
  return {
    add(waiter, cents) {
      if (cents > Number(process.env.TIP_LIMIT)) return { error: 'too_big' };
      repo.add(waiter, cents);
      return { total: repo.totalFor(waiter) };
    },
  };
}
== wrong app.js | checking the limit in the route as well as ignoring what the service answers
import express from 'express';

export function createApp(service) {
  const app = express();
  app.use(express.json());
  app.post('/tips', (req, res) => {
    const { waiter, cents } = req.body;
    if (typeof waiter !== 'string' || !Number.isInteger(cents) || cents <= 0) return res.status(400).json({});
    if (cents > Number(process.env.TIP_LIMIT)) return res.status(422).json({});
    res.status(201).json(service.add(waiter, cents));
  });
  return app;
}
== tests
test('over HTTP, the replies are the same as before', async () => {
  expect((await api.post('/tips', { waiter: 'Ravi', cents: 300 })).data).toEqual({ total: 300 });
  const second = await api.post('/tips', { waiter: 'Ravi', cents: 200 });
  expect([second.status, second.data.total]).toEqual([201, 500]);
  expect((await api.post('/tips', { waiter: 'Ravi', cents: 20000 })).status).toBe(422);
  expect((await api.post('/tips', { waiter: 'Ravi', cents: -5 })).status).toBe(400);
});
test('the rules work with a fake repository and any limit', () => {
  const added = [];
  const fake = { add: (...a) => added.push(a), totalFor: () => 77 };
  const service = load('service.js').createTipService({ repo: fake, limit: 50 });
  expect(service.add('Mo', 40)).toEqual({ total: 77 });
  expect(service.add('Mo', 60)).toEqual({ error: 'too_big' });
  expect(added).toEqual([['Mo', 40]]);
});
test('createApp builds an app around whatever service it is given', async () => {
  const app = load('app.js').createApp({ add: () => ({ error: 'too_big' }) });
  app.listen(3001);
  const r = await api.post('http://localhost:3001/tips', { waiter: 'Mo', cents: 1 });
  expect(r.status).toBe(422);
});
== hint
Move the two SQL statements into `repo` first. Then the service has nothing to import.
== hint
The service gets `repo` and `limit` as arguments and uses nothing else. It never mentions a status code.
== hint
`server.js` becomes the place where the real parts are put together: read the limit, build the service, pass it to `createApp`, then `listen`.
== why
The replies were right before you changed anything, and still are: that's how you know a refactor kept the behaviour. Testing the parts on their own is only possible now that they can be given fakes.
@end

@ask
? Do I need these layers for a weekend project?
No. Start with one file. Keeping SQL and rules out of the handlers when it costs nothing makes splitting later much less work.
? Where do production secrets live?
In your host's settings or a secret manager, which puts them into the environment when the app starts.
? Where does validation go?
Checking the shape of a request belongs with the routes, as it did in the validation lesson. Rules that need the database or your business knowledge belong in the service.
@end

@card What does each layer do: routes, service, repository? :: Routes speak HTTP, the service holds the rules, the repository runs the SQL.
@card Why pass the clock and database into a service? :: So it can be tested with a fixed date and a fake store.
@card What type is every value in <code>process.env</code>? :: A string, so <code>"false"</code> counts as true until you compare or convert it.
@card A secret was committed. What do you do? :: Revoke it and issue a new one. Deleting the line leaves it in history.
