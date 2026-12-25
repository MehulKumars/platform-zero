---
title: Rate limiting
goal: Choose a limiter, build it, and put it in the right place.
min: 28
needs: sys/caching, sys/scaling
---
At 3 a.m. a script starts trying passwords on your login page, 800 a second. Nothing is broken, and your servers answer every one politely.

A **rate limiter** counts requests from each client and refuses the ones over a stated limit. People add one for four reasons: to stop **abuse** like this, to keep one heavy customer from slowing everyone else (**fairness**), to shed load before it reaches the database (**protection**) and to cap what a runaway client can **cost** you.

A limit is a sentence such as "100 requests per minute for each API key". The word "per" hides a choice, and the choice changes what gets through.

## The fixed window, and its hole

The first idea: keep one counter per client for the current minute. Each new minute starts at zero. That's a **fixed window**.

@predict py The limit is 100 a minute. How many get through here?
count = {}

def allow(second):
    minute = second // 60
    count[minute] = count.get(minute, 0) + 1
    return count[minute] <= 100

burst = [59] * 100 + [60] * 100
print(sum(allow(s) for s in burst))
== output
200
== why
The first hundred fall in minute 0, the second hundred in minute 1, so each counter reaches 100 and no more. All 200 arrived within two seconds.
== step 4 5 6
| expr~: 59 // 60 is 0
At second 59 the request belongs to minute 0. Its counter goes from 1 to 100, and all hundred pass.
== step 4 5 6
| expr~: 60 // 60 is 1
One second later the minute number changes. The counter for minute 1 is empty, so another hundred pass.
@end

So a fixed window can let through **twice** the limit around a boundary. It's still the cheapest limiter there is, one number per client, and often good enough.

The exact version is the **sliding log**: store the time of every accepted request, throw away those older than 60 seconds, and allow a new one if fewer than 100 remain. It's never wrong, and it stores up to 100 times per client. With a limit of 10,000 an hour and a million clients, that's up to ten billion timestamps.

## Two counters that come close

The **sliding window counter** keeps only two numbers: the count for the current window and for the one before. It assumes the previous window's requests were spread evenly, and counts the share of them that the last 60 seconds still cover.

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
2. If `estimate` is below the limit, allow the request and add 1 to `current`.
3. Otherwise refuse it, and don't count it.
4. When a new window starts, `current` becomes `previous`. If a whole window passed with no requests, `previous` is 0.
@end

@why Why an estimate is acceptable
An exact answer needs every timestamp. The estimate needs two numbers whatever the limit. Cloudflare tested it on 400 million requests from 270,000 sources and found that 0.003% were wrongly allowed or wrongly limited. A limit such as 50 a minute was a judgement call anyway, so nobody notices a request or two.
@end

@code py Build the sliding window counter
`allow(now)` returns `True` or `False`. `now` is in seconds and never goes backwards. Windows start at 0, `window`, `2 × window` and so on.
== starter
class SlidingWindow:
    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.index = 0      # which window we're in
        self.current = 0
        self.previous = 0

    def allow(self, now):
        if self.current < self.limit:
            self.current += 1
            return True
        return False
== solution
class SlidingWindow:
    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.index = 0
        self.current = 0
        self.previous = 0

    def allow(self, now):
        index = int(now // self.window)
        if index != self.index:
            self.previous = self.current if index == self.index + 1 else 0
            self.current = 0
            self.index = index
        elapsed = now - index * self.window
        estimate = self.previous * (1 - elapsed / self.window) + self.current
        if estimate < self.limit:
            self.current += 1
            return True
        return False
== tests
w = SlidingWindow(10, 60)
check("ten pass in the first minute", sum(w.allow(30) for _ in range(15)), 10)
check("no free burst at the boundary", w.allow(60), False)
check("halfway, half of the old ones still count", sum(w.allow(90) for _ in range(10)), 5)
x = SlidingWindow(10, 60)
for _ in range(10): x.allow(5)
check("after a silent minute nothing is left over", sum(x.allow(125) for _ in range(12)), 10)
== hint
First work out which window `now` is in: `int(now // self.window)`.
== hint
When that number changes, move `current` into `previous`, but only if you moved by exactly one window.
== hint
Then apply rule 1, with `elapsed = now - index * window`.
== wrong
class SlidingWindow:
    def __init__(self, limit, window):
        self.limit, self.window, self.index, self.current, self.previous = limit, window, 0, 0, 0
    def allow(self, now):
        index = int(now // self.window)
        if index != self.index:
            self.previous, self.current, self.index = self.current, 0, index
        elapsed = now - index * self.window
        if self.previous * (1 - elapsed / self.window) + self.current < self.limit:
            self.current += 1
            return True
        return False
== why
The mistake in the wrong version is rule 4: after a long silence it still counts a window from minutes ago as "previous".
@end

## The token bucket

Many APIs want to allow a short burst and still cap the long-term rate. A **token bucket** does that.

@rule Token bucket
1. The bucket holds at most `capacity` tokens and starts full.
2. Tokens are added at `rate` per second, never above `capacity`.
3. A request takes one token. No whole token means it's refused.
4. So the largest burst is `capacity`, and the long-run average is at most `rate`.
@end

Nothing has to run a timer. When a request comes, you work out how many tokens **would have** dripped in since the last one.

@sim bucket
Tap to send requests. Empty the bucket with a burst, then find a rhythm that's never refused.
== why
While you stay under one request a second, on average, there's always a token. A burst spends the saved ones, and then you're held to the refill rate.
@end

@fill py Refill, then spend
== code
tokens, last = 0.0, 0.0
capacity, rate = 5, 2

def allow(now):
    global tokens, last
    tokens = [[min]](capacity, tokens + (now - last) * [[rate]])
    last = now
    if tokens >= [[1]]:
        tokens -= 1
        return True
    return False

print(allow(0.25), allow(1.0), allow(1.0), allow(1.0), allow(100.0), tokens)
== output
False True True False True 4.0
== why
At 0.25 s only half a token has arrived. By 1.0 s there are 2. After a long wait `min` stops the bucket at 5, and one is spent.
@end

@code py A token bucket with its own clock
Write `allow()` and `wait()`. `now()` gives the time in seconds. `allow()` spends a token if there's one. `wait()` says how many seconds until a token is available, 0 if one is there now, without spending anything.
== starter
class Bucket:
    def __init__(self, capacity, rate, now):
        self.capacity, self.rate, self.now = capacity, rate, now
        self.tokens = capacity
        self.last = now()

    def allow(self):
        return True

    def wait(self):
        return 0
== solution
class Bucket:
    def __init__(self, capacity, rate, now):
        self.capacity, self.rate, self.now = capacity, rate, now
        self.tokens = capacity
        self.last = now()

    def refill(self):
        t = self.now()
        self.tokens = min(self.capacity, self.tokens + (t - self.last) * self.rate)
        self.last = t

    def allow(self):
        self.refill()
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

    def wait(self):
        self.refill()
        return max(0, (1 - self.tokens) / self.rate)
== tests
t = [100.0]
b = Bucket(3, 0.5, lambda: t[0])
check("a burst of the capacity", [b.allow() for _ in range(4)], [True, True, True, False])
check("how long for the next token", b.wait(), 2.0)
t[0] = 101.0
check("half way there", (b.allow(), b.wait()), (False, 1.0))
t[0] = 102.0
check("waiting takes nothing", (b.wait(), b.wait()), (0, 0))
check("one token, one request", [b.allow(), b.allow()], [True, False])
t[0] = 1000.0
check("never more than the capacity", sum(b.allow() for _ in range(10)), 3)
== hint
Put the refill in its own method, and call it from both.
== hint
The missing part of a token is `1 - tokens`. At `rate` tokens a second, how long is that?
== wrong
class Bucket:
    def __init__(self, capacity, rate, now):
        self.capacity, self.rate, self.now, self.tokens, self.last = capacity, rate, now, capacity, now()
    def refill(self):
        t = self.now(); self.tokens = min(self.capacity, self.tokens + int((t - self.last) * self.rate)); self.last = t
    def allow(self):
        self.refill()
        if self.tokens >= 1: self.tokens -= 1; return True
        return False
    def wait(self):
        self.refill(); return max(0, (1 - self.tokens) / self.rate)
== why
The wrong version rounds the new tokens down and still moves `last`, so a client that calls every second at half a token a second never gets one. Keep the fraction.
@end

A fourth design, the **leaky bucket**, puts requests in a queue and releases them at a steady pace. The output is smooth, which suits calling a fragile service, and requests wait instead of being refused until the queue is full.

## Who is being counted, and where

You need a **key**: what one counter belongs to. A user id or API key is best, since it follows the person. An IP address is all you have before login, and it's rough: an office or a phone network can put thousands of people behind one address, while an attacker can use thousands of addresses.

With several app servers, a counter in each server's memory gives each client a limit **per server**. 100 a minute on each of 8 servers is up to 800. So the counter goes in a shared store, such as Redis. Then watch the order of operations.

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

Reading and then writing isn't **atomic**: another request can slip between. Use an operation that does both at once. In Redis, `INCR` adds one and returns the new value in a single step. You also give the key an expiry, so old windows clean themselves up.

Refuse with status `429 Too Many Requests`, and add a `Retry-After` header saying how many seconds to wait. And decide in advance what happens when the counter store is down. **Fail open** (let everything through) keeps the site usable. **Fail closed** (refuse) protects something that must not be flooded, such as login or sending text messages that cost money.

@web api A limit on an endpoint
Each API key, sent in `x-api-key`, may call `GET /forecast` 3 times in each 60 second window. Time comes from `now()` in `clock.js`, and windows start at 0, 60, 120 and so on. Over the limit: `429` with `Retry-After`, the whole seconds left in the window, rounded up. No key: `401`. The `POST /clock` route lets the checks move time.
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

@open Set limits for a login endpoint. Say what you count, how much you allow, what the reply is, and what happens if the counter store fails.
== model
Two limits, both on failed attempts. Per account: about 5 in 15 minutes, then growing delays, so one password can't be guessed fast even from many addresses. Per IP address: much higher, such as 100 in 15 minutes, because an office shares one address, yet low enough to stop one machine trying many accounts. A locked account would let a stranger lock you out on purpose, so I slow things down or ask for a second factor instead of locking. Reply 429 with Retry-After, and the same error text whether or not the account exists. If the store is down, I fail closed for password attempts, or fall back to a stricter limit in each server's memory.
== rubric
- Counts by account and by address, and says why one alone isn't enough
- Gives numbers
- Notices that locking accounts can be used against the owner
- Decides fail open or closed, with a reason
@end

@deep Where the limiter sits
A limiter can run at the edge (a CDN), at an API gateway or load balancer, or in your own code. Earlier is cheaper, because refused traffic never reaches your servers. Later knows more: only your code knows that this user is on the paid plan. Many systems do both, with a loose limit per IP at the edge and exact limits per account inside.
@end

@ask
? Should clients be told their limit?
It helps the honest ones. Many APIs send headers saying how much is left. Dishonest ones learn the limit by trying anyway.
? Is a local limit in each server ever right?
For protecting the server itself, yes: "this process handles at most 50 of these at once" needs no shared store. For a promise to customers it's too rough.
? Does a limiter stop a denial of service attack?
It helps against small ones. A large flood fills your network before your code sees it, and that needs protection from your host or CDN.
@end

@card What is wrong with a fixed window? :: Up to twice the limit can pass around a boundary.
@card What do capacity and refill rate control in a token bucket? :: Capacity is the largest burst. Refill rate is the long-run average.
@card Why must a shared counter be updated atomically? :: With read, then write, two requests can read the same value and both pass.
