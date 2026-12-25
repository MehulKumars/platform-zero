---
title: Whose is this?
goal: Enforce access on every object, action, field and branch.
min: 30
needs: api/express, sql/select
---
Priya works the desk at Toolshed's Northside branch. She's signed in, with a second factor, and everything about that is in order. The server now knows **who** she is. It still has to decide, request by request, **whether** she may do what she's asking.

The first question is **authentication**, the second **authorisation**. A web framework handles routes and can tell you a user is signed in. It has no idea that loan 42 belongs to Riverside, or that desk staff don't set roles. That knowledge is yours, which is one reason broken access control is first on the OWASP Top 10:2025.

@quiz Priya's screen shows only Northside loans. She changes the address from `/loans/17` to `/loans/18`, a Riverside loan. The server checks that she's signed in and returns it. What's missing?
- A second factor on this route | She'd pass it. The problem isn't who she is.
+ A check that this particular loan is one she may see | Right. The list was filtered, but the single loan was handed to anyone signed in.
- A longer, unguessable loan id | It makes 18 harder to find. It doesn't stop her opening a link someone sends her or one she finds in a log.
- Hiding the loan page's link from other branches | There's no link to hide. She typed the address.
@end

## Three levels of the same question

@rule What a request has to pass
1. **Function**: may this kind of user call this operation at all? (Only managers may change roles.)
2. **Object**: may they use **this** record? (Priya may return a Northside loan, not a Riverside one.) A missing check here is often called IDOR, insecure direct object reference.
3. **Field**: may they read or set **this property** of it? (Staff see `deposit_note`, members don't. Nobody sets their own `role`.)

For all three: check on the server, on every request. Take identity from the session, never from the body, the address or a header the caller writes. **Deny by default**: if no rule allows it, refuse.
@end

@sort Which check is missing?
== buckets
Function
Object
Field
== items
2 A member changes the number in the address and reads another member's loan history | The operation is fine for members. That record isn't theirs.
1 A member posts to `/staff/tools/retire` and it works | Members shouldn't be able to run that operation on any tool.
3 A member adds `"role": "staff"` to the profile they're saving | Editing the profile is allowed, and so is this object. That property isn't theirs to set.
3 The member's own loan is returned with the staff's private note in it | The object is theirs. One property of it isn't for them.
2 A Northside volunteer marks a Riverside loan returned | Returning loans is their job, for their branch's loans.
1 A desk volunteer opens the page that exports the whole membership | Exporting is a manager's operation.
== why
One route can fail at one level and be perfect at the other two, so ask all three questions separately.
@end

## Following one person through four routes

@walk text Priya (desk staff, Northside) tries four things
== step
| row Priya: staff | Northside
Her session says who she is, her role and her branch. All three come from the server's records.
== step
| row Request: GET /loans
Function: staff may list loans. Object: the query adds `where branch_id = Northside`. She sees her branch's loans.
== step
| row Request: GET /loans/18
| ask: Loan 18 is Riverside's. What should the answer be? :: 404, as if there were no loan 18 | 200, staff may view loans | 500
Function: allowed. Object: refused, because the query asks for loan 18 **and** Northside and finds nothing. `404` doesn't reveal that the loan exists.
== step
| row Request: PATCH /loans/17 with waived = true
Object: loan 17 is Northside's. Field: waiving a late fee is a manager's decision, so the `waived` field is not accepted from her.
== step
| row Request: GET /export
Function: export is for managers. Refused before any data is read. She may know the feature exists, so `403` is fine here.
@end

In a system shared by several groups (branches here, customer companies in business software), each group is a **tenant**, and keeping them apart is **tenant isolation**. It has to hold everywhere data goes: queries, cache keys, file paths, background jobs, exports. The tenant comes from the session.

@web api One branch at a time
The `x-staff` header stands in for a signed-in session. Every one of these three routes must only ever show the signed-in person's branch. A loan from another branch must answer exactly like a missing one.
== file server.js
import express from 'express';
import { db } from './db.js';
import { requireStaff } from './auth.js';

const app = express();
app.use(requireStaff); // sets req.staff = { id, branch, role }

app.get('/loans', (req, res) => {
  const branch = req.query.branch ?? req.staff.branch;
  res.json(db.prepare('select * from loans where branch = ?').all(branch));
});

app.get('/loans/:id', (req, res) => {
  const loan = db.prepare('select * from loans where id = ?').get(req.params.id);
  if (!loan) return res.status(404).json({ error: 'Not found' });
  res.json(loan);
});

app.get('/export', (req, res) => {
  const rows = db.prepare('select * from loans').all();
  res.type('text/csv').send(rows.map((r) => `${r.id},${r.branch},${r.borrower}`).join('\n'));
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table loans (id integer primary key, branch text not null, tool text, borrower text);
  insert into loans values
    (17, 'north', 'ladder', 'Amara'),
    (18, 'river', 'pressure washer', 'Bo'),
    (19, 'north', 'drill', 'Chidi');
`);
== lock auth.js
const staff = {
  priya: { id: 1, branch: 'north', role: 'desk' },
  femi: { id: 2, branch: 'river', role: 'desk' },
};

export function requireStaff(req, res, next) {
  const who = staff[req.get('x-staff')];
  if (!who) return res.status(401).json({ error: 'Sign in first' });
  req.staff = who;
  next();
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { requireStaff } from './auth.js';

const app = express();
app.use(requireStaff); // sets req.staff = { id, branch, role }

app.get('/loans', (req, res) => {
  res.json(db.prepare('select * from loans where branch = ?').all(req.staff.branch));
});

app.get('/loans/:id', (req, res) => {
  const loan = db.prepare('select * from loans where id = ? and branch = ?').get(req.params.id, req.staff.branch);
  if (!loan) return res.status(404).json({ error: 'Not found' });
  res.json(loan);
});

app.get('/export', (req, res) => {
  const rows = db.prepare('select * from loans where branch = ?').all(req.staff.branch);
  res.type('text/csv').send(rows.map((r) => `${r.id},${r.branch},${r.borrower}`).join('\n'));
});

app.listen(3000);
== wrong server.js | scoping the pages people see and forgetting the export
import express from 'express';
import { db } from './db.js';
import { requireStaff } from './auth.js';

const app = express();
app.use(requireStaff);

app.get('/loans', (req, res) => {
  res.json(db.prepare('select * from loans where branch = ?').all(req.staff.branch));
});

app.get('/loans/:id', (req, res) => {
  const loan = db.prepare('select * from loans where id = ? and branch = ?').get(req.params.id, req.staff.branch);
  if (!loan) return res.status(404).json({ error: 'Not found' });
  res.json(loan);
});

app.get('/export', (req, res) => {
  const rows = db.prepare('select * from loans').all();
  res.type('text/csv').send(rows.map((r) => `${r.id},${r.branch},${r.borrower}`).join('\n'));
});

app.listen(3000);
== wrong server.js | letting the address choose the branch
import express from 'express';
import { db } from './db.js';
import { requireStaff } from './auth.js';

const app = express();
app.use(requireStaff);

app.get('/loans', (req, res) => {
  res.json(db.prepare('select * from loans where branch = ?').all(req.query.branch ?? req.staff.branch));
});

app.get('/loans/:id', (req, res) => {
  const loan = db.prepare('select * from loans where id = ? and branch = ?').get(req.params.id, req.staff.branch);
  if (!loan) return res.status(404).json({ error: 'Not found' });
  res.json(loan);
});

app.get('/export', (req, res) => {
  const rows = db.prepare('select * from loans where branch = ?').all(req.staff.branch);
  res.type('text/csv').send(rows.map((r) => `${r.id},${r.branch},${r.borrower}`).join('\n'));
});

app.listen(3000);
== tests
const priya = { 'x-staff': 'priya' };
const get = (url) => api.get(url, undefined, priya);

test('your branch list holds your branch only', async () => {
  expect((await get('/loans')).data.map((l) => l.id)).toEqual([17, 19]);
});
test('asking for another branch by name changes nothing', async () => {
  expect((await get('/loans?branch=river')).data.map((l) => l.id)).toEqual([17, 19]);
});
test('your own loan opens', async () => {
  expect((await get('/loans/17')).data.borrower).toBe('Amara');
});
test('another branch\'s loan looks missing', async () => {
  const other = await get('/loans/18');
  const missing = await get('/loans/999');
  expect(other.status).toBe(404);
  expect(other.data).toEqual(missing.data);
});
test('the export holds your branch only', async () => {
  const r = await get('/export');
  expect(r.text).toContain('Amara');
  expect(r.text).not.toContain('Bo');
});
== hint
`req.staff.branch` is the only branch this request may see. All three queries need it.
== hint
Ignore `req.query.branch` entirely.
== why
A list and a single item are easy to remember. Exports, reports and search results are where the missing `where` usually hides. Some databases, PostgreSQL among them, can enforce a row rule themselves (row level security), which is a good second layer under your queries.
@end

## Fields, both ways

Spreading `req.body` into an update lets the caller set every column, and returning whole rows shows every column. Name what's accepted and what's sent, separately for each kind of user.

@web api Pick the fields
A member edits their own profile. They may set `name` and `phone`, nothing else. The reply holds `id`, `name`, `phone` and `role`, never `staff_note`.
== file server.js
import express from 'express';
import { members } from './data.js';

const app = express();
app.use(express.json());

app.patch('/me', (req, res) => {
  const me = members.get(req.get('x-member')); // stands in for the session
  if (!me) return res.status(401).json({ error: 'Sign in first' });
  Object.assign(me, req.body);
  res.json(me);
});

app.listen(3000);
== lock data.js
export const members = new Map([
  ['dana', { id: 4, name: 'Dana', phone: '0100', role: 'member', staff_note: 'Returned a saw late twice' }],
]);
== solve server.js
import express from 'express';
import { members } from './data.js';

const app = express();
app.use(express.json());

app.patch('/me', (req, res) => {
  const me = members.get(req.get('x-member')); // stands in for the session
  if (!me) return res.status(401).json({ error: 'Sign in first' });
  for (const field of ['name', 'phone']) {
    if (typeof req.body?.[field] === 'string') me[field] = req.body[field];
  }
  const { id, name, phone, role } = me;
  res.json({ id, name, phone, role });
});

app.listen(3000);
== wrong server.js | blocking the one field you thought of
import express from 'express';
import { members } from './data.js';

const app = express();
app.use(express.json());

app.patch('/me', (req, res) => {
  const me = members.get(req.get('x-member'));
  if (!me) return res.status(401).json({ error: 'Sign in first' });
  delete req.body.role;
  Object.assign(me, req.body);
  const { staff_note, ...safe } = me;
  res.json(safe);
});

app.listen(3000);
== wrong server.js | filtering the input and returning the whole record
import express from 'express';
import { members } from './data.js';

const app = express();
app.use(express.json());

app.patch('/me', (req, res) => {
  const me = members.get(req.get('x-member'));
  if (!me) return res.status(401).json({ error: 'Sign in first' });
  for (const field of ['name', 'phone']) {
    if (typeof req.body?.[field] === 'string') me[field] = req.body[field];
  }
  res.json(me);
});

app.listen(3000);
== tests
const patch = (body) => api.patch('/me', body, { 'x-member': 'dana' });
const dana = () => load('data.js').members.get('dana');

test('name and phone can be changed', async () => {
  await patch({ name: 'Dana K', phone: '0199' });
  expect(dana()).toMatchObject({ name: 'Dana K', phone: '0199' });
});
test('role, id and notes cannot', async () => {
  await patch({ role: 'manager', id: 1, staff_note: '' });
  expect(dana()).toMatchObject({ role: 'member', id: 4, staff_note: 'Returned a saw late twice' });
});
test('the reply leaves the staff note out', async () => {
  const r = await patch({ phone: '0101' });
  expect(r.data).toEqual({ id: 4, name: 'Dana', phone: '0101', role: 'member' });
});
== hint
Loop over `['name', 'phone']` and copy only those.
== hint
Build the reply from named properties: `const { id, name, phone, role } = me;`.
== why
A block list has to be right about every field that exists and every field added next year. An allow list is wrong only in the safe direction: something new doesn't work until you name it.
@end

Caches forget tenants easily, because the check happens when the value is **made** and not when it's handed out.

@spot js Femi at Riverside sometimes sees Northside's numbers. Which line is to blame?
== code
app.get('/dashboard', requireStaff, async (req, res) => {
  const branch = req.staff.branch;  ~~ The branch comes from the session, as it should.
  const key = `dashboard:${req.query.month}`; //!!
  let stats = await cache.get(key);  ~~ Reading a cache is fine if the key says whose value it is.
  if (!stats) {
    stats = await loadStats(branch, req.query.month);  ~~ The query is scoped to the branch.
    await cache.set(key, stats, 300);  ~~ Keeping it five minutes is a freshness choice.
  }
  res.json(stats);
});
== why
The key leaves out the branch, so whoever asks first fills it for everyone. Put the tenant in every key: `dashboard:${branch}:${month}`. The same goes for upload folders and queued jobs.
@end

## When roles aren't enough

A **role** check asks what your job is. It gets coarse fast: "desk staff may return loans" says nothing about which loans. Real rules look at **attributes** of the user and the record (branch, status) or at their **relationship** (this is my loan). Put them in one function that every route calls.

@code js One function, one table
`can(user, action, loan)` returns `true` or `false`. Members may `view` and `cancel` their own loans, and cancel only while the status is `'reserved'`. Desk staff may `view` and `return` loans of their branch, returning only if `'out'`. Managers may do everything desk staff may, plus `waive` fees, in their branch. Nobody may waive or return their own loan. Everything else is `false`.
== starter
function can(user, action, loan) {
  if (user.role === 'manager') return true;
  return false;
}
== solution
function can(user, action, loan) {
  if (!user) return false;
  const mine = user.id === loan.memberId;
  if (mine && (action === 'view' || (action === 'cancel' && loan.status === 'reserved'))) return true;
  const staff = (user.role === 'desk' || user.role === 'manager') && user.branch === loan.branch;
  if (!staff) return false;
  if (action === 'view') return true;
  if (mine) return false;
  if (action === 'return') return loan.status === 'out';
  if (action === 'waive') return user.role === 'manager';
  return false;
}
== tests
const lent = { memberId: 9, branch: 'north', status: 'out' };
const reserved = { memberId: 9, branch: 'north', status: 'reserved' };
const member = { id: 9, role: 'member' };
const other = { id: 8, role: 'member' };
const desk = { id: 1, role: 'desk', branch: 'north' };
const boss = { id: 2, role: 'manager', branch: 'north' };
const away = { id: 3, role: 'manager', branch: 'river' };

check("members view their own loan", can(member, 'view', lent), true);
check("and nobody else's", can(other, 'view', lent), false);
check("they cancel while reserved", can(member, 'cancel', reserved), true);
check("not once the tool is out", can(member, 'cancel', lent), false);
check("desk returns a loan that is out", can(desk, 'return', lent), true);
check("not a reservation", can(desk, 'return', reserved), false);
check("desk cannot waive", can(desk, 'waive', lent), false);
check("a manager can", can(boss, 'waive', lent), true);
check("another branch's manager can do nothing", ['view', 'return', 'waive'].map((a) => can(away, a, lent)), [false, false, false]);
check("a manager cannot waive their own fee", can(boss, 'waive', { ...lent, memberId: 2 }), false);
check("a manager can view their own loan", can(boss, 'view', { ...lent, memberId: 2 }), true);
check("an unknown action is refused", can(boss, 'delete', lent), false);
check("a missing user is refused", can(undefined, 'view', lent), false);
== wrong
function can(user, action, loan) {
  if (!user) return false;
  if (user.id === loan.memberId) return action === 'view' || (action === 'cancel' && loan.status === 'reserved');
  if (user.role === 'manager') return action !== 'delete';
  if (user.role === 'desk' && user.branch === loan.branch) return action === 'view' || (action === 'return' && loan.status === 'out');
  return false;
}
== hint
Handle the member's own rights first. Then work out "is staff **for this loan's branch**" once.
== hint
The "not your own" rule comes after `view` and before `return` and `waive`. End with `return false`.
== why
Two thirds of those checks expect `false`. That's the shape of a good access test: for every "may", several "may not".
@end

## Finding the routes you forgot

The usual bug isn't a wrong rule. It's a route that never asks. To find those, write a **matrix**: every route down the side, every kind of user across the top, and in each cell what should happen. Then try each cell. A kind of user you only imagine as friendly is a column you'll skip.

@web api Six routes, two holes
Two of these six routes forget a check. Work out who should be allowed what, find both, and fix them. The rules: members see and change **only their own** things. Staff act **only within their branch**. Only a manager may change a deposit. Refusals on another person's or branch's record are `404`, and a wrong role is `403`.
== file server.js
import express from 'express';
import { loans, tools, deposits, user } from './data.js';

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.user = user(req.get('x-user'));
  if (!req.user) return res.status(401).json({ error: 'Sign in first' });
  next();
});

const no = (res, status) => res.status(status).json({ error: 'Refused' });
const isStaff = (u) => u.role !== 'member';

app.get('/loans/:id', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!loan || !(isStaff(req.user) ? loan.branch === req.user.branch : loan.memberId === req.user.id)) return no(res, 404);
  res.json(loan);
});

app.post('/loans/:id/extend', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!loan) return no(res, 404);
  loan.days += 7;
  res.json(loan);
});

app.post('/loans/:id/return', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!isStaff(req.user)) return no(res, 403);
  if (!loan || loan.branch !== req.user.branch) return no(res, 404);
  loan.returned = true;
  res.json(loan);
});

app.get('/members/:id/history', (req, res) => {
  if (+req.params.id !== req.user.id) return no(res, 404);
  res.json([...loans.values()].filter((l) => l.memberId === req.user.id));
});

app.post('/tools/:id/retire', (req, res) => {
  const tool = tools.get(+req.params.id);
  if (!isStaff(req.user)) return no(res, 403);
  if (!tool || tool.branch !== req.user.branch) return no(res, 404);
  tool.retired = true;
  res.json(tool);
});

app.patch('/deposits/:id', (req, res) => {
  const deposit = deposits.get(+req.params.id);
  if (!isStaff(req.user)) return no(res, 403);
  if (!deposit || deposit.branch !== req.user.branch) return no(res, 404);
  deposit.amount = Number(req.body.amount);
  res.json(deposit);
});

app.listen(3000);
== lock data.js
const users = {
  amara: { id: 1, role: 'member' },
  bo: { id: 2, role: 'member' },
  priya: { id: 10, role: 'desk', branch: 'north' },
  femi: { id: 11, role: 'desk', branch: 'river' },
  nadia: { id: 12, role: 'manager', branch: 'north' },
};
export const user = (name) => users[name];
export const loans = new Map([[17, { id: 17, memberId: 1, branch: 'north', days: 7, returned: false }]]);
export const tools = new Map([[5, { id: 5, branch: 'north', retired: false }]]);
export const deposits = new Map([[3, { id: 3, branch: 'north', amount: 20 }]]);
== solve server.js
import express from 'express';
import { loans, tools, deposits, user } from './data.js';

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.user = user(req.get('x-user'));
  if (!req.user) return res.status(401).json({ error: 'Sign in first' });
  next();
});

const no = (res, status) => res.status(status).json({ error: 'Refused' });
const isStaff = (u) => u.role !== 'member';
const reaches = (u, loan) => (isStaff(u) ? loan.branch === u.branch : loan.memberId === u.id);

app.get('/loans/:id', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!loan || !reaches(req.user, loan)) return no(res, 404);
  res.json(loan);
});

app.post('/loans/:id/extend', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!loan || !reaches(req.user, loan)) return no(res, 404);
  loan.days += 7;
  res.json(loan);
});

app.post('/loans/:id/return', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!isStaff(req.user)) return no(res, 403);
  if (!loan || loan.branch !== req.user.branch) return no(res, 404);
  loan.returned = true;
  res.json(loan);
});

app.get('/members/:id/history', (req, res) => {
  if (+req.params.id !== req.user.id) return no(res, 404);
  res.json([...loans.values()].filter((l) => l.memberId === req.user.id));
});

app.post('/tools/:id/retire', (req, res) => {
  const tool = tools.get(+req.params.id);
  if (!isStaff(req.user)) return no(res, 403);
  if (!tool || tool.branch !== req.user.branch) return no(res, 404);
  tool.retired = true;
  res.json(tool);
});

app.patch('/deposits/:id', (req, res) => {
  const deposit = deposits.get(+req.params.id);
  if (req.user.role !== 'manager') return no(res, 403);
  if (!deposit || deposit.branch !== req.user.branch) return no(res, 404);
  deposit.amount = Number(req.body.amount);
  res.json(deposit);
});

app.listen(3000);
== wrong server.js | fixing the obvious hole and stopping there
import express from 'express';
import { loans, tools, deposits, user } from './data.js';

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.user = user(req.get('x-user'));
  if (!req.user) return res.status(401).json({ error: 'Sign in first' });
  next();
});

const no = (res, status) => res.status(status).json({ error: 'Refused' });
const isStaff = (u) => u.role !== 'member';
const reaches = (u, loan) => (isStaff(u) ? loan.branch === u.branch : loan.memberId === u.id);

app.get('/loans/:id', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!loan || !reaches(req.user, loan)) return no(res, 404);
  res.json(loan);
});

app.post('/loans/:id/extend', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!loan || !reaches(req.user, loan)) return no(res, 404);
  loan.days += 7;
  res.json(loan);
});

app.post('/loans/:id/return', (req, res) => {
  const loan = loans.get(+req.params.id);
  if (!isStaff(req.user)) return no(res, 403);
  if (!loan || loan.branch !== req.user.branch) return no(res, 404);
  loan.returned = true;
  res.json(loan);
});

app.get('/members/:id/history', (req, res) => {
  if (+req.params.id !== req.user.id) return no(res, 404);
  res.json([...loans.values()].filter((l) => l.memberId === req.user.id));
});

app.post('/tools/:id/retire', (req, res) => {
  const tool = tools.get(+req.params.id);
  if (!isStaff(req.user)) return no(res, 403);
  if (!tool || tool.branch !== req.user.branch) return no(res, 404);
  tool.retired = true;
  res.json(tool);
});

app.patch('/deposits/:id', (req, res) => {
  const deposit = deposits.get(+req.params.id);
  if (!isStaff(req.user)) return no(res, 403);
  if (!deposit || deposit.branch !== req.user.branch) return no(res, 404);
  deposit.amount = Number(req.body.amount);
  res.json(deposit);
});

app.listen(3000);
== tests
const as = (name) => ({ 'x-user': name });
const data = () => load('data.js');
const extend = (who) => api.post('/loans/17/extend', {}, as(who));
const deposit = (who) => api.patch('/deposits/3', { amount: 0 }, as(who));

test('a member and their branch desk can extend the loan', async () => {
  expect((await extend('amara')).status).toBe(200);
  expect((await extend('priya')).status).toBe(200);
});
test('another member and another branch cannot extend it', async () => {
  expect((await extend('bo')).status).toBe(404);
  expect((await extend('femi')).status).toBe(404);
  expect(data().loans.get(17).days).toBe(7);
});
test('a manager can change the deposit', async () => {
  expect((await deposit('nadia')).status).toBe(200);
});
test('desk staff and members cannot', async () => {
  expect((await deposit('priya')).status).toBe(403);
  expect((await deposit('amara')).status).toBe(403);
  expect(data().deposits.get(3).amount).toBe(20);
});
test('the other routes still behave', async () => {
  expect((await api.get('/loans/17', undefined, as('amara'))).status).toBe(200);
  expect((await api.get('/members/1/history', undefined, as('amara'))).data).toHaveLength(1);
  expect((await api.post('/loans/17/return', {}, as('priya'))).status).toBe(200);
  expect((await api.post('/tools/5/retire', {}, as('priya'))).status).toBe(200);
  expect((await api.get('/loans/17', undefined, as('bo'))).status).toBe(404);
});
== hint
Go route by route and ask: what stops Bo? What stops Femi? What stops Priya doing a manager's job?
== hint
One route changes a loan without asking whose it is. Another asks "staff?" where the rule says "manager?".
== why
Both holes sit beside routes that get it right, which is why reading feels reassuring and a matrix doesn't. Keep the matrix as a test table, and add a row with every new route.
@end

Run checks like these only against your own apps, or ones you have written permission to test.

@ask
? 403 or 404?
`404` when knowing the record exists would tell an outsider something. `403` when the person may know it exists but may not do this. Be consistent.
? If ids are long random strings, is the object check still needed?
Yes. Ids travel in links, emails, logs and screenshots. Random ids slow down guessing and nothing else.
? Can't one middleware do all of it?
It can do the function level: role for a route. The object level needs the record, so it lives in the query or in a `can` call beside it.
@end

@card What are the three levels of authorisation? :: Function (this operation), object (this record), field (this property).
@card Where does the tenant for a query come from? :: The signed-in session, never the request.
@card Name two places tenant isolation is forgotten besides queries. :: Cache keys, exports, file paths, background jobs.
@card How do you find a forgotten check? :: A matrix of every route against every kind of user, turned into tests that expect refusals.
