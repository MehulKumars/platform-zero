---
title: Stampedes, hot keys and cold caches
goal: Keep the database alive when the cache stops helping.
min: 30
needs: sys/caching
---
A cache with a 95% hit ratio lets a database that manages 2,000 reads a second serve a site with 10,000. It works until the moment the cache has nothing to say.

@predict py What happens to the database as the hit ratio drops?
reads, capacity = 10_000, 2_000    # per second
for hit in [0.95, 0.80, 0.50, 0.0]:
    load = round(reads * (1 - hit))
    print(load, "ok" if load <= capacity else "over")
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
The database gets the misses, `1 - hit` of all reads. A restart that empties the cache takes it from 500 reads a second to 10,000, five times what it can do. The failure arrives as a sudden multiplication, with no slow build up to warn you.
== step 4
| out: 500 ok
A normal day.
== step 4
| out: 2000 ok
The hit ratio only fell from 95% to 80%, and the load is already four times higher.
== step 4
| out: 5000 over
| out: 10000 over
An empty cache passes every read through.
@end

This lesson is four ways a cache stops protecting you, and what to do about each.

## Stampede: a popular key expires

Say the home page is read 5,000 times a second and takes 200 ms to rebuild from the database. When its entry expires, every request in the next 200 ms finds nothing. By Little's law that's 5,000 × 0.2 = 1,000 requests, and each one starts the same expensive query.

This is a **stampede**. It feeds itself: the extra queries slow the database, the rebuild takes longer than 200 ms, and more requests pile in.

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

@rule Defences against a stampede
1. **One loader per key.** The first miss loads, the others wait. This is called **request coalescing** or single flight. A lease does it across many servers: the cache gives a token to the first miss and tells the others to retry shortly.
2. **Serve stale.** Keep the expired value a little longer. One request refreshes it, the rest get the old one at once.
3. **Refresh early.** As expiry approaches, each request has a small, rising chance of reloading, so one of them usually does it before anyone misses.
4. **Jitter.** Add randomness to TTLs, so that keys written together don't expire together.
@end

The first three protect one popular key. The fourth protects against many keys at once: if you fill 100,000 entries at midnight with a TTL of one hour, they all expire at 01:00.

@code py Spread the expiry times
Return a TTL between `ttl × (1 - spread)` and `ttl × (1 + spread)`. `r` is a random number from 0 up to 1: at 0 give the lowest value, at 0.5 give `ttl`, near 1 the highest.
== starter
def jittered(ttl, spread, r):
    return ttl
== solution
def jittered(ttl, spread, r):
    return ttl * (1 + spread * (2 * r - 1))
== tests
check("lowest", round(jittered(100, 0.1, 0), 6), 90)
check("middle", round(jittered(100, 0.1, 0.5), 6), 100)
check("highest", round(jittered(100, 0.1, 1), 6), 110)
check("another size", round(jittered(3600, 0.25, 0.25), 6), 3150)
== wrong
def jittered(ttl, spread, r):
    return ttl * (1 + spread * r)
== hint
`2 * r - 1` turns a number from 0 to 1 into a number from -1 to 1.
== why
With a spread of 0.1 on an hour, the 100,000 entries now expire over 12 minutes, about 140 a second, instead of in one instant.
@end

@code py One loader, and stale answers
Build the decision a cache makes. `get(key, now)` returns `(value, action)`:

- age below `ttl`: `(value, "none")`
- age from `ttl` up to `ttl + grace`: the old value, with `"refresh"` for the first caller and `"none"` for the rest, until the refresh finishes
- older, or never stored: `(None, "load")` for the first caller and `(None, "wait")` for the rest

`put(key, value, now)` stores a loaded value. `failed(key)` reports that the load didn't work.
== starter
class Cache:
    def __init__(self, ttl, grace):
        self.ttl, self.grace = ttl, grace
        self.data = {}        # key -> (value, time stored)
        self.busy = set()     # keys being loaded right now

    def get(self, key, now):
        if key in self.data:
            return self.data[key][0], "none"
        return None, "load"

    def put(self, key, value, now):
        self.data[key] = (value, now)

    def failed(self, key):
        pass
== solution
class Cache:
    def __init__(self, ttl, grace):
        self.ttl, self.grace = ttl, grace
        self.data = {}        # key -> (value, time stored)
        self.busy = set()     # keys being loaded right now

    def get(self, key, now):
        entry = self.data.get(key)
        if entry is not None:
            age = now - entry[1]
            if age < self.ttl:
                return entry[0], "none"
            if age < self.ttl + self.grace:
                if key in self.busy:
                    return entry[0], "none"
                self.busy.add(key)
                return entry[0], "refresh"
        if key in self.busy:
            return None, "wait"
        self.busy.add(key)
        return None, "load"

    def put(self, key, value, now):
        self.data[key] = (value, now)
        self.busy.discard(key)

    def failed(self, key):
        self.busy.discard(key)
== tests
c = Cache(ttl=60, grace=30)
check("first caller loads", c.get("home", 0), (None, "load"))
check("the next one waits", c.get("home", 0), (None, "wait"))
c.put("home", "v1", 1)
check("fresh", c.get("home", 30), ("v1", "none"))
check("stale: one refreshes", c.get("home", 61), ("v1", "refresh"))
check("stale: others are served at once", c.get("home", 62), ("v1", "none"))
c.put("home", "v2", 63)
check("fresh again", c.get("home", 64), ("v2", "none"))
check("long gone", c.get("home", 500), (None, "load"))
c.failed("home")
check("after a failure someone else may try", c.get("home", 501), (None, "load"))
== wrong
class Cache:
    def __init__(self, ttl, grace):
        self.ttl, self.grace = ttl, grace
        self.data = {}; self.busy = set()
    def get(self, key, now):
        e = self.data.get(key)
        if e is not None:
            if now - e[1] < self.ttl: return e[0], "none"
            if now - e[1] < self.ttl + self.grace:
                if key in self.busy: return e[0], "none"
                self.busy.add(key); return e[0], "refresh"
        if key in self.busy: return None, "wait"
        self.busy.add(key); return None, "load"
    def put(self, key, value, now):
        self.data[key] = (value, now); self.busy.discard(key)
    def failed(self, key):
        pass
== hint
Work out the age first, then take the three cases in order.
== hint
`busy` answers "is somebody already fetching this?". Add to it when you hand out `"load"` or `"refresh"`.
== hint
If `failed` leaves the key in `busy`, what does every later caller get?
== why
The failure case is the one that bites. A loader that crashes and never releases its mark leaves everyone waiting forever, so real leases also expire on their own after a few seconds.
@end

Facebook measured the difference in its own system. For the keys that were prone to this, leases cut the peak rate of database queries from 17,000 a second to 1,300.

A longer TTL doesn't cure a stampede. It makes it happen less often, at the same size, and leaves your data stale for longer.

## Penetration: asking for what isn't there

Requests for `/product/999999999` miss the cache, miss in the database, and leave nothing behind to cache, so the next one does it again. This is **cache penetration**, and someone can do it on purpose.

You saw one fix: cache the answer "none", with a short TTL. That fails if every request invents a new id. Then a **Bloom filter** helps: a small row of bits that answers "might this id exist?". To add an item, a few **hash functions** (which turn text into a number) pick bit positions, and you set them. To check, you look at the same positions.

@code py A small Bloom filter
Write `add` and `might_have`. `positions` is given.
== starter
import hashlib

class Bloom:
    def __init__(self, size, hashes):
        self.bits = [0] * size
        self.hashes = hashes

    def positions(self, item):
        for i in range(self.hashes):
            digest = hashlib.sha256(f"{i}:{item}".encode()).hexdigest()
            yield int(digest, 16) % len(self.bits)

    def add(self, item):
        pass

    def might_have(self, item):
        return True
== solution
import hashlib

class Bloom:
    def __init__(self, size, hashes):
        self.bits = [0] * size
        self.hashes = hashes

    def positions(self, item):
        for i in range(self.hashes):
            digest = hashlib.sha256(f"{i}:{item}".encode()).hexdigest()
            yield int(digest, 16) % len(self.bits)

    def add(self, item):
        for p in self.positions(item):
            self.bits[p] = 1

    def might_have(self, item):
        return all(self.bits[p] for p in self.positions(item))
== tests
b = Bloom(1000, 3)
ids = [f"product-{n}" for n in range(100)]
for i in ids: b.add(i)
check("never says no to something added", all(b.might_have(i) for i in ids), True)
false_yes = sum(b.might_have(f"fake-{n}") for n in range(1000))
check("turns away most invented ids", false_yes < 100, True)
check("an empty filter has nothing", Bloom(64, 3).might_have("x"), False)
== wrong
import hashlib
class Bloom:
    def __init__(self, size, hashes):
        self.bits = [0] * size; self.hashes = hashes
    def positions(self, item):
        for i in range(self.hashes):
            yield int(hashlib.sha256(f"{i}:{item}".encode()).hexdigest(), 16) % len(self.bits)
    def add(self, item):
        for p in self.positions(item): self.bits[p] = 1
    def might_have(self, item):
        return any(self.bits[p] for p in self.positions(item))
== hint
`add` sets every position of the item to 1.
== hint
If even one of the item's positions is still 0, could the item have been added?
== why
A Bloom filter has **no false negatives**: "no" is always true, so you can reject without asking the database. It has some **false positives**, when other items happen to have set the same bits. With 1,000 bits, 3 hashes and 100 ids, only about 2 invented ids in 100 get through.
@end

## Hot key: one entry, too popular

A shared cache of several machines gives each key to one of them. If one product gets 500,000 reads a second and a machine manages about 100,000, that machine is overloaded. Adding machines doesn't help, because the key still lives on one.

- Keep a copy **in each app server's memory** for a second. With 50 servers, the shared cache now sees at most 50 reads a second for that key.
- Or store **several copies** under `product:9:0` to `product:9:9`, spread over machines, and let each reader pick one at random. A write must now delete all ten.

## Cold start: an empty cache at full traffic

After a restart, every key misses. **Warm** the cache by loading popular keys before it takes traffic, or **ramp** traffic to it a few percent at a time. Facebook kept a small spare pool of cache machines, called the gutter, that takes over when a cache machine stops answering.

Ask one question of every design: can the database carry the load **without** the cache? If it can't, the cache is no longer an optional speed-up. The site is down when it is, so it needs copies, a warm-up plan and the same care as the database.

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
