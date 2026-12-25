---
title: Rate limits
goal: Choose a limiting method, build it, and decide what it counts.
min: 30
needs: api/security
---
An attacker with a list of common passwords and a script can try thousands against your login before lunch. A customer's buggy loop can call your API in a tight circle. A **rate limit** caps how many requests one caller gets in a stretch of time, and refuses the rest.

The first method people write counts per clock window: 5 requests per minute, with the count back at zero when a new minute starts.

@predict js The limit is 5 a minute. How many of these ten get through?
let windowStart = 0;
let count = 0;
let passed = 0;
for (const second of [59, 59, 59, 59, 59, 60, 60, 60, 60, 60]) {
  const start = second - (second % 60);
  if (start !== windowStart) {
    windowStart = start;
    count = 0;
  }
  if (count < 5) {
    count++;
    passed++;
  }
}
console.log(passed);
== options
5
10
6
== output
10
== why
The five at second 59 fill the first minute. Second 60 starts a new one with a count of 0, so five more pass. Ten requests in about a second, under a limit of "5 a minute".
== step 10 11 12
| count = 5
| passed = 5
The first five all have `start` 0, so they share one count and reach the limit.
== step 6 7 8
| windowStart = 60
| count = 0
At second 60, `start` changes, and the count is thrown away.
== step 11 12
| count = 5
| passed = 10
The next five pass in the fresh window.
@end

## Four ways to count

That method is a **fixed window**. It's cheap, one number per caller, and allows up to twice the limit around a boundary. The others trade a little memory or thought to do better.

@rule Four limiters, for a limit of L per window
| Method | What it keeps per caller | Lets through |
|---|---|---|
| Fixed window | a count for this window | up to 2L close around a boundary |
| Sliding log | the time of every accepted request | never more than L in any window-long stretch. Memory grows with L |
| Sliding counter | this window's count and the last one's | close to the sliding log, as an estimate |
| Token bucket | a number of tokens and when you last looked | a burst up to the capacity, then the refill rate |
@end

The **sliding counter** assumes last window's requests were spread evenly. A quarter of the way into this window, three quarters of the last one still counts:

```math
estimate = previous × (1 − elapsed) + current
```

Here `previous` and `current` are the two counts, and `elapsed` is how far through the current window you are, from 0 to 1. A request passes if the estimate plus one is at most L.

The **token bucket** holds up to *capacity* tokens and gains them steadily at the *refill rate*. Each request takes one, and with less than one left it's refused. Tokens build up as fractions, so half a second at 1 per second is half a token.

@viz The same burst, three ways
Limit 4 per 10 seconds. The bucket holds 4 and refills 0.4 a second. Green passed, red was refused.
== draw
times = [8, 9, 9, 9, 10, 10, 11, 14, 19]
fixed, slide, bucket = [], [], []
fw = {}
tokens, last = 4.0, 0
for i, t in enumerate(times):
    w = t // 10
    a = fw.get(w, 0) < 4
    if a: fw[w] = fw.get(w, 0) + 1
    fixed.append(a)
    if i == 0: sc = {}
    est = sc.get(w - 1, 0) * (1 - (t % 10) / 10) + sc.get(w, 0)
    b = est + 1 <= 4
    if b: sc[w] = sc.get(w, 0) + 1
    slide.append(b)
    tokens = min(4, tokens + (t - last) * 0.4); last = t
    c = tokens >= 1
    if c: tokens -= 1
    bucket.append(c)
    def row(name, seen):
        return array(times[:len(seen)], name=name, ok=[k for k, v in enumerate(seen) if v], bad=[k for k, v in enumerate(seen) if not v], index=False)
    note = f"Second **{t}**. Fixed window: {fw.get(w, 0)} used in this window. Sliding counter: estimate before this request was {est:.1f}. Bucket: {tokens:.1f} tokens left."
    show(row("fixed window", fixed), row("sliding counter", slide), row("token bucket", bucket), note=note)
@end

The fixed window forgets everything at second 10. The other two still remember the burst a moment before.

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
Rounding down and moving `last` throws away partial tokens, so at one token a second, a caller arriving every half second never gets one. Working out the refill when asked also means an idle caller costs nothing.
@end

@code js Write a sliding counter
`createCounter(limit, windowMs, now)` returns `allow()`. Windows start at multiples of `windowMs`. Count only accepted requests, and use the estimate from above.
== starter
function createCounter(limit, windowMs, now) {
  let start = 0;
  let current = 0;
  return function allow() {
    const s = Math.floor(now() / windowMs) * windowMs;
    if (s !== start) {
      start = s;
      current = 0;
    }
    if (current >= limit) return false;
    current += 1;
    return true;
  };
}
== solution
function createCounter(limit, windowMs, now) {
  let start = 0;
  let current = 0;
  let previous = 0;
  return function allow() {
    const time = now();
    const s = Math.floor(time / windowMs) * windowMs;
    if (s !== start) {
      previous = s - start === windowMs ? current : 0;
      current = 0;
      start = s;
    }
    const elapsed = (time - start) / windowMs;
    if (previous * (1 - elapsed) + current + 1 > limit) return false;
    current += 1;
    return true;
  };
}
== tests
let t = 0;
const allow = createCounter(4, 1000, () => t);
const several = (n) => Array.from({ length: n }, allow);
check("four fit in the first window", several(5), [true, true, true, true, false]);
t = 1000;
check("right after the boundary, the last window still counts fully", allow(), false);
t = 1500;
check("halfway, half of it counts, so two fit", several(3), [true, true, false]);
t = 5000;
check("after quiet windows, nothing old counts", several(5), [true, true, true, true, false]);
== hint
You need one more number than the starter keeps: the count of the window before.
== hint
When the window changes, the old `current` is only the "previous" count if the new window comes straight after it. After a longer gap, previous is 0.
== wrong
function createCounter(limit, windowMs, now) {
  let start = 0;
  let current = 0;
  let previous = 0;
  return function allow() {
    const time = now();
    const s = Math.floor(time / windowMs) * windowMs;
    if (s !== start) {
      previous = current;
      current = 0;
      start = s;
    }
    const elapsed = (time - start) / windowMs;
    if (previous * (1 - elapsed) + current + 1 > limit) return false;
    current += 1;
    return true;
  };
}
== why
After a quiet hour, the last counted window is an hour old. Carrying it forward as "previous" would punish a caller for requests that are long gone.
@end

## Who is one caller

A limit counts per **key**, and the key decides what you stop.

| Key | Good for | Weakness |
|---|---|---|
| Signed-in user or API key | fair shares for known callers | does nothing before sign-in |
| IP address | login and sign-up | an office or phone network shares one, and an attacker can use many |
| Account being tried | guessing one person's password | a stranger can lock someone out on purpose |

So a login wants more than one: a few failures per account, and a larger allowance per address. With IPv6 one customer usually holds a huge block of addresses, so limit by the block, commonly the first 64 bits.

Behind a proxy or load balancer, every connection reaches you from the proxy. The proxy passes the real address in the `X-Forwarded-For` header, adding it to the **right** of whatever was already there. A caller can send that header with anything in it.

@spot js One proxy sits in front of this server. Which line lets a caller dodge the limit?
== code
const forwarded = req.headers['x-forwarded-for'] ?? '';  ~~ Reading the header is right when your own proxy writes to it.
const parts = forwarded.split(',').map((p) => p.trim());  ~~ It is a comma separated list.
const ip = parts[0] || req.socket.remoteAddress; //!!
if (!limiter.allow(ip)) return res.status(429).end();  ~~ Refusing with 429 is correct.
== why
The leftmost entry is whatever the caller typed, so they send a new one each time and get a new allowance. With one trusted proxy, the entry it added is the last one. In Express, call `app.set('trust proxy', 1)`, where `1` is the real number of proxies, and read `req.ip`.
@end

## Saying no usefully

The status is **429 Too Many Requests**. Add `Retry-After` with the number of seconds to wait, so a well-behaved client pauses instead of hammering. For a token bucket that's the missing part of a token divided by the refill rate, rounded up.

@web api Answer with 429
Each caller sends an `x-api-key`. Allow each key a burst of 5, refilling one token every 2 seconds. When there's no token, answer `429` with `Retry-After` in whole seconds until one arrives. A request without a key gets `401` and uses up nothing. Read the time from `clock.now()`.
== file server.js
import express from 'express';
import { clock } from './clock.js';

const app = express();

app.get('/prices', (req, res) => {
  res.json({ flour: 2 });
});

app.listen(3000);
== lock clock.js
export const clock = { now: () => Date.now() };
== solve server.js
import express from 'express';
import { clock } from './clock.js';

const app = express();
const buckets = new Map();
const CAPACITY = 5;
const PER_SECOND = 0.5;

app.use((req, res, next) => {
  const key = req.get('x-api-key');
  if (!key) return res.status(401).json({ error: 'Send an API key' });
  const now = clock.now();
  const b = buckets.get(key) ?? { tokens: CAPACITY, last: now };
  b.tokens = Math.min(CAPACITY, b.tokens + ((now - b.last) / 1000) * PER_SECOND);
  b.last = now;
  buckets.set(key, b);
  if (b.tokens < 1) {
    res.set('Retry-After', String(Math.ceil((1 - b.tokens) / PER_SECOND)));
    return res.status(429).json({ error: 'Too many requests' });
  }
  b.tokens -= 1;
  next();
});

app.get('/prices', (req, res) => res.json({ flour: 2 }));

app.listen(3000);
== wrong server.js | one bucket shared by every caller
import express from 'express';
import { clock } from './clock.js';

const app = express();
let tokens = 5;
let last = 0;

app.use((req, res, next) => {
  if (!req.get('x-api-key')) return res.status(401).end();
  const now = clock.now();
  tokens = Math.min(5, tokens + ((now - last) / 1000) * 0.5);
  last = now;
  if (tokens < 1) return res.set('Retry-After', String(Math.ceil((1 - tokens) / 0.5))).status(429).end();
  tokens -= 1;
  next();
});
app.get('/prices', (req, res) => res.json({ flour: 2 }));
app.listen(3000);
== wrong server.js | a fixed Retry-After that does not match the wait
import express from 'express';
import { clock } from './clock.js';

const app = express();
const buckets = new Map();

app.use((req, res, next) => {
  const key = req.get('x-api-key');
  if (!key) return res.status(401).end();
  const now = clock.now();
  const b = buckets.get(key) ?? { tokens: 5, last: now };
  b.tokens = Math.min(5, b.tokens + ((now - b.last) / 1000) * 0.5);
  b.last = now;
  buckets.set(key, b);
  if (b.tokens < 1) return res.set('Retry-After', '60').status(429).end();
  b.tokens -= 1;
  next();
});
app.get('/prices', (req, res) => res.json({ flour: 2 }));
app.listen(3000);
== tests
let t = 1000000;
const setup = () => {
  t = 1000000;
  load('clock.js').clock.now = () => t;
};
const get = (key) => api.get('/prices', undefined, key ? { 'x-api-key': key } : {});
const many = async (n, key) => {
  const out = [];
  for (let i = 0; i < n; i++) out.push((await get(key)).status);
  return out;
};

test('five go through and the sixth gets 429', async () => {
  setup();
  expect(await many(6, 'a')).toEqual([200, 200, 200, 200, 200, 429]);
});
test('Retry-After says how long, and waiting that long works', async () => {
  setup();
  await many(5, 'a');
  t += 500;
  const r = await get('a');
  expect(r.status).toBe(429);
  expect(r.headers['retry-after']).toBe('2');
  t += 2000;
  expect((await get('a')).status).toBe(200);
});
test('another key has its own allowance', async () => {
  setup();
  await many(6, 'a');
  expect((await get('b')).status).toBe(200);
});
test('no key gets 401', async () => {
  setup();
  expect((await get()).status).toBe(401);
});
== hint
Keep a `Map` from key to `{ tokens, last }` and refill it the same way as in your bucket.
== hint
The wait is `(1 - tokens) / PER_SECOND` seconds. Round it up with `Math.ceil`.
== why
The number lets the client be polite without guessing. Put the limiter before the expensive work, or a refused request has already cost you what you meant to save.
@end

## More than one server

A `Map` lives in one process. It's emptied on restart, and with four copies of your service behind a load balancer each keeps its own, so a caller can get about four times the limit. Keep the counts in a store they all share, often Redis.

Updating must then be one **atomic** step, meaning no other request can get in between. Reading the count, adding one and writing it back lets two servers both read 4. Let the store do it in one operation:

```sql
insert into hits (key, window, n) values (?, ?, 1)
on conflict (key, window) do update set n = n + 1
returning n;
```

That statement relies on a unique key over `key` and `window`. In Redis, `INCR` plays the same part.

@quiz The shared store is down. What should the limiter do?
- Always let requests through, so users aren't affected | For a login, that opens unlimited guessing just when you can't see it.
- Always refuse, to be safe | A limiter meant to keep things fair would then take your whole product down with it.
+ Decide per route: refuse or fall back to a local limit for login, let ordinary reads through, and alert someone | Right. **Fail closed** where guessing or cost is the danger, **fail open** where availability matters more. Choose on purpose.

@end

@why Why limit at all, when servers can be bigger
Capacity costs money and is always finite, so one caller shouldn't be able to use it all. And guessing attacks need speed: a password that would fall in an hour at full speed holds out for months at a few tries a minute. A limit can't tell a good request from a bad one, only count them, so choose numbers that real use stays well under.
@end

## Put it together

@web api Guard a login in layers
`POST /login` needs two limits from `limits.js`. Each address gets 20 attempts in 10 minutes, right or wrong. Each account name gets 5 **wrong** passwords in 15 minutes, from anywhere, and a success clears that account's count. A blocked request gets `429` with `Retry-After`, and its password isn't checked. `clientIp(req)` gives the address your proxy reports.
== file server.js
import express from 'express';
import { createLimit } from './limits.js';
import { checkLogin } from './accounts.js';
import { clientIp } from './ip.js';

const app = express();
app.use(express.json());

const byAddress = createLimit(20, 10 * 60 * 1000);
const byAccount = createLimit(5, 15 * 60 * 1000);

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  if (!checkLogin(name, password)) return res.status(401).json({ error: 'Wrong name or password' });
  res.json({ name });
});

app.listen(3000);
== lock limits.js
import { clock } from './clock.js';

// wait(key): seconds until allowed, or 0. add(key): count one. clear(key): forget.
export function createLimit(max, windowMs) {
  const records = new Map();
  const live = (key) => {
    const r = records.get(key);
    return r && clock.now() - r.since < windowMs ? r : null;
  };
  return {
    wait(key) {
      const r = live(key);
      return r && r.count >= max ? Math.ceil((r.since + windowMs - clock.now()) / 1000) : 0;
    },
    add(key) {
      const r = live(key) ?? { count: 0, since: clock.now() };
      r.count += 1;
      records.set(key, r);
    },
    clear(key) {
      records.delete(key);
    },
  };
}
== lock clock.js
export const clock = { now: () => Date.now() };
== lock accounts.js
const passwords = { ada: 'tandem-bicycle-river', grace: 'orange-window-kettle' };
export const checks = { count: 0 };
export function checkLogin(name, password) {
  checks.count += 1;
  return Boolean(password) && passwords[name] === password;
}
== lock ip.js
// Stands for reading the address your own proxy added.
export const clientIp = (req) => req.get('x-real-ip') ?? '10.0.0.1';
== solve server.js
import express from 'express';
import { createLimit } from './limits.js';
import { checkLogin } from './accounts.js';
import { clientIp } from './ip.js';

const app = express();
app.use(express.json());

const byAddress = createLimit(20, 10 * 60 * 1000);
const byAccount = createLimit(5, 15 * 60 * 1000);

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const ip = clientIp(req);
  const account = String(name ?? '').toLowerCase();
  const wait = Math.max(byAddress.wait(ip), byAccount.wait(account));
  if (wait > 0) return res.set('Retry-After', String(wait)).status(429).json({ error: 'Too many attempts' });
  byAddress.add(ip);
  if (!checkLogin(name, password)) {
    byAccount.add(account);
    return res.status(401).json({ error: 'Wrong name or password' });
  }
  byAccount.clear(account);
  res.json({ name });
});

app.listen(3000);
== wrong server.js | a success resets the address count too, so an attacker with one account of their own never gets blocked
import express from 'express';
import { createLimit } from './limits.js';
import { checkLogin } from './accounts.js';
import { clientIp } from './ip.js';

const app = express();
app.use(express.json());
const byAddress = createLimit(20, 10 * 60 * 1000);
const byAccount = createLimit(5, 15 * 60 * 1000);

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const ip = clientIp(req);
  const wait = Math.max(byAddress.wait(ip), byAccount.wait(name));
  if (wait > 0) return res.set('Retry-After', String(wait)).status(429).end();
  byAddress.add(ip);
  if (!checkLogin(name, password)) { byAccount.add(name); return res.status(401).end(); }
  byAccount.clear(name);
  byAddress.clear(ip);
  res.json({ name });
});
app.listen(3000);
== wrong server.js | a limit per account only, so one address can try every account
import express from 'express';
import { createLimit } from './limits.js';
import { checkLogin } from './accounts.js';

const app = express();
app.use(express.json());
const byAccount = createLimit(5, 15 * 60 * 1000);

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const wait = byAccount.wait(name);
  if (wait > 0) return res.set('Retry-After', String(wait)).status(429).end();
  if (!checkLogin(name, password)) { byAccount.add(name); return res.status(401).end(); }
  byAccount.clear(name);
  res.json({ name });
});
app.listen(3000);
== tests
let t = 1000000;
const setup = () => {
  t = 1000000;
  load('clock.js').clock.now = () => t;
};
const ada = 'tandem-bicycle-river';
const login = (name, password, ip = '1.1.1.1') => api.post('/login', { name, password }, { 'x-real-ip': ip });

test('five wrong guesses lock the name, even from new addresses', async () => {
  setup();
  for (let i = 0; i < 5; i++) await login('ada', 'x', '2.0.0.' + i);
  const r = await login('ada', ada, '9.9.9.9');
  expect(r.status).toBe(429);
  expect(Number(r.headers['retry-after'])).toBe(900);
  expect(load('accounts.js').checks.count).toBe(5);
  expect((await login('grace', 'orange-window-kettle')).status).toBe(200);
});
test('one address trying many names is stopped after 20', async () => {
  setup();
  for (let i = 0; i < 20; i++) expect((await login('user' + i, 'x')).status).toBe(401);
  expect((await login('user20', 'x')).status).toBe(429);
  expect((await login('grace', 'orange-window-kettle', '3.3.3.3')).status).toBe(200);
});
test('logging in to your own account does not reset the address', async () => {
  setup();
  for (let i = 0; i < 19; i++) await login('user' + i, 'x');
  expect((await login('ada', ada)).status).toBe(200);
  expect((await login('user99', 'x')).status).toBe(429);
});
test('a success clears that name, and time clears everything', async () => {
  setup();
  for (let i = 0; i < 4; i++) await login('ada', 'x');
  await login('ada', ada);
  for (let i = 0; i < 4; i++) await login('ada', 'x');
  expect((await login('ada', ada)).status).toBe(200);
  for (let i = 0; i < 25; i++) await login('grace', 'x');
  t += 15 * 60 * 1000;
  expect((await login('grace', 'orange-window-kettle')).status).toBe(200);
});
== hint
Work out both waits first. If either is above 0, refuse with the longer one and stop.
== hint
Count the address for every attempt you let through. Count the account only when the password is wrong.
== hint
On success, clear one of the two limits. Ask yourself what an attacker who owns an account could do if you cleared the other.
== why
The two limits catch different attacks, many guesses at one name and one guess at many names. Clearing the address count on success would let anyone with a free account wipe it between guesses. Real sites add more on top, such as a second factor and checks against leaked passwords, because an attacker with thousands of addresses slips under both.
@end

@ask
? Should the limit live in my code or in front of it?
Both are common. A proxy, gateway or CDN can drop floods before they reach you. Limits that depend on who's signed in or what they're doing belong in your code.
? What numbers should I pick?
Look at your logs for what real use looks like, set the limit comfortably above the busiest honest caller, and watch how often it fires. Starting by logging what would have been refused is a safe way in.
? Does a rate limit stop a flood from thousands of machines?
No. That's a denial of service problem, handled by your host or a network service that can absorb the traffic.
@end

@card Why can a fixed window allow twice the limit? :: A burst at the end of one window and another at the start of the next both fit.
@card What does a token bucket allow? :: A burst up to its capacity, then a steady flow at the refill rate.
@card Which entry of X-Forwarded-For can you believe? :: Only the ones your own proxies added, counted from the right.
@card What must a limiter shared by several servers do? :: Update the count in one atomic operation in a store they all use.
