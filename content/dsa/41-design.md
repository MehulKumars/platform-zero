---
title: Design problems
goal: Combine two structures so that every operation meets its required cost.
min: 45
needs: dsa/hashing, dsa/linked-lists, dsa/heaps, dsa/arrays
---
A design problem hands you a list of operations and a speed for each, and asks you to build the thing. One example: a set that can add, remove and **return a random member**, each in O(1) on average.

@quiz Which single structure does all three in O(1)?
- A Python `set` | Adding and removing are O(1), but it has no positions, so you can't jump to a random member.
- A list | `random.choice` is O(1), but removing a value means searching for it and shifting the rest.
- A dictionary | Like a set, it finds keys and can't pick the k-th one.
+ None of these | Right. Each fails one operation, and the failures are different ones.
@end

@rule How to attack a design problem
1. Write down every operation and the cost it must have.
2. For each plain structure, mark which operation it does too slowly.
3. Combine two whose weak spots don't overlap.
4. Say the **invariant** that links them, a sentence that is true after every call.
5. In every operation that writes, restore that sentence in both structures.
@end

## A set you can pick from

A list picks at random in O(1), and a dictionary finds things in O(1). So keep both: the list `items`, and `where`, which maps each value to its position in the list.

Removing from the middle of a list shifts everything after it. But a set has no order to protect. So move the **last** item into the hole and pop the end.

Invariant: `items[where[x]] == x` for every member, and the list holds exactly the members.

@viz Removing "ivy"
== draw
items = ["ivy", "oak", "fig", "elm"]
where = {x: i for i, x in enumerate(items)}
def pic(**kw): return (array(items, name="items", **kw), table(where, name="where"))
show(*pic(), note="Four members. Each knows its position.")
x = "ivy"
i = where[x]
show(*pic(hi=i), note=f"`where` says {x} is at position {i}.", ask=("Which list item should fill the hole?", ["elm, the last one", "oak, the next one"]))
last = items[-1]
items[i] = last
show(*pic(ok=i, bad=len(items) - 1), note=f"Copy {last} into position {i}. `where` is now out of date for {last}.")
where[last] = i
show(*pic(ok=i, bad=len(items) - 1), note=f"Update `where[{last!r}]` to {i}.")
items.pop()
del where[x]
show(*pic(), note=f"Pop the end and forget {x}. Every entry of `where` points at the right place again.")
@end

@code py Raffle drum
Write `Drum` with `add(x)`, `remove(x)` and `pick()`. `add` and `remove` return `True` if they changed something. `pick` returns a member, each equally likely. All O(1) on average.
== starter
import random

class Drum:
    def __init__(self):
        self.items = []
        self.where = {}

    def add(self, x):
        pass

    def remove(self, x):
        pass

    def pick(self):
        return random.choice(self.items)
== solution
import random

class Drum:
    def __init__(self):
        self.items = []
        self.where = {}

    def add(self, x):
        if x in self.where:
            return False
        self.where[x] = len(self.items)
        self.items.append(x)
        return True

    def remove(self, x):
        if x not in self.where:
            return False
        i = self.where[x]
        last = self.items[-1]
        self.items[i] = last
        self.where[last] = i
        self.items.pop()
        del self.where[x]
        return True

    def pick(self):
        return random.choice(self.items)
== tests
d = Drum()
check("add new, then again", [d.add(1), d.add(1)], [True, False])
d.add(2)
d.add(3)
check("remove, then again", [d.remove(1), d.remove(1)], [True, False])
check("remove a value that was moved", d.remove(3), True)
check("only members are picked", {d.pick() for _ in range(50)}, {2})
d.add(4)
check("remove the last one added", [d.remove(4), d.add(4)], [True, True])
check("every member can be picked", {d.pick() for _ in range(200)}, {2, 4})
class Ticket:
    looks = 0
    def __init__(self, n): self.n = n
    def __hash__(self): return self.n
    def __eq__(self, other):
        Ticket.looks += 1
        return self.n == other.n
d = Drum()
ts = [Ticket(i) for i in range(300)]
for t in ts: d.add(t)
for t in reversed(ts): d.remove(t)
check("removing doesn't search the list", Ticket.looks <= 1000, True)
== wrong
import random

class Drum:
    def __init__(self):
        self.items = []

    def add(self, x):
        if x in self.items:
            return False
        self.items.append(x)
        return True

    def remove(self, x):
        if x not in self.items:
            return False
        self.items.remove(x)
        return True

    def pick(self):
        return random.choice(self.items)
== wrong
import random

class Drum:
    def __init__(self):
        self.items = []
        self.where = {}

    def add(self, x):
        if x in self.where:
            return False
        self.where[x] = len(self.items)
        self.items.append(x)
        return True

    def remove(self, x):
        if x not in self.where:
            return False
        i = self.where.pop(x)
        last = self.items.pop()
        if i < len(self.items):
            self.items[i] = last
        return True

    def pick(self):
        return random.choice(self.items)
== hint
Where is `x`? What can take its place without shifting anything?
== hint
Move `items[-1]` to that position and **write its new position into `where`**, then pop and delete.
== why
The second wrong answer updates the list and forgets the map, so the moved value still claims its old place. That breaks the invariant, and the failure shows up later, on a different call.
@end

## Looking up the past

A price board stores a value for a key at a time, and must answer "what was it at time t?". Times for one key arrive in increasing order, so each key's list of times is already sorted, and `bisect` can search it. `bisect_right(times, t)` gives the position just after the last time that is `<= t`.

@viz What was the price at 12?
== draw
from bisect import bisect_right
times, prices = [3, 7, 12, 20], [40, 45, 43, 50]
for t in (15, 12, 1):
    i = bisect_right(times, t)
    extra = {"ask": ("Now ask for time 12, which is in the list. Which entry answers?", ["the one recorded at 12", "the one before it, at 7"])} if t == 15 else {}
    show(array(times, name="times", hi=i - 1 if i else None), array(prices, name="prices", ok=i - 1 if i else None), vars(t=t, bisect_right=i), note=f"At time {t}: " + (f"the entry at position {i - 1} is the newest one not after {t}, so the price was {prices[i-1]}." if i else "position 0 means every record is later, so there is no answer."), **extra)
@end

@code py Price board
Write `Board` with `set(item, price, time)` and `get(item, time)`, which returns the price in force at that time, or `None`. For each item, `set` is called with increasing times. `get` must be O(log n).
== starter
from bisect import bisect_right

class Board:
    def __init__(self):
        self.log = {}   # item -> (times, prices)

    def set(self, item, price, time):
        pass

    def get(self, item, time):
        return None
== solution
from bisect import bisect_right

class Board:
    def __init__(self):
        self.log = {}

    def set(self, item, price, time):
        times, prices = self.log.setdefault(item, ([], []))
        times.append(time)
        prices.append(price)

    def get(self, item, time):
        times, prices = self.log.get(item, ([], []))
        i = bisect_right(times, time)
        return prices[i - 1] if i else None
== tests
b = Board()
b.set("tea", 40, 3)
b.set("tea", 45, 7)
b.set("bun", 15, 5)
check("between two records", b.get("tea", 5), 40)
check("exactly at a record", b.get("tea", 7), 45)
check("after the last", b.get("tea", 99), 45)
check("before the first", b.get("tea", 2), None)
check("unknown item", b.get("jam", 5), None)
== wrong
from bisect import bisect_left

class Board:
    def __init__(self):
        self.log = {}

    def set(self, item, price, time):
        times, prices = self.log.setdefault(item, ([], []))
        times.append(time)
        prices.append(price)

    def get(self, item, time):
        times, prices = self.log.get(item, ([], []))
        i = bisect_left(times, time)
        return prices[i - 1] if i else None
== wrong
from bisect import bisect_right

class Board:
    def __init__(self):
        self.log = {}

    def set(self, item, price, time):
        times, prices = self.log.setdefault(item, ([], []))
        times.append(time)
        prices.append(price)

    def get(self, item, time):
        times, prices = self.log.get(item, ([], []))
        return prices[bisect_right(times, time) - 1] if prices else None
== hint
One dictionary entry per item, holding two lists that grow together.
== why
Position -1 is a legal index in Python, so forgetting the `i == 0` case returns the newest price for a time before any record.
@end

## Only the recent ones

A server allows 3 requests in any 10 seconds. Keep the times of accepted requests in a `deque`. When a request arrives at time `t`, drop times `<= t - 10` from the front, then accept if fewer than 3 remain. Times arrive in order, so the old ones are all at the front, and each is added and removed once: O(1) amortised.

@viz A limit of 3 in 10 seconds
== draw
from collections import deque
recent = deque()
for t in [1, 2, 4, 8, 11, 12]:
    while recent and recent[0] <= t - 10:
        recent.popleft()
    ok = len(recent) < 3
    if ok:
        recent.append(t)
    extra = {"ask": ("The next request is at time 11. Is it accepted?", ["yes, the request at 1 has expired", "no, three are still stored"])} if t == 8 else {}
    show(queue(recent, name="accepted times"), vars(t=t, accepted=ok), note=f"Time {t}: " + ("accepted and recorded." if ok else "rejected. A rejected request isn't recorded, so it doesn't count against later ones."), **extra)
@end

## A leaderboard with changing scores

`update(player, score)` changes a score and `top()` names the leader. A dictionary gives O(1) updates and O(n) for `top`. A heap gives the leader fast, but can't find a player inside it to change.

So don't change anything in the heap. Push the new score and leave the old entry. In `top`, look at the heap's first entry, and if the dictionary disagrees with it, the entry is out of date: pop it and look again. This is **lazy deletion**. The invariant: every player's current score is somewhere in the heap.

@viz Old entries are thrown away when they reach the top
Python's heap gives the smallest first, so scores are stored negated.
== draw
import heapq
scores, h = {}, []
def pic(**kw): return (table(scores, name="scores"), heap([f"{p} {-s}" for s, p in h], **kw) if h else vars(heap="empty"))
for p, s in [("ana", 50), ("bo", 30), ("cy", 40), ("ana", 20)]:
    scores[p] = s
    heapq.heappush(h, (-s, p))
    show(*pic(), note=f"update({p}, {s}): write the dictionary, push ({p}, {s}). Nothing is removed.")
show(*pic(hi=0), note="top() looks at the first entry.", ask=("The first entry says ana 50. What does top() do with it?", ["pops it, because ana's score is now 20", "returns ana"]))
while -h[0][0] != scores[h[0][1]]:
    old = heapq.heappop(h)
    show(*pic(), note=f"{old[1]} {-old[0]} disagrees with the dictionary, so it was popped.")
show(*pic(ok=0), note=f"{h[0][1]} with {-h[0][0]} is current: that's the leader.")
@end

@quiz A game calls `update` a million times for only 100 players and rarely calls `top`. What goes wrong, and what helps?
+ The heap holds up to a million entries. Rebuild it from the dictionary once it is more than twice as long | Right. A rebuild costs O(players) and happens after at least that many updates, so it averages out to O(1) each.
- Nothing, since old entries are popped by `top` | Only those that reach the first position, and only when `top` is called.
- `top` returns old scores. Delete from the heap on each update | The dictionary check prevents old answers, and finding an entry to delete is O(n).
- The dictionary grows too large. Clear it now and then | It holds one entry per player, 100 in all.
@end

## Least recently used

A cache has room for `capacity` entries. When a new key arrives and it is full, it throws out the entry that was **used longest ago**. Both `get` and `put` count as use, and both must be O(1).

A dictionary finds a key. It can't say which key was used longest ago. A list in order of use can, but moving a used key to the end means finding it and shifting, O(n). A **doubly linked list** can cut a node out in O(1), because each node knows its neighbour on both sides. It can't find a node by key. So let the dictionary map each key to its node.

Invariant: the dictionary and the list hold the same keys, and the list runs from the oldest use to the newest.

@viz A cache of size 2
Oldest on the left. Each link in the chain goes both ways.
== draw
order, data = [], {}
def pic(**kw): return (chain(order, name="order of use", **kw) if order else vars(order="empty"), table(data, name="key: value"))
for op in [("put", "a", 1), ("put", "b", 2), ("get", "a"), ("put", "c", 3)]:
    kind, k = op[0], op[1]
    if kind == "put" and k == "c":
        show(*pic(), note="put(c, 3) arrives and the cache is full.", ask=("Which key is thrown out?", ["b", "a"]))
        old = order[0]
        show(*pic(bad=0), note=f"`{old}` is at the old end, so it leaves the chain **and** the dictionary.")
        order.pop(0); del data[old]
    if kind == "get":
        order.remove(k); order.append(k)
        show(*pic(hi=len(order) - 1), note=f"get({k}) returns {data[k]} and moves {k} to the new end. Reading counts as use.")
    else:
        data[k] = op[2]; order.append(k)
        show(*pic(hi=len(order) - 1), note=f"put({k}, {op[2]}): add it at the new end.")
@end

Python's `OrderedDict` is this pair ready-made: `move_to_end(key)` marks a use, and `popitem(last=False)` removes the oldest. In an interview, say that you know it, and ask whether they want the linked list written out.

@spot py After many puts, `get` returns values for keys that should be gone. Which line is missing its partner?
== code
def put(self, key, value):
    if key in self.nodes:  ~~ an existing key must not cause an eviction
        self.unlink(self.nodes[key])
    elif len(self.nodes) == self.capacity:  ~~ only a new key needs room
        old = self.head.next
        self.unlink(old)  #!!
    self.nodes[key] = self.append(key, value)  ~~ the new node goes into both structures
== why
The oldest node leaves the list but stays in `self.nodes`. It needs `del self.nodes[old.key]`, which is why each node stores its key as well as its value.
@end

@code py Recently used
Write `Cache(capacity)` with `get(key)`, returning the value or -1, and `put(key, value)`. When full, a new key evicts the least recently used one. Capacity is at least 1.
== starter
from collections import OrderedDict

class Cache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        return -1

    def put(self, key, value):
        pass
== solution
from collections import OrderedDict

class Cache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        if key in self.data:
            self.data.move_to_end(key)
        elif len(self.data) == self.capacity:
            self.data.popitem(last=False)
        self.data[key] = value
== tests
c = Cache(2)
c.put("a", 1)
c.put("b", 2)
check("stored values come back", c.get("a"), 1)
c.put("c", 3)
check("get counts as use", [c.get("a"), c.get("b"), c.get("c")], [1, -1, 3])
c.put("a", 10)
c.put("d", 4)
check("updating counts as use", [c.get("a"), c.get("c"), c.get("d")], [10, -1, 4])
c = Cache(2)
c.put(1, 1)
c.put(2, 2)
c.put(2, 3)
check("updating a key evicts nothing", [c.get(1), c.get(2)], [1, 3])
== wrong
class Cache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = {}

    def get(self, key):
        return self.data.get(key, -1)

    def put(self, key, value):
        if key not in self.data and len(self.data) == self.capacity:
            del self.data[next(iter(self.data))]
        self.data[key] = value
== wrong
from collections import OrderedDict

class Cache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        if len(self.data) == self.capacity:
            self.data.popitem(last=False)
        self.data[key] = value
        self.data.move_to_end(key)
== hint
Handle three cases in `put`: the key exists, it is new and there's room, it is new and the cache is full.
== why
`get` must reorder, or the cache forgets what it just used.
@end

## Least frequently used

Now evict the key with the **fewest** uses, and among those the one used longest ago. A heap ordered by count would cost O(log n). For O(1), keep one ordered group per count, and a variable `low` holding the smallest count.

Why is `low` cheap to keep? A use moves a key from group `c` to `c + 1`. If group `c` was the lowest and is now empty, the new lowest is `c + 1`, where that key just went. A brand new key has count 1, so `low` becomes 1. There is never a need to search.

@viz Counting uses, size 2
== draw
from collections import OrderedDict
count, groups, low = {}, {}, 0
def pic(): return (table({f"{c} use{'s' if c > 1 else ''}": ", ".join(g) for c, g in sorted(groups.items())}, name="groups, oldest first"), vars(low=low))
def use(k):
    global low
    c = count[k]
    del groups[c][k]
    if not groups[c]:
        del groups[c]
        if low == c:
            low = c + 1
    count[k] = c + 1
    groups.setdefault(c + 1, OrderedDict())[k] = None
for op, k in [("put", "a"), ("put", "b"), ("get", "a"), ("put", "c"), ("get", "c"), ("put", "d")]:
    if op == "get":
        use(k)
        show(*pic(), note=f"get({k}) moves {k} up one group.")
        continue
    if len(count) == 2:
        extra = {"ask": ("Both a and c have 2 uses. Which one leaves for d?", ["a, used longer ago", "c, added later"])} if k == "d" else {}
        if extra:
            show(*pic(), note="put(d) arrives and the cache is full.", **extra)
        old, _ = groups[low].popitem(last=False)
        if not groups[low]:
            del groups[low]
        del count[old]
        show(*pic(), note=f"Full, so evict the oldest key in group {low}: {old}.")
    count[k] = 1
    groups.setdefault(1, OrderedDict())[k] = None
    low = 1
    show(*pic(), note=f"put({k}): a new key has 1 use, so `low` is 1.")
@end

@code py Frequently used
Write `FreqCache(capacity)` with `get` and `put` as before, but evict the key with the fewest uses, breaking ties by the least recent use. Each `get` that finds its key and each `put` of an existing key is one use; a new key starts at 1. Both O(1). Capacity is at least 1.
== starter
from collections import OrderedDict

class FreqCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.value = {}
        self.count = {}
        self.groups = {}   # count -> OrderedDict of keys
        self.low = 0

    def get(self, key):
        return -1

    def put(self, key, value):
        pass
== solution
from collections import OrderedDict

class FreqCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.value = {}
        self.count = {}
        self.groups = {}
        self.low = 0

    def _use(self, key):
        c = self.count[key]
        del self.groups[c][key]
        if not self.groups[c]:
            del self.groups[c]
            if self.low == c:
                self.low = c + 1
        self.count[key] = c + 1
        self.groups.setdefault(c + 1, OrderedDict())[key] = None

    def get(self, key):
        if key not in self.value:
            return -1
        self._use(key)
        return self.value[key]

    def put(self, key, value):
        if key in self.value:
            self.value[key] = value
            self._use(key)
            return
        if len(self.value) == self.capacity:
            old, _ = self.groups[self.low].popitem(last=False)
            if not self.groups[self.low]:
                del self.groups[self.low]
            del self.value[old]
            del self.count[old]
        self.value[key] = value
        self.count[key] = 1
        self.groups.setdefault(1, OrderedDict())[key] = None
        self.low = 1
== tests
c = FreqCache(2)
c.put("a", 1)
c.get("a")
c.get("a")
c.put("b", 2)
c.put("c", 3)
check("the least used goes, even if it is newer", [c.get("a"), c.get("b"), c.get("c")], [1, -1, 3])
c = FreqCache(2)
c.put("a", 1)
c.put("b", 2)
c.get("b")
c.get("a")
c.put("c", 3)
check("a tie goes to the older use", [c.get("a"), c.get("b"), c.get("c")], [1, -1, 3])
c = FreqCache(2)
c.put(1, 1)
c.put(2, 2)
c.put(1, 9)
c.put(3, 3)
check("updating counts as a use", [c.get(1), c.get(2), c.get(3)], [9, -1, 3])
c = FreqCache(1)
c.put("x", 1)
c.get("x")
c.get("x")
c.put("y", 2)
c.put("z", 3)
check("low restarts at 1 for a new key", [c.get("x"), c.get("y"), c.get("z")], [-1, -1, 3])
== wrong
from collections import OrderedDict

class FreqCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        if key in self.data:
            self.data.move_to_end(key)
        elif len(self.data) == self.capacity:
            self.data.popitem(last=False)
        self.data[key] = value
== wrong
class FreqCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.value = {}
        self.count = {}

    def get(self, key):
        if key not in self.value:
            return -1
        self.count[key] += 1
        return self.value[key]

    def put(self, key, value):
        if key not in self.value and len(self.value) == self.capacity:
            old = min(self.count, key=self.count.get)
            del self.value[old]
            del self.count[old]
        self.value[key] = value
        self.count[key] = self.count.get(key, 0) + 1
== hint
Write one helper that moves a key from its group to the next. Both `get` and `put` use it.
== hint
Evict from `groups[low]` with `popitem(last=False)`, and set `low = 1` after inserting a new key.
== why
The second wrong answer breaks ties by the order keys were first inserted, not by last use, and it searches every key on each eviction.
@end

@ask
? How do I test one of these?
Write a slow version with plain lists, short enough to check by eye, run random operations on both, and compare every answer. Checking the invariant after each call finds the faulty operation sooner.
? Is average O(1) good enough?
Usually it's what is asked. Dictionary operations are O(1) on average, not in the worst case, and it's worth saying that aloud.
? What if several threads call it?
Both structures must change together, so one lock around each operation is the first answer, including `get`, since it reorders.
@end

@card Set with O(1) random pick: which two structures? :: A list of the members and a map from each to its position. Delete by moving the last item into the hole.
@card LRU cache: which two structures, and why each? :: A map to find a key, a doubly linked list to keep and change the order of use.
@card What is lazy deletion in a heap? :: Leave old entries in, and discard them when they reach the top and disagree with the current data.
@card In LFU, why is the smallest count never searched for? :: A use can only raise it by one, and a new key resets it to 1.
