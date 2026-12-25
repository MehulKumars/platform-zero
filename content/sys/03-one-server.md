---
title: One machine and its limits
goal: Predict which resource a single server runs out of first, and what waiting does to latency.
min: 28
needs: sys/estimation
---
Most systems start as one **server**, a computer that answers requests, with the database on it or next to it. Before you add a second one, you need to know what the first can do and how it fails.

## What can run out

@rule The resources of one machine
| Resource | What it is | It runs out when |
|---|---|---|
| CPU | the cores that execute your code | requests compute more than the cores can do |
| memory | fast storage that is lost on restart | too much is held at once, and the system slows or kills a process |
| disk | storage that survives restarts | it is full, or it can't read and write fast enough |
| network | the link in and out | the bytes per second exceed the link |
| limited handles | connections, threads, open files | a fixed count is used up, even while the rest sit idle |

The first one to reach its limit sets what the whole machine can do. The others don't help.
@end

A **thread** is one line of work inside a program. An open file or network connection uses a number called a **file descriptor**, and the operating system allows each process only so many.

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

**Latency** is how long one operation takes. **Throughput** is how many finish per second. They're different: a server can finish 1,000 requests a second while each takes half a second, because it works on 500 at once.

These are orders of magnitude, rounded. Learn which is bigger and by how much.

| Operation | About |
|---|---|
| read from memory | 100 ns |
| round trip to a machine in the same zone (the same data centre) | 0.1 ms |
| random read from an SSD (a disk with no moving parts) | 0.1 ms |
| round trip to another zone nearby | 0.5 ms |
| a simple database query | 0.5 ms |
| seek on a spinning disk (moving the reading head) | 10 ms |
| read from blob storage (a file service over the network) | 50 to 100 ms |
| round trip to another continent | 100 to 180 ms |

A **ns** is a millionth of a **ms**, so a memory read is a thousand times quicker than a trip across one data centre. The last row can't be fixed with money. A signal in a cable takes time to cross an ocean, so you can only move the data closer to the reader or make fewer trips.

@quiz Which list goes from fastest to slowest?
+ memory read, SSD read, database query, disk seek, round trip to another continent | Right. Roughly 100 ns, 0.1 ms, 0.5 ms, 10 ms and 150 ms. Each step is several times to many times the one before.
- memory read, disk seek, SSD read, database query, round trip to another continent | A seek on a spinning disk is about 100 times slower than a random read on an SSD.
- memory read, SSD read, round trip to another continent, disk seek, database query | Distance puts the ocean crossing far behind the others.
- SSD read, memory read, database query, disk seek, round trip to another continent | Memory is about a thousand times faster than an SSD.

@end

Because of these gaps, **order** matters. A request often needs several queries, and you choose whether they wait for each other.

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

This only works when no query needs another's answer. If the second query uses the id that the first one returns, it has to wait.

## The average hides the slow ones

Response times aren't all alike. To describe them, sort them. The **p50** (or median) is the time that half the requests are at or below. The **p99** is the time that 99 out of 100 are at or below, so 1 in 100 is slower.

The rule used here to read a percentile from a list: sort it, take position `ceil(p × count)` counting from 1. `ceil` means round up.

@predict py What are the mean, the p50 and the p99?
import math
times = [20] * 98 + [900, 900]

def percentile(values, p):
    ordered = sorted(values)
    return ordered[math.ceil(len(ordered) * p / 100) - 1]

print(sum(times) / len(times))
print(percentile(times, 50))
print(percentile(times, 99))
== options
37.6\n20\n900
460.0\n460.0\n900
37.6\n37.6\n900
37.6\n20\n20
== output
37.6
20
900
== why
The mean, 37.6 ms, describes no request at all: 98 took 20 ms and 2 took 900 ms. The p50 shows the typical case and the p99 shows the bad one. You need both, and you should set targets on percentiles.
== step 8
| out: 37.6
98 × 20 is 1,960, plus 1,800 is 3,760, divided by 100.
== step 9
| out: 20
Position 50 of the sorted list is still in the run of 20s.
== step 10
| out: 900
Position 99 is the first of the two slow ones.
@end

A page often makes many calls: to images, services, queries. If each call is slower than its p99 one time in 100, the chance that all 50 calls on a page avoid that is 0.99 to the power 50.

@code py The chance a page hits a slow call
`slow_chance(p, calls)` returns the probability that at least one of `calls` independent calls is slow, when each is slow with probability `p`. `calls_for(p, target)` returns the smallest number of calls for which that probability reaches `target`.
== starter
def slow_chance(p, calls):
    return p * calls

def calls_for(p, target):
    return 0

print(round(slow_chance(0.01, 50), 3))
print(calls_for(0.01, 0.5))
== solution
def slow_chance(p, calls):
    return 1 - (1 - p) ** calls

def calls_for(p, target):
    calls = 1
    while slow_chance(p, calls) < target:
        calls += 1
    return calls

print(round(slow_chance(0.01, 50), 3))
print(calls_for(0.01, 0.5))
== tests
check("50 calls", round(slow_chance(0.01, 50), 3), 0.395)
check("one call", round(slow_chance(0.01, 1), 3), 0.01)
check("never more than certain", slow_chance(0.01, 500) <= 1, True)
check("half of all pages", calls_for(0.01, 0.5), 69)
check("a rarer slowness", calls_for(0.001, 0.5), 693)
== wrong
def slow_chance(p, calls):
    return min(1, p * calls)
def calls_for(p, target):
    calls = 1
    while slow_chance(p, calls) < target: calls += 1
    return calls
== hint
It's easier to work out the chance that **no** call is slow, then subtract from 1.
== hint
One call is fine with probability `1 - p`. All of them are fine with `(1 - p) ** calls`.
== why
With 50 calls, about 39% of page loads meet at least one of those "1 in 100" delays. What is rare for one call is common for a page, which is why large systems care about p99 and even p99.9.
@end

## Waiting in line

A server takes time to serve a request, called the **service time**. The share of time it is busy is its **utilisation**. A request that arrives while it's busy waits in a **queue**. Run this and watch what utilisation does to the total, the **response time** (waiting plus service).

@code py Simulate a queue
`waits(arrivals, service)` gets each request's arrival time (in order) and how long it needs. One request is served at a time, first come first served. Return how long each one **waits** before it starts.
== starter
import random

def waits(arrivals, service):
    return [0 for _ in arrivals]

random.seed(1)
for load in [0.5, 0.8, 0.9, 0.95]:
    t, arrivals, service = 0, [], []
    for _ in range(50_000):
        t += random.expovariate(load / 10)    # requests arrive at random
        arrivals.append(t)
        service.append(random.expovariate(1 / 10))    # 10 ms on average
    total = sum(waits(arrivals, service)) + sum(service)
    print(load, round(total / len(arrivals)), "ms")
== solution
import random

def waits(arrivals, service):
    free_at = 0
    result = []
    for arrived, need in zip(arrivals, service):
        start = max(arrived, free_at)
        result.append(start - arrived)
        free_at = start + need
    return result

random.seed(1)
for load in [0.5, 0.8, 0.9, 0.95]:
    t, arrivals, service = 0, [], []
    for _ in range(50_000):
        t += random.expovariate(load / 10)    # requests arrive at random
        arrivals.append(t)
        service.append(random.expovariate(1 / 10))    # 10 ms on average
    total = sum(waits(arrivals, service)) + sum(service)
    print(load, round(total / len(arrivals)), "ms")
== tests
check("far apart, nobody waits", waits([0, 100, 200], [10, 10, 10]), [0, 0, 0])
check("all at once", waits([0, 0, 0], [10, 10, 10]), [0, 10, 20])
check("a burst, then a gap", waits([0, 2, 4, 50], [10, 10, 10, 10]), [0, 8, 16, 0])
check("idle first, then two close together", waits([100, 101], [10, 10]), [0, 9])
== wrong
def waits(arrivals, service):
    free_at = 0; out = []
    for a, s in zip(arrivals, service):
        out.append(max(0, free_at - a))
        free_at += s
    return out
== hint
Keep one number: the time at which the server is next free.
== hint
A request starts at whichever is later, its arrival or that time. Then the server is busy until start plus its service time.
== why
You should see about 20 ms at 50%, about 50 ms at 80% and more than 100 ms at 90% and 95%, with the same 10 ms of real work each time. Near full load the figure swings a lot from one run to another. Requests arrive in bunches, and a busy server has little spare time in which to work a bunch off.
@end

For the simple case you just simulated (one server, random arrivals, random service times) there's a formula. Queueing theory calls the case M/M/1.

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

Real servers have several cores and hold up somewhat longer before the bend, but the bend is still there. So aim for roughly 60 to 70% at peak. A server at 95% looks efficient on a bill and is one small burst away from seconds of waiting.

@why Why you move in this order
When a server is too slow, try these in order: **measure** which resource is full, **remove work** (don't send what nobody reads), make the work **cheaper** (an index, a parallel call), buy a **bigger machine**, and only then add **more machines**.

Each step costs more than the one before and lasts longer. More machines bring a network between parts that used to share memory, with new ways to fail. A bigger machine needs no code change, but it has a largest size, and it is still **one** machine: when it dies, everything stops.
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
