---
title: Estimating, number by number
goal: Estimate traffic, storage, bandwidth, memory and money from stated assumptions.
min: 30
needs: sys/method
---
Step 3 of a design asks how big the thing is. Start with a guess.

@quiz An app gets 1 million requests in a day, spread evenly. About how many arrive each second?
- About 12,000 | That would be about a thousand million requests a day. A lot of people guess this high, and then design a system a thousand times too big.
- About 700 | That's close to a million spread over 24 minutes.
+ About 12 | A day has 86,400 seconds, and 1,000,000 / 86,400 is 11.6.
- About 1 | That would be 86,400 requests a day.

@end

A million sounds large, and 12 a second is something one small server handles without noticing. Estimation exists to catch this kind of gap between how a number sounds and what it means.

## Rates, sizes and a few rules

An estimate starts from **assumptions**, which are numbers you choose and say out loud: how many people, how often each does something, how big each thing is. Everything else is multiplication and division.

@rule The formulas
| What | How to work it out |
|---|---|
| average rate | actions per day / 86,400 |
| peak rate | average × a peak factor you state (2 to 5 is a common assumption) |
| read to write ratio | reads per second / writes per second |
| storage | new items per day × bytes each × days kept × copies, then add room for indexes |
| bandwidth | rate × size of each reply, and × 8 to turn bytes into bits |
| cache memory | number of popular items × size of each |
| things in flight | arrival rate × time each one spends (Little's law) |

Units go by thousands: 1 KB = 1,000 bytes, then MB, GB, TB, PB, each 1,000 of the one before.
@end

In your head, round the day to 100,000 seconds. Dividing by a bigger number gives a smaller rate, so this shortcut reads about 14% low. That's fine for deciding between designs, and you can use 86,400 when you have a calculator.

@fill py Turn requests per day into a rate, then into a peak with a factor of 4.
== code
per_day = 30_000_000
average = per_day [[/]] [[86_400||86400||(24 * 60 * 60)||(24 * 3600)]]
peak = average [[*]] 4
print(round(average), round(peak))
== output
347 1389
== why
30 million a day is about 350 a second on average and about 1,400 at the busiest. With the head shortcut you'd get 300 and 1,200, which would lead you to the same design.
@end

## Where the peak comes from

Traffic isn't flat. People sleep, and then they all look at their phones at lunch. Watch one day of an app that gets 8.64 million requests, chosen so that the average is exactly 100 a second.

@viz One day, hour by hour
Watch the gap between the flat average and the busiest hour.
== draw
share = [1, 1, 1, 1, 1, 2, 3, 4, 5, 5, 5, 6, 8, 6, 5, 4, 4, 5, 6, 8, 9, 6, 3, 1]
total = 8_640_000
rate = [round(total * s / sum(share) / 3600) for s in share]
pts = [(h, r) for h, r in enumerate(rate)]
avg = [(0, 100), (23, 100)]
box = (0, 23, 0, 250)
show(plot(lines=[(pts, "requests per second")], x="hour of day", y="req/s", box=box), note="Each point is the rate during one hour. The night is nearly empty.")
show(plot(lines=[(pts, "requests per second"), (avg, "average", "hi")], x="hour of day", y="req/s", box=box), vars(average=100), note="The average is 8,640,000 / 86,400 = 100 a second. The app spends much of the day above it.", ask=("The busiest hour takes 9 parts of the day's 100. About what rate is that?", ["about 216 a second", "about 100 a second", "about 900 a second"]))
top = max(rate); at = rate.index(top)
show(plot(points=[(at, top)], lines=[(pts, "requests per second"), (avg, "average", "hi")], x="hour of day", y="req/s", box=box), vars(peak=top, factor=top / 100), note=f"The hour starting at {at}:00 takes 9% of the day: 777,600 requests in 3,600 seconds, or {top} a second. The **peak factor** here is {top / 100:.2f}. Servers must be sized for this hour, because the average never knocks on the door.")
@end

So the peak decides how many machines you need. It does **not** decide how much disk you need: a disk fills with everything that was stored, and the total for a day is the same however it was spread. Storage uses the average, and anything that has to keep up right now uses the peak.

## A photo app, all the way through

The assumptions: 10 million daily users. Each views 50 photos and uploads 0.2 (one upload every five days). An upload is stored at 2 MB, and a view sends a smaller 200 KB version.

@walk text From assumptions to numbers that matter
== step
| views per day = 10M × 50 = 500M
| uploads per day = 10M × 0.2 = 2M
First turn "per user" into totals per day. Do this before any dividing, so each number still means something you can picture.
== step
| views per second = 500M / 86,400 ≈ 5,800
| at a 3x peak = ≈ 17,400
The average rate, then the peak with a factor of 3 that we chose.
== step
| uploads per second = 2M / 86,400 ≈ 23
| read : write = 250 : 1
Writes are rare. This ratio will decide more of the design than any other number here.
== step
| ask: How much new storage does a year of uploads need, before extra copies? :: about 1,460 TB | about 1.5 TB | about 4,400 TB
| new per day = 2M × 2 MB = 4 TB
| new per year = 4 TB × 365 = 1,460 TB
Storage uses the average day, with no peak factor. That's about 1.5 PB every year, which no single database is going to hold comfortably.
== step
| bandwidth = 5,800 × 200 KB ≈ 1.16 GB/s
| in bits = ≈ 9.3 Gbit/s
Network links are sold in **bits** per second, and files are measured in **bytes**. Forget the × 8 and you're eight times too small.
== step
| sent per month = 500M × 200 KB × 30 = 3 PB
| egress cost = 3,000,000 GB × $0.10 ≈ $300,000 a month
**Egress** is data leaving a cloud provider for the internet, and you pay for each GB. At about $0.10 a GB, sending the photos costs far more than anything else in this design.
@end

## Money, roughly

A design that costs more than it earns is wrong, so put a price on it. These are approximate list prices as of late 2026. Check your provider before you promise anyone a figure.

| Thing | About |
|---|---|
| one vCPU (one processor core you rent) | $25 a month |
| blob storage (files kept by name, such as S3) | $0.02 per GB a month |
| data sent out to the internet | $0.10 per GB |

A year of photos, 1,460,000 GB, costs about $29,000 a month to keep, and sending them costs ten times that. So the first thing to look at is making the replies smaller or serving them from somewhere cheaper, not saving disk.

Blob storage already keeps several copies for you inside that price. A database that you run with two replicas (live copies on other machines) needs three times the disk, and you must multiply that yourself.

@code py Back of the envelope
Write `estimate`. Return peak views per second, peak uploads per second, and new storage per year in **TB** (1 TB = 1,000,000 MB, 365 days), each rounded to a whole number. `views` and `uploads` are per user per day, `mb` is the size of one upload and `peak` is the peak factor. Storage is before extra copies.
== starter
def estimate(users, views, uploads, mb, peak):
    views_per_s = 0
    uploads_per_s = 0
    tb_per_year = 0
    return views_per_s, uploads_per_s, tb_per_year

print(estimate(10_000_000, 50, 0.2, 2, 3))
== solution
def estimate(users, views, uploads, mb, peak):
    day = 86_400
    views_per_s = round(users * views / day * peak)
    uploads_per_s = round(users * uploads / day * peak)
    tb_per_year = round(users * uploads * mb * 365 / 1_000_000)
    return views_per_s, uploads_per_s, tb_per_year

print(estimate(10_000_000, 50, 0.2, 2, 3))
== tests
check("the photo app", estimate(10_000_000, 50, 0.2, 2, 3), (17361, 69, 1460))
check("a smaller one", estimate(86_400, 10, 1, 1, 1), (10, 1, 32))
check("the peak changes rates, not storage", estimate(86_400, 10, 1, 1, 5), (50, 5, 32))
== wrong
def estimate(users, views, uploads, mb, peak):
    day = 86_400
    v = round(users * views / day * peak)
    u = round(users * uploads / day * peak)
    return v, u, round(users * uploads * peak * mb * 365 / 1_000_000)
== hint
Work out the totals per day first: users × views and users × uploads.
== hint
A rate is a per-day total divided by 86,400, then multiplied by the peak.
== hint
Storage is uploads per day × mb × 365, divided by 1,000,000. The peak isn't in it.
== why
The starter's three numbers are the whole point of step 3: 17,000 reads a second against 70 writes, and petabytes of files. You can already say that reads need copies close to users and that photos don't belong in the database.
@end

## How much fits in memory

Reading from memory is far faster than reading from disk, so it pays to keep popular things there. This is a **cache**: a smaller, faster copy of some of the data. You seldom need to hold everything, because interest is uneven and a few items get most of the reads.

To size it, decide what share of reads memory should answer, then count how many of the most popular items it takes to reach that share. Those items are the **hot set**.

@code py Size a cache from the hot set
`reads` lists how often each item was read today, in no particular order. Every item is `item_kb` KB. Return how many of the most popular items you must keep to cover at least `share` of all reads, and their total size in KB.
== starter
def hot_set(reads, item_kb, share):
    count = len(reads)
    return count, count * item_kb

print(hot_set([5, 900, 10, 60, 25], 200, 0.95))
== solution
def hot_set(reads, item_kb, share):
    need = sum(reads) * share
    covered = 0
    count = 0
    for r in sorted(reads, reverse=True):
        if covered >= need:
            break
        covered += r
        count += 1
    return count, count * item_kb

print(hot_set([5, 900, 10, 60, 25], 200, 0.95))
== tests
check("two items cover 95%", hot_set([5, 900, 10, 60, 25], 200, 0.95), (2, 400))
check("half needs only one", hot_set([5, 900, 10, 60, 25], 200, 0.5), (1, 200))
check("even interest needs most of them", hot_set([10, 10, 10, 10], 1, 0.75), (3, 3))
check("everything", hot_set([3, 1, 2], 10, 1.0), (3, 30))
== wrong
def hot_set(reads, item_kb, share):
    need = sum(reads) * share
    covered = count = 0
    for r in reads:
        if covered >= need: break
        covered += r; count += 1
    return count, count * item_kb
== wrong
def hot_set(reads, item_kb, share):
    count = int(len(reads) * share)
    return count, count * item_kb
== hint
Which items would you put in memory first?
== hint
Sort from most read to least. Add up reads until you reach `sum(reads) * share`, counting items as you go.
== why
With uneven interest, 2 of 5 items cover 95% of reads. With even interest you need nearly all of them, and a cache buys much less. Answering 95% of reads from memory is a different thing from keeping 95% of the items there.
@end

## Little's law

Some limits are about how many things are **happening at once**: open connections, busy threads, requests held in memory. If 2,000 requests arrive each second and each one takes 0.2 s, then at any moment the ones that arrived during the last 0.2 s are still in progress. That's 2,000 × 0.2 = 400.

This is **Little's law**: items in flight = arrival rate × time each spends. It holds for long-run averages, as long as work isn't piling up faster than it leaves. Notice what it says when something slows down: if those requests start taking 2 s, you need 4,000 places for them, with no extra traffic at all.

@code py Size a connection pool
A server keeps a **pool**, a fixed set of open database connections that requests borrow. Return how many it needs, given `rps` requests per second, `queries` per request run one after another, `query_ms` for each, and a `target` share of the pool that may be busy on average. Round up.
== starter
import math

def pool_size(rps, queries, query_ms, target):
    return 0

print(pool_size(2000, 3, 5, 0.75))
== solution
import math

def pool_size(rps, queries, query_ms, target):
    busy = rps * queries * query_ms / 1000
    return math.ceil(busy / target)

print(pool_size(2000, 3, 5, 0.75))
== tests
check("30 busy on average, 40 in the pool", pool_size(2000, 3, 5, 0.75), 40)
check("slow queries need far more", pool_size(2000, 3, 50, 0.75), 400)
check("rounds up", pool_size(100, 1, 25, 0.8), 4)
== wrong
def pool_size(rps, queries, query_ms, target):
    return round(rps * queries * query_ms / 1000 / target)
== wrong
import math
def pool_size(rps, queries, query_ms, target):
    return math.ceil(rps * queries * query_ms / 1000 * target)
== hint
First the arrival rate of queries: requests per second × queries each.
== hint
Multiply by the time in **seconds** to get connections busy on average.
== hint
If 30 are busy and that should be 75% of the pool, the pool is 30 / 0.75.
== why
2,000 requests make 6,000 queries a second, each holding a connection for 0.005 s, so 30 are busy on average. The spare quarter is for bursts. Make queries ten times slower and you need ten times the connections, which is how one slow query can exhaust a pool.
@end

## How exact to be

The aim is to tell designs apart. A factor of 2 rarely changes which design you pick, and a factor of 100 always does. Write "about 6,000 a second", never "5,787.04": the extra digits come from assumptions you made up.

@quiz Your estimate says: 2,000 reads a second at peak, 5 writes a second, 40 GB of data after five years. Which conclusion follows?
- The data must be split across several database machines | 40 GB fits on one disk many times over, and even in the memory of one large machine.
+ One database can hold it, and the design effort belongs on serving reads | Right. Writes are tiny, the data is small, and reads are the only thing that may need copies or a cache.
- A queue is needed in front of the writes | 5 writes a second is very little. A queue would add delay and a part to run, for no requirement.
- Nothing follows until the figures are exact | If the real numbers are double these, every conclusion here still holds.

@end

@open Estimate a chat app for 5 million daily users. Choose your own assumptions, write each one down, and work out messages per second (average and peak), storage for a year, and how many connections are open at the busiest time. Then say what the numbers tell you.
== model
**Assumptions:** 40 messages sent per user per day, 200 bytes stored each (text and metadata), kept forever, 3 copies, peak factor 3, and at the busiest time 20% of daily users are connected.

**Messages:** 200M a day, about 2,300 a second, about 7,000 at peak.

**Storage:** 200M × 200 B = 40 GB a day, about 15 TB a year, about 44 TB with 3 copies, before indexes.

**Connections:** 1 million open at once.

**What it says:** the writes are steady and too many to be casual about, storage grows past one comfortable database within a year or so, and holding a million open connections needs a fleet of servers built for that, even though the bandwidth is small.
== rubric
- States each assumption as a number before using it
- Divides by about 86,400 for the average and states a peak factor
- Storage uses the average, and counts copies
- Treats open connections as separate from messages per second
- Rounds the results and draws at least one design conclusion
@end

@ask
? What if my assumptions are badly wrong?
That's why you write them down. Someone who knows better can correct one line, and you redo the arithmetic. Try the worst believable value too, and see whether the design would change.
? Should I memorise the prices?
Remember their order: sending data out costs much more per GB than keeping it for a month. Look up the figures when the decision depends on them.
? Which peak factor should I pick?
Measure it if the system exists. Otherwise 3 is a reasonable guess for an app with users in one region. A ticket sale or a football final can be far above 5, and then you describe that event by itself.
@end

@card One million requests a day is about how many per second? :: About 12. A day has 86,400 seconds.
@card Which rate sizes servers, and which sizes storage? :: Servers and links are sized by the peak. Storage grows with the average, because it keeps the total.
@card What is Little's law? :: Items in flight = arrival rate × time each spends. 2,000 a second × 0.2 s is 400 at once.
