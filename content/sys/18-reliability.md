---
title: Timeouts, retries and breakers
goal: Stop one slow dependency from taking everything down.
min: 30
needs: sys/delivery, sys/one-server
---
Your shop's server can work on 200 requests at once: it has 200 **threads**, and each request holds one until it's answered. Every request asks a reviews service for star ratings. You get 100 requests a second.

On a good day the reviews service answers in 50 ms. Little's law from the estimating lesson says requests in flight = arrival rate × time each takes: 100 × 0.05 = 5 threads busy.

@quiz The reviews service doesn't go down. It starts taking 10 seconds per answer. What happens to your shop?
- Pages show ratings late, and everything else works | Only if there were threads to spare. Count them: 100 × 10.
- Only the ratings stop working | Nothing has told your server to give up on them, so each request waits, holding its thread.
+ The whole shop stops answering within seconds | Right. 100 × 10 = 1,000 threads needed and you have 200. They're all taken after 2 seconds, and then even pages without ratings queue.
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

This is a **cascading failure**: a problem in one service spreads to the services that call it, then to their callers. A service that's **slow** does more damage than one that's down, because a refused connection frees your thread at once and a slow one keeps it.

## Give up on purpose

A **timeout** is the longest you'll wait for a reply. With a 200 ms timeout on reviews, the worst case is 100 × 0.2 = 20 threads, and your shop lives.

@rule Setting timeouts
1. Every call over a network has one. Many libraries wait very long, or for ever, unless you set it.
2. Base it on how long the dependency normally takes. Pick the share of good calls you're willing to cut off, such as 0.1%, and use that percentile (here p99.9), with a little room.
3. A request has a total time budget, the **deadline**. Each call gets no more than what's left, and passes the remainder down.
4. A timeout means "I don't know what happened", so it follows the rules of the last lesson.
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

## Retrying without making it worse

Many failures are brief: a dropped packet, a server restarting. Trying again fixes those. It also adds load, exactly when the other side may have none to spare.

@rule When and how to retry
1. Only errors that may pass, such as timeouts, connection errors, `503` or `429`. Not `400` or `404`, which will fail again.
2. Only operations that are safe to repeat, so idempotent or carrying a key.
3. A few attempts, commonly three in total.
4. Wait longer each time, with randomness: `sleep = random(0, min(cap, base × 2^n))`, where `n` is 0 for the first retry.
5. Retry at **one** layer of the system only.
6. Keep a **retry budget**: stop retrying when retries are more than about 10% of your requests.
@end

Rule 4 has two halves. Doubling the pause is **exponential backoff**, and it gives a struggling service more room each time. The randomness is **jitter**.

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

Rule 5 is about multiplication. Suppose a request passes through five services, one calling the next, the last one calls a database, and each makes 3 attempts. If the database is failing, it receives 3 × 3 × 3 × 3 × 3 = **243** calls for one user request.

@code py Backoff with jitter
`delay(n, base, cap, rand)` gives the pause before retry number `n`, counting from 0. `rand()` returns a number from 0 up to 1, so tests can control it.
== starter
def delay(n, base, cap, rand):
    return base * n
== solution
def delay(n, base, cap, rand):
    return rand() * min(cap, base * 2 ** n)
== tests
one = lambda: 1.0
check("the longest pause doubles", [delay(n, 0.1, 10, one) for n in range(4)], [0.1, 0.2, 0.4, 0.8])
check("and stops at the cap", delay(20, 0.1, 10, one), 10)
check("randomness spreads it from zero", (delay(3, 0.1, 10, lambda: 0.0), delay(3, 0.1, 10, lambda: 0.5)), (0.0, 0.4))
== hint
The longest possible pause is `base × 2^n`, but never more than `cap`.
== hint
Multiply that longest pause by `rand()`.
== wrong
def delay(n, base, cap, rand):
    return min(cap, base * 2 ** n + rand())
== why
Adding a little randomness on top of a fixed pause keeps clients bunched near the same moment. Picking from the whole range, from 0 to the limit, spreads them out. It's often called **full jitter**.
@end

@spot py Customers are sometimes charged twice. Which line is to blame?
== code
def checkout(order, shop):
    stock = with_retries(lambda: shop.get_stock(order.item))  ~~ reading twice is harmless
    if stock < 1:
        raise SoldOut()
    with_retries(lambda: shop.charge(order.card, order.total))  #!!
    with_retries(lambda: shop.set_status(order.id, "paid"))  ~~ setting a value again changes nothing
== why
A charge that timed out may have happened. Retrying it without an idempotency key charges again. Pass `key=order.id` to the provider, or don't retry that call.
@end

@code py A retry budget
A client may retry only while retries stay at or below 10% of the first attempts it has made. Record each first attempt with `first()`. `may_retry()` answers yes or no, and counts the retry when it says yes. Use whole numbers, not `0.1`.
== starter
class Budget:
    def __init__(self):
        self.firsts = 0
        self.retries = 0

    def first(self):
        self.firsts += 1

    def may_retry(self):
        return True
== solution
class Budget:
    def __init__(self):
        self.firsts = 0
        self.retries = 0

    def first(self):
        self.firsts += 1

    def may_retry(self):
        if (self.retries + 1) * 10 > self.firsts:
            return False
        self.retries += 1
        return True
== tests
b = Budget()
for _ in range(100): b.first()
check("a few failures are retried", sum(b.may_retry() for _ in range(5)), 5)
check("when everything fails, retries stop at 10%", sum(b.may_retry() for _ in range(100)), 5)
for _ in range(20): b.first()
check("more traffic earns more retries", sum(b.may_retry() for _ in range(10)), 2)
check("nothing to retry at the start", Budget().may_retry(), False)
== hint
The question is whether one **more** retry would still be at most 10% of `firsts`.
== hint
`(retries + 1) * 10 <= firsts` says the same without fractions.
== wrong
class Budget:
    def __init__(self): self.firsts = 0; self.retries = 0
    def first(self): self.firsts += 1
    def may_retry(self):
        if self.retries * 10 > self.firsts: return False
        self.retries += 1
        return True
== why
In a full outage, 3 attempts per request would triple the load. With a budget, it grows by about a tenth. A real client counts over a recent window, so that old quiet hours can't save up retries.
@end

## Stop calling for a while

If the last twenty calls all failed, the next one probably will too. A **circuit breaker** remembers that and fails at once, without calling.

@rule The three states of a breaker
1. **Closed:** calls go through. Count failures in a row.
2. After `limit` failures in a row it becomes **open**: calls fail immediately.
3. After a `cooldown` it is **half-open**: one trial call goes through.
4. The trial succeeds: closed. The trial fails: open again for a full cooldown.
@end

@code py Build a circuit breaker
`call()` runs `fn` through the breaker. While it's open, raise `Open` without calling. Errors from `fn` still reach the caller.
== starter
class Open(Exception):
    pass

class Breaker:
    def __init__(self, fn, limit, cooldown, now):
        self.fn, self.limit, self.cooldown, self.now = fn, limit, cooldown, now

    def call(self):
        return self.fn()
== solution
class Open(Exception):
    pass

class Breaker:
    def __init__(self, fn, limit, cooldown, now):
        self.fn, self.limit, self.cooldown, self.now = fn, limit, cooldown, now
        self.fails = 0
        self.opened = None

    def call(self):
        if self.opened is not None and self.now() - self.opened < self.cooldown:
            raise Open()
        try:
            result = self.fn()
        except Exception:
            self.fails += 1
            if self.fails >= self.limit:
                self.opened = self.now()
            raise
        self.fails = 0
        self.opened = None
        return result
== tests
t = [0]; up = [False]; calls = [0]
def service():
    calls[0] += 1
    if not up[0]: raise ConnectionError()
    return "ok"
b = Breaker(service, 3, 30, lambda: t[0])
def go():
    try: return b.call()
    except Open: return "open"
    except ConnectionError: return "fail"
check("three failures", [go() for _ in range(3)], ["fail"] * 3)
check("then it stops calling", (go(), go(), calls[0]), ("open", "open", 3))
t[0] = 30
check("one try after the cooldown", (go(), calls[0]), ("fail", 4))
check("open again at once", (go(), calls[0]), ("open", 4))
t[0] = 60; up[0] = True
check("success closes it", (go(), go()), ("ok", "ok"))
up[0] = False
check("the count starts afresh", (go(), go(), go(), go()), ("fail", "fail", "fail", "open"))
== hint
You need two things: how many failures in a row, and when it opened.
== hint
After the cooldown, don't reset the counter. Then a single failure is enough to open it again.
== wrong
class Open(Exception): pass
class Breaker:
    def __init__(self, fn, limit, cooldown, now):
        self.fn, self.limit, self.cooldown, self.now = fn, limit, cooldown, now; self.fails = 0; self.opened = None
    def call(self):
        if self.opened is not None:
            if self.now() - self.opened < self.cooldown: raise Open()
            self.opened = None; self.fails = 0
        try: r = self.fn()
        except Exception:
            self.fails += 1
            if self.fails >= self.limit: self.opened = self.now()
            raise
        self.fails = 0
        return r
== why
The breaker helps both sides. You stop holding threads for calls that will fail, and the other service gets room to recover. If you reset the count after the cooldown, it takes `limit` more failures to open again.
@end

## Keeping the damage in one place

Four more tools, each a way of choosing what fails:

- **Bulkheads:** separate pools. If calls to reviews may use at most 20 threads, a slow reviews service can't take the other 180.
- **Load shedding:** when overloaded, refuse some requests early and cheaply, so the rest succeed. Drop work whose deadline has passed, and keep payments ahead of recommendations.
- **Graceful degradation:** answer with less. Show the product without ratings.
- **Careful health checks:** if every server reports "unhealthy" because reviews is down, the load balancer removes them all, and one optional service has taken the site offline.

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

**Availability** is the share of time, or of requests, that work. Every part you can't do without multiplies in.

@fill py Three services in a row, then two copies
== code
# The page needs all three of these, each up 99.9% of the time.
series = 0.999 [[*]] 0.999 * 0.999

# Two copies of a 99% service: it's down only when both are down.
parallel = 1 - (1 - 0.99) ** [[2]]

print(round(series * 100, 2), round(parallel * 100, 2))
== output
99.7 99.99
== why
Parts in a row multiply their availabilities, so the whole is worse than any part. Spare copies multiply their **failure** chances, so the pair is much better than one.
@end

The second sum assumes the two copies fail independently. Copies in one building lose power together, and a bad deploy or a bad config file reaches both. So spread copies over **zones** (separate data centres in one region), roll changes out to one at a time, and test failover by doing it. A standby you've never switched to is a guess.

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
