---
kind: capstone
title: A small distributed store
pitch: Shopping carts spread over several servers that keep working when one of them dies, built in one process so you can break it on purpose.
line: sys
kit: py
level: 3
hours: 6
skills: consistent hashing, replication, quorums, read repair, rate limiting
needs: sys/scaling, sys/caching, sys/reliability
stretch: Keep hints for a dead node and hand them over when it returns; Give two writes made at once both a place, and let the cart merge them; Remove old tombstones safely
---
Farah runs the checkout at an online grocery. "Carts live on one database server. On Saturday evenings it falls over, and every cart goes with it. I want them spread over a few machines. If one dies, shoppers shouldn't notice."

She adds two things while packing her bag. "When someone empties their cart, it had better stay empty." And: "Last month one script of a partner asked for the same cart four thousand times a minute."

You'll build the whole thing in one process. A "node" is an object with its own dictionary, and you kill it by setting a flag. No network, so every failure happens exactly when you say, and you can test it.

@start
== starter
import hashlib

def position(text):
    """A number for a string that is the same on every run. (Python's own hash() is not.)"""
    return int.from_bytes(hashlib.md5(text.encode()).digest()[:8], "big")

class Ring:
    def __init__(self, nodes=(), vnodes=100):
        self.vnodes = vnodes
        self.points = []          # sorted list of (position, node name)

    def add(self, node):
        pass

    def remove(self, node):
        pass

    def owners(self, key, n=1):
        return []
@end

@milestone Decide who holds what
Finish `Ring`. Each node is placed on a circle at `vnodes` points, at `position(f"{node}#{i}")`. A key sits at `position(key)`, and `owners(key, n)` returns the first `n` **different** nodes going clockwise (towards larger numbers, then round to the start).
== tests
ring = Ring(["a", "b", "c", "d"])
keys = [f"cart-{i}" for i in range(4000)]
before = {k: ring.owners(k)[0] for k in keys}
shares = [list(before.values()).count(n) / 4000 for n in "abcd"]
check("each of four nodes gets a fair share", all(0.15 < s < 0.35 for s in shares), True)
check("the same key gives the same owner, on any ring built the same way", Ring(["d", "c", "b", "a"]).owners("cart-7", 3), ring.owners("cart-7", 3))
three = ring.owners("cart-7", 3)
check("three owners are three different nodes", (len(three), len(set(three))), (3, 3))
check("asking for more than there are gives them all", sorted(ring.owners("cart-7", 9)), ["a", "b", "c", "d"])
check("an empty ring has no owners", Ring().owners("cart-7", 3), [])
ring.add("e")
moved = [k for k in keys if ring.owners(k)[0] != before[k]]
check("a new node takes keys only for itself", {ring.owners(k)[0] for k in moved}, {"e"})
check("and only about a fifth of them", 0.1 < len(moved) / 4000 < 0.3, True)
ring.remove("e")
check("removing it puts everything back", all(ring.owners(k)[0] == before[k] for k in keys), True)
== hint
Keep `points` sorted. `bisect.insort` adds one in the right place.
== hint
`bisect.bisect(self.points, (position(key),))` finds where to start. It can be one past the end, so index with `%`.
== hint
Walk at most `len(self.points)` steps, and add a node only if you don't have it yet.
== solution
import bisect
import hashlib

def position(text):
    """A number for a string that is the same on every run. (Python's own hash() is not.)"""
    return int.from_bytes(hashlib.md5(text.encode()).digest()[:8], "big")

class Ring:
    def __init__(self, nodes=(), vnodes=100):
        self.vnodes = vnodes
        self.points = []
        for node in nodes:
            self.add(node)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (position(f"{node}#{i}"), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def owners(self, key, n=1):
        """The first n different nodes clockwise from the key."""
        found = []
        start = bisect.bisect(self.points, (position(key),))
        for i in range(len(self.points)):
            node = self.points[(start + i) % len(self.points)][1]
            if node not in found:
                found.append(node)
                if len(found) == n:
                    break
        return found
== why
With `hash(key) % 4`, going from 4 servers to 5 moves about 80% of all keys. On a ring, only the keys that the new node takes over move. The many virtual points are there for fairness: with one point each, one node can easily own half the circle.
@end

@milestone Three copies
Write `Unavailable(Exception)`, `Node` (with `up` and `data`) and `Cluster(names, n=3, w=2, r=2)`. A cluster keeps its nodes in `.nodes`, a dictionary from name to `Node`, and its `Ring` in `.ring`.

- `put(key, value)` writes to every **live** owner of the key. With fewer than `w` live owners it raises `Unavailable` and writes nothing. `None` is not a value: raise `ValueError`.
- `get(key)` asks the live owners, needs at least `r`, and returns the newest value, or `None`.
- `kill(name)`, `revive(name)`, and `peek(name, key)`, which returns one node's `(version, value)` or `None`.

Each write gets a higher version number than the one before, so that copies can be compared.
== tests
c = Cluster(["a", "b", "c", "d", "e"])
c.put("cart-1", ["milk"])
check("what you put is what you get", c.get("cart-1"), ["milk"])
check("a missing key is None", c.get("cart-404"), None)
own = c.ring.owners("cart-1", 3)
check("three nodes hold it, and only they", sorted(x for x in c.nodes if c.peek(x, "cart-1")), sorted(own))
c.kill(own[0])
check("one dead owner and the cart is still there", c.get("cart-1"), ["milk"])
c.put("cart-1", ["milk", "bread"])
check("and can still be changed", c.get("cart-1"), ["milk", "bread"])
c.revive(own[0])
check("a returning node's old copy doesn't win", c.get("cart-1"), ["milk", "bread"])
c.kill(own[0]); c.kill(own[1])
check("two dead owners: reading is refused", raises(Unavailable, c.get, "cart-1"), True)
before = c.peek(own[2], "cart-1")
check("so is writing, and nothing is changed", (raises(Unavailable, c.put, "cart-1", []), c.peek(own[2], "cart-1") == before), (True, True))
check("None is not a value", raises(ValueError, c.put, "cart-2", None), True)
== hint
A counter in the cluster is enough for versions, because every write passes through it. Store `(version, value)` in each node.
== hint
Write one helper that returns the live owners of a key. Both `put` and `get` use it.
== hint
`max(records, key=lambda rec: rec[0])` picks the newest.
== solution
import bisect
import hashlib

def position(text):
    """A number for a string that is the same on every run. (Python's own hash() is not.)"""
    return int.from_bytes(hashlib.md5(text.encode()).digest()[:8], "big")

class Ring:
    def __init__(self, nodes=(), vnodes=100):
        self.vnodes = vnodes
        self.points = []
        for node in nodes:
            self.add(node)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (position(f"{node}#{i}"), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def owners(self, key, n=1):
        """The first n different nodes clockwise from the key."""
        found = []
        start = bisect.bisect(self.points, (position(key),))
        for i in range(len(self.points)):
            node = self.points[(start + i) % len(self.points)][1]
            if node not in found:
                found.append(node)
                if len(found) == n:
                    break
        return found

class Unavailable(Exception):
    pass

class Node:
    def __init__(self, name):
        self.name = name
        self.up = True
        self.data = {}            # key -> (version, value)

class Cluster:
    def __init__(self, names, n=3, w=2, r=2):
        self.nodes = {name: Node(name) for name in names}
        self.ring = Ring(names)
        self.n, self.w, self.r = n, w, r
        self.version = 0

    def kill(self, name):
        self.nodes[name].up = False

    def revive(self, name):
        self.nodes[name].up = True

    def peek(self, name, key):
        """What one node holds: (version, value) or None."""
        return self.nodes[name].data.get(key)

    def _live(self, key):
        return [self.nodes[x] for x in self.ring.owners(key, self.n) if self.nodes[x].up]

    def put(self, key, value):
        if value is None:
            raise ValueError("a value can't be None")
        self._write(key, value)

    def _write(self, key, value):
        live = self._live(key)
        if len(live) < self.w:
            raise Unavailable(f"only {len(live)} of the {self.w} needed copies can be written")
        self.version += 1
        for node in live:
            node.data[key] = (self.version, value)

    def get(self, key):
        live = self._live(key)
        if len(live) < self.r:
            raise Unavailable(f"only {len(live)} of the {self.r} needed copies can be read")
        records = [node.data[key] for node in live if key in node.data]
        if not records:
            return None
        return max(records, key=lambda rec: rec[0])[1]
== why
With `n=3`, `w=2` and `r=2`, any two nodes you read include at least one of the two you wrote, because 2 + 2 > 3. That overlap is the whole promise. `w=1` would be faster and more available, and a read could miss the last write. A real system also has to order writes made by different coordinators, which one counter hides.
@end

@milestone Empty stays empty
Add `delete(key)`. It needs `w` live owners, like a write. A node that took part keeps `(new_version, None)` for the key, and `get` answers `None` for it. Then think about Farah's first remark: a node sleeps through the delete, wakes up with the old cart, and someone reads.
== tests
c = Cluster(["a", "b", "c", "d", "e"])
own = c.ring.owners("cart-9", 3)
c.put("cart-9", ["eggs"])
c.kill(own[0])
c.delete("cart-9")
check("a deleted cart is gone", c.get("cart-9"), None)
c.revive(own[0])
check("the node that slept through it can't bring it back", c.get("cart-9"), None)
c.kill(own[1])
check("not even when another copy is away", c.get("cart-9"), None)
c.revive(own[1])
check("the delete is remembered as a record with a version", c.peek(own[1], "cart-9")[1], None)
c.put("cart-9", ["jam"])
check("a key can be written again after a delete", c.get("cart-9"), ["jam"])
c.delete("never-there")
check("deleting something unknown is fine", c.get("never-there"), None)
c.kill(own[0]); c.kill(own[1])
check("a delete needs enough copies too", raises(Unavailable, c.delete, "cart-9"), True)
== hint
If the delete removes the entry, what do the other nodes have to say against the old copy? Nothing.
== hint
A delete is a write. Store `(new_version, None)`.
== hint
`put` refuses `None`, so put the shared work in a helper that both call.
== solution
import bisect
import hashlib

def position(text):
    """A number for a string that is the same on every run. (Python's own hash() is not.)"""
    return int.from_bytes(hashlib.md5(text.encode()).digest()[:8], "big")

class Ring:
    def __init__(self, nodes=(), vnodes=100):
        self.vnodes = vnodes
        self.points = []
        for node in nodes:
            self.add(node)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (position(f"{node}#{i}"), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def owners(self, key, n=1):
        """The first n different nodes clockwise from the key."""
        found = []
        start = bisect.bisect(self.points, (position(key),))
        for i in range(len(self.points)):
            node = self.points[(start + i) % len(self.points)][1]
            if node not in found:
                found.append(node)
                if len(found) == n:
                    break
        return found

class Unavailable(Exception):
    pass

class Node:
    def __init__(self, name):
        self.name = name
        self.up = True
        self.data = {}            # key -> (version, value)

class Cluster:
    def __init__(self, names, n=3, w=2, r=2):
        self.nodes = {name: Node(name) for name in names}
        self.ring = Ring(names)
        self.n, self.w, self.r = n, w, r
        self.version = 0

    def kill(self, name):
        self.nodes[name].up = False

    def revive(self, name):
        self.nodes[name].up = True

    def peek(self, name, key):
        """What one node holds: (version, value) or None."""
        return self.nodes[name].data.get(key)

    def _live(self, key):
        return [self.nodes[x] for x in self.ring.owners(key, self.n) if self.nodes[x].up]

    def put(self, key, value):
        if value is None:
            raise ValueError("a value can't be None")
        self._write(key, value)

    def delete(self, key):
        self._write(key, None)

    def _write(self, key, value):
        live = self._live(key)
        if len(live) < self.w:
            raise Unavailable(f"only {len(live)} of the {self.w} needed copies can be written")
        self.version += 1
        for node in live:
            node.data[key] = (self.version, value)

    def get(self, key):
        live = self._live(key)
        if len(live) < self.r:
            raise Unavailable(f"only {len(live)} of the {self.r} needed copies can be read")
        records = [node.data[key] for node in live if key in node.data]
        if not records:
            return None
        return max(records, key=lambda rec: rec[0])[1]
== why
That marker is called a **tombstone**. It costs space for data that is gone, and it can't be thrown away until every copy has heard of the delete. Real stores keep them for days. Remove them too early and deleted items come back, which is a bug people really have shipped.
@end

@milestone Read repair
A node that was away stays stale until the key is written again. Fix it when you notice: during `get`, give every live owner that is behind, or has no copy, the newest record. Count the copies you fix in `.repairs`.
== tests
c = Cluster(["a", "b", "c", "d", "e"])
own = c.ring.owners("cart-3", 3)
c.put("cart-3", ["tea"])
check("healthy reads repair nothing", (c.get("cart-3"), c.repairs), (["tea"], 0))
c.kill(own[0])
c.put("cart-3", ["tea", "rice"])
c.get("cart-3")
check("a dead node is left alone", c.peek(own[0], "cart-3")[1], ["tea"])
c.revive(own[0])
c.get("cart-3")
check("one read brings the stale copy up to date", (c.peek(own[0], "cart-3")[1], c.repairs), (["tea", "rice"], 1))
c.get("cart-3")
check("and the next read has nothing to do", c.repairs, 1)
c.kill(own[1])
c.delete("cart-3")
c.revive(own[1])
c.get("cart-3")
check("deletes are repaired too", c.peek(own[1], "cart-3")[1], None)
c.kill(own[2]); c.put("cart-new", 1)
d = c.ring.owners("cart-new", 3)
c.nodes[d[0]].data.pop("cart-new", None)
c.revive(own[2])
c.get("cart-new")
check("a copy that is missing altogether is filled in", c.peek(d[0], "cart-new")[1], 1)
== hint
You already find the newest record in `get`. Compare each live node's record with it.
== hint
`node.data.get(key) != newest` covers both stale and missing.
== solution
import bisect
import hashlib

def position(text):
    """A number for a string that is the same on every run. (Python's own hash() is not.)"""
    return int.from_bytes(hashlib.md5(text.encode()).digest()[:8], "big")

class Ring:
    def __init__(self, nodes=(), vnodes=100):
        self.vnodes = vnodes
        self.points = []
        for node in nodes:
            self.add(node)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (position(f"{node}#{i}"), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def owners(self, key, n=1):
        """The first n different nodes clockwise from the key."""
        found = []
        start = bisect.bisect(self.points, (position(key),))
        for i in range(len(self.points)):
            node = self.points[(start + i) % len(self.points)][1]
            if node not in found:
                found.append(node)
                if len(found) == n:
                    break
        return found

class Unavailable(Exception):
    pass

class Node:
    def __init__(self, name):
        self.name = name
        self.up = True
        self.data = {}            # key -> (version, value)

class Cluster:
    def __init__(self, names, n=3, w=2, r=2):
        self.nodes = {name: Node(name) for name in names}
        self.ring = Ring(names)
        self.n, self.w, self.r = n, w, r
        self.version = 0
        self.repairs = 0

    def kill(self, name):
        self.nodes[name].up = False

    def revive(self, name):
        self.nodes[name].up = True

    def peek(self, name, key):
        """What one node holds: (version, value) or None."""
        return self.nodes[name].data.get(key)

    def _live(self, key):
        return [self.nodes[x] for x in self.ring.owners(key, self.n) if self.nodes[x].up]

    def put(self, key, value):
        if value is None:
            raise ValueError("a value can't be None")
        self._write(key, value)

    def delete(self, key):
        self._write(key, None)

    def _write(self, key, value):
        live = self._live(key)
        if len(live) < self.w:
            raise Unavailable(f"only {len(live)} of the {self.w} needed copies can be written")
        self.version += 1
        for node in live:
            node.data[key] = (self.version, value)

    def get(self, key):
        live = self._live(key)
        if len(live) < self.r:
            raise Unavailable(f"only {len(live)} of the {self.r} needed copies can be read")
        records = [node.data[key] for node in live if key in node.data]
        if not records:
            return None
        newest = max(records, key=lambda rec: rec[0])
        for node in live:
            if node.data.get(key) != newest:
                node.data[key] = newest
                self.repairs += 1
        return newest[1]
== why
Repair on read costs nothing for healthy keys and fixes what people actually use. A cart nobody opens stays stale, and if more nodes die first, that matters. That is why real stores also compare whole nodes in the background.
@end

@milestone A guard at the door
Protect the store from the partner script. Write `TokenBucket(rate, burst)` with `allow(client, now)`, and `Gateway(cluster, rate=5, burst=10)` with `handle(client, now, op, key, value=None)` returning `(status, body)`:

- `get`: `(200, value)` or `(404, None)`. `put` and `delete`: `(200, None)`.
- too many requests: `(429, {"retry_after": seconds})`, rounded to 2 places. The store is not touched.
- unknown operation or a bad value: 400. Not enough nodes: 503.

A new client starts with a full bucket. `now` is passed in, in seconds, so that tests control the clock.
== tests
c = Cluster(["a", "b", "c"])
g = Gateway(c, rate=2, burst=3)
check("a normal request goes through", g.handle("shop", 0, "put", "k", "v"), (200, None))
check("and reads back", g.handle("shop", 0, "get", "k"), (200, "v"))
g.handle("shop", 0, "get", "k")
check("after the burst comes 429, with when to try again", g.handle("shop", 0, "get", "k"), (429, {"retry_after": 0.5}))
check("other clients are not affected", g.handle("phone", 0, "get", "k"), (200, "v"))
check("a refused write never reaches the store", (g.handle("shop", 0, "put", "k", "new")[0], c.get("k")), (429, "v"))
check("tokens come back with time", [g.handle("shop", 0.5, "get", "k")[0], g.handle("shop", 0.5, "get", "k")[0]], [200, 429])
check("but never more than the burst", [g.handle("shop", 100, "get", "k")[0] for _ in range(4)], [200, 200, 200, 429])
check("a clock that jumps back earns nothing", g.handle("shop", 50, "get", "k")[0], 429)
check("not found, bad request and bad value", (g.handle("x", 0, "get", "nope")[0], g.handle("x", 0, "drop", "k")[0], g.handle("x", 0, "put", "k", None)[0]), (404, 400, 400))
c.kill("a"); c.kill("b")
check("too few nodes is 503, not a crash", g.handle("y", 0, "get", "k")[0], 503)
== hint
Per client, remember two numbers: tokens left, and when you last looked.
== hint
On each request: add `(now - last) * rate`, cap it at `burst`, then spend 1 if you can.
== hint
`now = max(now, last)` keeps a jumping clock from earning tokens or losing them.
== hint
The wait is the missing part of a token divided by the rate.
== solution
import bisect
import hashlib

def position(text):
    """A number for a string that is the same on every run. (Python's own hash() is not.)"""
    return int.from_bytes(hashlib.md5(text.encode()).digest()[:8], "big")

class Ring:
    def __init__(self, nodes=(), vnodes=100):
        self.vnodes = vnodes
        self.points = []
        for node in nodes:
            self.add(node)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (position(f"{node}#{i}"), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def owners(self, key, n=1):
        """The first n different nodes clockwise from the key."""
        found = []
        start = bisect.bisect(self.points, (position(key),))
        for i in range(len(self.points)):
            node = self.points[(start + i) % len(self.points)][1]
            if node not in found:
                found.append(node)
                if len(found) == n:
                    break
        return found

class Unavailable(Exception):
    pass

class Node:
    def __init__(self, name):
        self.name = name
        self.up = True
        self.data = {}            # key -> (version, value)

class Cluster:
    def __init__(self, names, n=3, w=2, r=2):
        self.nodes = {name: Node(name) for name in names}
        self.ring = Ring(names)
        self.n, self.w, self.r = n, w, r
        self.version = 0
        self.repairs = 0

    def kill(self, name):
        self.nodes[name].up = False

    def revive(self, name):
        self.nodes[name].up = True

    def peek(self, name, key):
        """What one node holds: (version, value) or None."""
        return self.nodes[name].data.get(key)

    def _live(self, key):
        return [self.nodes[x] for x in self.ring.owners(key, self.n) if self.nodes[x].up]

    def put(self, key, value):
        if value is None:
            raise ValueError("a value can't be None")
        self._write(key, value)

    def delete(self, key):
        self._write(key, None)

    def _write(self, key, value):
        live = self._live(key)
        if len(live) < self.w:
            raise Unavailable(f"only {len(live)} of the {self.w} needed copies can be written")
        self.version += 1
        for node in live:
            node.data[key] = (self.version, value)

    def get(self, key):
        live = self._live(key)
        if len(live) < self.r:
            raise Unavailable(f"only {len(live)} of the {self.r} needed copies can be read")
        records = [node.data[key] for node in live if key in node.data]
        if not records:
            return None
        newest = max(records, key=lambda rec: rec[0])
        for node in live:
            if node.data.get(key) != newest:
                node.data[key] = newest
                self.repairs += 1
        return newest[1]

class TokenBucket:
    """Each client may burst up to `burst` requests, and then gets `rate` more per second."""

    def __init__(self, rate, burst):
        self.rate, self.burst = rate, burst
        self.clients = {}         # client -> (tokens, time of the last request)

    def allow(self, client, now):
        tokens, last = self.clients.get(client, (self.burst, now))
        now = max(now, last)
        tokens = min(self.burst, tokens + (now - last) * self.rate)
        if tokens < 1:
            self.clients[client] = (tokens, now)
            return False
        self.clients[client] = (tokens - 1, now)
        return True

    def wait(self, client):
        """Seconds until this client has a whole token again."""
        tokens = self.clients.get(client, (self.burst, 0))[0]
        return max(0.0, (1 - tokens) / self.rate)

class Gateway:
    def __init__(self, cluster, rate=5, burst=10):
        self.cluster = cluster
        self.bucket = TokenBucket(rate, burst)

    def handle(self, client, now, op, key, value=None):
        """Returns (status, body)."""
        if not self.bucket.allow(client, now):
            return 429, {"retry_after": round(self.bucket.wait(client), 2)}
        try:
            if op == "get":
                found = self.cluster.get(key)
                return (404, None) if found is None else (200, found)
            if op == "put":
                self.cluster.put(key, value)
                return 200, None
            if op == "delete":
                self.cluster.delete(key)
                return 200, None
            return 400, "unknown operation"
        except ValueError as e:
            return 400, str(e)
        except Unavailable as e:
            return 503, str(e)
== why
A bucket allows short bursts, which real shoppers make, and still caps the long run. Counting per fixed minute is simpler and lets someone send twice the limit around the turn of the minute. With several gateways, each would need to share these numbers, or the limit multiplies.
@end

@milestone One more machine
Saturdays keep growing. Write `add_node(name)`: add it to the ring and move data so that every key is on exactly its current owners, with the newest record. Return how many copies you wrote. Refuse a name that exists (`ValueError`). Refuse while any node is down (`Unavailable`), and change nothing.
== tests
c = Cluster(["a", "b", "c", "d"])
for i in range(600):
    c.put(f"cart-{i}", i)
for i in range(0, 600, 10):
    c.delete(f"cart-{i}")
moved = c.add_node("e")
def holders(key):
    return sorted(x for x in c.nodes if c.peek(x, key))
check("every key is on exactly its three owners", all(holders(f"cart-{i}") == sorted(c.ring.owners(f"cart-{i}", 3)) for i in range(600)), True)
check("the new node holds its share", 200 < len(c.nodes["e"].data) < 520, True)
check("only the new node needed copies", moved, len(c.nodes["e"].data))
check("no cart changed, and deleted ones stayed deleted", all(c.get(f"cart-{i}") == (None if i % 10 == 0 else i) for i in range(600)), True)
check("adding the same node twice is refused", raises(ValueError, c.add_node, "e"), True)
c.kill("b")
check("no moving while a node is down", (raises(Unavailable, c.add_node, "f"), "f" in c.nodes), (True, False))
== hint
First collect the newest record of every key from all nodes. Then add the new node.
== hint
For each key: owners get the record, everyone else drops it.
== hint
Count only the writes where the record was actually different.
== solution
import bisect
import hashlib

def position(text):
    """A number for a string that is the same on every run. (Python's own hash() is not.)"""
    return int.from_bytes(hashlib.md5(text.encode()).digest()[:8], "big")

class Ring:
    def __init__(self, nodes=(), vnodes=100):
        self.vnodes = vnodes
        self.points = []
        for node in nodes:
            self.add(node)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (position(f"{node}#{i}"), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def owners(self, key, n=1):
        """The first n different nodes clockwise from the key."""
        found = []
        start = bisect.bisect(self.points, (position(key),))
        for i in range(len(self.points)):
            node = self.points[(start + i) % len(self.points)][1]
            if node not in found:
                found.append(node)
                if len(found) == n:
                    break
        return found

class Unavailable(Exception):
    pass

class Node:
    def __init__(self, name):
        self.name = name
        self.up = True
        self.data = {}            # key -> (version, value)

class Cluster:
    def __init__(self, names, n=3, w=2, r=2):
        self.nodes = {name: Node(name) for name in names}
        self.ring = Ring(names)
        self.n, self.w, self.r = n, w, r
        self.version = 0
        self.repairs = 0

    def add_node(self, name):
        """Adds a node and moves the keys it now owns. Returns how many copies were written."""
        if name in self.nodes:
            raise ValueError(f"{name} is already in the cluster")
        if any(not node.up for node in self.nodes.values()):
            raise Unavailable("bring every node back before moving data")
        newest = {}
        for node in self.nodes.values():
            for key, record in node.data.items():
                if key not in newest or record[0] > newest[key][0]:
                    newest[key] = record
        self.nodes[name] = Node(name)
        self.ring.add(name)
        moved = 0
        for key, record in newest.items():
            owners = self.ring.owners(key, self.n)
            for other in self.nodes.values():
                if other.name not in owners:
                    other.data.pop(key, None)
                elif other.data.get(key) != record:
                    other.data[key] = record
                    moved += 1
        return moved

    def kill(self, name):
        self.nodes[name].up = False

    def revive(self, name):
        self.nodes[name].up = True

    def peek(self, name, key):
        """What one node holds: (version, value) or None."""
        return self.nodes[name].data.get(key)

    def _live(self, key):
        return [self.nodes[x] for x in self.ring.owners(key, self.n) if self.nodes[x].up]

    def put(self, key, value):
        if value is None:
            raise ValueError("a value can't be None")
        self._write(key, value)

    def delete(self, key):
        self._write(key, None)

    def _write(self, key, value):
        live = self._live(key)
        if len(live) < self.w:
            raise Unavailable(f"only {len(live)} of the {self.w} needed copies can be written")
        self.version += 1
        for node in live:
            node.data[key] = (self.version, value)

    def get(self, key):
        live = self._live(key)
        if len(live) < self.r:
            raise Unavailable(f"only {len(live)} of the {self.r} needed copies can be read")
        records = [node.data[key] for node in live if key in node.data]
        if not records:
            return None
        newest = max(records, key=lambda rec: rec[0])
        for node in live:
            if node.data.get(key) != newest:
                node.data[key] = newest
                self.repairs += 1
        return newest[1]

class TokenBucket:
    """Each client may burst up to `burst` requests, and then gets `rate` more per second."""

    def __init__(self, rate, burst):
        self.rate, self.burst = rate, burst
        self.clients = {}         # client -> (tokens, time of the last request)

    def allow(self, client, now):
        tokens, last = self.clients.get(client, (self.burst, now))
        now = max(now, last)
        tokens = min(self.burst, tokens + (now - last) * self.rate)
        if tokens < 1:
            self.clients[client] = (tokens, now)
            return False
        self.clients[client] = (tokens - 1, now)
        return True

    def wait(self, client):
        """Seconds until this client has a whole token again."""
        tokens = self.clients.get(client, (self.burst, 0))[0]
        return max(0.0, (1 - tokens) / self.rate)

class Gateway:
    def __init__(self, cluster, rate=5, burst=10):
        self.cluster = cluster
        self.bucket = TokenBucket(rate, burst)

    def handle(self, client, now, op, key, value=None):
        """Returns (status, body)."""
        if not self.bucket.allow(client, now):
            return 429, {"retry_after": round(self.bucket.wait(client), 2)}
        try:
            if op == "get":
                found = self.cluster.get(key)
                return (404, None) if found is None else (200, found)
            if op == "put":
                self.cluster.put(key, value)
                return 200, None
            if op == "delete":
                self.cluster.delete(key)
                return 200, None
            return 400, "unknown operation"
        except ValueError as e:
            return 400, str(e)
        except Unavailable as e:
            return 503, str(e)
== why
Refusing while a node is down is the cautious choice: you can't see what it holds, and it would come back with keys placed for the old ring. The price is that you can't grow during an outage, which is sometimes when you want to most. Real systems move data gradually and keep serving while they do. This one stops the world, and it is worth saying so to Farah.
@end
