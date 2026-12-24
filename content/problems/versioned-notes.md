---
title: What did it say back then?
pattern: Binary search
level: 2
core: no
lesson: dsa/binary-search
sig: class History(); write(key:str, value:str, time:int); read(key:str, time:int)->str
time: O(log n) per read
space: O(n)
decoys: O(n) per read, O(1) per read, O(n log n) per read
limits: up to 1,000 calls; times for writes always increase
---
Store values with a time. `read(key, time)` returns the value that was current at that time: the latest one written **at or before** it, or `""`.
== cases
["History"], ["write", "a", "x", 1], ["read", "a", 5], ["write", "a", "y", 4], ["read", "a", 3], ["read", "a", 4] => [null, "x", null, "x", "y"]
["History"], ["read", "b", 1] => [""]
== hint
Keep one list per key. In what order do the entries arrive?
== hint
They're sorted already. Binary search for the last time that's not later.
== solution
from bisect import bisect_right

class History:
    def __init__(self):
        self.times = {}
        self.values = {}

    def write(self, key, value, time):
        self.times.setdefault(key, []).append(time)
        self.values.setdefault(key, []).append(value)

    def read(self, key, time):
        i = bisect_right(self.times.get(key, []), time)
        return self.values[key][i - 1] if i else ""
== brute
class History:
    def __init__(self): self.log = []
    def write(self, key, value, time): self.log.append((key, value, time))
    def read(self, key, time):
        out = ""
        for k, v, t in self.log:
            if k == key and t <= time: out = v
        return out
== gen
def gen(rng, n):
    ops, t = [["History"]], 0
    for _ in range(n * 2):
        if rng.random() < 0.5: t += rng.randint(1, 3); ops.append(["write", rng.choice("ab"), rng.choice("xyz"), t])
        else: ops.append(["read", rng.choice("ab"), rng.randint(0, t + 2)])
    return ops
== approach
Writes arrive in time order, so each key's list is sorted without any effort. `bisect_right` finds the first entry that's too late, and the one before it is the answer.
== pitfalls
"At or before" needs `bisect_right`. `bisect_left` misses an entry with exactly that time.
== follow
What if writes could arrive out of order?
Use `insort` (O(n) per insertion) or a balanced tree.
