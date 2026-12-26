---
title: Splitting the data
goal: Pick a partition key that spreads the load and keeps common queries on one shard.
min: 20
v: 2
needs: sys/replication
---
A chat service stores 500 million messages a day. That's about 5,800 writes a second on average, and 17,400 at a peak of three times that. Suppose one database machine can take 1,000 writes a second.

@pic Every replica does every write
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="72" width="100" height="56" rx="10"/>
  <text x="60" y="106">app</text>
  <path d="M110 100h60"/>
  <path class="solid" d="M170 92l12 8-12 8z"/>
  <rect class="main" x="184" y="72" width="110" height="56" rx="10"/>
  <text x="239" y="106">leader</text>
  <rect class="box" x="344" y="10" width="106" height="44" rx="8"/>
  <text x="397" y="38">copy 1</text>
  <rect class="box" x="344" y="78" width="106" height="44" rx="8"/>
  <text x="397" y="106">copy 2</text>
  <rect class="box" x="344" y="146" width="106" height="44" rx="8"/>
  <text x="397" y="174">copy 3</text>
  <path d="M294 88l50-56M294 100h50M294 112l50 56"/>
  <text class="soft" x="110" y="190">one write becomes four</text>
</svg>
== alt
The app sends a write to the leader, and the leader sends the same write to three copies.
@end

@quiz The team adds five replicas. What happens to the write load on each machine?
- It drops to about a sixth | That would be true if each write went to one machine. A replica holds the whole database, so it needs every write.
+ It stays the same: all six machines apply every write | Replicas share the reads. The writes are repeated on each.
- Only the leader has writes, so the replicas are idle | The leader takes them first, but each follower has to apply them all to stay a copy.
@end

## Give each machine some rows

To divide the writes you have to divide the data. **Sharding**, also called partitioning, gives each machine, a **shard**, only some of the rows. Each shard usually has replicas of its own.

@pic Each write goes to one shard
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="78" width="100" height="56" rx="10"/>
  <text x="60" y="112">app</text>
  <rect class="mark" x="310" y="10" width="140" height="50" rx="8"/>
  <text x="380" y="40">rows 1 of 3</text>
  <rect class="main" x="310" y="80" width="140" height="50" rx="8"/>
  <text x="380" y="110">rows 2 of 3</text>
  <rect class="box" x="310" y="150" width="140" height="50" rx="8"/>
  <text x="380" y="180">rows 3 of 3</text>
  <path d="M110 106h200"/>
  <path class="solid" d="M298 98l12 8-12 8z"/>
  <text class="soft" x="205" y="94">message 81</text>
</svg>
== alt
The app sends one message to one of three shards. Each shard holds a different third of the rows.
@end

The column that decides where a row goes is the **partition key**, or shard key. For 17,400 writes a second you need at least 18 shards, and more to have room to grow.

@word shard, shards, sharding :: Sharding splits the rows across machines. Each machine's part is a shard.
@word partition key, shard key :: The column that decides which shard a row goes to.

@rule Three ways to decide which shard
| Method | Good | Bad |
|---|---|---|
| **by range**: A to F on shard 1, G to M on shard 2 | a scan over a range stays together | keys that only grow, such as time, all hit the last range |
| **by hash**: a number worked out from the key picks | spreads keys evenly | a range query has to ask every shard |
| **by directory**: a table says where each key lives | you can move any key anywhere | the table must be fast and always up |
@end

The simplest hash routing is `hash(key) % n`, the remainder after dividing by the number of shards. The hash must give the same answer on every app server, today and tomorrow.

@code js Route and count
`stable(key)` turns a string into a whole number, the same every time. Write `shardOf(key, n)` with it. Then write `counts(keys, n)`: an array saying how many keys land on each shard.
== starter
function stable(key) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

function shardOf(key, n) {
  return 0;
}

function counts(keys, n) {
  return new Array(n).fill(0);
}
== solution
function stable(key) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

function shardOf(key, n) {
  return stable(key) % n;
}

function counts(keys, n) {
  const result = new Array(n).fill(0);
  for (const key of keys) result[shardOf(key, n)] += 1;
  return result;
}
== tests
const keys = Array.from({ length: 8000 }, (_, i) => "conv" + i);
const c = counts(keys, 8);
check("every key is counted", c.reduce((a, b) => a + b, 0), 8000);
check("all 8 shards get 850 to 1150", c.length === 8 && c.every((x) => x >= 850 && x <= 1150), true);
check("the shard comes from stable(key)", keys.slice(0, 50).every((k) => shardOf(k, 8) === stable(k) % 8), true);
check("one key sent 500 times lands on one shard", counts(new Array(500).fill("star"), 8).filter((x) => x > 0), [500]);
== wrong
function stable(key) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}
function shardOf(key, n) { return key.length % n; }
function counts(keys, n) {
  const r = new Array(n).fill(0);
  for (const k of keys) r[shardOf(k, n)] += 1;
  return r;
}
== hint
The remainder `% n` is always a number from 0 to n - 1.
== why
8,000 different keys land close to 1,000 each. The last check shows the limit of that: one key is one place, however often it's asked for.
@end

## The key decides everything

The same messages, four shards, three choices of key. The common read is "the last 50 messages of this conversation".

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
1. It has many different values. A subscription plan has a few, so it can't fill 18 shards.
2. It spreads **traffic** evenly, which isn't the same as spreading rows evenly.
3. The most common query includes it, so that query goes to one shard.
@end

### One key that everybody wants

@quiz A photo app shards by `user_id`. One user has 40 million followers, and their profile gets 30% of all reads. What does hashing the user id do about it?
- It spreads that user's reads over all shards | A hash sends one key to one place, every time. That's what makes the data findable.
+ Nothing: all reads for that key still go to one shard | Right. Hashing evens out many keys. It can't divide one.
- It moves the user to a quieter shard over time | A hash function knows nothing about traffic.
== why
This is a **hot key**, sometimes called the celebrity problem. Heavy reads are what a cache is for. Heavy writes can be split: write under `key#0` to `key#9` at random, and have readers ask all ten and merge. Every read of that key then costs ten, so do it only for the few that need it.
@end

## Queries that miss the key

A query without the partition key must go to every shard and combine the answers. That's **scatter and gather**.

@flow Who has the newest messages?
== between App | Shard 1 | Shard 2 | Shard 3
== steps
1 > 2 your newest 10?
1 > 3 your newest 10?
1 > 4 your newest 10?
2 > 1 10 rows
3 > 1 10 rows
4 > 1 10 rows
== note
The app can't answer until the last one has.
@end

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

With more shards, one slow answer gets more likely. If each shard is slow 1 time in 100, a query to 6 shards is slow about 6% of the time, and a query to 100 shards about 63%.

@code js The newest ten, from every shard
Each shard is an array of `{ time, text }`, newest first. Return the 10 newest messages overall, newest first. Ask each shard for no more than you could need.
== starter
function newest(shards, k = 10) {
  return shards[0].slice(0, k);
}
== solution
function newest(shards, k = 10) {
  return shards
    .flatMap((shard) => shard.slice(0, k))
    .sort((a, b) => b.time - a.time)
    .slice(0, k);
}
== tests
const list = (from, step, n) => Array.from({ length: n }, (_, i) => ({ time: from - i * step, text: "m" }));
const a = list(100, 2, 50), b = list(99, 2, 50);
const times = (rows) => rows.map((m) => m.time);
check("mixes two shards", times(newest([a, b])), [100, 99, 98, 97, 96, 95, 94, 93, 92, 91]);
const hot = list(1000, 1, 20);
check("all ten may come from one shard", times(newest([a, hot, b])), times(list(1000, 1, 10)));
check("short shards", times(newest([list(5, 1, 1), [], list(7, 1, 1)])), [7, 5]);
== wrong
function newest(shards, k = 10) {
  return shards
    .flatMap((shard) => shard.slice(0, Math.floor(k / shards.length)))
    .sort((a, b) => b.time - a.time)
    .slice(0, k);
}
== hint
In the worst case, all of the ten newest are on the same shard.
== hint
Take the first `k` from each, join them, sort by `time`, cut to `k`.
== why
Each shard has to send 10, because you can't know in advance which one holds the newest. With 50 shards that's 500 rows fetched to show 10.
@end

Other things that were free on one machine now cost something. A transaction across two shards needs a protocol between them. A `unique` constraint is only checked inside one shard.

## Ids and new machines

### Ids without one counter

An auto-increment column on 18 shards gives 18 rows with id 1. You can use random UUIDs, which need no coordination. Or you can build **time-ordered ids** from three parts.

@pic One 64-bit id
<svg viewBox="0 0 460 120">
  <rect class="main" x="10" y="20" width="270" height="52" rx="8"/>
  <text x="145" y="52">time in milliseconds</text>
  <rect class="box" x="286" y="20" width="80" height="52" rx="8"/>
  <text x="326" y="52">machine</text>
  <rect class="mark" x="372" y="20" width="78" height="52" rx="8"/>
  <text x="411" y="52">count</text>
  <text class="soft" x="145" y="100">41 bits</text>
  <text class="soft" x="326" y="100">10 bits</text>
  <text class="soft" x="411" y="100">12 bits</text>
</svg>
== alt
An id made of three parts side by side: the time, the number of the machine, and a counter within that millisecond.
@end

Because the time comes first, the ids sort roughly by creation. The counter lets one machine make 4,096 ids in a millisecond. These ids are too big for an exact JavaScript number, so send them as strings.

@word time-ordered id, time-ordered ids :: An id that starts with the time, so newer ids are larger, followed by parts that keep it unique.

@quiz A machine's clock is corrected, and jumps back 2 seconds. Its id generator always uses the clock's time. What can happen?
+ It can hand out ids it already handed out | Right. Same time, same machine, same count. A good generator never moves its own time backwards.
- Nothing, because each machine has its own number | That keeps machines apart. It doesn't keep one machine apart from its own past.
- The ids stop sorting, and are still all different | Sorting suffers, and so does uniqueness, because the same combination can come round again.
@end

### A fifth machine arrives

With `hash(key) % n`, changing `n` moves almost every row. A common way out is many more **logical partitions** than machines.

@pic 1,024 partitions, moved whole
<svg viewBox="0 0 460 180">
  <text class="soft" x="230" y="24">4 machines, 256 partitions each</text>
  <rect class="box" x="10" y="36" width="100" height="44" rx="8"/>
  <text x="60" y="64">256</text>
  <rect class="box" x="125" y="36" width="100" height="44" rx="8"/>
  <text x="175" y="64">256</text>
  <rect class="box" x="240" y="36" width="100" height="44" rx="8"/>
  <text x="290" y="64">256</text>
  <rect class="box" x="355" y="36" width="95" height="44" rx="8"/>
  <text x="402" y="64">256</text>
  <path d="M60 80L190 124M175 80l25 44M290 80l-30 44M402 80L270 124"/>
  <rect class="mark" x="165" y="124" width="130" height="44" rx="8"/>
  <text x="230" y="152">new: about 205</text>
</svg>
== alt
Four machines with 256 partitions each hand some partitions to a fifth machine, which ends up with about 205.
@end

A key's partition never changes. Whole partitions move to the new machine, about 205 of the 1,024, and a small table records who has which. The next lesson shows another way.

@design sensor-flood Sensor flood
Meters send readings all day, and almost every request is a write. The simulator assumes one shard takes 1,000 writes a second.
== why
Replicas did nothing, because each one repeats every write. Shards divide the writes, and a queue lets the workers take them at a steady rate. Readings 30 seconds old are acceptable, and that's what allows the queue.
@end

## Should you shard at all?

Splitting is the only way to divide writes. In return you give up what needed all the rows in one place: joins across shards, simple transactions, unique constraints and cheap changes of mind about the key.

So shard when writes or size are about to exceed one machine, and be able to show the numbers.

@pic Where one company lands
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="55" width="100" height="56" rx="10"/>
  <text x="60" y="89">router</text>
  <rect class="mark" x="300" y="10" width="150" height="60" rx="8"/>
  <text x="375" y="46">giant, alone</text>
  <rect class="box" x="300" y="100" width="150" height="60" rx="8"/>
  <text x="375" y="136">many small ones</text>
  <path d="M110 75l190-35M110 95l190 35"/>
  <text class="soft" x="170" y="30">from a directory</text>
</svg>
== alt
A router looks in a directory and sends one very large company to a shard of its own, and many small companies to a shared shard.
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

@deep Secondary indexes on shards
An index on a column other than the partition key can be **local**: each shard indexes its own rows, so a search asks all shards. Or it can be **global**: the index is itself split by that column, so a search is cheap and a write may have to update a second shard.
@end

@ask
? Sharding or partitioning?
Mostly the same idea. Many databases say partitioning for splitting a table inside one server, and sharding when the parts are on different servers.
? Should a new project be sharded from the start?
Almost never. One large machine with good indexes carries far more than a new product needs. What's cheap to do early is putting the future key, such as the company id, on every table.
? An interviewer asks "what's your shard key?" What do they want?
The key, the common query it serves on one shard, what becomes expensive because of it, and what you'd do about one very hot value.
@end

@card What makes a good partition key? :: Many values, even traffic, and the most common query includes it.
@card Why doesn't hashing fix a celebrity key? :: A hash sends one key to one shard every time. Only splitting the key or caching it spreads its load.
@card How long does a scatter-gather query take? :: As long as the slowest shard.
