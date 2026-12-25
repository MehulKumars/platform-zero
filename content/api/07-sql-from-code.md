---
title: SQL from your server
goal: Query a database from Node without letting input become SQL, and keep related writes together.
min: 16
needs: api/validation, sql/select
---
This clinic search is meant to find one patient by name. Attack it. Send `GET /patients?name=Lena`, then `GET /patients?name=' OR '1'='1`, and read the query in the log.

@demo api Break your own server
The database is real SQLite, in this page. Nothing here can harm anything outside it.
== file server.js
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(`
  create table patients (id integer primary key, name text, note text);
  insert into patients (name, note) values ('Lena', 'asthma'), ('Omar', 'diabetes'), ('Priya', 'none');
`);

const app = express();

app.get('/patients', (req, res) => {
  const sql = `select name, note from patients where name = '${req.query.name}'`;
  console.log(sql);
  res.json(db.prepare(sql).all());
});

app.listen(3000);
== tests
test('a quote in the input turns it into SQL', async () => {
  expect((await api.get('/patients?name=Lena')).data).toHaveLength(1);
  expect((await api.get("/patients?name=' OR '1'='1")).data).toHaveLength(3);
});
== why
The input closed the quote and added a condition that's always true. This is **SQL injection**. With `UNION`, the same hole can read other tables, password hashes included.
@end

@predict js The same code, with the attacker's input. What query reaches the database?
const name = "x' OR '1'='1";
console.log(`where name = '${name}'`);
== options
where name = 'x\' OR \'1\'=\'1'
where name = 'x' OR '1'='1'
where name = "x' OR '1'='1"
== output
where name = 'x' OR '1'='1'
== why
A template string pastes text in as it is. The database can't tell which characters you wrote and which the caller sent.
@end

The fix is a **prepared statement** with **parameters**. You write `?` where a value goes, and pass the values separately. The database reads the SQL first, so a value can never change what the query does.

```js
const find = db.prepare('select name, note from patients where name = ?');
find.all(name); // every matching row
find.get(name); // the first row, or undefined
```

`node:sqlite` is built into Node (still labelled a release candidate in Node 26). Writes use `.run()`, which reports `changes` and `lastInsertRowid`.

@web api Close the hole
`GET /books?q=sea` finds titles **containing** `q`, and `?sort=` may be `title` or `year` (default `title`). Any other sort gets `400`. Reply with objects like `{"title": "...", "publishedYear": 1952}`.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const { q = '', sort = 'title' } = req.query;
  const rows = db
    .prepare(`select * from books where title like '%${q}%' order by ${sort}`)
    .all();
  res.json(rows);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table books (id integer primary key, title text not null, published_year integer, cost_price integer);
  insert into books (title, published_year, cost_price) values
    ('The Sea Road', 1998, 700), ('Night Train', 2011, 900), ('Sea of Glass', 2004, 650), ('O''Brien''s Garden', 1987, 500);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();

const SORTS = { title: 'title', year: 'published_year' };

app.get('/books', (req, res) => {
  const { q = '', sort = 'title' } = req.query;
  if (!Object.hasOwn(SORTS, sort)) return res.status(400).json({ error: 'sort must be title or year' });
  const rows = db
    .prepare(`select title, published_year from books where title like ? order by ${SORTS[sort]}`)
    .all(`%${q}%`);
  res.json(rows.map((row) => ({ title: row.title, publishedYear: row.published_year })));
});

app.listen(3000);
== wrong server.js | parameterising the search but still pasting the sort column into the query
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const { q = '', sort = 'title' } = req.query;
  const column = sort === 'year' ? 'published_year' : sort;
  const rows = db.prepare(`select title, published_year from books where title like ? order by ${column}`).all(`%${q}%`);
  res.json(rows.map((row) => ({ title: row.title, publishedYear: row.published_year })));
});

app.listen(3000);
== tests
test('search finds titles containing the words', async () => {
  const r = await api.get('/books?q=sea');
  expect(r.data.map((b) => b.title)).toEqual(['Sea of Glass', 'The Sea Road']);
});
test('a name with an apostrophe works', async () => {
  const r = await api.get("/books?q=O'Brien");
  expect(r.status).toBe(200);
  expect(r.data).toHaveLength(1);
});
test('sorting by year works, and other sorts get 400', async () => {
  expect((await api.get('/books?sort=year')).data[0].publishedYear).toBe(1987);
  expect((await api.get('/books?sort=cost_price')).status).toBe(400);
});
test('replies have only title and publishedYear', async () => {
  const r = await api.get('/books?q=night');
  expect(r.data[0]).toEqual({ title: 'Night Train', publishedYear: 2011 });
});
== hint
Put `?` after `like`, and pass `` `%${q}%` `` to `.all()`. The percent signs belong to the value.
== hint
A `?` can't stand for a column name. Keep an object of the sorts you allow, and take the column from it.
== hint
Name the columns you select, then `map` each row to the shape you promised.
== why
Values go in parameters. Names of columns and tables can't, so they come from a list you wrote. Mapping rows keeps private columns such as `cost_price` out of replies. Inside `like`, a `%` or `_` in `q` still matches anything. It can't change the query, but escape them if that matters.
@end

@spot js Three queries from a shop. Which one can be injected?
== code
const byEmail = db.prepare('select * from users where email = ?').get(email);  ~~ The value goes in as a parameter.
const column = sort === 'date' ? 'created_at' : 'id';  ~~ Only your own two strings can come out of this.
const sorted = db.prepare(`select * from orders order by ${column}`).all();  ~~ A template string, but nothing from the caller is in it.
const open = db.prepare(`select * from orders where status = '${req.body.status}'`).all(); //!!
== why
What matters is where the text came from. `prepare` protects nothing if the input is already part of the SQL.
@end

## All or nothing

Booking a seat takes two writes: record the booking, and take one seat away. If the second fails, the first must not stay. A **transaction** (`begin`, then `commit` or `rollback`) makes them one step.

Also let the database guard its own rules. A **constraint** such as `unique` or `check (seats_left >= 0)` holds even when your code forgets.

@web api The last seat
`POST /bookings` with `{"email": "..."}` books one seat: `201`. A sold-out show, or an email that already has a booking, gets `409`, and nothing changes.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/bookings', (req, res) => {
  db.prepare('insert into bookings (email) values (?)').run(req.body.email);
  db.exec('update show set seats_left = seats_left - 1');
  res.status(201).json({ ok: true });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table show (seats_left integer not null check (seats_left >= 0));
  create table bookings (id integer primary key, email text not null unique);
  insert into show values (2);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/bookings', (req, res) => {
  db.exec('begin');
  try {
    db.prepare('insert into bookings (email) values (?)').run(req.body.email);
    db.exec('update show set seats_left = seats_left - 1');
    db.exec('commit');
  } catch (error) {
    db.exec('rollback');
    if (!error.message.includes('constraint')) throw error;
    return res.status(409).json({ error: 'Sold out, or already booked' });
  }
  res.status(201).json({ ok: true });
});

app.listen(3000);
== wrong server.js | catching the error without a transaction, so the booking stays when there's no seat
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/bookings', (req, res) => {
  try {
    db.prepare('insert into bookings (email) values (?)').run(req.body.email);
    db.exec('update show set seats_left = seats_left - 1');
  } catch {
    return res.status(409).json({ error: 'Sold out, or already booked' });
  }
  res.status(201).json({ ok: true });
});

app.listen(3000);
== tests
test('two bookings succeed', async () => {
  expect((await api.post('/bookings', { email: 'a@x.in' })).status).toBe(201);
  expect((await api.post('/bookings', { email: 'b@x.in' })).status).toBe(201);
  expect(db('select seats_left from show')[0].seats_left).toBe(0);
});
test('the same email gets 409 and takes no seat', async () => {
  await api.post('/bookings', { email: 'a@x.in' });
  expect((await api.post('/bookings', { email: 'a@x.in' })).status).toBe(409);
  expect(db('select seats_left from show')[0].seats_left).toBe(1);
});
test('a sold-out show gets 409 and keeps no booking', async () => {
  await api.post('/bookings', { email: 'a@x.in' });
  await api.post('/bookings', { email: 'b@x.in' });
  expect((await api.post('/bookings', { email: 'c@x.in' })).status).toBe(409);
  expect(db('select count(*) as n from bookings')[0].n).toBe(2);
});
== hint
`db.exec('begin')` before the two writes, `db.exec('commit')` after them, and `db.exec('rollback')` in the `catch`.
== hint
The constraint errors have the word `constraint` in their message. Anything else is a real fault, so throw it again.
== why
The `check` stops the seats going below zero, and the rollback takes the booking back with it. In a real handler, validate the email first, as in the last lesson.
@end

@ask
? Does a query like this block other requests?
`node:sqlite` is synchronous, so yes, while it runs. Quick indexed queries are fine for small apps. Clients for database servers such as PostgreSQL are asynchronous.
? Are transactions the same in PostgreSQL?
The idea is. With a connection pool, every statement of a transaction must use the same connection. With one shared connection, as here, don't `await` anything between `begin` and `commit`, or another request's queries land inside your transaction.
? I escape quotes myself. Isn't that enough?
It's easy to miss a case or a place. Parameters remove the problem, so use them everywhere, even for values you think you control.
@end

@card How do parameters stop SQL injection? :: The SQL is read before the values arrive, so a value is only ever data.
@card How do you let callers choose a sort column safely? :: Pick the column from a list you wrote. A parameter can't stand for a name.
@card What does a transaction guarantee for two writes? :: Both happen, or neither does.
