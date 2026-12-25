---
title: Forget the oldest
pattern: Design
level: 3
core: yes
lesson: dsa/design
sig: class Cache(size:int); get(key:int)->int; put(key:int, value:int)
time: O(1)
space: O(size)
decoys: O(n), O(log n), O(size)
limits: up to 30,000 calls; 1 ≤ size ≤ 10,000; keys and values are 0 or more
---
Build a cache that holds at most `size` items. When it's full, `put` throws out the item that hasn't been used for the longest time. Both `get` and `put` count as use. `get` returns -1 for a missing key. Every call in O(1).
== cases
["Cache", 2], ["put", 1, 10], ["put", 2, 20], ["get", 1], ["put", 3, 30], ["get", 2], ["get", 1] => [null, null, 10, null, -1, 10]
["Cache", 1], ["put", 1, 1], ["put", 1, 2], ["get", 1] => [null, null, 2]
["Cache", 2] => []
["Cache", 2], ["put", 1, 1], ["put", 2, 2], ["put", 1, 5], ["put", 3, 3], ["get", 2], ["get", 1], ["get", 3] => [null, null, null, null, -1, 5, 3]
["Cache", 1], ["get", 9], ["put", 1, 1], ["put", 2, 2], ["get", 1], ["get", 2] => [-1, null, null, -1, 2]
== notes
Reading 1 makes 2 the item unused longest, so adding 3 throws out 2.
Writing the same key again replaces the value and takes no extra place.
No calls, so no answers.
== hint
A shelf is full and something must go. What would you need to know about the items, and how does that change every time one is touched?
== hint
You need two things at once: finding an item by key, and keeping items in order of last use, where any item can jump to the newest end.
== hint
Keep a dictionary from key to a node of a doubly linked list, newest at one end. Each node stores key and value. Unlink and reattach on use, and drop the node at the old end when over size.
== solution
class Node:
    def __init__(self, key=0, value=0):
        self.key, self.value = key, value
        self.prev = self.next = None

class Cache:
    def __init__(self, size):
        self.size = size
        self.nodes = {}
        self.old, self.new = Node(), Node()
        self.old.next, self.new.prev = self.new, self.old

    def _unlink(self, n):
        n.prev.next, n.next.prev = n.next, n.prev

    def _newest(self, n):
        n.prev, n.next = self.new.prev, self.new
        n.prev.next = n
        self.new.prev = n

    def get(self, key):
        n = self.nodes.get(key)
        if not n:
            return -1
        self._unlink(n)
        self._newest(n)
        return n.value

    def put(self, key, value):
        if key in self.nodes:
            self._unlink(self.nodes[key])
        n = self.nodes[key] = Node(key, value)
        self._newest(n)
        if len(self.nodes) > self.size:
            oldest = self.old.next
            self._unlink(oldest)
            del self.nodes[oldest.key]
== brute
class Cache:
    def __init__(self, size): self.n, self.v = size, []
    def get(self, key):
        for i, (k, v) in enumerate(self.v):
            if k == key: self.v.append(self.v.pop(i)); return v
        return -1
    def put(self, key, value):
        self.v = [x for x in self.v if x[0] != key] + [(key, value)]
        self.v = self.v[-self.n:]
== gen
def gen(rng, n):
    return [["Cache", rng.randint(1, 3)]] + [["put", rng.randint(1, 5), rng.randint(0, 99)] if rng.random() < 0.55 else ["get", rng.randint(1, 5)] for _ in range(n * 3)]
def big(rng):
    return [["Cache", 10000]] + [["put", k, k] for k in range(10000)] + [["get", 9999 - k % 3] for k in range(20000)]
== slow
class Cache:
    def __init__(self, size):
        self.size, self.items = size, []
    def find(self, key):
        for i in range(len(self.items)):
            if self.items[i][0] == key:
                return i
        return -1
    def get(self, key):
        i = self.find(key)
        if i < 0:
            return -1
        item = self.items.pop(i)
        self.items.append(item)
        return item[1]
    def put(self, key, value):
        i = self.find(key)
        if i >= 0:
            self.items.pop(i)
        self.items.append((key, value))
        if len(self.items) > self.size:
            self.items.pop(0)
== wrong
class Cache:
    def __init__(self, size):
        self.size, self.items = size, {}
    def get(self, key):
        return self.items.get(key, -1)
    def put(self, key, value):
        self.items.pop(key, None)
        self.items[key] = value
        if len(self.items) > self.size:
            del self.items[next(iter(self.items))]
== approach
The first solution keeps a list of pairs, oldest first. `get` searches it from the start and moves the pair to the end. `put` searches it too. Every call walks past the same items again, and removing from the middle shifts the rest along.

There are two separate jobs. **Finding** a key is what a dictionary does in one step. **Keeping the order of use** needs a structure where an item can leave the middle and join the end without moving its neighbours' contents. That's a doubly linked list: each node knows the one before and the one after, so unlinking it changes two pointers.

Join them: the dictionary maps each key to its node, so nobody has to walk the list.

1. `get`: look up the node, unlink it, attach it at the newest end, return its value.
2. `put`: unlink any old node for the key, attach a new one at the newest end.
3. If there are now more than `size` keys, remove the node at the oldest end and its dictionary entry.

Every use moves a node to the newest end, so the node at the other end really is the one unused longest. Two dummy end nodes mean no special cases for an empty list.

Each call changes a fixed number of pointers: O(1) time, O(size) space.
== pitfalls
The node must store its **key**. When the oldest node is thrown out, that's the only way to delete its dictionary entry.

A `get` counts as use. With size 2, `put 1`, `put 2`, `get 1`, `put 3` must throw out 2, not 1.

`put` on a key that's already there must not evict anything. With size 2, `put 1`, `put 2`, `put 1` still holds both.
== follow
Throw out the item used least **often** instead.
Keep one such list per use count, and a dictionary from key to node and count. Remember the smallest count in use: a use moves a node up one list (if that empties the smallest list, the smallest goes up by one), and a new key resets the smallest to 1.
== follow
Many threads use it.
Even `get` changes the order, so a lock around every call is the simplest correct answer. Busy caches split the keys over several independent parts, each with its own lock and its own order, which gives up exact global ordering.
== draw
order, store, answers = [], {}, []
def pic(line, note, ask=None, **marks):
    show(line, chain(["old"] + [f"{k}:{store[k]}" for k in order] + ["new"], dim=[0, len(order) + 1], **marks), table({k: f"node {k}:{v}" for k, v in store.items()}, name="nodes"), vars(size=2), note=note, ask=ask)
pic(11, "Two dummy ends and an empty dictionary. Real items will sit between them, oldest on the left.")
def put(k, v, why):
    if k in order: order.remove(k)
    store[k] = v; order.append(k)
    pic(32, why, hi=len(order))
put(1, 10, "`put(1, 10)`: a new node goes in at the newest end.")
put(2, 20, "`put(2, 20)`: it joins after 1, so 1 is now the oldest.")
pic(22, "`get(1)`: the dictionary hands over the node without walking the list.", hi=1)
order.remove(1); order.append(1)
pic(26, "Unlink it and attach it at the newest end. It returns 10, and now 2 is the oldest.", hi=2, ask=("If 3 is added now, which key leaves?", ["2", "1", "3"]))
put(3, 30, "`put(3, 30)`: add the node first. There are now three keys for two places.")
pic(35, "Over size, so take the node just after `old`. That's the one unused longest.", bad=1)
order.remove(2); del store[2]
pic(37, "Unlink it, and use the key stored in the node to delete the dictionary entry.")
pic(24, "`get(2)`: the key is gone, so the answer is -1.")
put(1, 11, "`put(1, 11)` on a key that's there: the old node is unlinked and a fresh one goes to the newest end. Nothing is evicted.")
