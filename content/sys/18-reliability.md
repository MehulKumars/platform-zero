---
title: Timeouts, retries and breakers
goal: Stop one slow dependency from taking everything down.
min: 20
v: 2
needs: sys/delivery, sys/one-server
---
Your shop's server can work on 200 requests at once: it has 200 **threads**, and each request holds one until it's answered. Every page asks a reviews service for star ratings. You get 100 requests a second.

On a good day reviews answers in 50 ms. Little's law says requests in flight = arrival rate × time each takes: 100 × 0.05 = 5 threads busy.

@pic Who is waiting for whom
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="30" width="110" height="60" rx="10"/>
  <text x="65" y="66">browsers</text>
  <path d="M120 60h38"/>
  <path class="solid" d="M158 52l12 8-12 8z"/>
  <rect class="main" x="170" y="20" width="120" height="80" rx="10"/>
  <text x="230" y="54">your shop</text>
  <text class="soft" x="230" y="80">200 threads</text>
  <path d="M290 60h38"/>
  <path class="solid" d="M328 52l12 8-12 8z"/>
  <rect class="mark" x="340" y="30" width="110" height="60" rx="10"/>
  <text x="395" y="66">reviews</text>
</svg>
== alt
Browsers call your shop, which has 200 threads. Your shop calls the reviews service.
@end

@quiz Reviews doesn't go down. It starts taking 10 seconds per answer. What happens to your shop?
- Pages show ratings late, and everything else works | Only if there were threads to spare. Count them: 100 × 10.
- Only the ratings stop working | Nothing has told your server to give up, so each request waits and holds its thread.
+ The whole shop stops answering within seconds | Right. 100 × 10 = 1,000 threads needed and you have 200. They're all taken after 2 seconds, and then even pages without ratings wait.
@end

@viz Threads in use, second by second
100 requests arrive each second. From second 3 the reviews service takes 10 seconds. Watch the bar reach the limit.
== draw
waiting = []
busy = []
for second in range(1, 8):
    waiting = [done for done in waiting if done > second]
    free = 200 - len(waiting)
    slow = second >= 3
    taken = min(100, free)
    if slow: waiting += [second + 10] * taken
    refused = 100 - taken
    used = len(waiting) if slow else 5
    busy.append((f"{second}s", used, "bad" if refused else "hi" if slow else "ok"))
    note = "Healthy: each request holds a thread for 50 ms, so about **5** are busy." if not slow else f"Slow: {len(waiting)} threads are stuck waiting." if not refused else f"All 200 are stuck. This second, **{refused}** requests found no thread, whatever they were asking for."
    show(plot(bars=busy, box=(0, 7, 0, 200), y="threads busy"), vars(refused_this_second=refused), note=note)
@end

This is a **cascading failure**: trouble in one service spreads to the services that call it, then to their callers. A **slow** service does more harm than a dead one, because a refused connection frees your thread at once and a slow one keeps it.

@word cascading failure :: A failure that spreads from one service to the services that depend on it.

## Give up on purpose

A **timeout** is the longest you'll wait for a reply. With a 200 ms timeout on reviews, the worst case is 100 × 0.2 = 20 threads, and your shop lives.

@pic The same slow service, with a limit
<svg viewBox="0 0 460 140">
  <text class="start soft" x="10" y="36">no timeout</text>
  <rect class="bad" x="130" y="16" width="320" height="34" rx="6"/>
  <text x="290" y="39">thread held 10 s</text>
  <text class="start soft" x="10" y="106">200 ms</text>
  <rect class="good" x="130" y="86" width="30" height="34" rx="6"/>
  <text class="start" x="172" y="109">given up, thread free</text>
</svg>
== alt
Without a timeout a thread is held for 10 seconds. With a 200 ms timeout it is free again almost at once.
@end

@word ~timeout, timeouts :: The longest a program waits for a reply before giving up.

@rule Setting timeouts
1. Every call over a network has one. Many libraries wait very long, or for ever, unless you set it.
2. Base it on how long the dependency normally takes. Pick the share of good calls you're willing to cut off, such as 0.1%, and use that percentile (here p99.9), with a little room.
3. A request has a total time budget, the **deadline**. Each call gets no more than what's left, and passes the remainder down.
4. A timeout means "I don't know what happened", so make retries safe first.
@end

@quiz The price service answers 999 calls in 1,000 within 80 ms. Which timeout?
- 30 ms, to be safe | That cuts off many calls that would have succeeded, and each one becomes an error you made yourself.
+ About 100 ms | Right. It's a little above p99.9, so about one good call in a thousand is cut off at most.
- 30 seconds | That's long enough to hold every thread you have, which is what the timeout was for.
@end

@walk text A page has 1,000 ms to answer
== step
| deadline = 1000 ms
The browser's request arrives. The page needs the user service, then the price service, and the price service needs a database.
== step
| used = 300 ms
| left = 700 ms
The user service took 300 ms.
== step
| left_for_prices = 700 ms
The price call is made with a timeout of 700 ms, **and the number 700 is sent along**.
== step
| used = 900 ms
| left = 100 ms
The price service was busy and only now, 600 ms later, is ready to query its database.
== step
| ask: The database query normally takes 250 ms. What should the price service do? :: not start it, and reply with an error now | run it anyway | wait for the caller to hang up
| out: deadline exceeded
The caller will have given up before the answer exists. Doing the work would use a database that others are waiting for.
@end

## Retry without piling on

Many failures are brief: a dropped packet, a server restarting. Trying again fixes those. It also adds load, exactly when the other side may have none to spare.

@rule When and how to retry
1. Only errors that may pass: timeouts, connection errors, `503`, `429`. Not `400` or `404`.
2. Only operations that are safe to repeat: idempotent, or carrying a key.
3. A few attempts, commonly three in total.
4. Wait longer each time, with randomness: `sleep = random(0, min(cap, base × 2^n))`, where `n` is 0 for the first retry.
5. Retry at **one** layer only.
6. Keep a **retry budget**: stop when retries pass about 10% of your requests.
@end

Rule 4 has two halves. Doubling the pause is **exponential backoff**, which gives a struggling service more room each time. The randomness is **jitter**.

@word jitter :: A random amount added to a wait, so that many clients don't all act at the same moment.

@viz A service comes back, and 100 clients retry
All 100 clients failed at the same moment. Each retries after a pause. The bars count how many arrive in each tenth of a second.
== draw
import random
random.seed(4)
def bars(times, upto):
    return [(f"{(i + 1) / 10:.1f}", sum(1 for t in times if i / 10 <= t < (i + 1) / 10), "bad") for i in range(upto)]
fixed = [1.0] * 100
show(plot(bars=bars(fixed, 20), box=(0, 20, 0, 100), x="seconds", y="requests"), note="**Backoff without jitter.** Everyone waits exactly 1 second, so all 100 land together. If that knocks the service over again, they all come back together after 2 more seconds.")
jitter = [random.uniform(0, 2) for _ in range(100)]
show(plot(bars=bars(jitter, 20), box=(0, 20, 0, 100), x="seconds", y="requests"), note=f"**With jitter.** Each waits a random time between 0 and 2 seconds. The same 100 requests arrive in small groups, at most {max(b[1] for b in bars(jitter, 20))} in any tenth of a second.")
@end

@code js Backoff with jitter
`delay(n, base, cap, rand)` gives the pause before retry number `n`, counting from 0. `rand()` returns a number from 0 up to 1, so the tests can control it.
== starter
function delay(n, base, cap, rand) {
  return base * n;
}
== solution
function delay(n, base, cap, rand) {
  return rand() * Math.min(cap, base * 2 ** n);
}
== tests
const one = () => 1;
check("the longest pause doubles", [0, 1, 2, 3].map((n) => delay(n, 100, 10000, one)), [100, 200, 400, 800]);
check("and stops at the cap", delay(20, 100, 10000, one), 10000);
check("randomness spreads it from zero", [delay(3, 100, 10000, () => 0), delay(3, 100, 10000, () => 0.5)], [0, 400]);
== hint
The longest possible pause is `base * 2 ** n`, but never more than `cap`.
== hint
Multiply that longest pause by `rand()`.
== wrong
function delay(n, base, cap, rand) {
  return Math.min(cap, base * 2 ** n + rand());
}
== why
A little randomness on top of a fixed pause keeps clients bunched together. Picking from the whole range, from 0 to the limit, spreads them out. It's often called **full jitter**.
@end

### Retries multiply

Rule 5 is about multiplication. A request passes through five services, one calling the next, and the last calls a database. Each makes 3 attempts. If the database is failing, one user request reaches it **243** times.

@pic Three tries at every layer
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="30" width="70" height="50" rx="8"/>
  <text x="45" y="61">1st</text>
  <rect class="box" x="100" y="30" width="70" height="50" rx="8"/>
  <text x="135" y="61">2nd</text>
  <rect class="box" x="190" y="30" width="70" height="50" rx="8"/>
  <text x="225" y="61">3rd</text>
  <rect class="box" x="280" y="30" width="70" height="50" rx="8"/>
  <text x="315" y="61">4th</text>
  <rect class="box" x="370" y="30" width="70" height="50" rx="8"/>
  <text x="405" y="61">5th</text>
  <text class="soft" x="45" y="110">3</text>
  <text class="soft" x="135" y="110">9</text>
  <text class="soft" x="225" y="110">27</text>
  <text class="soft" x="315" y="110">81</text>
  <text class="big" x="405" y="112">243</text>
</svg>
== alt
Five layers of services. The number of calls sent onwards grows 3, 9, 27, 81 and 243.
@end

@spot js Customers are sometimes charged twice. Which line is to blame?
== code
async function checkout(order, shop) {
  const stock = await withRetries(() => shop.getStock(order.item));  ~~ reading twice is harmless
  if (stock < 1) throw new Error("sold out");
  await withRetries(() => shop.charge(order.card, order.total));  //!!
  await withRetries(() => shop.setStatus(order.id, "paid"));  ~~ setting a value again changes nothing
}
== why
A charge that timed out may have happened. Retrying it without an idempotency key charges again. Pass the order id as the key to the payment company, or don't retry that call.
@end

In the spot above, `withRetries` calls the function again if it fails, `shop.getStock` reads, `shop.charge` takes money and `shop.setStatus` writes a value.

@code js A retry budget
A client may retry only while retries stay at or below 10% of the first attempts it has made. Record each first attempt with `first()`. `mayRetry()` answers `true` or `false`, and counts the retry when it says `true`. Use whole numbers, not `0.1`.
== starter
class Budget {
  firsts = 0;
  retries = 0;
  first() {
    this.firsts += 1;
  }
  mayRetry() {
    return true;
  }
}
== solution
class Budget {
  firsts = 0;
  retries = 0;
  first() {
    this.firsts += 1;
  }
  mayRetry() {
    if ((this.retries + 1) * 10 > this.firsts) return false;
    this.retries += 1;
    return true;
  }
}
== tests
const b = new Budget();
for (let i = 0; i < 100; i++) b.first();
const tries = (n) => Array.from({ length: n }, () => b.mayRetry()).filter(Boolean).length;
check("a few failures are retried", tries(5), 5);
check("when everything fails, retries stop at 10%", tries(100), 5);
for (let i = 0; i < 20; i++) b.first();
check("more traffic earns more retries", tries(10), 2);
check("nothing to retry at the start", new Budget().mayRetry(), false);
== hint
The question is whether one **more** retry would still be at most 10% of `firsts`.
== hint
`(this.retries + 1) * 10 <= this.firsts` says it without fractions.
== wrong
class Budget {
  firsts = 0;
  retries = 0;
  first() { this.firsts += 1; }
  mayRetry() {
    if (this.retries * 10 > this.firsts) return false;
    this.retries += 1;
    return true;
  }
}
== why
In a full outage, 3 attempts per request would triple the load. With a budget it grows by about a tenth. A real client counts over a recent window, so that quiet hours can't save up retries.
@end

## Stop calling for a while

If the last twenty calls all failed, the next one probably will too. A **circuit breaker** remembers that and fails at once, without calling.

@pic The three states of a breaker
<svg viewBox="0 0 460 210">
  <rect class="good" x="10" y="20" width="130" height="60" rx="10"/>
  <text x="75" y="56">closed</text>
  <rect class="bad" x="320" y="20" width="130" height="60" rx="10"/>
  <text x="385" y="56">open</text>
  <rect class="mark" x="165" y="140" width="130" height="60" rx="10"/>
  <text x="230" y="176">half-open</text>
  <path d="M140 50h168"/>
  <path class="solid" d="M308 42l12 8-12 8z"/>
  <text class="soft" x="230" y="36">too many failures</text>
  <path d="M385 80v90h-78"/>
  <path class="solid" d="M307 162l-12 8 12 8z"/>
  <text class="soft" x="385" y="200">after a cooldown</text>
  <path d="M165 170H75V92"/>
  <path class="solid" d="M67 92l8-12 8 12z"/>
  <text class="soft" x="80" y="200">trial works</text>
  <path class="open dash" d="M250 140L323 85"/>
  <path class="solid" d="M332 78l-14 1 9 12z"/>
  <text class="soft" x="237" y="107">trial fails</text>
</svg>
== alt
Closed lets calls through. After too many failures it becomes open. After a cooldown it is half-open and tries one call: success closes it, failure opens it again.
@end

@rule How a breaker behaves
1. **Closed:** calls go through. Count failures in a row.
2. After `limit` failures in a row it's **open**: calls fail immediately.
3. After a `cooldown` it's **half-open**: one trial call goes through.
4. Trial succeeds: closed. Trial fails: open for another full cooldown.
@end

@word circuit breaker :: A guard around a call that stops calling for a while after repeated failures.

@code js Build a circuit breaker
`call()` runs `fn` through the breaker. While it's open, throw `new Error("open")` without calling `fn`. Errors from `fn` still reach the caller. `now()` gives the time in seconds.
== starter
class Breaker {
  constructor(fn, limit, cooldown, now) {
    this.fn = fn;
    this.limit = limit;
    this.cooldown = cooldown;
    this.now = now;
  }
  call() {
    return this.fn();
  }
}
== solution
class Breaker {
  fails = 0;
  opened = null;
  constructor(fn, limit, cooldown, now) {
    this.fn = fn;
    this.limit = limit;
    this.cooldown = cooldown;
    this.now = now;
  }
  call() {
    if (this.opened !== null && this.now() - this.opened < this.cooldown) {
      throw new Error("open");
    }
    try {
      const result = this.fn();
      this.fails = 0;
      this.opened = null;
      return result;
    } catch (error) {
      this.fails += 1;
      if (this.fails >= this.limit) this.opened = this.now();
      throw error;
    }
  }
}
== tests
let t = 0, up = false, calls = 0;
const service = () => {
  calls += 1;
  if (!up) throw new Error("fail");
  return "ok";
};
const b = new Breaker(service, 3, 30, () => t);
const go = () => { try { return b.call(); } catch (e) { return e.message; } };
check("three failures", [go(), go(), go()], ["fail", "fail", "fail"]);
check("then it stops calling", [go(), go(), calls], ["open", "open", 3]);
t = 30;
check("one try after the cooldown", [go(), calls], ["fail", 4]);
check("open again at once", [go(), calls], ["open", 4]);
t = 60;
up = true;
check("success closes it", [go(), go()], ["ok", "ok"]);
up = false;
check("the count starts afresh", [go(), go(), go(), go()], ["fail", "fail", "fail", "open"]);
== hint
You need two things: how many failures in a row, and when it opened.
== hint
After the cooldown, don't reset the counter. Then a single failure is enough to open it again.
== wrong
class Breaker {
  fails = 0;
  opened = null;
  constructor(fn, limit, cooldown, now) {
    this.fn = fn;
    this.limit = limit;
    this.cooldown = cooldown;
    this.now = now;
  }
  call() {
    if (this.opened !== null) {
      if (this.now() - this.opened < this.cooldown) throw new Error("open");
      this.opened = null;
      this.fails = 0;
    }
    try {
      const r = this.fn();
      this.fails = 0;
      return r;
    } catch (e) {
      this.fails += 1;
      if (this.fails >= this.limit) this.opened = this.now();
      throw e;
    }
  }
}
== why
The breaker helps both sides. You stop holding threads for calls that will fail, and the other service gets room to recover. If you reset the count after the cooldown, it takes `limit` more failures to open again.
@end

## Keep the damage in one place

@pic A wall between pools
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="10" width="440" height="150" rx="12"/>
  <text class="soft" x="230" y="34">your shop, 200 threads</text>
  <rect class="bad" x="30" y="50" width="120" height="90" rx="8"/>
  <text x="90" y="90">reviews</text>
  <text class="soft" x="90" y="116">20, all stuck</text>
  <rect class="good" x="170" y="50" width="260" height="90" rx="8"/>
  <text x="300" y="90">everything else</text>
  <text class="soft" x="300" y="116">180, still working</text>
</svg>
== alt
Calls to reviews may use only 20 of the 200 threads. When reviews is stuck, the other 180 keep working.
@end

Four more tools, each a way of choosing what fails:

- **Bulkheads:** separate pools, as above.
- **Load shedding:** when overloaded, refuse some requests early and cheaply, so the rest succeed. Drop work whose deadline has passed, and keep payments ahead of recommendations.
- **Graceful degradation:** answer with less. Show the product without ratings.
- **Careful health checks:** if every server reports "unhealthy" because reviews is down, the load balancer removes them all, and an optional service has taken the site offline.

@open The product page needs: product details, price, stock, reviews, "people also bought", and a delivery date estimate. Say what the page does when each is slow or down, and how you'd enforce it.
== model
Product details and price are essential: without them, show an error page with a retry, or a cached copy of the details. Price must be current, so never guess it. Stock: show "check availability at checkout" and verify when ordering. Reviews and "people also bought": leave the section out, or show cached ones. Delivery date: show a general "3 to 5 days". Each optional call gets a short timeout such as 150 ms, its own small pool and a circuit breaker, and the calls run side by side so their waits don't add up. The health check of the web server doesn't depend on any of them.
== rubric
- Separates what the page can't do without from what it can
- Gives a concrete fallback for each optional part
- Names timeouts and at least one of bulkheads or breakers
- Doesn't fake a value that must be right, such as the price
@end

## What the nines add up to

**Availability** is the share of time, or of requests, that work. Every part you can't do without multiplies in. Spare copies work the other way round.

@pic In a row, or side by side
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="90" height="44" rx="8"/>
  <text x="55" y="48">99.9%</text>
  <rect class="box" x="120" y="20" width="90" height="44" rx="8"/>
  <text x="165" y="48">99.9%</text>
  <rect class="box" x="230" y="20" width="90" height="44" rx="8"/>
  <text x="275" y="48">99.9%</text>
  <path d="M100 42h20M210 42h20"/>
  <text class="start" x="335" y="48">all: 99.7%</text>
  <rect class="box" x="120" y="96" width="90" height="36" rx="8"/>
  <text x="165" y="120">99%</text>
  <rect class="box" x="120" y="144" width="90" height="36" rx="8"/>
  <text x="165" y="168">99%</text>
  <text class="start" x="335" y="144">either: 99.99%</text>
</svg>
== alt
Three parts in a row, each 99.9 percent, give 99.7 percent together. Two copies side by side, each 99 percent, give 99.99 percent.
@end

@fill js Three services in a row, then two copies
== code
// The page needs all three of these, each up 99.9% of the time.
const series = 0.999 [[*]] 0.999 * 0.999;

// Two copies of a 99% service: it's down only when both are down.
const parallel = 1 - (1 - 0.99) ** [[2]];

console.log((series * 100).toFixed(2), (parallel * 100).toFixed(2));
== output
99.70 99.99
== why
Parts in a row multiply their availabilities, so the whole is worse than any part. Spare copies multiply their **failure** chances, so the pair is much better than one.
@end

The second sum assumes the copies fail independently. Copies in one building lose power together, and a bad deploy or config file reaches both. So spread copies over **zones** (separate data centres in one region), roll changes out to one at a time, and test failover by doing it. A standby you've never switched to is a guess.

@ask
? Should I retry a `429`?
Yes, after the time in `Retry-After`. It's the server asking you to slow down, so retrying sooner is the one thing not to do.
? What is a hedged request?
If a read hasn't answered by, say, the p95 time, send a second copy to another replica and take whichever answers first. It cuts the slow tail for a few percent more load, and only suits idempotent reads.
? How do I choose the breaker's limit?
From real traffic. Many libraries use a failure **rate** over a recent window instead of a count in a row, so that one failure among a thousand successes doesn't matter.
@end

@card Why is a slow dependency worse than a dead one? :: Callers keep holding threads and connections while they wait, until they run out too.
@card What does jitter do? :: It spreads retries out in time, so that clients don't all return at once.
@card Why retry at only one layer? :: Attempts multiply across layers: 3 attempts at 5 layers can mean 243 calls.
