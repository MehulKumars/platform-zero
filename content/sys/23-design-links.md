---
title: "Design: URL shortener"
goal: Design creating and following short links, from the first question to the failure cases.
min: 22
v: 2
needs: sys/method, sys/caching, sys/databases, sys/sharding
---
The request arrives as one sentence: **"Make us a service that turns long links into short ones."** You'll design it in the order from the first lesson. At each step you decide first, then read the reasoning.

@pic What the product does
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="12" width="440" height="40" rx="8"/>
  <text class="code" x="230" y="37">example.com/reports/2026/q3?id=881</text>
  <path d="M230 52v26"/>
  <path class="solid" d="M222 78l8 12 8-12z"/>
  <rect class="main" x="120" y="90" width="220" height="40" rx="8"/>
  <text class="code" x="230" y="115">sho.rt/k3Tz9Qa</text>
</svg>
== alt
A long web address becomes a short one, sho.rt/k3Tz9Qa.
@end

@quiz Pick the two things the first version **must** do.
+ Given a long address, hand back a short one | Yes. This is half of the product.
+ Given a short one, send the visitor to the long address | Yes. This is the other half, and it'll carry almost all the traffic.
- Show a chart of clicks by country | Useful, later. Put it on the list of things you're not building yet.
- Let people log in and manage their links | Accounts add a lot of design and don't change how a link works. Say aloud that you're leaving them out.
@end

A visitor opens `https://sho.rt/k3Tz9Qa`, and your server answers "the page you want is over there". That answer is a **redirect**: a status code plus a `Location` header with the long address, which the browser follows by itself.

@word ~redirect, redirects :: A reply that sends the browser on to another address.

### How well

Now the promises, with numbers. A redirect adds little delay, under 100 ms for 99 in 100. It works nearly always, because a dead short link breaks every email and poster it's printed on. A stored link is never lost or changed to point elsewhere.

## Work out the size

Assume 100 million new links a month, 100 redirects for every link created, and every link kept for 5 years. These are assumptions, so say them out loud.

@fill js Fill in the estimate
== code
const newPerMonth = 100_000_000;
const secondsInMonth = 30 * 86_400;

const writes = newPerMonth / [[secondsInMonth]];
const reads = writes * [[100]];
const links = newPerMonth * 12 * [[5]];
const keys = [[62]] ** 7; // 0-9, a-z and A-Z, seven characters

console.log(Math.round(writes));
console.log(Math.round(reads));
console.log(links);
console.log(((links / keys) * 100).toFixed(2) + "%");
== output
39
3858
6000000000
0.17%
== why
About 40 new links and 4,000 redirects a second on average. With a peak of 3 times that, about 12,000 redirects a second. Six billion links of 500 bytes each is 3 TB before copies. Five years of links use under one in 500 of the seven-character codes.
@end

@pic What the numbers say
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="35" width="40" height="34" rx="4"/>
  <text class="start" x="62" y="58">writes: 40 a second</text>
  <rect class="main" x="10" y="80" width="420" height="34" rx="4"/>
  <text x="220" y="103">reads: 4,000 a second, 100 times more</text>
  <text class="soft" x="230" y="20">so this design is about reads</text>
</svg>
== alt
Writes are a short bar, 40 a second. Reads are a long bar, 4,000 a second, a hundred times more.
@end

40 writes a second is nothing for one database. 12,000 reads at peak is a lot.

## The calls and the data

### Two calls

| Call | Takes | Gives back | Can fail with |
|---|---|---|---|
| `POST /links` | `url` | `201` and `{"code": "k3Tz9Qa"}` | `400` not a web address, `429` too many |
| `GET /{code}` | the code in the path | a redirect | `404` no such code |

### One record per link

@pic A key and a value
<svg viewBox="0 0 460 110">
  <rect class="main" x="10" y="20" width="140" height="60" rx="8"/>
  <text class="code" x="80" y="56">k3Tz9Qa</text>
  <path d="M150 50h56"/>
  <path class="solid" d="M206 42l12 8-12 8z"/>
  <rect class="box" x="230" y="20" width="220" height="60" rx="8"/>
  <text class="code" x="340" y="56">https://example.com/…</text>
  <text class="soft" x="80" y="104">the key</text>
  <text class="soft" x="340" y="104">the value</text>
</svg>
== alt
The code k3Tz9Qa is the key and the long address is the value.
@end

Every read finds a record by its code and by nothing else. A table with `code` as primary key does that well, and so does a key-value store. If one machine is ever too small, the code is a clean shard key, because every query names it.

@quiz Which `GET` answer fits a code nobody ever made?
+ `404 Not Found` | Right. There's nothing at that address, and the browser shouldn't be sent anywhere.
- `302` to your home page | The visitor would think the link was right and the page had changed.
- `200` with an empty page | A success code tells caches and search engines there's something here.
@end

## The simplest design

Draw the least that does both calls: browsers, an app server, a database. Then add only what your numbers ask for: several servers behind a load balancer, a cache for reads, a queue for click counts.

@pic The whole system
<svg viewBox="0 0 460 240">
  <rect class="box" x="10" y="20" width="90" height="50" rx="8"/>
  <text x="55" y="51">browser</text>
  <path d="M100 45h28"/>
  <path class="solid" d="M128 37l12 8-12 8z"/>
  <rect class="box" x="140" y="20" width="90" height="50" rx="8"/>
  <text x="185" y="51">balancer</text>
  <path d="M230 45h28"/>
  <path class="solid" d="M258 37l12 8-12 8z"/>
  <rect class="main" x="270" y="20" width="180" height="50" rx="8"/>
  <text x="360" y="51">app servers</text>
  <path d="M300 70v78M420 70v78M360 70L190 148"/>
  <rect class="mark" x="240" y="150" width="100" height="56" rx="8"/>
  <text x="290" y="184">cache</text>
  <rect class="box" x="360" y="150" width="90" height="56" rx="8"/>
  <text x="405" y="184">database</text>
  <rect class="box" x="140" y="150" width="90" height="56" rx="8"/>
  <text x="185" y="184">queue</text>
  <text class="soft" x="185" y="230">click counts</text>
</svg>
== alt
Browsers reach a load balancer, which spreads them over app servers. The servers use a cache, a database and a queue for click counts.
@end

### Walk one redirect

@walk text Following sho.rt/k3Tz9Qa
The finished design has a load balancer, several identical app servers, a cache, a database with a replica, and a queue for clicks.
== step
| row Path: browser | load balancer
The browser sends `GET /k3Tz9Qa`. The load balancer picks a healthy app server. Any of them will do, because none keeps anything of its own.
== step
| row Path: browser | load balancer | app server | cache
| cache for k3Tz9Qa = nothing yet
| ask: The cache has no entry. What happens next? :: read the database, then fill the cache | answer 404 | ask the other app servers
The server asks the cache first. This is the first visit, so it's a **miss**.
== step
| row Path: browser | load balancer | app server | cache | database replica
| cache for k3Tz9Qa = https://example.com/report
The server reads one row by primary key, from a replica, and puts it in the cache. A replica can be a moment behind. If it has no row, check the leader before answering 404, or a link may seem broken in its first second.
== step
| row Path: browser | load balancer | app server | queue
The server puts a click message on the queue. It doesn't wait for anyone to count it. If the queue is down, it drops the count and still redirects.
== step
| out: 302 Found, Location: https://example.com/report
The browser follows the address. It didn't cache the 302, so next time it asks again.
== step
| row Path: browser | load balancer | app server | cache
| out: 302 Found, Location: https://example.com/report
The second visitor, a second later, is a **hit**. No database is touched.
@end

## Where codes come from

This is the one part with real choices in it.

@quiz You hash the long address and keep the first seven characters. Can two different addresses get the same code?
+ Yes, and the design has to handle it | Right. The full hash almost never repeats. Seven characters of it repeat as often as any random seven.
- No, a cryptographic hash doesn't collide | That's a claim about the whole hash, which is far longer. Cutting it off throws the guarantee away.
- Only if the two addresses are very similar | Similar inputs give unrelated hashes, so likeness makes no difference.
@end

Two links wanting one code is a **collision**. With random codes and 6 billion stored, a new one is taken about once in 590 tries. Over five years that's millions of collisions.

@rule Three ways to make a code
| Way | How a repeat is avoided | The cost |
|---|---|---|
| Counter in base 62 | numbers are never handed out twice | the next code is guessable |
| Random characters | the database refuses, you try again | a retry now and then |
| Hash, cut short | refused, then change the input | shared codes unless you mix more in |

Whatever you pick, the **database** has the last word, through a unique key on `code`. "Look first, then insert" lets two servers both see nothing and both insert.
@end

### A counter without a bottleneck

**Base 62** counts with 62 digits: `0` to `9`, `a` to `z`, `A` to `Z`. So 61 is `Z` and 62 is `10`. One shared counter would be touched by every write, so servers take **blocks** of numbers from it.

@pic Blocks of numbers
<svg viewBox="0 0 460 150">
  <rect class="mark" x="150" y="10" width="160" height="44" rx="8"/>
  <text x="230" y="38">shared counter</text>
  <path d="M180 54L100 96M280 54L360 96"/>
  <rect class="main" x="10" y="98" width="180" height="44" rx="8"/>
  <text x="100" y="126">A: 0 to 999</text>
  <rect class="main" x="270" y="98" width="180" height="44" rx="8"/>
  <text x="360" y="126">B: 1000 to 1999</text>
</svg>
== alt
A shared counter hands server A the numbers 0 to 999 and server B the numbers 1000 to 1999.
@end

@code js Codes from blocks of numbers
Write `encode(n)`, which writes a number in base 62. Then finish `Server`. Each server takes a block from the shared `dispenser` only when it needs one, and no two servers may make the same code.
== starter
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

// The one shared counter. take() hands out [first, end]: end is not in the block.
class Dispenser {
  start = 0;
  calls = 0;
  constructor(size) {
    this.size = size;
  }
  take() {
    const first = this.start;
    this.start += this.size;
    this.calls += 1;
    return [first, this.start];
  }
}

function encode(n) {
  return String(n);
}

class Server {
  next = 0;
  end = 0;
  constructor(dispenser) {
    this.dispenser = dispenser;
  }
  newCode() {
    this.next += 1;
    return encode(this.next);
  }
}
== solution
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

class Dispenser {
  start = 0;
  calls = 0;
  constructor(size) {
    this.size = size;
  }
  take() {
    const first = this.start;
    this.start += this.size;
    this.calls += 1;
    return [first, this.start];
  }
}

function encode(n) {
  let code = "";
  do {
    code = ALPHABET[n % 62] + code;
    n = Math.floor(n / 62);
  } while (n > 0);
  return code;
}

class Server {
  next = 0;
  end = 0;
  constructor(dispenser) {
    this.dispenser = dispenser;
  }
  newCode() {
    if (this.next === this.end) {
      [this.next, this.end] = this.dispenser.take();
    }
    const code = encode(this.next);
    this.next += 1;
    return code;
  }
}
== tests
check("small numbers", [encode(0), encode(9), encode(10), encode(61)], ["0", "9", "a", "Z"]);
check("62 needs two characters", [encode(62), encode(63), encode(124)], ["10", "11", "20"]);
check("the last seven-character code", encode(62 ** 7 - 1), "ZZZZZZZ");
const d = new Dispenser(3), a = new Server(d), b = new Server(d);
const made = [a, b, a, a, b, a, b, b].map((s) => s.newCode());
check("two servers never repeat a code", new Set(made).size, 8);
const big = new Dispenser(1000), one = new Server(big);
for (let i = 0; i < 2500; i++) one.newCode();
check("the shared counter is asked rarely", big.calls, 3);
const idle = new Dispenser(1000);
new Server(idle);
check("no block is taken until one is needed", idle.calls, 0);
== hint
`n % 62` is the last digit and `Math.floor(n / 62)` is what's left. Build from right to left, and make sure 0 still gives one character.
== hint
A server is out of numbers when `this.next === this.end`. That's true at the very start too.
== hint
In `newCode`: take a block if you're out, encode `this.next`, then move `this.next` on by one.
== wrong
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
class Dispenser {
  start = 0; calls = 0;
  constructor(size) { this.size = size; }
  take() { const first = this.start; this.start += this.size; this.calls += 1; return [first, this.start]; }
}
function encode(n) {
  let code = "";
  while (n > 0) { code = ALPHABET[n % 62] + code; n = Math.floor(n / 62); }
  return code;
}
class Server {
  next = 0; end = 0;
  constructor(dispenser) { this.dispenser = dispenser; }
  newCode() {
    if (this.next === this.end) [this.next, this.end] = this.dispenser.take();
    this.next += 1;
    return encode(this.next - 1);
  }
}
== why
The shared counter is asked once for every thousand links. If a server dies, the rest of its block is lost, and that's fine with thousands of billions of numbers. In a real system the dispenser is a database row or sequence, so it survives restarts.
@end

## Create and follow a link

Use random codes here, because people put private documents behind short links, and a counter lets anyone walk through all of them. Random codes make guessing slow. They aren't a lock: a private page still needs a login check.

@flow The two calls
== between Caller | Server | Database
== steps
1 > 2 `POST /links` with a URL
2 > 3 insert code and URL, if the code is free
2 > 1 `201` and the code
1 > 2 `GET /k3Tz9Qa`
2 > 3 read by code
2 > 1 `302` with `Location`
@end

@web api Create and follow a link
Build both calls. `POST /links` with `{"url": "..."}` stores it and answers `201` with `{"code": "..."}`. Only `http:` and `https:` addresses are allowed, anything else gets `400`. `GET /:code` answers `302` with the address in `Location`, or `404`. Take codes from `newCode()`. It repeats itself on purpose here, far more often than real random codes would, so that you have to deal with a code that's already taken.
== file server.js
import express from 'express';
import { db } from './db.js';
import { newCode } from './codes.js';

const app = express();
app.use(express.json());

app.post('/links', (req, res) => {
  const code = newCode();
  db.prepare('insert into links (code, url) values (?, ?)').run(code, req.body.url);
  res.status(201).json({ code });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table links (code text primary key, url text not null)');
== lock codes.js
// In production these are seven random characters.
const made = ['k3Tz9Qa', 'k3Tz9Qa', 'Pm41xYd', 'Pm41xYd', 'Pm41xYd', 'b7Rw0Ls', 'Qe8uN2c'];
let next = 0;

export function newCode() {
  next += 1;
  return made[next - 1] ?? 'z' + String(next).padStart(6, '0');
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { newCode } from './codes.js';

const app = express();
app.use(express.json());

function isWebAddress(text) {
  try {
    return ['http:', 'https:'].includes(new URL(text).protocol);
  } catch {
    return false;
  }
}

const insert = db.prepare('insert into links (code, url) values (?, ?) on conflict (code) do nothing');

app.post('/links', (req, res) => {
  const url = req.body?.url;
  if (typeof url !== 'string' || !isWebAddress(url)) {
    return res.status(400).json({ error: 'url must be an http or https address' });
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    if (insert.run(code, url).changes === 1) return res.status(201).json({ code });
  }
  res.status(503).json({ error: 'try again' });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'no such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== wrong server.js | replacing the old row when the code is taken, which hands someone else's link to a new address
import express from 'express';
import { db } from './db.js';
import { newCode } from './codes.js';

const app = express();
app.use(express.json());

app.post('/links', (req, res) => {
  const url = req.body?.url;
  let ok = false;
  try { ok = ['http:', 'https:'].includes(new URL(url).protocol); } catch {}
  if (!ok) return res.status(400).json({ error: 'bad url' });
  const code = newCode();
  db.prepare('insert or replace into links (code, url) values (?, ?)').run(code, url);
  res.status(201).json({ code });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'no such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== wrong server.js | trying a second code once and hoping that one is free
import express from 'express';
import { db } from './db.js';
import { newCode } from './codes.js';

const app = express();
app.use(express.json());

const insert = db.prepare('insert into links (code, url) values (?, ?) on conflict (code) do nothing');

app.post('/links', (req, res) => {
  const url = req.body?.url;
  let ok = false;
  try { ok = ['http:', 'https:'].includes(new URL(url).protocol); } catch {}
  if (!ok) return res.status(400).json({ error: 'bad url' });
  let code = newCode();
  if (insert.run(code, url).changes === 0) {
    code = newCode();
    insert.run(code, url);
  }
  res.status(201).json({ code });
});

app.get('/:code', (req, res) => {
  const link = db.prepare('select url from links where code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ error: 'no such link' });
  res.redirect(302, link.url);
});

app.listen(3000);
== tests
const make = async (url) => (await api.post('/links', { url })).data.code;

test('a new link gets a code and redirects with 302', async () => {
  const made = await api.post('/links', { url: 'https://example.com/a' });
  expect(made.status).toBe(201);
  const followed = await api.get('/' + made.data.code);
  expect(followed.status).toBe(302);
  expect(followed.headers.location).toBe('https://example.com/a');
});
test('every link keeps its own address, even when a code repeats', async () => {
  const urls = ['https://example.com/1', 'https://example.com/2', 'https://example.com/3'];
  const codes = [];
  for (const url of urls) codes.push(await make(url));
  expect(new Set(codes).size).toBe(3);
  for (let i = 0; i < 3; i++) expect((await api.get('/' + codes[i])).headers.location).toBe(urls[i]);
});
test('an unknown code gets 404', async () => {
  expect((await api.get('/nothing')).status).toBe(404);
});
test('anything that is not a web address gets 400', async () => {
  for (const url of ['javascript:alert(1)', 'not a link', 42]) {
    expect((await api.post('/links', { url })).status).toBe(400);
  }
  expect((await api.post('/links', {})).status).toBe(400);
  expect(db('select count(*) as n from links')[0].n).toBe(0);
});
== hint
`on conflict (code) do nothing` turns a taken code into "0 rows changed" instead of an error. `run(...)` returns an object with `changes`.
== hint
Ask for a new code in a loop with a limit, say 5 tries. An endless loop would hang the request if something else were wrong.
== hint
`new URL(text)` throws for text that isn't an address. Its `.protocol` is `'https:'`, with the colon.
== why
The unique key does the checking and the writing in one step, so it stays correct with fifty servers. The protocol check stops your service handing out links that run script in some clients. A real shortener also checks addresses against lists of known harmful sites and limits how many links one caller may create, because people use short links to hide where a click leads.
@end

@quiz Why did that exercise ask for `302` and not `301`?
+ Browsers may remember a 301 and stop asking your server | Right. You couldn't count the clicks, and you couldn't disable a harmful link for people who'd visited it once.
- A 301 doesn't carry a `Location` header | It does. Both send the browser to the address in `Location`.
- A 302 is faster for the visitor | On the first visit they're the same. On later visits the remembered 301 is the faster one.
@end

### 301 or 302

@quiz Why did that exercise ask for `302` and not `301`?
+ Browsers may remember a 301 and stop asking your server | Right. You couldn't count the clicks, or disable a harmful link for people who'd visited it once.
- A 301 doesn't carry a `Location` header | It does. Both send the browser to the address in `Location`.
- A 302 is faster for the visitor | On the first visit they're the same. Later, the remembered 301 is the faster one.
@end

`301` means "moved permanently" and `302` means "for now, at this other place". A 301 saves you traffic. A 302 keeps you in charge of the link. A shortener that sells click counts uses 302.

## What breaks first

### Reads, so copy them

A stored link never changes, which is the best case a cache can have. Use cache-aside: look in a shared cache such as Redis, and on a miss read the database and store the result. A small cache catches most redirects, since popularity is very uneven. Cache "no such code" briefly too, or made-up codes reach the database every time.

@spot js This link went viral and redirects slowed to a crawl. Which line?
== code
async function redirect(code, res) {
  let url = await cache.get(code);  ~~ one fast lookup, this carries the load
  if (!url) {
    url = await db.fetchUrl(code);  ~~ only runs on a miss, which is rare for a popular link
    await cache.set(code, url);  ~~ filling the cache keeps the next reads cheap
  }
  await db.addClick(code);  //!!
  res.redirect(302, url);  ~~ the answer the visitor is waiting for
}
== why
Every visitor now waits for a database write, and all visitors of one link queue to update the same row. Put a small "clicked" message on a queue and answer at once. A worker adds them up and writes one total every few seconds. The counts run a little late, which nobody minds.
@end

In that code, `db.fetchUrl` reads the address and `db.addClick` adds one to the link's count.

### If the cache is wiped

All 12,000 reads a second then hit the database at once. The cache has become part of what keeps you up, so the database needs replicas enough for the load, or the cache needs a copy.

@design short-links Short links
Size it yourself. It has to survive losing an app server, and losing the cache. The simulator's capacities are teaching assumptions: an app server takes 500 requests a second, a replica 3,000 reads and a shard 1,000 writes.
== why
12,000 reads a second need 24 app servers before you allow for failure. The cache brings database load down, and you still pay for replicas, because wiping the cache asks what's left without it.
@end

## Say what it costs

Every hard choice follows from two facts: links are read far more than written, and once written they don't change. So copies are safe and there's nothing to reconcile.

@rule What each choice costs
| Choice | What you gain | What you pay |
|---|---|---|
| Cache and replicas | cheap reads | disabling a link means deleting it from every copy |
| Clicks through a queue | fast redirects | counts run late, and may be lost |
| Random codes | hard to guess | retries on collision |
| 302 | control and counts | more traffic than 301 |
@end

@open The product team wants custom names (`sho.rt/spring-sale`) and links that expire. What changes? Think about the API, the data, the cache and the failure cases.
== model
`POST /links` takes an optional `alias` and `expires_at`. The alias goes in the same `code` column, so the unique key settles races. A taken alias gets `409` and no retry with another name, since the person asked for that one. Aliases need rules: allowed characters, a length limit, reserved words such as `links` or `admin`, and no clash with generated codes (make aliases at least 8 characters, or check both against the same unique key). The row gets an `expires_at`. A redirect checks it, **including on a cache hit**, so either store the expiry in the cached value or set the cache entry to live no longer than the link does. An expired link answers `404` or `410`. A job removes old rows later. I wouldn't give an expired alias to someone else for a long time, because old emails still point at it. Keeping 302 matters even more now.
== rubric
- A taken alias is refused and not replaced by another
- The unique key, not a prior lookup, decides who gets an alias
- Expiry is respected by the cache as well as the database
- Says what an expired link answers, and whether its name can be reused
@end

@ask
? Should the same long address always give the same code?
Only if the product wants it. Two people shortening one page usually want their own click counts and expiry, so separate codes are the common choice. If you do want one code, you need a second index from address to code.
? Why seven characters and not six?
Six characters give about 57 billion codes, and you expect 6 billion links. That would fill a tenth of the space, so one random try in ten would collide in the end, and a guessed code would often work. The seventh character multiplies the space by 62.
? Do I need a NoSQL database for billions of rows?
No need follows from the row count alone. One access by primary key suits either kind. Choose by what your team can run, and by how you'll split the data when one machine is full.
@end

@card Why can a URL shortener cache so well? :: A stored link is read far more often than written and doesn't change, so a cached copy doesn't go stale.
@card Who should decide that a short code is taken? :: The database's unique key, in the same step as the insert. Looking first and inserting after lets two requests both win.
@card 301 or 302 for a short link you want to count and control? :: 302. Browsers may cache a 301 and stop asking you.
