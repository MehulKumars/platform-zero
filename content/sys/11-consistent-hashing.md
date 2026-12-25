---
title: Moving as few keys as possible
goal: Build a hash ring and say how many keys move when servers change.
min: 26
needs: sys/sharding
---
Three cache servers hold your entries, and each key goes to server `hash(key) % 3`. Traffic grows, so you add a fourth and change the 3 to a 4. To see what that does, take keys whose hashes are 0, 1, 2 and so on.

@predict py How many keys change server?
def moved(keys, before, after):
    return sum(1 for h in keys if h % before != h % after)

print(moved(range(12), 3, 4))
print(moved(range(10100), 100, 101))
== options
3\n100
9\n10000
4\n101
== output
9
10000
== why
Only hashes 0, 1 and 2 keep their place out of every 12. Going from 100 to 101 servers is even worse: 10,000 keys of 10,100 move.
== step 2
| row before, after: 0 | 3
Hash 3 was on server 0 and is now on server 3.
== step 2
| row before, after: 1 | 3
Hash 7 was on server 1 and is now on server 3. The remainder depends on the divisor, so changing the divisor reshuffles nearly everything.
== step 4
| out: 9
From `n` to `n + 1` servers, about `n / (n + 1)` of all keys move.
== step 5
| out: 10000
With 100 servers that's about 99 keys in every 100.
@end

For a cache, every moved key is a miss, so the database gets most of the traffic at once. For a sharded database, every moved key is a row to copy. A new server ought to take its fair share, about a quarter here, and nothing else should move.

## Put servers and keys on a circle

**Consistent hashing** takes the number of servers out of the formula. Picture the hash values as positions round a circle, where after the largest comes 0 again. Each server gets a position by hashing its name, and each key gets one by hashing the key.

@rule Who owns a key
Start at the key's position and go clockwise. The first server you meet owns the key. A key past the last server wraps round to the first.
@end

@viz Three servers, eight keys, then a fourth server
Positions run from 0 to 99, clockwise from the top. They were chosen by hand to keep the picture readable.
== draw
import math
from bisect import bisect
servers = {"A": 10, "B": 45, "C": 75}
keys = {f"k{i + 1}": p for i, p in enumerate([3, 18, 30, 40, 52, 66, 80, 95])}
everything = {**servers, **keys, "D": 35}
at = {n: ((235 + 235 * math.sin(p / 100 * 2 * math.pi)) / 118, (235 - 235 * math.cos(p / 100 * 2 * math.pi)) / 92) for n, p in everything.items()}
def owner(pos, ring):
    order = sorted(ring.items(), key=lambda x: x[1])
    return order[bisect([p for _, p in order], pos) % len(order)][0]
def g(ring, owned=None, hi=None, ok=None):
    names = sorted([*ring, *keys], key=everything.get)
    edges = list(zip(names, names[1:] + names[:1]))
    sub = {n: f"at {everything[n]}" for n in ring}
    sub.update(owned or {k: f"at {p}" for k, p in keys.items()})
    return graph(edges, at={n: at[n] for n in names}, directed=True, sub=sub, hi=hi, ok=ok)
show(g(servers, ok=list(servers)), note="Servers A, B and C sit at positions 10, 45 and 75. The eight keys sit between them.")
owned = {}
first = owner(keys["k3"], servers)
owned = {k: f"at {p}" for k, p in keys.items()}
owned["k3"] = f"goes to {first}"
show(g(servers, owned, hi=["k3", first], ok=[]), note=f"`k3` is at 30. Going clockwise, the first server is at 45: **{first}** owns it.")
before = {k: owner(p, servers) for k, p in keys.items()}
show(g(servers, {k: f"→ {v}" for k, v in before.items()}, ok=list(servers)), note="Every key walks clockwise to a server. `k8`, at 95, passes the top and reaches A.", ask=("A new server D arrives at position 35. Which keys change owner?", ["only those between A and D", "about three quarters of them", "only those between D and B"]))
more = {**servers, "D": 35}
after = {k: owner(p, more) for k, p in keys.items()}
moved = [k for k in keys if before[k] != after[k]]
show(g(more, {k: f"→ {v}" for k, v in before.items()}, hi="D"), note="D lands between A and B. It takes over the stretch from A, at 10, up to itself, at 35.")
show(g(more, {k: f"→ {v}" for k, v in after.items()}, hi=["D", *moved]), note=f"Moved: {' and '.join(moved)}, {len(moved)} of {len(keys)} keys, all from B to D. Every other key is met by the same server as before.")
@end

Removing a server is the same in reverse. Its keys walk on to the next server, and no other key notices. On average a new server takes about `1 / (n + 1)` of the keys.

@sim ring
Add and remove servers, and watch how many keys move each time. Compare with modulo.
== why
Only the keys on the stretch that changes hands move. Spreading each server over many points on the circle makes the shares more equal.
@end

## Finding the owner in code

Keep the server positions in a sorted list. The owner of a position is the first entry after it, which **binary search** finds in a few steps. Python's `bisect(points, x)` returns the index of the first point greater than `x`, or `len(points)` if there's none.

@fill py Wrap round at the end of the circle
== code
from bisect import bisect

points = [10, 45, 75]
names = ["A", "B", "C"]

def owner(pos):
    i = [[bisect]](points, pos) [[%]] len(points)
    return names[i]

print(owner(30), owner(80), owner(5))
== output
B A A
== why
For 80, `bisect` returns 3, one past the end. `3 % 3` is 0, the first server, which is what "keep going clockwise" means.
@end

## One point per server isn't enough

Real positions come from a hash, so they're random, and three random points rarely cut a circle into thirds. The fix is to give each server many positions, called **virtual nodes**, by hashing `A#0`, `A#1` and so on. They're only extra entries in the sorted list. No extra machines exist.

@viz Each server's share of the circle
The same three servers, placed by a real hash with 1, then 10, then 200 positions each.
== draw
import hashlib
def spot(x): return int(hashlib.md5(x.encode()).hexdigest()[:8], 16)
def shares(v):
    ring = sorted((spot(f"{s}#{i}"), s) for s in ["A", "B", "C"] for i in range(v))
    out = {"A": 0, "B": 0, "C": 0}
    for (prev, _), (pos, s) in zip([ring[-1], *ring[:-1]], ring):
        out[s] += (pos - prev) % 2**32
    return {s: 100 * n / 2**32 for s, n in out.items()}
for v in (1, 10, 200):
    sh = shares(v)
    lo, hi = min(sh.values()), max(sh.values())
    show(plot(bars=[(s, round(p, 1)) for s, p in sh.items()], x="server", y="% of keys", box=(0, 3, 0, 70)), vars(points_each=v, smallest=f"{lo:.1f}%", largest=f"{hi:.1f}%"),
         note={1: "One point each. A fair share is 33%, and these are far from it.", 10: "Ten points each. Many short stretches, and the lucky and unlucky ones start to cancel.", 200: "Two hundred points each. All three are close to a third."}[v])
@end

Virtual nodes help twice more. A bigger machine can be given more points, so that it takes more keys. And when a server dies, its many small stretches pass to many different neighbours, so one server doesn't inherit the whole load.

@code py A ring with virtual nodes
Write `owner(key, servers)` with 100 positions per server, at `spot(f"{server}#{i}")`.
== starter
import hashlib
from bisect import bisect

def spot(x):
    return int(hashlib.md5(x.encode()).hexdigest()[:8], 16)

def owner(key, servers):
    return servers[spot(key) % len(servers)]
== solution
import hashlib
from bisect import bisect

def spot(x):
    return int(hashlib.md5(x.encode()).hexdigest()[:8], 16)

def owner(key, servers):
    ring = sorted((spot(f"{s}#{i}"), s) for s in servers for i in range(100))
    i = bisect(ring, (spot(key), "")) % len(ring)
    return ring[i][1]
== tests
keys = [f"user{i}" for i in range(600)]
three = {k: owner(k, ["a", "b", "c"]) for k in keys}
four = {k: owner(k, ["a", "b", "c", "d"]) for k in keys}
moved = [k for k in keys if three[k] != four[k]]
check("fewer than 35% of the keys move", len(moved) < 210, True)
check("they only move to the new server", {four[k] for k in moved}, {"d"})
check("nobody holds more than 45%", max(list(three.values()).count(s) for s in "abc") < 270, True)
check("the order of the list doesn't matter", all(owner(k, ["c", "a", "b"]) == three[k] for k in keys[:30]), True)
== wrong
import hashlib
from bisect import bisect
def spot(x):
    return int(hashlib.md5(x.encode()).hexdigest()[:8], 16)
def owner(key, servers):
    ring = sorted((spot(s), s) for s in servers)
    return ring[bisect(ring, (spot(key), "")) % len(ring)][1]
== hint
Build a sorted list of `(position, server)` pairs, 100 per server.
== hint
`bisect(ring, (spot(key), ""))` gives the index of the first point at or after the key. Wrap it with `%`.
== why
The position of each point depends only on the server's own name. Adding a server adds points and moves none, which is why keys can only move to the newcomer. A real system builds the sorted list once, when membership changes, and not on every lookup.
@end

## Copies on the ring

To keep N copies of a key, store it on the owner and carry on clockwise until you've met N **different** servers. With virtual nodes, the next point often belongs to a server you already have. Two copies on one machine protect nothing.

@code py Three different machines
`ring` is a sorted list of `(position, server)`. Return the first `n` distinct servers clockwise from `pos`. If there are fewer than `n` servers, return them all.
== starter
from bisect import bisect

def replicas(ring, pos, n):
    i = bisect(ring, (pos, ""))
    return [ring[(i + k) % len(ring)][1] for k in range(n)]
== solution
from bisect import bisect

def replicas(ring, pos, n):
    i = bisect(ring, (pos, ""))
    found = []
    for k in range(len(ring)):
        server = ring[(i + k) % len(ring)][1]
        if server not in found:
            found.append(server)
        if len(found) == n:
            break
    return found
== tests
ring = [(5, "a"), (10, "a"), (20, "b"), (30, "a"), (40, "c"), (50, "b")]
check("skips a repeat", replicas(ring, 0, 3), ["a", "b", "c"])
check("starts after the key", replicas(ring, 35, 2), ["c", "b"])
check("wraps round", replicas(ring, 45, 3), ["b", "a", "c"])
check("fewer servers than copies", replicas(ring, 0, 5), ["a", "b", "c"])
== wrong
from bisect import bisect
def replicas(ring, pos, n):
    i = bisect(ring, (pos, ""))
    return list(dict.fromkeys(ring[(i + k) % len(ring)][1] for k in range(n)))
== hint
Walk at most once round the whole ring, collecting names you haven't got yet.
== hint
Stop as soon as you have `n` of them.
== why
Taking the next `n` points and removing repeats gives fewer than `n` copies. You have to keep walking until the count is reached.
@end

@quiz One product page gets 80% of all requests, and its cache server is overloaded. You add three more servers to the ring. What changes for that server?
- Its load drops to about a quarter of what it was | The ring shares out keys. That one key still has one owner.
+ Almost nothing: the hot key still lands on a single server | It may even stay exactly where it was. Copy that key into each app server's memory, or split it into several keys.
- The hot key is now spread across all four | A key has one position, so one owner.
== why
Consistent hashing answers "where does each key go, and what moves when servers change?" It has nothing to say about how popular each key is.
@end

@why Why the circle
Amazon's Dynamo needed to add machines one at a time, while running, without reshuffling the whole store. With a ring, a change affects only the neighbours of the point that changed. Plain random points gave uneven load and ignored that machines differ in size, so Dynamo added virtual nodes. The cost is a list of points that every router has to hold and agree on.
@end

@deep The other common answer: fixed slots
Many systems use a table. Redis Cluster splits keys into 16,384 **hash slots**, `CRC16(key) mod 16384`, and records which node holds each slot. The divisor never changes, so keys never change slot. Adding a node means moving some slots to it and updating the table. You choose exactly what moves, and in return something has to keep the table and hand it to clients.
@end

@ask
? Do all the machines need the same ring?
Yes. Two routers with different server lists will send one key to different places. The list has to be shared, often through a system that uses consensus, which is two lessons away.
? Who copies the data when a server joins?
The system does, from the neighbours that lose a stretch. The ring only says what should move. For a plain cache nothing is copied: the moved keys miss once and are reloaded.
? How many virtual nodes?
Often around a hundred or more per machine. More points mean a more even split and a bigger list to search and share.
@end

@card On a hash ring, which server owns a key? :: The first server clockwise from the key's position.
@card How many keys move when a ring goes from n to n+1 servers? :: About 1/(n+1), all of them to the new server.
@card What are virtual nodes for? :: Many points per machine even out the shares. They aren't extra machines.
