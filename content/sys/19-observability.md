---
title: SLOs and seeing inside
goal: Set a target, and build the signals that show when and why it's missed.
min: 20
v: 2
needs: sys/reliability
---
Monday morning. A customer writes: "Checkout was broken all weekend." Your dashboard shows that the servers were up the whole time.

@pic What you saw, and what she saw
<svg viewBox="0 0 460 150">
  <rect class="good" x="10" y="20" width="215" height="90" rx="10"/>
  <text x="117" y="56">your dashboard</text>
  <text class="soft" x="117" y="86">servers: up</text>
  <rect class="bad" x="235" y="20" width="215" height="90" rx="10"/>
  <text x="342" y="56">her screen</text>
  <text class="soft" x="342" y="86">checkout: error</text>
  <text class="soft" x="230" y="138">both are true at once</text>
</svg>
== alt
The dashboard says the servers are up. The customer's screen says the checkout failed. Both are true.
@end

@quiz Which of these would have told you?
- The share of time each server was running | It was running, and that's the trouble: a running server can answer every checkout with an error.
- The servers' average processor use | A failing request often uses very little processor, so this may even have looked better than usual.
+ The share of checkout requests that succeeded | Right. It measures what the customer was trying to do.
@end

## Set a target

@rule Three words that get mixed up
| Word | What it is | Example |
|---|---|---|
| **SLI**, service level indicator | a measure of how good the service is, as users see it | share of checkouts that succeed |
| **SLO**, objective | the target for an SLI over a stated window | at least 99.9% over 30 days |
| **SLA**, agreement | a contract with a customer, with consequences | below 99.5%, you refund part of the bill |
@end

The SLA is usually looser than the SLO, so that you react well before money is owed.

@word SLI, SLIs :: A measurement of how good a service is as its users see it, such as the share of requests that succeed.
@word SLO, SLOs :: The target for an SLI over a stated time, such as 99.9% over 30 days.
@word error budget :: The share of requests or time that is allowed to fail: 1 minus the SLO.

### The part you're allowed to lose

An SLO of 99.9% leaves 0.1% that may fail. That remainder, `1 - SLO`, is the **error budget**. Over 30 days it's 43 minutes of total outage, or 1 failed request in every 1,000.

@pic Thirty days, and the 43 minutes
<svg viewBox="0 0 460 110">
  <rect class="good" x="10" y="30" width="400" height="40" rx="6"/>
  <text x="210" y="56">must work: 99.9%</text>
  <rect class="bad" x="420" y="30" width="30" height="40" rx="4"/>
  <text class="end soft" x="450" y="98">budget: 0.1%, about 43 minutes</text>
</svg>
== alt
A bar of 30 days. Nearly all of it must work. A thin slice at the end, about 43 minutes, may fail. The slice is drawn larger than to scale.
== note
The thin slice is drawn wider than it is, so you can see it.
@end

@fill js How long may you be down?
== code
function budgetMinutes(sloPercent, days) {
  const minutes = days * 24 * [[60]];
  return ((minutes * (100 - [[sloPercent]])) / 100).toFixed(1);
}

console.log(budgetMinutes(99, 30), budgetMinutes(99.9, 30), budgetMinutes(99.99, 30));
== output
432.0 43.2 4.3
== why
Each extra nine divides the budget by ten. At 99.99% there are about four minutes a month, less than a person needs to wake up and open a laptop, so recovery has to be automatic.
@end

@why Why not aim for 100%
Users reach you through their own phone and network, which fail more often than a good service does, so they can't tell 100% from 99.999%. Each step closer costs more and forbids change, because changes cause most risk. With a budget, "ship it" against "make it safer" has a number. Budget left: release. Budget spent: fix reliability first.
@end

## Three kinds of evidence

A target tells you something is wrong. To find out what, the system has to record what it does.

@rule Metrics, logs and traces
1. A **metric** is a number over time, such as errors per second. Cheap to store and alert on. It says **that** something is wrong.
2. A **log** is a record of one event, with details. It says **what happened**.
3. A **trace** is the timed path of one request through every service it touched. Each timed piece is a **span**. It says **where** the time or error was.
4. A **request id**, created at the front door and passed with every call, lets you join all three.
@end

@word ~metric, metrics :: A number measured over time, such as errors per second.
@word ~trace, traces :: The timed record of one request's path through all the services it touched.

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

### Four signals

For a service that answers requests, Google's SRE book names four **golden signals**.

@pic The four golden signals
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="10" width="215" height="90" rx="10"/>
  <text class="big" x="117" y="46">latency</text>
  <text class="soft" x="117" y="76">how long it takes</text>
  <rect class="box" x="235" y="10" width="215" height="90" rx="10"/>
  <text class="big" x="342" y="46">traffic</text>
  <text class="soft" x="342" y="76">how much is asked</text>
  <rect class="box" x="10" y="110" width="215" height="90" rx="10"/>
  <text class="big" x="117" y="146">errors</text>
  <text class="soft" x="117" y="176">share that fail</text>
  <rect class="box" x="235" y="110" width="215" height="90" rx="10"/>
  <text class="big" x="342" y="146">saturation</text>
  <text class="soft" x="342" y="176">how full it is</text>
</svg>
== alt
Latency is how long requests take. Traffic is how much is asked. Errors are the share that fail. Saturation is how full the service is.
== note
Time successes and failures apart: a quick error would make latency look good.
@end

### Percentiles don't average

Latency is reported as percentiles, such as p99, the time that 99% of requests beat. Averaging the p99 of several servers gives a wrong number.

@predict js Two servers report their p99. What prints?
function p99(times) {
  const sorted = times.toSorted((a, b) => a - b);
  return sorted[Math.floor(sorted.length * 0.99) - 1];
}
const busy = [...Array(9800).fill(100), ...Array(200).fill(2000)];
const quiet = Array(100).fill(100);

console.log((p99(busy) + p99(quiet)) / 2);
console.log(p99([...busy, ...quiet]));
== options
1050\n2000
1050\n1050
2000\n2000
== output
1050
2000
== why
The average gives the quiet server, with 100 requests, the same weight as the busy one with 10,000. Of all 10,100 requests about 2% took 2,000 ms, so the true p99 is 2,000.
== step 8
| expr~: (2000 + 100) / 2 is 1050
A number that no request took and that describes neither server.
== step 9
| expr~: 200 slow out of 10100 is just under 2%
More than 1% are slow, so the 99th percentile lands among them.
@end

So servers send **histograms**: counts of requests in buckets such as "under 100 ms" and "100 to 250 ms". Counts can be added across servers, and the percentile is read from the total.

@word histogram, histograms :: Counts of values sorted into ranges, such as how many requests took 100 to 250 ms.

@code js A percentile from buckets
Each server sends a list of counts, one per bucket. `bounds` gives each bucket's upper edge in ms. Return the upper edge of the bucket that holds the `q` percentile over all servers: the first bucket where the running total reaches `q` percent of all requests.
== starter
function percentile(servers, bounds, q) {
  return bounds[0];
}
== solution
function percentile(servers, bounds, q) {
  const totals = bounds.map((_, i) => servers.reduce((sum, counts) => sum + counts[i], 0));
  const need = (totals.reduce((a, b) => a + b, 0) * q) / 100;
  let running = 0;
  for (let i = 0; i < bounds.length; i++) {
    running += totals[i];
    if (running >= need) return bounds[i];
  }
}
== tests
const bounds = [50, 100, 250, 1000];
check("one server", percentile([[50, 40, 9, 1]], bounds, 50), 50);
check("its p99", percentile([[50, 40, 9, 1]], bounds, 99), 250);
check("a busy server outweighs a quiet one", percentile([[900, 90, 10, 0], [0, 0, 0, 10]], bounds, 50), 50);
check("the slow tail of the whole fleet", percentile([[900, 90, 0, 0], [0, 0, 0, 20]], bounds, 99), 1000);
== hint
First add the lists position by position, giving one total per bucket.
== hint
Walk through the buckets, keeping a running total, until it reaches `q / 100` of everything.
== wrong
function percentile(servers, bounds, q) {
  const each = servers.map((counts) => {
    const all = counts.reduce((a, b) => a + b, 0);
    let running = 0;
    for (let i = 0; i < bounds.length; i++) {
      running += counts[i];
      if (running >= (all * q) / 100) return bounds[i];
    }
  });
  return each.reduce((a, b) => a + b, 0) / each.length;
}
== why
The answer is only as fine as the buckets: "somewhere up to 250 ms". So put bucket edges near the targets you care about.
@end

A metric with **labels** is stored once per combination of values. 20 routes and 5 statuses make 100 series. Add `user_id` with 100,000 users and it's up to 10 million. Ids belong in logs and traces.

## Alert on what users feel

"Processor above 80%" wakes someone while every customer is being served. Alert on **symptoms**, the SLIs, and keep causes on dashboards.

How bad is bad enough to wake someone? Compare how fast you're using the budget with how fast you may.

@rule Burn rate
`burn rate = error ratio now / (1 - SLO)`. At 1, the budget runs out exactly at the end of the window.

| Action | Long window | Short window | Burn rate | Budget used when it fires |
|---|---|---|---|---|
| Page someone | 1 hour | 5 minutes | 14.4 | 2% |
| Page someone | 6 hours | 30 minutes | 6 | 5% |
| Open a ticket | 3 days | 6 hours | 1 | 10% |

An alert fires only if **both** its windows are over the burn rate.
@end

@word burn rate :: How many times faster than allowed the error budget is being used.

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

The long window shows the problem is big enough to matter. The short one shows it's **still happening**, so the alert stops soon after you've fixed it.

@code js Should this page?
`shouldPage(minutes, slo)` gets a list of `[total, failed]` counts, one per minute, oldest first, at least 60 of them. Page when the burn rate over the last 60 minutes **and** over the last 5 is above 14.4. `slo` is a fraction such as `0.999`.
== starter
function shouldPage(minutes, slo) {
  const [total, failed] = minutes.at(-1);
  return failed > 0;
}
== solution
function shouldPage(minutes, slo) {
  const burn = (recent) => {
    const total = recent.reduce((sum, [t]) => sum + t, 0);
    const failed = recent.reduce((sum, [, f]) => sum + f, 0);
    return total ? failed / total / (1 - slo) : 0;
  };
  return burn(minutes.slice(-60)) > 14.4 && burn(minutes.slice(-5)) > 14.4;
}
== tests
const good = [1000, 0], bad = [1000, 100];
const run = (...parts) => parts.flatMap(([n, m]) => Array(n).fill(m));
check("all healthy", shouldPage(run([60, good]), 0.999), false);
check("one bad minute is not enough", shouldPage(run([59, good], [1, bad]), 0.999), false);
check("ten bad minutes page", shouldPage(run([50, good], [10, bad]), 0.999), true);
check("fixed five minutes ago: stop", shouldPage(run([30, good], [25, bad], [5, good]), 0.999), false);
check("a looser SLO tolerates it", shouldPage(run([50, good], [10, bad]), 0.99), false);
check("quiet minutes count by requests, not by minute", shouldPage(run([55, [10000, 0]], [5, [10, 9]]), 0.999), false);
== hint
Write one function that gives the burn rate of any list of minutes, and use it twice.
== hint
Add up all the failures and all the requests first, then divide once. Don't average per-minute ratios.
== wrong
function shouldPage(minutes, slo) {
  const burn = (r) => r.reduce((s, [t, f]) => s + f / t, 0) / r.length / (1 - slo);
  return burn(minutes.slice(-60)) > 14.4 && burn(minutes.slice(-5)) > 14.4;
}
== wrong
function shouldPage(minutes, slo) {
  const r = minutes.slice(-60);
  const t = r.reduce((s, [a]) => s + a, 0);
  const f = r.reduce((s, [, b]) => s + b, 0);
  return f / t / (1 - slo) > 14.4;
}
== why
With only the long window, it would keep paging after the fix.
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
