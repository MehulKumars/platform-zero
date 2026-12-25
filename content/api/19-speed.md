---
title: Speed
goal: Measure a slow API, then fix queries, lists and caching without breaking them.
min: 16
needs: api/sql-from-code, api/testing
---
A librarian says the loans page is slow. It was fine in January, when there were a handful of loans.

@quiz What do you do first?
- Add a cache in front of the route | It may hide the cause, and now you also have stale data to worry about.
- Move the server to a bigger machine | That costs money and may buy very little.
+ Measure where the time goes for that request | Right. Then you fix the part that's slow, and you can tell whether it worked.

@end

A few lines of middleware tell you how long each request takes:

```js
app.use((req, res, next) => {
  const start = performance.now();
  res.on('finish', () => console.log(req.method, req.path, Math.round(performance.now() - start), 'ms'));
  next();
});
```

Look at the slow ones, not only the average. Then count the queries.

@web api One page, forty-one queries
`GET /loans` looks up each book and member separately. This is the **N+1 problem**: one query for the list, then more for every row. Return the same data with at most 3 queries, however many loans there are.
== file server.js
import express from 'express';
import { query } from './db.js';

const app = express();

app.get('/loans', (req, res) => {
  const loans = query('select * from loans order by id');
  res.json(loans.map((loan) => ({
    id: loan.id,
    title: query('select title from books where id = ?', loan.book_id)[0].title,
    member: query('select name from members where id = ?', loan.member_id)[0].name,
  })));
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(`
  create table books (id integer primary key, title text not null);
  create table members (id integer primary key, name text not null);
  create table loans (id integer primary key, book_id integer not null, member_id integer not null);
  with recursive n(i) as (select 1 union all select i + 1 from n where i < 20)
    insert into books select i, 'Book ' || (21 - i) from n;
  with recursive n(i) as (select 1 union all select i + 1 from n where i < 20)
    insert into members select i, 'Member ' || i from n;
  with recursive n(i) as (select 1 union all select i + 1 from n where i < 20)
    insert into loans select i, 21 - i, ((i * 7) % 20) + 1 from n;
`);

export const stats = { queries: 0 };

export function query(sql, ...params) {
  stats.queries += 1;
  console.log('query', stats.queries, sql);
  return db.prepare(sql).all(...params);
}
== solve server.js
import express from 'express';
import { query } from './db.js';

const app = express();

app.get('/loans', (req, res) => {
  res.json(query(`
    select loans.id, books.title, members.name as member
    from loans
    join books on books.id = loans.book_id
    join members on members.id = loans.member_id
    order by loans.id
  `));
});

app.listen(3000);
== wrong server.js | remembering repeated lookups, which still asks once for every different book and member
import express from 'express';
import { query } from './db.js';

const app = express();

app.get('/loans', (req, res) => {
  const seen = new Map();
  const once = (sql, id) => {
    if (!seen.has(sql + id)) seen.set(sql + id, query(sql, id)[0]);
    return seen.get(sql + id);
  };
  res.json(query('select * from loans order by id').map((loan) => ({
    id: loan.id,
    title: once('select title from books where id = ?', loan.book_id).title,
    member: once('select name from members where id = ?', loan.member_id).name,
  })));
});

app.listen(3000);
== wrong server.js | joining with select *, so columns with the same name overwrite each other
import express from 'express';
import { query } from './db.js';

const app = express();

app.get('/loans', (req, res) => {
  const rows = query('select * from loans join books on books.id = loans.book_id join members on members.id = loans.member_id order by loans.id');
  res.json(rows.map((r) => ({ id: r.id, title: r.title, member: r.name })));
});

app.listen(3000);
== tests
test('each loan has its id, title and member', async () => {
  const { data } = await api.get('/loans');
  expect(data).toHaveLength(20);
  expect(data[0]).toEqual({ id: 1, title: 'Book 1', member: 'Member 8' });
  expect(data[19]).toEqual({ id: 20, title: 'Book 20', member: 'Member 1' });
});
test('the page takes at most 3 queries', async () => {
  const { stats } = load('db.js');
  stats.queries = 0;
  await api.get('/loans');
  expect(stats.queries).toBeLessThanOrEqual(3);
});
== hint
One `select` can bring the book and the member along with each loan.
== hint
`join books on books.id = loans.book_id`, and the same for members. Name the columns you want, with `as member` for the name.
== why
Each query is a round trip. Against a database on another machine, 41 of them add up even when each is quick. Tools that build queries for you can create this without showing it, so watch the query log.
@end

An **index** is a sorted copy of a column that lets the database jump to matching rows instead of reading all of them.

@demo api Ask the database how it searches
Send `GET /plan`. It asks SQLite for its plan before and after adding an index.
== file server.js
import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('create table loans (id integer primary key, member_id integer, due text)');

const plan = () =>
  db.prepare('explain query plan select * from loans where member_id = 7').get().detail;

const app = express();
const before = plan();
db.exec('create index loans_member on loans (member_id)');
const after = plan();

app.get('/plan', (req, res) => res.json({ before, after }));
app.listen(3000);
== tests
test('the plan changes from a scan to an index search', async () => {
  const { data } = await api.get('/plan');
  expect(data.before).toContain('SCAN');
  expect(data.after).toContain('USING INDEX loans_member');
});
== why
`SCAN` reads every row. `SEARCH ... USING INDEX` goes to the ones that match. Index the columns you filter, join and sort by. Each index makes writes a little slower, so don't index everything.
@end

## Long lists

Nobody needs 40,000 rows at once. `offset` paging counts rows from the start, so it gets slower on deep pages, and it repeats rows when new ones arrive. A **cursor** says "continue after this one".

@web api Pages that stay put
`GET /books?limit=3` returns `{ "items": [...], "next": 58 }`, newest first. `?after=58` continues from there. `next` is `null` on the last page. The limit is 20 unless asked, and never more than 50. A limit that isn't a whole number above 0 counts as not asked.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const items = db.prepare('select id, title from books order by id desc').all();
  res.json({ items, next: null });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table books (id integer primary key, title text not null);
  with recursive n(i) as (select 1 union all select i + 1 from n where i < 60)
    insert into books select i, 'Book ' || i from n;
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const asked = Number(req.query.limit);
  const limit = Number.isInteger(asked) && asked > 0 ? Math.min(asked, 50) : 20;
  const after = Number(req.query.after) || Number.MAX_SAFE_INTEGER;

  // One extra row tells us whether there is another page.
  const rows = db.prepare('select id, title from books where id < ? order by id desc limit ?')
    .all(after, limit + 1);
  const items = rows.slice(0, limit);
  res.json({ items, next: rows.length > limit ? items.at(-1).id : null });
});

app.listen(3000);
== wrong server.js | using an offset and calling it a cursor
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const offset = Number(req.query.after) || 0;
  const rows = db.prepare('select id, title from books order by id desc limit ? offset ?').all(limit + 1, offset);
  res.json({ items: rows.slice(0, limit), next: rows.length > limit ? offset + limit : null });
});

app.listen(3000);
== wrong server.js | letting the caller choose any page size
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const limit = Number(req.query.limit) || 20;
  const after = Number(req.query.after) || Number.MAX_SAFE_INTEGER;
  const rows = db.prepare('select id, title from books where id < ? order by id desc limit ?').all(after, limit + 1);
  const items = rows.slice(0, limit);
  res.json({ items, next: rows.length > limit ? items.at(-1).id : null });
});

app.listen(3000);
== tests
const page = async (query) => (await api.get('/books?' + query)).data;
const ids = (p) => p.items.map((b) => b.id);

test('the first page holds the newest books', async () => {
  expect(ids(await page('limit=3'))).toEqual([60, 59, 58]);
});
test('a book added between pages causes no repeats', async () => {
  const first = await page('limit=3');
  db("insert into books (title) values ('Brand new')");
  expect(ids(await page('limit=3&after=' + first.next))).toEqual([57, 56, 55]);
});
test('the last page says there is no next one', async () => {
  const first = await page('limit=50');
  const last = await page('limit=50&after=' + first.next);
  expect(ids(last)).toHaveLength(10);
  expect(last.next).toBeNull();
});
test('the page size stays sensible whatever is asked', async () => {
  expect(ids(await page(''))).toHaveLength(20);
  expect(ids(await page('limit=1000'))).toHaveLength(50);
  expect(ids(await page('limit=banana'))).toHaveLength(20);
});
== hint
`where id < ? order by id desc limit ?` gives the books after the cursor, in order.
== hint
Ask for `limit + 1` rows. If you get the extra one, there's another page, and `next` is the id of the last row you send.
== why
With `after` and an index on the sort column, page 500 costs about the same as page 1. The price is that you can't jump straight to page 500.
@end

## Not doing the work twice

Express adds an **ETag**, a fingerprint of the reply, to what you send. A browser that already has a copy sends the fingerprint back, and if nothing changed it gets an empty `304`. That saves the download, not the work of building the reply. `Cache-Control` says who may keep a copy and for how long.

@quiz Which header suits a signed-in user's own order list?
- `Cache-Control: public, max-age=3600` | A shared cache could hand one person's orders to another.
+ `Cache-Control: private, no-cache` | Right. Only their browser may store it, and it must check with the server before reusing it.
- `Cache-Control: max-age=31536000, immutable` | That suits files whose name changes when the content does. Orders change under the same address.

@end

@spot js This cache made the page fast. Then a customer saw a stranger's orders. Which line?
== code
const cache = new Map();

app.get('/orders', requireUser, (req, res) => {
  const key = req.originalUrl; //!!
  if (!cache.has(key)) cache.set(key, ordersFor(req.user.id));  ~~ Filling on a miss is how a cache works.
  res.json(cache.get(key));  ~~ Returning the stored value is the point of it.
});
== why
Everyone requests `/orders`, so everyone shares one entry. The key must include everything the answer depends on, here the user id. A cache also needs a way to expire and a size limit, or it serves old data and grows until the process dies.
@end

Last, protect the server from a caller that asks too often. A **token bucket** holds up to `capacity` tokens and refills steadily. Each request takes one. Short bursts pass, a constant flood doesn't.

@code js Write a token bucket
`createBucket(capacity, perSecond, now)` returns `take()`, which answers `true` if a token was available. The bucket starts full. `now()` gives milliseconds.
== starter
function createBucket(capacity, perSecond, now) {
  let used = 0;
  return function take() {
    used += 1;
    return used <= capacity;
  };
}
== solution
function createBucket(capacity, perSecond, now) {
  let tokens = capacity;
  let last = now();
  return function take() {
    const time = now();
    tokens = Math.min(capacity, tokens + ((time - last) / 1000) * perSecond);
    last = time;
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  };
}
== tests
let t = 0;
const take = createBucket(3, 1, () => t);
check("a burst of up to 3", [take(), take(), take(), take()], [true, true, true, false]);
t = 500;
check("half a second is not a whole token", take(), false);
t = 1000;
check("after a second, one more", [take(), take()], [true, false]);
t = 60000;
check("never more than 3 saved up", [take(), take(), take(), take()], [true, true, true, false]);
== hint
Don't run a timer. When `take` is called, work out how many tokens arrived since last time.
== hint
Add `elapsed seconds * perSecond`, cap it at `capacity` with `Math.min`, and keep the fraction.
== wrong
function createBucket(capacity, perSecond, now) {
  let tokens = capacity;
  let last = now();
  return function take() {
    tokens = Math.min(capacity, tokens + Math.floor(((now() - last) / 1000) * perSecond));
    last = now();
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  };
}
== why
Rounding down and moving `last` throws away partial tokens, so a caller arriving every half second never gets one. In an API you'd keep one bucket per user or address, and answer `429` when `take` says no.
@end

@ask
? When should I add a cache?
After measuring, and after fixing queries and indexes. Cache things that are read often, change rarely and are fine to be a little old.
? My server has several copies. Does a `Map` still work?
Each copy has its own, so they disagree, and a limit becomes several times looser. Shared state goes in something like Redis.
? What does p95 mean?
95 of 100 requests were at least this fast. It shows the slow experience that an average hides.
@end

@card What is the N+1 problem? :: One query for a list, then more queries for every row. Fetch it together.
@card Why cursor paging over offset? :: It stays fast on deep pages and doesn't repeat rows when new ones arrive.
@card What must a cache key include? :: Everything the answer depends on, including who is asking.
