---
title: Load balancers and stateless servers
goal: Spread requests over replaceable servers and survive losing one.
min: 30
needs: sys/one-server
---
You've measured, removed work and made it cheaper, and one server is still too small. Or it's big enough, but when it dies your product is gone until someone notices.

You can **scale up**, which means a bigger machine. Or you can **scale out**: several machines that do the same job, with a **load balancer** in front that hands each request to one of them.

Users type a name, and **DNS** (the internet's lookup from names to addresses) answers with the balancer's address. The servers behind it are never addressed directly, so you can add or replace them without telling anyone.

@quiz You add a second and third server behind a balancer. Now some users are logged out at random, again and again. Why?
- The balancer is losing requests | It delivers every request. It delivers them to different machines.
+ Each server keeps sessions in its own memory, and the next request often reaches a different one | Right. Server A remembers that you signed in. Server B has never heard of you.
- Three servers are still too few for the traffic | Overload gives slow replies and errors for everyone, not sign-outs.
- DNS returns a different address each time | There is one address, the balancer's.

@end

## Servers that remember nothing

A **session** is what the server remembers about a signed-in visitor between requests. The cure for the logouts is to make servers **stateless**: they keep nothing between requests that the next request depends on. State still exists, in a place that all servers share.

@rule Making a server stateless
| What was in the server | Where it goes |
|---|---|
| sessions | a shared store that every server reads, or a signed token the browser sends back |
| uploaded files | object storage (a shared file service), never the local disk |
| data | the database |
| scheduled jobs ("email the report at 9") | one separate scheduler, or three copies of the web server send three emails |

Test: can you destroy any one server right now, and lose nothing except the requests it was handling?
@end

A **signed token** is a small piece of data ("user 7, valid until 15:00") with a signature that only your servers can produce. Any server can check it without looking anything up. The price is that it's hard to **revoke**: a stolen or banned token keeps working until it expires, unless every server checks a shared list, which brings the lookup back.

There's also a shortcut called **sticky sessions**: the balancer remembers which server you got and keeps sending you there. It works until that server dies or is replaced, and then those users are signed out. It also spreads load unevenly, because a server can't hand its heavy users to a new one.

@spot py This code runs on four servers behind a balancer. Which line breaks sign-in?
== code
import time
PRICES = {"basic": 5, "pro": 12}  ~~ the same constants on every server, so any of them can answer
db = connect(DATABASE_URL)  ~~ each server has its own connection to the one shared database
sessions = {}  #!!

def sign_in(user, password):
    if db.check_password(user, password):
        token = new_token()
        sessions[token] = (user, time.time() + 3600)  ~~ this writes to whatever `sessions` is; with a shared store this line could stay much the same
        return token
== why
`sessions = {}` is a dictionary in one process's memory. The other three servers have their own, empty ones. Keep sessions in a shared store, or issue a signed token.
@end

## Choosing a server

A balancer works at one of two levels, named after layers of the network model.

- **Layer 4** forwards whole connections, using only the address and the port number. It's fast and doesn't care what's inside.
- **Layer 7** reads the HTTP request. It can send `/api` to one group and `/images` to another, and it can **end TLS** (decrypt the HTTPS traffic) so the servers don't have to. It does more work per request.

@rule Ways to pick a server
| Method | Picks | Good when |
|---|---|---|
| round robin | each in turn | requests cost about the same |
| weighted | in turn, bigger machines more often | machines differ |
| least connections | the one with the fewest requests in progress | some requests take far longer than others |
| hash of a key | the same server for the same user or item | the server keeps a useful local copy for that key |
| two random choices | two at random, then the less loaded | many balancers choose at once |

Every method chooses only among servers that are currently healthy.
@end

The last one sounds odd. With many balancers working from slightly old load figures, "pick the least loaded" makes all of them pile onto the same quiet server. Choosing the better of two random ones avoids that and still steers away from busy servers.

@code py Round robin that skips the dead
`pick()` returns the next healthy server's name, taking turns, or `None` if all are down.
== starter
class Balancer:
    def __init__(self, servers):
        self.servers = servers
        self.down = set()

    def pick(self):
        return self.servers[0]
== solution
class Balancer:
    def __init__(self, servers):
        self.servers = servers
        self.down = set()
        self.at = 0

    def pick(self):
        for _ in self.servers:
            s = self.servers[self.at % len(self.servers)]
            self.at += 1
            if s not in self.down:
                return s
        return None
== tests
b = Balancer(["a", "b", "c"])
check("takes turns", [b.pick() for _ in range(4)], ["a", "b", "c", "a"])
b.down.add("b")
got = [b.pick() for _ in range(4)]
check("shares between the two that are left", sorted(got), ["a", "a", "c", "c"])
b.down.update(["a", "c"])
check("all down", b.pick(), None)
b.down.clear()
check("recovers", b.pick() is not None, True)
== wrong
class Balancer:
    def __init__(self, servers):
        self.servers = servers; self.down = set(); self.at = 0
    def pick(self):
        up = [s for s in self.servers if s not in self.down]
        s = self.servers[self.at % len(self.servers)]; self.at += 1
        if s in self.down: return up[0] if up else None
        return s
== hint
Keep a counter of whose turn it is, and use `%` to wrap round.
== hint
Try each server at most once per call. If none is healthy, return `None`.
== why
The tempting shortcut, "if it's down, use the first healthy one", gives that one server double the work. Skipping to the next in line keeps the shares equal.
@end

@code py Least connections
`start()` picks the healthy server with the fewest requests in progress (the earlier one in the list on a tie), counts the new request against it and returns its name, or `None`. `done(name)` records that a request on that server finished.
== starter
class Balancer:
    def __init__(self, servers):
        self.servers = servers
        self.down = set()
        self.active = {s: 0 for s in servers}

    def start(self):
        return None

    def done(self, name):
        pass
== solution
class Balancer:
    def __init__(self, servers):
        self.servers = servers
        self.down = set()
        self.active = {s: 0 for s in servers}

    def start(self):
        up = [s for s in self.servers if s not in self.down]
        if not up:
            return None
        best = min(up, key=lambda s: self.active[s])
        self.active[best] += 1
        return best

    def done(self, name):
        self.active[name] -= 1
== tests
b = Balancer(["a", "b", "c"])
check("fills evenly", [b.start() for _ in range(3)], ["a", "b", "c"])
b.done("b")
check("the freed one is next", b.start(), "b")
b.done("c")
b.down.add("c")
check("never a dead one", b.start() in ("a", "b"), True)
b.down.update(["a", "b"])
check("all down", b.start(), None)
== wrong
class Balancer:
    def __init__(self, servers):
        self.servers = servers; self.down = set(); self.active = {s: 0 for s in servers}
    def start(self):
        best = min(self.servers, key=lambda s: self.active[s]); self.active[best] += 1; return best
    def done(self, name): self.active[name] -= 1
== hint
First make the list of healthy servers.
== hint
`min(up, key=lambda s: self.active[s])` returns the first of the smallest.
== why
A server stuck on slow requests keeps a high count, so new requests go elsewhere. Round robin would keep feeding it its turn.
@end

## Noticing that a server died

The balancer finds out in two ways. A **passive** check watches real requests and notices failures. An **active** check calls an address such as `/health` every few seconds, whether or not anyone is using the server.

@walk text A crash, and then a deploy
== step
| row In rotation: A | B | C
| time = 0 s
Three servers. The balancer calls `/health` on each every 5 s, and removes one after 3 failures in a row. Those two numbers are settings you choose.
== step
| time = 2 s
| B = crashed
B dies. The balancer doesn't know yet, and keeps sending it a third of the requests. Those fail, unless the balancer retries them elsewhere.
== step
| row In rotation: A | C
| time = 15 s
The checks at 5, 10 and 15 s failed. B is removed. Faster checks find a crash sooner and also remove healthy servers more often, after one slow moment.
== step
| ask: Now you replace A with new code. What should happen to the requests A is handling? :: A gets no new ones and finishes those | they're cut off and A stops at once | they're moved to C halfway
| A = draining
This is **connection draining**: stop sending new requests, wait (up to a limit) for the current ones to finish, then stop the process.
== step
| row In rotation: C | A2
| A = stopped
The new copy passes its health check and joins. Replace one server at a time and nobody sees the deploy.
@end

What should `/health` test? If it only proves the process can answer, a server that lost its database connection looks fine. But suppose every server's check runs a query on the **shared** database. When the database is slow for a moment, every check fails together, and the balancer removes **every** server, including the pages that needed no database at all. A check should fail for problems that are this server's own.

@quiz The database is briefly slow. Every server's health check queries it, so all of them are marked dead. What did the check get wrong?
- It ran too rarely | Checking more often would remove them sooner.
+ It tested something all servers share, so it can't tell one bad server from a shared problem | Right. Removing a server helps only if another one would do better.
- It should have restarted the database | A health check reports on a server. Restarting a slow database usually makes things worse.

@end

The balancer is one machine too. So it runs as a pair: **active-passive**, where a standby takes over the address if the first stops, or **active-active**, where both serve at once. Cloud balancers are built this way for you.

## Spare capacity

Losing a server moves its work to the others. **N+1** means: run one more server than you need, so that after losing any one, the rest stay under your target load.

@viz Three servers at 80%, and one dies
Each server can do 500 requests a second. The number under it is its load.
== draw
edges = [("balancer", "A"), ("balancer", "B"), ("balancer", "C")]
at = {"balancer": (1, 0), "A": (0, 1.3), "B": (1, 1.3), "C": (2, 1.3)}
def look(total, up, note, bad=None, ask=None):
    each = total / len(up)
    sub = {s: (f"{each / 500:.0%}" if s in up else "dead") for s in "ABC"}
    show(graph(edges, at=at, directed=True, sub=sub, bad=bad), vars(requests_per_s=total, each=round(each)), note=note, ask=ask)
look(1200, "ABC", "1,200 requests a second over three servers is 400 each, or 80%.", ask=("B dies. What load do A and C get?", ["120% each", "80% each", "100% each"]))
look(1200, "AC", "The same 1,200 now lands on two: 600 each, and each can do 500. Queues grow without limit, requests time out, and a second server may well fall over.", bad="B")
show(graph([("balancer", s) for s in "ABCD"], at={"balancer": (1.5, 0), "A": (0, 1.3), "B": (1, 1.3), "C": (2, 1.3), "D": (3, 1.3)}, directed=True, sub={s: "60%" for s in "ABCD"}), vars(requests_per_s=1200, each=300), note="With four servers, each does 300, or 60%.")
show(graph([("balancer", s) for s in "ABCD"], at={"balancer": (1.5, 0), "A": (0, 1.3), "B": (1, 1.3), "C": (2, 1.3), "D": (3, 1.3)}, directed=True, sub={"A": "80%", "B": "dead", "C": "80%", "D": "80%"}, bad="B"), vars(requests_per_s=1200, each=400), note="Lose one and three carry 400 each, 80%. They survive, though with less room than you'd like. To stay under 70% after a loss you need five.")
@end

@code py How many servers?
Return the fewest servers such that, after **one** of them is lost, each remaining server's load is at most `target` of its `capacity` in requests per second.
== starter
import math

def servers_needed(rps, capacity, target):
    return math.ceil(rps / capacity)

print(servers_needed(1200, 500, 0.7))
== solution
import math

def servers_needed(rps, capacity, target):
    return math.ceil(rps / (capacity * target)) + 1

print(servers_needed(1200, 500, 0.7))
== tests
check("the example", servers_needed(1200, 500, 0.7), 5)
check("a tiny site still needs two", servers_needed(20, 500, 0.7), 2)
check("lands exactly on the target", servers_needed(1400, 500, 0.7), 5)
check("one request more", servers_needed(1401, 500, 0.7), 6)
== wrong
import math
def servers_needed(rps, capacity, target):
    return math.ceil(rps / (capacity * target))
== wrong
import math
def servers_needed(rps, capacity, target):
    return math.ceil((rps / capacity + 1) / target)
== hint
How much work may one server take? Not all of `capacity`.
== hint
Find how many are needed to carry everything at the target load. Then add the one that may die.
== why
Even 20 requests a second needs two servers if losing one must not stop the site. That second machine is there for availability, not for speed.
@end

**Autoscaling** adds servers when load rises. It reacts late: the load must be measured, a machine started and warmed up, which takes minutes. A sudden spike arrives in seconds, so you keep spare capacity running anyway, and let autoscaling follow the slow rise and fall of the day.

This mission is a simulator with made-up teaching capacities: an app server handles 500 requests a second and a read replica (a read-only copy of the database) 3,000 reads a second. A **CDN** serves fixed files such as images from places near users, so those requests never reach you.

@design first-crowd The first crowd
Your side project was shared in a big group chat and one server is melting. Fix it within the budget, and make sure that losing one app server doesn't hurt.
== why
Most requests were for fixed files, and the CDN took those away for far less than more servers would cost. The balancer then made the remaining servers both useful and replaceable. **First remove work, then add machines.**
@end

@ask
? Does a load balancer make my site faster?
A slow request stays slow. The balancer lets more requests be served at once and keeps the queue on each server short.
? Stateless means no database?
No. The database is where the state went. The servers in front of it are the stateless part.
? A health check returns 200. Is the server healthy?
It proves that one address answered. The sign-in page could still be failing. Watch real error rates too.
@end

@card What makes a server stateless, and why bother? :: It keeps nothing between requests that others don't have, so any server can answer any request and a dead one can be replaced.
@card What is N+1 capacity? :: One server more than the load needs, so losing any one leaves the rest under the target.
@card Why is a health check that queries a shared database risky? :: A database problem fails every server's check at once, and the balancer removes them all.
