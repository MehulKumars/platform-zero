---
title: Structure and configuration
goal: Split a server by job and by feature, and keep settings and secrets out of the code.
min: 20
v: 2
needs: api/sql-from-code
---
A new teammate is asked to change how late fees are worked out at a library. In one project that means reading a 900-line `server.js`, where the fee sits between an SQL query and a status code.

In another they open `loans/service.js`, which is twenty lines long and only about lending. That project is split **by job**.

@pic Three jobs, one direction
<svg viewBox="0 0 460 250">
  <rect class="box" x="90" y="10" width="280" height="54" rx="10"/>
  <text x="230" y="42">routes: speak HTTP</text>
  <path d="M230 64v24"/>
  <path class="solid" d="M222 84l8 12 8-12z"/>
  <rect class="main" x="90" y="98" width="280" height="54" rx="10"/>
  <text x="230" y="130">service: holds the rules</text>
  <path d="M230 152v24"/>
  <path class="solid" d="M222 172l8 12 8-12z"/>
  <rect class="box" x="90" y="186" width="280" height="54" rx="10"/>
  <text x="230" y="218">repository: writes the SQL</text>
</svg>
== alt
Routes call the service, and the service calls the repository.
@end

A **route** file turns a request into a function call and the result into a reply. A **service** holds rules, such as who may borrow. A **repository** is the only place that writes SQL.

@word ~service, services :: The part of a server that holds its rules, with no knowledge of HTTP or SQL.
@word ~repository, repositories :: The part of a server that holds its SQL, behind functions with names such as <code>findOpen</code>.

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

### Who may know about whom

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

A service function that only passes its arguments on to the repository does no work. Leave it out until there's a rule to put in it.

## Hand things in

Say the service imports the database and calls `new Date()` itself. Testing "three weeks late" then means building a database and waiting three weeks.

So hand those things in as arguments. This is **dependency injection**, and it needs no library: a function that takes an object.

@anatomy js A service that is given what it needs
export function createLoanService({ repo, today }) { return { lend(bookId, member) {} }; }
== part createLoanService :: A factory | A function that builds the service.
== part repo :: The database side | Real in the server, a fake in a test.
== part today :: The clock | A function, so a test can fix the date.
== part lend :: A rule | Uses only what was handed in.
@end

The real server passes the real repository and clock. A test passes a fake repository, a few lines that remember calls, and a `today` that always gives the same date.

@predict js A fee service with a made-up today, counted in days. What prints?
function createFees({ today }) {
  return { fee: (dueDay) => Math.min(Math.max(today() - dueDay, 0) * 2, 200) };
}
const fees = createFees({ today: () => 30 });
console.log(fees.fee(27), fees.fee(40));
console.log(createFees({ today: () => 500 }).fee(1));
== options
6 0\n200
6 -20\n998
3 0\n200
== output
6 0
200
== why
Day 30 is 3 days after day 27, at 2 rupees a day. A book due on day 40 isn't late, so 0. The last one hits the limit of 200. No calendar and no waiting were needed.
@end

### Building the app, starting the app

Put the code that **builds** the app in a function, `createApp(deps)`, and `app.listen` in another file. A test can then build an app with fake parts, and importing the file doesn't open a port by surprise.

Group files **by feature** as well: `loans/routes.js`, `loans/service.js`. A change usually touches one feature, and its files sit together.

## Settings from outside

The port, the database address and API keys differ between your laptop and the live system. They come from **environment variables**, which the operating system or host gives a program. Node shows them as `process.env`.

Locally you can list them in a file called `.env` and start with `node --env-file=.env server.js`. This workspace reads `.env` for you.

@word environment variable, environment variables :: A named setting given to a program from outside, such as <code>PORT=3000</code>.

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

So read the settings in **one place**, at the start. Convert each one, and throw if a required one is missing. A server that refuses to start is noticed by whoever deploys it, before a customer meets the problem.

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

## Secrets

A **secret** is a setting that gives access to something: an API key, a database password. List `.env` in `.gitignore`, and commit a `.env.example` with the names and dummy values.

@spot js Which line must never be committed?
== code
const PORT = process.env.PORT ?? 3000;  ~~ A default port is harmless.
const PAY_URL = 'https://api.payments.example';  ~~ A public address, not a secret.
const PAY_KEY = 'pay_live_9fQ2xT7bLmZ4'; //!!
const app = express();
== why
Anyone who can read the repository now holds the key, and it stays in Git history after you delete the line. Read it from `process.env`, and if it was ever committed, replace the key.
@end

@flow A key that got out
== between You | Git history | Key's issuer
== steps
1 > 2 commit with the key
1 > 2 delete the line
2 . old commit still has it
1 > 3 revoke it, ask for a new one
@end

If a secret is committed or logged, assume someone has it. **Revoke** it, which means telling the service that issued it to stop accepting it.

Changing secrets now and then, even without a leak, is called **rotation**. It's painless only if the key comes from configuration.

## Put it together

Here's one route that does everything: checks, a rule, SQL and a setting. Changing how code is arranged without changing what it does is called **refactoring**.

@pic server.js puts the real parts together
<svg viewBox="0 0 460 200">
  <rect class="dash" x="10" y="10" width="440" height="180" rx="10"/>
  <text class="code" x="230" y="36">server.js</text>
  <rect class="box" x="30" y="56" width="120" height="70" rx="8"/>
  <text class="code" x="90" y="96">app.js</text>
  <rect class="main" x="170" y="56" width="120" height="70" rx="8"/>
  <text class="code" x="230" y="96">service.js</text>
  <rect class="box" x="310" y="56" width="120" height="70" rx="8"/>
  <text class="code" x="370" y="96">repo.js</text>
  <text x="90" y="160">routes</text>
  <text x="230" y="160">limit rule</text>
  <text x="370" y="160">SQL</text>
</svg>
== alt
Inside server.js are three parts: app.js with the routes, service.js with the limit rule and repo.js with the SQL.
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

@why Why split things this way
Code that changes for different reasons is easier to change when it lives apart. HTTP details change when the API does, rules change when the business does, and queries change with the database. The same is true of settings, which change from machine to machine while the code stays the same.

The cost is more files and more passing of arguments. In a 50-line script that cost buys nothing, so split when a file has become hard to find your way around, or a rule has become hard to test.
@end

@ask
? Do I need these layers for a weekend project?
No. Start with one file. Split when a file has become hard to find your way around, or a rule has become hard to test.
? Where do production secrets live?
In your host's settings or a secret manager, which puts them into the environment when the app starts.
? Where does validation go?
Checking the shape of a request belongs with the routes. Rules that need the database or your business knowledge belong in the service.
@end

@card What does each layer do: routes, service, repository? :: Routes speak HTTP, the service holds the rules, the repository runs the SQL.
@card Why pass the clock and database into a service? :: So it can be tested with a fixed date and a fake store.
@card What type is every value in <code>process.env</code>? :: A string, so <code>"false"</code> counts as true until you compare or convert it.
@card A secret was committed. What do you do? :: Revoke it and issue a new one. Deleting the line leaves it in history.
