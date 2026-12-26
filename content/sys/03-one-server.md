---
title: One machine and its limits
goal: Predict which resource a single server runs out of first, and what waiting does to latency.
min: 20
v: 2
needs: sys/estimation
---
Your app runs on one **server**, one computer, with the database on it or next to it. Traffic is growing. Before you add a second machine, you need to know what the first one can do and how it fails.

@pic One machine, five things that can run out
<svg viewBox="0 0 460 244">
  <rect class="box" x="10" y="10" width="440" height="224" rx="12"/>
  <text class="soft" x="230" y="38">one server</text>
  <rect class="main" x="30" y="56" width="190" height="50" rx="8"/>
  <text x="125" y="87">CPU</text>
  <rect class="main" x="240" y="56" width="190" height="50" rx="8"/>
  <text x="335" y="87">memory</text>
  <rect class="main" x="30" y="116" width="190" height="50" rx="8"/>
  <text x="125" y="147">disk</text>
  <rect class="main" x="240" y="116" width="190" height="50" rx="8"/>
  <text x="335" y="147">network</text>
  <rect class="mark" x="30" y="176" width="400" height="44" rx="8"/>
  <text x="230" y="204">connections, threads, open files</text>
</svg>
== alt
A server holding CPU, memory, disk, network, and a set of limited things: connections, threads and open files.
@end

@quiz Traffic doubles and some requests start failing. What do you want to know first?
+ Which of these is full | Right. The fix depends on it. More processor doesn't help a full disk.
- How much a second server costs | That may come later. It isn't yet known that a second one would help.
- Which language the server is written in | A rewrite is months of work, and nothing says the code is the limit.

@end

## What can run out

@rule The resources of one machine
| Resource | What it is | It runs out when |
|---|---|---|
| CPU | the cores that run your code | requests need more computing than the cores can do |
| memory | fast storage, lost on restart | too much is held at once, and the system slows or kills a process |
| disk | storage that survives restarts | it is full, or can't read and write fast enough |
| network | the link in and out | the bytes a second exceed the link |
| limited handles | connections, threads, open files | a fixed number is used up, even while the rest sit idle |
@end

The first one to reach its limit sets what the whole machine can do. The others don't help.

A **thread** is one line of work inside a program. An open file or network connection uses a number called a **file descriptor**, and the operating system allows each process only so many.

@word thread, threads :: One line of work inside a program. A process has one or more.
@word file descriptor, file descriptors :: The number a process gets for each open file or network connection. There's a limit to how many it may hold.

@pic A full limit with an idle processor
<svg viewBox="0 0 460 170">
  <text class="start" x="10" y="42">CPU</text>
  <rect class="box" x="150" y="22" width="300" height="30" rx="6"/>
  <rect class="good" x="150" y="22" width="30" height="30" rx="6"/>
  <text class="start" x="10" y="92">memory</text>
  <rect class="box" x="150" y="72" width="300" height="30" rx="6"/>
  <rect class="good" x="150" y="72" width="90" height="30" rx="6"/>
  <text class="start" x="10" y="142">connections</text>
  <rect class="bad" x="150" y="122" width="300" height="30" rx="6"/>
  <text x="300" y="143">20 of 20 in use</text>
</svg>
== alt
Three meters. CPU is nearly empty, memory is under a third, and database connections are completely full.
== note
The 21st request waits, although the machine is doing almost nothing.
@end

@sort Which resource runs out first?
== buckets
CPU
Memory
Network
Limited handles
== items
1 A server resizes every uploaded photo while the user waits | Resizing is pure calculation on millions of pixels.
4 Each request holds one of 20 database connections while it waits 2 s for a payment company | The 21st request waits for a connection, although the machine is doing almost nothing.
3 A server sends a 500 MB video file to many people at once | It only copies bytes from disk to the link, and the link fills first.
2 A report loads ten million rows into a list before adding them up | All the rows are held at once. Adding them as they arrive would need almost none.
4 A chat server with 200,000 silent connections refuses the next one with "too many open files" | Each connection takes a file descriptor, and the limit is reached while the CPU is idle.
== why
Two of these fail with an idle processor. When someone says "the server is at 30% CPU, so it has room", they've looked at one row of the table.
@end

## How long things take

### Two different questions

**Latency** is how long one operation takes. **Throughput** is how many finish each second. A server can finish 1,000 requests a second while each takes half a second, because it works on 500 at once.

@word throughput :: How many operations finish each second.

### The numbers to know

These are orders of magnitude, rounded. A **zone** is a data centre, or a group of them close together. An **SSD** is a disk with no moving parts, and a spinning disk has to move a reading head to the right spot, which is a **seek**.

| Operation | About |
|---|---|
| read from memory | 100 ns |
| round trip inside one zone | 0.1 ms |
| random read from an SSD | 0.1 ms |
| round trip to another zone nearby | 0.5 ms |
| a simple database query | 0.5 ms |
| seek on a spinning disk | 10 ms |
| read from blob storage (files over the network) | 50 to 100 ms |
| round trip to another continent | 100 to 180 ms |

@pic Each step here is 10 times the one before
<svg viewBox="0 0 460 120">
  <path d="M20 60h420"/>
  <path d="M20 52v16M90 52v16M160 52v16M230 52v16M300 52v16M370 52v16M440 52v16"/>
  <text class="soft" x="34" y="90">100 ns</text>
  <text class="soft" x="160" y="90">10 µs</text>
  <text class="soft" x="300" y="90">1 ms</text>
  <text class="soft" x="430" y="90">100 ms</text>
  <circle class="solid" cx="20" cy="60" r="7"/>
  <circle class="solid" cx="230" cy="60" r="7"/>
  <circle class="solid" cx="370" cy="60" r="7"/>
  <circle class="solid" cx="440" cy="60" r="7"/>
  <text class="start" x="10" y="30">memory</text>
  <text x="230" y="30">SSD</text>
  <text x="362" y="30">seek</text>
  <text class="end" x="452" y="112">ocean</text>
</svg>
== alt
A scale where each tick is ten times the one before. Memory sits at 100 nanoseconds, an SSD read at 100 microseconds, a disk seek at 10 milliseconds and an ocean round trip at about 100 milliseconds.
@end

A **ns** is a millionth of a **ms**. Money can't fix the last row. A signal in a cable takes time to cross an ocean, so you move the data closer to the reader or make fewer trips.

@quiz Which list goes from fastest to slowest?
+ memory read, SSD read, database query, disk seek, round trip to another continent | Right. Roughly 100 ns, 0.1 ms, 0.5 ms, 10 ms and 150 ms. Each step is several times to many times the one before.
- memory read, disk seek, SSD read, database query, round trip to another continent | A seek on a spinning disk is about 100 times slower than a random read on an SSD.
- memory read, SSD read, round trip to another continent, disk seek, database query | Distance puts the ocean crossing far behind the others.
- SSD read, memory read, database query, disk seek, round trip to another continent | Memory is about a thousand times faster than an SSD.

@end

### Order matters

One request often needs several queries, and you choose whether they wait for each other.

@viz Three queries, one after another or together
A bar is time spent waiting or working, in milliseconds.
== draw
q = [("user", 20), ("orders", 30), ("offers", 50)]
t, seq = 5, [(0, 5, "code")]
for name, d in q:
    seq.append((t, t + d, name))
    t += d
show(spans(seq, name="one after another"), vars(total=t), note=f"Each query starts when the one before has returned, so the times add up: 5 + 20 + 30 + 50 = **{t} ms**.", ask=("If the three queries don't need each other's results, how long can this take?", ["55 ms", "35 ms", "105 ms"]))
par = [(0, 5, "code")] + [(5, 5 + d, name) for name, d in q]
end = max(b for _, b, _ in par)
show(spans(par, name="together"), vars(total=end), note=f"All three are sent at once. The request waits for the slowest one, so it takes 5 + 50 = **{end} ms**. The database does the same work, sooner.")
@end

This only works when no query needs another's answer. If the second uses an id that the first returns, it has to wait.

## The slow ones

### Averages hide them

Response times aren't all alike. Sort them to describe them. The **p50**, or median, is the time that half the requests are at or below. The **p99** is the time that 99 out of 100 are at or below.

@pic A hundred requests, sorted by time
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="80" width="420" height="20"/>
  <rect class="bad" x="430" y="20" width="20" height="80"/>
  <path class="open dash" d="M220 56v56"/>
  <text x="220" y="45">p50: 20 ms</text>
  <text class="soft" x="220" y="132">half are at or below</text>
  <text class="end" x="420" y="45">2 slow: 900 ms</text>
</svg>
== alt
A long low bar of fast requests and a thin tall bar of two slow ones at the right end. The p50 is in the middle at 20 milliseconds.
@end

@word p50, median :: The time that half of all requests are at or below.
@word p99 :: The time that 99 requests out of 100 are at or below. 1 in 100 is slower.

To read a percentile from a list here: sort it, and take position `Math.ceil(count × p / 100)`, counting from 1. In the code, `Array(98).fill(20)` makes a list of 98 numbers that are all 20.

@predict js What are the average, the p50 and the p99?
const times = [...Array(98).fill(20), 900, 900];

function percentile(values, p) {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.ceil((sorted.length * p) / 100) - 1];
}

const total = times.reduce((sum, t) => sum + t, 0);
console.log(total / times.length);
console.log(percentile(times, 50));
console.log(percentile(times, 99));
== options
37.6\n20\n900
460\n460\n900
37.6\n37.6\n900
37.6\n20\n20
== output
37.6
20
900
== why
The average, 37.6 ms, describes no request at all: 98 took 20 ms and 2 took 900 ms. The p50 shows the typical case and the p99 the bad one. Set targets on percentiles.
== step 8 9
| out: 37.6
98 × 20 is 1,960, plus 1,800 is 3,760, divided by 100.
== step 10
| out: 20
Position 50 of the sorted list is still in the run of 20s.
== step 11
| out: 900
Position 99 is the first of the two slow ones.
@end

### Why one in a hundred matters

A page often makes many calls. If each call is slow one time in 100, the chance that all 50 calls on a page avoid it is 0.99 to the power 50.

@code js The chance a page hits a slow call
`slowChance(p, calls)` returns the probability that at least one of `calls` independent calls is slow, when each is slow with probability `p`. `callsFor(p, target)` returns the smallest number of calls for which that probability reaches `target`.
== starter
function slowChance(p, calls) {
  return p * calls;
}

function callsFor(p, target) {
  return 0;
}

console.log(slowChance(0.01, 50).toFixed(3));
console.log(callsFor(0.01, 0.5));
== solution
function slowChance(p, calls) {
  return 1 - (1 - p) ** calls;
}

function callsFor(p, target) {
  let calls = 1;
  while (slowChance(p, calls) < target) calls += 1;
  return calls;
}

console.log(slowChance(0.01, 50).toFixed(3));
console.log(callsFor(0.01, 0.5));
== tests
check("50 calls", slowChance(0.01, 50).toFixed(3), "0.395");
check("one call", slowChance(0.01, 1).toFixed(3), "0.010");
check("never more than certain", slowChance(0.01, 500) <= 1, true);
check("half of all pages", callsFor(0.01, 0.5), 69);
check("a rarer slowness", callsFor(0.001, 0.5), 693);
== wrong
function slowChance(p, calls) {
  return Math.min(1, p * calls);
}
function callsFor(p, target) {
  let calls = 1;
  while (slowChance(p, calls) < target) calls += 1;
  return calls;
}
== hint
It's easier to work out the chance that **no** call is slow, then subtract from 1.
== hint
One call is fine with probability `1 - p`. All of them are fine with `(1 - p) ** calls`.
== why
With 50 calls, about 39% of page loads meet at least one "1 in 100" delay. What is rare for one call is common for a page, which is why large systems care about p99.
@end

## Waiting in line

### A queue forms

A server takes time to serve a request, the **service time**. The share of time it is busy is its **utilisation**. A request that arrives while it's busy waits in a **queue**.

@pic One server, one queue
<svg viewBox="0 0 460 130">
  <text class="soft" x="40" y="30">arrive</text>
  <path d="M10 65h40"/>
  <path class="solid" d="M50 57l12 8-12 8z"/>
  <rect class="box" x="80" y="40" width="50" height="50" rx="6"/>
  <rect class="box" x="140" y="40" width="50" height="50" rx="6"/>
  <rect class="box" x="200" y="40" width="50" height="50" rx="6"/>
  <text x="165" y="120">waiting</text>
  <path d="M258 65h30"/>
  <path class="solid" d="M288 57l12 8-12 8z"/>
  <rect class="main" x="310" y="30" width="140" height="70" rx="10"/>
  <text x="380" y="71">being served</text>
  <text class="soft" x="380" y="120">10 ms each</text>
</svg>
== alt
Requests arrive from the left and wait in a row of boxes until the server, which takes 10 milliseconds each, is free.
@end

@word utilisation :: The share of the time something is busy. A server at 80% utilisation is working 8 seconds out of every 10.

### Watch it happen

@code js Simulate a queue
`waits(arrivals, service)` gets each request's arrival time (in order) and how long it needs. One request is served at a time, first come first served. Return how long each one **waits** before it starts. The lines below your function make random traffic and print the average response time at four loads.
== starter
function waits(arrivals, service) {
  return arrivals.map(() => 0);
}

let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const around = (mean) => -Math.log(random()) * mean; // random, `mean` on average

for (const load of [0.5, 0.8, 0.9, 0.95]) {
  let t = 0;
  const arrivals = [];
  const service = [];
  for (let i = 0; i < 20_000; i++) {
    t += around(10 / load);
    arrivals.push(t);
    service.push(around(10)); // 10 ms on average
  }
  const all = [...waits(arrivals, service), ...service];
  const total = all.reduce((sum, ms) => sum + ms, 0);
  console.log(load, Math.round(total / arrivals.length), "ms");
}
== solution
function waits(arrivals, service) {
  let freeAt = 0;
  return arrivals.map((arrived, i) => {
    const start = Math.max(arrived, freeAt);
    freeAt = start + service[i];
    return start - arrived;
  });
}

let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const around = (mean) => -Math.log(random()) * mean; // random, `mean` on average

for (const load of [0.5, 0.8, 0.9, 0.95]) {
  let t = 0;
  const arrivals = [];
  const service = [];
  for (let i = 0; i < 20_000; i++) {
    t += around(10 / load);
    arrivals.push(t);
    service.push(around(10)); // 10 ms on average
  }
  const all = [...waits(arrivals, service), ...service];
  const total = all.reduce((sum, ms) => sum + ms, 0);
  console.log(load, Math.round(total / arrivals.length), "ms");
}
== tests
check("far apart, nobody waits", waits([0, 100, 200], [10, 10, 10]), [0, 0, 0]);
check("all at once", waits([0, 0, 0], [10, 10, 10]), [0, 10, 20]);
check("a burst, then a gap", waits([0, 2, 4, 50], [10, 10, 10, 10]), [0, 8, 16, 0]);
check("idle first, then two close together", waits([100, 101], [10, 10]), [0, 9]);
== wrong
function waits(arrivals, service) {
  let freeAt = 0;
  return arrivals.map((arrived, i) => {
    const wait = Math.max(0, freeAt - arrived);
    freeAt += service[i];
    return wait;
  });
}
== hint
Keep one number: the time at which the server is next free.
== hint
A request starts at whichever is later, its arrival or that time. Then the server is busy until the start plus its service time.
== why
Each run does the same 10 ms of real work per request, and the total climbs steeply as the load nears 1. Requests arrive in bunches, and a busy server has little spare time to work a bunch off.
@end

### The formula

For the case you just simulated (one server, random arrivals, random service times) there's a formula. Queueing theory calls it M/M/1.

```math
\text{response time} = \frac{\text{service time}}{1 - \text{utilisation}}
```

`1 - utilisation` is the spare share of the server. Halve the spare share and the response time doubles.

@viz Response time against load
Service time is 10 ms throughout.
== draw
curve = [(u / 100, 10 / (1 - u / 100)) for u in range(0, 96)]
box = (0, 1, 0, 210)
def at(u, note):
    show(plot(points=[(u, 10 / (1 - u))], lines=[(curve, "response time, ms")], x="utilisation", y="ms", box=box), vars(utilisation=u, spare=round(1 - u, 2), response_ms=round(10 / (1 - u))), note=note)
at(0.0, "An idle server: the response time is the 10 ms of work.")
at(0.5, "Half busy. 10 / 0.5 = 20 ms, so on average a request waits as long as it's served.")
at(0.8, "10 / 0.2 = 50 ms.")
at(0.9, "10 / 0.1 = 100 ms. Ten times the idle figure.")
at(0.95, "10 / 0.05 = 200 ms. The last 5% of load doubled the response time.")
@end

Real servers have several cores and hold up somewhat longer, but the bend is still there. So aim for roughly 60 to 70% at peak. A server at 95% looks efficient on a bill and is one small burst from seconds of waiting.

## What to do about it

### In this order

@pic Try the cheap moves first
<svg viewBox="0 0 460 270">
  <rect class="main" x="10" y="10" width="440" height="42" rx="8"/>
  <text x="230" y="37">1. measure which resource is full</text>
  <rect class="box" x="10" y="62" width="440" height="42" rx="8"/>
  <text x="230" y="89">2. remove work nobody needs</text>
  <rect class="box" x="10" y="114" width="440" height="42" rx="8"/>
  <text x="230" y="141">3. make the work cheaper</text>
  <rect class="box" x="10" y="166" width="440" height="42" rx="8"/>
  <text x="230" y="193">4. buy a bigger machine</text>
  <rect class="box" x="10" y="218" width="440" height="42" rx="8"/>
  <text x="230" y="245">5. add more machines</text>
</svg>
== alt
Five steps from top to bottom: measure, remove work, make work cheaper, bigger machine, more machines.
@end

Making work cheaper can be an **index** on a table, or running queries together. Each step down costs more and stays with you longer.

More machines add a network between parts that used to share memory, with new ways to fail. A bigger machine needs no code change, but it has a largest size, and it is still **one** machine. When it dies, everything stops.

@quiz An interviewer says: "The server is at 30% CPU, so it has room for three times the traffic." What do you answer?
- Yes, it has about 70% spare | Only the CPU does. Another resource may be full already.
+ CPU is one limit. I'd check connections, memory, disk and network before I promise that | Right. The first limit reached sets what the machine can do.
- No, CPU should never pass 30% | There's no such rule. The trouble starts much closer to full.
- Add a second server to be safe | You haven't found what's full yet, and the second server may hit the same database limit.

@end

@open A server answers slowly, and its CPU is at 30%. Name three other limits that could be the cause, and say how you'd check each.
== model
**Database connections or worker threads:** all in use, so requests wait for one. Check how many are busy and how long requests wait to get one.

**Waiting on something else:** a slow query or another company's API. Time each step of a request, and look at the p99 of each.

**Memory:** nearly full, so the system moves memory out to disk (swapping) or the program pauses often to clean up. Check memory use, swap activity and pause times.

**Disk:** too many reads or writes per second for the device. Check the disk's busy share and queue.

**Network:** the link is full, or there are too many open files. Check bytes per second and the descriptor count against its limit.
== rubric
- Names at least one limit on a fixed count (connections, threads, files)
- Considers waiting on a database or another service
- Names memory, disk or network
- Gives something to measure for each, before changing anything
@end

@ask
? Does a faster server always mean more throughput?
Only if the server was the limit. If requests spend their time waiting for a database, a faster processor changes little.
? Why is the p99 slow if the code is the same?
The request may have waited behind others, met a pause while memory was cleaned up, read data that wasn't in memory, or lost a network packet that had to be sent again.
? Can I average the p99 of two servers?
No. A percentile can't be averaged, because it throws away how many requests sat where. Combine the raw times or counts, then take the percentile.
@end

@card Response time in the simple queue model? :: Service time / (1 − utilisation): 2 times at 50%, 10 times at 90%, 20 times at 95%.
@card Why can a page be slow often when each call is rarely slow? :: With 50 calls, the chance of at least one slowest-1% call is 1 − 0.99^50, about 39%.
@card Why doesn't a bigger machine improve availability? :: It's still one machine. When it fails, nothing is left to answer.
