---
title: Estimating, number by number
goal: Estimate traffic, storage, bandwidth, memory and money from stated assumptions.
min: 20
v: 2
needs: sys/method
---
Step 3 of a design asks how big the thing is. Someone says "a million requests a day", and everyone in the room nods as if they know whether that's a lot.

@pic Spread a million over one day
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="20" width="440" height="50" rx="8"/>
  <text x="230" y="51">1,000,000 requests</text>
  <rect class="main" x="10" y="90" width="440" height="50" rx="8"/>
  <text x="230" y="121">one day = 86,400 seconds</text>
  <text class="soft" x="230" y="164">how many land in each second?</text>
</svg>
== alt
A bar of one million requests above a bar of one day, which is 86,400 seconds.
@end

@quiz An app gets 1 million requests in a day, spread evenly. About how many arrive each second?
- About 12,000 | That would be about a thousand million requests a day. A lot of people guess this high, and then design a system a thousand times too big.
- About 700 | That's close to a million spread over 24 minutes.
+ About 12 | A day has 86,400 seconds, and 1,000,000 / 86,400 is 11.6.
- About 1 | That would be 86,400 requests a day.

@end

A million sounds large, and 12 a second is something one small server handles without noticing. Estimating catches this gap between how a number sounds and what it means.

## From users to requests a second

### Start from numbers you choose

An estimate starts from **assumptions**: how many people, how often each does something, how big each thing is. You choose them and say them out loud. Everything after that is multiplying and dividing.

@flow A rate, in three moves
== between Assumptions | Per day | Per second
== steps
1 > 2 users × actions each a day
2 > 3 divide by 86,400
3 . multiply by a peak factor
== note
The **peak factor** is how much busier the busiest time is than the average.
@end

@word assumption, assumptions :: A number you choose and say out loud so you can calculate with it, such as "each user views 50 photos a day".
@word ~peak factor, peak factors :: How many times busier the busiest time is than the average. 2 to 5 is a common assumption.

### Try the first move

@fill js Turn 30 million requests a day into a rate a second, then into a peak with a factor of 4.
== code
const perDay = 30_000_000;
const average = perDay [[/]] [[86_400||86400||(24 * 60 * 60)||(24 * 3600)]];
const peak = average [[*]] 4;
console.log(Math.round(average), Math.round(peak));
== output
347 1389
== why
30 million a day is about 350 a second on average and about 1,400 at the busiest.
@end

In your head, round the day to 100,000 seconds. You divide by a bigger number, so the answer comes out about 14% low: 300 and 1,200 here. You'd still pick the same design.

## The busy hour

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
show(plot(points=[(at, top)], lines=[(pts, "requests per second"), (avg, "average", "hi")], x="hour of day", y="req/s", box=box), vars(peak=top, factor=top / 100), note=f"The hour starting at {at}:00 takes 9% of the day: 777,600 requests in 3,600 seconds, or {top} a second. The **peak factor** here is {top / 100:.2f}. Servers must be sized for this hour, not for the average.")
@end

So the **peak** decides how many machines you need. It does **not** decide how much disk you need. A disk fills with everything that was stored, and a day's total is the same however it was spread.

@pic Which rate to use where
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="10" width="215" height="130" rx="10"/>
  <text class="big" x="117" y="42">average</text>
  <text x="117" y="80">what piles up</text>
  <text class="soft" x="117" y="112">disk, monthly bill</text>
  <rect class="main" x="235" y="10" width="215" height="130" rx="10"/>
  <text class="big" x="342" y="42">peak</text>
  <text x="342" y="80">what happens now</text>
  <text class="soft" x="342" y="112">servers, network links</text>
</svg>
== alt
Average is for things that pile up, such as disk and the monthly bill. Peak is for things that must keep up right now, such as servers and network links.
@end

## Disk, network and money

### Three more sums

@rule Sizes and rates
| What | How to work it out |
|---|---|
| storage | new items a day × bytes each × days kept × copies |
| bandwidth | replies a second × bytes each, then × 8 for bits |
| read to write ratio | reads a second ÷ writes a second |
@end

Sizes go by thousands: 1 KB is 1,000 bytes, then MB, GB, TB and PB, each 1,000 of the one before. **Bandwidth** is how many bytes a second go over the network.

@word bandwidth :: How much data goes over a network link each second.

### A photo app

The assumptions: 10 million daily users. Each views 50 photos and uploads 0.2 a day (one upload every five days). An upload is stored at 2 MB, and a view sends a smaller 200 KB copy.

@anatomy text One line of an estimate
10M users × 0.2 uploads × 2 MB = 4 TB a day
== part 10M users :: Who | An assumption.
== part 0.2 uploads :: How often | An assumption about each user.
== part 2 MB :: How big | An assumption about each item.
== part 4 TB a day :: Result | Keep the unit, so the next line can use it.
@end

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

@word egress :: Data leaving a cloud provider for the internet. You pay for each GB.

### Put a price on it

These are approximate list prices as of late 2026. Check your provider before you promise anyone a figure.

| Thing | About |
|---|---|
| one vCPU (one processor core you rent) | $25 a month |
| blob storage (files kept by name) | $0.02 per GB a month |
| data sent out to the internet | $0.10 per GB |

A year of photos, 1,460,000 GB, costs about $29,000 a month to keep. Sending the views costs about ten times that. So first make the replies smaller or serve them from somewhere cheaper.

Blob storage keeps several copies for you inside that price. A database that you run with two **replicas** (live copies on other machines) needs three times the disk, and you multiply that yourself.

@code js Back of the envelope
Write `estimate`. Return an object with peak views a second, peak uploads a second and new storage a year in **TB** (1 TB = 1,000,000 MB, 365 days), each rounded to a whole number. `views` and `uploads` are per user a day, `mb` is the size of one upload, and `peak` is the peak factor. Storage is before extra copies.
== starter
function estimate(users, views, uploads, mb, peak) {
  return { viewsPerSec: 0, uploadsPerSec: 0, tbPerYear: 0 };
}

console.log(estimate(10_000_000, 50, 0.2, 2, 3));
== solution
function estimate(users, views, uploads, mb, peak) {
  const day = 86_400;
  return {
    viewsPerSec: Math.round((users * views / day) * peak),
    uploadsPerSec: Math.round((users * uploads / day) * peak),
    tbPerYear: Math.round((users * uploads * mb * 365) / 1_000_000),
  };
}

console.log(estimate(10_000_000, 50, 0.2, 2, 3));
== tests
check("the photo app", estimate(10_000_000, 50, 0.2, 2, 3), { viewsPerSec: 17361, uploadsPerSec: 69, tbPerYear: 1460 });
check("a smaller one", estimate(86_400, 10, 1, 1, 1), { viewsPerSec: 10, uploadsPerSec: 1, tbPerYear: 32 });
check("the peak changes rates, not storage", estimate(86_400, 10, 1, 1, 5), { viewsPerSec: 50, uploadsPerSec: 5, tbPerYear: 32 });
== wrong
function estimate(users, views, uploads, mb, peak) {
  const day = 86_400;
  return {
    viewsPerSec: Math.round((users * views / day) * peak),
    uploadsPerSec: Math.round((users * uploads / day) * peak),
    tbPerYear: Math.round((users * uploads * peak * mb * 365) / 1_000_000),
  };
}
== hint
Work out the totals a day first: users × views and users × uploads.
== hint
A rate is a day's total divided by 86,400, then multiplied by the peak.
== hint
Storage is uploads a day × mb × 365, divided by 1,000,000. The peak isn't in it.
== why
17,000 views a second against 70 uploads, and over a thousand TB of files a year. You can already say that reads need copies close to users and that photos don't belong in the database.
@end

## What to keep in memory

### The popular few

Reading from memory is far faster than reading from disk. A **cache** is a smaller, faster copy of some of the data. You seldom need all of it, because a few items get most of the reads. Those are the **hot set**.

@pic A few items take most of the reads
<svg viewBox="0 0 460 190">
  <rect class="main" x="30" y="30" width="50" height="110" rx="4"/>
  <rect class="main" x="90" y="70" width="50" height="70" rx="4"/>
  <rect class="box" x="150" y="112" width="50" height="28" rx="4"/>
  <rect class="box" x="210" y="120" width="50" height="20" rx="4"/>
  <rect class="box" x="270" y="126" width="50" height="14" rx="4"/>
  <rect class="box" x="330" y="128" width="50" height="12" rx="4"/>
  <rect class="box" x="390" y="130" width="50" height="10" rx="4"/>
  <path d="M30 156h110"/>
  <text x="85" y="180">hot set</text>
  <text class="soft" x="290" y="180">everything else</text>
  <text class="soft" x="290" y="60">reads for each item</text>
</svg>
== alt
A row of bars showing reads for each item. The first two are very tall and are kept in memory. The other five are short.
@end

@word cache, caches :: A faster copy of some data, kept so that the slow place is asked less often.
@word hot set :: The most popular items, the ones worth keeping in memory.

@code js Size a cache from the hot set
`reads` lists how often each item was read today, in no particular order. Every item is `itemKb` KB. Return `[count, kb]`: how many of the most popular items you must keep to cover at least `share` of all reads, and their total size.
== starter
function hotSet(reads, itemKb, share) {
  return [reads.length, reads.length * itemKb];
}

console.log(hotSet([5, 900, 10, 60, 25], 200, 0.95));
== solution
function hotSet(reads, itemKb, share) {
  const need = reads.reduce((sum, r) => sum + r, 0) * share;
  let covered = 0;
  let count = 0;
  for (const r of reads.toSorted((a, b) => b - a)) {
    if (covered >= need) break;
    covered += r;
    count += 1;
  }
  return [count, count * itemKb];
}

console.log(hotSet([5, 900, 10, 60, 25], 200, 0.95));
== tests
check("two items cover 95%", hotSet([5, 900, 10, 60, 25], 200, 0.95), [2, 400]);
check("half needs only one", hotSet([5, 900, 10, 60, 25], 200, 0.5), [1, 200]);
check("even interest needs most of them", hotSet([10, 10, 10, 10], 1, 0.75), [3, 3]);
check("everything", hotSet([3, 1, 2], 10, 1.0), [3, 30]);
== wrong
function hotSet(reads, itemKb, share) {
  const need = reads.reduce((sum, r) => sum + r, 0) * share;
  let covered = 0;
  let count = 0;
  for (const r of reads) {
    if (covered >= need) break;
    covered += r;
    count += 1;
  }
  return [count, count * itemKb];
}
== wrong
function hotSet(reads, itemKb, share) {
  const count = Math.floor(reads.length * share);
  return [count, count * itemKb];
}
== hint
Which items would you put in memory first?
== hint
Sort from most read to least. Add up reads until you reach the total × `share`, counting items as you go.
== why
With uneven interest, 2 of 5 items cover 95% of reads. With even interest you need nearly all of them, and a cache buys much less.
@end

## How many at once

### Little's law

Some limits are about how many things are **happening at once**: open connections, requests held in memory. If 2,000 requests arrive each second and each takes 0.2 s, then those from the last 0.2 s are still in progress.

@pic 2,000 a second, each staying 0.2 seconds
<svg viewBox="0 0 460 170">
  <path d="M10 80h80"/>
  <path class="solid" d="M90 72l12 8-12 8z"/>
  <text x="54" y="56">2,000 /s</text>
  <rect class="main" x="115" y="30" width="230" height="100" rx="10"/>
  <text class="big" x="230" y="76">400 inside</text>
  <text class="soft" x="230" y="106">each for 0.2 s</text>
  <path d="M345 80h80"/>
  <path class="solid" d="M425 72l12 8-12 8z"/>
  <text x="400" y="56">2,000 /s</text>
  <text class="soft" x="230" y="160">2,000 × 0.2 = 400</text>
</svg>
== alt
Requests come in at 2,000 a second and leave at the same rate. Because each stays 0.2 seconds, 400 are inside at any moment.
@end

That is **Little's law**: items in flight = arrival rate × time each one spends. It holds for long-run averages, while work isn't piling up.

Look what a slowdown does. If those requests start taking 2 s, you need room for 4,000, with no extra traffic at all.

A server keeps a **pool**, a fixed set of open database connections that requests borrow and give back. Little's law says how big it must be.

@code js Size a connection pool
Return how many connections the pool needs, given `rps` requests a second, `queries` per request run one after another, `queryMs` for each, and a `target` share of the pool that may be busy on average. Round up, with `Math.ceil`.
== starter
function poolSize(rps, queries, queryMs, target) {
  return 0;
}

console.log(poolSize(2000, 3, 5, 0.75));
== solution
function poolSize(rps, queries, queryMs, target) {
  const busy = (rps * queries * queryMs) / 1000;
  return Math.ceil(busy / target);
}

console.log(poolSize(2000, 3, 5, 0.75));
== tests
check("30 busy on average, 40 in the pool", poolSize(2000, 3, 5, 0.75), 40);
check("slow queries need far more", poolSize(2000, 3, 50, 0.75), 400);
check("rounds up", poolSize(100, 1, 25, 0.8), 4);
== wrong
function poolSize(rps, queries, queryMs, target) {
  return Math.round((rps * queries * queryMs) / 1000 / target);
}
== wrong
function poolSize(rps, queries, queryMs, target) {
  return Math.ceil(((rps * queries * queryMs) / 1000) * target);
}
== hint
First the arrival rate of queries: requests a second × queries each.
== hint
Multiply by the time in **seconds** to get connections busy on average.
== hint
If 30 are busy and that should be 75% of the pool, the pool is 30 / 0.75.
== why
6,000 queries a second, each holding a connection for 0.005 s, keep 30 busy. The spare quarter is for bursts. Make queries ten times slower and you need ten times the connections, which is how one slow query can use up a pool.
@end

## What the numbers tell you

### Round hard, then conclude

The aim is to tell designs apart. A factor of 2 rarely changes which design you pick, and a factor of 100 always does. Write "about 6,000 a second", never "5,787.04".

@pic A number is only useful if it decides something
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="200" height="50" rx="8"/>
  <text x="110" y="51">40 GB after 5 years</text>
  <rect class="box" x="10" y="90" width="200" height="50" rx="8"/>
  <text x="110" y="121">5 writes a second</text>
  <path d="M210 45h32l20 30M210 115h32l20-30M262 80h12"/>
  <path class="solid" d="M274 72l12 8-12 8z"/>
  <rect class="main" x="290" y="45" width="160" height="70" rx="10"/>
  <text x="370" y="76">one database</text>
  <text x="370" y="99">is enough</text>
</svg>
== alt
Two numbers, 40 GB after five years and 5 writes a second, lead to one conclusion: one database is enough.
@end

@quiz Your estimate says: 2,000 reads a second at peak, 5 writes a second, 40 GB of data after five years. Which conclusion follows?
- The data must be split across several database machines | 40 GB fits on one disk many times over, and even in the memory of one large machine.
+ One database can hold it, and the design effort belongs on serving reads | Right. Writes are tiny, the data is small, and reads are the only thing that may need copies or a cache.
- A queue is needed in front of the writes | 5 writes a second is very little. A queue would add delay and a part to run, for no requirement.
- Nothing follows until the figures are exact | If the real numbers are double these, every conclusion here still holds.

@end

### In an interview

The interviewer doesn't check your arithmetic to the digit. They listen for stated assumptions, rounded numbers, and one sentence that begins "so". "So reads dominate, and photos need their own store."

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
