---
title: Load balancers and stateless servers
goal: Spread requests over replaceable servers and survive losing one.
min: 20
v: 2
needs: sys/one-server
---
It's 9 in the evening and your one server has crashed. Every customer gets an error until somebody wakes up and restarts it.

You could buy a bigger machine, which is called **scaling up**. It helps with load, and it's still one machine. Or you can run several machines that do the same job, which is **scaling out**.

@pic Bigger, or more
<svg viewBox="0 0 460 190">
  <text x="110" y="24">scale up</text>
  <rect class="box" x="55" y="40" width="110" height="120" rx="10"/>
  <text x="110" y="105">1 big</text>
  <text class="soft" x="110" y="184">still dies alone</text>
  <text x="340" y="24">scale out</text>
  <rect class="main" x="240" y="70" width="60" height="60" rx="8"/>
  <rect class="main" x="310" y="70" width="60" height="60" rx="8"/>
  <rect class="main" x="380" y="70" width="60" height="60" rx="8"/>
  <text class="soft" x="340" y="184">others carry on</text>
</svg>
== alt
Scale up is one big machine. Scale out is three smaller machines side by side.
@end

Several machines need something in front that hands each request to one of them. That is a **load balancer**.

@flow Who talks to whom
== between Browser | Load balancer | Server A | Server B
== steps
1 > 2 GET /orders
2 > 3 pass it on
3 > 2 the response
2 > 1 the response
1 > 2 GET /orders again
2 > 4 pass it on
== note
DNS gives the browser the balancer's address. The browser never sees the servers.
@end

@word load balancer, load balancers :: A machine that receives every request and passes each one to one of several servers.
@word scale out, scaling out, scale up, scaling up :: Scaling out means adding more machines. Scaling up means getting a bigger one.

@quiz You add a second and third server behind a balancer. Now some users are logged out at random, again and again. Why?
- The balancer is losing requests | It delivers every request. It delivers them to different machines.
+ Each server keeps sessions in its own memory, and the next request often reaches a different one | Right. Server A remembers that you signed in. Server B has never heard of you.
- Three servers are still too few for the traffic | Overload gives slow replies and errors for everyone, not sign-outs.
- DNS returns a different address each time | There is one address, the balancer's.

@end

## Servers that remember nothing

### Why people get logged out

A **session** is what the server remembers about a signed-in visitor between requests. If it lives in one server's memory, only that server knows about it.

@pic Sessions in memory, or in one shared place
<svg viewBox="0 0 460 240">
  <text class="start" x="10" y="22">in each server's memory</text>
  <rect class="box" x="10" y="36" width="140" height="56" rx="8"/>
  <text x="80" y="60">A</text>
  <text class="soft" x="80" y="82">knows Ana</text>
  <rect class="bad" x="170" y="36" width="140" height="56" rx="8"/>
  <text x="240" y="60">B</text>
  <text class="soft" x="240" y="82">who is Ana?</text>
  <text class="start" x="10" y="132">in a shared store</text>
  <rect class="box" x="10" y="146" width="140" height="36" rx="8"/>
  <text x="80" y="169">A</text>
  <rect class="box" x="170" y="146" width="140" height="36" rx="8"/>
  <text x="240" y="169">B</text>
  <path d="M80 182v12h160v-12M160 194v10"/>
  <rect class="good" x="85" y="204" width="150" height="32" rx="8"/>
  <text x="160" y="225">sessions</text>
</svg>
== alt
Above, server A knows Ana and server B doesn't. Below, both servers ask one shared store that holds the sessions.
@end

The fix is to make servers **stateless**: they keep nothing between requests that the next request depends on. The information still exists, in a place that all servers share.

@word session, sessions :: What a server remembers about a signed-in visitor from one request to the next.
@word stateless :: Keeping nothing between requests that another server would need, so any server can answer any request.

@rule Making a server stateless
| What was in the server | Where it goes |
|---|---|
| sessions | a shared store that every server reads, or a signed token the browser sends back |
| uploaded files | **object storage** (a shared file service), never the local disk |
| data | the database |
| scheduled jobs ("email the report at 9") | one separate scheduler, or three servers send three emails |
@end

The test: can you destroy any one server right now and lose nothing except the requests it was handling?

### Two other answers, and their price

A **signed token** ("user 7, valid until 15:00") carries a signature only your servers can make. Any server can check it without looking anything up. It's hard to **revoke**, though: a stolen token keeps working until it expires, unless servers check a shared list.

With **sticky sessions** the balancer remembers which server you got and keeps sending you there. If that server dies, you're signed out. Heavy users also stay piled on their old server.

@spot js This code runs on four servers behind a balancer. Which line breaks sign-in? `connect()`, `checkPassword()` and `newToken()` are helpers written elsewhere.
== code
const PRICES = { basic: 5, pro: 12 };  ~~ the same constants on every server, so any of them can answer
const db = connect(DATABASE_URL);  ~~ each server has its own connection to the one shared database
const sessions = new Map();  //!!

async function signIn(user, password) {
  if (await db.checkPassword(user, password)) {
    const token = newToken();
    sessions.set(token, user);  ~~ this writes to whatever `sessions` is; with a shared store this line could stay much the same
    return token;
  }
}
== why
`new Map()` lives in one process's memory. The other three servers have their own, empty ones. Keep sessions in a shared store, or issue a signed token.
@end

## Who gets the next request

### How much the balancer reads

@pic Two kinds of balancer
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="215" height="180" rx="10"/>
  <text class="big" x="117" y="44">layer 4</text>
  <text x="117" y="78">address and port</text>
  <text class="soft" x="117" y="112">passes on the whole</text>
  <text class="soft" x="117" y="134">connection, fast</text>
  <rect class="main" x="235" y="10" width="215" height="180" rx="10"/>
  <text class="big" x="342" y="44">layer 7</text>
  <text x="342" y="78">reads the HTTP</text>
  <text class="code" x="342" y="114">/api → group 1</text>
  <text class="code" x="342" y="144">/img → group 2</text>
</svg>
== alt
A layer 4 balancer looks only at address and port. A layer 7 balancer reads the HTTP request and can send /api and /img to different groups of servers.
@end

The names come from layers of the network model. A layer 7 balancer can also **end TLS**: it decrypts the HTTPS traffic, so the servers don't have to. It does more work per request.

@word layer 4, layer 7 :: A layer 4 balancer forwards connections by address and port. A layer 7 balancer reads the HTTP request and can choose by its path.

### Ways to choose

@rule Ways to pick a server
| Method | Picks | Good when |
|---|---|---|
| round robin | each in turn | requests cost about the same |
| weighted | in turn, bigger machines more often | machines differ |
| least connections | the one with the fewest requests in progress | some requests take far longer |
| hash of a key | the same server for the same user or item | the server keeps a useful local copy |
| two random choices | two at random, then the less loaded | many balancers choose at once |
@end

The last one sounds odd. With many balancers working from slightly old figures, "pick the least loaded" makes them all pile onto the same quiet server. The better of two random ones avoids that.

@code js Round robin that skips the dead
`pick()` returns the next healthy server's name, taking turns, or `null` if all are down.
== starter
class Balancer {
  constructor(servers) {
    this.servers = servers;
    this.down = new Set();
  }
  pick() {
    return this.servers[0];
  }
}

const b = new Balancer(["a", "b", "c"]);
console.log(b.pick(), b.pick());
== solution
class Balancer {
  constructor(servers) {
    this.servers = servers;
    this.down = new Set();
    this.at = 0;
  }
  pick() {
    for (let i = 0; i < this.servers.length; i++) {
      const server = this.servers[this.at % this.servers.length];
      this.at += 1;
      if (!this.down.has(server)) return server;
    }
    return null;
  }
}

const b = new Balancer(["a", "b", "c"]);
console.log(b.pick(), b.pick());
== tests
const t = new Balancer(["a", "b", "c"]);
check("takes turns", [t.pick(), t.pick(), t.pick(), t.pick()], ["a", "b", "c", "a"]);
t.down.add("b");
check("shares between the two that are left", [t.pick(), t.pick(), t.pick(), t.pick()].toSorted(), ["a", "a", "c", "c"]);
t.down.add("a");
t.down.add("c");
check("all down", t.pick(), null);
t.down.clear();
check("recovers", t.pick() !== null, true);
== wrong
class Balancer {
  constructor(servers) {
    this.servers = servers;
    this.down = new Set();
    this.at = 0;
  }
  pick() {
    const up = this.servers.filter((s) => !this.down.has(s));
    const server = this.servers[this.at % this.servers.length];
    this.at += 1;
    if (this.down.has(server)) return up[0] ?? null;
    return server;
  }
}
== hint
Keep a counter of whose turn it is, and use `%` to wrap round.
== hint
Try each server at most once per call. If none is healthy, return `null`.
== why
The tempting shortcut, "if it's down, use the first healthy one", gives that one server double the work. Skipping to the next in line keeps the shares equal.
@end

## When a server dies

### How the balancer finds out

A **passive** check watches real requests and notices failures. An **active** check calls an address such as `/health` every few seconds, whether or not anyone is using the server.

@walk text A crash, and then a new version
== step
| row In rotation: A | B | C
| time = 0 s
A **deploy** is putting new code on the servers. First, a crash. There are three servers, and the balancer calls `/health` on each every 5 s, and removes one after 3 failures in a row. You choose those two numbers.
== step
| time = 2 s
| B = crashed
B dies. The balancer doesn't know yet, and keeps sending it a third of the requests. Those fail, unless the balancer retries them elsewhere.
== step
| row In rotation: A | C
| time = 15 s
The checks at 5, 10 and 15 s failed, so B is removed. Faster checks find a crash sooner and also remove healthy servers more often, after one slow moment.
== step
| ask: Now you replace A with new code. What should happen to the requests A is handling? :: A gets no new ones and finishes those | they're cut off and A stops at once | they're moved to C halfway
| A = draining
This is **connection draining**: stop sending new requests, wait (up to a limit) for the current ones to finish, then stop the process.
== step
| row In rotation: C | A2
| A = stopped
The new copy passes its health check and joins. Replace one server at a time and nobody sees the **deploy**.
@end

@word health check, health checks :: A regular test call the balancer makes to see whether a server can still do its job.

### What `/health` should test

If it only proves the process can answer, a server that lost its database connection looks fine. But suppose every check runs a query on the **shared** database. One slow moment there fails them all, and the balancer removes **every** server. A check should fail for this server's own problems.

@quiz The database is briefly slow. Every server's health check queries it, so all of them are marked dead. What did the check get wrong?
- It ran too rarely | Checking more often would remove them sooner.
+ It tested something all servers share, so it can't tell one bad server from a shared problem | Right. Removing a server helps only if another one would do better.
- It should have restarted the database | A health check reports on a server. Restarting a slow database usually makes things worse.

@end

The balancer is one machine too, so it runs as a pair. In **active-passive**, a standby takes over the address if the first stops. In **active-active**, both serve at once. Cloud balancers do this for you.

## Room for a failure

### One more than you need

Losing a server moves its work to the others. **N+1** means: run one more server than the load needs, so that after losing any one, the rest stay under your target.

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

@word N+1 :: Running one server more than the load needs, so that losing one is safe.

@code js How many servers?
Return the fewest servers such that, after **one** of them is lost, each remaining server's load is at most `target` of its `capacity` in requests a second. `Math.ceil` rounds up.
== starter
function serversNeeded(rps, capacity, target) {
  return Math.ceil(rps / capacity);
}

console.log(serversNeeded(1200, 500, 0.7));
== solution
function serversNeeded(rps, capacity, target) {
  return Math.ceil(rps / (capacity * target)) + 1;
}

console.log(serversNeeded(1200, 500, 0.7));
== tests
check("the example", serversNeeded(1200, 500, 0.7), 5);
check("a tiny site still needs two", serversNeeded(20, 500, 0.7), 2);
check("lands exactly on the target", serversNeeded(1400, 500, 0.7), 5);
check("one request more", serversNeeded(1401, 500, 0.7), 6);
== wrong
function serversNeeded(rps, capacity, target) {
  return Math.ceil(rps / (capacity * target));
}
== wrong
function serversNeeded(rps, capacity, target) {
  return Math.ceil((rps / capacity + 1) / target);
}
== hint
How much work may one server take? Not all of `capacity`.
== hint
Find how many are needed to carry everything at the target load. Then add the one that may die.
== why
Even 20 requests a second needs two servers if losing one must not stop the site. The second machine is there for availability, not for speed.
@end

**Autoscaling** adds servers when load rises. It reacts late, because load has to be measured and a machine started, which takes minutes. A spike arrives in seconds, so keep spare capacity anyway.

## Survive the crowd

### Before the mission

In the simulator below, the capacities are teaching assumptions: an app server handles 500 requests a second, and a **read replica** (a read-only copy of the database) 3,000 reads a second.

It also offers a **CDN**, servers near users that hand out fixed files such as images, so those requests never reach you. And it offers a **cache**, which keeps popular data in memory.

@pic Fixed files can be answered before they reach you
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="55" width="100" height="60" rx="10"/>
  <text x="60" y="91">users</text>
  <path d="M110 85h36"/>
  <path class="solid" d="M146 77l12 8-12 8z"/>
  <rect class="main" x="160" y="55" width="100" height="60" rx="10"/>
  <text x="210" y="91">CDN</text>
  <path d="M260 85h66"/>
  <path class="solid" d="M326 77l12 8-12 8z"/>
  <rect class="box" x="340" y="55" width="110" height="60" rx="10"/>
  <text x="395" y="91">your servers</text>
  <text class="soft" x="210" y="34">images stop here</text>
  <text class="soft" x="210" y="150">the rest goes on</text>
</svg>
== alt
Users reach a CDN first. Images are answered there. Other requests go on to your servers.
@end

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
? An interviewer asks: how would you handle ten times the traffic?
Ask what's full first. Then remove work, make servers stateless, put a balancer in front and add them, with one to spare. Say that the database is now the thing to watch.
@end

@card What makes a server stateless, and why bother? :: It keeps nothing between requests that others don't have, so any server can answer any request and a dead one can be replaced.
@card What is N+1 capacity? :: One server more than the load needs, so losing any one leaves the rest under the target.
@card Why is a health check that queries a shared database risky? :: A database problem fails every server's check at once, and the balancer removes them all.
