---
title: Permissions
goal: Write the rules for who may do what in one place, apply them to every route, and prove the refusals.
min: 30
needs: api/sessions
---
**Authentication** asks who you are. **Authorisation** asks whether you may do this particular thing. Sessions and tokens answer the first question and say nothing about the second. You're customer 1 of a bike repair shop.

@demo api Change the number
Send `GET /invoices/1` with the header `x-user: 1`. Then ask for invoice 2.
== file server.js
import express from 'express';

const invoices = [
  { id: 1, customer: 1, total: 40, address: '4 Mill Lane' },
  { id: 2, customer: 2, total: 95, address: '18 Harbour Road' },
];
const app = express();

app.get('/invoices/:id', (req, res) => {
  // The x-user header stands in for a logged-in session.
  if (!req.get('x-user')) return res.status(401).json({ error: 'Log in first' });
  const invoice = invoices.find((i) => i.id === Number(req.params.id));
  if (!invoice) return res.status(404).json({ error: 'Not found' });
  res.json(invoice);
});

app.listen(3000);
== tests
test('customer 1 can read the invoice of customer 2', async () => {
  const r = await api.get('/invoices/2', undefined, { 'x-user': '1' });
  expect(r.data.address).toBe('18 Harbour Road');
});
== why
The server checked that somebody was logged in, and never whose invoice it was. This is **broken object level authorisation**, part of the first item on the OWASP Top 10. Hiding the link to invoice 2 changes nothing, because anyone can type a number.
@end

## Three places to check

A request can be forbidden in three different ways, and passing one check says nothing about the others.

@rule The three checks
| Level | The question | Forgetting it looks like |
|---|---|---|
| Function | may this person use this operation at all? | a customer calls `POST /refunds` |
| Object | may they use it on **this** record? | customer 1 reads invoice 2 |
| Field | may they read or change **this part** of it? | a customer sets `total` to 0, or sees the mechanic's private note |
@end

The demo was a missing object check. The reliable fix is to put the owner into the query. Then a row that isn't yours is never loaded, so nothing later can leak it.

@web api Only your own notes
A physiotherapist must only see, open and delete her own notes. Someone else's note should answer exactly like a note that doesn't exist: `404`.
== file server.js
import express from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

const app = express();
app.use(requireUser);

app.get('/notes', (req, res) => {
  res.json(db.prepare('select id, text from notes').all());
});

app.get('/notes/:id', (req, res) => {
  const note = db.prepare('select id, text from notes where id = ?').get(req.params.id);
  if (!note) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});

app.delete('/notes/:id', (req, res) => {
  const { changes } = db.prepare('delete from notes where id = ?').run(req.params.id);
  if (!changes) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text not null);
  create table notes (id integer primary key, owner_id integer not null references users(id), text text not null);
  insert into users values (1, 'Meera'), (2, 'Tomas');
  insert into notes values
    (1, 1, 'Knee: two sets of step-ups'),
    (2, 2, 'Shoulder: no overhead lifting'),
    (3, 1, 'Back: walking daily');
`);
== lock auth.js
import { db } from './db.js';

// Stands in for the session lookup. Never trust a header like this in a real app.
export function requireUser(req, res, next) {
  const user = db.prepare('select * from users where id = ?').get(req.get('x-user') ?? null);
  if (!user) return res.status(401).json({ error: 'Log in first' });
  req.user = user;
  next();
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

const app = express();
app.use(requireUser);

app.get('/notes', (req, res) => {
  res.json(db.prepare('select id, text from notes where owner_id = ?').all(req.user.id));
});

app.get('/notes/:id', (req, res) => {
  const note = db.prepare('select id, text from notes where id = ? and owner_id = ?')
    .get(req.params.id, req.user.id);
  if (!note) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});

app.delete('/notes/:id', (req, res) => {
  const { changes } = db.prepare('delete from notes where id = ? and owner_id = ?')
    .run(req.params.id, req.user.id);
  if (!changes) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | filtering the list and forgetting that single notes can be asked for by number
import express from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

const app = express();
app.use(requireUser);

app.get('/notes', (req, res) => {
  res.json(db.prepare('select id, text from notes where owner_id = ?').all(req.user.id));
});

app.get('/notes/:id', (req, res) => {
  const note = db.prepare('select id, text from notes where id = ?').get(req.params.id);
  if (!note) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});

app.delete('/notes/:id', (req, res) => {
  const { changes } = db.prepare('delete from notes where id = ?').run(req.params.id);
  if (!changes) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | checking the owner after the row is already gone
import express from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

const app = express();
app.use(requireUser);

app.get('/notes', (req, res) => {
  res.json(db.prepare('select id, text from notes where owner_id = ?').all(req.user.id));
});

app.get('/notes/:id', (req, res) => {
  const note = db.prepare('select id, text from notes where id = ? and owner_id = ?')
    .get(req.params.id, req.user.id);
  if (!note) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});

app.delete('/notes/:id', (req, res) => {
  const note = db.prepare('select owner_id from notes where id = ?').get(req.params.id);
  db.prepare('delete from notes where id = ?').run(req.params.id);
  if (note?.owner_id !== req.user.id) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

app.listen(3000);
== tests
const as = (id) => ({ 'x-user': String(id) });

test('you can open your own note', async () => {
  expect((await api.get('/notes/1', undefined, as(1))).data.text).toContain('Knee');
});
test('someone else\'s note looks the same as a missing one', async () => {
  const other = await api.get('/notes/2', undefined, as(1));
  const missing = await api.get('/notes/999', undefined, as(1));
  expect(other.status).toBe(404);
  expect(other.data).toEqual(missing.data);
});
test('the list holds only your notes', async () => {
  const r = await api.get('/notes', undefined, as(1));
  expect(r.data.map((n) => n.id).sort()).toEqual([1, 3]);
});
test('you can\'t delete someone else\'s note', async () => {
  const r = await api.delete('/notes/2', undefined, as(1));
  expect(r.status).toBe(404);
  expect(db('select count(*) as n from notes where id = 2')[0].n).toBe(1);
});
test('you can delete your own', async () => {
  expect((await api.delete('/notes/3', undefined, as(1))).status).toBe(204);
  expect(db('select count(*) as n from notes where id = 3')[0].n).toBe(0);
});
== hint
`req.user.id` is the person asking. Every query on `notes` needs to use it.
== hint
`where id = ? and owner_id = ?` makes "not mine" and "not there" the same result, with no extra code.
== why
`403` would confirm that note 2 exists. Answering `404` for both tells an outsider nothing. Some apps do prefer `403` for people who are allowed to know the thing exists.
@end

## Roles, permissions and tenants

Ownership answers "is it yours?". A **role**, such as manager or assistant, answers "what is your job?". Write what each role may do as data, in one table, and ask that table. A **permission** is one allowed thing, such as `invoice:refund`.

```js
const PERMISSIONS = {
  assistant: ['invoice:read'],
  manager: ['invoice:read', 'invoice:refund'],
};
```

Many apps also serve several separate organisations from one database. Each is a **tenant**: two clinics, two shops. A manager is a manager **in one tenant**, so every row carries a `tenant_id` and every query filters on it, counts and searches included.

Where no rule says yes, the answer is no. That's **default deny**.

@predict js A new role, `intern`, is added next month. What prints?
const mayDelete = (role) => role !== 'assistant';

console.log(mayDelete('manager'), mayDelete('assistant'), mayDelete('intern'), mayDelete(undefined));
== options
true false false false
true false true true
true false true false
== output
true false true true
== why
The rule lists who is refused, so anyone it hasn't heard of is let in. `role === 'manager'` fails closed: a new role, a typo or a missing value gets nothing.
@end

@walk text One request against four rules
Priya is an assistant at the North shop. She sends `PATCH /invoices/8` with `{"status":"refunded"}`. Invoice 8 belongs to the North shop.
== step
| row Checks: signed in? | yes, Priya
The session says who she is. Her id, role and shop come from the server's own records, never from the request.
== step
| row Checks: signed in? | yes | same tenant? | yes, North
The query is `where id = 8 and tenant_id = north`. It returns a row. Had it been a South invoice, she'd get `404`.
== step
| ask: An assistant may edit an invoice's notes. May she send this request? :: the operation passes, the status field doesn't | yes, she may edit the invoice | no, assistants can't send PATCH
| row Checks: signed in? | yes | same tenant? | yes | may edit? | yes | may set status? | no
Editing is allowed for her role. Setting `status` isn't, and that's the field check.
== step
| row Reply: 403 | nothing written
The whole request is refused. Saving the allowed fields and silently dropping the others would leave the caller believing it worked.
@end

@code js A decision table
`decide(user, action, invoice)` returns `'ok'`, `'hidden'` or `'forbidden'`. Another tenant's invoice is `'hidden'`, whatever the role, so the caller can answer `404`. Otherwise the role's list in `PERMISSIONS` decides, and anything not listed is `'forbidden'`. An assistant may also touch only invoices assigned to them: one assigned to somebody else is `'hidden'`.
== starter
const PERMISSIONS = {
  assistant: ['read'],
  manager: ['read', 'refund'],
};

function decide(user, action, invoice) {
  if (user.role === 'manager') return 'ok';
  return PERMISSIONS[user.role].includes(action) ? 'ok' : 'forbidden';
}
== solution
const PERMISSIONS = {
  assistant: ['read'],
  manager: ['read', 'refund'],
};

function decide(user, action, invoice) {
  if (user.tenant !== invoice.tenant) return 'hidden';
  if (user.role === 'assistant' && invoice.assignedTo !== user.id) return 'hidden';
  const allowed = Object.hasOwn(PERMISSIONS, user.role) ? PERMISSIONS[user.role] : [];
  return allowed.includes(action) ? 'ok' : 'forbidden';
}
== tests
const invoice = { tenant: 'north', assignedTo: 2 };
const manager = { id: 1, tenant: 'north', role: 'manager' };
const assistant = { id: 2, tenant: 'north', role: 'assistant' };
check("a manager may refund", decide(manager, "refund", invoice), "ok");
check("an assistant may read their own", decide(assistant, "read", invoice), "ok");
check("an assistant may not refund", decide(assistant, "refund", invoice), "forbidden");
check("another assistant's invoice is hidden", decide({ ...assistant, id: 3 }, "read", invoice), "hidden");
check("an outsider gets hidden, not forbidden", decide({ ...assistant, tenant: "south" }, "refund", invoice), "hidden");
check("a manager elsewhere sees nothing", decide({ ...manager, tenant: "south" }, "read", invoice), "hidden");
check("an action nobody listed", decide(manager, "delete", invoice), "forbidden");
check("a role nobody listed", decide({ ...manager, role: "intern" }, "read", invoice), "forbidden");
check("a role named like an object method", decide({ ...manager, role: "constructor" }, "read", invoice), "forbidden");
== hint
Check the tenant before anything about roles.
== hint
`PERMISSIONS['intern']` is `undefined`, and `PERMISSIONS['constructor']` is something every object inherits. `Object.hasOwn` tells you whether the role is really in your table.
== wrong
const PERMISSIONS = { assistant: ['read'], manager: ['read', 'refund'] };

function decide(user, action, invoice) {
  const allowed = PERMISSIONS[user.role] ?? [];
  if (!allowed.includes(action)) return 'forbidden';
  if (user.tenant !== invoice.tenant) return 'hidden';
  if (user.role === 'assistant' && invoice.assignedTo !== user.id) return 'hidden';
  return 'ok';
}
== why
The order matters. Asking about the action first tells an outsider "forbidden" for a record they shouldn't know about, so the two answers differ. Tenant and ownership come first, then the role table, and the last line refuses whatever the table doesn't name.
@end

@web api One function that decides
Two clinics share this system. Write `can(user, action, note)` in `policy.js`. Anyone at the note's clinic may `read` it. Its author, or a manager at that clinic, may `edit` it. Only a manager at that clinic may `delete` it. Everything else is `false`, including an author who has moved to the other clinic.
== file policy.js
export function can(user, action, note) {
  if (action === 'delete') return user.role === 'manager';
  return true;
}
== lock server.js
import express from 'express';
import { can } from './policy.js';

const users = { meera: { id: 1, clinic: 'north', role: 'physio' }, olu: { id: 2, clinic: 'south', role: 'manager' } };
const note = { authorId: 1, clinic: 'north', text: 'Knee: two sets of step-ups' };
const app = express();

app.get('/note', (req, res) => {
  const user = users[req.get('x-user')];
  if (!user) return res.status(401).json({ error: 'Log in first' });
  if (!can(user, 'read', note)) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});

app.listen(3000);
== solve policy.js
export function can(user, action, note) {
  if (!user || user.clinic !== note.clinic) return false;
  if (action === 'read') return true;
  if (action === 'edit') return user.id === note.authorId || user.role === 'manager';
  if (action === 'delete') return user.role === 'manager';
  return false;
}
== wrong policy.js | a manager role that works in every clinic
export function can(user, action, note) {
  if (action === 'read') return user.clinic === note.clinic;
  if (action === 'edit') return user.role === 'manager' || (user.id === note.authorId && user.clinic === note.clinic);
  if (action === 'delete') return user.role === 'manager';
  return false;
}
== wrong policy.js | allowing anything the rules don't mention
export function can(user, action, note) {
  if (user.clinic !== note.clinic) return false;
  if (action === 'edit') return user.id === note.authorId || user.role === 'manager';
  if (action === 'delete') return user.role === 'manager';
  return true;
}
== tests
const note = { authorId: 1, clinic: 'north' };
const author = { id: 1, clinic: 'north', role: 'physio' };
const colleague = { id: 3, clinic: 'north', role: 'physio' };
const manager = { id: 4, clinic: 'north', role: 'manager' };
const outsider = { id: 2, clinic: 'south', role: 'manager' };
const ask = (user, action) => load('policy.js').can(user, action, note);

test('everyone at the clinic can read', () => {
  expect([author, colleague, manager].map((u) => ask(u, 'read'))).toEqual([true, true, true]);
});
test('the author and the manager can edit, a colleague cannot', () => {
  expect([author, manager, colleague].map((u) => ask(u, 'edit'))).toEqual([true, true, false]);
});
test('only the manager can delete', () => {
  expect([manager, author, colleague].map((u) => ask(u, 'delete'))).toEqual([true, false, false]);
});
test('the other clinic can do nothing, even as manager', () => {
  expect(['read', 'edit', 'delete'].map((a) => ask(outsider, a))).toEqual([false, false, false]);
});
test('an author who has moved away loses access', () => {
  const moved = { id: 1, clinic: 'south', role: 'physio' };
  expect(['read', 'edit'].map((a) => ask(moved, a))).toEqual([false, false]);
});
test('an action nobody listed is refused', () => {
  expect(ask(manager, 'export')).toBe(false);
});
== hint
One check applies to every action. Put it first, so you can't forget it in a branch.
== hint
End the function with `return false`, and write one `if` for each thing that is allowed.
== why
Rules in one function can be read in one sitting and tested without a server. Good tests for rules like these are mostly refusals. A test that only checks that the right people get in would pass for `return true`.
@end

## Writes have their own way in

Checks on reading are half the job.

@spot js Which line lets one person create data as another?
== code
app.post('/notes', requireUser, (req, res) => {
  const text = String(req.body.text ?? '').trim();  ~~ Cleaning up input is fine.
  if (!text) return res.status(422).json({ error: 'Write something' });  ~~ A normal validation check.
  const owner = req.body.ownerId ?? req.user.id; //!!
  db.prepare('insert into notes (owner_id, text) values (?, ?)').run(owner, text);  ~~ The values are parameters, so no injection here.
  res.status(201).json({ ok: true });
});
== why
The caller chooses `ownerId`. Take identity from the session only. The same goes for spreading `req.body` into an update, which lets a caller set fields such as `role` or `paid`. Pick the fields you accept, by name.
@end

@quiz The "Delete" button only shows for managers. Is deleting protected?
- Yes, others can't see the button | They can send the request without it. The developer tools or one `fetch` is enough.
+ Only if the server checks the role on the delete request | Right. Hiding the button is good manners for the interface, and no protection.
- Yes, if the page also checks the role before sending | That check runs on the caller's machine, where they can change it.

@end

@web api Find every leak
Two repair shops share this server. Each person may see and change only their own shop's jobs. Only a `manager` may change a `price`, anyone in the shop may change `status`, and no other field can be changed (`403` for a change they may not make, and nothing is saved). Another shop's job is `404`. Every successful change adds a row to `audit` with who did it and which job. There are several holes. Find them all.
== file server.js
import express from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());
app.use(requireUser);

app.get('/jobs', (req, res) => {
  const rows = db.prepare('select id, bike, status, price from jobs where shop_id = ?')
    .all(req.query.shop ?? req.user.shop_id);
  res.json(rows);
});

app.get('/jobs/:id', (req, res) => {
  const job = db.prepare('select id, bike, status, price, shop_id from jobs where id = ?').get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Not found' });
  res.json(job);
});

app.get('/totals', (req, res) => {
  res.json(db.prepare('select count(*) as jobs, sum(price) as total from jobs').get());
});

app.patch('/jobs/:id', (req, res) => {
  for (const [column, value] of Object.entries(req.body)) {
    db.prepare(`update jobs set ${column} = ? where id = ?`).run(value, req.params.id);
  }
  res.status(204).end();
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, shop_id integer not null, role text not null);
  create table jobs (id integer primary key, shop_id integer not null, bike text, status text, price integer);
  create table audit (id integer primary key, user_id integer not null, job_id integer not null, what text);
  insert into users values (1, 1, 'mechanic'), (2, 1, 'manager'), (3, 2, 'manager');
  insert into jobs values (1, 1, 'Blue tourer', 'waiting', 4000), (2, 2, 'Red folder', 'waiting', 9000);
`);
== lock auth.js
import { db } from './db.js';

// Stands in for the session lookup.
export function requireUser(req, res, next) {
  const user = db.prepare('select * from users where id = ?').get(req.get('x-user') ?? null);
  if (!user) return res.status(401).json({ error: 'Log in first' });
  req.user = user;
  next();
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());
app.use(requireUser);

const findJob = (req) => db.prepare('select id, bike, status, price from jobs where id = ? and shop_id = ?')
  .get(req.params.id, req.user.shop_id);
const WHO = { status: ['mechanic', 'manager'], price: ['manager'] };

app.get('/jobs', (req, res) => {
  res.json(db.prepare('select id, bike, status, price from jobs where shop_id = ?').all(req.user.shop_id));
});

app.get('/jobs/:id', (req, res) => {
  const job = findJob(req);
  if (!job) return res.status(404).json({ error: 'Not found' });
  res.json(job);
});

app.get('/totals', (req, res) => {
  res.json(db.prepare('select count(*) as jobs, sum(price) as total from jobs where shop_id = ?').get(req.user.shop_id));
});

app.patch('/jobs/:id', (req, res) => {
  if (!findJob(req)) return res.status(404).json({ error: 'Not found' });
  const changes = Object.entries(req.body ?? {});
  const allowed = ([field]) => Object.hasOwn(WHO, field) && WHO[field].includes(req.user.role);
  if (!changes.every(allowed)) return res.status(403).json({ error: 'Not allowed' });
  for (const [column, value] of changes) {
    db.prepare(`update jobs set ${column} = ? where id = ? and shop_id = ?`).run(value, req.params.id, req.user.shop_id);
    db.prepare('insert into audit (user_id, job_id, what) values (?, ?, ?)').run(req.user.id, req.params.id, column);
  }
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | fixing the single job and the list, and leaving the totals summing every shop
import express from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());
app.use(requireUser);

const findJob = (req) => db.prepare('select id, bike, status, price from jobs where id = ? and shop_id = ?').get(req.params.id, req.user.shop_id);
const WHO = { status: ['mechanic', 'manager'], price: ['manager'] };

app.get('/jobs', (req, res) => res.json(db.prepare('select id, bike, status, price from jobs where shop_id = ?').all(req.user.shop_id)));
app.get('/jobs/:id', (req, res) => {
  const job = findJob(req);
  if (!job) return res.status(404).json({ error: 'Not found' });
  res.json(job);
});
app.get('/totals', (req, res) => res.json(db.prepare('select count(*) as jobs, sum(price) as total from jobs').get()));
app.patch('/jobs/:id', (req, res) => {
  if (!findJob(req)) return res.status(404).json({ error: 'Not found' });
  const changes = Object.entries(req.body ?? {});
  if (!changes.every(([f]) => Object.hasOwn(WHO, f) && WHO[f].includes(req.user.role))) return res.status(403).end();
  for (const [column, value] of changes) {
    db.prepare(`update jobs set ${column} = ? where id = ?`).run(value, req.params.id);
    db.prepare('insert into audit (user_id, job_id, what) values (?, ?, ?)').run(req.user.id, req.params.id, column);
  }
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | saving field by field and refusing only when it reaches a forbidden one
import express from 'express';
import { db } from './db.js';
import { requireUser } from './auth.js';

const app = express();
app.use(express.json());
app.use(requireUser);

const findJob = (req) => db.prepare('select id, bike, status, price from jobs where id = ? and shop_id = ?').get(req.params.id, req.user.shop_id);
const WHO = { status: ['mechanic', 'manager'], price: ['manager'] };

app.get('/jobs', (req, res) => res.json(db.prepare('select id, bike, status, price from jobs where shop_id = ?').all(req.user.shop_id)));
app.get('/jobs/:id', (req, res) => {
  const job = findJob(req);
  if (!job) return res.status(404).json({ error: 'Not found' });
  res.json(job);
});
app.get('/totals', (req, res) => res.json(db.prepare('select count(*) as jobs, sum(price) as total from jobs where shop_id = ?').get(req.user.shop_id)));
app.patch('/jobs/:id', (req, res) => {
  if (!findJob(req)) return res.status(404).json({ error: 'Not found' });
  for (const [column, value] of Object.entries(req.body ?? {})) {
    if (!Object.hasOwn(WHO, column) || !WHO[column].includes(req.user.role)) return res.status(403).end();
    db.prepare(`update jobs set ${column} = ? where id = ?`).run(value, req.params.id);
    db.prepare('insert into audit (user_id, job_id, what) values (?, ?, ?)').run(req.user.id, req.params.id, column);
  }
  res.status(204).end();
});

app.listen(3000);
== tests
const as = (id) => ({ 'x-user': String(id) });
const job = (id) => db('select * from jobs where id = ?', id)[0];

test('you see your own shop, and asking for another changes nothing', async () => {
  expect((await api.get('/jobs', undefined, as(1))).data.map((j) => j.id)).toEqual([1]);
  expect((await api.get('/jobs?shop=2', undefined, as(1))).data.map((j) => j.id)).toEqual([1]);
});
test('another shop\'s job looks missing, to read or to change', async () => {
  expect((await api.get('/jobs/2', undefined, as(1))).status).toBe(404);
  expect((await api.patch('/jobs/2', { status: 'done' }, as(2))).status).toBe(404);
  expect(job(2).status).toBe('waiting');
});
test('totals count your shop only', async () => {
  expect((await api.get('/totals', undefined, as(2))).data).toEqual({ jobs: 1, total: 4000 });
});
test('a mechanic moves status but cannot touch the price', async () => {
  expect((await api.patch('/jobs/1', { status: 'done' }, as(1))).status).toBeLessThan(300);
  expect((await api.patch('/jobs/1', { price: 1 }, as(1))).status).toBe(403);
  expect(job(1)).toMatchObject({ status: 'done', price: 4000 });
});
test('a mixed request saves nothing', async () => {
  expect((await api.patch('/jobs/1', { status: 'done', price: 1 }, as(1))).status).toBe(403);
  expect(job(1)).toMatchObject({ status: 'waiting', price: 4000 });
});
test('nobody can move a job to another shop', async () => {
  expect((await api.patch('/jobs/1', { shop_id: 2 }, as(2))).status).toBe(403);
  expect(job(1).shop_id).toBe(1);
});
test('a successful change is recorded, a refused one changes nothing', async () => {
  await api.patch('/jobs/1', { price: 4500 }, as(2));
  await api.patch('/jobs/1', { price: 1 }, as(1));
  const rows = db('select user_id, job_id from audit');
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ user_id: 2, job_id: 1 });
});
== hint
Go route by route and ask: whose rows can this touch? Then for the PATCH: which fields, and by whom?
== hint
Find the job with `id` and `shop_id` together before anything else. Then check every field, and only then write.
== hint
A small table such as `{ status: [...], price: [...] }` decides fields. A field that isn't in it is refused, which also protects `shop_id`.
== why
The holes were a tenant taken from the address, a lookup by id alone, a total with no filter, and a loop that wrote any column the caller named. The column name is pasted into SQL, so the table of allowed fields also closes an injection.
@end

The `audit` table answers "who changed this price?" a month later. Record who, what, which record and when, send refused attempts to your logs, and don't let the application's ordinary routes edit or delete it.

@ask
? Where should checks live?
As close to the data as you can: in the query, or in one function that every route calls before touching the row. A check in route middleware alone gets forgotten when someone adds a second route to the same table.
? Aren't long random ids enough?
They make guessing hard, but ids leak through shared links, logs and screenshots. Check anyway.
? Can the database enforce this?
PostgreSQL has row level security, which filters rows by rules inside the database. It's a strong second layer. SQLite doesn't have it.
@end

@card What three levels of permission check are there? :: The operation, the particular record, and the individual fields.
@card What is default deny? :: Refuse unless a rule explicitly allows. New roles and actions then start with no access.
@card Where do you check that a row belongs to the caller? :: In the query or right beside it, on every route that reads, writes, lists or counts.
@card Where may a server get the caller's identity and tenant from? :: Only from the verified session or token, never from the body or address.
