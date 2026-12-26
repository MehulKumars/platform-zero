---
title: SQL from your server
goal: Query a database from Node without letting input become SQL, and turn rows into replies.
min: 20
v: 2
needs: api/validation, sql/select, sql/joins
---
A clinic's site has a search that's meant to find one patient by name. A stranger types something that isn't a name, and gets every patient's medical note.

The server uses `node:sqlite`, the database that comes built into Node. `new DatabaseSync(':memory:')` opens one that lives in memory and vanishes when the program stops.

Then `db.exec(text)` runs SQL that needs no answer, and `db.prepare(text).all()` runs a query and gives back the rows.

Attack it yourself. Send `GET /patients?name=Lena`, then `GET /patients?name=' OR '1'='1`, and read the query in the log each time.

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

### One string, two authors

A database never sees your JavaScript. It receives one piece of text and has to work out from that text alone what you want.

@pic Where the typed text ends up
<svg viewBox="0 0 460 200">
  <text class="soft" x="230" y="24">your code writes</text>
  <rect class="box" x="10" y="36" width="440" height="40" rx="8"/>
  <text class="code" x="230" y="61">where name = '${name}'</text>
  <path d="M230 80v38"/>
  <path class="solid" d="M222 114l8 12 8-12z"/>
  <text class="soft" x="230" y="150">the database reads</text>
  <rect class="box" x="10" y="160" width="440" height="34" rx="8"/>
  <rect class="bad" x="272" y="164" width="108" height="26" rx="4"/>
  <text class="code end" x="268" y="182">where name = ''</text>
  <text class="code" x="326" y="182">OR '1'='1'</text>
</svg>
== alt
The code pastes the name between two quotes. The database receives one string, in which the typed text has added an OR condition of its own.
@end

Nothing in that string marks which characters you typed and which the caller sent. This is **SQL injection**.

## Send values separately

The fix is a **prepared statement** with **parameters**. You write `?` in the SQL where a value belongs, and hand the value over separately.

@anatomy js A query with a parameter
const find = db.prepare('select name from patients where name = ?');
const rows = find.all(req.query.name);
== part prepare :: Prepare | The database reads the SQL now, without any value.
== part ? :: Parameter | A marked hole for exactly one value.
== part all :: Run | Fills the holes in order and runs the query.
== part req.query.name :: The value | It is only ever compared. It is never read as SQL.
@end

@word prepared statement, prepared statements :: SQL that the database reads before it gets the values, such as <code>where name = ?</code>.
@word ~parameter, parameters :: A <code>?</code> in SQL that a value is put into later, separately from the text.

### The same attack, twice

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

### Three ways to run it

@rule Which method to call
| Method | Use it for | You get back |
|---|---|---|
| `.all(...)` | reading any number of rows | an array of row objects, `[]` if nothing matched |
| `.get(...)` | reading at most one row | the first row, or `undefined` |
| `.run(...)` | writing | `{ changes, lastInsertRowid }`: rows changed, and the last new id |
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

@why Why values travel separately
The older answer to injection was **escaping**: changing each dangerous character in the input before pasting it in, such as writing `'` as `''`. It works only if you pick the right rule for that database and that position, and remember it every time. A number pasted without quotes, such as `id = ${id}`, has no quote to escape and is still wide open.

Parameters remove the question. The code and the data never share one string, so there's nothing to filter. The price is small: you keep a list of values next to the query.
@end

## Names and rows

A `?` stands for a **value**. It can't stand for a table name, a column name, `asc` or `desc`, because the database needs those to plan the query before any value arrives.

`order by ?` with `'title'` sorts by a fixed piece of text. It's the same for every row, so nothing gets sorted.

### An allow list

When the caller may choose a column, keep an **allow list**: an object whose keys are the choices you accept and whose values are the SQL you wrote.

@see js Only your own strings reach the query
const SORTS = { title: 'title', year: 'published_year' };
for (const sort of ['year', 'cost_price', 'constructor']) {
  console.log(sort, Object.hasOwn(SORTS, sort) ? SORTS[sort] : 'refused');
}
== output
year published_year
cost_price refused
constructor refused
@end

`Object.hasOwn` asks whether the object itself has that key. A test such as `if (!SORTS[sort])` would let `constructor` through, because every object inherits a property of that name.

### Rows aren't replies

A row is an object with one property for each selected column, named as in the database. Columns are often written `published_year`, and JSON for JavaScript callers `publishedYear`. So you **map** each row into the object you promised.

Name your columns, too. `select *` sends whatever the table holds, including a private column that someone adds next year.

For this exercise you also need `like '%sea%'`, which finds text that contains "sea". The `%` signs are part of the value you bind.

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
Values go in parameters. Column names can't, so they come from a list you wrote. Building each row yourself keeps private columns such as `cost_price` out of replies.
@end

## Lists and search words

"Give me these three products" is `in (...)` in SQL. One `?` holds one value, so you need one for each item. Build the question marks from the **length** of the list, then bind the items.

@see js Three ids, three question marks
const ids = [3, 1, 4];
const marks = ids.map(() => '?').join(', ');
console.log(`select name from products where id in (${marks})`);
== output
select name from products where id in (?, ?, ?)
== note
Run it with `.all(...ids)`. The dots pass each id as a separate value.
@end

The template string is safe because `marks` holds only your question marks and commas.

Handle an empty list yourself and return `[]`. SQLite accepts `in ()`, but PostgreSQL calls it a syntax error, and you save a query.

The list arrives in a body, so check it first. In zod, `z.array(...)` describes a list, and `.max(50)` caps its length.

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

### Wildcards inside like

After `like`, `%` means "any run of characters" and `_` means "any one character". A parameter doesn't change that. Someone searching for `100%` also finds `1000`.

To mean the characters themselves, put an **escape character** in front of them and name it with `escape`.

@see js Escaping what the caller typed
const literal = (q) => q.replace(/[\\%_]/g, (ch) => '\\' + ch);
console.log(`%${literal('50% off')}%`);
== output
%50\% off%
== note
The query says `name like ? escape '\'`. Inside a JavaScript string you type that backslash twice.
@end

## When a write is refused

A write can hand the new row straight back with `returning`. It now returns a row, so you call `.get()`.

A **constraint** is a rule the database enforces on every write, such as `not null` or `unique`. When a write breaks one, nothing is written and `node:sqlite` throws an error that names the rule.

@flow Signing up with an email that's taken
== between Caller | Your server | Database
== steps
1 > 2 POST /members
2 > 3 insert ... returning
3 > 2 UNIQUE constraint failed: members.email
2 > 1 409 Conflict
@end

A duplicate email is an expected event, so the caller gets `409 Conflict`, the status for "this clashes with what's already there". Any other database error belongs in a 500.

You might look first with a `select` and insert only if nothing is found. Keep the constraint anyway: two requests can both look before either writes. So write, and handle the refusal.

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

## Filters that come and go

A search page has filters that may or may not be filled in. One fixed query can't hold a `?` for a filter that isn't there.

So build two lists side by side: conditions you wrote, and the values for their holes. Always push to both together.

@walk js Only the filters that were sent
== code
const where = [];
const values = [];
const colour = 'red', size = undefined;
if (colour !== undefined) { where.push('colour = ?'); values.push(colour); }
if (size !== undefined) { where.push('size = ?'); values.push(size); }
const clause = where.length ? ' where ' + where.join(' and ') : '';
console.log('select name from bikes' + clause);
== step 1 2
| row where:
| row values:
Two empty lists.
== step 4
| row where: colour = ?
| row values: 'red'
A colour was sent, so one condition and its value go in.
== step 5
| ask: What gets added for size? :: nothing at all | size = ? with undefined | size = null
No size was sent, so neither list changes.
== step 7
| out: select name from bikes where colour = ?
The SQL holds only your strings. Run it with `.all(...values)`.
@end

@deep Synchronous here, asynchronous elsewhere
`node:sqlite` is **synchronous**: `.all()` returns the rows with no `await`, and while a query runs your server does nothing else. That's fine for quick queries in a small app. Node 26 labels the module a release candidate, meaning it's close to final. Clients for database servers such as PostgreSQL give back promises, so there you `await` each query.
@end

Now put it together. This one has less help.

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
Either is correct. Preparing once at the top saves the database reading the same text on every request, which matters only when the query runs very often.
? Do query builders and ORMs make injection impossible?
Their normal methods send parameters for you. Most also let you write raw SQL, and there the same rule applies: values as parameters, names from your own list.
@end

@card How do parameters stop SQL injection? :: The database reads the SQL before it gets the values, so a value is only ever data.
@card How do you let callers choose a sort column safely? :: Pick the column from a list you wrote. A parameter can't stand for a name.
@card What do <code>.get()</code> and <code>.all()</code> give when nothing matches? :: <code>.get()</code> gives <code>undefined</code>, and <code>.all()</code> gives an empty array.
@card How do you match a list of ids with parameters? :: One <code>?</code> per item inside <code>in (...)</code>, and no query at all for an empty list.
