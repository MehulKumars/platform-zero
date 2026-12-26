---
title: Rate limiting
goal: Choose a limiter, build it, and put it in the right place.
min: 20
v: 2
needs: sys/caching, sys/scaling
---
At 3 a.m. a script starts trying passwords on your login page, 800 a second. Nothing is broken, and your servers answer every one politely.

A **rate limiter** counts requests from each client and refuses the ones over a stated limit.

@pic Counted at the door
<svg viewBox="0 0 460 200">
  <rect class="bad" x="10" y="20" width="110" height="56" rx="10"/>
  <text x="65" y="54">script</text>
  <rect class="box" x="10" y="124" width="110" height="56" rx="10"/>
  <text x="65" y="158">Priya</text>
  <rect class="mark" x="180" y="72" width="100" height="56" rx="10"/>
  <text x="230" y="106">limiter</text>
  <rect class="main" x="340" y="72" width="110" height="56" rx="10"/>
  <text x="395" y="106">servers</text>
  <path d="M120 48l60 36M120 152l60-36M280 100h60"/>
  <text class="soft" x="230" y="160">over the limit:</text>
  <text class="soft" x="230" y="184">refused here</text>
</svg>
== alt
A script and an ordinary user both send requests through a limiter. Requests within the limit go on to the servers, and the rest are refused at the limiter.
@end

@word ~rate limiter, rate limiting :: Something that counts each client's requests and refuses those over a set limit.

@quiz You allow 10 login tries a minute from one address. What changes during that attack?
+ The script gets 10 tries a minute, and other people aren't affected | Right. Each address has its own count.
- The script is slowed down, and so is everyone else | One shared count would do that. This limit is per address.
- The attack is stopped completely | It gets 14,400 tries a day, and it may use many addresses. A limit slows guessing, it doesn't end it.
== why
People add limits to stop **abuse**, to keep one heavy customer from slowing the rest, to protect the database and to cap what a runaway client can cost.
@end

## One counter per minute

A limit is a sentence such as "100 requests a minute for each API key". The words "a minute" hide a choice.

The first idea is one counter per client for the current minute, starting at zero each new minute. That's a **fixed window**.

@pic Two bursts, two windows
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="40" width="218" height="60" rx="8"/>
  <text x="70" y="76">minute 0</text>
  <rect class="box" x="232" y="40" width="218" height="60" rx="8"/>
  <text x="390" y="76">minute 1</text>
  <rect class="mark" x="180" y="50" width="44" height="40" rx="6"/>
  <text x="202" y="76">100</text>
  <rect class="mark" x="236" y="50" width="44" height="40" rx="6"/>
  <text x="258" y="76">100</text>
  <path d="M180 112v10h100v-10"/>
  <text x="230" y="148">2 seconds apart</text>
  <text class="soft" x="230" y="24">the counter resets here</text>
</svg>
== alt
A hundred requests at the very end of one minute and a hundred at the very start of the next, two seconds in all.
@end

@predict js The limit is 100. How many pass?
const count = {};

function allow(second) {
  const minute = Math.floor(second / 60);
  count[minute] = (count[minute] ?? 0) + 1;
  return count[minute] <= 100;
}

const burst = [...Array(100).fill(59), ...Array(100).fill(60)];
console.log(burst.filter(allow).length);
== options
200
100
101
== output
200
== why
The first hundred fall in minute 0 and the second hundred in minute 1, so each counter reaches 100 and no more. A fixed window can let through **twice** the limit around a boundary. It's still the cheapest limiter, and often good enough.
@end

## Two counters that come close

The exact version is the **sliding log**: store the time of every accepted request and count those from the last 60 seconds. With a limit of 10,000 an hour and a million clients, that's up to ten billion timestamps.

The **sliding window counter** keeps two numbers: this window's count and the previous one's. It assumes the previous requests were spread evenly, and counts the share the last 60 seconds still cover.

@walk text Should the next request pass? The limit is 50 a minute
== step
| previous = 42
| current = 18
| elapsed = 15 s
We're 15 seconds into the current minute. The minute before had 42 requests.
== step
| overlap = 0.75
The last 60 seconds are those 15 plus 45 seconds of the previous minute. That's 45 / 60 = three quarters of it.
== step
| ask: How many of the previous 42 do we count? :: 31.5 | 42 | 10.5
| expr~: 42 × 0.75 = 31.5
Three quarters of 42.
== step
| estimate = 49.5
| expr~: 31.5 + 18 = 49.5
Add the current minute's 18.
== step
| current = 19
49.5 is below 50, so the request passes, and the current counter goes up. One more straight away would see 50.5 and be refused.
@end

@rule Sliding window counter
1. `estimate = previous × (1 - elapsed / window) + current`
2. Below the limit: allow, and add 1 to `current`.
3. Otherwise refuse, and don't count it.
4. In a new window, `current` becomes `previous`. After a whole empty window, `previous` is 0.
@end

@code js Build the sliding window counter
`allow(now)` returns `true` or `false`. `now` is in seconds and never goes backwards. Windows start at 0, `window`, `2 * window` and so on.
== starter
class SlidingWindow {
  index = 0; // which window we're in
  current = 0;
  previous = 0;

  constructor(limit, window) {
    this.limit = limit;
    this.window = window;
  }

  allow(now) {
    if (this.current >= this.limit) return false;
    this.current += 1;
    return true;
  }
}
== solution
class SlidingWindow {
  index = 0;
  current = 0;
  previous = 0;

  constructor(limit, window) {
    this.limit = limit;
    this.window = window;
  }

  allow(now) {
    const index = Math.floor(now / this.window);
    if (index !== this.index) {
      this.previous = index === this.index + 1 ? this.current : 0;
      this.current = 0;
      this.index = index;
    }
    const elapsed = now - index * this.window;
    const estimate = this.previous * (1 - elapsed / this.window) + this.current;
    if (estimate >= this.limit) return false;
    this.current += 1;
    return true;
  }
}
== tests
const w = new SlidingWindow(10, 60);
const tries = (limiter, at, n) => Array.from({ length: n }, () => limiter.allow(at)).filter(Boolean).length;
check("ten pass in the first minute", tries(w, 30, 15), 10);
check("no free burst at the boundary", w.allow(60), false);
check("halfway, half of the old ones still count", tries(w, 90, 10), 5);
const x = new SlidingWindow(10, 60);
tries(x, 5, 10);
check("after a silent minute nothing is left over", tries(x, 125, 12), 10);
== hint
Which window is `now` in? `Math.floor(now / this.window)`.
== hint
When that number changes, `current` moves into `previous`, but only if you moved by exactly one window.
== hint
Then apply rule 1, with `elapsed = now - index * this.window`.
== wrong
class SlidingWindow {
  index = 0; current = 0; previous = 0;
  constructor(limit, window) { this.limit = limit; this.window = window; }
  allow(now) {
    const index = Math.floor(now / this.window);
    if (index !== this.index) { this.previous = this.current; this.current = 0; this.index = index; }
    const elapsed = now - index * this.window;
    if (this.previous * (1 - elapsed / this.window) + this.current >= this.limit) return false;
    this.current += 1;
    return true;
  }
}
== why
Watch rule 4: after a long silence, a window from minutes ago mustn't count as "previous".
@end

@why Why an estimate is acceptable
An exact answer needs every timestamp. The estimate needs two numbers whatever the limit. Cloudflare tested it on 400 million requests from 270,000 sources and found that 0.003% were wrongly allowed or wrongly limited.
@end

## A bucket of tokens

Many APIs want to allow a short burst and still cap the long-term rate. A **token bucket** does that.

@pic Tokens drip in, requests take them out
<svg viewBox="0 0 460 230">
  <text class="soft" x="230" y="22">1 token drips in each second</text>
  <path d="M230 32v26"/>
  <path class="solid" d="M222 58l8 12 8-12z"/>
  <path d="M150 78v100h160V78"/>
  <circle class="solid" cx="190" cy="152" r="16"/>
  <circle class="solid" cx="230" cy="152" r="16"/>
  <circle class="solid" cx="270" cy="152" r="16"/>
  <text x="230" y="208">holds 5 at most</text>
  <path d="M310 152h58"/>
  <path class="solid" d="M368 144l12 8-12 8z"/>
  <text x="416" y="142">one per</text>
  <text x="416" y="166">request</text>
</svg>
== alt
A bucket that holds at most five tokens. Tokens drip in at the top at a steady rate, and each request takes one out.
@end

@word token bucket, token buckets :: A limiter where each request takes a token from a bucket that refills at a steady rate and has a largest size.

@rule Token bucket
1. The bucket holds at most `capacity` tokens and starts full.
2. Tokens are added at `rate` per second, never above `capacity`.
3. A request takes one token. No whole token means it's refused.
4. So the largest burst is `capacity`, and the long-run average is at most `rate`.
@end

@sim bucket
Send requests. A 200 means allowed and a 429 means refused. Empty the bucket with a burst, then find a rhythm that's never refused.
== why
While you stay under one request a second, on average, there's always a token. A burst spends the saved ones, and then you're held to the refill rate.
@end

No timer is needed. When a request comes, you work out how many tokens would have dripped in since the last one.

@code js A token bucket with its own clock
Write `allow()` and `wait()`. `now()` gives the time in seconds. `allow()` spends a token if there's one. `wait()` says how many seconds until a token is available, 0 if one is there now, and spends nothing.
== starter
class Bucket {
  constructor(capacity, rate, now) {
    this.capacity = capacity;
    this.rate = rate;
    this.now = now;
    this.tokens = capacity;
    this.last = now();
  }

  allow() {
    return true;
  }

  wait() {
    return 0;
  }
}
== solution
class Bucket {
  constructor(capacity, rate, now) {
    this.capacity = capacity;
    this.rate = rate;
    this.now = now;
    this.tokens = capacity;
    this.last = now();
  }

  refill() {
    const t = this.now();
    this.tokens = Math.min(this.capacity, this.tokens + (t - this.last) * this.rate);
    this.last = t;
  }

  allow() {
    this.refill();
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }

  wait() {
    this.refill();
    return Math.max(0, (1 - this.tokens) / this.rate);
  }
}
== tests
let t = 100;
const b = new Bucket(3, 0.5, () => t);
check("a burst of the capacity", [b.allow(), b.allow(), b.allow(), b.allow()], [true, true, true, false]);
check("how long for the next token", b.wait(), 2);
t = 101;
check("half way there", [b.allow(), b.wait()], [false, 1]);
t = 102;
check("waiting takes nothing", [b.wait(), b.wait()], [0, 0]);
check("one token, one request", [b.allow(), b.allow()], [true, false]);
t = 1000;
check("never more than the capacity", Array.from({ length: 10 }, () => b.allow()).filter(Boolean).length, 3);
== hint
Put the refill in its own method, and call it from both.
== hint
The missing part of a token is `1 - this.tokens`. At `rate` tokens a second, how long is that?
== wrong
class Bucket {
  constructor(capacity, rate, now) { this.capacity = capacity; this.rate = rate; this.now = now; this.tokens = capacity; this.last = now(); }
  refill() { const t = this.now(); this.tokens = Math.min(this.capacity, this.tokens + Math.floor((t - this.last) * this.rate)); this.last = t; }
  allow() { this.refill(); if (this.tokens < 1) return false; this.tokens -= 1; return true; }
  wait() { this.refill(); return Math.max(0, (1 - this.tokens) / this.rate); }
}
== why
If you round new tokens down and still move `last`, a client that calls every second, at half a token a second, never gets one. Keep the fraction.
@end

## Many servers, one count

### Who is being counted

A counter belongs to a **key**. A user id or API key is best. Before sign-in you only have an IP address, which is rough: an office can put thousands of people behind one, and an attacker can use many.

With counters in each server's memory, each server gives its own limit. So the count goes in a shared store, such as Redis.

@pic One count, or one per server
<svg viewBox="0 0 460 220">
  <text class="soft" x="115" y="22">in memory</text>
  <rect class="bad" x="20" y="34" width="190" height="44" rx="8"/>
  <text x="115" y="62">server A: 100</text>
  <rect class="bad" x="20" y="86" width="190" height="44" rx="8"/>
  <text x="115" y="114">server B: 100</text>
  <text x="115" y="170">200 get through</text>
  <text class="soft" x="345" y="22">shared</text>
  <rect class="box" x="250" y="34" width="86" height="44" rx="8"/>
  <text x="293" y="62">A</text>
  <rect class="box" x="354" y="34" width="86" height="44" rx="8"/>
  <text x="397" y="62">B</text>
  <path d="M293 78l30 42M397 78l-30 42"/>
  <rect class="good" x="265" y="120" width="160" height="44" rx="8"/>
  <text x="345" y="148">count: 100</text>
  <text x="345" y="200">100 get through</text>
</svg>
== alt
On the left two servers each count to 100, so 200 requests pass. On the right both use one shared count and 100 pass.
@end

### Count in one step

@walk text Two servers, a limit of 10, and 9 already used
== step
| stored = 9
Two requests from one client arrive at two servers together.
== step
| server_a = 9
| server_b = 9
Each reads the counter.
== step
| ask: Both saw 9. How many of the two are allowed? :: both | one | neither
| stored = 10
Each finds 9 < 10, allows its request and writes back 10. Two passed, and the count only went up by one.
@end

Reading and then writing isn't **atomic**: another request can slip between. In Redis, `INCR` adds one and returns the new value in a single step. Give the key an expiry, so old windows clean themselves up.

@web api A limit on an endpoint
Each API key, sent in `x-api-key`, may call `GET /forecast` 3 times in each 60 second window. Time comes from `now()` in `clock.js`, and windows start at 0, 60, 120 and so on. Over the limit: `429` with `Retry-After`, the whole seconds left in the window, rounded up. No key: `401`. The `POST /clock` route calls `setNow()`, so that the checks can move time.
== file server.js
import express from 'express';
import { now, setNow } from './clock.js';

const app = express();
app.use(express.json());
app.post('/clock', (req, res) => {
  setNow(req.body.seconds);
  res.end();
});

app.get('/forecast', (req, res) => {
  res.json({ rain: false });
});

app.listen(3000);
== lock clock.js
let fixed = 0;
export const now = () => fixed;
export const setNow = (seconds) => {
  fixed = seconds;
};
== solve server.js
import express from 'express';
import { now, setNow } from './clock.js';

const app = express();
app.use(express.json());
app.post('/clock', (req, res) => {
  setNow(req.body.seconds);
  res.end();
});

const counts = new Map();

function limit(req, res, next) {
  const key = req.get('x-api-key');
  if (!key) return res.status(401).json({ error: 'an API key is required' });
  const window = Math.floor(now() / 60);
  let entry = counts.get(key);
  if (!entry || entry.window !== window) entry = { window, used: 0 };
  counts.set(key, entry);
  if (entry.used >= 3) {
    res.set('retry-after', String(Math.ceil((window + 1) * 60 - now())));
    return res.status(429).json({ error: 'too many requests' });
  }
  entry.used += 1;
  next();
}

app.get('/forecast', limit, (req, res) => {
  res.json({ rain: false });
});

app.listen(3000);
== wrong server.js | one counter shared by everybody
import express from 'express';
import { now, setNow } from './clock.js';

const app = express();
app.use(express.json());
app.post('/clock', (req, res) => { setNow(req.body.seconds); res.end(); });
let window = 0, used = 0;
app.get('/forecast', (req, res) => {
  if (!req.get('x-api-key')) return res.status(401).end();
  if (Math.floor(now() / 60) !== window) { window = Math.floor(now() / 60); used = 0; }
  if (used >= 3) return res.status(429).set('retry-after', String(Math.ceil((window + 1) * 60 - now()))).end();
  used += 1;
  res.json({ rain: false });
});
app.listen(3000);
== wrong server.js | always telling the client to wait a full minute
import express from 'express';
import { now, setNow } from './clock.js';

const app = express();
app.use(express.json());
app.post('/clock', (req, res) => { setNow(req.body.seconds); res.end(); });
const counts = new Map();
app.get('/forecast', (req, res) => {
  const key = req.get('x-api-key');
  if (!key) return res.status(401).end();
  const id = key + ':' + Math.floor(now() / 60);
  const used = counts.get(id) ?? 0;
  if (used >= 3) return res.status(429).set('retry-after', '60').end();
  counts.set(id, used + 1);
  res.json({ rain: false });
});
app.listen(3000);
== tests
const at = (seconds) => api.post('/clock', { seconds });
const call = (key) => api.get('/forecast', undefined, key ? { 'x-api-key': key } : {});

test('three calls pass and the fourth gets 429', async () => {
  await at(10);
  const got = [];
  for (let i = 0; i < 4; i++) got.push((await call('ana')).status);
  expect(got).toEqual([200, 200, 200, 429]);
});
test('each key has its own count', async () => {
  await at(10);
  for (let i = 0; i < 3; i++) await call('ana');
  expect((await call('bo')).status).toBe(200);
});
test('Retry-After says how long is left', async () => {
  await at(75);
  for (let i = 0; i < 3; i++) await call('ana');
  expect((await call('ana')).headers['retry-after']).toBe('45');
});
test('the next window starts fresh', async () => {
  await at(10);
  for (let i = 0; i < 4; i++) await call('ana');
  await at(60);
  expect((await call('ana')).status).toBe(200);
});
test('no key is 401', async () => {
  expect((await call(null)).status).toBe(401);
});
== hint
Keep a `Map` from API key to the window number and how many calls it has used.
== hint
The window number is `Math.floor(now() / 60)`, and it ends at `(number + 1) * 60`.
== why
Writing the limiter as middleware, a function that runs before the handler and calls `next()` to let a request through, means any route can be protected by naming it. With more than one server, the `Map` has to become a shared store.
@end

## Saying no, well

Refuse with status `429 Too Many Requests`, and add a `Retry-After` header with the seconds to wait.

@flow A polite refusal
== between Client | Limiter | Counter store
== steps
1 > 2 GET /forecast
2 > 3 add 1 for this key
3 > 2 101
2 > 1 429, Retry-After: 42
@end

Decide in advance what happens when the counter store is down. **Fail open**, letting everything through, keeps the site usable. **Fail closed**, refusing, protects what mustn't be flooded, such as login or text messages that cost money.

@open Set limits for a login endpoint. Say what you count, how much you allow, what the reply is, and what happens if the counter store fails.
== model
Two limits, both on failed attempts. Per account: about 5 in 15 minutes, then growing delays, so one password can't be guessed fast even from many addresses. Per IP address: much higher, such as 100 in 15 minutes, because an office shares one address, yet low enough to stop one machine trying many accounts. A locked account would let a stranger lock you out on purpose, so I slow things down or ask for a second factor instead of locking. Reply 429 with Retry-After, and the same error text whether or not the account exists. If the store is down, I fail closed for password attempts, or fall back to a stricter limit in each server's memory.
== rubric
- Counts by account and by address, and says why one alone isn't enough
- Gives numbers
- Notices that locking accounts can be used against the owner
- Decides fail open or closed, with a reason
@end

@deep Where the limiter sits, and a fourth design
A limiter can run at the edge (a CDN), at an API gateway or load balancer, or in your own code. Earlier is cheaper, because refused traffic never reaches your servers. Later knows more: only your code knows that this user is on the paid plan. Many systems do both.

A **leaky bucket** puts requests in a queue and releases them at a steady pace. The output is smooth, which suits calling a fragile service, and requests wait instead of being refused until the queue is full.
@end

@ask
? Should clients be told their limit?
It helps the honest ones. Many APIs send headers saying how much is left. Dishonest ones learn the limit by trying anyway.
? Does a limiter stop a denial of service attack?
It helps against small ones. A large flood fills your network before your code sees it, and that needs protection from your host or CDN.
? An interviewer asks you to "design a rate limiter". Where do you start?
Ask who is limited, how much, and whether a small overshoot is acceptable. Pick the algorithm from that. Then place the shared count, make it atomic and say what happens when it's down.
@end

@card What is wrong with a fixed window? :: Up to twice the limit can pass around a boundary.
@card What do capacity and refill rate control in a token bucket? :: Capacity is the largest burst. Refill rate is the long-run average.
@card Why must a shared counter be updated atomically? :: With read, then write, two requests can read the same value and both pass.
