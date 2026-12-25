---
title: Changing the schema safely
goal: Write migrations, and change a live database without breaking the code that's using it.
min: 30
needs: api/transactions-pools, sql/schema
---
On Friday someone renames the column `name` to `full_name` on the live database, and deploys the new code two minutes later. During those two minutes, what happens to customers?

@quiz What happens between the rename and the new code arriving?
- Nothing, because the database keeps both names | A rename replaces the old name. Nothing answers to `name` any more.
+ The old code asks for `name`, which is gone, and those requests fail | Right. The database and the code don't change at the same instant.
- Requests wait until the deploy finishes | Nothing holds them back. They run and get an error.

@end

## Old and new code run together

A **deploy** is putting a new version of your program into service. To avoid an outage, hosts usually do a **rolling** deploy: with several copies of the server running, they replace them one at a time. For a while some copies run the old code and some the new, all using one database.

It can go backwards too. If the new version has a bug, you **roll back** to the old code, which then meets whatever the database has become. So a schema change has to be one that the version before it can live with.

## Migrations are changes you can replay

A **migration** is a small, numbered change to the schema, saved as a file in Git with the code. The database keeps a table of the numbers it has already had. On start or deploy, a **migration runner** applies the missing ones in order, so your laptop, the test machine and production all reach the same shape the same way.

@rule How migrations behave
1. Each migration runs once on each database, in number order.
2. The runner records a migration only if it succeeded. Where the database allows it, the change and the record go in one transaction.
3. Once a migration has run anywhere that matters, **don't edit it**. The runner sees its number in the table and skips it, so your edit never runs there. Write a new migration.
4. Only one runner may work at a time. With several servers starting together, two can both see that migration 8 is missing and both run it. Migration tools take a **lock**, a marker that only one of them can hold, or you run migrations as a single step of the deploy.
@end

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
The record and the change are saved together or not at all, so the list never claims something that didn't happen. SQLite and PostgreSQL can roll back schema changes like this. MySQL can't roll most of them back, so there you keep each migration to one change.
@end

@quiz Migration 4 added a column `phone`, and it has run in production. You now see it should have been `mobile`. What do you do?
+ Write migration 5 to make the change | Right. Production has 4 on its list, so only a new number will run there.
- Edit migration 4 to say `mobile` | New databases get `mobile` while production keeps `phone`. The two differ and nothing tells you.
- Delete the row for 4 from `schema_migrations` in production | The runner would try to add a column to a table that has been changed already, and you'd be editing history by hand.

@end

Tools such as Drizzle Kit and Prisma Migrate can write migration files for you by comparing your code's description of the tables with the database. Read every file before it runs. A tool can't always tell a rename from "drop one column, add another", and the second of those throws the data away.

## Which changes are safe

@rule Judging a change while old code still runs
| Change | Safe? | What goes wrong, or what to do |
|---|---|---|
| Add a table | Yes | Old code never asks for it. |
| Add a column that may be empty, or has a default | Usually | Old inserts still work. Code using `select *` sees one more field. |
| Add a `not null` column with no default | No | Existing rows have no value, and old inserts don't send one. |
| Add `unique`, `check` or a foreign key | Risky | Fails if stored rows already break it, and old code may still write rows that do. |
| Rename a column or table | No | Old code uses the old name. |
| Drop a column or table | Only after no running code uses it | The data is gone. |
| Change a column's type | Risky | Old code writes the old kind of value, and every row may need rewriting. |

For a constraint, the order is: change the code so new writes obey the rule, clean the rows already there, then add the constraint.
@end

@spot sql This migration fails on the live database, though it worked on an empty one. Which line?
== code
alter table members add column joined_on text;  ~~ It may be empty, so existing rows are fine.
alter table members add column tier text not null; --!!
create index members_email on members (email);  ~~ An ordinary index changes no rows and rejects none.
== why
Existing rows would have no `tier`, and the column forbids that. Add it with a `default`, or add it empty, fill it, and tighten it later. Try migrations on a copy that has data in it.
@end

## Expand, move, contract

For a system that stays up, split one breaking change into steps that each work with the step before. First **expand**: add the new thing beside the old. Then **move**: copy the data and switch the code over. Last, **contract**: remove the old thing, once nothing uses it.

@walk text Renaming name to full_name in four deploys
At every step, check that the version running before it still works.
== step
| columns = name
| old code reads = name
| old code writes = name
The start. Every server knows only `name`.
== step
| columns = name, full_name
Deploy 1 begins with a migration that adds an empty `full_name`. The old code doesn't notice an extra column.
== step
| deploy 1 reads = full_name, or name if it's empty
| deploy 1 writes = both
Then deploy 1 rolls out. A row inserted by a server not yet replaced has only `name`, so reading falls back to it.
== step
| columns = name, full_name (filled)
| old code reads gone
| old code writes gone
Once no old server is left, a **backfill** copies `name` into `full_name` for the rows where `full_name` is empty or differs. Doing this earlier would miss rows that old servers were still writing.
== step
| deploy 2 reads = full_name
| deploy 2 writes = both
| ask: Why does deploy 2 still write name? :: servers on deploy 1, or a rollback to it, still use name | the database requires every column to be written | the backfill reads it on every request
Deploy 2 reads only the new column. It keeps writing the old one, because deploy 1 servers are still running during the rollout and you may need to go back to them.
== step
| deploy 1 reads gone
| deploy 1 writes gone
| deploy 3 reads = full_name
| deploy 3 writes = full_name
Deploy 3 stops using `name`. If `name` was `not null`, a migration must relax that first, or these inserts fail.
== step
| columns = full_name (filled)
Deploy 4 drops `name`. Nothing that is running, or that you'd roll back to, asks for it.
@end

@why Why so many steps for a rename
The code on each server and the schema in the database can't be swapped in one instant. Either you stop the whole service while you change both, or you arrange for every moment in between to work. The second costs you several deploys and some temporary code that writes two columns. In exchange nobody sees an error, and every step before the drop can be undone.
@end

@sort Each of these is one action in the rename. Which stage is it?
== buckets
Expand
Move
Contract
== items
1 Add an empty full_name column | Old code doesn't notice an extra column.
2 Deploy code that writes both columns | New rows are complete for old and new readers.
2 Copy name into full_name for existing rows | This is the backfill.
2 Deploy code that reads only full_name | Safe once every row has it.
3 Deploy code that stops writing name | Nobody reads it now.
3 Drop the name column | The step you can't take back, so it comes last.
== why
The new column starts being written in the move stage, before anything depends on it for reading.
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

@order js A shop stores prices as decimals in `price` and wants whole cents in `price_cents`. Old code is running now. Put the steps in order.
== lines
console.log("add price_cents, empty");
console.log("deploy: write both, read price");
console.log("backfill price_cents");
console.log("deploy: write both, read price_cents");
console.log("deploy: write and read only price_cents");
console.log("drop price");
== extra
console.log("rename price to price_cents");
console.log("add price_cents as not null");
== output
add price_cents, empty
deploy: write both, read price
backfill price_cents
deploy: write both, read price_cents
deploy: write and read only price_cents
drop price
== why
Writing both comes before the backfill. A backfill done first would be out of date as soon as old code changed a price. Reading the new column waits until every row has a value. A rename would break the old code and leave the numbers as decimals.
@end

A **down migration** is a script meant to reverse a migration. It can drop a column you added. It can't bring back the data in a column you dropped, because the values are no longer anywhere. In production you mostly roll back the **code**, which expand and contract keeps possible, and fix the schema **forward** with a new migration. Keep backups, and test that you can restore one.

## Backfill in batches

`update orders set ...` on ten million rows is one enormous write. It holds locks until it finishes, so other writes to those rows wait, and if it fails at 99% everything is rolled back. So you change a limited number of rows at a time, pause so that other work gets a turn, and repeat until none are left.

The statement must find only rows that still **need** work. Then you can stop it and start it again, and it never overwrites a value that the new code has written since.

@web api Backfill without stopping the shop
Write `backfill(db, batchSize, pause)`. Fill `amount_cents` with `amount` in whole cents, changing at most `batchSize` rows per statement, and `await pause()` after each batch. Some rows are already filled, and must be left as they are. Some have no `amount`, and stay empty. Return how many rows you filled.
== file backfill.js
export async function backfill(db, batchSize, pause) {
  db.exec('update orders set amount_cents = amount * 100');
}
== lock server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.get('/orders', (req, res) => res.json(db.prepare('select * from orders order by id').all()));
app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table orders (id integer primary key, amount real, amount_cents integer)');
const add = db.prepare('insert into orders (amount, amount_cents) values (?, ?)');
for (let i = 1; i <= 20; i++) add.run(19.99, null);
add.run(5, 750); // the new code changed this price after it was first saved
add.run(null, null); // a free sample, no amount
add.run(0.29, null);
== solve backfill.js
export async function backfill(db, batchSize, pause) {
  const step = db.prepare(`
    update orders set amount_cents = cast(round(amount * 100) as integer)
    where id in (
      select id from orders
      where amount_cents is null and amount is not null
      order by id limit ?
    )`);
  let filled = 0;
  for (;;) {
    const { changes } = step.run(batchSize);
    if (changes === 0) return filled;
    filled += changes;
    await pause();
  }
}
== wrong backfill.js | cutting off the fraction without rounding, so some prices lose a cent
export async function backfill(db, batchSize, pause) {
  const step = db.prepare(`update orders set amount_cents = cast(amount * 100 as integer)
    where id in (select id from orders where amount_cents is null and amount is not null order by id limit ?)`);
  let filled = 0;
  for (;;) {
    const { changes } = step.run(batchSize);
    if (changes === 0) return filled;
    filled += changes;
    await pause();
  }
}
== wrong backfill.js | picking every empty row, including those that can never be filled, so the loop never ends
export async function backfill(db, batchSize, pause) {
  const step = db.prepare(`update orders set amount_cents = cast(round(amount * 100) as integer)
    where id in (select id from orders where amount_cents is null order by id limit ?)`);
  let filled = 0;
  for (;;) {
    const { changes } = step.run(batchSize);
    if (changes === 0) return filled;
    filled += changes;
    await pause();
  }
}
== wrong backfill.js | walking through ids in blocks and overwriting values that were already there
export async function backfill(db, batchSize, pause) {
  const { top } = db.prepare('select max(id) as top from orders').get();
  let filled = 0;
  for (let from = 1; from <= top; from += batchSize) {
    filled += db.prepare('update orders set amount_cents = cast(round(amount * 100) as integer) where id >= ? and id < ? and amount is not null').run(from, from + batchSize).changes;
    await pause();
  }
  return filled;
}
== tests
const run = () => load('backfill.js').backfill;
const live = () => load('server.js') && load('db.js').db;
const filled = () => db('select count(*) as n from orders where amount_cents is not null')[0].n;
const limited = (seen) => async () => {
  seen.push(filled());
  if (seen.length > 40) throw new Error('The backfill never stopped');
};
test('every price becomes the right number of cents', async () => {
  await run()(live(), 6, limited([]));
  expect(db('select amount_cents as c from orders where id = 1')[0].c).toBe(1999);
  expect(db('select amount_cents as c from orders where id = 23')[0].c).toBe(29);
});
test('works in batches, pausing after each', async () => {
  const seen = [];
  await run()(live(), 6, limited(seen));
  expect(seen.length).toBeGreaterThanOrEqual(4);
  let before = 1;
  for (const now of seen) {
    expect(now - before).toBeLessThanOrEqual(6);
    before = now;
  }
});
test('returns the count, and leaves filled and empty rows alone', async () => {
  expect(await run()(live(), 6, limited([]))).toBe(21);
  expect(db('select amount_cents as c from orders where id = 21')[0].c).toBe(750);
  expect(db('select amount_cents as c from orders where id = 22')[0].c).toBeNull();
});
test('after being stopped halfway, it can be run again', async () => {
  let calls = 0;
  await run()(live(), 6, async () => { if (++calls === 2) throw new Error('stopped'); }).catch(() => {});
  expect(filled()).toBeLessThan(22);
  await run()(live(), 6, limited([]));
  expect(filled()).toBe(22);
});
== hint
`update` has no `limit` here. Pick the ids in a subquery that does, and update `where id in (...)`.
== hint
Loop until a statement reports `changes` of 0. Ask yourself which rows the subquery must leave out for that to happen.
== hint
`19.99 * 100` isn't exactly 1999 in binary arithmetic. Use `round(...)` before turning it into an integer.
== why
The condition `amount_cents is null and amount is not null` is the job list and the progress record in one. Each finished row drops off it, so the loop ends and a restart carries on where it stopped.
@end

@deep Locks on a large PostgreSQL table
This workspace has SQLite, so these are for your own PostgreSQL. Most forms of `alter table` take a lock that blocks reads and writes of that table until the transaction ends. A change that takes milliseconds is fine. But if it has to queue behind one long query, every new query on the table queues behind **it**, so set `lock_timeout` in the migration and try again later.

Some changes read or rewrite the whole table while holding the lock. Adding a column with a constant default doesn't, since PostgreSQL 11. For a `check` or a foreign key you can add the constraint as `not valid`, which checks only new writes, and run `validate constraint` afterwards, which reads the old rows without blocking writes. `create index concurrently` builds an index without blocking writes, and can't run inside a transaction.

SQLite's `alter table` can do less. For changes it has no command for, you make a new table with the shape you want, copy the rows, drop the old table and rename the new one.
@end

**Seeds** are scripts that fill a development database with made-up rows, so every teammate has something to look at. Keep them apart from migrations, and never copy real customers' data into them.

@ask
? When do migrations run?
Usually as one step of the deploy, after tests pass and before the new code starts. That is why each migration must suit the code still running.
? Is all this needed for my small app?
If you can stop it for a minute at night and nobody minds, stop it, back up, migrate and start the new code. Use the steps when an outage would cost someone something.
? Do I drop the old column straight away after the last deploy?
Wait until you're sure you won't roll back to a version that used it. A spare column for a week costs almost nothing.
@end

@card What is a migration? :: A numbered schema change, kept in Git, that each database applies once.
@card Why must a schema change suit the old code as well as the new? :: During a rolling deploy, and after a rollback, the old code runs against the new schema.
@card What are the three stages of a safe live change? :: Expand with the new thing, move data and code to it, then contract by removing the old.
@card Which rows should a batched backfill select? :: Only those that still need work, so it ends, can restart and overwrites nothing.
