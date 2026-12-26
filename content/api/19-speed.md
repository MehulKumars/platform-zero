---
title: Speed and caching
goal: Find where a slow request spends its time, fix it, and cache without serving wrong data.
min: 20
v: 2
needs: api/sql-from-code, api/testing
---
A librarian says the loans page is slow. It was fine in January, when there were a handful of loans.

@quiz What do you do first?
- Add a cache in front of the route | It may hide the cause, and now you also have stale data to worry about.
- Move the server to a bigger machine | That costs money and may buy very little.
+ Measure where the time goes for that request | Right. Then you fix the part that's slow, and you can tell whether it worked.

@end

### A wait is a sum

The time a caller waits is made of parts, and you can only compare the parts you measure.

@pic One slow request, taken apart
<svg viewBox="0 0 460 190">
  <text class="soft start" x="10" y="24">network there</text>
  <rect class="box" x="150" y="10" width="34" height="22" rx="3"/>
  <text class="soft start" x="10" y="56">waiting its turn</text>
  <rect class="box" x="184" y="42" width="40" height="22" rx="3"/>
  <text class="soft start" x="10" y="88">your code</text>
  <rect class="box" x="224" y="74" width="20" height="22" rx="3"/>
  <text class="soft start" x="10" y="120">database</text>
  <rect class="mark" x="244" y="106" width="160" height="22" rx="3"/>
  <text class="soft start" x="10" y="152">network back</text>
  <rect class="box" x="404" y="138" width="46" height="22" rx="3"/>
  <text class="soft" x="230" y="184">time, left to right</text>
</svg>
== alt
Five bars one after another: network there, waiting, your code, database and network back. The database bar is by far the longest.
@end

A few lines of middleware time the part inside your server:

```js
app.use((req, res, next) => {
  const start = performance.now();
  res.on('finish', () => console.log(req.path, Math.round(performance.now() - start), 'ms'));
  next();
});
```

Then log each database query for one slow request, and count them. Time spent waiting for a free connection in a pool looks like a slow query and isn't one, so time the two apart.

### Why the slow tail matters

Watch p95, the time that 95 of 100 requests stay within, and p99. The rare slow case gets common when one page waits for many calls.

@see js One call in 100 is slow. A page makes several.
for (const calls of [1, 10, 50]) {
  const unlucky = 1 - 0.99 ** calls;
  console.log(calls, "calls:", Math.round(unlucky * 100) + "% of pages");
}
== output
1 calls: 1% of pages
10 calls: 10% of pages
50 calls: 39% of pages
== note
This assumes that the calls are slow independently of each other.
@end

## One query, not forty-one

A list page often asks the database once for the list, then again for every row. This is the **N+1 problem**, and it hides well, because each query on its own is fast.

@flow Three loans, seven queries
== between Server | Database
== steps
1 > 2 all loans
1 > 2 book of loan 1
1 > 2 member of loan 1
1 > 2 book of loan 2
1 . and so on, twice per row
== note
Each arrow is a round trip. A join brings it all back in one.
@end

@word N+1 problem :: One query for a list, then more queries for every row of it.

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
Each query is a round trip: the question travels to the database and the answer travels back. At 2 ms a trip, 41 queries spend 82 ms mostly on travel, and 500 loans would spend two seconds. Tools that build queries for you can create this without showing it, so watch the query log.
@end

### Then make each query quick

You know indexes from SQL. Ask the database which way it searches with `explain query plan` in SQLite, or `explain analyze` in PostgreSQL, which also runs the query and times it.

@anatomy text Two answers from SQLite
SCAN loans
SEARCH loans USING INDEX loans_member (member_id=?)
== part SCAN :: Every row | Cost grows with the table.
== part SEARCH :: Jumps to matches | What you want for a filter.
== part loans_member :: The index used | Check that it's the one you meant.
@end

An index costs something on every insert and update. Add one for a query you have measured.

## Long lists, page by page

Nobody needs 40,000 rows at once. **Offset** paging says "skip 2,000, give me 20". The database still walks past the 2,000, so deep pages get slower.

It also slips. Watch what happens when a row arrives between two pages.

@viz A new row arrives between two pages
Newest first, three to a page. The letters are rows.
== draw
rows = ["F", "E", "D", "C", "B", "A"]
show(array(rows), note="The list, newest first.")
show(array(rows, ok=[0, 1, 2]), note="Page 1 is **F E D**.")
rows = ["G"] + rows
show(array(rows, hi=[0]), note="A new row, **G**, arrives at the top. Every other row moves down one place.")
show(array(rows, dim=[0, 1, 2], ok=[4, 5], bad=[3]), note="With offset 3, page 2 starts at the fourth row. That's **D** again.", ask=("What does a cursor, 'after D', give instead?", ["C B A", "D C B", "G F E"]))
show(array(rows, dim=[0, 1, 2, 3], ok=[4, 5, 6]), note="A cursor names the last row seen, so it gives **C B A** wherever those rows have moved to.")
show(array(rows, dim=[0, 1, 2, 3], ok=[4, 5, 6]), note="No repeats and nothing skipped. **G** shows when the reader goes back to the first page.")
@end

@word ~cursor, cursors :: A marker for the last row sent, so that the next page can start right after it.

@rule A cursor for a list sorted newest first
1. Sort by `added desc, id desc`. The last column must be unique.
2. The cursor holds **both** values of the last row you sent.
3. The next page is the rows where `(added, id) < (?, ?)`: an earlier time, or the same time and a smaller id.
4. Ask for one row more than the page size. If it comes back, there's another page.
@end

SQL compares the pair like words in a dictionary: the first values decide, and the second count only on a tie.

Offset is still fine for a short list, or where someone must jump to page 7. A cursor can't jump.

@web api Pages that stay put
`GET /books?limit=3` returns `{ "items": [...], "next": "..." }`, newest first. Passing `?after=` with that `next` continues from there. `next` is `null` on the last page. Make the cursor text such as `2026-03-02_57`. The limit is 20 unless asked, and never more than 50. A limit that isn't a whole number above 0 counts as not asked.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const items = db.prepare('select id, title, added from books order by added desc, id desc').all();
  res.json({ items, next: null });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
// 60 books, added five a day, so many share a date.
db.exec(`
  create table books (id integer primary key, title text not null, added text not null);
  with recursive n(i) as (select 1 union all select i + 1 from n where i < 60)
    insert into books select i, 'Book ' || i, date('2026-03-01', '+' || ((i - 1) / 5) || ' days') from n;
  create index books_added on books (added, id);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const asked = Number(req.query.limit);
  const limit = Number.isInteger(asked) && asked > 0 ? Math.min(asked, 50) : 20;
  const [added, id] = String(req.query.after ?? '9999-12-31_0').split('_');

  const rows = db.prepare(
    'select id, title, added from books where (added, id) < (?, ?) order by added desc, id desc limit ?',
  ).all(added, Number(id), limit + 1);
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  res.json({ items, next: rows.length > limit ? last.added + '_' + last.id : null });
});

app.listen(3000);
== wrong server.js | using only the date as the cursor, which skips the other books from that day
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const rows = db.prepare('select id, title, added from books where added < ? order by added desc, id desc limit ?')
    .all(req.query.after ?? '9999-12-31', limit + 1);
  const items = rows.slice(0, limit);
  res.json({ items, next: rows.length > limit ? items.at(-1).added : null });
});

app.listen(3000);
== wrong server.js | using an offset and calling it a cursor
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const offset = Number(req.query.after) || 0;
  const rows = db.prepare('select id, title, added from books order by added desc, id desc limit ? offset ?').all(limit + 1, offset);
  res.json({ items: rows.slice(0, limit), next: rows.length > limit ? String(offset + limit) : null });
});

app.listen(3000);
== wrong server.js | letting the caller choose any page size
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/books', (req, res) => {
  const limit = Number(req.query.limit) || 20;
  const [added, id] = String(req.query.after ?? '9999-12-31_0').split('_');
  const rows = db.prepare('select id, title, added from books where (added, id) < (?, ?) order by added desc, id desc limit ?')
    .all(added, Number(id), limit + 1);
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  res.json({ items, next: rows.length > limit ? last.added + '_' + last.id : null });
});

app.listen(3000);
== tests
const page = async (query) => (await api.get('/books?' + query)).data;
const ids = (p) => p.items.map((b) => b.id);
const after = (p, limit) => page('limit=' + limit + '&after=' + encodeURIComponent(p.next));

test('the first page holds the newest books', async () => {
  expect(ids(await page('limit=3'))).toEqual([60, 59, 58]);
});
test('books that share a date are not skipped', async () => {
  const first = await page('limit=3');
  expect(ids(await after(first, 3))).toEqual([57, 56, 55]);
});
test('a book added between pages causes no repeats', async () => {
  const first = await page('limit=3');
  db("insert into books (title, added) values ('Brand new', '2026-04-01')");
  expect(ids(await after(first, 3))).toEqual([57, 56, 55]);
});
test('the last page says there is no next one', async () => {
  const last = await after(await page('limit=50'), 50);
  expect(ids(last)).toHaveLength(10);
  expect(last.next).toBeNull();
});
test('the page size stays sensible whatever is asked', async () => {
  expect(ids(await page(''))).toHaveLength(20);
  expect(ids(await page('limit=1000'))).toHaveLength(50);
  expect(ids(await page('limit=banana'))).toHaveLength(20);
});
== hint
Split the cursor at `_` to get the date and the id back.
== hint
`where (added, id) < (?, ?) order by added desc, id desc limit ?`. With no cursor, pass a date later than any book.
== hint
Ask for `limit + 1` rows. `next` is built from the last row you send, not the extra one.
== why
With an index on `(added, id)`, the database jumps straight to the cursor, so page 500 costs about the same as page 1. The price is that a caller can't jump to page 500 without walking there.
@end

## Let HTTP keep a copy

The fastest query is the one you don't run. A **cache** keeps a copy of an answer so it can be reused.

The browser has one. Proxies and CDNs (servers that keep copies near users) are **shared** caches that serve many people. Your reply's `Cache-Control` header tells them what they may do.

@rule What the Cache-Control words mean
| Directive | Meaning |
|---|---|
| `max-age=60` | **fresh** for 60 seconds: reuse it without asking the server |
| `no-cache` | you may store it, but **ask the server before every reuse** |
| `no-store` | don't store it at all |
| `private` | only this user's own browser may store it, no shared cache |
| `public` | shared caches may store it |

A cache looks replies up by method and URL. `Vary: Accept-Language` adds that request header to the lookup, so each language gets its own copy.

A reply with no `Cache-Control` isn't automatically left alone: a cache may guess how long it stays fresh. Say what you mean.
@end

@flow Asking is cheaper than sending
== between Browser | Server
== steps
1 > 2 GET /menu
2 > 1 200, ETag "v1", the body
1 > 2 GET /menu, If-None-Match "v1"
2 > 1 304, no body
1 . uses its copy
@end

An **ETag** is a short label for one version of a reply. Express makes one from the finished body, which saves the download, but your code has already run the queries. To save that work too, use a label you know **before** building, such as a version number.

@web api Answer 304 before doing the work
`GET /menu` must send `Cache-Control: public, no-cache` and an `ETag` made from `menu.version`, such as `"v1"`, quotes included. When `If-None-Match` equals it, answer `304` **without** calling `buildMenu`.
== file server.js
import express from 'express';
import { menu, buildMenu } from './menu.js';

const app = express();
app.use(express.json());

app.get('/menu', (req, res) => {
  res.json(buildMenu());
});

app.put('/menu/soup', (req, res) => {
  menu.soup = req.body.soup;
  menu.version += 1;
  res.status(204).end();
});

app.listen(3000);
== lock menu.js
export const menu = { version: 1, soup: 'Tomato' };
export const stats = { builds: 0 };

// Pretend this takes many queries.
export function buildMenu() {
  stats.builds += 1;
  return { soup: menu.soup };
}
== solve server.js
import express from 'express';
import { menu, buildMenu } from './menu.js';

const app = express();
app.use(express.json());

app.get('/menu', (req, res) => {
  const tag = `"v${menu.version}"`;
  res.set({ 'cache-control': 'public, no-cache', etag: tag });
  if (req.get('if-none-match') === tag) return res.status(304).end();
  res.json(buildMenu());
});

app.put('/menu/soup', (req, res) => {
  menu.soup = req.body.soup;
  menu.version += 1;
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | building the reply first, so the 304 saves bandwidth and no work
import express from 'express';
import { menu, buildMenu } from './menu.js';

const app = express();
app.use(express.json());

app.get('/menu', (req, res) => {
  const body = buildMenu();
  res.set({ 'cache-control': 'public, no-cache', etag: `"v${menu.version}"` });
  res.json(body);
});

app.put('/menu/soup', (req, res) => {
  menu.soup = req.body.soup;
  menu.version += 1;
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | answering 304 to anyone who sends any tag, even an old one
import express from 'express';
import { menu, buildMenu } from './menu.js';

const app = express();
app.use(express.json());

app.get('/menu', (req, res) => {
  res.set({ 'cache-control': 'public, no-cache', etag: `"v${menu.version}"` });
  if (req.get('if-none-match')) return res.status(304).end();
  res.json(buildMenu());
});

app.put('/menu/soup', (req, res) => {
  menu.soup = req.body.soup;
  menu.version += 1;
  res.status(204).end();
});

app.listen(3000);
== tests
const stats = () => load('menu.js').stats;
test('the reply says how to cache it and which version it is', async () => {
  const r = await api.get('/menu');
  expect(r.headers['cache-control']).toBe('public, no-cache');
  expect(r.headers.etag).toBe('"v1"');
  expect(r.data).toEqual({ soup: 'Tomato' });
});
test('a matching tag gets 304 and nothing is built', async () => {
  const before = stats().builds;
  const r = await api.get('/menu', undefined, { 'if-none-match': '"v1"' });
  expect(r.status).toBe(304);
  expect(stats().builds).toBe(before);
});
test('after a change the old tag gets the new menu', async () => {
  await api.put('/menu/soup', { soup: 'Leek' });
  const r = await api.get('/menu', undefined, { 'if-none-match': '"v1"' });
  expect(r.status).toBe(200);
  expect(r.headers.etag).toBe('"v2"');
  expect(r.data).toEqual({ soup: 'Leek' });
});
== hint
Make the tag first: a string with double quotes inside it.
== hint
Set both headers, then compare `req.get('if-none-match')` with the tag, and `return res.status(304).end()`.
== why
The check costs one comparison, and the expensive part runs only when something changed. The `304` carries the same caching headers, so the stored copy stays usable.
@end

### Pick the header

Ask two questions of every reply. May other people see this copy? Can the content at this address change?

@sort Which header fits each reply?
== buckets
public, max-age=31536000
private, no-cache
no-store
== items
1 A script file named app.9f31c2.js, renamed whenever it changes | The content at that address never changes, so anyone may keep it for a year.
2 A signed-in user's list of orders | Only their browser may keep it, and it checks before reusing it.
3 A page showing a new API secret once | It shouldn't be written to any disk or cache.
1 A logo whose file name includes its version | A new logo gets a new address.
2 A user's unread message count | Personal, and it must be current. An ETag keeps the check cheap.
== why
Ask two questions. May other people see this copy? Can the content at this address change?
@end

## A cache of your own

You can also keep results in memory, or in a shared store such as Redis, a database that lives in memory. The usual pattern is **cache-aside**.

@flow Cache-aside
== between Server | Cache | Database
== steps
1 > 2 have you got it?
2 > 1 miss
1 > 3 read it
1 > 2 keep it for 60 seconds
1 . on a write: update, then delete the entry
@end

The time an entry may live is its **TTL**, or **time to live**. Cache what's read often, changes rarely and may be a little old.

In the server below, `ordersFor` looks up one user's orders.

@spot js This cache in the server's memory made the page fast. Then a customer saw a stranger's orders. Which line?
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

### The old value that comes back

Deleting on write seems to keep the cache right. With two requests running at once, it can fail.

@walk text The old price that came back
== code
reader: look in the cache        (miss)
reader: read the database
writer: update the database
writer: delete the cached entry
reader: store what it read
== step
| database = 10
| cache = empty
The price is 10 and nothing is cached yet.
== step 1
A request for the price looks in the cache and misses.
== step 2
| reader holds = 10
It reads 10 from the database. Before it can store it, it has to wait its turn.
== step 3
| database = 12
Meanwhile another request changes the price.
== step 4
| ask: What's in the cache after the reader's last step? :: the old price, 10 | the new price, 12 | nothing
| cache = empty
The writer deletes the entry. There's nothing to delete yet.
== step 5
| cache = 10
The reader now stores what it read earlier. The database says 12, the cache says 10, and nothing is due to remove it. It stays wrong until the TTL runs out or the price changes again.
@end

So always set a TTL: it limits how long a mistake lasts.

### When a busy key expires

Hundreds of requests can miss at the same moment and all run the same slow query. This is a **stampede**. Let one of them load while the others wait for its result, which is called **single flight**.

Also add a few random seconds to each TTL, so entries made together don't expire together.

@code js A cache that survives both problems
`createCache({ load, ttl, now })` returns `get(key)` and `invalidate(key)`. `get` resolves to `load(key)`'s value and reuses it for `ttl` ms. Calls that arrive while a load is running share it. A failed load isn't kept. After `invalidate`, a load that started earlier must not fill the cache, and new calls must load again.
== starter
function createCache({ load, ttl, now }) {
  const values = new Map();

  return {
    async get(key) {
      const hit = values.get(key);
      if (hit && now() < hit.until) return hit.value;
      const value = await load(key);
      values.set(key, { value, until: now() + ttl });
      return value;
    },
    invalidate(key) {
      values.delete(key);
    },
  };
}
== solution
function createCache({ load, ttl, now }) {
  const values = new Map();
  const loading = new Map();

  return {
    get(key) {
      const hit = values.get(key);
      if (hit && now() < hit.until) return Promise.resolve(hit.value);
      if (loading.has(key)) return loading.get(key);

      const promise = load(key)
        .then((value) => {
          if (loading.get(key) === promise) values.set(key, { value, until: now() + ttl });
          return value;
        })
        .finally(() => {
          if (loading.get(key) === promise) loading.delete(key);
        });
      loading.set(key, promise);
      return promise;
    },
    invalidate(key) {
      values.delete(key);
      loading.delete(key);
    },
  };
}
== tests
let time = 0;
let calls = 0;
const waiting = [];
const load = () => { calls++; return new Promise((resolve, reject) => waiting.push({ resolve, reject })); };
const cache = createCache({ load, ttl: 100, now: () => time });

const a = cache.get("x");
const b = cache.get("x");
check("two misses at once load once", calls, 1);
waiting[0].resolve("first");
check("both get the value", await Promise.all([a, b]), ["first", "first"]);
check("a hit does not load", [await cache.get("x"), calls], ["first", 1]);

time = 100;
const c = cache.get("x");
check("an expired value is loaded again", calls, 2);
waiting[1].reject(new Error("database down"));
check("the failure reaches the caller", await c.catch((e) => e.message), "database down");
const d = cache.get("x");
check("a failure is not kept", calls, 3);

cache.invalidate("x");
const e = cache.get("x");
check("after invalidate, a new call loads again", calls, 4);
waiting[3]?.resolve("new price");
await e;
waiting[2].resolve("old price");
await d;
check("an older load does not overwrite the newer value", await Promise.race([cache.get("x"), "loaded again"]), "new price");
== hint
Keep a second map, from key to the promise of the load that's running.
== hint
Store the promise in that map before anything is awaited, so the very next caller finds it.
== hint
`invalidate` removes the promise too. When a load finishes, store its value only if the map still holds **that same** promise.
== why
Sharing one load is called **single flight**. The identity check closes the race you walked through, within one server. With several servers each has its own memory, so they can disagree until the TTL ends, or you put the cache in a shared store.
@end

@why Why a cache is a trade
A cache answers from the past. You get less work and faster replies, and you pay with data that may be out of date and code that has to know when. So HTTP makes each reply say how old it may get, and `no-cache` offers a middle way: keep the copy, but check it. Fix the query first, because a fast query needs no invalidation.
@end

@deep Serving stale while one refreshes
Sometimes a slightly old answer now beats a fresh one late. HTTP has a directive for it: `max-age=60, stale-while-revalidate=30` lets a cache that supports it answer with a copy up to 30 seconds past fresh, while it fetches a new one in the background.

The same idea works in your own cache: keep two times, one for "refresh now" and a later one for "too old to use".

It's wrong wherever an old answer does harm, such as a balance or a permission. With several servers, single flight holds only inside each one. One load across all of them needs a lock in the shared store, with its own expiry in case the holder dies.
@end

@ask
? When should I add a cache?
After measuring, and after fixing queries and indexes. A fast query needs no invalidation, which means removing copies that are now wrong.
? My server has several copies. Does a `Map` still work?
Each copy has its own, so they disagree, and deleting an entry on one leaves it on the others. Use a shared store, or a short TTL if a little disagreement is fine.
? How do I clear a browser's cache when I've sent the wrong `max-age`?
You can't reach it. It asks again when the copy goes stale or the address changes. That's why long lifetimes belong only on addresses that change with their content.
? An interviewer says a page is slow. How do I answer?
Say you'd measure first, and name where time can go. Then queries (N+1, indexes), then less data (pages), and caching last, with how it gets invalidated.
@end

@card What is the N+1 problem? :: One query for a list, then more queries for every row. Fetch it together.
@card What goes in a cursor? :: The sort values of the last row, ending with a unique one such as the id.
@card What does <code>no-cache</code> mean? :: The reply may be stored, but the server must be asked before it's reused.
@card How can a cache keep old data although writes delete the entry? :: A read that started before the write stores its old value after the delete.
