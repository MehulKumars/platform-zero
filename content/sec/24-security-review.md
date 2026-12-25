---
title: Looking for it on purpose
goal: Review a change for security, test what must be refused, and report a finding well.
min: 30
needs: work/code-review, work/testing
---
@spot js A change adds a route so members can rename a saved tool list. It passes its test. Which line is wrong?
== code
app.patch('/lists/:id', (req, res) => {
  const user = req.session.userId;  ~~ Identity comes from the session.
  if (!user) return res.sendStatus(401);  ~~ Signed-out callers are refused.
  const name = String(req.body.name ?? '').slice(0, 80);  ~~ The new name is limited.
  db.prepare('update lists set name = ? where id = ?').run(name, req.params.id); //!!
  res.sendStatus(204);  ~~ Nothing to send back.
});
== why
The query uses placeholders, so there's no injection. It also never asks whose list this is, so any member can rename any list by changing the number in the address. The fix is `where id = ? and owner_id = ?`, and a test where a second member tries.
@end

Nothing on that line looks broken. Each part is good code, and the hole is something that isn't there. A security review is a search for such gaps, and it works better when you follow the data than when you read from top to bottom.

@rule The order of a security review
1. **Boundaries.** What outside data can this change receive, and what can it now do? New routes, parameters, files, messages, outgoing requests.
2. **Follow each outside value** to everywhere it's used: query, page, file path, address, command, object merge, log.
3. **Identity and permission** on each route: who is asking (from the session), may they do this, to this object, to these fields?
4. **Errors and limits.** What happens when a step fails, or the input is huge, repeated or simultaneous?
5. **Secrets, dependencies and settings** that the change adds or loosens.
@end

@why Why follow the data
A reviewer who reads line by line judges the lines that exist. A missing ownership check has no line. Asking "where did this value come from, and where does it end up?" walks you past the place where the check should be, and makes its absence visible.

A fixed order also covers for attention. You get tired, the change is interesting in one spot, and without a list you review that spot twice and the settings file never.
@end

@walk js A diff, read by following two values
Toolshed adds receipts. Two values arrive from outside: the loan id in the address, and `note` in the query.
== code
app.get('/loans/:id/receipt', (req, res) => {
  if (!req.session.userId) return res.sendStatus(401);
  const loan = db
    .prepare('select * from loans where id = ?')
    .get(req.params.id);
  if (!loan) return res.sendStatus(404);
  const note = req.query.note ?? '';
  res.send(`<h1>Receipt ${loan.id}</h1>
    <p>${loan.tool_name}</p>
    <p>${note}</p>`);
});
== step 1 2
| boundary = a new route that returns a page
Signed-in only. So far, any signed-in person.
== step 3 4 5
| value 1 = req.params.id → a query parameter
Parameterised, so it can't change the query.
== step 6
| ask: The loan exists. What hasn't been asked? :: whether this person may see this loan | whether the id is a number | whether the database is running
| finding = no ownership check
Any member can read any receipt. That's the missing line.
== step 7 10
| finding = note goes into HTML unescaped
`note` comes from the address and lands in the page, so a crafted link runs script in the reader's session. This is reflected XSS.
== step 9
| finding = tool_name is stored text, also unescaped
It was saved earlier by someone. Being in your database doesn't make it safe to put in a page.
== step 8
| safe = loan.id
This one is a number your database made. Escaping every value anyway is a fine habit, and a template that does it for you is better.
@end

@spot js Another diff: staff can now export a branch's loans. Which line lets staff of one branch export another's?
== code
app.get('/export', requireStaff, (req, res) => {  ~~ Only staff get this far.
  const branch = Number(req.query.branch); //!!
  if (!Number.isInteger(branch)) return res.sendStatus(400);  ~~ Checks the type.
  const rows = db.prepare('select id, tool_id, due from loans where branch_id = ?').all(branch);  ~~ Parameterised, and it names its columns.
  securityLog('export', { actor: req.session.userId, target: branch });  ~~ Exports are worth recording.
  res.json(rows);  ~~ Sends only the chosen columns.
});
== why
The branch is whatever the caller typed. It's a valid integer, which says nothing about permission. It has to come from the staff member's own record, `req.session.branchId`, so there's nothing to tamper with.
@end

## Test the word "no"

Most tests check that things work. A security test checks that things **don't** work for the wrong person. For every "a member may return their own loan", write "a member may not return someone else's". And when you fix a bug, keep the test that showed it, so the hole can't come back unnoticed. That's a **regression test**.

@web api Make the refusals pass
The tests describe who may **not** waive a late fee. `POST /loans/:id/waive` should succeed only for staff of the loan's own branch, never for their own loan, with `amount` a whole number from 1 up to the fee still owed. Refuse with `404` for a loan they can't see, `403` for a role or self-service problem, and `400` for a bad amount.
== file server.js
import express from 'express';
import { loans, users } from './data.js';

const app = express();
app.use(express.json());

app.post('/loans/:id/waive', (req, res) => {
  const user = users[req.get('x-user')]; // stands in for the session
  if (!user) return res.sendStatus(401);
  const loan = loans[req.params.id];
  if (!loan) return res.sendStatus(404);
  loan.fee -= req.body.amount;
  res.json({ fee: loan.fee });
});

app.listen(3000);
== lock data.js
export const users = {
  sana: { id: 'sana', role: 'staff', branch: 'north' },
  theo: { id: 'theo', role: 'staff', branch: 'south' },
  mo: { id: 'mo', role: 'member', branch: 'north' },
};
export const loans = {
  1: { member: 'mo', branch: 'north', fee: 10 },
  2: { member: 'sana', branch: 'north', fee: 6 },
};
== solve server.js
import express from 'express';
import { loans, users } from './data.js';

const app = express();
app.use(express.json());

app.post('/loans/:id/waive', (req, res) => {
  const user = users[req.get('x-user')];
  if (!user) return res.sendStatus(401);
  if (user.role !== 'staff') return res.sendStatus(403);
  const loan = loans[req.params.id];
  if (!loan || loan.branch !== user.branch) return res.sendStatus(404);
  if (loan.member === user.id) return res.sendStatus(403);
  const amount = req.body?.amount;
  if (!Number.isInteger(amount) || amount < 1 || amount > loan.fee) return res.sendStatus(400);
  loan.fee -= amount;
  res.json({ fee: loan.fee });
});

app.listen(3000);
== wrong server.js | checking the role and branch but letting negative amounts raise the fee
import express from 'express';
import { loans, users } from './data.js';

const app = express();
app.use(express.json());
app.post('/loans/:id/waive', (req, res) => {
  const user = users[req.get('x-user')];
  if (!user) return res.sendStatus(401);
  if (user.role !== 'staff') return res.sendStatus(403);
  const loan = loans[req.params.id];
  if (!loan || loan.branch !== user.branch) return res.sendStatus(404);
  if (loan.member === user.id) return res.sendStatus(403);
  if (req.body.amount > loan.fee) return res.sendStatus(400);
  loan.fee -= req.body.amount;
  res.json({ fee: loan.fee });
});
app.listen(3000);
== wrong server.js | forgetting that staff can have loans of their own
import express from 'express';
import { loans, users } from './data.js';

const app = express();
app.use(express.json());
app.post('/loans/:id/waive', (req, res) => {
  const user = users[req.get('x-user')];
  if (!user) return res.sendStatus(401);
  if (user.role !== 'staff') return res.sendStatus(403);
  const loan = loans[req.params.id];
  if (!loan || loan.branch !== user.branch) return res.sendStatus(404);
  const amount = req.body?.amount;
  if (!Number.isInteger(amount) || amount < 1 || amount > loan.fee) return res.sendStatus(400);
  loan.fee -= amount;
  res.json({ fee: loan.fee });
});
app.listen(3000);
== tests
const waive = (who, id, amount) => api.post(`/loans/${id}/waive`, { amount }, { 'x-user': who });
const fee = (id) => load('data.js').loans[id].fee;

test('branch staff can waive part of a fee', async () => {
  expect((await waive('sana', 1, 4)).data).toEqual({ fee: 6 });
});
test('a member cannot waive', async () => {
  expect((await waive('mo', 1, 4)).status).toBe(403);
  expect(fee(1)).toBe(10);
});
test('staff of another branch cannot even see the loan', async () => {
  expect((await waive('theo', 1, 4)).status).toBe(404);
  expect(fee(1)).toBe(10);
});
test('staff cannot waive their own fee', async () => {
  expect((await waive('sana', 2, 6)).status).toBe(403);
  expect(fee(2)).toBe(6);
});
test('negative, huge, fractional and text amounts are refused', async () => {
  for (const amount of [-5, 0, 11, 1.5, '3', null]) {
    expect((await waive('sana', 1, amount)).status, `amount ${JSON.stringify(amount)}`).toBe(400);
  }
  expect(fee(1)).toBe(10);
});
== hint
Ask the questions in order: signed in, right role, loan visible to this branch, not your own, sensible amount.
== hint
`Number.isInteger` is `false` for text, fractions and `null`.
== why
One route needed four refusals and an amount check. The negative amount is the sort of thing no scanner reports, because every request is well formed. Only your rules say it's wrong.
@end

Now the other direction. The code is fine today, and you need tests that would notice if it stopped being fine.

@web api Write the missing "no" tests
`can(user, action, loan)` decides who may `return` a loan or `renew` it. The rules: the borrower may return or renew their own loan; staff of the loan's branch may return it; a suspended member may return but not renew; nothing else is allowed. In `cases.js`, list enough cases that the correct policy passes them all and **each of four broken policies fails at least one**. You can't see the broken ones. Think about what a tired developer gets wrong.
== file cases.js
const mo = { id: 'mo', role: 'member', branch: 'north', suspended: false };
const loan = { member: 'mo', branch: 'north' };

export const cases = [
  { user: mo, action: 'return', loan, expect: true },
];
== lock server.js
import express from 'express';
const app = express();
app.listen(3000);
== lock policy.js
export function can(user, action, loan) {
  const own = user.id === loan.member;
  if (action === 'return') return own || (user.role === 'staff' && user.branch === loan.branch);
  if (action === 'renew') return own && !user.suspended;
  return false;
}
== lock broken.js
export const broken = [
  (u, a, l) => a === 'return' ? u.id === l.member || (u.role === 'staff' && u.branch === l.branch) : a === 'renew' ? !u.suspended : false,
  (u, a, l) => a === 'return' ? u.id === l.member || u.role === 'staff' : a === 'renew' ? u.id === l.member && !u.suspended : false,
  (u, a, l) => a === 'return' ? u.id === l.member || (u.role === 'staff' && u.branch === l.branch) : a === 'renew' ? u.id === l.member : false,
  (u, a, l) => a === 'renew' ? u.id === l.member && !u.suspended : u.id === l.member || (u.role === 'staff' && u.branch === l.branch),
];
== solve cases.js
const mo = { id: 'mo', role: 'member', branch: 'north', suspended: false };
const loan = { member: 'mo', branch: 'north' };
const other = { id: 'ria', role: 'member', branch: 'north', suspended: false };
const farStaff = { id: 'theo', role: 'staff', branch: 'south', suspended: false };
const nearStaff = { id: 'sana', role: 'staff', branch: 'north', suspended: false };
const stopped = { ...mo, suspended: true };

export const cases = [
  { user: mo, action: 'return', loan, expect: true },
  { user: mo, action: 'renew', loan, expect: true },
  { user: other, action: 'return', loan, expect: false },
  { user: other, action: 'renew', loan, expect: false },
  { user: nearStaff, action: 'return', loan, expect: true },
  { user: farStaff, action: 'return', loan, expect: false },
  { user: stopped, action: 'return', loan, expect: true },
  { user: stopped, action: 'renew', loan, expect: false },
  { user: mo, action: 'delete', loan, expect: false },
];
== wrong cases.js | only testing that allowed things are allowed
const mo = { id: 'mo', role: 'member', branch: 'north', suspended: false };
const loan = { member: 'mo', branch: 'north' };
const sana = { id: 'sana', role: 'staff', branch: 'north', suspended: false };

export const cases = [
  { user: mo, action: 'return', loan, expect: true },
  { user: mo, action: 'renew', loan, expect: true },
  { user: sana, action: 'return', loan, expect: true },
];
== wrong cases.js | refusing only a stranger, and never another branch, a suspension or an unknown action
const mo = { id: 'mo', role: 'member', branch: 'north', suspended: false };
const loan = { member: 'mo', branch: 'north' };
const ria = { id: 'ria', role: 'member', branch: 'north', suspended: false };

export const cases = [
  { user: mo, action: 'return', loan, expect: true },
  { user: ria, action: 'return', loan, expect: false },
  { user: ria, action: 'renew', loan, expect: false },
];
== tests
const misses = (can) => load('cases.js').cases.filter((c) => can(c.user, c.action, c.loan) !== c.expect);
const caught = (i) => expect(misses(load('broken.js').broken[i]).length, 'No case notices this broken policy').toBeGreaterThan(0);

test('every case agrees with the correct policy', async () => {
  expect(misses(load('policy.js').can)).toEqual([]);
});
test('broken policy 1 is caught', async () => caught(0));
test('broken policy 2 is caught', async () => caught(1));
test('broken policy 3 is caught', async () => caught(2));
test('broken policy 4 is caught', async () => caught(3));
== hint
For each rule that allows something, ask who is nearly in that group but shouldn't get it.
== hint
Staff from the **other** branch. Another member renewing. A suspended borrower.
== hint
What should an action nobody defined, such as `'delete'`, give?
== why
A test that only says "yes" passes against a policy of `return true`. Each "no" case pins down one condition, so removing that condition turns a test red. Deliberately breaking code to see that tests notice is called **mutation testing**.
@end

## Tools help, and miss

**Static analysis** reads code for risky patterns. **Dependency scanning** and **secret scanning** look for known bad versions and committed keys. Scanners that send requests to a running app test it from outside, so point them only at systems you own or have permission to test. All are worth running on every change. None of them knows that Sana shouldn't waive her own fee, so they miss most access and logic flaws, and they also report things that aren't problems.

For a list of what to check, the OWASP **ASVS** (Application Security Verification Standard, version 5.0) gives testable requirements in three levels, from a baseline every app should meet to the most demanding.

## Writing it up

A **finding** is a report someone else can act on: a title, where it is, steps to reproduce it harmlessly, what it lets someone do, how severe, a suggested fix and a test.

**Severity** combines how likely and how bad, as in the first lesson's risk ratings.

@sort Rank these Toolshed findings
== buckets
High
Medium
Low
== items
1 Any member can read every member's home address by changing a number | Easy to do, and it exposes everyone.
1 A stranger can refund deposits without signing in | Money, no account needed.
2 A signed-in member can add script to a tool review only shown to that same member | Real flaw, but little reach until the review is shown to others. Fix it before that changes.
2 No limit on password reset emails, so one person's inbox can be flooded | A nuisance with a real victim, without access to anything.
3 The server's replies name the framework it uses | Slightly helpful to an attacker, harmless by itself.
== why
Severity is a judgement, so say why. It decides what gets fixed this afternoon and what goes in the queue.
@end

@chat The author is in a hurry
You've found that Jo's new export route takes `branch` from the query. Jo wants to merge in ten minutes.
== goal
4
== script
[a] Jo: It's staff only. Staff are fine. Approve?
> This is careless. You should know this. -> hurt (-2) Now you're discussing Jo and not the route.
> Staff only, yes, but Theo at south can pass `branch=north` and get north's loans. Taking it from the session is a two-line change. -> shown (2) A concrete case, the effect and the fix.
> OK, if it's only staff. -> gave (-3) You saw it and let it through.
[shown] Jo: Fine. I changed it to use the session. Merge now?
> Add one test where staff from another branch asks and gets only their own. Then yes. -> test (2) The test keeps it fixed after you've both forgotten.
> Yes, merge. -> nearly (0) Fixed today. Nothing stops it coming back.
[test] Jo: Done, it passes. Anything else?
> Are there other routes that take branch from the request? Worth a search, maybe as a follow-up ticket. -> good (2) One example often means there are more.
> No, ship it. -> nearly (0) The pattern may live elsewhere.
[hurt] Jo: I'll get Sam to approve it.
END It merges unchanged.
[gave] Jo: Thanks!
END Every staff member can now export every branch.
[nearly] Jo: Merging.
END This route is fixed. The class of bug may still be around.
[good] Jo: Huh, two more. Ticket opened, I'll take it.
END Fixed, tested, and the same mistake is being cleared out everywhere.
== debrief
Name a specific person who gets something they shouldn't, offer the fix, ask for the test, then look for siblings.
@end

@open Write the finding. You noticed that `GET /loans/:id/receipt` shows any signed-in member anyone's receipt, including their name and address. Write it so a developer who wasn't there can fix it today.
== model
**Title:** Any member can read any loan receipt. **Where:** `GET /loans/:id/receipt`. **Severity:** high: needs only a normal account, exposes names and addresses of all borrowers.

**Reproduce (test data only):** sign in as test member A; open test member B's receipt by its id; it loads with B's name and address. Expected `404`.

**Cause:** the route checks sign-in but not who owns the loan. **Fix:** query `where id = ? and member_id = ?` with the id from the session (and allow branch staff by a separate, explicit rule). Check other `/loans/:id` routes for the same gap. **Test:** member A requesting B's receipt gets `404`; A's own still works.
== rubric
- Says where, and what someone can do with it
- Gives steps with test accounts only, with expected and actual result
- Rates severity with a reason
- Proposes a fix and a refusal test, and mentions similar routes
@end

@ask
? Someone outside emails us about a hole. What do we do?
Thank them, confirm you received it, give a rough date, and fix it. Don't threaten people who report carefully. Publish how to reach you: a file at `/.well-known/security.txt` with a contact and an expiry date is the standard place.
? Do I need to prove a bug is exploitable before reporting it?
No. Show the missing check or the unsafe path with your own test data. Trying harder on a live system can cause damage and may not be allowed.
? Is a passing scanner enough to merge?
It tells you the scanner's patterns didn't match. Ownership, roles and business rules still need a person and a test.
@end

@card In what order do you review a change for security? :: Boundaries, then each outside value to its use, identity and permission, errors and limits, then secrets, dependencies and settings.
@card What does every "may" test need beside it? :: A "may not" test for whoever is nearly allowed.
@card What goes in a finding? :: Title, place, safe steps, impact, severity, fix and test.
