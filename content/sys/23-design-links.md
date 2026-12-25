---
title: "Design: URL shortener"
goal: Design creating and following short links, from the first question to the failure cases.
min: 30
---
The request arrives as one sentence: **"Make us a service that turns long links into short ones."** You'll design it in the order you learned in the first lesson. At each stage you decide first, then read the reasoning.

@quiz Pick the two things the first version **must** do.
+ Given a long address, hand back a short one | Yes. This is half of the product.
+ Given a short one, send the visitor to the long address | Yes. This is the other half, and it'll carry almost all the traffic.
- Show a chart of clicks by country | Useful, and a later step. Put it in the list of things you're not building yet.
- Let people log in and manage their links | Accounts add a lot of design and don't change how a link works. Say aloud that you're leaving them out.
@end

So there are two operations. A visitor opens `https://sho.rt/k3Tz9Qa`, and your server answers "the page you want is over there". That answer is called a **redirect**: a status code plus a `Location` header holding the long address, which the browser follows by itself.

Then come the promises, with numbers. A redirect should add little delay, say under 100 ms for 99 in 100. It should work nearly always, because a dead short link breaks every email and poster it's printed on. A stored link must never be lost or point somewhere else.

## How big is it

Assume 100 million new links a month, 100 redirects for every link created, and every link kept for 5 years. These are assumptions, so say them out loud.

@fill py Fill in the estimate
== code
new_per_month = 100_000_000
seconds_in_month = 30 * 86_400

writes = new_per_month / [[seconds_in_month]]
reads = writes * [[100]]
links = new_per_month * 12 * [[5]]
keys = [[62]] ** 7          # 0-9, a-z and A-Z, seven characters

print(round(writes))
print(round(reads))
print(links)
print(f"{links / keys:.2%}")
== output
39
3858
6000000000
0.17%
== why
About 40 new links a second and 4,000 redirects a second on average. With a peak of 3 times the average, that's about 12,000 redirects a second. Six billion links of about 500 bytes each is 3 TB before copies. Seven characters give 3.5 million million codes, and five years of links use less than one in 500 of them.
@end

Those numbers already tell you something. 40 writes a second is nothing for one database. 12,000 reads a second is a lot, so the design is about reads.

## The interface

Two calls are enough.

| Call | Takes | Gives back | Can fail with |
|---|---|---|---|
| `POST /links` | `url` | `201` and `{"code": "k3Tz9Qa"}` | `400` not a web address, `429` too many |
| `GET /{code}` | the code in the path | a redirect to the long address | `404` no such code |

The data is as small as it gets: one record per link, found by its code and by nothing else. A key and a value. A relational table with `code` as primary key does this well, and so does a key-value store. 3 TB and 12,000 reads a second may one day need several machines, and because every query names the code, the code is a clean shard key.

## Where codes come from

This is the one part of the design with real choices in it.

@quiz You take a cryptographic hash of the long address and keep the first seven characters. Can two different addresses get the same code?
+ Yes, and the design has to handle it | Right. The full hash almost never repeats. Seven characters of it repeat as often as any random seven characters.
- No, a cryptographic hash doesn't collide | That's a claim about the whole hash, which is far longer. Cutting it off throws the guarantee away.
- Only if the two addresses are very similar | Similar inputs give unrelated hashes, so likeness makes no difference.
@end

A **collision** is two links wanting one code. With random codes and 6 billion stored, a new one is taken about once in 590 tries. That sounds rare. Over five years it adds up to millions of collisions, so "it probably won't happen" isn't a plan.

@rule Three ways to make a code
| Way | How a repeat is avoided | What you get | What it costs |
|---|---|---|---|
| Counter, written in base 62 | numbers are never handed out twice | short codes, no retries | codes are guessable: the next one is one higher |
| Random characters | the database refuses a repeat, you try again | hard to guess | a retry now and then |
| Hash of the address, cut short | same refusal, then change the input and hash again | one address gets one code | two people share a code unless you mix in more |

Whatever you pick, the **database** has the last word, through a unique key on `code`. "Look first, then insert" lets two servers both look, both see nothing and both insert.
@end

**Base 62** is counting with 62 digits instead of 10: `0` to `9`, then `a` to `z`, then `A` to `Z`. So 61 is `Z` and 62 is `10`, the way nine is followed by `10` in ordinary numbers.

A counter has one trap. If every new link asks one shared counter for a number, that counter is touched by every write and stops everything when it's down. The fix is to hand out **blocks**: a server asks once for 1,000 numbers and then counts through them by itself.

@code py Codes from blocks of numbers
Write `encode(n)`, which writes a number in base 62. Then finish `Server`. Each server takes a block from the shared `dispenser` only when it needs one, and no two servers may ever make the same code.
== starter
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

class Dispenser:
    """The one shared counter. take() hands out a block of numbers."""
    def __init__(self, size):
        self.size, self.start, self.calls = size, 0, 0

    def take(self):
        first = self.start
        self.start += self.size
        self.calls += 1
        return first, self.start      # first is in the block, self.start is not

def encode(n):
    return str(n)

class Server:
    def __init__(self, dispenser):
        self.dispenser = dispenser
        self.next = 0
        self.end = 0

    def new_code(self):
        self.next += 1
        return encode(self.next)
== solution
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

class Dispenser:
    """The one shared counter. take() hands out a block of numbers."""
    def __init__(self, size):
        self.size, self.start, self.calls = size, 0, 0

    def take(self):
        first = self.start
        self.start += self.size
        self.calls += 1
        return first, self.start      # first is in the block, self.start is not

def encode(n):
    code = ""
    while True:
        n, digit = divmod(n, 62)
        code = ALPHABET[digit] + code
        if n == 0:
            return code

class Server:
    def __init__(self, dispenser):
        self.dispenser = dispenser
        self.next = 0
        self.end = 0

    def new_code(self):
        if self.next == self.end:
            self.next, self.end = self.dispenser.take()
        code = encode(self.next)
        self.next += 1
        return code
== tests
check("small numbers", [encode(0), encode(9), encode(10), encode(61)], ["0", "9", "a", "Z"])
check("62 needs two characters", [encode(62), encode(63), encode(124)], ["10", "11", "20"])
check("the last seven-character code", encode(62**7 - 1), "ZZZZZZZ")
d = Dispenser(3); a = Server(d); b = Server(d)
made = [s.new_code() for s in [a, b, a, a, b, a, b, b]]
check("two servers never repeat a code", len(set(made)), 8)
d = Dispenser(1000); s = Server(d)
for _ in range(2500): s.new_code()
check("the shared counter is asked rarely", d.calls, 3)
d = Dispenser(1000); Server(d)
check("no block is taken until one is needed", d.calls, 0)
== hint
`divmod(n, 62)` gives you the rest of the number and the last digit. Build the code from right to left, and make sure 0 still gives one character.
== hint
A server is out of numbers when `self.next == self.end`. That's true at the very start too.
== hint
In `new_code`: take a block if you're out, encode `self.next`, then move `self.next` on by one.
== wrong
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

class Dispenser:
    def __init__(self, size):
        self.size, self.start, self.calls = size, 0, 0
    def take(self):
        first = self.start
        self.start += self.size
        self.calls += 1
        return first, self.start

def encode(n):
    code = ""
    while n:
        n, digit = divmod(n, 62)
        code = ALPHABET[digit] + code
    return code

class Server:
    def __init__(self, dispenser):
        self.dispenser = dispenser
        self.next, self.end = 0, 0
    def new_code(self):
        if self.next == self.end:
            self.next, self.end = self.dispenser.take()
        self.next += 1
        return encode(self.next - 1)
== why
The shared counter is now asked once for every thousand links. If a server dies, the unused rest of its block is lost, and that's fine: you have thousands of billions of numbers. In a real system the dispenser is a database row or sequence, so that it survives restarts.
@end

The rest of this lesson uses random codes, because people put private documents behind short links and a counter lets anyone walk through all of them. Random codes make guessing slow. They aren't a lock: a link that must stay private still needs a login check.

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

`301` means "moved permanently" and `302` means "found, for now at this other place". HTTP lets a browser cache a 301 without being told to, and not a 302. A 301 saves you traffic. A 302 keeps you in charge of the link. A shortener that sells click counts uses 302.

## Making reads cheap

A stored link never changes. That's the best case a cache can have, since an entry can't go stale. Put a shared cache such as Redis between the servers and the database and use cache-aside: look in the cache, and on a miss read the database and store the result.

Popularity is very uneven, so a small cache catches most redirects. Also cache "no such code" for a short while, or a stream of made-up codes goes straight to the database every time.

@spot py This link went viral and redirects slowed to a crawl. Which line?
== code
def redirect(code):
    url = cache.get(code)  ~~ one fast lookup, this is what carries the load
    if url is None:
        url = db.fetch_url(code)  ~~ only runs on a miss, which is rare for a popular link
        cache.set(code, url)  ~~ filling the cache is what keeps the next reads cheap
    db.run("update links set clicks = clicks + 1 where code = ?", code)  #!!
    return Response(302, location=url)  ~~ the answer the visitor is waiting for
== why
Every visitor now waits for a database write, and all visitors of one link queue to update the same row. The cache no longer saves the database from anything. Put a small "clicked" message on a queue and answer at once. A worker adds up the messages and writes one total every few seconds. The counts are a little late, which nobody minds.
@end

## One redirect, start to finish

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

Now ask what breaks. If the cache is wiped, all 12,000 reads a second fall on the database at once. The cache has become part of what keeps you up, so the database needs replicas enough to take the load, or the cache needs a copy of its own.

@design short-links Short links
Size the design yourself. It has to survive losing an app server, and losing the cache. The simulator's capacities are teaching assumptions: an app server takes 500 requests a second, a replica 3,000 reads and a shard 1,000 writes.
== why
12,000 reads a second need 24 app servers before you allow for failure or delay. The cache brings the database load down, and yet you still pay for replicas, because the test that wipes the cache asks what's left without it.
@end

@why Why this design stays small
Every hard choice follows from two facts about the data. It's read far more often than written, and once written it doesn't change. So copies of it in caches and replicas are safe, and there's no conflict to resolve between them. The price of the few things that do change, such as disabling a harmful link, is that you must delete it from the cache as well as the database.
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
