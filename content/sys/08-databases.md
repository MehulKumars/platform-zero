---
title: Databases that grow
goal: Choose between replicas, shards and other stores, and know what each costs you.
min: 14
needs: sys/caching, sql/schema
---
When the database is the bottleneck, go in this order. Each step is harder to undo than the one before:

1. Fix slow queries and add indexes.
2. Cache.
3. A bigger machine.
4. **Replicas**: copies that answer reads.
5. **Shards**: split the data across machines.

@quiz A user saves their profile, the page reloads, and the old version appears. Two seconds later it's right. What happened?
- The save failed | Then it would never have become right.
+ The page read from a replica that hadn't caught up yet | Right: **replication lag**. Fix it by reading from the primary for a few seconds after a user's own write.
- The browser cached the page | Possible, but it wouldn't fix itself in two seconds.

@end

Replicas help with reading only, because every write must happen on all of them. When **writes** are too many, or the data doesn't fit, you need shards. Then the most important decision is the **shard key**.

@quiz You're sharding a chat app's messages. Which key?
- The date | All of today's writes land on one shard: a **hot spot**.
- A random number | Perfectly even, but reading one conversation has to ask every shard.
+ The conversation id | Right. One conversation stays together, and there are many of them. The rule: even spread, and your most common query touches one shard.

@end

@sim ring
With the simple rule `hash(key) % servers`, adding a server moves nearly every key. **Consistent hashing** puts servers and keys on a ring. Add and remove servers, and watch how many keys move.
== why
Only the keys between the new server and its neighbour move: about 1 / n of them. Placing each server at many points on the ring ("virtual nodes") evens out the spread.
@end

@code py Consistent hashing
Each key belongs to the first server clockwise from it. `spot(x)` gives a position on the ring. Write `owner(key, servers)`, and find the place with binary search.
== starter
import hashlib
from bisect import bisect

def spot(x):
    return int(hashlib.md5(x.encode()).hexdigest()[:8], 16)

def owner(key, servers):
    n = len(servers)
    return servers[spot(key) % n]
== solution
import hashlib
from bisect import bisect

def spot(x):
    return int(hashlib.md5(x.encode()).hexdigest()[:8], 16)

def owner(key, servers):
    ring = sorted((spot(f"{s}#{i}"), s) for s in servers for i in range(50))
    i = bisect(ring, (spot(key), "")) % len(ring)
    return ring[i][1]
== tests
keys = [f"user{i}" for i in range(400)]
three = {k: owner(k, ["a", "b", "c"]) for k in keys}
four = {k: owner(k, ["a", "b", "c", "d"]) for k in keys}
moved = [k for k in keys if three[k] != four[k]]
check("fewer than 40% of the keys move", len(moved) < 160, True)
check("they only move to the new server", {four[k] for k in moved}, {"d"})
share = [list(three.values()).count(s) for s in "abc"]
check("nobody holds more than half", max(share) < 200, True)
check("stable", owner("x", ["a", "b"]) == owner("x", ["b", "a"]), True)
== hint
Build a sorted list of `(position, server)`, with several positions per server: `spot(f"{s}#{i}")`.
== hint
`bisect` finds the first position after the key. Past the end, wrap round to 0 with `%`.
@end

@design sensor-flood Sensor flood
Two hundred thousand meters write all day. The current design has three replicas. Do they help?
== why
Replicas did nothing here: the load is writes, and each replica has to do all of them as well. Shards split the writes, and the queue smooths them out. Before spending money, ask: **is it reads or writes?**
@end

| Kind | Good at | Examples |
|---|---|---|
| Relational | relationships, transactions, any question | PostgreSQL, MySQL |
| Key-value | huge numbers of simple lookups | Redis, DynamoDB |
| Document | one self-contained thing per read | MongoDB |
| Column | sums over billions of rows | ClickHouse, BigQuery |
| Search | text and relevance | Elasticsearch |

@ask
? SQL or NoSQL?
Start with a relational database unless you know why not. It handles far more than most people think, and it answers questions you haven't thought of yet.
? What does CAP mean?
If the network between copies breaks, you must choose: refuse some requests (consistent), or answer with data that may be old (available). Most of the time nothing is broken, and the everyday choice is between fast and up to date.
? What is eventual consistency?
Copies may differ for a moment, and agree in the end. Fine for likes, bad for bank balances.
@end

@card Replicas or shards? :: Replicas add capacity for reads. Shards split the data, and so also the writes.
@card What makes a good shard key? :: It spreads load evenly, and your most common query touches only one shard.
