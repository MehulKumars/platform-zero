---
title: One oven, quickest first
pattern: Heap
level: 2
core: no
lesson: dsa/heaps
sig: bake_order(arrive:int[], minutes:int[])->int[]
time: O(n log n)
space: O(n)
decoys: O(n²), O(n), O(total minutes)
limits: up to 20,000 orders; 0 ≤ arrival ≤ 1,000,000,000; 1 ≤ minutes ≤ 1,000,000
---
A bakery has one oven that bakes one order at a time. Order `i` comes in at minute `arrive[i]` and bakes for `minutes[i]`. Whenever the oven is free, it takes the waiting order with the fewest minutes, the lowest `i` on a tie. An order arriving that very minute counts as waiting. If nothing waits, the oven idles. Return the order numbers as baked, or `[]` for none.
== cases
[0, 1, 2], [5, 4, 2] => [0, 2, 1]
[10, 0], [1, 3] => [1, 0]
[0, 0, 0], [4, 2, 4] => [1, 0, 2]
[], [] => []
[0, 3, 3], [3, 9, 1] => [0, 2, 1]
[5, 0, 100], [2, 1, 1] => [1, 0, 2]
== notes
Order 0 is alone at minute 0. At minute 5 both others wait and order 2 is quicker.
The list isn't sorted by arrival: order 1 comes first.
Order 1 is quickest. Orders 0 and 2 tie, so the lower number goes first.
== hint
At the moment the oven becomes free, which orders are even allowed to be chosen?
== hint
The waiting group only grows as time passes. If you feed orders into it in arrival order, you never have to look at an order that hasn't arrived.
== hint
Keep the order numbers sorted by arrival, a position in that list, a clock, and a heap of `(minutes, number)` for the waiting orders. When the heap is empty, move the clock to the next arrival.
== solution
import heapq

def bake_order(arrive, minutes):
    coming = sorted(range(len(arrive)), key=lambda i: arrive[i])
    waiting = []
    done = []
    clock = 0
    nxt = 0
    while len(done) < len(arrive):
        if not waiting and arrive[coming[nxt]] > clock:
            clock = arrive[coming[nxt]]
        while nxt < len(coming) and arrive[coming[nxt]] <= clock:
            i = coming[nxt]
            heapq.heappush(waiting, (minutes[i], i))
            nxt += 1
        took, i = heapq.heappop(waiting)
        done.append(i)
        clock += took
    return done
== brute
def bake_order(arrive, minutes):
    left, t, out = set(range(len(arrive))), 0, []
    while left:
        ready = [i for i in left if arrive[i] <= t]
        if not ready:
            t = min(arrive[i] for i in left); continue
        i = sorted(ready, key=lambda j: (minutes[j], j))[0]
        left.remove(i); out.append(i); t += minutes[i]
    return out
== gen
def gen(rng, n):
    return [[rng.randint(0, 12) for _ in range(n)], [rng.randint(1, 4) for _ in range(n)]]
def big(rng):
    return [[0] * 20000, [rng.randint(1, 1000000) for _ in range(20000)]]
== slow
def bake_order(arrive, minutes):
    n = len(arrive)
    used = [False] * n
    clock, out = 0, []
    while len(out) < n:
        best = -1
        for i in range(n):
            if not used[i] and arrive[i] <= clock and (best < 0 or minutes[i] < minutes[best]):
                best = i
        if best < 0:
            clock = min(arrive[i] for i in range(n) if not used[i])
            continue
        used[best] = True
        out.append(best)
        clock += minutes[best]
    return out
== wrong
def bake_order(arrive, minutes):
    return sorted(range(len(arrive)), key=lambda i: (arrive[i], minutes[i], i))
== wrong
import heapq
def bake_order(arrive, minutes):
    coming = sorted(range(len(arrive)), key=lambda i: arrive[i])
    waiting, done, clock, nxt = [], [], 0, 0
    while len(done) < len(arrive):
        if not waiting and arrive[coming[nxt]] > clock:
            clock = arrive[coming[nxt]]
        while nxt < len(coming) and arrive[coming[nxt]] < clock or (not waiting and nxt < len(coming) and arrive[coming[nxt]] == clock):
            i = coming[nxt]
            heapq.heappush(waiting, (minutes[i], i))
            nxt += 1
        took, i = heapq.heappop(waiting)
        done.append(i)
        clock += took
    return done
== approach
The direct solution keeps a clock and, each time the oven is free, reads the whole list to find the orders that have arrived and aren't baked yet, then picks the quickest. Every choice reads all `n` orders again, including baked ones and ones far in the future, so it takes about `n²` steps.

Two facts remove that work. Orders become available in arrival order, so if you sort them by arrival once, a single position in that list tells you who is still to come. And an order that has arrived stays available until it's baked, so the waiting group can be kept between choices. All you ever ask of the group is "which is the quickest?", and a min-heap answers that.

1. Sort the order numbers by arrival.
2. If nothing is waiting, move the clock forward to the next arrival.
3. Push every order with arrival `≤ clock` into the heap as `(minutes, number)`.
4. Pop one, record it, add its minutes to the clock, and repeat.

The tuple settles ties: equal minutes compare by order number. Sorting costs O(n log n), and each order is pushed and popped once at O(log n) each, so the total is O(n log n) with O(n) space.
== pitfalls
Sorting everything by arrival and length once. In `[0, 1, 2], [5, 4, 2]` order 2 arrives last but is baked before order 1.
Using `<` when admitting orders. In `[0, 3, 3], [3, 9, 1]` the oven frees at minute 3, exactly when two orders arrive, and both must be in the choice.
Not moving the clock when the heap is empty. `[10, 0], [1, 3]` leaves the oven idle from minute 3 to 10, and popping an empty heap crashes.
Assuming the input is already sorted by arrival. `[10, 0]` isn't.
== follow
There are now three identical ovens. What changes?
Keep a second min-heap of the minutes at which the ovens become free. Take the earliest free oven, admit every order that has arrived by then, and give it the quickest one, pushing its new free time back. If several ovens are free at once, you also need a rule for which one takes the order.
== draw
import heapq
arrive = [0, 1, 2, 3, 20]; minutes = [5, 4, 2, 4, 1]
coming = sorted(range(5), key=lambda i: arrive[i]); waiting = []; done = []; clock = 0; nxt = 0
rows = lambda hi=None: grid([arrive, minutes], row_names=["arrives", "minutes"], col_names=range(5), ok=[(r, c) for c in done for r in (0, 1)], hi=hi)
q = lambda: queue([f"#{i}: {m} min" for m, i in sorted(waiting)], name="waiting, quickest first")
show(4, rows(), q(), vars(clock=clock), note="Five orders, numbered 0 to 4. Here they're already in arrival order.")
while len(done) < 5:
    if not waiting and arrive[coming[nxt]] > clock:
        clock = arrive[coming[nxt]]
        show(11, rows(), q(), vars(clock=clock), note=f"Nothing is waiting, so the oven idles and the clock jumps to minute {clock}, the next arrival.")
    new = []
    while nxt < 5 and arrive[coming[nxt]] <= clock:
        i = coming[nxt]; heapq.heappush(waiting, (minutes[i], i)); nxt += 1; new.append(i)
    if new:
        show(14, rows([(0, i) for i in new]), q(), vars(clock=clock), note=f"Everything that arrived by minute {clock} joins the waiting orders: {', '.join('#' + str(i) for i in new)}.", **({"ask": ("Which order does the oven take now?", ["#2", "#1", "#3"])} if clock == 5 else {}))
    took, i = heapq.heappop(waiting)
    done.append(i); clock += took
    show(18, rows(), q(), array(done, name="done"), vars(clock=clock), note=f"Order #{i} is the quickest waiting one, ties going to the lower number. It bakes for {took} min, so the oven is free again at {clock}.")
show(20, rows(), array(done, name="done", ok=range(5)), note="Every order has been baked once. Each was pushed and popped one time.")
