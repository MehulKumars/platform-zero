---
title: More than one server
goal: Spread load, survive a dead machine, and keep servers replaceable.
min: 12
needs: sys/estimation
---
One server has two problems: it can be too slow, and it can die. A bigger one (**scaling up**) helps with the first only. Several behind a **load balancer** (**scaling out**) help with both.

@quiz With three servers, some users keep getting logged out. Why?
- The load balancer is broken | It's doing its job: sending each request to any server.
+ Sessions are kept in one server's memory, and the next request goes to another | Right. Move the state to a shared place, or into a signed cookie. Servers should be **stateless**, so any of them can answer anything.
- Too much traffic | Then everybody would have trouble, not just some.

@end

@code py A load balancer
Send requests to servers in turn, and skip the ones that are down. `pick()` returns the next healthy server's name, or `None` if all are down.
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
check("skips the dead one", "b" not in got and len(set(got)) == 2, True)
b.down.update(["a", "c"])
check("all down", b.pick(), None)
b.down.clear()
check("recovers", b.pick() is not None, True)
== hint
Remember whose turn it is, and use `%` to wrap round.
== hint
Try each server at most once per call. If none is healthy, return None.
== why
This is **round robin**. When requests differ a lot in size, "fewest open connections" works better, because a server stuck on a slow request gets fewer new ones.
@end

@design first-crowd The first crowd
Your side project was shared in a big group chat, and it's falling over. Fix it within the budget, and make sure that losing one server doesn't hurt.
== why
Most of the requests were for images and scripts. The CDN took those away for a fraction of what more servers would cost. Then the load balancer made the remaining servers both useful and replaceable. **First remove work, then add machines.**
@end

@quiz Why does response time explode at 95% load, and not at 100%?
+ Requests don't arrive evenly. The busier the server, the more often one has to queue behind others | Right. In a simple model, waiting grows like 1 / (1 − load): at 50% it doubles, at 90% it's ten times, at 95% twenty.
- The processor gets hot | It might slow down a little, but that isn't the main effect.
- The network fills up | Possible, but the effect appears even with a perfect network.

@end

@ask
? Isn't the load balancer now the thing that can fail?
Yes, so real ones run in pairs or across zones. Cloud providers do that for you.
? What does p99 mean?
99% of requests are faster than this. The average hides the bad ones. If a page makes 50 requests, almost 40% of visitors will hit at least one of those slowest 1%.
? When is a bigger machine the better choice?
Surprisingly often, especially for databases. A single large machine takes you a long way, and it's far simpler to run.
@end

@card What makes a server stateless, and why bother? :: It keeps nothing between requests that others don't have. So any server can answer any request, and a dead one can simply be replaced.
@card Why aim for around 60 to 70% load, and not 95%? :: Waiting time grows like 1 / (1 − load). Near 100% it explodes.
