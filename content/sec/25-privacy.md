---
title: Other people's data
goal: Collect less, keep it for less time and honour people's requests.
min: 29
needs: api/sql-from-code
---
@inspect Toolshed's sign-up form
The library lends tools to people in the neighbourhood. Click the fields you'd question.
== html
<form>
  <h2>Join Toolshed</h2>
  <label>Name <input></label>
  <label>Email <input></label>
  <label>Home address <input></label>
  <label class="dob">Date of birth <input></label>
  <label class="gender">Gender <input></label>
  <label class="job">Occupation and employer <input></label>
  <label class="id">Passport number <input></label>
  <label class="income">Household income <input></label>
  <label class="mkt"><input type="checkbox" checked> Share my details with our partners</label>
</form>
== css
:host { font: 15px/1.5 system-ui; color: #1f2933; }
form { display: grid; gap: 8px; padding: 16px; }
label { display: grid; gap: 2px; }
.mkt { display: flex; gap: 8px; }
== issues
.dob :: A full birth date to check an age | If members must be adults, ask them to confirm that. A date of birth also helps someone pretend to be them elsewhere.
.gender :: No use for it | Lending a ladder doesn't depend on it.
.job :: Curiosity, not need | Nothing in a loan uses a job or an employer.
.id :: A passport number on file | Losing it causes real harm. Show a document at the desk if identity must be checked, and record only that it was checked.
.income :: Sensitive and unused | If there's a reduced deposit for people who need it, offer a box to ask for it.
.mkt :: Sharing that's already ticked | A box ticked for you isn't a choice. Leave it empty, and say who the partners are.
== why
For each field ask what breaks if you don't have it. Name, email and address each have an answer: who borrowed it, how to remind them, and where to chase an expensive tool.
@end

**Personal data** is any information about a person who can be identified, directly or indirectly. Names and addresses count. So do member ids, network addresses and a loan history that can be linked back to someone. The member doesn't have to be named on the same line.

You met the idea of **removing** a risk in the first lesson. Here it's the main tool: data you never stored can't leak, be misused or need deleting.

@rule Four questions for every field
1. **Why** do we need it? Name the feature that fails without it.
2. **Who** can read it?
3. **How long** do we keep it, and what happens then?
4. **How** would we delete or export it, including copies in logs, backups and other companies' systems?

A field with no answer to the first question isn't collected.
@end

The EU's data protection law, **GDPR**, turns this into principles that make a good design test anywhere: use data lawfully, fairly and openly; for stated purposes only; no more than needed; keep it accurate; no longer than needed; keep it secure; and be able to show you do all this. Laws differ by country and by kind of data, so get advice for yours. This lesson isn't legal advice.

@walk text Nine fields become four
== step
| row Fields: name | email | address | birth date | gender | job | passport | income | partner sharing
The form you just inspected.
== step
| row Fields: name | email | address | birth date
Gender, job, passport number, income and pre-ticked sharing have no feature behind them. They go.
== step
| ask: Toolshed only lends to adults. What should replace the birth date? :: a box confirming "I am 18 or over" | the birth year | the birth date, encrypted
| row Fields: name | email | address | over 18
The rule needs a yes or no, so store a yes or no. An encrypted birth date still has to be decrypted, protected and deleted.
== step
| name = who holds the tool
Read by staff. Kept while the account exists.
== step
| email = due date reminders and sign-in
Read by the system. Removed with the account.
== step
| address = recovering unreturned tools
Read by branch staff only, and only when a loan is overdue.
@end

@studio Rebuild the form
A heading, then a form asking only for name, email and home address, one checkbox to confirm the person is 18 or over, one short sentence saying why the address is asked for, and a button that says what it does.
== start
main
  heading "Join Toolshed" level=1
== solution
main
  heading "Join Toolshed" level=1
  form gap=3
    field "Name" required=yes
    field "Email" type=email required=yes
    field "Home address" required=yes hint="Used only if a borrowed tool doesn't come back."
    choice "I am 18 or over"
    button "Create my account"
== tests
test('asks for name, email and address', () => {
  expect(screen.getByRole('textbox', { name: /name/i })).toBeVisible();
  expect(screen.getByRole('textbox', { name: /e-?mail/i })).toBeVisible();
  expect(screen.getByRole('textbox', { name: /address/i })).toBeVisible();
});
test('asks for nothing else in a box', () => {
  expect($$('input:not([type=checkbox])')).toHaveLength(3);
});
test('one unticked box for the age check', () => {
  expect($$('input[type=checkbox]')).toHaveLength(1);
  expect($('input[type=checkbox]').checked).toBe(false);
});
test('a sentence says why the address is wanted', () => {
  expect($$('p, small').some((el) => el.textContent.trim().length >= 20)).toBe(true);
});
test('has a button', () => {
  expect($$('button')).toHaveLength(1);
});
== hint
Put a **Form** inside main, then three **Text fields** and a **Checkbox** inside it.
== hint
A field's hint setting is a good place to say why you ask. Name the button after the result, such as "Create my account".
== why
Telling people why, next to the box, is part of being open about your purpose. It also tests you: a field you can't explain in a sentence probably shouldn't be there.
@end

## Keep it for less time

"Kept no longer than needed" only means something if code enforces it. Pick a period for each kind of record, write down why, and run a job that applies it.

@code py Clear out what's past its date
`members` have `id`, `last_loan` (a date as `"YYYY-MM-DD"`) and `open_loans` (a number). Return the ids of members whose account should be deleted: no open loans, **and** last loan more than `keep_days` days before `today`. `today` is passed in, so tests don't depend on the clock. Exactly `keep_days` old is still kept.
== starter
from datetime import date

def to_delete(members, today, keep_days):
    return []
== solution
from datetime import date

def to_delete(members, today, keep_days):
    now = date.fromisoformat(today)
    return [
        m["id"]
        for m in members
        if m["open_loans"] == 0 and (now - date.fromisoformat(m["last_loan"])).days > keep_days
    ]
== tests
people = [
    {"id": 1, "last_loan": "2023-01-10", "open_loans": 0},
    {"id": 2, "last_loan": "2023-01-10", "open_loans": 1},
    {"id": 3, "last_loan": "2026-11-01", "open_loans": 0},
    {"id": 4, "last_loan": "2024-12-25", "open_loans": 0},
    {"id": 5, "last_loan": "2024-12-24", "open_loans": 0},
]
check("old and nothing out", to_delete(people, "2026-12-25", 730), [1, 5])
check("a later day catches one more", to_delete(people, "2026-12-26", 730), [1, 4, 5])
check("nobody to remove", to_delete([], "2026-12-25", 730), [])
== wrong
from datetime import date

def to_delete(members, today, keep_days):
    now = date.fromisoformat(today)
    return [m["id"] for m in members if (now - date.fromisoformat(m["last_loan"])).days >= keep_days]
== hint
`date.fromisoformat("2026-12-25")` makes a date, and subtracting two dates gives something with `.days`.
== hint
Two conditions joined with `and`, and `>` for "more than".
== why
Someone with a drill at home can't be forgotten yet, however long ago they took it. Passing the date in lets you test the boundary day without waiting two years.
@end

## When a member asks

Under GDPR, people can ask for a copy of their data and, in many cases, for it to be erased, and you normally have one month to respond. Erasure has limits. You may keep what a legal duty requires, such as accounting records of money, or what you need for a legal claim.

Setting `deleted = true` hides a row from your app and deletes nothing. Real deletion removes it, and removes or breaks the link in whatever must stay.

@web api Export and erase one member
`GET /me/export` returns `{ member, loans, payments }` for the signed-in member only, without `password_hash`. `DELETE /me` removes the member row and their loans and reviews. Payments must stay for the accounts, but with `member_id` set to `null` and `note` (which holds names) set to `null`. A member with a tool still out gets `409` and nothing changes.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
const who = (req) => Number(req.get('x-user')); // stands in for the session

app.get('/me/export', (req, res) => {
  res.json({ member: db.prepare('select * from members').all() });
});

app.delete('/me', (req, res) => {
  db.prepare('update members set deleted = 1 where id = ?').run(who(req));
  res.sendStatus(204);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table members (id integer primary key, name text, address text, password_hash text, deleted integer default 0);
  create table loans (id integer primary key, member_id integer, tool text, returned integer);
  create table reviews (id integer primary key, member_id integer, body text);
  create table payments (id integer primary key, member_id integer, amount integer, paid_on text, note text);
  insert into members (id, name, address, password_hash) values
    (1, 'Ada Field', '4 Mill Lane', 'hash-a'), (2, 'Ben Oakes', '9 Pond Road', 'hash-b');
  insert into loans (member_id, tool, returned) values (1, 'drill', 1), (2, 'ladder', 0);
  insert into reviews (member_id, body) values (1, 'Great drill, thanks. Ada'), (2, 'Ladder is solid');
  insert into payments (member_id, amount, paid_on, note) values
    (1, 2000, '2026-03-01', 'deposit from Ada Field'), (2, 3000, '2026-05-02', 'deposit from Ben Oakes');
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
const who = (req) => Number(req.get('x-user'));

app.get('/me/export', (req, res) => {
  const id = who(req);
  const member = db.prepare('select id, name, address from members where id = ?').get(id);
  if (!member) return res.sendStatus(404);
  res.json({
    member,
    loans: db.prepare('select * from loans where member_id = ?').all(id),
    reviews: db.prepare('select * from reviews where member_id = ?').all(id),
    payments: db.prepare('select * from payments where member_id = ?').all(id),
  });
});

app.delete('/me', (req, res) => {
  const id = who(req);
  if (db.prepare('select 1 from loans where member_id = ? and returned = 0').get(id)) return res.sendStatus(409);
  db.exec('begin');
  try {
    db.prepare('delete from loans where member_id = ?').run(id);
    db.prepare('delete from reviews where member_id = ?').run(id);
    db.prepare('update payments set member_id = null, note = null where member_id = ?').run(id);
    db.prepare('delete from members where id = ?').run(id);
    db.exec('commit');
  } catch (err) {
    db.exec('rollback');
    throw err;
  }
  res.sendStatus(204);
});

app.listen(3000);
== wrong server.js | unlinking the payments but leaving the name in their note
import express from 'express';
import { db } from './db.js';

const app = express();
const who = (req) => Number(req.get('x-user'));
app.get('/me/export', (req, res) => {
  const id = who(req);
  res.json({
    member: db.prepare('select id, name, address from members where id = ?').get(id),
    loans: db.prepare('select * from loans where member_id = ?').all(id),
    payments: db.prepare('select * from payments where member_id = ?').all(id),
  });
});
app.delete('/me', (req, res) => {
  const id = who(req);
  if (db.prepare('select 1 from loans where member_id = ? and returned = 0').get(id)) return res.sendStatus(409);
  db.prepare('delete from loans where member_id = ?').run(id);
  db.prepare('delete from reviews where member_id = ?').run(id);
  db.prepare('update payments set member_id = null where member_id = ?').run(id);
  db.prepare('delete from members where id = ?').run(id);
  res.sendStatus(204);
});
app.listen(3000);
== wrong server.js | deleting everything, including the money records
import express from 'express';
import { db } from './db.js';

const app = express();
const who = (req) => Number(req.get('x-user'));
app.get('/me/export', (req, res) => {
  const id = who(req);
  res.json({
    member: db.prepare('select id, name, address from members where id = ?').get(id),
    loans: db.prepare('select * from loans where member_id = ?').all(id),
    payments: db.prepare('select * from payments where member_id = ?').all(id),
  });
});
app.delete('/me', (req, res) => {
  const id = who(req);
  if (db.prepare('select 1 from loans where member_id = ? and returned = 0').get(id)) return res.sendStatus(409);
  for (const t of ['loans', 'reviews', 'payments']) db.prepare(`delete from ${t} where member_id = ?`).run(id);
  db.prepare('delete from members where id = ?').run(id);
  res.sendStatus(204);
});
app.listen(3000);
== tests
const as = (id) => ({ 'x-user': String(id) });

test('the export holds your own records and no password hash', async () => {
  const r = await api.get('/me/export', undefined, as(1));
  expect(r.data.member).toMatchObject({ name: 'Ada Field', address: '4 Mill Lane' });
  expect(r.data.loans).toHaveLength(1);
  expect(r.data.payments).toHaveLength(1);
  expect(r.text).not.toContain('hash-a');
  expect(r.text).not.toContain('Ben');
});
test('erasing removes the account, loans and reviews', async () => {
  expect((await api.delete('/me', undefined, as(1))).status).toBe(204);
  expect(db('select * from members where id = 1')).toEqual([]);
  expect(db('select * from loans where member_id = 1')).toEqual([]);
  expect(db('select * from reviews where member_id = 1')).toEqual([]);
});
test('the money record stays, with nothing that names them', async () => {
  await api.delete('/me', undefined, as(1));
  const rows = db('select * from payments where amount = 2000');
  expect(rows).toHaveLength(1);
  expect(rows[0].member_id).toBeNull();
  expect(rows[0].note).toBeNull();
});
test('nobody else loses anything', async () => {
  await api.delete('/me', undefined, as(1));
  expect(db('select * from reviews')).toHaveLength(1);
  expect(db('select note from payments where member_id = 2')[0].note).toContain('Ben');
});
test('with a tool still out, nothing is erased', async () => {
  expect((await api.delete('/me', undefined, as(2))).status).toBe(409);
  expect(db('select * from members where id = 2')).toHaveLength(1);
  expect(db('select * from reviews where member_id = 2')).toHaveLength(1);
});
== hint
Choose the columns in the export by name. `select *` would include the hash.
== hint
Check for an unreturned loan before you change anything.
== hint
Free text holds names too. Set both `member_id` and `note` to `null` on the payments.
== why
The starter exported every member to anyone and only hid the account. Backups also hold the old rows. A common approach is to let backups expire on their schedule and keep a list of erased ids to apply again after any restore.
@end

## Anonymous is harder than it looks

Replacing names with codes, while keeping a table that maps codes back, is **pseudonymisation**. It's a useful protection and the data is still personal. **Anonymous** data is data where the person can no longer be identified, by anyone, by reasonable means. Removing names rarely gets there.

@quiz Toolshed wants to publish usage figures. Which could still point at a person? Choose all that apply.
+ Loans with names replaced by member numbers | The numbers are a link back. Whoever has the member table can read it, and patterns of loans can identify people without it.
+ "Average deposit for members over 80 on Pond Road", where one member is over 80 | A group of one is that person. Set a minimum group size, and suppress smaller ones.
+ A list of loan times and tools with no member field | A neighbour who saw someone carry the big ladder home on Tuesday can find that row, and then learn more.
- The total number of drill loans across all branches this year | Right to leave it unticked. A large total says nothing about anyone in particular.
== why
Ask what somebody could learn by combining your output with what they already know.
@end

## Copies and other people's code

Data spreads. A third-party script on your page, for statistics or chat, runs in your origin and can read what's on the screen, including form fields. Every company that processes data for you needs to be on your list, and deletion has to reach them. And a copy of the live database on a laptop has none of the server's protections, so develop with made-up data.

@ask
? Can't I do anything if the person consents?
Consent is one lawful basis, and it must be a free, specific, informed choice that can be withdrawn. It doesn't switch off the other principles. You still collect only what the stated purpose needs and keep it secure.
? Is a hashed email address anonymous?
No. Anyone who has a candidate address can hash it and compare, so it still identifies people.
? Why not keep everything, in case it's useful later?
Because "in case" isn't a purpose you can state, and every stored item is something to protect, export, delete and possibly lose.
@end

@card What makes data personal? :: It's about a person who can be identified, directly or indirectly, including through ids and linkable records.
@card Is pseudonymised data still personal data? :: Yes. It can be linked back with additional information.
@card Why isn't <code>deleted = true</code> deletion? :: The data is all still there. It's only hidden from the app.
@card Why can a small group figure identify someone? :: A group of one or two is that person, so suppress groups below a minimum size.
