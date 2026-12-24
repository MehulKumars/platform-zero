---
title: Forget the oldest
pattern: Linked list
level: 3
core: yes
lesson: dsa/linked-lists
sig: class Cache(size:int); get(key:int)->int; put(key:int, value:int)
time: O(1)
space: O(size)
decoys: O(n), O(log n), O(size)
limits: up to 1,000 calls
---
Build a cache that holds at most `size` items. When it's full, `put` throws out the item that hasn't been used for the longest time. Both `get` and `put` count as use. `get` returns -1 for a missing key. Every call in O(1).
== cases
["Cache", 2], ["put", 1, 10], ["put", 2, 20], ["get", 1], ["put", 3, 30], ["get", 2], ["get", 1] => [null, null, 10, null, -1, 10]
["Cache", 1], ["put", 1, 1], ["put", 1, 2], ["get", 1] => [null, null, 2]
== hint
You need two things at once: lookup by key, and an order by last use.
== hint
A dictionary to nodes of a doubly linked list. (In Python, `OrderedDict` has exactly that inside.)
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
== approach
The dictionary finds the node, and the doubly linked list moves it to the "newest" end in O(1). Two dummy nodes at the ends remove all special cases.
== pitfalls
The node must store its **key**, or you can't remove it from the dictionary when it's thrown out. `put` on an existing key counts as use as well.
== follow
Throw out the least **often** used instead.
Keep one such list per use count, and remember the smallest count.
== follow
Many threads use it.
A lock around it is simplest. Real caches split keys over several independent parts, each with its own lock.
