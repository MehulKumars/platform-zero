---
title: Caching patterns and freshness
goal: Choose a cache pattern, expiry and eviction for a given read, and say how stale it can be.
min: 20
v: 2
needs: sys/scaling
---
You now have five app servers, and they all ask the one database the same questions. The same popular product, the same home page, thousands of times an hour.

A cache keeps a copy of an answer somewhere faster than where it came from.

@flow The second time is shorter
== between App server | Cache | Database
== steps
1 > 2 product 42?
2 > 1 I don't have it
1 > 3 SELECT product 42
3 > 1 the row
1 > 2 keep this
1 > 2 product 42?
2 > 1 here it is
== note
The last question never reached the database.
@end

Finding the answer in the cache is a **hit**. Not finding it is a **miss**. The **hit ratio** is the share of reads that are hits.

@word ~hit, ~miss :: A hit is a read the cache could answer. A miss is one it couldn't, so the slower place is asked.
@word hit ratio :: The share of reads the cache answers. 90% means 9 in 10.

@fill js The database only sees the misses. Work out its load at three hit ratios.
== code
const reads = 20_000; // a second
for (const hit of [0, 0.9, 0.99]) {
  console.log(hit, Math.round(reads [[*]] ([[1]] - hit)));
}
== output
0 20000
0.9 2000
0.99 200
== why
From 90% to 99% sounds like a small gain. The misses fall from 10 in 100 to 1 in 100, so the database does ten times less work.
@end

## Who fills the cache

### Copies in many places

One request may pass several caches. The closer to the user, the faster the hit, and the harder it is to make the copy go away.

@pic Layers, from the user to the data
<svg viewBox="0 0 460 250">
  <rect class="main" x="20" y="10" width="420" height="40" rx="8"/>
  <text x="230" y="36">browser</text>
  <rect class="box" x="20" y="58" width="420" height="40" rx="8"/>
  <text x="230" y="84">CDN, near the user</text>
  <rect class="box" x="20" y="106" width="420" height="40" rx="8"/>
  <text x="230" y="132">memory of one app server</text>
  <rect class="box" x="20" y="154" width="420" height="40" rx="8"/>
  <text x="230" y="180">shared cache, such as Redis</text>
  <rect class="box" x="20" y="202" width="420" height="40" rx="8"/>
  <text x="230" y="228">the database's own buffers</text>
</svg>
== alt
Five layers from top to bottom: browser, CDN, app server memory, shared cache, database buffers.
@end

A **shared cache** is a separate server, such as Redis, that keeps keys and values in memory for all your app servers.

### Five patterns

@rule Who loads and who writes
| Pattern | On a read miss | On a write | What you give up |
|---|---|---|---|
| cache-aside | your app loads and stores it | app writes the database, deletes the key | your code does it all |
| read-through | the **cache** loads from the database | as above | needs a cache that can load |
| write-through | as read-through | the cache writes the database before answering | every write waits for both |
| write-behind | as read-through | the cache answers at once, writes later | if the cache dies first, the write is **lost** |
| refresh-ahead | popular keys reload **before** expiring | any of the above | loads things nobody may ask for again |
@end

**Cache-aside** is the usual start. It works with any cache, and the database stays the truth.

@word cache-aside :: Your app looks in the cache first, and on a miss loads from the database and stores the answer.

@quiz A game saves each player's position twice a second. The team accepts losing the last few seconds in a crash, and wants the database written far less often. Which pattern?
- Cache-aside | Every save would still be a database write.
- Write-through | Each save waits for the database too, so it writes just as often and is slower.
+ Write-behind | Right. The cache takes every save and writes the latest position now and then. The stated loss of a few seconds is exactly the price of this pattern.
- Refresh-ahead | That's about reloading before expiry. It does nothing for writes.

@end

## Copies that get old

### A time limit

A copy needs a way to stop being used. A **TTL** (time to live) is how long an entry counts, after which it's treated as gone.

@pic An entry with a TTL of 60 seconds
<svg viewBox="0 0 460 120">
  <rect class="main" x="10" y="30" width="270" height="44" rx="6"/>
  <text x="145" y="58">served from cache</text>
  <rect class="box" x="280" y="30" width="170" height="44" rx="6"/>
  <text x="365" y="58">load again</text>
  <path d="M10 82v12M280 82v12"/>
  <text class="start soft" x="10" y="112">stored</text>
  <text class="soft" x="280" y="112">60 s</text>
</svg>
== alt
A time line. From the moment it is stored until 60 seconds, the entry is served from the cache. After that it is loaded again.
@end

@word TTL, time to live :: How long a cached entry may be used before it counts as gone.

@code js Cache-aside with expiry
Write `get(key)`. Return the cached value if it's younger than `ttl` seconds. Otherwise call `load(key)`, store the result and return it. `load` returns `null` for things that don't exist, and that answer should be cached too. `now()` gives the current time in seconds.
== starter
class Cache {
  constructor(load, ttl, now) {
    this.load = load;
    this.ttl = ttl;
    this.now = now;
    this.store = new Map(); // key -> { value, at }
  }
  get(key) {
    return this.load(key);
  }
}

const c = new Cache((key) => "value of " + key, 60, () => 0);
console.log(c.get("a"));
== solution
class Cache {
  constructor(load, ttl, now) {
    this.load = load;
    this.ttl = ttl;
    this.now = now;
    this.store = new Map(); // key -> { value, at }
  }
  get(key) {
    const entry = this.store.get(key);
    if (entry && this.now() - entry.at < this.ttl) return entry.value;
    const value = this.load(key);
    this.store.set(key, { value, at: this.now() });
    return value;
  }
}

const c = new Cache((key) => "value of " + key, 60, () => 0);
console.log(c.get("a"));
== tests
let time = 0;
const calls = [];
const data = new Map([["a", 1], ["none", null]]);
const t = new Cache((k) => { calls.push(k); return data.get(k); }, 60, () => time);
check("first time loads", t.get("a"), 1);
t.get("a");
time = 59;
t.get("a");
check("then comes from the cache", calls.length, 1);
data.set("a", 2);
time = 60;
check("expires after the ttl", t.get("a"), 2);
t.get("none");
t.get("none");
check("remembers 'nothing there' too", calls.filter((k) => k === "none").length, 1);
== wrong
class Cache {
  constructor(load, ttl, now) {
    this.load = load;
    this.ttl = ttl;
    this.now = now;
    this.store = new Map();
  }
  get(key) {
    const entry = this.store.get(key);
    if (entry?.value && this.now() - entry.at < this.ttl) return entry.value;
    const value = this.load(key);
    this.store.set(key, { value, at: this.now() });
    return value;
  }
}
== hint
Store the value together with the time you fetched it.
== hint
Ask whether there **is an entry**, not whether the value is truthy. An entry holding `null` is still a hit.
== why
"There's nothing here" costs the database as much as any other answer. Cache it, or anyone can load your database by asking again and again for things that don't exist.
@end

## When the data changes

### Write, then delete

With cache-aside, a write does two things: it updates the database, then **deletes** the key. The next read misses and loads the new value.

@flow A change to a name
== between App server | Database | Cache
== steps
1 > 2 name is now Bo
2 > 1 saved
1 > 3 delete the key
== note
Delete first, and a reader can load the old name and put it back before the database has changed.
@end

@why Why delete instead of storing the new value
Two writers can reach the database in one order and the cache in the other, which leaves the older value there. Deletes don't care about order, and doing one twice is the same as doing it once. Facebook's engineers chose deletes in memcache, their cache, for that reason: repeating one is harmless.
@end

### The race that's left

That order is right and still not perfect. Step through two requests that overlap.

@walk js A stale value that stays
== code
async function read(key) {
  let value = cache.get(key);
  if (value === undefined) {
    value = await db.read(key);
    cache.set(key, value);
  }
  return value;
}

async function write(key, value) {
  await db.write(key, value);
  cache.delete(key);
}
== step 2 3
| database = Ana
| cache = empty
| R = a read, in progress
Request R asks for the name. The cache has nothing, so it's a miss.
== step 4
| R holds = Ana
R reads `Ana` from the database. Then R is delayed: a slow network, or a pause in the program.
== step 11
| database = Bo
Request W changes the name to `Bo` while R is still on its way.
== step 10
| ask: W now deletes the key. What does that achieve here? :: nothing, the cache is still empty | it removes R's old value | it makes R read again
| cache = empty
W deletes a key that isn't there yet.
== step 5
| cache = Ana
R wakes up and stores what it read. The database says `Bo`, the cache says `Ana`, and every later read is a hit on the wrong value.
@end

It's rare, because a read has to be slower than a whole write. At thousands of requests a second, rare things happen daily.

@pic Three defences
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="440" height="50" rx="8"/>
  <text x="230" y="41">TTL: wrong for that long at most</text>
  <rect class="box" x="10" y="70" width="440" height="50" rx="8"/>
  <text x="230" y="101">version: refuse an older value</text>
  <rect class="main" x="10" y="130" width="440" height="50" rx="8"/>
  <text x="230" y="161">lease: a delete cancels R's permit</text>
</svg>
== alt
Three defences: a TTL limits how long a wrong value lasts, a version number refuses older values, and a lease lets a delete cancel the slow reader's permission to store.
@end

With a **lease**, a miss hands the reader a permit. The cache accepts the value only with that permit, and a delete cancels it. In the walk, R's late store would be thrown away.

## When memory fills up

### Too old, or no room

**Expiry** removes an entry because it's too old. **Eviction** removes one because the cache needs room, however fresh it is. The rule for choosing which is the **policy**.

@pic LRU: the least recently used one leaves
<svg viewBox="0 0 460 140">
  <rect class="bad" x="20" y="40" width="90" height="60" rx="8"/>
  <text x="65" y="76">B</text>
  <rect class="box" x="120" y="40" width="90" height="60" rx="8"/>
  <text x="165" y="76">A</text>
  <text class="soft" x="65" y="128">used longest ago</text>
  <text class="soft" x="165" y="24">used last</text>
  <path d="M320 70h-92"/>
  <path class="solid" d="M228 62l-12 8 12 8z"/>
  <rect class="main" x="340" y="40" width="90" height="60" rx="8"/>
  <text x="385" y="76">C</text>
  <text class="soft" x="385" y="128">needs room</text>
</svg>
== alt
A cache holds B and A. C arrives and needs room. B was used longest ago, so B is removed.
@end

**LRU** drops the least recently used, **LFU** the least often used, and random picks any. In the next program, `cache.shift()` removes the first item of an array, which is the one used longest ago.

@word eviction, evicted, evicts :: Removing an entry to make room, even though it hasn't expired.
@word LRU :: Least recently used: when room is needed, the entry unused for the longest goes.

@predict js A cache holds two keys and uses LRU. How many hits?
let cache = []; // oldest use first
let hits = 0;
for (const key of "ABACAB") {
  if (cache.includes(key)) {
    hits += 1;
    cache = cache.filter((k) => k !== key);
  } else if (cache.length === 2) {
    cache.shift();
  }
  cache.push(key);
}
console.log(hits, cache.join(" "));
== options
2 A B
1 A B
3 A B
4 A B
== output
2 A B
== why
A hit moves the key to the young end. That's why `A` survives: it was used again before `C` needed room, so `B` went. Evicting the oldest **arrival** would have dropped `A` and scored one hit.
== step 10
| cache = A B
| hits = 0
The first `A` and `B` miss and fill the cache.
== step 5 6 10
| cache = B A
| hits = 1
`A` is a hit, so it's taken out and put back as the newest.
== step 8 10
| cache = A C
`C` misses with the cache full, and the least recently used, `B`, is evicted.
== step 5 6 10
| cache = C A
| hits = 2
`A` again, still there.
== step 8 10
| cache = A B
`B` misses, having been evicted, and pushes out `C`.
== step 12
| out: 2 A B
Two hits out of six reads.
@end

@code js An LRU cache with a Map
A `Map` keeps its keys in the order they were added, and `map.keys().next().value` is the oldest one. Deleting a key and setting it again makes it the newest. Build `get` (returns `null` on a miss) and `put`. Both count as using the key.
== starter
class LRU {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = new Map();
  }
  get(key) {
    return this.items.get(key) ?? null;
  }
  put(key, value) {
    this.items.set(key, value);
  }
}

const c = new LRU(2);
c.put("a", 1);
console.log(c.get("a"));
== solution
class LRU {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = new Map();
  }
  get(key) {
    if (!this.items.has(key)) return null;
    const value = this.items.get(key);
    this.items.delete(key);
    this.items.set(key, value);
    return value;
  }
  put(key, value) {
    this.items.delete(key);
    this.items.set(key, value);
    if (this.items.size > this.capacity) {
      this.items.delete(this.items.keys().next().value);
    }
  }
}

const c = new LRU(2);
c.put("a", 1);
console.log(c.get("a"));
== tests
const t = new LRU(2);
t.put("a", 1);
t.put("b", 2);
check("reads a value", t.get("a"), 1);
t.put("c", 3);
check("evicts the least recently used", [t.get("a"), t.get("b"), t.get("c")], [1, null, 3]);
t.put("a", 10);
t.put("d", 4);
check("updating counts as use", [t.get("a"), t.get("c"), t.get("d")], [10, null, 4]);
check("never more than the capacity", t.items.size, 2);
== wrong
class LRU {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = new Map();
  }
  get(key) {
    return this.items.get(key) ?? null;
  }
  put(key, value) {
    this.items.set(key, value);
    if (this.items.size > this.capacity) this.items.delete(this.items.keys().next().value);
  }
}
== hint
`get` has two jobs: return the value, and mark the key as just used.
== hint
In `put`, setting a key that's already there doesn't move it. Delete it first, then set it and check the size.
== why
Without the move in `get` you have a first in, first out cache, which throws away your most popular item once it's the oldest arrival.
@end

### In Redis

You choose the policy with a setting. `noeviction`, the default, evicts nothing and returns errors for writes when memory is full. `allkeys-lru` evicts the least recently used of all keys, which suits a plain cache. `volatile-ttl` evicts only keys with a TTL, those closest to expiring first.

A bigger cache helps only while it lets more of the **popular** items fit. Once they're all in, more memory changes the hit ratio very little.

### One rule you can't skip

A shared cache hands whatever is under a key to whoever asks. If an answer is private, the **owner goes into the key**: `orders:user:7`.

@spot js Which line can show one customer another customer's orders? `db.ordersOf()` is a helper that runs the query.
== code
async function myOrders(userId) {
  const key = "orders";  //!!
  const cached = await cache.get(key);  ~~ a normal lookup, the trouble is what `key` holds
  if (cached) return cached;
  const orders = await db.ordersOf(userId);  ~~ asks the database for this user only, which is right
  await cache.set(key, orders, { ttl: 60 });  ~~ storing with a time limit is fine
  return orders;
}
== why
Every user shares the key `orders`. The first one to miss fills it, and the next 60 seconds of visitors get those orders. Use `orders:user:` followed by the id.
@end

@deep Redis LRU is approximate
Keeping every key in exact order of use costs memory on each key and work on each read. Redis takes a small random sample of keys instead and evicts the best candidate among them. A setting, `maxmemory-samples`, trades accuracy for CPU time. There are also LFU and random policies, and `volatile-` versions that only consider keys with a TTL.
@end

@ask
? How long should a TTL be?
Ask how wrong the data may be, and for how long. A country list can live for a day. A price shown before payment might allow seconds, or shouldn't be cached.
? Does a TTL replace deleting on write?
Only if stale data for the whole TTL is acceptable. Usually you delete on write and keep the TTL for the cases your delete misses, such as a crash between the two steps.
? What if the delete fails?
The old value stays until it expires. Systems that care retry it from a durable list, or read the database's change log and delete from that.
? An interviewer says: add a cache to this. What do you say first?
Which read is too slow or too frequent, how wrong the answer may be, and for how long. Then name the pattern, the TTL and what happens on a write.
@end

@card In cache-aside, what happens on a write? :: Update the database, then delete the key.
@card Why delete rather than update a cached value? :: Deletes can be repeated and reordered safely. Two updates can land in the wrong order.
@card What is the difference between expiry and eviction? :: Expiry removes what is too old. Eviction removes something to make room, however fresh.
@card A hit ratio goes from 90% to 99%. What happens to database reads? :: They fall tenfold, from 10% of reads to 1%.
