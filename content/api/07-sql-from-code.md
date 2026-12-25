---
title: SQL from your server
goal: Query a database from Node without letting input become SQL, and turn rows into replies.
min: 28
needs: api/validation, sql/select, sql/joins
---
This clinic search is meant to find one patient by name. Attack it. Send `GET /patients?name=Lena`, then `GET /patients?name=' OR '1'='1`, and read the query in the log each time.

@demo api Break your own server
The database is real SQLite, running in this page. Nothing here can harm anything outside it.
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
The second request got every patient's note. The `'` you sent closed the string that the code had opened, and what followed was read as part of the query. This is **SQL injection**.
@end

`node:sqlite` is the database that comes built into Node. `new DatabaseSync(':memory:')` opens one that lives in memory and vanishes when the program stops, and `db.exec(text)` runs SQL that needs no answer, such as `create table`.

A database never sees your JavaScript. It receives one piece of text and has to work out from that text alone what you want. By the time the query above arrives, nothing marks which characters you typed and which the caller sent.

@predict js A login check builds its query like this. What reaches the database?
const email = "boss@shop.test' --";
const password = "anything";
console.log(`select * from users where email = '${email}' and password = '${password}'`);
== options
select * from users where email = 'boss@shop.test\' --' and password = 'anything'
select * from users where email = 'boss@shop.test' --' and password = 'anything'
select * from users where email = 'boss@shop.test' and password = 'anything'
== output
select * from users where email = 'boss@shop.test' --' and password = 'anything'
== why
A template string pastes the text in exactly as it is. In SQL, `--` starts a comment, so the database ignores everything after it, **including the password check**. The attacker logs in as the boss without knowing any password.
@end

## Send the query and the values separately

The fix is a **prepared statement** with **parameters**. You write `?` in the SQL where a value belongs, and hand the values over separately.

```js
const find = db.prepare('select name, note from patients where name = ?');
const rows = find.all(req.query.name);
```

@rule What happens to a prepared statement
1. `db.prepare(sql)` gives the SQL text to the database, which reads it and **compiles** it: it works out which tables, columns and conditions the query has, and makes a plan. Each `?` is a marked hole for one value.
2. `.all(...)`, `.get(...)` or `.run(...)` **binds** your values to the holes, in order: first value, first `?`.
3. The compiled plan runs. A bound value is compared, stored or added up. It is never read as SQL, whatever characters it holds.

| Method | Use it for | You get back |
|---|---|---|
| `.all(...)` | reading any number of rows | an array of row objects, `[]` if nothing matched |
| `.get(...)` | reading at most one row | the first row, or `undefined` if nothing matched |
| `.run(...)` | writing | `{ changes, lastInsertRowid }`: how many rows changed, and the id of the last new one |
@end

@walk js The same attack, against both versions
The caller sends the name `' OR '1'='1`.
== code
const bad = `select * from patients where name = '${name}'`;
db.prepare(bad).all();

const good = 'select * from patients where name = ?';
db.prepare(good).all(name);
== given
const name = "' OR '1'='1";
== step 1
| name = ' OR '1'='1
| bad = select * from patients where name = '' OR '1'='1'
JavaScript builds the string first. The database hasn't seen anything yet, and the input is already part of the text.
== step 2
| condition = name = '' OR '1'='1'
The database compiles what it was given. It finds two conditions joined by `OR`, and the second is always true, so every row matches.
== step 4
| bad gone
| condition gone
| good = select * from patients where name = ?
| name = ' OR '1'='1
This string has no input in it. It's the same for every request.
== step 5
| condition = name = ?
| ask: When is the value of name looked at? :: after the query has been compiled | while the query is being compiled | before prepare is called
`prepare` compiles one condition, `name = ?`. The meaning of the query is now fixed.
== step 5
| condition = name = (the 11 characters ' OR '1'='1)
Only now is the value bound. The database looks for a patient whose name is those eleven characters, finds none and returns `[]`.
@end

@why Why values travel separately
The older answer to injection was **escaping**: changing each dangerous character in the input before pasting it in, such as writing `'` as `''`. It works only if you pick the right rule for that database and that position, and remember it every time. A number pasted without quotes, such as `id = ${id}`, has no quote to escape and is still wide open.

Parameters remove the question. The code and the data never share one string, so there's nothing to filter. The price is small: you keep a list of values next to the query.
@end

@spot js Three queries from a shop. Which one can be injected?
== code
const byEmail = db.prepare('select * from users where email = ?').get(email);  ~~ The value goes in as a parameter.
const column = sort === 'date' ? 'created_at' : 'id';  ~~ Only your own two strings can come out of this line.
const sorted = db.prepare(`select * from orders order by ${column}`).all();  ~~ A template string, but nothing the caller typed is in it.
const open = db.prepare(`select * from orders where status = '${req.body.status}'`).all(); //!!
== why
What matters is where the text came from. `prepare` compiles whatever it is given, so if the input is already pasted into the string, preparing it protects nothing.
@end

## Names can't be parameters

A `?` stands for a **value**. It can't stand for a table name, a column name or `asc` and `desc`, because the database needs those to make its plan in step 1. `order by ?` with `'title'` sorts by a fixed piece of text, which is the same for every row, so nothing is sorted.

When the caller may choose a column, keep an **allow list**: an object whose keys are the choices you accept and whose values are the SQL you wrote.

```js
const SORTS = { title: 'title', year: 'published_year' };
if (!Object.hasOwn(SORTS, sort)) return res.status(400).json({ error: 'Unknown sort' });
const column = SORTS[sort];
```

`Object.hasOwn` asks whether the object itself has that key. A test such as `if (!SORTS[sort])` would let `sort=constructor` through, because every object inherits a property of that name.

## Rows are not replies

A row comes back as an object with one property per selected column, named as in the database. Database columns are usually written `published_year` and JSON for JavaScript callers `publishedYear`, so you **map** each row: build the object you promised from the row you got.

Name your columns. `select *` sends whatever the table holds, including columns that someone adds next year, such as a cost price or a password hash.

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
== wrong server.js | adding a parameter for the search but still pasting the sort text into the query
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
== wrong server.js | doubling quotes by hand and leaving the sort unchecked
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const { q = '', sort = 'title' } = req.query;
  const safe = q.replaceAll("'", "''");
  const column = sort === 'year' ? 'published_year' : sort;
  const rows = db.prepare(`select title, published_year from books where title like '%${safe}%' order by ${column}`).all();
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
  expect((await api.get('/books?sort=constructor')).status).toBe(400);
});
test('replies have only title and publishedYear', async () => {
  const r = await api.get('/books?q=night');
  expect(r.data[0]).toEqual({ title: 'Night Train', publishedYear: 2011 });
});
== hint
Put `?` after `like`, and pass `` `%${q}%` `` to `.all()`. The percent signs belong to the value.
== hint
A `?` can't stand for a column name. Keep an object of the sorts you allow, check it with `Object.hasOwn`, and take the column from it.
== hint
Name the columns you select, then `map` each row to the shape you promised.
== why
Values go in parameters. Column names can't, so they come from a list you wrote. Mapping rows keeps private columns such as `cost_price` out of replies.
@end

## Wildcards inside like

After `like`, `%` means "any run of characters" and `_` means "any one character". A parameter doesn't change that. A caller who searches for `%` still can't alter the query, but gets every row, and someone searching for `100%` also finds `1000`.

To mean the characters themselves, choose an **escape character**, name it with `escape`, and put it in front of each `%`, `_` and escape character in the input.

@predict js The function prepares a search word for like. What does this print?
const literal = (q) => q.replace(/[\\%_]/g, (ch) => '\\' + ch);
console.log(`%${literal('50% off')}%`);
console.log(`%${literal('a_b')}%`);
== options
%50% off%\n%a_b%
\%50\% off\%\n\%a\_b\%
%50\% off%\n%a\_b%
== output
%50\% off%
%a\_b%
== why
Only the caller's `%` and `_` get a backslash. The two `%` signs you add around the word stay as wildcards. The query must say which character does the escaping: `where title like ? escape '\'`. Inside a JavaScript string you type that backslash twice, `escape '\\'`.
@end

## A list of values

For "give me these five products" SQL has `in (...)`. One `?` holds one value, so you need one `?` for each item. You build the question marks from the **length** of the list, and bind the items.

```js
const marks = ids.map(() => '?').join(', '); // three ids give "?, ?, ?"
const rows = db.prepare(`select id, name from products where id in (${marks})`).all(...ids);
```

The template string is safe because `marks` contains only your question marks and commas. Handle the empty list yourself and return `[]`: SQLite accepts `in ()`, but PostgreSQL calls it a syntax error, and you save a query.

@web api Fill the basket
`POST /products/lookup` takes `{"ids": [3, 1]}` and replies with those products as `[{"id", "name", "cents"}]`, ordered by id. Ids that don't exist are left out, and an empty list replies `[]`. If `ids` isn't a list of whole numbers above 0, or has more than 50, reply `400`.
== file server.js
import express from 'express';
import { z } from 'zod';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/products/lookup', (req, res) => {
  const { ids } = req.body;
  const rows = db
    .prepare(`select id, name, price_cents from products where id in (${ids}) order by id`)
    .all();
  res.json(rows);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table products (id integer primary key, name text not null, price_cents integer not null);
  insert into products (name, price_cents) values ('Kettle', 2400), ('Mug', 700), ('Teapot', 3100), ('Tray', 1500);
`);
== solve server.js
import express from 'express';
import { z } from 'zod';
import { db } from './db.js';

const app = express();
app.use(express.json());

const Body = z.object({ ids: z.array(z.number().int().positive()).max(50) });

app.post('/products/lookup', (req, res) => {
  const result = Body.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: 'ids must be up to 50 whole numbers' });
  const { ids } = result.data;
  if (ids.length === 0) return res.json([]);
  const marks = ids.map(() => '?').join(', ');
  const rows = db
    .prepare(`select id, name, price_cents from products where id in (${marks}) order by id`)
    .all(...ids);
  res.json(rows.map((row) => ({ id: row.id, name: row.name, cents: row.price_cents })));
});

app.listen(3000);
== wrong server.js | using one question mark for the whole list
import express from 'express';
import { z } from 'zod';
import { db } from './db.js';

const app = express();
app.use(express.json());

const Body = z.object({ ids: z.array(z.number().int().positive()).max(50) });

app.post('/products/lookup', (req, res) => {
  const result = Body.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: 'bad ids' });
  const rows = db
    .prepare('select id, name, price_cents from products where id in (?) order by id')
    .all(result.data.ids.join(','));
  res.json(rows.map((row) => ({ id: row.id, name: row.name, cents: row.price_cents })));
});

app.listen(3000);
== wrong server.js | pasting the ids in because they are "only numbers", without checking that they are
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/products/lookup', (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({});
  const rows = db.prepare(`select id, name, price_cents from products where id in (${ids.join(',')}) order by id`).all();
  res.json(rows.map((row) => ({ id: row.id, name: row.name, cents: row.price_cents })));
});

app.listen(3000);
== tests
test('returns the products asked for, in id order', async () => {
  const r = await api.post('/products/lookup', { ids: [3, 1, 99] });
  expect(r.data).toEqual([{ id: 1, name: 'Kettle', cents: 2400 }, { id: 3, name: 'Teapot', cents: 3100 }]);
});
test('an empty list gives an empty list', async () => {
  const r = await api.post('/products/lookup', { ids: [] });
  expect(r.status).toBe(200);
  expect(r.data).toEqual([]);
});
test('text in the list is refused', async () => {
  expect((await api.post('/products/lookup', { ids: ['0) or (1=1'] })).status).toBe(400);
  expect((await api.post('/products/lookup', { ids: 'all' })).status).toBe(400);
});
test('more than 50 ids are refused', async () => {
  const ids = Array.from({ length: 51 }, (_, i) => i + 1);
  expect((await api.post('/products/lookup', { ids })).status).toBe(400);
});
== hint
Validate the body first, as in the last lesson: `z.array(z.number().int().positive()).max(50)`.
== hint
Make the marks with `ids.map(() => '?').join(', ')` and bind with `.all(...ids)`. The three dots pass each id as its own argument.
== why
The only thing the caller controls in the SQL text is how many question marks there are, and you capped that.
@end

## Writing, and when the database says no

A write can hand the new row straight back with `returning`. Because it now returns a row, you call `.get()`.

```js
const user = db.prepare('insert into users (email) values (?) returning id, email').get(email);
```

A **constraint** is a rule the database enforces on every write: `not null`, `unique`, `check`, a foreign key. When a write breaks one, nothing is written and `node:sqlite` throws an error whose message names the rule, such as `UNIQUE constraint failed: users.email`.

A duplicate email is an expected event, so the caller should get `409 Conflict`, the status for "this clashes with what's already there". Any other database error is your fault or the disk's, and belongs in a 500.

You might look first with a `select` and insert only if nothing is found. The constraint is still needed, because two requests can both look before either one writes, as the next lesson shows. So write, and handle the refusal.

@web api Sign the member up
`POST /members` takes `{"email", "name"}` and replies `201` with `{"id", "email", "name"}`. A taken email gets `409`. A missing or empty field gets `400`. `GET /members/:id` replies with that member, or `404`.
== file server.js
import express from 'express';
import { z } from 'zod';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/members', (req, res) => {
  const { email, name } = req.body;
  db.prepare('insert into members (email, name) values (?, ?)').run(email, name);
  res.status(201).json({ email, name });
});

app.get('/members/:id', (req, res) => {
  res.json(db.prepare('select * from members where id = ?').get(req.params.id));
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table members (id integer primary key, email text not null unique, name text not null, joined text default 'today');
`);
== solve server.js
import express from 'express';
import { z } from 'zod';
import { db } from './db.js';

const app = express();
app.use(express.json());

const Member = z.object({ email: z.email(), name: z.string().trim().min(1) });

app.post('/members', (req, res) => {
  const result = Member.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: 'email and name are needed' });
  const { email, name } = result.data;
  try {
    const member = db
      .prepare('insert into members (email, name) values (?, ?) returning id, email, name')
      .get(email, name);
    res.status(201).json(member);
  } catch (error) {
    if (!error.message.includes('UNIQUE constraint failed: members.email')) throw error;
    res.status(409).json({ error: 'That email already has an account' });
  }
});

app.get('/members/:id', (req, res) => {
  const member = db.prepare('select id, email, name from members where id = ?').get(req.params.id);
  if (!member) return res.status(404).json({ error: 'No such member' });
  res.json(member);
});

app.listen(3000);
== wrong server.js | calling every failed insert a conflict, without validating first
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/members', (req, res) => {
  const { email, name } = req.body;
  try {
    res.status(201).json(db.prepare('insert into members (email, name) values (?, ?) returning id, email, name').get(email, name));
  } catch {
    res.status(409).json({ error: 'That email already has an account' });
  }
});

app.get('/members/:id', (req, res) => {
  const member = db.prepare('select id, email, name from members where id = ?').get(req.params.id);
  if (!member) return res.status(404).json({ error: 'No such member' });
  res.json(member);
});

app.listen(3000);
== wrong server.js | sending whatever get() returns, so a missing member is an empty 200
import express from 'express';
import { z } from 'zod';
import { db } from './db.js';

const app = express();
app.use(express.json());

const Member = z.object({ email: z.email(), name: z.string().trim().min(1) });

app.post('/members', (req, res) => {
  const result = Member.safeParse(req.body);
  if (!result.success) return res.status(400).json({});
  try {
    res.status(201).json(db.prepare('insert into members (email, name) values (?, ?) returning id, email, name').get(result.data.email, result.data.name));
  } catch (error) {
    if (!error.message.includes('UNIQUE')) throw error;
    res.status(409).json({});
  }
});

app.get('/members/:id', (req, res) => {
  res.json(db.prepare('select id, email, name from members where id = ?').get(req.params.id));
});

app.listen(3000);
== tests
const ada = { email: 'ada@example.com', name: 'Ada' };
test('a new member comes back with an id', async () => {
  const r = await api.post('/members', ada);
  expect(r.status).toBe(201);
  expect(r.data).toEqual({ id: 1, ...ada });
});
test('the same email again gets 409', async () => {
  await api.post('/members', ada);
  expect((await api.post('/members', ada)).status).toBe(409);
});
test('a missing name gets 400, not 409', async () => {
  expect((await api.post('/members', { email: 'b@example.com' })).status).toBe(400);
});
test('a member can be read back, and a missing one is 404', async () => {
  await api.post('/members', ada);
  expect((await api.get('/members/1')).data).toEqual({ id: 1, ...ada });
  expect((await api.get('/members/9')).status).toBe(404);
});
== hint
Check the body with zod before you touch the database. Then only a clash is left to catch.
== hint
In the `catch`, look for `UNIQUE constraint failed` in `error.message`, and `throw error` for anything else.
== hint
`.get()` gives `undefined` when nothing matches. Test for that before you reply.
== why
The insert and its refusal are one step inside the database, so the answer is right however many requests arrive together. Real Node also puts a numeric `errcode` on the error, which is sturdier to check than the wording.
@end

`node:sqlite` is **synchronous**: `.all()` returns the rows directly, with no `await`, and while a query runs your server does nothing else. That's fine for quick queries on a small app. Node 26 labels the module a release candidate, meaning it's close to final. Clients for database servers such as PostgreSQL are asynchronous.

## Optional filters

A search page often has filters that may or may not be filled in. You can't write one fixed query with a `?` for a filter that isn't there. Build two lists side by side: conditions you wrote, and the values for their holes, always added together.

```js
const where = [];
const values = [];
if (colour !== undefined) {
  where.push('colour = ?');
  values.push(colour);
}
const sql = 'select name from bikes' + (where.length ? ' where ' + where.join(' and ') : '');
```

@web api Search the events
`GET /events` lists events as `[{"name", "city", "price"}]`. Every filter is optional: `city` (exact), `q` (name contains these characters, where `%` and `_` mean only themselves), `maxPrice` (that price or less, a whole number from 0, anything else is `400`), and `sort`, which is `name` (default) or `price`, cheapest first. Any other sort is `400`. An empty `q` or `city` means no filter.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/events', (req, res) => {
  res.json(db.prepare('select * from events').all());
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table events (id integer primary key, name text not null, city text not null, price integer not null, organiser_phone text);
  insert into events (name, city, price, organiser_phone) values
    ('Jazz night', 'Pune', 500, '98'), ('Book swap', 'Pune', 0, '97'), ('100% Comedy', 'Goa', 800, '96'),
    ('1000 Lanterns', 'Goa', 200, '95'), ('Art walk', 'Goa', 0, '94');
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();

const SORTS = { name: 'name', price: 'price' };

app.get('/events', (req, res) => {
  const { city, q, maxPrice, sort = 'name' } = req.query;
  if (!Object.hasOwn(SORTS, sort)) return res.status(400).json({ error: 'sort must be name or price' });
  const where = [];
  const values = [];
  if (city) {
    where.push('city = ?');
    values.push(city);
  }
  if (q) {
    where.push("name like ? escape '\\'");
    values.push('%' + q.replace(/[\\%_]/g, (ch) => '\\' + ch) + '%');
  }
  if (maxPrice !== undefined) {
    if (!/^\d+$/.test(maxPrice)) return res.status(400).json({ error: 'maxPrice must be a whole number' });
    where.push('price <= ?');
    values.push(Number(maxPrice));
  }
  const clause = where.length ? 'where ' + where.join(' and ') : '';
  res.json(db.prepare(`select name, city, price from events ${clause} order by ${SORTS[sort]}, name`).all(...values));
});

app.listen(3000);
== wrong server.js | testing the number for truth, so maxPrice=0 is ignored
import express from 'express';
import { db } from './db.js';

const app = express();
const SORTS = { name: 'name', price: 'price' };

app.get('/events', (req, res) => {
  const { city, q, sort = 'name' } = req.query;
  if (!Object.hasOwn(SORTS, sort)) return res.status(400).json({});
  const maxPrice = req.query.maxPrice === undefined ? undefined : Number(req.query.maxPrice);
  if (maxPrice !== undefined && !(Number.isInteger(maxPrice) && maxPrice >= 0)) return res.status(400).json({});
  const where = [];
  const values = [];
  if (city) { where.push('city = ?'); values.push(city); }
  if (q) { where.push("name like ? escape '\\'"); values.push('%' + q.replace(/[\\%_]/g, (ch) => '\\' + ch) + '%'); }
  if (maxPrice) { where.push('price <= ?'); values.push(maxPrice); }
  const clause = where.length ? 'where ' + where.join(' and ') : '';
  res.json(db.prepare(`select name, city, price from events ${clause} order by ${SORTS[sort]}, name`).all(...values));
});

app.listen(3000);
== wrong server.js | leaving the caller's % and _ as wildcards
import express from 'express';
import { db } from './db.js';

const app = express();
const SORTS = { name: 'name', price: 'price' };

app.get('/events', (req, res) => {
  const { city, q, maxPrice, sort = 'name' } = req.query;
  if (!Object.hasOwn(SORTS, sort)) return res.status(400).json({});
  const where = [];
  const values = [];
  if (city) { where.push('city = ?'); values.push(city); }
  if (q) { where.push('name like ?'); values.push(`%${q}%`); }
  if (maxPrice !== undefined) {
    if (!/^\d+$/.test(maxPrice)) return res.status(400).json({});
    where.push('price <= ?');
    values.push(Number(maxPrice));
  }
  const clause = where.length ? 'where ' + where.join(' and ') : '';
  res.json(db.prepare(`select name, city, price from events ${clause} order by ${SORTS[sort]}, name`).all(...values));
});

app.listen(3000);
== tests
const names = async (query) => (await api.get('/events' + query)).data.map((e) => e.name);
test('with no filters, every event by name, without private columns', async () => {
  const r = await api.get('/events');
  expect(r.data).toHaveLength(5);
  expect(r.data[0]).toEqual({ name: '100% Comedy', city: 'Goa', price: 800 });
});
test('filters combine', async () => {
  expect(await names('?city=Goa&maxPrice=500&sort=price')).toEqual(['Art walk', '1000 Lanterns']);
});
test('maxPrice=0 means free events only', async () => {
  expect(await names('?maxPrice=0')).toEqual(['Art walk', 'Book swap']);
});
test('a percent sign in q is an ordinary character', async () => {
  expect(await names('?q=100%25')).toEqual(['100% Comedy']);
});
test('a quote in city finds nothing and breaks nothing', async () => {
  const r = await api.get("/events?city=Goa'%20or%201=1--");
  expect(r.status).toBe(200);
  expect(r.data).toEqual([]);
});
test('a bad maxPrice or sort gets 400', async () => {
  for (const q of ['maxPrice=cheap', 'maxPrice=-1', 'maxPrice=', 'sort=organiser_phone']) {
    expect((await api.get('/events?' + q)).status, q + ' should be refused').toBe(400);
  }
});
== hint
Start with `where = []` and `values = []`. Each filter that is present pushes one condition and its one value.
== hint
`0` is a real price, and in JavaScript `0` counts as false. Ask whether `maxPrice` is `undefined`, not whether it is truthy.
== hint
For `q`, put a backslash before each `%`, `_` and backslash, then add your own `%` on both sides, and write `escape '\\'` in the condition.
== why
The SQL is assembled only from strings you wrote, and every caller value sits in `values`. The same pattern grows to any number of filters. The `, name` after the sort column gives events with equal prices a fixed order.
@end

@ask
? If I already validate with zod, do I still need parameters?
Yes. Validation checks that a value is sensible for your app, and a sensible name such as `O'Brien` still contains a quote. Parameters keep any valid value from being read as SQL.
? Should I prepare the statement inside the handler or once at the top?
Either is correct. Preparing once at the top saves the database compiling the same text on every request, which matters only when the query is run very often.
? Do query builders and ORMs make injection impossible?
Their normal methods send parameters for you. Most also let you write raw SQL, and there the same rule applies: values as parameters, names from your own list.
@end

@card How do parameters stop SQL injection? :: The database compiles the SQL before it gets the values, so a value is only ever data.
@card How do you let callers choose a sort column safely? :: Pick the column from a list you wrote. A parameter can't stand for a name.
@card What do <code>.get()</code> and <code>.all()</code> give when nothing matches? :: <code>.get()</code> gives <code>undefined</code>, and <code>.all()</code> gives an empty array.
@card How do you match a list of ids with parameters? :: One <code>?</code> per item inside <code>in (...)</code>, and no query at all for an empty list.
