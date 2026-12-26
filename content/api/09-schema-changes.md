---
title: Changing the schema safely
goal: Write migrations, and change a live database without breaking the code that's using it.
min: 20
v: 2
needs: api/transactions-pools, sql/schema
---
On Friday someone renames the column `name` to `full_name` on the live database, and deploys the new code two minutes later. To **deploy** is to put a new version of your program into service.

@quiz What happens between the rename and the new code arriving?
- Nothing, because the database keeps both names | A rename replaces the old name. Nothing answers to `name` any more.
+ The old code asks for `name`, which is gone, and those requests fail | Right. The database and the code don't change at the same instant.
- Requests wait until the deploy finishes | Nothing holds them back. They run and get an error.

@end

### Two versions, one database

Hosts often do a **rolling** deploy: with several copies of the server running, they replace them one at a time. For a while some run the old code and some the new, all using one database.

@pic Halfway through a rolling deploy
<svg viewBox="0 0 460 200">
  <rect class="box" x="40" y="14" width="160" height="50" rx="8"/>
  <text x="120" y="45">old server</text>
  <rect class="main" x="260" y="14" width="160" height="50" rx="8"/>
  <text x="340" y="45">new server</text>
  <path d="M120 64l80 68M340 64l-80 68"/>
  <rect class="mark" x="130" y="132" width="200" height="54" rx="10"/>
  <text x="230" y="165">one database</text>
  <text class="code" x="90" y="112">name</text>
  <text class="code" x="370" y="112">full_name</text>
</svg>
== alt
An old server asks the database for name while a new server asks the same database for full_name.
@end

And if the new version has a bug, you **roll back** to the old code, which meets whatever the database has become. A schema change has to be one that the version before it can live with.

@word deploy, deploys :: To put a new version of a program into service.

## Changes you can replay

A **migration** is a small, numbered change to the schema, saved as a file in Git with the code. The database keeps a table of the numbers it has had.

A **migration runner** applies the missing ones in order. So your laptop, the test machine and the live system all reach the same shape the same way.

@word ~migration, migrations :: A numbered change to a database's tables, kept with the code and applied once to each database.

@pic What the runner does at a deploy
<svg viewBox="0 0 460 190">
  <text class="soft" x="110" y="24">files in Git</text>
  <text class="soft" x="350" y="24">applied, says the database</text>
  <rect class="box" x="30" y="40" width="160" height="34" rx="6"/>
  <text x="110" y="62">migration 1</text>
  <rect class="box" x="30" y="84" width="160" height="34" rx="6"/>
  <text x="110" y="106">migration 2</text>
  <rect class="mark" x="30" y="128" width="160" height="34" rx="6"/>
  <text x="110" y="150">migration 3</text>
  <rect class="good" x="270" y="40" width="160" height="34" rx="6"/>
  <text x="350" y="62">1</text>
  <rect class="good" x="270" y="84" width="160" height="34" rx="6"/>
  <text x="350" y="106">2</text>
  <rect class="dash" x="270" y="128" width="160" height="34" rx="6"/>
  <text x="350" y="150">run 3 now</text>
</svg>
== alt
Three migration files and a table in the database that lists 1 and 2 as applied, so the runner applies 3.
@end

@rule How migrations behave
1. Each migration runs once on each database, in number order.
2. The runner records a migration only if it succeeded. Where the database allows it, the change and the record go in one transaction.
3. Once a migration has run anywhere that matters, **don't edit it**. The runner sees its number in the table and skips it, so your edit never runs there. Write a new migration.
4. Only one runner may work at a time. With several servers starting together, two can both see that migration 8 is missing and both run it. Migration tools take a **lock**, a marker that only one of them can hold, or you run migrations as a single step of the deploy.
@end

A **lock** is something only one of them can hold at a time, so the others wait. The runner below records each change in the same transaction as the change.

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
The record and the change are saved together or not at all, so the list never names something that didn't happen. SQLite and PostgreSQL can roll back schema changes like this. MySQL can't roll most of them back, so there you keep each migration to one change.
@end

@quiz Migration 4 added a column `phone`, and it has run in production. You now see it should have been `mobile`. What do you do?
+ Write migration 5 to make the change | Right. Production has 4 on its list, so only a new number will run there.
- Edit migration 4 to say `mobile` | New databases get `mobile` while production keeps `phone`. The two differ and nothing tells you.
- Delete the row for 4 from `schema_migrations` in production | The runner would try to add a column to a table that has been changed already, and you'd be editing history by hand.

@end

Tools such as Drizzle Kit and Prisma Migrate can write migration files for you. Read every file before it runs. A tool can't always tell a rename from "drop one column, add another", and the second throws the data away.

## What old code can live with

Judge each change by one question: does the code that's running now still work afterwards?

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

For a constraint, the order is this. Change the code so new writes obey the rule, clean the rows already there, then add the constraint.

Try each migration on a copy that has data in it. An empty database accepts changes that real rows refuse.

@spot sql This migration fails on the live database, though it worked on an empty one. Which line?
== code
alter table members add column joined_on text;  ~~ It may be empty, so existing rows are fine.
alter table members add column tier text not null; --!!
create index members_email on members (email);  ~~ An ordinary index changes no rows and rejects none.
== why
Existing rows would have no `tier`, and the column forbids that. Add it with a `default`, or add it empty, fill it, and tighten it later. Try migrations on a copy that has data in it.
@end

@deep Locks on a large PostgreSQL table
This workspace has SQLite, so these are for your own PostgreSQL. Most forms of `alter table` take a lock that blocks reads and writes of that table until the transaction ends. A change that takes milliseconds is fine. But if it has to queue behind one long query, every new query on the table queues behind **it**, so set `lock_timeout` in the migration and try again later.

Some changes read or rewrite the whole table while holding the lock. Adding a column with a constant default doesn't, since PostgreSQL 11. For a `check` or a foreign key you can add the constraint as `not valid`, which checks only new writes, and run `validate constraint` afterwards, which reads the old rows without blocking writes. `create index concurrently` builds an index without blocking writes, and can't run inside a transaction.

SQLite's `alter table` can do less. For changes it has no command for, you make a new table with the shape you want, copy the rows, drop the old table and rename the new one.
@end

## Rename without an outage

To rename on a system that stays up, split the change into steps that each work beside the step before.

@flow Three stages
== between Expand | Move | Contract
== steps
1 . add the new column
2 . write both, copy old rows
2 . read the new one
3 . stop writing the old one
3 . drop it
@end

A **backfill** is the job of filling a new column for the rows that were there before. Here it is deploy by deploy.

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

Now you do one. Storing money as whole cents is a change of the same shape.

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

### Going back

A **down migration** is a script meant to reverse a migration. It can drop a column you added. It can't bring back the data in a column you dropped.

So on a live system you mostly roll back the **code**, and fix the schema **forward** with a new migration. Keep backups, and test that you can restore one.

## Millions of rows, in batches

`update orders set ...` on ten million rows is one enormous write. It holds locks until it finishes, and if it fails at 99% everything is rolled back.

So change a limited number of rows, pause so other work gets a turn, and repeat until none are left.

@flow A backfill in batches
== between Your job | Database
== steps
1 > 2 fill 1,000 rows still empty
2 > 1 1000 changed
1 . pause
1 > 2 fill 1,000 more
2 > 1 0 changed
1 . done
@end

Pick only rows that still **need** work. Then you can stop the job and start it again, and it never overwrites a value the new code has written since.

This last one has less help.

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

@why Why so many steps for a rename
The code on each server and the schema in the database can't be swapped in one instant. Either you stop the whole service while you change both, or you arrange for every moment in between to work. 

The second costs you several deploys and some temporary code that writes two columns. In exchange nobody sees an error, and every step before the drop can be undone.
@end

**Seeds** are scripts that fill a development database with made-up rows. Keep them apart from migrations, and never copy real customers' data into them.

@ask
? When do migrations run?
Usually as one step of the deploy, after tests pass and before the new code starts. That's why each migration must suit the code still running.
? Is all this needed for my small app?
If you can stop it for a minute at night and nobody minds, then stop it, back up, migrate and start the new code. Use the steps when an outage would cost someone something.
? Do I drop the old column straight away after the last deploy?
Wait until you're sure you won't roll back to a version that used it. A spare column for a week costs almost nothing.
@end

@card What is a migration? :: A numbered schema change, kept in Git, that each database applies once.
@card Why must a schema change suit the old code as well as the new? :: During a rolling deploy, and after a rollback, the old code runs against the new schema.
@card What are the three stages of a safe live change? :: Expand with the new thing, move data and code to it, then contract by removing the old.
@card Which rows should a batched backfill select? :: Only those that still need work, so it ends, can restart and overwrites nothing.
