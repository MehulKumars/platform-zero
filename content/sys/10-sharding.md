---
title: Splitting the data
goal: Pick a partition key that spreads the load and keeps common queries on one shard.
min: 30
needs: sys/replication
---
A chat service stores 500 million messages a day. That's about 5,800 writes a second on average, and 17,400 at a peak of three times that. Suppose one database machine can take 1,000 writes a second, the same assumption the design simulator uses.

@quiz The team adds five replicas. What happens to the write load on each machine?
- It drops to about a sixth | That would be true if each write went to one machine. A replica holds the whole database, so it needs every write.
+ It stays the same: all six machines apply every write | Replicas share the reads. The writes are repeated on each.
- Only the leader has writes, so the replicas are idle | The leader takes them first, but each follower has to apply them all to stay a copy.

@end

To divide writes you have to divide the data. **Sharding**, also called partitioning, gives each machine, a **shard**, only some of the rows. The column that decides which shard a row goes to is the **partition key**, or shard key.

For 17,400 writes a second at 1,000 each, you need at least 18 shards, and more if you want room to grow. Each shard usually has replicas of its own.

@rule Three ways to decide which shard
| Method | Rule | Good | Bad |
|---|---|---|---|
| By range | keys A to F on shard 1, G to M on shard 2 | scans over a range stay together | keys that only grow, such as time, all hit the last range |
| By hash | `hash(key)` picks the shard | spreads keys evenly | a range query has to ask every shard |
| By directory | a lookup table says where each key lives | you can move any key anywhere | the table is one more thing that must be fast and always up |
@end

## The key decides everything

@walk text Three keys for the same chat messages
Four shards. The service writes messages all day, and the common read is "the last 50 messages of this conversation".
== step
| row Key: date
| row Shards: old | old | old | today
**Sharded by date**, in ranges. Every message written today goes to the same shard. Three shards sit idle for writes, and one does all of them. That's a **hot spot**.
== step
| row Key: random message id
| row Shards: 25% | 25% | 25% | 25%
**Hashed by a random message id.** Writes spread perfectly.
== step
| ask: With this key, how many shards does "last 50 messages of conversation 81" ask? :: all four | one | two
The conversation's messages are scattered, so every shard must be asked for its latest 50, and the results merged.
== step
| row Key: conversation id
| row Shards: conv 3, 81 | conv 7 | conv 12, 40 | conv 5
**Hashed by conversation id.** Each conversation lives on one shard. The common read touches one shard, and with millions of conversations the writes spread out too.
@end

@rule A good partition key
1. It has many different values. A key with only a few values, such as a subscription plan, can't fill 18 shards.
2. It spreads **traffic** evenly, which is not the same as spreading rows evenly.
3. The most common query includes it, so that query goes to one shard.
@end

@quiz A photo app shards by `user_id`. One user has 40 million followers, and their profile gets 30% of all reads. What does hashing the user id do about it?
- It spreads that user's reads over all shards | A hash sends one key to one place, every time. That's what makes the data findable.
+ Nothing: all reads for that one key still go to one shard | Right. Hashing evens out many keys. It can't divide one.
- It moves the user to a quieter shard over time | A hash function doesn't know about traffic.
== why
This is a **hot key**, sometimes called the celebrity problem. If the load is reads, cache it. If it's writes, split it: write under `key#0` to `key#9`, chosen at random, and have readers ask all ten and merge. Writes spread ten ways, and every read of that key now costs ten reads, so do it only for the few keys that need it.
@end

## Finding the shard

The simplest hash routing is `hash(key) % n`, the remainder after dividing by the number of shards. Use a hash that gives the same answer on every machine. Python's own `hash()` of a string changes between runs, so it can't be used.

@code py Route and count
Write `shard_of(key, n)` using `stable(key)`, then `counts(keys, n)`: a list with how many keys land on each shard.
== starter
import hashlib

def stable(key):
    return int(hashlib.md5(key.encode()).hexdigest()[:8], 16)

def shard_of(key, n):
    return 0

def counts(keys, n):
    return [0] * n
== solution
import hashlib

def stable(key):
    return int(hashlib.md5(key.encode()).hexdigest()[:8], 16)

def shard_of(key, n):
    return stable(key) % n

def counts(keys, n):
    result = [0] * n
    for key in keys:
        result[shard_of(key, n)] += 1
    return result
== tests
keys = [f"conv{i}" for i in range(8000)]
c = counts(keys, 8)
check("every key is counted", sum(c), 8000)
check("all 8 shards get 850 to 1150", all(850 <= x <= 1150 for x in c), True)
check("the same key, the same shard", shard_of("conv5", 8), stable("conv5") % 8)
check("rows even, traffic not: one key sent 5000 times", max(counts(["star"] * 5000 + keys[:800], 8)) > 5000, True)
== wrong
import hashlib
def stable(key):
    return int(hashlib.md5(key.encode()).hexdigest()[:8], 16)
def shard_of(key, n):
    return len(key) % n
def counts(keys, n):
    r = [0] * n
    for k in keys: r[shard_of(k, n)] += 1
    return r
== hint
The remainder `% n` is always a number from 0 to n - 1.
== why
8,000 different keys land close to 1,000 each. Traffic is another matter: if one key gets 5,000 requests, its shard gets all of them, whatever the hash does.
@end

## Queries that miss the key

A query without the partition key must go to every shard and combine the answers. That's **scatter and gather**. The shards work in parallel, so the answer arrives when the **slowest** one does.

@viz One query asks six shards
Times in milliseconds. Each bar is one shard's share of the same query.
== draw
times = [12, 9, 14, 11, 180, 10]
for upto in (3, 5, 6):
    order = sorted(range(6), key=lambda i: times[i])[:upto]
    show(spans([(0, times[i], f"shard {i + 1}") if i in order else (0, max(times[j] for j in order), f"shard {i + 1}, waiting") for i in range(6)], ok=order, dim=[i for i in range(6) if i not in order]),
         vars(answers=f"{upto} of 6", waited=f"{max(times[i] for i in order)} ms"),
         note={3: "After 11 ms half of the shards have answered. The query can't finish: the missing shards might hold the newest rows.", 5: "After 14 ms five are in. Shard 5 is pausing to clean up memory.", 6: "The query takes 180 ms, the time of the slowest shard. The other five waited for it."}[upto],
         **({"ask": ("Five shards answered within 14 ms and one takes 180. How long is the query?", ["180 ms", "about 14 ms", "about 39 ms, the average"])} if upto == 5 else {}))
@end

With more shards, one slow answer gets more likely. If each shard is slow 1 time in 100, a query to 6 shards is slow about 6% of the time, and a query to 100 shards about 63% of the time.

@code py The newest ten, from every shard
Each shard is a list of `(time, text)` sorted newest first. Return the 10 newest messages overall, newest first. Ask each shard for no more than you could need.
== starter
def newest(shards, k=10):
    return shards[0][:k]
== solution
def newest(shards, k=10):
    found = []
    for shard in shards:
        found += shard[:k]
    return sorted(found, reverse=True)[:k]
== tests
a = [(t, "a") for t in range(100, 0, -2)]
b = [(t, "b") for t in range(99, 0, -2)]
check("mixes two shards", [t for t, _ in newest([a, b])], list(range(100, 90, -1)))
hot = [(t, "h") for t in range(1000, 980, -1)]
check("all ten may come from one shard", [t for t, _ in newest([a, hot, b])], list(range(1000, 990, -1)))
check("short shards", newest([[(5, "x")], [], [(7, "y")]]), [(7, "y"), (5, "x")])
== wrong
def newest(shards, k=10):
    found = []
    for shard in shards:
        found += shard[:k // len(shards)]
    return sorted(found, reverse=True)[:k]
== hint
In the worst case, all of the ten newest are on the same shard.
== hint
Take `shard[:k]` from each, join them, sort, cut to `k`.
== why
Each shard has to send 10, because you can't know in advance which one holds the newest. With 50 shards that's 500 rows fetched to show 10.
@end

Other things that were free on one machine now cost something.

- A transaction that changes rows on two shards needs a protocol between them (the lesson on transactions).
- A `unique` constraint is checked inside one shard. To keep usernames unique, shard that table by username.
- A **secondary index**, on a column other than the key, can be **local** (each shard indexes its own rows, so a search asks all shards) or **global** (the index is itself sharded by that column, so a search is cheap and every write updates a second shard).

## Ids without a single counter

An auto-increment column on 18 shards gives 18 rows with id 1. You can use random UUIDs, which never need coordination. Or you can build **time-ordered ids** from three parts: the time in milliseconds, a number for the machine, and a sequence number within that millisecond. Ids made this way sort roughly by creation time.

@code py A time-ordered id generator
`next()` returns `time * 4_194_304 + machine * 4096 + sequence`, where `now()` gives the time in milliseconds. The sequence starts at 0 in each new millisecond and goes up to 4095. If it runs out, or the clock goes backwards, ids must still go up: keep your own time and move it forward.
== starter
class Ids:
    def __init__(self, machine, now):
        self.machine, self.now = machine, now
        self.time, self.seq = 0, 0

    def next(self):
        return self.now() * 4_194_304 + self.machine * 4096
== solution
class Ids:
    def __init__(self, machine, now):
        self.machine, self.now = machine, now
        self.time, self.seq = 0, 0

    def next(self):
        t = self.now()
        if t > self.time:
            self.time, self.seq = t, 0
        else:
            self.seq += 1
            if self.seq == 4096:
                self.time, self.seq = self.time + 1, 0
        return self.time * 4_194_304 + self.machine * 4096 + self.seq
== tests
clock = [1000]
g = Ids(3, lambda: clock[0])
first = g.next()
check("the three parts", first, 1000 * 4_194_304 + 3 * 4096)
check("same millisecond, next sequence", g.next(), first + 1)
clock[0] = 1001
check("new millisecond starts at 0", g.next(), 1001 * 4_194_304 + 3 * 4096)
clock[0] = 900
ids = [g.next() for _ in range(5000)]
check("still rising with the clock set back and the sequence full", all(a < b for a, b in zip(ids, ids[1:])) and ids[0] > 1001 * 4_194_304, True)
check("never spills into the machine part", {i // 4096 % 1024 for i in ids}, {3})
check("two machines never collide", Ids(1, lambda: 5).next() != Ids(2, lambda: 5).next(), True)
== wrong
class Ids:
    def __init__(self, machine, now):
        self.machine, self.now, self.time, self.seq = machine, now, 0, 0
    def next(self):
        t = self.now()
        if t != self.time: self.time, self.seq = t, 0
        else: self.seq += 1
        return t * 4_194_304 + self.machine * 4096 + self.seq
== hint
Only move to the clock's time when it's **later** than the time you're holding.
== hint
Otherwise add 1 to the sequence, and when it reaches 4096, add 1 to your time and start at 0.
== why
Clocks get corrected, sometimes backwards. An id generator that trusts the clock would then hand out numbers it has handed out before.
@end

## Adding shards later

With `hash(key) % n`, changing `n` moves almost every row. A common way out is to make many more **logical partitions** than machines, say 1,024 partitions on 4 machines, 256 each. A key's partition never changes. When a fifth machine arrives, whole partitions move to it, about 205 of the 1,024, and a small table records which machine has which.

@design sensor-flood Sensor flood
Meters send readings all day, and almost every request is a write. The simulator assumes one shard takes 1,000 writes a second.
== why
Replicas did nothing, because each one repeats every write. Shards divide the writes, and a queue lets the workers take them at a steady rate. Readings 30 seconds old are acceptable, and that's what allows the queue.
@end

@why Why sharding is left until last
Splitting is the only way to divide writes. In return you give up what needed all the rows in one place: joins across shards, simple transactions, unique constraints and cheap changes of mind about the key. Moving to a new key means rewriting every row while the service runs. So shard when writes or size are about to exceed one machine, and be able to show the numbers.
@end

@open A project tool keeps the data of 3,000 companies in one database. Almost every query is about one company. One company is 40% of all the data and traffic. What key would you shard by, and what do you do about the giant?
== model
Shard by company id, so each company's queries, joins and transactions stay on one shard. Use a directory (company to shard) rather than a bare hash, so that the giant can be given a shard of its own and others can be moved as they grow.

If the giant outgrows one machine, split only that company by a second part of the key, such as project id, and leave the rest alone. Its company-wide reports then scatter across its shards. Watch load per shard, not only rows.
== rubric
- Uses the company id, because queries are scoped to it
- Says why a plain hash doesn't help with the giant
- Gives the giant its own shard, or splits it by a second key
- Names a cost of the choice
@end

@ask
? Sharding or partitioning?
Mostly the same idea. Many databases say partitioning for splitting a table inside one server, and sharding when the parts are on different servers.
? Should a new project be sharded from the start?
Almost never. One large machine with good indexes carries far more than a new product needs. What's cheap to do early is putting the future key, such as the company id, on every table.
? What does a hot shard look like in monitoring?
One machine busy while the others are calm, with the same number of rows. Look at requests per key, not only rows per shard.
@end

@card What makes a good partition key? :: Many values, even traffic, and the most common query includes it.
@card Why doesn't hashing fix a celebrity key? :: A hash sends one key to one shard every time. Only splitting the key or caching it spreads its load.
@card How long does a scatter-gather query take? :: As long as the slowest shard.
