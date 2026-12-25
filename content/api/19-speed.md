---
title: Speed and caching
goal: Find where a slow request spends its time, fix it, and cache without serving wrong data.
min: 30
needs: api/sql-from-code, api/testing
---
A librarian says the loans page is slow. It was fine in January, when there were a handful of loans.

@quiz What do you do first?
- Add a cache in front of the route | It may hide the cause, and now you also have stale data to worry about.
- Move the server to a bigger machine | That costs money and may buy very little.
+ Measure where the time goes for that request | Right. Then you fix the part that's slow, and you can tell whether it worked.

@end

## Find where the time goes

The time a caller waits is a sum: the trip over the network, waiting for your server to get to the request, running your code, waiting for the database and other services, and sending the reply back. Only the parts you measure can be compared. A few lines of middleware time the part inside your server:

```js
app.use((req, res, next) => {
  const start = performance.now();
  res.on('finish', () => console.log(req.method, req.path, Math.round(performance.now() - start), 'ms'));
  next();
});
```

Don't judge by the average. If 99 requests take 20 ms and one takes 5 seconds, the average is about 70 ms and describes nobody. The **p95**, the time that 95 of 100 requests beat, and the p99 show what your unluckier callers get. Then log each database query for one slow request, and count them.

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

Fewer queries help only if each one is quick. An **index** is a sorted copy of a column that lets the database jump to matching rows instead of reading all of them.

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
`SCAN` reads every row. `SEARCH ... USING INDEX` goes to the ones that match. Index the columns you filter, join and sort by. Every insert and update then has to change the index too, so don't index everything. The SQL course's indexes lesson shows how to choose.
@end

## Long lists

Nobody needs 40,000 rows at once. **Offset** paging says "skip 2,000, give me 20". The database still walks past the 2,000, so deep pages get slower. And when a new row arrives at the top between two pages, every row moves down one, and the reader sees one twice.

A **cursor** says "continue after this row", naming the row by the values the list is sorted on. Sorting by time alone isn't enough, because two rows can share a time. Add the id, which is unique, as a tie breaker.

@rule A cursor for a list sorted newest first
1. Sort by `added desc, id desc`. The last column must be unique.
2. The cursor holds **both** values of the last row you sent.
3. The next page is the rows where `(added, id) < (?, ?)`: an earlier time, or the same time and a smaller id.
4. Ask for one row more than the page size. If it comes back, there's another page.
@end

SQL compares the pair in step 3 like words in a dictionary: the first values decide, and the second ones count only on a tie.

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

## Don't send it again

The fastest query is the one you don't run. A **cache** keeps a copy of an answer so it can be reused. HTTP has caches built in: the browser has one, and proxies and CDNs (servers that keep copies near users) are **shared** caches that serve many people. Your reply's `Cache-Control` header tells them what they may do.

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

`no-cache` is useful because asking can be cheap. The server labels each version of a reply with an **ETag**, a short string. The cache stores it, and next time sends `If-None-Match` with that string. If it still matches, the server answers `304 Not Modified` with no body, and the cache uses its copy.

Express adds an ETag made from the finished body. That saves the download, but your code has already run the queries and built the reply. To save the work too, you need a tag you can know **before** building, such as a version number.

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

## Caching inside your server

You can also keep results in memory, or in a shared store such as Redis, a database that lives in memory. The usual pattern is called **cache-aside**:

1. Look in the cache. On a **hit**, return it.
2. On a **miss**, read the database, store the result with a **TTL** (time to live, after which it expires), and return it.
3. On a write, update the database, then delete the cached entry.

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

So always set a TTL, even when you delete on writes: it limits how long a mistake lasts. A busy key has one more problem. When it expires, hundreds of requests can miss at the same moment and all run the same slow query. This is a **stampede**, and the cure is to let one of them load while the others wait for its result.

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

@ask
? When should I add a cache?
After measuring, and after fixing queries and indexes. Cache things that are read often, change rarely and are fine to be a little old.
? My server has several copies. Does a `Map` still work?
Each copy has its own, so they disagree, and deleting an entry on one leaves it on the others. Use a shared store, or a short TTL if a little disagreement is fine.
? How do I clear a browser's cache when I've sent the wrong `max-age`?
You can't reach it. It asks again when the copy goes stale or the address changes. That's why long lifetimes belong only on addresses that change with their content.
@end

@card What is the N+1 problem? :: One query for a list, then more queries for every row. Fetch it together.
@card What goes in a cursor? :: The sort values of the last row, ending with a unique one such as the id.
@card What does <code>no-cache</code> mean? :: The reply may be stored, but the server must be asked before it's reused.
@card How can a cache keep old data although writes delete the entry? :: A read that started before the write stores its old value after the delete.
