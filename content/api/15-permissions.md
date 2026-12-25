---
title: Permissions
goal: Check what each person may do, close to the data, and prove the refusals with tests.
min: 16
needs: api/sessions
---
**Authentication** asks who you are. **Authorisation** asks whether you may do this particular thing. Plenty of apps get the first right and forget the second. You're customer 1 of a bike repair shop.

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

The reliable fix is to put the owner into the query. Then a row that isn't yours is never loaded, so nothing later can leak it.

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

## Roles, and everything else

Ownership answers "is it yours?". A **role**, such as manager or assistant, answers "what is your job?". Real rules often need both. When they do, start from no and list what's allowed. That's **default deny**.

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
Rules in one function can be read in one sitting and tested without a server. Notice how many of the tests are refusals. A test that only checks that the right people get in would pass for `return true`.
@end

Checks on reading are half the job. Writes have their own way in.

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

@ask
? Where should checks live?
As close to the data as you can: in the query, or in one function that every route calls before touching the row. A check only in route middleware gets forgotten when someone adds a second route to the same table.
? Aren't long random ids enough?
They make guessing hard, but ids leak through shared links, logs and screenshots. Check anyway.
? What about databases that enforce this themselves?
PostgreSQL has row level security, which filters rows by rules inside the database. It's a strong second layer. SQLite doesn't have it.
@end

@card What is default deny? :: Refuse unless a rule explicitly allows. New roles and actions then start with no access.
@card Where do you check that a row belongs to the caller? :: In the query or right beside it, on every route that reads or writes it.
@card Where may a server get the caller's identity from? :: Only from the verified session or token, never from the body or address.
