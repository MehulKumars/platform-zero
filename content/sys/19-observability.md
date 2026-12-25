---
title: SLOs and seeing inside
goal: Set a target, and build the signals that show when and why it's missed.
min: 28
needs: sys/reliability
---
Monday morning. A customer writes: "Checkout was broken all weekend." Your dashboard shows that the servers were up the whole time.

@quiz Which of these would have told you?
- The share of time each server was running | It was running, and that's the problem: a running server can answer every checkout with an error.
- The servers' average processor use | A failing request often uses very little processor, so this may even have looked better than usual.
+ The share of checkout requests that succeeded | Right. It measures what the customer was trying to do.
@end

## Indicator, objective, agreement

@rule Three words that get mixed up
| Word | What it is | Example |
|---|---|---|
| **SLI**, service level indicator | a measurement of how good the service is, as users see it | share of checkouts that succeed |
| **SLO**, objective | the target for an SLI over a stated window | at least 99.9% over 30 days |
| **SLA**, agreement | a contract with a customer, with consequences if missed | below 99.5%, you refund part of the bill |

The SLA is usually looser than the SLO, so that you react well before money is owed.
@end

An SLO of 99.9% leaves 0.1% that's allowed to fail. That remainder, `1 - SLO`, is the **error budget**. Over 30 days, 99.9% allows 43 minutes of total outage. Counted in requests, it allows 1 failure in every 1,000.

@fill py How long may you be down?
== code
def budget_minutes(slo_percent, days):
    minutes = days * 24 * [[60]]
    return round(minutes * (100 - [[slo_percent]]) / 100, 1)

print(budget_minutes(99, 30), budget_minutes(99.9, 30), budget_minutes(99.99, 30))
== output
432.0 43.2 4.3
== why
Each extra nine divides the budget by ten. At 99.99% there are about four minutes a month, which is less than a person needs to wake up and open a laptop, so recovery has to be automatic.
@end

@why Why not aim for 100%
Users reach you through their own phone and network, which fail more often than a good service does, so they can't tell 100% from 99.999%. Getting closer to 100 costs more at every step and forbids change, because changes cause most risk. With a budget, the argument between "ship it" and "make it safer" has a number. Budget left: release. Budget spent: fix reliability first.
@end

## Three kinds of evidence

@rule Metrics, logs and traces
1. A **metric** is a number over time, such as requests per second or errors. Cheap to store and to alert on. It says **that** something is wrong.
2. A **log** is a record of one event, with details. It says **what happened** to that one.
3. A **trace** is the timed path of one request through all the services it touched. Each timed piece is a **span**. It says **where** the time or the error was.
4. A **request id** (or trace id), created at the front door and passed with every call, lets you join all three.
@end

@viz One slow checkout, as a trace
Each bar is a span, in milliseconds. All carry the same request id.
== draw
s = [(0, 2100, "web: POST /checkout"), (10, 60, "cart service"), (65, 2070, "payment service"), (80, 130, "payment: database"), (140, 2040, "payment: call bank")]
show(spans(s[:1]), note="A metric said checkout is slow. This one request took **2,100 ms**. Where did it go?")
show(spans(s[:3], hi=[2]), note="Its children: the cart service took 50 ms, the payment service 2,005 ms. Look inside payment.")
show(spans(s, hi=[4]), note="The database took 50 ms. The call to the bank took **1,900 ms**. No amount of work on your own database would have helped.")
@end

@sort Metric, log or trace?
== buckets
Metric
Log
Trace
== items
1 Are errors higher now than an hour ago? | A number compared over time.
2 What was the exact error text for order 7731? | The details of one event.
3 Which of six services made this request slow? | The timed path of one request.
1 Page someone if the queue's oldest message is over 5 minutes old | Alerts run on numbers.
3 Are these two calls made one after another, or side by side? | Spans show when each started and ended.
2 Which user changed this setting, and from what to what? | A record of one action.
== why
Start from a metric that says something is wrong, use a trace to find where, then read the logs of that place.
@end

## What to measure

For a service that answers requests, Google's SRE book names four **golden signals**:

1. **Latency:** how long requests take. Measure successes and failures apart, since a quick error would make the numbers look good.
2. **Traffic:** how much is being asked, such as requests per second.
3. **Errors:** the share that fail.
4. **Saturation:** how full the service is: threads, connections, disk, queue age.

Latency is given as percentiles, such as p99. And percentiles from several servers **can't be averaged**.

@predict py Two servers report their p99
def p99(times):
    ordered = sorted(times)
    return ordered[int(len(ordered) * 0.99) - 1]

busy = [100] * 9800 + [2000] * 200
quiet = [100] * 100

print((p99(busy) + p99(quiet)) / 2)
print(p99(busy + quiet))
== output
1050.0
2000
== why
The average gives the quiet server, with 100 requests, the same weight as the busy one with 10,000. And the middle of two percentiles isn't a percentile of anything. Of all 10,100 requests, about 2% took 2,000 ms, so the true p99 is 2,000.
== step 8
| expr~: (2000 + 100) / 2 = 1050.0
A number that no request took and that describes neither server.
== step 9
| expr~: 200 slow out of 10100 is just under 2%
More than 1% are slow, so the 99th percentile lands among them.
@end

So servers send **histograms**: counts of requests in buckets such as "under 100 ms" and "100 to 250 ms". Counts can be added across servers, and the percentile is read from the total.

@code py A percentile from buckets
Each server sends a list of counts, one per bucket. `bounds` gives each bucket's upper edge in ms. Return the upper edge of the bucket that holds the `q` percentile over all servers: the first bucket where the running total reaches `q` percent of all requests.
== starter
def percentile(servers, bounds, q):
    return bounds[0]
== solution
def percentile(servers, bounds, q):
    totals = [sum(column) for column in zip(*servers)]
    need = sum(totals) * q / 100
    running = 0
    for bound, count in zip(bounds, totals):
        running += count
        if running >= need:
            return bound
== tests
bounds = [50, 100, 250, 1000]
check("one server", percentile([[50, 40, 9, 1]], bounds, 50), 50)
check("its p99", percentile([[50, 40, 9, 1]], bounds, 99), 250)
check("a busy server outweighs a quiet one", percentile([[900, 90, 10, 0], [0, 0, 0, 10]], bounds, 50), 50)
check("the slow tail of the whole fleet", percentile([[900, 90, 0, 0], [0, 0, 0, 20]], bounds, 99), 1000)
== hint
First add the lists position by position. `zip(*servers)` gives you one column per bucket.
== hint
Walk through the buckets, keeping a running total, until it reaches `q / 100` of everything.
== wrong
def percentile(servers, bounds, q):
    each = []
    for counts in servers:
        running = 0
        for bound, count in zip(bounds, counts):
            running += count
            if running >= sum(counts) * q / 100:
                each.append(bound); break
    return sum(each) / len(each)
== why
The answer is only as fine as the buckets: "somewhere up to 250 ms". So put bucket edges near the targets you care about.
@end

One more cost to watch. A metric with **labels** is stored once per combination of label values. `requests{route, status}` with 20 routes and 5 statuses is 100 series. Add `user_id` with 100,000 users and it's up to 10 million. Ids belong in logs and traces.

## Alert on what users feel, at a speed that matters

"Processor above 80%" wakes someone while every customer is being served. Alert on **symptoms**, the SLIs, and keep causes on dashboards.

But how bad is "bad enough to wake someone"? Compare how fast you're using the budget with how fast you're allowed to.

@rule Burn rate
1. `burn rate = error ratio now / (1 - SLO)`.
2. A burn rate of 1 uses up the budget exactly at the end of the window.
3. Share of the budget used = burn rate × time / window.
4. An alert fires only if a **long** and a **short** window are both over the threshold.

| Action | Long window | Short window | Burn rate | Budget used when it fires |
|---|---|---|---|---|
| Page someone | 1 hour | 5 minutes | 14.4 | 2% |
| Page someone | 6 hours | 30 minutes | 6 | 5% |
| Open a ticket | 3 days | 6 hours | 1 | 10% |
@end

@walk text Where 14.4 comes from, with an SLO of 99.9%
== step
| window = 720 hours
30 days is 30 × 24 = 720 hours.
== step
| budget = 0.1%
One request in a thousand may fail.
== step
| error_ratio = 1.44%
Now suppose 1.44% of requests are failing.
== step
| burn = 14.4
| expr~: 1.44% / 0.1% = 14.4
The budget is going 14.4 times as fast as allowed.
== step
| ask: After one hour at this rate, how much of the month's budget is gone? :: 2% | 14.4% | 0.1%
| used = 2%
| expr~: 14.4 × 1 / 720 = 0.02
The table's first row.
== step
| empty_after = 50 hours
| expr~: 720 / 14.4 = 50
Left alone, the month's budget would last about two days. That's worth getting up for.
@end

The long window shows the problem is big enough to matter. The short one shows it's **still happening**, so the alert stops soon after you've fixed it, instead of ringing until the hour's average recovers.

@code py Should this page?
`should_page(minutes, slo)` gets a list of `(total, failed)` counts, one per minute, oldest first, at least 60 of them. Page when the burn rate over the last 60 minutes **and** over the last 5 is above 14.4. `slo` is a fraction such as `0.999`.
== starter
def should_page(minutes, slo):
    total, failed = minutes[-1]
    return failed > 0
== solution
def should_page(minutes, slo):
    def burn(recent):
        total = sum(t for t, f in recent)
        failed = sum(f for t, f in recent)
        return (failed / total) / (1 - slo) if total else 0
    return burn(minutes[-60:]) > 14.4 and burn(minutes[-5:]) > 14.4
== tests
good, bad = (1000, 0), (1000, 100)
check("all healthy", should_page([good] * 60, 0.999), False)
check("one bad minute is not enough", should_page([good] * 59 + [bad], 0.999), False)
check("ten bad minutes page", should_page([good] * 50 + [bad] * 10, 0.999), True)
check("fixed five minutes ago: stop", should_page([good] * 30 + [bad] * 25 + [good] * 5, 0.999), False)
check("a looser SLO tolerates it", should_page([good] * 50 + [bad] * 10, 0.99), False)
check("quiet minutes count by requests, not by minute", should_page([(10000, 0)] * 55 + [(10, 9)] * 5, 0.999), False)
== hint
Write one function that gives the burn rate of any list of minutes, and use it twice.
== hint
Add up all the failures and all the requests first, then divide once. Don't average per-minute ratios.
== wrong
def should_page(minutes, slo):
    def burn(recent): return sum(f / t for t, f in recent) / len(recent) / (1 - slo)
    return burn(minutes[-60:]) > 14.4 and burn(minutes[-5:]) > 14.4
== wrong
def should_page(minutes, slo):
    total = sum(t for t, f in minutes[-60:]); failed = sum(f for t, f in minutes[-60:])
    return (failed / total) / (1 - slo) > 14.4
== why
The second wrong answer has only the long window, so it keeps paging after the fix.
@end

@spot yaml This alert rule file will wake people for nothing. Which line?
== code
groups:
  - name: checkout
    rules:
      - alert: CheckoutBudgetBurning
        expr: checkout_burn_rate_1h > 14.4 and checkout_burn_rate_5m > 14.4  ~~ users are failing, fast, and still are
        labels: { severity: page }
      - alert: BusyServer
        expr: cpu_usage_percent > 80  #!!
        labels: { severity: page }  ~~ paging is right for some alerts; the trouble is which condition leads here
== why
High processor use is a possible cause, not a harm. A server may run at 85% and serve every request well. Put it on a dashboard, or make it a ticket if it threatens capacity, and page on what users experience.
@end

@open Define SLIs and SLOs for an online shop's checkout. Say what counts as good, where you measure it, and what you'd page on.
== model
Availability: the share of checkout attempts that end in an order or a clear, correct refusal such as "card declined", measured at the load balancer or in the client, 99.9% over 30 days. Server errors and timeouts count as bad; a declined card doesn't. Latency: the share of checkouts answered within 2 seconds, 99% over 30 days. Correctness: the share of payments that match an order when reconciled, which should be all of them, with a ticket for any mismatch. Page on fast burn of the first two, using 1 h and 5 min windows at 14.4 and 6 h and 30 min at 6. Processor, memory and queue depth go on dashboards.
== rubric
- SLIs describe what the customer experiences, as ratios
- Says what counts as a failure, including that a declined card isn't one
- States a target and a window
- Pages on budget burn, not on causes
@end

@ask
? Where should I measure the SLI?
As close to the user as you can. A load balancer sees requests that never reached your code. The browser sees network trouble too, and is noisier.
? How much should I log?
Enough to explain a failure: the request id, what was asked, what happened, how long it took. Never passwords, tokens or card numbers. High-traffic services often keep all errors and a sample of successes.
? What if the service has ten requests a night?
Percentages jump wildly with so little traffic: one failure is 10%. Use longer windows, require a minimum count, or send test requests of your own.
@end

@card What is an error budget? :: The share allowed to fail, 1 minus the SLO. 99.9% over 30 days is about 43 minutes.
@card Why can't you average p99 across servers? :: A percentile depends on all the values. Add the servers' histogram counts, then take the percentile.
@card Why does a burn alert use a long and a short window? :: The long one shows it matters. The short one shows it's still happening, so the alert stops after the fix.
