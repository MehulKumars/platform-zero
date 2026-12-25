---
title: Caching patterns and freshness
goal: Choose a cache pattern, expiry and eviction for a given read, and say how stale it can be.
min: 30
needs: sys/scaling
---
Your servers are now easy to multiply, and they all ask the same database the same questions. Most of those questions repeat: the same popular product, the same home page, thousands of times an hour.

A **cache** keeps a copy of an answer somewhere closer or faster than where it came from. Asking the cache and finding the answer is a **hit**. Not finding it is a **miss**. The **hit ratio** is the share of reads that are hits.

@fill py The database only sees the misses. Work out its load at three hit ratios.
== code
reads = 20_000    # per second
for hit in [0.0, 0.9, 0.99]:
    print(hit, round(reads [[*]] ([[1]] - hit)))
== output
0.0 20000
0.9 2000
0.99 200
== why
Going from 90% to 99% sounds like a small gain. It takes the misses from 10 in 100 to 1 in 100, so the database does ten times less work. The last few percent matter most.
@end

Caches exist in layers, and one request may pass several: the **browser** on the user's device, a **CDN** (servers near users), your **app's memory**, a **shared cache** (a separate server such as Redis that keeps keys and values in memory), and the database's own memory, its **buffers**. The closer to the user, the faster the hit, and the harder it is to make the copy go away.

## Who fills the cache

@rule The five patterns
| Pattern | On a read miss | On a write | What you give up |
|---|---|---|---|
| cache-aside | your app loads from the database and stores it | app writes the database, then deletes the key | your code does it all |
| read-through | the **cache** loads from the database itself | as above | needs a cache that can load |
| write-through | as read-through | write goes to the cache, which writes the database before answering | every write waits for both |
| write-behind | as read-through | cache answers at once and writes the database later | if the cache dies first, the write is **lost** |
| refresh-ahead | popular keys are reloaded **before** they expire | any of the above | loads things nobody may ask for again |
@end

Cache-aside is the usual starting point, because it works with any cache and the database stays the truth.

@quiz A game saves each player's position twice a second. The team accepts losing the last few seconds in a crash, and wants the database written far less often. Which pattern?
- Cache-aside | Every save would still be a database write.
- Write-through | Each save waits for the database too, so it writes just as often and is slower.
+ Write-behind | Right. The cache takes every save and writes the latest position now and then. The stated loss of a few seconds is exactly the price of this pattern.
- Refresh-ahead | That's about reloading before expiry. It does nothing for writes.

@end

A copy also needs a way to stop being used. A **TTL** (time to live) is a number of seconds after which an entry counts as gone.

@code py Cache-aside with expiry
Write `get(key)`. Return the cached value if it's younger than `ttl` seconds. Otherwise call `load(key)`, store the result and return it. `load` returns `None` for things that don't exist, and that answer should be cached too. `now()` gives the current time.
== starter
class Cache:
    def __init__(self, load, ttl, now):
        self.load, self.ttl, self.now = load, ttl, now
        self.store = {}    # key -> (value, time stored)

    def get(self, key):
        return self.load(key)
== solution
class Cache:
    def __init__(self, load, ttl, now):
        self.load, self.ttl, self.now = load, ttl, now
        self.store = {}    # key -> (value, time stored)

    def get(self, key):
        entry = self.store.get(key)
        if entry is not None and self.now() - entry[1] < self.ttl:
            return entry[0]
        value = self.load(key)
        self.store[key] = (value, self.now())
        return value
== tests
clock = [0]; calls = []
db = {"a": 1, "none": None}
c = Cache(lambda k: (calls.append(k), db[k])[1], 60, lambda: clock[0])
check("first time loads", c.get("a"), 1)
c.get("a"); clock[0] = 59; c.get("a")
check("then comes from the cache", len(calls), 1)
db["a"] = 2; clock[0] = 60
check("expires after the ttl", c.get("a"), 2)
c.get("none"); c.get("none")
check("remembers 'nothing there' too", calls.count("none"), 1)
== wrong
class Cache:
    def __init__(self, load, ttl, now):
        self.load, self.ttl, self.now = load, ttl, now
        self.store = {}
    def get(self, key):
        hit = self.store.get(key)
        if hit and hit[0] is not None and self.now() - hit[1] < self.ttl:
            return hit[0]
        v = self.load(key); self.store[key] = (v, self.now()); return v
== hint
Store the value together with the time you fetched it.
== hint
Ask whether there **is an entry**, not whether the value is truthy. An entry holding `None` is still a hit.
== why
An answer of "there's nothing here" costs the database as much as any other. Cache it, or anyone can load your database by asking again and again for things that don't exist.
@end

## When the data changes

With cache-aside, a write does two things: update the database, then **delete** the key. The next read misses and loads the new value.

@why Why delete, and why after
You could put the new value into the cache. But two writers can reach the database in one order and the cache in the other, leaving the older value there. Deletes don't care about order, and doing one twice is the same as doing it once. Facebook's engineers, in their paper on memcache (the cache they use), chose deletes because repeating one is harmless.

Delete **after** the database write. If you delete first, a reader can arrive before the write finishes, load the old value and put it back.
@end

@order py Arrange a write so that a reader in the middle of it leaves nothing stale behind.
== lines
db, cache = {"name": "Ana"}, {"name": "Ana"}
db["name"] = "Bo"
print("during:", cache.setdefault("name", db["name"]), "while the database says", db["name"])
cache.pop("name", None)
print("after:", cache.setdefault("name", db["name"]))
== extra
db["name"] = cache["name"]
== output
during: Ana while the database says Bo
after: Bo
== why
`setdefault` acts as a cache-aside read: it returns the cached value, or stores and returns the database's. A reader during the write may still see `Ana`, for a moment. Once the delete has run, the next reader gets `Bo`.
@end

That order is right and still not perfect. Step through two requests that overlap.

@walk py A stale value that stays
== code
def read(key):
    value = cache.get(key)
    if value is None:
        value = db.read(key)
        cache.set(key, value)
    return value

def write(key, value):
    db.write(key, value)
    cache.delete(key)
== step 2 3
| database = Ana
| cache = empty
| R = read, in progress
Request R asks for the name. The cache has nothing, so it's a miss.
== step 4
| R holds = Ana
R reads `Ana` from the database. Then R is delayed: a slow network, or a pause in the program.
== step 9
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

It's rare, because a read has to be slower than a whole write. At thousands of requests a second, rare things happen daily. There are three defences:

- **A TTL as a backstop.** The wrong value lasts at most that long. A TTL doesn't make data correct, it limits how long it stays wrong.
- **Versions.** Store a number that grows with every change, and refuse to replace a value with an older version.
- **Leases.** On a miss the cache hands out a token. It accepts the value only with that token, and a delete cancels the token.

@code py Refuse a stale set with a lease
`get(key)` returns `(value, None)` on a hit, and `(None, token)` on a miss, with a new token. `set(key, value, token)` stores only if `token` is the newest one given for that key and no delete has happened since, and returns whether it stored. `delete(key)` removes the value and cancels the lease.
== starter
class LeaseCache:
    def __init__(self):
        self.data = {}
        self.leases = {}    # key -> the token allowed to set it
        self.count = 0

    def get(self, key):
        return self.data.get(key), None

    def set(self, key, value, token):
        self.data[key] = value
        return True

    def delete(self, key):
        self.data.pop(key, None)
== solution
class LeaseCache:
    def __init__(self):
        self.data = {}
        self.leases = {}    # key -> the token allowed to set it
        self.count = 0

    def get(self, key):
        if key in self.data:
            return self.data[key], None
        self.count += 1
        self.leases[key] = self.count
        return None, self.count

    def set(self, key, value, token):
        if token is None or self.leases.get(key) != token:
            return False
        del self.leases[key]
        self.data[key] = value
        return True

    def delete(self, key):
        self.data.pop(key, None)
        self.leases.pop(key, None)
== tests
c = LeaseCache()
value, t = c.get("name")
check("a miss gives a token", (value, t is not None), (None, True))
c.delete("name")
check("a delete cancels it", c.set("name", "Ana", t), False)
check("so nothing stale is stored", c.get("name")[0], None)
_, t1 = c.get("k")
check("the holder may set", c.set("k", 5, t1), True)
check("then it's a hit", c.get("k"), (5, None))
check("a token works once", c.set("k", 6, t1), False)
_, a = c.get("x")
_, b = c.get("x")
check("an older token is refused", c.set("x", 1, a), False)
check("the newest is accepted", c.set("x", 2, b), True)
== wrong
class LeaseCache:
    def __init__(self):
        self.data = {}; self.leases = {}; self.count = 0
    def get(self, key):
        if key in self.data: return self.data[key], None
        self.count += 1; self.leases[key] = self.count; return None, self.count
    def set(self, key, value, token):
        if self.leases.get(key) != token: return False
        del self.leases[key]; self.data[key] = value; return True
    def delete(self, key):
        self.data.pop(key, None)
== hint
`count` gives you a new number for each token. Remember it under the key.
== hint
`set` compares its token with the one remembered. What must `delete` forget so that the comparison fails?
== why
This is the walkthrough's race, closed: W's delete cancels R's token, so R's late `set` is thrown away and the next reader loads `Bo`.
@end

## When memory fills up

**Expiry** removes an entry because it's too old. **Eviction** removes an entry because the cache needs room, however fresh it is. The rule for choosing what to evict is the **policy**: LRU drops the least recently used, LFU the least frequently used, random picks any.

@predict py A cache holds two keys and uses LRU. How many hits?
cache, hits = [], 0    # oldest use first
for key in "ABACAB":
    if key in cache:
        hits += 1
        cache.remove(key)
    elif len(cache) == 2:
        cache.pop(0)
    cache.append(key)
print(hits, cache)
== options
2 ['A', 'B']
1 ['A', 'B']
3 ['A', 'B']
4 ['A', 'B']
== output
2 ['A', 'B']
== why
A hit moves the key to the young end. That's why `A` survives: it was used again before `C` needed room, so `B` went. A cache that evicted the oldest **arrival** would have dropped `A` and scored one hit.
== step 8
| cache = A B
| hits = 0
The first `A` and `B` miss and fill the cache.
== step 4 5 8
| cache = B A
| hits = 1
`A` is a hit, so it's taken out and put back as the newest.
== step 7 8
| cache = A C
`C` misses with the cache full, and the least recently used, `B`, is evicted.
== step 4 5 8
| cache = C A
| hits = 2
`A` again, still there.
== step 7 8
| cache = A B
`B` misses, having been evicted, and pushes out `C`.
== step 9
| out: 2 ['A', 'B']
Two hits out of six reads.
@end

@code py An LRU cache with OrderedDict
An `OrderedDict` is a dictionary that keeps its keys in an order you can change: `move_to_end(key)` makes a key the newest, and `popitem(last=False)` removes the oldest. Build `get` (returns `None` on a miss) and `put`. Both count as using the key.
== starter
from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = OrderedDict()

    def get(self, key):
        return self.items.get(key)

    def put(self, key, value):
        self.items[key] = value
== solution
from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = OrderedDict()

    def get(self, key):
        if key not in self.items:
            return None
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)
== tests
c = LRU(2)
c.put("a", 1); c.put("b", 2)
check("reads a value", c.get("a"), 1)
c.put("c", 3)
check("evicts the least recently used", (c.get("a"), c.get("b"), c.get("c")), (1, None, 3))
c.put("a", 10); c.put("d", 4)
check("updating counts as use", (c.get("a"), c.get("c"), c.get("d")), (10, None, 4))
check("never more than the capacity", len(c.items), 2)
== wrong
from collections import OrderedDict
class LRU:
    def __init__(self, capacity):
        self.capacity = capacity; self.items = OrderedDict()
    def get(self, key):
        return self.items.get(key)
    def put(self, key, value):
        self.items[key] = value
        if len(self.items) > self.capacity: self.items.popitem(last=False)
== hint
`get` has two jobs: return the value, and mark the key as just used.
== hint
In `put`, writing to a key that's already there doesn't move it. Move it yourself, then check the size.
== why
Without the move in `get` you have a first in, first out cache, which throws away your most popular item as soon as it's the oldest arrival.
@end

In Redis, you pick the policy with a setting. `noeviction`, the default, evicts nothing and returns errors for writes when memory is full. `allkeys-lru` evicts the least recently used of all keys, which suits a plain cache. `volatile-ttl` evicts only keys that have a TTL, those closest to expiring first.

A bigger cache helps only while it lets more of the **popular** items fit. Once they're all in, more memory raises the hit ratio very little.

@deep Redis LRU is approximate
Keeping every key in exact order of use costs memory on each key and work on each read. Redis takes a small random sample of keys instead and evicts the best candidate among them. A setting, `maxmemory-samples`, trades accuracy for CPU time. There are also LFU and random policies, and `volatile-` versions that only consider keys with a TTL.
@end

One rule has no exceptions. If an answer is private, the **owner goes into the key**: `orders:user:7`, never `orders`. A shared cache returns whatever is under the key to whoever asks.

@ask
? How long should a TTL be?
Ask how wrong the data may be, and for how long. A country list can live for a day. A price shown before payment might allow seconds, or shouldn't be cached.
? Does a TTL replace deleting on write?
Only if stale data for the whole TTL is acceptable. Usually you delete on write and keep the TTL for the cases your delete misses, such as a crash between the two steps.
? What if the delete fails?
The old value stays until it expires. Systems that care retry it from a durable list, or read the database's change log and delete from that.
@end

@card In cache-aside, what happens on a write? :: Update the database, then delete the key.
@card Why delete rather than update a cached value? :: Deletes can be repeated and reordered safely. Two updates can land in the wrong order.
@card What is the difference between expiry and eviction? :: Expiry removes what is too old. Eviction removes something to make room, however fresh.
@card A hit ratio goes from 90% to 99%. What happens to database reads? :: They fall tenfold, from 10% of reads to 1%.
