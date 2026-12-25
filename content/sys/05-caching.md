---
title: Caching
goal: Keep hot data close, and decide what happens when it goes out of date.
min: 13
needs: sys/scaling
---
A cache works because interest is lopsided: a few links, products or people get most of the attention. Keep those in memory, and most requests never reach the database.

The usual pattern is **cache-aside**: look in the cache, and if it isn't there, ask the database and store the answer.

@code py Cache-aside with expiry
Write `get(key)`. Return a cached value if it's younger than `ttl` seconds. Otherwise call `load(key)` and store the result. `now()` gives the current time.
== starter
class Cache:
    def __init__(self, load, ttl, now):
        self.load, self.ttl, self.now = load, ttl, now
        self.store = {}

    def get(self, key):
        return self.load(key)
== solution
class Cache:
    def __init__(self, load, ttl, now):
        self.load, self.ttl, self.now = load, ttl, now
        self.store = {}

    def get(self, key):
        hit = self.store.get(key)
        if hit and self.now() - hit[1] < self.ttl:
            return hit[0]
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
        if hit and hit[0] is not None and self.now() - hit[1] < self.ttl: return hit[0]
        v = self.load(key); self.store[key] = (v, self.now()); return v
== hint
Store the value together with the time you fetched it.
== why
Caching "there's nothing here" matters. Otherwise anyone can hammer your database by asking for things that don't exist.
@end

@quiz A user changes their name, but keeps seeing the old one for five minutes. What's the simplest fix?
- Switch off caching | You'd lose the benefit everywhere, for one small problem.
+ Delete the cache entry when the name changes | Right. **Delete** rather than update: two updates at the same time could be stored in the wrong order.
- Set the expiry to one second | It works, but most of the benefit is gone.

@end

@quiz At noon, the cache entry for the home page expires. Within a second, 5,000 requests all ask the database for it. What is this, and what helps?
- An attack: block the addresses | They're your normal visitors.
+ A **stampede**: let one request reload it, while the others wait or get the old value | Right. Also spread out the expiry times with a little randomness, so that not everything expires together.
- A cache that's too small | The entry wasn't pushed out, it expired.

@end

@design short-links Short links
Twelve thousand reads a second, and a few links get most of the clicks. Keep it fast, and make sure the site survives when the cache is suddenly empty.
== why
The last condition is the interesting one. If your database only copes **because of** the cache, then a cache restart takes down the whole site. Either have enough capacity behind it, or warm the cache up before it takes traffic.
@end

@ask
? Where can I cache?
In the browser, at a CDN, in the app's memory, in a shared cache such as Redis, and inside the database. The closer to the user, the faster, and the harder to clear.
? What should I **not** cache?
Anything where being out of date does harm (a balance before a payment), things that change with every read, and private data in a shared cache without the user in the key.
? What if it fills up?
Something has to go. LRU, which drops whatever hasn't been used for the longest time, is a good default. You can build one in "Forget the oldest".
@end

@card What is cache-aside? :: Look in the cache. On a miss, load from the database and store it.
@card What is a cache stampede? :: A popular entry expires and thousands of requests reload it at once. Let one reload while the rest wait or get the old value.
