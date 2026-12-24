---
title: Terminus: build a matching engine
goal: Build the heart of an exchange: correct, quick, and tested against a slow version.
min: 32
capstone: yes
needs: quant/orderbook, dsa/heaps
---
Every exchange has a program that receives orders and matches them, millions a second, without a single mistake. "Design an order book" is one of the most common questions in quant developer interviews. You'll build one, and prove that it works.

@quiz A buy order arrives at 105. The cheapest seller asks for 100. At which price do they trade?
- 105, that's what the buyer offered | The seller was there first, at 100.
+ 100 | Right: at the price of the order that was **already in the book**. The new one gets a better price than it asked for.
- 102.50, the middle | That exists in some special auctions, not here.

@end

@code py Step 1: match correctly
`submit(oid, side, price, qty)` with side `"B"` or `"S"` returns a list of trades `(resting order id, price, quantity)`. Best price first, then the oldest. What's left over waits in the book. `best()` returns `(highest bid, lowest ask)`, with `None` for an empty side.
== starter
class Book:
    def __init__(self):
        self.orders = []   # waiting orders: [oid, side, price, qty], oldest first

    def submit(self, oid, side, price, qty):
        trades = []
        return trades

    def best(self):
        return None, None
== solution
class Book:
    def __init__(self):
        self.orders = []

    def submit(self, oid, side, price, qty):
        trades = []
        while qty:
            if side == "B":
                fits = [o for o in self.orders if o[1] == "S" and o[2] <= price]
                top = min(fits, key=lambda o: o[2], default=None)
            else:
                fits = [o for o in self.orders if o[1] == "B" and o[2] >= price]
                top = max(fits, key=lambda o: o[2], default=None)
            if top is None:
                self.orders.append([oid, side, price, qty])
                break
            take = min(qty, top[3])
            trades.append((top[0], top[2], take))
            qty -= take
            top[3] -= take
            if top[3] == 0:
                self.orders.remove(top)
        return trades

    def best(self):
        bids = [o[2] for o in self.orders if o[1] == "B"]
        asks = [o[2] for o in self.orders if o[1] == "S"]
        return max(bids, default=None), min(asks, default=None)
== tests
b = Book()
check("waits", b.submit(1, "S", 101, 5), [])
b.submit(2, "S", 100, 5); b.submit(3, "S", 100, 5)
check("best price first, then the oldest", b.submit(4, "B", 101, 12), [(2, 100, 5), (3, 100, 5), (1, 101, 2)])
check("what's left stays", b.best(), (None, 101))
check("no trade above the limit", b.submit(5, "B", 100, 1), [])
check("both sides", b.best(), (100, 101))
check("the rest goes into the book", (b.submit(6, "S", 100, 4), b.best()), ([(5, 100, 1)], (None, 100)))
== hint
As long as there's quantity left: find the best matching order on the other side. If there's none, put the rest in the book.
== hint
`min` and `max` return the **first** one on a tie. Since the list is in order of arrival, that's the oldest.
== why
Slow, but easy to check. Keep this version: it's about to become your judge.
@end

@code py Step 2: make it quick, and cancel
Now the same with heaps and a queue per price: O(log n) instead of O(n). New: `cancel(oid)` returns whether the order was still waiting. The tests compare it with a slow version over thousands of random orders.
== starter
import heapq
from collections import deque

class Book:
    def __init__(self):
        self.levels = {"B": {}, "S": {}}   # side -> price -> queue of order ids
        self.heaps = {"B": [], "S": []}    # side -> heap of prices (negated for B)
        self.qty = {}                      # order id -> what is left of it

    def submit(self, oid, side, price, qty):
        return []

    def cancel(self, oid):
        return False

    def best(self):
        return None, None
== solution
import heapq
from collections import deque

class Book:
    def __init__(self):
        self.levels = {"B": {}, "S": {}}
        self.heaps = {"B": [], "S": []}
        self.qty = {}

    def _top(self, side):
        heap, levels = self.heaps[side], self.levels[side]
        while heap:
            price = -heap[0] if side == "B" else heap[0]
            queue = levels[price]
            while queue and queue[0] not in self.qty:
                queue.popleft()
            if queue:
                return price
            heapq.heappop(heap)
            del levels[price]
        return None

    def submit(self, oid, side, price, qty):
        trades = []
        other = "S" if side == "B" else "B"
        while qty:
            top = self._top(other)
            if top is None or (top > price if side == "B" else top < price):
                break
            first = self.levels[other][top][0]
            take = min(qty, self.qty[first])
            trades.append((first, top, take))
            qty -= take
            self.qty[first] -= take
            if self.qty[first] == 0:
                del self.qty[first]
        if qty:
            self.qty[oid] = qty
            if price not in self.levels[side]:
                self.levels[side][price] = deque()
                heapq.heappush(self.heaps[side], -price if side == "B" else price)
            self.levels[side][price].append(oid)
        return trades

    def cancel(self, oid):
        return self.qty.pop(oid, None) is not None

    def best(self):
        return self._top("B"), self._top("S")
== tests
import random, time
class Slow:
    def __init__(self): self.o = []
    def submit(self, oid, side, price, qty):
        t = []
        while qty:
            f = [x for x in self.o if x[1] != side and (x[2] <= price if side == "B" else x[2] >= price)]
            if not f: self.o.append([oid, side, price, qty]); break
            x = min(f, key=lambda x: x[2] if side == "B" else -x[2]); k = min(qty, x[3]); t.append((x[0], x[2], k)); qty -= k; x[3] -= k
            if not x[3]: self.o.remove(x)
        return t
    def cancel(self, oid):
        n = len(self.o); self.o = [x for x in self.o if x[0] != oid]; return len(self.o) < n
    def best(self): return max([x[2] for x in self.o if x[1] == "B"], default=None), min([x[2] for x in self.o if x[1] == "S"], default=None)
b = Book(); b.submit(1, "B", 99, 5)
check("cancel", (b.cancel(1), b.cancel(1), b.best()), (True, False, (None, None)))
wrong = None
for seed in range(40):
    r = random.Random(seed); a, s = Book(), Slow()
    for i in range(120):
        if r.random() < 0.25 and i: k = r.randrange(i); x, y = a.cancel(k), s.cancel(k)
        else: arg = (i, r.choice("BS"), r.randint(95, 105), r.randint(1, 9)); x, y = a.submit(*arg), s.submit(*arg)
        if (x, a.best()) != (y, s.best()): wrong = wrong or f"seed {seed}, step {i}: got {x}, should be {y}"
check("agrees with the slow version in 4,800 random steps", wrong, None)
b = Book(); t = time.perf_counter()
for i in range(30000): b.submit(i, "BS"[i % 2], 100 + (i * 7) % 50 * (1 if i % 2 else -1), 1)
check("30,000 orders without slowing down", time.perf_counter() - t < 7, True)
== hint
Cancel **lazily**: just remove the order from `qty`. The queue and heap get tidied up when you next look at the top.
== hint
Write a helper `_top(side)` that skips cancelled orders and empty prices, and returns the best price. Everything else becomes easy.
== hint
Remember to delete a price from `levels` when its queue is empty. Otherwise it's missing from the heap when the price comes back.
== why
Testing the quick version against a slow, simple one is called **differential testing**. It's how you find the case you'd never have thought of. This whole site is tested like that.
@end

@open The interviewer asks: "How would you get this to a million orders per second in C++?" What changes?
== model
"The rules stay, the memory layout changes. Prices move in fixed steps, so I'd use an **array** with one slot per price instead of a map and a heap. The best price is an index that usually moves by only a slot or two. Orders are linked in a list per price, with nodes from a pool allocated at the start, so nothing is allocated while running. An array from order id to node makes cancelling O(1), and that matters most, since the large majority of orders get cancelled. One thread per instrument, no locks, input through a ring buffer. Then measure p99, not the average, and compare it with the slow version all the time."
== rubric
- Array by price instead of tree or heap
- No allocation while running
- Cancelling in O(1), with the reason
- One thread, no locks
- Measures the slowest cases, not the average
@end

@ask
? What other kinds of orders are there?
Market orders (at any price), immediate-or-cancel (the rest doesn't wait), fill-or-kill (all or nothing), and iceberg orders (only part is visible).
? Why whole numbers for prices?
Because 0.1 + 0.2 isn't 0.3. Exchanges count in ticks. A comparison that's wrong by a rounding error would be a wrong trade.
? What do I do with this for my portfolio?
Put it in a repo with the slow version, the random test and a benchmark. In the README, say what you measured, on what machine, and what the slowest 1% looks like.
@end

@card At what price does a trade happen? :: At the price of the order that was already waiting in the book.
@card What is differential testing? :: Running a fast version and a simple, slow one on the same random inputs, and comparing every result.
