---
title: Changing the schema safely
goal: Write migrations, and change a live database without breaking the code that's using it.
min: 16
needs: api/sql-from-code, sql/schema
---
On Friday someone renames the column `name` to `full_name` on the live database, and deploys the new code two minutes later. During those two minutes, what happens to customers?

@quiz What happens between the rename and the new code arriving?
- Nothing, the database keeps both names | A rename replaces the old name.
+ The old code asks for `name`, which is gone, and those requests fail | Right. The database and the code never change at the same instant.
- Requests wait until the deploy finishes | Nothing holds them back. They run and get an error.

@end

## Migrations: changes you can replay

A **migration** is a small, numbered change to the schema, kept in Git with the code. The database records which ones it has had, so each runs exactly once, on your laptop, in testing and in production. Once a migration has run anywhere that matters, don't edit it. Write a new one.

@web api Write the runner
`migrate(db, migrations)` should apply, in order, only the migrations not yet listed in `schema_migrations`, a table with an `id` column. Each one and its record go in one transaction. If one fails, throw, and leave no half of it behind.
== file migrate.js
export function migrate(db, migrations) {
  for (const m of migrations) {
    db.exec(m.sql);
  }
}
== lock server.js
import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { migrate } from './migrate.js';
import { migrations } from './migrations.js';

export const db = new DatabaseSync(':memory:');
migrate(db, migrations);

const app = express();
app.get('/classes', (req, res) => res.json(db.prepare('select * from classes').all()));
app.listen(3000);
== lock migrations.js
export const migrations = [
  { id: 1, sql: 'create table classes (id integer primary key, title text not null)' },
  { id: 2, sql: 'alter table classes add column room text' },
  { id: 3, sql: "insert into classes (title, room) values ('Pottery', 'B2')" },
];
== solve migrate.js
export function migrate(db, migrations) {
  db.exec('create table if not exists schema_migrations (id integer primary key)');
  const done = new Set(db.prepare('select id from schema_migrations').all().map((row) => row.id));
  for (const m of migrations) {
    if (done.has(m.id)) continue;
    db.exec('begin');
    try {
      db.exec(m.sql);
      db.prepare('insert into schema_migrations (id) values (?)').run(m.id);
      db.exec('commit');
    } catch (error) {
      db.exec('rollback');
      throw error;
    }
  }
}
== wrong migrate.js | recording what ran but without a transaction, so a broken migration is half applied
export function migrate(db, migrations) {
  db.exec('create table if not exists schema_migrations (id integer primary key)');
  const done = new Set(db.prepare('select id from schema_migrations').all().map((row) => row.id));
  for (const m of migrations) {
    if (done.has(m.id)) continue;
    db.exec(m.sql);
    db.prepare('insert into schema_migrations (id) values (?)').run(m.id);
  }
}
== tests
const setup = () => ({ ...load('server.js'), ...load('migrate.js'), ...load('migrations.js') });
test('the server starts with all three applied', async () => {
  expect((await api.get('/classes')).data).toEqual([{ id: 1, title: 'Pottery', room: 'B2' }]);
  expect(db('select id from schema_migrations order by id').map((r) => r.id)).toEqual([1, 2, 3]);
});
test('running again changes nothing', () => {
  const { db: live, migrate, migrations } = setup();
  migrate(live, migrations);
  expect(db('select count(*) as n from classes')[0].n).toBe(1);
});
test('a failing migration throws and leaves no trace', () => {
  const { db: live, migrate, migrations } = setup();
  const broken = { id: 4, sql: "delete from classes; insert into nowhere values (1)" };
  expect(() => migrate(live, [...migrations, broken])).toThrow();
  expect(db('select count(*) as n from classes')[0].n).toBe(1);
  expect(db('select count(*) as n from schema_migrations')[0].n).toBe(3);
});
== hint
Start with `create table if not exists schema_migrations`, then read the ids already there.
== hint
For each new one: `begin`, run its SQL, insert its id, `commit`. In the `catch`, `rollback` and throw.
== why
SQLite and PostgreSQL can roll back schema changes like this. Some databases, MySQL among them, mostly can't, so there you keep each migration to one change.
@end

@spot sql This migration fails on the live database, though it worked on an empty one. Which line?
== code
alter table members add column joined_on text;  ~~ It may be empty, so existing rows are fine.
alter table members add column tier text not null; --!!
create index members_email on members (email);  ~~ Changes no rows. On a huge PostgreSQL table, add `concurrently` so writes aren't blocked.
== why
Existing rows would have no `tier`, and the column forbids that. Add it with a `default`, or add it empty, backfill, and tighten later. Test migrations on a copy with data in it.
@end

## Expand, move, contract

For a system that stays up, make changes that both the old and new code can live with. First **expand**: add the new thing. Then **move**: copy the data and switch the code over. Last, **contract**: remove the old thing, once nothing uses it.

@sort Renaming `name` to `full_name`. Which stage is each step?
== buckets
Expand
Move
Contract
== items
1 Add an empty full_name column | Old code doesn't notice an extra column.
2 Deploy code that writes both columns | New rows are complete for old and new readers.
2 Copy name into full_name for existing rows | This is the backfill. On big tables, do it in batches.
2 Deploy code that reads full_name only | Safe once every row has it.
3 Stop writing name | Nobody reads it now.
3 Drop the name column | The step you can't take back, so it comes last.
== why
Each step is its own deploy, and each can be undone except the last. It's slower than one rename, and nobody sees an error.
@end

@web api Expand without breaking
The old server is still running and still inserts only `name`. Add migration 2: a `full_name` column, backfilled from `name`. Your new `POST /customers` takes `{fullName}` and writes **both** columns. `GET /customers` must list every name, including ones the old server adds later.
== file app.js
import express from 'express';
import { db } from './db.js';

// migration 2 goes here

const app = express();
app.use(express.json());

app.get('/customers', (req, res) => {
  res.json(db.prepare('select name from customers order by id').all().map((r) => r.name));
});

app.post('/customers', (req, res) => {
  db.prepare('insert into customers (name) values (?)').run(req.body.fullName);
  res.status(201).end();
});

app.listen(3000);
== lock server.js
import './app.js';
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table customers (id integer primary key, name text);
  insert into customers (name) values ('Meera Iyer'), ('Tom Ashby');
`);
== solve app.js
import express from 'express';
import { db } from './db.js';

db.exec(`
  alter table customers add column full_name text;
  update customers set full_name = name;
`);

const app = express();
app.use(express.json());

app.get('/customers', (req, res) => {
  const rows = db.prepare('select coalesce(full_name, name) as full_name from customers order by id').all();
  res.json(rows.map((r) => r.full_name));
});

app.post('/customers', (req, res) => {
  db.prepare('insert into customers (name, full_name) values (?, ?)').run(req.body.fullName, req.body.fullName);
  res.status(201).end();
});

app.listen(3000);
== wrong app.js | reading only the new column, so rows from the old server show up empty
import express from 'express';
import { db } from './db.js';

db.exec(`
  alter table customers add column full_name text;
  update customers set full_name = name;
`);

const app = express();
app.use(express.json());

app.get('/customers', (req, res) => {
  res.json(db.prepare('select full_name from customers order by id').all().map((r) => r.full_name));
});

app.post('/customers', (req, res) => {
  db.prepare('insert into customers (name, full_name) values (?, ?)').run(req.body.fullName, req.body.fullName);
  res.status(201).end();
});

app.listen(3000);
== tests
test('existing rows are backfilled', async () => {
  await api.get('/customers');
  expect(db('select full_name from customers order by id').map((r) => r.full_name)).toEqual(['Meera Iyer', 'Tom Ashby']);
});
test('new customers are written to both columns', async () => {
  await api.post('/customers', { fullName: 'Lin Zhao' });
  expect(db('select name, full_name from customers where id = 3')[0]).toEqual({ name: 'Lin Zhao', full_name: 'Lin Zhao' });
});
test('a row added by the old server is still listed', async () => {
  db("insert into customers (name) values ('Old Way') returning id");
  expect((await api.get('/customers')).data).toEqual(['Meera Iyer', 'Tom Ashby', 'Old Way']);
});
== hint
`alter table customers add column full_name text;` then `update customers set full_name = name;`.
== hint
`coalesce(full_name, name)` gives the first of the two that isn't null.
== why
While both versions run, rows arrive in both forms. After the old server is gone, backfill once more, and only then plan to drop `name`.
@end

**Seeds** are scripts that fill a development database with made-up rows, so every teammate starts with something to look at. Keep them apart from migrations, and never copy real customers' data into them.

## Query builders and ORMs

Many projects don't write all their SQL by hand. These need installing, so run them on your own machine:

```js
// Drizzle: reads much like SQL
await db.select().from(users).where(eq(users.email, email));

// Prisma 7: an ORM, you ask for objects
await prisma.user.findUnique({ where: { email } });
```

You get typed results, less repetition and migration tools. You pay with another layer to learn and, sometimes, a generated query that's slow or surprising. Prisma 8 has a different API from the version above, which most tutorials still use. Check which version a project is on.

@quiz A page built with an ORM got slow. It lists 50 orders, then loads each order's customer in a loop. What's happening?
+ 51 queries where one or two would do | Right. This is the "N+1" problem. Ask for the related rows in the same call, and turn on query logging to see it.
- The ORM can't use indexes | The database uses indexes the same way, whoever wrote the query.
- ORMs are too slow for 50 rows | 50 rows is tiny. The number of round trips is the cost.

@end

@ask
? Should a migration have a "down" step?
Many tools offer one. A down step can't bring back deleted data, so in production people mostly write a new migration that fixes forward, and keep backups.
? When do migrations run?
Usually as a step of the deploy, before the new code starts. Running them from every server at once needs a lock, which migration tools provide.
? Should I learn SQL if I'll use an ORM?
Yes. You need it to read what the ORM sent, and to fix the queries it handles badly.
@end

@card What is a migration? :: A numbered schema change, kept in Git, that each database applies once.
@card What are the three stages of a safe live change? :: Expand with the new thing, move data and code to it, then contract by removing the old.
@card What is an N+1 query problem? :: One query for a list, then one more per item, where a join or a batch would do.
