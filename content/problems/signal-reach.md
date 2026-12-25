---
title: When does everyone know?
pattern: Shortest paths
level: 2
core: yes
lesson: dsa/shortest-paths
sig: last_to_hear(n:int, links:int[][], start:int)->int
time: O(E log V)
space: O(V + E)
decoys: O(V · E), O(V + E), O(E²)
limits: 1 to 20,000 people, numbered from 0; up to 60,000 links; delays of 0 minutes or more
---
News spreads through `n` people. A link `[a, b, t]` means that `a` can get a message to `b` in `t` minutes, one way only. At minute 0 `start` has the news, and everyone who hears it passes it along all their links at once. After how many minutes has the last person heard? Return -1 if someone never does. Someone alone hears at minute 0.
== cases
3, [[0, 1, 5], [0, 2, 1], [2, 1, 2]], 0 => 3
2, [[1, 0, 4]], 0 => -1
1, [], 0 => 0
3, [[0, 1, 0], [1, 2, 0]], 0
3, [[0, 1, 9], [0, 1, 2], [1, 2, 1]], 0
4, [[0, 3, 1], [0, 1, 10], [3, 2, 1], [2, 1, 1]], 0
2, [[0, 1, 7]], 1
== notes
Person 1 hears at minute 3 by way of person 2, sooner than over the 5 minute link.
The only link points towards the start, so person 1 never hears.
There's nobody else to tell.
== hint
When does one particular person hear first, if several routes lead to them? And which of all those times does the question want?
== hint
The person with the earliest pending message can't be reached any sooner, because every other route starts later and delays are never negative.
== hint
Keep a heap of messages as (arrival time, person). Take the earliest, skip it if that person already knows, otherwise record the time and push their links.
== solution
import heapq

def last_to_hear(n, links, start):
    out = [[] for _ in range(n)]
    for a, b, t in links:
        out[a].append((b, t))
    times = {}
    heap = [(0, start)]
    while heap:
        t, p = heapq.heappop(heap)
        if p in times:
            continue
        times[p] = t
        for q, d in out[p]:
            if q not in times:
                heapq.heappush(heap, (t + d, q))
    return max(times.values()) if len(times) == n else -1
== brute
def last_to_hear(n, links, start):
    d = [10**9] * n; d[start] = 0
    for _ in range(n):
        for a, b, t in links: d[b] = min(d[b], d[a] + t)
    return max(d) if max(d) < 10**8 else -1
== gen
def gen(rng, n):
    n = min(n, 6); return [n, [[rng.randrange(n), rng.randrange(n), rng.randint(0, 9)] for _ in range(rng.randint(0, 3 * n))], rng.randrange(n)]
def big(rng):
    return [20000, [[i, i + 1, rng.randint(1, 9)] for i in range(19998, -1, -1)] + [[rng.randrange(20000), 0, 1] for _ in range(100)], 0]
== slow
def last_to_hear(n, links, start):
    d = [float("inf")] * n
    d[start] = 0
    changed = True
    while changed:
        changed = False
        for a, b, t in links:
            if d[a] + t < d[b]:
                d[b] = d[a] + t
                changed = True
    return max(d) if max(d) < float("inf") else -1
== wrong
from collections import deque

def last_to_hear(n, links, start):
    times, todo = {start: 0}, deque([start])
    while todo:
        p = todo.popleft()
        for a, b, t in links:
            if a == p and b not in times:
                times[b] = times[p] + t
                todo.append(b)
    return max(times.values()) if len(times) == n else -1
== approach
Each person hears along their **fastest** route, and the answer is the slowest of those fastest times.

A first attempt goes over every link again and again, lowering a person's time whenever a link offers something sooner, until a whole pass changes nothing. It's correct, but a time can be lowered many times, and a long chain can need one pass per person: every link, V times.

The repeated work comes from passing on times that aren't final. So find a time that is final. Among all messages on their way, take the one that arrives first. Could its receiver hear even earlier by another route? That route would have to go through a message that arrives later, and delays can't be negative. So this time is final. This is Dijkstra's algorithm.

1. Put (0, `start`) in a min-heap, which always hands out its smallest item.
2. Pop the earliest message. If that person already knows, drop it.
3. Otherwise record the time and push one message for each of their links.
4. If all n people got a time, return the largest, else -1.

Each person is settled once and each link is pushed at most once, so there are at most E heap operations of O(log V) each. The graph takes O(V + E) space.
== pitfalls
- Plain breadth-first search counts links, not minutes. In `[[0, 1, 5], [0, 2, 1], [2, 1, 2]]` it gives person 1 the time 5 instead of 3.
- Not skipping old messages. A person can be in the heap twice, and the later copy would overwrite the earlier time.
- Returning the largest recorded time when someone is missing. With `[[1, 0, 4]]` from 0 the answer is -1, not 0.
- Marking a person as done when the message is **pushed**. A faster message may be pushed afterwards.
== follow
Every link takes exactly 1 minute. Do you still need a heap?
No. Messages are then handled in the order they were sent, so an ordinary queue already gives them in time order. That's breadth-first search, in O(V + E). If delays are only 0 or 1, a double-ended queue does the same job: push a 0 delay to the front and a 1 delay to the back.
== draw
links = [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 1), (2, 3, 6), (3, 4, 3)]; n = 5
at = {0: (0, 1), 1: (1.3, 0), 2: (1.3, 2), 3: (2.6, 1), 4: (3.8, 1)}
out_ = {i: [(b, t) for a, b, t in links if a == i] for i in range(n)}
times, pending = {}, [(0, 0)]
def pic(hi=None): return graph(links, at=at, directed=True, hi=hi, ok=[p for p in times if p != hi], sub=times)
show(9, pic(), queue([f"{t}: {p}" for t, p in pending], "messages, earliest first"), note="Person 0 has the news at minute 0. Each message is shown as time: person.")
while pending:
    pending.sort(); t, p = pending.pop(0)
    if p in times:
        show(12, pic(p), queue([f"{t}: {p}" for t, p in pending], "messages, earliest first"), note=f"The message for person {p} at minute {t} is old: they heard at minute {times[p]}. Drop it.")
        continue
    times[p] = t
    for q, d in out_[p]:
        if q not in times: pending.append((t + d, q))
    pending.sort()
    nxt = pending[0] if pending else None
    ask = ("Who is settled next?", [f"person {nxt[1]}", f"person {(nxt[1] + 1) % n}"]) if p == 2 else None
    show(14, pic(p), queue([f"{a}: {b}" for a, b in pending], "messages, earliest first"), note=f"Minute {t} is the earliest message left, so nothing can reach person {p} sooner. Settle them and send their links on.", ask=ask)
show(18, pic(), vars(answer=max(times.values())), note=f"All {n} people have a time. The last one hears at minute {max(times.values())}.")
