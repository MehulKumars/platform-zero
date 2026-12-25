---
title: The half price voucher
pattern: Shortest paths
level: 3
core: no
lesson: dsa/shortest-paths
sig: cheapest_drive(n:int, roads:int[][], start:int, goal:int)->int
time: O(E log V)
space: O(V + E)
decoys: O(E² log V), O(V · E), O(V + E)
limits: 1 to 10,000 towns, numbered from 0; up to 30,000 roads; tolls from 0 to 100,000
---
There are `n` towns, and a road `[a, b, toll]` joins towns `a` and `b` in both directions, costing `toll` each time you drive it. You hold one voucher that halves a single toll, rounded down. You may use it on any one road of your drive, or not at all. Return the cheapest total from town `start` to town `goal`. Return -1 if no route exists, and 0 if you're already there.
== cases
3, [[0, 1, 10], [0, 2, 4], [2, 1, 4]], 0, 1 => 5
3, [[0, 1, 3], [1, 2, 7]], 0, 2 => 6
3, [[0, 1, 5]], 0, 2 => -1
1, [], 0, 0
2, [[0, 1, 1]], 1, 0
4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 8]], 0, 3
2, [[0, 1, 9], [0, 1, 6]], 0, 1
4, [[0, 1, 0], [1, 2, 100], [2, 3, 0]], 0, 3
== notes
The dear direct road, halved to 5, beats the cheap route with one of its 4s halved, which costs 6.
Use the voucher on the toll of 7: 3 plus 3.
Nothing leads to town 2.
== hint
Is the best route with the voucher the same as the best route without it, with its biggest toll halved?
== hint
Standing in a town with the voucher and standing there without it are different situations. Treat each pair of town and voucher as its own place.
== hint
Run Dijkstra on those places. From a place that still has the voucher, every road offers two moves: pay in full and keep it, or pay half and lose it.
== solution
import heapq

def cheapest_drive(n, roads, start, goal):
    near = [[] for _ in range(n)]
    for a, b, toll in roads:
        near[a].append((b, toll))
        near[b].append((a, toll))
    best = {(start, False): 0}
    heap = [(0, start, False)]
    while heap:
        cost, town, used = heapq.heappop(heap)
        if town == goal:
            return cost
        if cost > best[(town, used)]:
            continue
        for to, toll in near[town]:
            moves = [(used, toll)]
            if not used:
                moves.append((True, toll // 2))
            for spent, price in moves:
                if cost + price < best.get((to, spent), float("inf")):
                    best[(to, spent)] = cost + price
                    heapq.heappush(heap, (cost + price, to, spent))
    return -1
== brute
def cheapest_drive(n, roads, start, goal):
    def run(half):
        d = [10**12] * n; d[start] = 0
        for _ in range(n):
            for i, (a, b, t) in enumerate(roads):
                p = t // 2 if i == half else t
                d[b] = min(d[b], d[a] + p); d[a] = min(d[a], d[b] + p)
        return d[goal]
    r = min(run(i) for i in range(-1, len(roads)))
    return r if r < 10**11 else -1
== gen
def gen(rng, n):
    n = min(n, 6); return [n, [[rng.randrange(n), rng.randrange(n), rng.randint(0, 9)] for _ in range(rng.randint(0, 2 * n))], rng.randrange(n), rng.randrange(n)]
def big(rng):
    roads = [[i, i + 1, rng.randint(1, 1000)] for i in range(4999)]
    roads += [[rng.randrange(5000), rng.randrange(5000), rng.randint(5000, 100000)] for _ in range(10000)]
    return [5000, roads, 0, 4999]
== slow
import heapq

def cheapest_drive(n, roads, start, goal):
    def run(half):
        near = [[] for _ in range(n)]
        for i, (a, b, t) in enumerate(roads):
            p = t // 2 if i == half else t
            near[a].append((b, p))
            near[b].append((a, p))
        d, heap = {}, [(0, start)]
        while heap:
            c, x = heapq.heappop(heap)
            if x not in d:
                d[x] = c
                for y, p in near[x]:
                    heapq.heappush(heap, (c + p, y))
        return d.get(goal, float("inf"))
    r = min(run(i) for i in range(-1, len(roads)))
    return r if r < float("inf") else -1
== wrong
import heapq

def cheapest_drive(n, roads, start, goal):
    near = [[] for _ in range(n)]
    for a, b, t in roads:
        near[a].append((b, t))
        near[b].append((a, t))
    heap, seen = [(0, 0, start)], set()
    while heap:
        c, big, x = heapq.heappop(heap)
        if x == goal:
            return c - (big - big // 2)
        if x not in seen:
            seen.add(x)
            for y, t in near[x]:
                heapq.heappush(heap, (c + t, max(big, t), y))
    return -1
== approach
The tempting shortcut is to find the cheapest route and halve its largest toll. It's wrong: a dearer route with one huge toll can win once that toll is halved.

The correct slow method is to halve one road, run a shortest path search, and repeat for every road. That's E searches, and nearly all of each search is the same as the last.

The searches differ only in **when** the voucher is spent. So put that into the position. Instead of "I'm in town 4", say "I'm in town 4 and still have the voucher" or "I'm in town 4 and have used it". This makes two copies of the map. A road keeps you in your copy at full price, or takes you from the first copy to the second at half price. No road leads back, so the voucher can't be used twice.

Now it's an ordinary shortest path with no negative prices, so Dijkstra works.

1. Start at (`start`, unused) with cost 0.
2. Pop the cheapest place. If its town is `goal`, return the cost. Either copy counts.
3. Offer each road at full price, and at half price if the voucher is unused.

The doubled map has 2V places and at most 6E one-way moves, so the search is still O(E log V) with O(V + E) space.
== pitfalls
- Halving the biggest toll on the cheapest route. `[[0, 1, 10], [0, 2, 4], [2, 1, 4]]` gives 6, but the answer is 5.
- One record per town. The cheap arrival that spent the voucher would hide a dearer arrival that still has it.
- Halving with `/`. A toll of 7 halves to 3, not 3.5.
- Only accepting the goal in the "used" copy. When `start` is `goal`, the answer is 0 and the voucher stays in your pocket.
== follow
You now hold k vouchers, each usable once, and at most one per road crossing.
Make k + 1 copies of the map, one for each number of vouchers spent. A half price move goes from copy i to copy i + 1. The search then costs O(kE log(kV)) and needs O(kV) records.
== draw
roads = [(0, 1, 10), (0, 2, 4), (2, 1, 4)]
def places(done, hi=None):
    ns = {"0": (0, 0), "2": (1.6, 0), "1": (3.2, 0), "0'": (0, 2), "2'": (1.6, 2), "1'": (3.2, 2)}
    es = []
    for a, b, t in roads:
        es += [(str(a), str(b), t), (f"{a}'", f"{b}'", t), (str(a), f"{b}'", t // 2)]
    return graph(es, at=ns, directed=True, hi=hi, ok=[p for p in done if p != hi], sub=done, name="top: voucher kept, bottom (with '): voucher used")
label = lambda x, u: f"{x}'" if u else str(x)
best, heap, done = {(0, False): 0}, [(0, 0, False)], {}
show(10, places(done, "0"), note="Each town appears twice. Going from the top row to the bottom row costs half and uses the voucher. Roads work both ways, but only the direction towards town 1 is drawn.", ask=("The direct road from town 0 to town 1 costs 10. What does it cost with the voucher?", ["5", "10"]))
while heap:
    heap.sort(); cost, town, used = heap.pop(0)
    if cost > best[(town, used)]: continue
    done[label(town, used)] = cost
    if town == 1:
        show(14, places(done, label(town, used)), vars(answer=cost), note=f"The cheapest place left is town 1, so the drive costs {cost}: the direct road at half price.")
        show(14, graph([("0", "1", 10), ("0", "2", 4), ("2", "1", 4), ("0", "1'", 5)], at={"0": (0, 0), "2": (1.6, 0), "1": (3.2, 0), "1'": (3.2, 2)}, directed=True, path=[("0", "1'")], name="the winning drive"), note="Compare the other ways in: 4 + 4 = 8 without the voucher, or 4 + 2 = 6 with it. The road that looked worst at full price wins.")
        break
    for a, b, t in roads:
        for x, y in ((a, b), (b, a)):
            if x != town: continue
            for spent, price in [(used, t)] + ([] if used else [(True, t // 2)]):
                if cost + price < best.get((y, spent), 999): best[(y, spent)] = cost + price; heap.append((cost + price, y, spent))
    left = sorted(heap)
    show(23, places(done, label(town, used)), queue([f"{c}: {label(x, u)}" for c, x, u in left], "waiting, cheapest first"), note=f"Settle {label(town, used)} at cost {cost} and offer its roads" + (", full price and half price." if not used else ", at full price only, because the voucher is gone."))
