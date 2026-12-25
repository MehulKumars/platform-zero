---
title: When others fail
goal: Use timeouts, retries, circuit breakers and limits so one failure stays small.
min: 14
needs: sys/queues
---
A service you depend on gets slow. Not broken: slow. Your requests wait, your threads fill up, and soon **you're** down as well, and so is everyone who depends on you. That's a **cascading failure**, and slow is worse than broken.

@quiz What's the first line of defence?
+ A timeout on every call to something else | Right. Waiting for ever is a decision too, and a bad one. Many libraries have no timeout unless you set it.
- More threads | They'll fill up as well, a little later.
- A faster language | The time is spent waiting, not calculating.

@end

@quiz A payment provider recovers after a one-minute outage. A thousand clients retry at once, and it goes down again. What was missing?
- A longer timeout | That only delays the same moment.
+ Growing pauses with **random** extra time | Right. Exponential backoff alone keeps everyone in step: all come back after 1, 2, 4 seconds. Randomness (jitter) spreads them out.
- More retries | That makes it worse.

@end

@code py A circuit breaker
After `limit` failures in a row, stop calling for `cooldown` seconds, and raise `Open` straight away. After that, let **one** try through: success closes the circuit, and failure opens it again for a full cooldown.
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
== why
It helps both sides. You fail fast instead of waiting, and the other service gets room to recover.
@end

@sim bucket
A **token bucket** limits how much a client may send: tokens drip in at a steady rate, and each request takes one. Tap to send. Try a burst, then a steady rhythm.
== why
The size of the bucket decides how large a burst is allowed, and the drip rate sets the long-term average. When it's empty, answer `429 Too Many Requests` and say when to come back.
@end

@design never-down Payments, never down
Losing a data centre must not stop anyone paying. Find out what that costs, and where you can save.
== why
Being able to survive a zone means that **half** your servers can carry the whole load. That's why reliability is expensive, and why "how much downtime is acceptable?" is a question for the business and not only for engineers.
@end

| Availability | Downtime per year |
|---|---|
| 99% | 3.7 days |
| 99.9% | 8.8 hours |
| 99.99% | 53 minutes |
| 99.999% | 5 minutes |

@quiz Your service needs three others, each up 99.9% of the time. What's the best you can promise?
- 99.9% | Each of them can fail at a different time.
+ About 99.7% | Right: 0.999 × 0.999 × 0.999. Every hard dependency makes you worse. Can you answer without one of them, perhaps with cached data?
- 99.999% | Only if you work without them.

@end

@ask
? What's graceful degradation?
Offering less instead of nothing. If recommendations are down, show the bestsellers. Decide in advance which parts are optional.
? What's an SLO?
A target you set yourself, such as "99.9% of requests under 300 ms, per month". The remaining 0.1% is your **error budget**. While some is left, ship quickly. When it's used up, work on stability.
? What do I measure?
Four things cover a lot: how many requests, how many errors, how long they take, and how full the resources are.
@end

@card Why add randomness to retries? :: So that clients don't all come back at the same moment and knock the service over again.
@card What does a circuit breaker do? :: After several failures it stops calling for a while and fails at once, then lets one try through.
