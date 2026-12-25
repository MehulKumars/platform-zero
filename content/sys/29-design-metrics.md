---
title: Design: metrics and alerting
goal: Design how measurements are collected, stored, queried and turned into alerts.
min: 40
needs: sys/queues, sys/sharding, sys/observability
---
It's 03:10 at Kestrel, a hosting company with 10,000 servers. A disk fills, checkouts fail for two hours, and the first anyone hears of it is a customer's email. Your task: **design the system that should have woken someone.**

Decide at each stage before you read on. Start with what it must promise.

@sort Which of these has to hold, and which can bend?
== buckets
Has to hold
Can bend
== items
1 An alert still goes out when the thing it watches is down | That's the moment the system exists for.
1 A server that stops reporting is noticed | Silence from a dead machine looks a lot like a quiet one, unless you check for it.
1 A serious problem pages someone within about a minute or two | An alert an hour late is a history lesson.
2 Every single measurement is kept | One missing reading out of hundreds doesn't change what a graph or an alert says.
2 Last year's data is available second by second | Nobody reads it at that detail, and storing it costs a lot.
== why
This is the opposite of payments. You may lose a point here and there, and you may blur old data. You may not go quiet at the wrong moment.
@end

## What a measurement is

A **time series** is one thing measured over and over. It's identified by a name and some **labels**, such as `disk_used_bytes{server="web-17", disk="sda"}`. Each measurement in it is a **point**: a time and a number.

Change any label value and you have a different series. The system stores, for each series, a long list of points in time order.

## How much data

Kestrel's 10,000 servers each have about 100 series and report every 10 seconds.

@fill py Finish the estimate. A raw point is 8 bytes of time and 8 bytes of value.
== code
servers = 10_000
series_each = 100
interval = 10

per_second = servers * series_each [[//]] interval
per_day = per_second * [[86_400||86400]]
print(per_second)
print(per_day)
print(per_day * 16 // 10**9, "GB a day, raw")
== output
100000
8640000000
138 GB a day, raw
== why
100,000 points a second, all of them writes, day and night. Reads are tiny in comparison: a few people looking at graphs, and the alert rules running every few seconds, mostly over the last hour.
@end

That shape drives the design. **Writes are huge and only ever added at the end. Reads are mostly recent, and they summarise**: an average, a maximum, a rate over a few minutes.

## Getting the data in

Something has to move each reading from the server to you. In the **push** model a small program on each server, the agent, sends readings to a collector. In the **pull** model the collector keeps a list of servers and asks each one for its current values on a schedule. Prometheus, a widely used open source monitoring system, pulls.

@quiz You need one thing above all: to notice within a minute that a long-running server has stopped reporting. Which helps more, and why?
+ Pull, because the collector knows who should answer and sees a failed request at once | Right. The list of targets says what ought to exist, so a missing answer is a fact you can alert on.
- Push, because a dead server sends an error message before it stops | A machine that lost power or network can't send anything.
- Push, because it sends less data | The readings are the same size either way.
- Neither can notice, so you need a second monitoring system | Pull notices directly, and push can too if you keep a list of expected senders and check it.

@end

Push is the better fit for jobs that live for a few seconds, which may be gone before anyone asks them, and for machines the collector can't connect to. Many systems accept both.

## The label that sinks you

A developer wants to see which customers are slow, and adds a `user_id` label to the request counter. You have 2 million users.

@quiz The counter already has 20 servers and 5 status codes, so 100 series. What happens with `user_id`?
- Each point gets a little bigger, because it carries one more label | The labels are stored once for a series, not with each point. The number of series is what changes.
- Nothing much, since the number of requests is the same | Cost here follows the number of different series, not the number of requests.
+ The series can grow towards 200 million, and each one needs its own memory and index entry | Right. 100 times 2 million in the worst case. This is called a **cardinality explosion**: cardinality is the number of different values.
- The database rejects the second series for a server | Every new combination of values is accepted as a new series, which is the problem.

@end

Keep labels to things with a small, fixed set of values: server, route, status code. A question about one user belongs in logs or traces, which you met in the observability lesson. A good collector also limits how many series one source may create.

## Storing the points

Between the collectors and the database, put a **log** such as Kafka. If the database stalls or restarts, points wait in the log and are written later, and nothing upstream has to care.

One machine won't hold everything for long, so both the log and the store are split into partitions. All points of one series should land in the same partition, in order. You'll pick the key in the walkthrough below.

Time-ordered data also compresses very well, if you store it one series at a time and keep times apart from values, as columns. Look at the timestamps of one series: `1000, 1010, 1020, 1031, 1041`. The gaps are 10, 10, 11, 10. The changes between the gaps are 0, +1, -1. Tiny numbers like these need very few bits. This is **delta-of-delta** encoding.

@code py Encode the timestamps
`encode(times)` returns the first time, then the first gap, then for every later point how much the gap changed. `decode` reverses it. Both must work for lists of length 0 and 1.
== starter
def encode(times):
    return list(times)

def decode(codes):
    return list(codes)
== solution
def encode(times):
    out = []
    gap = 0
    for i, t in enumerate(times):
        if i == 0:
            out.append(t)
        else:
            new_gap = t - times[i - 1]
            out.append(new_gap - gap)
            gap = new_gap
    return out

def decode(codes):
    out = []
    gap = 0
    for i, c in enumerate(codes):
        if i == 0:
            out.append(c)
        else:
            gap += c
            out.append(out[-1] + gap)
    return out
== tests
check("the example", encode([1000, 1010, 1020, 1031, 1041]), [1000, 10, 0, 1, -1])
check("back again", decode([1000, 10, 0, 1, -1]), [1000, 1010, 1020, 1031, 1041])
check("steady reporting is mostly zeros", encode([0, 10, 20, 30, 40, 50]), [0, 10, 0, 0, 0, 0])
check("one point", (encode([7]), decode([7])), ([7], [7]))
check("nothing", (encode([]), decode([])), ([], []))
check("a gap after an outage", decode(encode([5, 15, 25, 625, 635])), [5, 15, 25, 625, 635])
== wrong
def encode(times):
    return [t if i == 0 else t - times[i - 1] for i, t in enumerate(times)]

def decode(codes):
    out = []
    for i, c in enumerate(codes):
        out.append(c if i == 0 else out[-1] + c)
    return out
== hint
Keep the previous gap in a variable that starts at 0. The second number is then the first gap minus 0.
== hint
Decoding runs the same two sums backwards: add the code to the gap, then add the gap to the last time.
== why
Plain gaps would already shrink the numbers. Taking the change in the gap turns a steady reporter into a run of zeros, which can be stored in about one bit each.
@end

Values get a similar treatment, since a reading is usually equal or close to the one before. A paper on Facebook's in-memory store, Gorilla, reports that these two tricks brought a 16-byte point down to 1.37 bytes on average. At that rate your 138 GB a day becomes about 12 GB.

## Old data gets blurry

Last month's disk usage doesn't need a reading every 10 seconds. **Downsampling** replaces the points in each window with a summary, and **retention** deletes data past an age. One sensible plan: raw points for 15 days, 1-minute summaries for 90 days, 1-hour summaries for two years.

@code py Downsample without hiding the spike
`downsample(points, width)` gets `(time, value)` pairs in time order. Group them into windows that start at multiples of `width`. Return one `(start, count, total, highest)` tuple per window that has points.
== starter
def downsample(points, width):
    return []
== solution
def downsample(points, width):
    out = []
    for t, v in points:
        start = t - t % width
        if out and out[-1][0] == start:
            _, count, total, highest = out[-1]
            out[-1] = (start, count + 1, total + v, max(highest, v))
        else:
            out.append((start, 1, v, v))
    return out
== tests
check("two windows", downsample([(0, 2), (10, 4), (20, 6), (60, 1)], 60), [(0, 3, 12, 6), (60, 1, 1, 1)])
check("the spike survives", downsample([(120, 5), (130, 99), (140, 5)], 60), [(120, 3, 109, 99)])
check("windows start at multiples of the width", downsample([(59, 1), (61, 2)], 60), [(0, 1, 1, 1), (60, 1, 2, 2)])
check("a silent window is left out", downsample([(0, 1), (200, 3)], 60), [(0, 1, 1, 1), (180, 1, 3, 3)])
check("negative values", downsample([(0, -5), (1, -2)], 60), [(0, 2, -7, -2)])
== wrong
def downsample(points, width):
    groups = {}
    for t, v in points:
        groups.setdefault(t - t % width, []).append(v)
    return [(s, len(vs), sum(vs) / len(vs), max(vs)) for s, vs in groups.items()]
== wrong
def downsample(points, width):
    groups = {}
    for i, (t, v) in enumerate(points):
        groups.setdefault(points[0][0] + (t - points[0][0]) // width * width, []).append(v)
    return [(s, len(vs), sum(vs), max(vs)) for s, vs in groups.items()]
== hint
`t - t % width` is the start of the window that holds `t`.
== hint
Since the points are in time order, a point either belongs to the last tuple in your result or starts a new one.
== why
Keep the count and the total, not the average. Two windows of averages can't be combined fairly when one had 6 points and the other 1, while counts and totals simply add. The maximum keeps the spike that an average would flatten.
@end

@quiz Each of your 50 web servers reports its own p99 latency every 10 seconds. You want the p99 for the whole fleet over a week. What works?
- Average the 50 p99 values, then average those over the week | An average of percentiles isn't a percentile of anything. A busy, slow server counts the same as an idle, fast one.
- Take the largest p99 seen | That tells you the worst moment of the worst server, which is a different question.
+ Have each server report counts per latency bucket, add the counts, and read the p99 from the sum | Right. Counts add across servers and across time, so the summed histogram describes all the requests.
- Keep only 1-minute averages and estimate p99 from them | Averaging has already thrown away the slow tail.

@end

## Counters and rates

Most interesting numbers are **counters**: "requests served since this process started". A counter only goes up, so losing one reading loses nothing, because the next reading includes it. What you graph is the **rate**, the increase per second.

One catch: when a process restarts, its counter starts again from 0.

@code py A rate that survives a restart
`rate(points)` gets at least two `(time, value)` readings of one counter. Return the total increase divided by the time from first to last. When a value is **lower** than the one before, the counter restarted, so the increase for that step is the new value.
== starter
def rate(points):
    (t0, v0), (t1, v1) = points[0], points[-1]
    return (v1 - v0) / (t1 - t0)
== solution
def rate(points):
    increase = 0
    for (_, before), (_, now) in zip(points, points[1:]):
        increase += now - before if now >= before else now
    return increase / (points[-1][0] - points[0][0])
== tests
check("steady", rate([(0, 100), (10, 150), (20, 200)]), 5.0)
check("a restart in the middle", rate([(0, 100), (10, 150), (20, 30), (30, 60)]), 110 / 30)
check("never negative", rate([(0, 5000), (10, 20)]), 2.0)
check("idle", rate([(0, 7), (10, 7)]), 0.0)
== wrong
def rate(points):
    increase = 0
    for (_, before), (_, now) in zip(points, points[1:]):
        increase += max(0, now - before)
    return increase / (points[-1][0] - points[0][0])
== hint
Look at each neighbouring pair: `zip(points, points[1:])`.
== why
Comparing only the ends can give a negative rate after a restart. Treating a drop as 0 loses the 30 requests the new process had served. Some requests just before the restart are still missed, because nobody read them.
@end

## Turning numbers into a page

An **alert rule** is a query run on a schedule, with a condition: "free disk below 10%". If one bad reading pages someone, people learn to ignore pages. So a rule also says how long the condition must hold before the alert **fires**. Prometheus calls this setting `for`.

@code py An alert with a hold period
`alert(samples, limit, hold)` gets `(time, value)` pairs in order. Return the list of times at which the alert **starts** firing. It fires when the value has stayed above `limit` for at least `hold` seconds without a break, and it can't start again until the value has come back to `limit` or below.
== starter
def alert(samples, limit, hold):
    return [t for t, v in samples if v > limit]
== solution
def alert(samples, limit, hold):
    fired, since, firing = [], None, False
    for t, v in samples:
        if v <= limit:
            since, firing = None, False
            continue
        if since is None:
            since = t
        if not firing and t - since >= hold:
            fired.append(t)
            firing = True
    return fired
== tests
check("held long enough", alert([(0, 95), (30, 96), (60, 97), (90, 98)], 90, 60), [60])
check("a blip is ignored", alert([(0, 95), (30, 40), (60, 95)], 90, 60), [])
check("a dip restarts the clock", alert([(0, 95), (30, 95), (60, 80), (90, 95), (120, 95), (150, 95)], 90, 60), [150])
check("twice, after recovering", alert([(0, 99), (10, 99), (20, 1), (30, 99), (40, 99), (50, 99)], 90, 10), [10, 40])
check("no hold", alert([(5, 100)], 90, 0), [5])
== wrong
def alert(samples, limit, hold):
    fired, bad, firing = [], 0, False
    last = None
    for t, v in samples:
        if v > limit and last is not None:
            bad += t - last
        if v <= limit:
            firing = False
        if v > limit and not firing and bad >= hold:
            fired.append(t)
            firing = True
        last = t
    return fired
== hint
Keep two things: since when the value has been too high, and whether the alert is already firing.
== hint
A value at or below the limit resets both.
== why
The hold trades speed for quiet: a `for` of 5 minutes means you hear about a real problem 5 minutes later. Silence needs its own rule. A dead server sends no values above any limit, so alert on **missing** data as well.
@end

## One reading, from disk to phone

@walk text web-17's disk fills up
== step
| row Path: web-17
| reading = disk_free_percent{server="web-17"} 8
The collector asks web-17 for its values and gets 8% free.
== step
| row Path: web-17 | collector | log
| ask: Which key should choose the partition? :: the series name and all its labels | the metric name alone | the minute of the reading
The collector appends the point to the log. The key is the whole series, so this series stays in order and different series spread out. The metric name alone would send all 10,000 disks to one partition, and the minute would send everything written now to one.
== step
| row Path: log | writer | time series store
A writer reads the partition and appends the point to that series, compressed. If the writer was down, it carries on from where it stopped.
== step
| row Path: rule evaluator | time series store
| state = pending since 03:10
The evaluator runs "free disk below 10%" every 30 seconds. It sees 8, and starts the hold of 2 minutes.
== step
| row Path: rule evaluator | notifier
| state = firing at 03:12
The condition held. The evaluator sends one alert to the notifier.
== step
| row Path: notifier | phone
| pages sent = 1
The notifier groups alerts, so forty full disks on one rack make one page, and sends it to the person on call. If nobody acknowledges it, it goes to the next person.
@end

@why Monitoring mustn't share the fate of what it watches
If your alerting runs in the same zone, on the same database, behind the same network as the product, one failure takes both, and the silence looks like a calm night. So run it apart, and watch the watcher. A common trick is an alert that **always fires** and is sent to a small outside service. That service pages you when the messages **stop**.

The cost is a second set of things to run.
@end

@open Present the whole design to Kestrel. Cover the parts, the path of a point, how you store and expire data, how alerts work, and what happens when a part of your own system fails.
== model
**Requirements:** collect about 1 million series, page within two minutes, keep two years of trends. Losing a few points is acceptable and silence isn't. **Numbers:** 100,000 points a second, about 12 GB a day after compression.

**Path:** collectors pull from every server on a list, short jobs push. Points go into a log partitioned by series. Writers store them by series in time order, delta encoded, each partition with a replica in a second zone. Raw data for 15 days, then 1-minute and 1-hour summaries with count, total and maximum.

**Alerts:** an evaluator runs rules over recent data with a hold period, including rules for missing data. A notifier groups, deduplicates and escalates.

**Failures:** if the store is slow, the log holds points, and alerts on stale data fire. The evaluator and notifier run twice, in two zones, and the notifier removes duplicates. An always-firing alert checked by an outside service covers the case where everything of ours is down.

**Weakest point:** a cardinality explosion from one team's new label. I'd limit series per source and alert when a source gets near its limit.
== rubric
- Gives points per second and storage per day
- Has a buffer between collection and storage, partitioned by series
- Says how old data is summarised or deleted
- Alerts have a hold period and cover missing data
- Says what notices a failure of the monitoring system itself
- Names a weakest point with a plan
@end

@deep Querying across partitions
"Total requests per second across all web servers" touches series on many partitions. The query goes to all of them, each sums its own series, and one machine adds the partial sums. This works for sums, counts and maximums, and for histogram bucket counts. An exact median can't be combined this way, which is one more reason to store buckets.

Dashboards that run the same heavy query again and again are often served by computing it on a schedule and storing the result as a new series.
@end

@ask
? Why not keep metrics in my ordinary database?
For a small service you can. At 100,000 inserts a second with an index to update each time, a general database spends far more disk and effort than a store that only appends compressed columns.
? How are metrics different from logs here?
A metric is a number you already decided to count, so it stays small however busy you are. A log is a record per event and grows with traffic.
? What happens when the log itself fails?
Collectors or agents hold recent readings in memory for a short while and resend them. After that, points are lost, which your first requirement allows, and an alert on missing data says so.
@end

@card What makes a new time series? :: A new name or any new combination of label values.
@card Why is a user id a bad label? :: Every user makes new series, and cost grows with the number of series.
@card How do you take the rate of a counter that restarted? :: A drop means a restart, so the increase for that step is the new value.
@card How do you know the monitoring itself is alive? :: An always-firing alert goes to an outside service, which pages when it stops arriving.
