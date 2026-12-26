---
title: Whose is this?
goal: Enforce access on every object, action, field and branch.
min: 20
v: 2
needs: api/express, sql/select
---
Priya works the desk at Toolshed's Northside branch. She's signed in, with a second factor, and all of that is in order. The server now knows **who** she is. It still has to decide, request by request, **whether** she may do what she asks.

@flow Signed in is only the first question
== between Priya's browser | Toolshed
== steps
1 > 2 `GET /loans/18`, with her session cookie
2 . who is it? Priya, Northside desk
2 . may she see loan 18?
2 > 1 the answer to the second question
@end

The first question is **authentication**, the second **authorisation**. A web framework can tell you a user is signed in. It has no idea that loan 18 belongs to the Riverside branch. That knowledge is yours, which is one reason broken access control is first on the OWASP Top 10:2025.

@quiz Priya's screen shows only Northside loans. She changes the address from `/loans/17` to `/loans/18`, a Riverside loan. The server checks that she's signed in and returns it. What's missing?
- A second factor on this route | She'd pass it. The problem isn't who she is.
+ A check that this particular loan is one she may see | Right. The list was filtered, but the single loan was handed to anyone signed in.
- A longer, unguessable loan id | It makes 18 harder to find. It doesn't stop her opening a link someone sends her or one she finds in a log.
- Hiding the loan page's link from other branches | There's no link to hide. She typed the address.
@end

@word authorisation :: Deciding whether a signed-in person may do this particular thing.

## Three levels of one question

@pic Three gates a request passes
<svg viewBox="0 0 460 252">
  <rect class="box" x="100" y="10" width="260" height="58" rx="10"/>
  <text x="230" y="35">function</text>
  <text class="soft" x="230" y="58">may you do this at all?</text>
  <path d="M230 68v28"/>
  <rect class="box" x="100" y="96" width="260" height="58" rx="10"/>
  <text x="230" y="121">object</text>
  <text class="soft" x="230" y="144">to this record?</text>
  <path d="M230 154v28"/>
  <rect class="box" x="100" y="182" width="260" height="58" rx="10"/>
  <text x="230" y="207">field</text>
  <text class="soft" x="230" y="230">to this property of it?</text>
</svg>
== alt
A request passes three checks in turn: the function, the object and the field.
@end

@rule What a request has to pass
1. **Function**: may this kind of user call this operation at all? (Only managers may change roles.)
2. **Object**: may they use **this** record? (Priya may return a Northside loan, not a Riverside one.) A missing check here is often called IDOR, insecure direct object reference.
3. **Field**: may they read or set **this property** of it? (Staff see `deposit_note`, members don't. Nobody sets their own `role`.)

For all three: check on the server, on every request. Take identity from the session, never from the body, the address or a header the caller writes. **Deny by default**: if no rule allows it, refuse.
@end

For all three: check on the server, on every request. Take identity from the session, never from the body, the address or a header the caller writes. And **deny by default**: if no rule allows it, refuse.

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

## Every query carries the branch

Here is Priya trying four things.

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

### Keeping branches apart

In a system shared by several groups, each group is a **tenant**: branches here, customer companies in business software. Keeping them apart is **tenant isolation**. It has to hold everywhere data goes: queries, cache keys, file paths, background jobs and exports. The tenant comes from the session.

@word tenant, tenants :: One of the groups sharing a system, such as one branch, whose data the others mustn't see.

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

Putting all of `req.body` into a record lets the caller set every property. Returning a whole row shows every column.

@pic What goes in and what comes out
<svg viewBox="0 0 460 190">
  <rect class="mark" x="10" y="24" width="120" height="130" rx="10"/>
  <text x="70" y="54">sent in</text>
  <text class="code" x="70" y="90">phone</text>
  <text class="code" x="70" y="126">role</text>
  <rect class="main" x="170" y="24" width="120" height="130" rx="10"/>
  <text x="230" y="84">your list</text>
  <text class="soft" x="230" y="110">both ways</text>
  <rect class="box" x="330" y="24" width="120" height="130" rx="10"/>
  <text x="390" y="54">saved</text>
  <text class="code" x="390" y="90">phone</text>
  <path d="M136 89h28M296 89h28"/>
  <text class="soft" x="230" y="180">anything not on the list is left out</text>
</svg>
== alt
A request sends phone and role. Only what's on your list gets through, so phone is saved and role is dropped.
@end

So name what's accepted and what's sent, separately for each kind of user.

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

## Caches and finer rules

A cache forgets tenants easily, because the check happens when the value is **made** and not when it's handed out.

In the dashboard below, `loadStats(branch, month)` runs the database query and `cache` keeps its result.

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

### When a job title isn't enough

A **role** check asks what your job is. "Desk staff may return loans" says nothing about which loans. Real rules look at **attributes** of the user and the record (branch, status) or at their **relationship** (this is my loan). Put them in one function that every route calls:

```js
function canReturn(user, loan) {
  return user.role === 'desk'
    && user.branch === loan.branch
    && user.id !== loan.memberId
    && loan.status === 'out';
}
```

@pic Every line must hold before the answer is yes
<svg viewBox="0 0 460 246">
  <rect class="box" x="10" y="10" width="440" height="226" rx="12"/>
  <text x="230" y="36">role: desk staff</text>
  <rect class="box" x="40" y="52" width="380" height="168" rx="10"/>
  <text x="230" y="78">attribute: same branch</text>
  <rect class="box" x="70" y="94" width="320" height="110" rx="8"/>
  <text x="230" y="120">relationship: not your own loan</text>
  <rect class="main" x="100" y="136" width="260" height="52" rx="8"/>
  <text x="230" y="167">and the tool is out</text>
</svg>
== alt
Four conditions, each inside the one before: desk staff, same branch, not their own loan, and the tool is out.
@end

## Finding the routes you forgot

The usual bug isn't a wrong rule. It's a route that never asks. To find those, write a **matrix**: every route down the side, every kind of user across the top, and in each cell what should happen.

@pic A small matrix
<svg viewBox="0 0 460 170">
  <text class="soft" x="190" y="24">member</text>
  <text class="soft" x="290" y="24">desk</text>
  <text class="soft" x="390" y="24">manager</text>
  <text class="start" x="10" y="64">view loan</text>
  <text class="start" x="10" y="108">deposit</text>
  <rect class="good" x="145" y="40" width="90" height="36" rx="6"/>
  <text x="190" y="63">own</text>
  <rect class="good" x="245" y="40" width="90" height="36" rx="6"/>
  <text x="290" y="63">branch</text>
  <rect class="good" x="345" y="40" width="90" height="36" rx="6"/>
  <text x="390" y="63">branch</text>
  <rect class="bad" x="145" y="84" width="90" height="36" rx="6"/>
  <text x="190" y="107">no</text>
  <rect class="bad" x="245" y="84" width="90" height="36" rx="6"/>
  <text x="290" y="107">no</text>
  <rect class="good" x="345" y="84" width="90" height="36" rx="6"/>
  <text x="390" y="107">branch</text>
  <text class="soft" x="230" y="156">then try every cell</text>
</svg>
== alt
Two routes against three kinds of user. Viewing a loan is allowed for own or branch loans; changing a deposit only for a manager of the branch.
@end

A kind of user you only imagine as friendly is a column you'll skip. Run checks like these only against your own apps, or ones you have written permission to test.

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

@ask
? 403 or 404?
`404` when knowing the record exists would tell an outsider something. `403` when the person may know it exists but may not do this. Be consistent.
? If ids are long random strings, is the object check still needed?
Yes. Ids travel in links, emails, logs and screenshots. Random ids slow down guessing and nothing else.
? Can't one middleware do all of it?
It can do the function level, a role for a route. The object level needs the record, so it lives in the query or in a check beside it.
@end

@card What are the three levels of authorisation? :: Function (this operation), object (this record), field (this property).
@card Where does the tenant for a query come from? :: The signed-in session, never the request.
@card Name two places tenant isolation is forgotten besides queries. :: Cache keys, exports, file paths, background jobs.
@card How do you find a forgotten check? :: A matrix of every route against every kind of user, turned into tests that expect refusals.
