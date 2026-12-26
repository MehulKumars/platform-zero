---
title: Stampedes, hot keys and cold caches
goal: Keep the database alive when the cache stops helping.
min: 20
v: 2
needs: sys/caching
---
A shop's site serves 10,000 reads a second. Its database can do 2,000. The cache in front answers 95 of every 100, so all is well.

@pic What the cache holds back
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="50" width="100" height="70" rx="10"/>
  <text x="60" y="91">app</text>
  <path d="M110 85h56"/>
  <path class="solid" d="M166 77l12 8-12 8z"/>
  <rect class="main" x="180" y="30" width="100" height="110" rx="10"/>
  <text x="230" y="91">cache</text>
  <path d="M280 85h56"/>
  <path class="solid" d="M336 77l12 8-12 8z"/>
  <rect class="box" x="350" y="50" width="100" height="70" rx="10"/>
  <text x="400" y="91">database</text>
  <text class="soft" x="145" y="30">10,000 /s</text>
  <text class="soft" x="318" y="30">500 /s</text>
  <text class="soft" x="400" y="150">limit 2,000</text>
</svg>
== alt
10,000 reads a second reach the cache. Only 500 a second go on to the database, whose limit is 2,000.
@end

It works until the moment the cache has nothing to say.

@predict js What happens to the database as the hit ratio drops?
const reads = 10_000;
const capacity = 2_000;
for (const hit of [0.95, 0.8, 0.5, 0]) {
  const load = Math.round(reads * (1 - hit));
  console.log(load, load <= capacity ? "ok" : "over");
}
== options
500 ok\n2000 ok\n5000 over\n10000 over
500 ok\n2000 ok\n5000 ok\n10000 over
9500 over\n8000 over\n5000 over\n0 ok
500 ok\n800 ok\n2000 ok\n2000 ok
== output
500 ok
2000 ok
5000 over
10000 over
== why
The database gets the misses. An emptied cache takes it from 500 reads a second to 10,000, five times what it can do. There's no slow build up to warn you.
== step 5
| out: 500 ok
A normal day.
== step 5
| out: 2000 ok
The hit ratio only fell from 95% to 80%, and the load is already four times higher.
== step 5
| out: 5000 over
| out: 10000 over
An empty cache passes every read through.
@end

There are four ways a cache stops protecting you. An interviewer who likes your cache will ask about them.

## A popular key expires

### Everyone misses at once

Say the home page is read 5,000 times a second and takes 200 ms to rebuild. When its entry expires, every request in the next 200 ms finds nothing. That's 5,000 × 0.2 = 1,000 requests, and each starts the same expensive query.

@flow One key expires
== between Many requests | Cache | Database
== steps
1 > 2 home page?
2 > 1 gone, every one of you
1 > 3 1,000 identical queries
3 . gets slower, so the gap grows
@end

This is a **stampede**. It feeds itself: the extra queries slow the database, the rebuild takes longer, and more requests pile in.

@word ~stampede, stampedes :: Many requests missing the same cached entry at once and all loading it together.

@viz Database queries around one expiry
The key expires at 100 ms. A rebuild takes 200 ms.
== draw
times = list(range(0, 410, 10))
many = [(t, 50 * min(20, max(0, (t - 90) // 10))) for t in times]
one = [(t, 1 if t >= 100 else 0) for t in times]
box = (0, 400, 0, 1050)
def look(upto, lines, note, ask=None):
    show(plot(lines=[([p for p in l if p[0] <= upto], name, *mark) for name, l, mark in lines], x="ms", y="queries started so far", box=box), vars(ms=upto), note=note, ask=ask)
a = ("every miss loads", many, ())
b = ("one loader", one, ("hi",))
look(90, [a], "The key is cached. No request reaches the database.")
look(150, [a], "The key has expired. 5,000 requests a second is 50 every 10 ms, and every one of them starts the query.")
look(400, [a], "The first answer is back at 300 ms and fills the cache. By then 1,000 identical queries have been started.", ask=("If only the first request to miss may load, and the rest wait for it, how many queries run?", ["1", "50", "200"]))
look(400, [a, b], "With one loader per key, the first miss queries and the other 999 wait for its answer. **One** query instead of 1,000.")
@end

### Four defences

@rule Against a stampede
1. **One loader per key.** The first miss loads, the others wait. This is **request coalescing**, or single flight. A lease does it across many servers: the cache lets the first miss load and tells the others to retry shortly.
2. **Serve stale.** Keep the expired value a little longer. One request refreshes it, the rest get the old one at once.
3. **Refresh early.** Near expiry, each request has a small, rising chance of reloading, so one usually does it before anyone misses.
4. **Jitter.** Add randomness to TTLs.
@end

Facebook measured this in its own system. For the keys prone to it, leases cut the peak rate of database queries from 17,000 a second to 1,300.

@code js One loader, and stale answers
Build the decision a cache makes. `get(key, now)` returns `[value, action]`:

- age below `ttl`: `[value, "none"]`
- age from `ttl` up to `ttl + grace`: the old value, with `"refresh"` for the first caller and `"none"` for the rest, until the refresh finishes
- older, or never stored: `[null, "load"]` for the first caller and `[null, "wait"]` for the rest

`put(key, value, now)` stores a loaded value. `failed(key)` reports that the load didn't work.
== starter
class Cache {
  constructor(ttl, grace) {
    this.ttl = ttl;
    this.grace = grace;
    this.data = new Map(); // key -> { value, at }
    this.busy = new Set(); // keys being loaded right now
  }
  get(key, now) {
    const entry = this.data.get(key);
    if (entry) return [entry.value, "none"];
    return [null, "load"];
  }
  put(key, value, now) {
    this.data.set(key, { value, at: now });
  }
  failed(key) {}
}

const c = new Cache(60, 30);
console.log(c.get("home", 0));
== solution
class Cache {
  constructor(ttl, grace) {
    this.ttl = ttl;
    this.grace = grace;
    this.data = new Map(); // key -> { value, at }
    this.busy = new Set(); // keys being loaded right now
  }
  get(key, now) {
    const entry = this.data.get(key);
    if (entry) {
      const age = now - entry.at;
      if (age < this.ttl) return [entry.value, "none"];
      if (age < this.ttl + this.grace) {
        if (this.busy.has(key)) return [entry.value, "none"];
        this.busy.add(key);
        return [entry.value, "refresh"];
      }
    }
    if (this.busy.has(key)) return [null, "wait"];
    this.busy.add(key);
    return [null, "load"];
  }
  put(key, value, now) {
    this.data.set(key, { value, at: now });
    this.busy.delete(key);
  }
  failed(key) {
    this.busy.delete(key);
  }
}

const c = new Cache(60, 30);
console.log(c.get("home", 0));
== tests
const t = new Cache(60, 30);
check("first caller loads", t.get("home", 0), [null, "load"]);
check("the next one waits", t.get("home", 0), [null, "wait"]);
t.put("home", "v1", 1);
check("fresh", t.get("home", 30), ["v1", "none"]);
check("stale: one refreshes", t.get("home", 61), ["v1", "refresh"]);
check("stale: others are served at once", t.get("home", 62), ["v1", "none"]);
t.put("home", "v2", 63);
check("fresh again", t.get("home", 64), ["v2", "none"]);
check("long gone", t.get("home", 500), [null, "load"]);
t.failed("home");
check("after a failure someone else may try", t.get("home", 501), [null, "load"]);
== wrong
class Cache {
  constructor(ttl, grace) {
    this.ttl = ttl;
    this.grace = grace;
    this.data = new Map(); // key -> { value, at }
    this.busy = new Set(); // keys being loaded right now
  }
  get(key, now) {
    const entry = this.data.get(key);
    if (entry) {
      const age = now - entry.at;
      if (age < this.ttl) return [entry.value, "none"];
      if (age < this.ttl + this.grace) {
        if (this.busy.has(key)) return [entry.value, "none"];
        this.busy.add(key);
        return [entry.value, "refresh"];
      }
    }
    if (this.busy.has(key)) return [null, "wait"];
    this.busy.add(key);
    return [null, "load"];
  }
  put(key, value, now) {
    this.data.set(key, { value, at: now });
    this.busy.delete(key);
  }
  failed(key) {}
}

const c = new Cache(60, 30);
console.log(c.get("home", 0));
== hint
Work out the age first, then take the three cases in order.
== hint
`busy` answers "is somebody already fetching this?". Add to it when you hand out `"load"` or `"refresh"`.
== hint
If `failed` leaves the key in `busy`, what does every later caller get?
== why
The failure case is the one that bites. A loader that crashes and never releases its mark leaves everyone waiting, so real leases also expire on their own after a few seconds.
@end

A longer TTL doesn't cure a stampede. It makes it rarer, at the same size, and leaves your data stale for longer.

## Many keys expire together

### Born together, die together

Fill 100,000 entries at midnight with a TTL of one hour, and they all expire at 01:00. Coalescing doesn't help here, because every key is different. The fix is **jitter**: add randomness to each TTL.

@pic The same entries, without and with jitter
<svg viewBox="0 0 460 210">
  <text class="start" x="10" y="22">all one hour</text>
  <path d="M10 90h440"/>
  <rect class="bad" x="300" y="34" width="14" height="56"/>
  <text class="soft" x="307" y="112">01:00</text>
  <text class="start" x="10" y="140">one hour, give or take</text>
  <path d="M10 184h440"/>
  <rect class="good" x="250" y="166" width="20" height="18"/>
  <rect class="good" x="272" y="166" width="20" height="18"/>
  <rect class="good" x="294" y="166" width="20" height="18"/>
  <rect class="good" x="316" y="166" width="20" height="18"/>
  <rect class="good" x="338" y="166" width="20" height="18"/>
  <text class="soft" x="304" y="206">spread over minutes</text>
</svg>
== alt
Without jitter, one tall spike of expiries at 01:00. With jitter, many small ones spread around that time.
@end

@word jitter :: A little randomness added to a time, so that many things don't happen in the same instant.

@code js Spread the expiry times
Return a TTL between `ttl × (1 - spread)` and `ttl × (1 + spread)`. `r` is a random number from 0 up to 1: at 0 give the lowest value, at 0.5 give `ttl`, near 1 the highest.
== starter
function jittered(ttl, spread, r) {
  return ttl;
}

console.log(jittered(3600, 0.1, 0.5));
== solution
function jittered(ttl, spread, r) {
  return ttl * (1 + spread * (2 * r - 1));
}

console.log(jittered(3600, 0.1, 0.5));
== tests
check("lowest", Math.round(jittered(100, 0.1, 0)), 90);
check("middle", Math.round(jittered(100, 0.1, 0.5)), 100);
check("highest", Math.round(jittered(100, 0.1, 1)), 110);
check("another size", Math.round(jittered(3600, 0.25, 0.25)), 3150);
== wrong
function jittered(ttl, spread, r) {
  return ttl * (1 + spread * r);
}
== hint
`2 * r - 1` turns a number from 0 to 1 into a number from -1 to 1.
== why
With a spread of 0.1 on an hour, the 100,000 entries now expire over 12 minutes, about 140 a second, not in one instant.
@end

## Asking for what isn't there

### Misses that never end

Requests for `/product/999999999` miss the cache, miss in the database, and leave nothing to cache, so the next one does it again. This is **cache penetration**, and someone can do it on purpose.

You've met one fix: cache the answer "nothing", with a short TTL. It fails if every request invents a new id.

@word cache penetration :: Reads for things that don't exist, which pass through the cache to the database every time.

### A filter that says "no" for certain

A **Bloom filter** is a small row of bits that answers "might this id exist?". To add an item, a few **hash functions** (which turn text into a number) pick positions, and you set those bits.

@pic Check the same positions again
<svg viewBox="0 0 460 190">
  <text class="start" x="10" y="24">add "cat": set bits 1, 4, 6</text>
  <rect class="box" x="10" y="40" width="55" height="40"/>
  <rect class="main" x="65" y="40" width="55" height="40"/>
  <rect class="box" x="120" y="40" width="55" height="40"/>
  <rect class="box" x="175" y="40" width="55" height="40"/>
  <rect class="main" x="230" y="40" width="55" height="40"/>
  <rect class="box" x="285" y="40" width="55" height="40"/>
  <rect class="main" x="340" y="40" width="55" height="40"/>
  <rect class="box" x="395" y="40" width="55" height="40"/>
  <text x="92" y="66">1</text>
  <text x="257" y="66">1</text>
  <text x="367" y="66">1</text>
  <text class="start" x="10" y="124">ask "dog": bits 1, 3, 6</text>
  <path d="M92 134v14M202 134v14M367 134v14"/>
  <text x="92" y="172">1</text>
  <text x="202" y="172">0</text>
  <text x="367" y="172">1</text>
</svg>
== alt
A row of eight bits. Adding cat sets bits 1, 4 and 6. Asking about dog looks at bits 1, 3 and 6. Bit 3 is still 0, so dog was never added.
@end

@word Bloom filter, Bloom filters :: A small row of bits that can say "certainly not here" or "maybe here".

@code js A small Bloom filter
Write `add` and `might`. The method `positions(item)` is given. It returns the bit positions for an item. Inside it, `Math.imul` and `charCodeAt` mix the letters into a number, and you don't need to change that.
== starter
class Bloom {
  constructor(size, hashes) {
    this.bits = Array(size).fill(0);
    this.hashes = hashes;
  }
  positions(item) { // one position for each hash function
    return Array.from({ length: this.hashes }, (_, i) => {
      let h = 2166136261;
      for (const ch of `${i}:${item}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      return ((h ^ (h >>> 13)) >>> 0) % this.bits.length;
    });
  }
  add(item) {}
  might(item) {
    return true;
  }
}

const f = new Bloom(64, 3);
f.add("cat");
console.log(f.might("cat"), f.might("dog"));
== solution
class Bloom {
  constructor(size, hashes) {
    this.bits = Array(size).fill(0);
    this.hashes = hashes;
  }
  positions(item) { // one position for each hash function
    return Array.from({ length: this.hashes }, (_, i) => {
      let h = 2166136261;
      for (const ch of `${i}:${item}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      return ((h ^ (h >>> 13)) >>> 0) % this.bits.length;
    });
  }
  add(item) {
    for (const p of this.positions(item)) this.bits[p] = 1;
  }
  might(item) {
    return this.positions(item).every((p) => this.bits[p] === 1);
  }
}

const f = new Bloom(64, 3);
f.add("cat");
console.log(f.might("cat"), f.might("dog"));
== tests
const t = new Bloom(1000, 3);
const ids = Array.from({ length: 100 }, (_, n) => "product-" + n);
for (const id of ids) t.add(id);
check("never says no to something added", ids.every((id) => t.might(id)), true);
let falseYes = 0;
for (let n = 0; n < 1000; n++) if (t.might("fake-" + n)) falseYes += 1;
check("turns away most invented ids", falseYes < 100, true);
check("an empty filter has nothing", new Bloom(64, 3).might("x"), false);
== wrong
class Bloom {
  constructor(size, hashes) {
    this.bits = Array(size).fill(0);
    this.hashes = hashes;
  }
  positions(item) { // one position for each hash function
    return Array.from({ length: this.hashes }, (_, i) => {
      let h = 2166136261;
      for (const ch of `${i}:${item}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      return ((h ^ (h >>> 13)) >>> 0) % this.bits.length;
    });
  }
  add(item) {
    for (const p of this.positions(item)) this.bits[p] = 1;
  }
  might(item) {
    return this.positions(item).some((p) => this.bits[p] === 1);
  }
}

const f = new Bloom(64, 3);
f.add("cat");
console.log(f.might("cat"), f.might("dog"));
== hint
`add` sets every position of the item to 1.
== hint
If even one of the item's positions is still 0, could the item have been added?
== why
There are **no false negatives**: "no" is always true, so you can refuse without asking the database. There are some **false positives**, when other items set the same bits. With 1,000 bits, 3 hashes and 100 ids, about 2 invented ids in 100 get through.
@end

## One key, or no keys

### One entry, too popular

A shared cache of several machines gives each key to one of them. If one product gets 500,000 reads a second and a machine manages about 100,000, that machine is overloaded. Adding machines doesn't help, because the key still lives on one. This is a **hot key**.

@pic Copy the hot key
<svg viewBox="0 0 460 190">
  <text x="100" y="24">one copy</text>
  <rect class="bad" x="60" y="40" width="80" height="60" rx="8"/>
  <text class="code" x="100" y="76">p:9</text>
  <text class="soft" x="100" y="130">all reads here</text>
  <text x="340" y="24">several copies</text>
  <rect class="good" x="235" y="40" width="64" height="60" rx="8"/>
  <text class="code" x="267" y="76">9:0</text>
  <rect class="good" x="308" y="40" width="64" height="60" rx="8"/>
  <text class="code" x="340" y="76">9:1</text>
  <rect class="good" x="381" y="40" width="64" height="60" rx="8"/>
  <text class="code" x="413" y="76">9:2</text>
  <text class="soft" x="340" y="130">each takes a share</text>
  <text class="soft" x="230" y="176">a write must delete every copy</text>
</svg>
== alt
On the left one copy of the key takes all reads. On the right three copies on different machines share them.
@end

Store copies under `product:9:0` to `product:9:9` and let each reader pick one at random. Or keep a copy in each app server's own memory for a second. With 50 servers, the shared cache then sees at most 50 reads a second for that key.

@word hot key, hot keys :: One cache entry read so often that the single machine holding it can't keep up.

### An empty cache at full traffic

After a restart, every key misses. This is a **cold start**. **Warm** the cache by loading popular keys before it takes traffic, or **ramp** traffic to it a few percent at a time.

Facebook also kept a small spare pool of cache machines, called the gutter, that takes over when a cache machine stops answering.

Ask one question of every design: can the database carry the load **without** the cache? If it can't, the site is down whenever the cache is. It then needs copies and a warm-up plan, like the database.

@quiz Every night at 03:00 the database spikes for a minute. A batch job fills 2 million product entries at 02:00, with a TTL of one hour. What is it?
- A hot key | The load is spread over 2 million keys.
+ Many keys expiring together, so their TTLs need jitter | Right. They were born in the same few minutes and they die in the same few minutes.
- Cache penetration | The products exist. They were cached an hour ago.
- A cold start | The cache machines didn't restart. The entries expired.

@end

@open Your cache cluster must be restarted at the busiest hour of the day. Reads are 30,000 a second, the hit ratio is 96% and the database manages 3,000 reads a second. Write a plan.
== model
**The numbers:** today the database gets 30,000 × 0.04 = 1,200 reads a second and has room for 1,800 more. An empty cache would send it 30,000, ten times its limit, so a plain restart takes the site down.

**First choice:** don't do it at this hour. If it must happen: restart one cache machine at a time. With ten machines, losing one adds about 2,900 misses a second at worst (a tenth of 30,000, less the few that already missed), which is more than the 1,800 to spare. So even one machine at a time needs care.

Add a new machine **before** removing an old one and warm it, by copying hot keys or by shifting keys to it a few percent at a time. Make sure loads are coalesced. Watch the database's load and latency, and agree beforehand on the number at which you stop. If needed, switch off some expensive optional features for the duration.
== rubric
- Calculates what the database gets today and with an empty cache
- Replaces the cache in parts, not all at once, and checks that one part's misses fit
- Warms or ramps the new cache
- Says what to watch and when to stop
@end

@ask
? Can't the database just queue the extra queries?
It can hold some, but every queued query holds a connection, callers time out and retry, and the queue grows while the answers are already too late to use.
? Should every key have coalescing?
It costs little where the library offers it. It matters for keys that are read often and slow to rebuild.
? Can I delete from a Bloom filter?
Not from this kind: clearing a bit might also remove other items. You rebuild it now and then, or use a counting version.
@end

@card What is a cache stampede, and the main fix? :: A popular key expires and every request reloads it. Let one request load it while the others wait or get the old value.
@card What does jitter on TTLs prevent? :: Many keys expiring in the same instant.
@card What can a Bloom filter be wrong about? :: It can say "maybe" for something never added. It never says "no" for something that was.
@card Why doesn't adding cache machines fix a hot key? :: One key lives on one machine. Copy it locally or under several keys.
