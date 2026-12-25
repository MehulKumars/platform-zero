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
limits: up to 30,000 calls; times for writes always increase; values are never empty
---
A shared notes app keeps every version of every note, so people can look back. `write(key, value, time)` saves a new version of the note named `key`. `read(key, time)` returns the value that was current at that time: the latest one written **at or before** it. If the note had no version yet, or doesn't exist, return `""`. Each write has a larger time than all writes before it. Reads may ask about any time, past or future, in any order.
== cases
["History"], ["write", "a", "x", 1], ["read", "a", 5], ["write", "a", "y", 4], ["read", "a", 3], ["read", "a", 4] => [null, "x", null, "x", "y"]
["History"], ["read", "b", 1] => [""]
["History"], ["write", "a", "x", 3], ["read", "a", 2], ["read", "a", 3], ["read", "b", 9] => [null, "", "x", ""]
["History"], ["write", "a", "p", 1], ["write", "b", "q", 2], ["write", "a", "r", 3], ["read", "a", 2], ["read", "b", 1], ["read", "b", 100], ["read", "a", 3]
== notes
At time 3 the second version doesn't exist yet. At time 4 it does, because "at or before" includes that moment.
Nothing was ever written under "b".
Time 2 is before the first version, time 3 is exactly on it.
== hint
In what order do the versions of one note arrive?
== hint
Each note's times are already sorted, so you don't have to read them all to find the last one that isn't too late.
== hint
Keep two lists per key, times and values, and append to both. For a read, find the first time that is later than the one asked for, and take the version just before it.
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
def big(rng):
    ops = [["History"]]
    ops += [["write", "a", rng.choice("xyz"), t] for t in range(1, 15001)]
    ops += [["read", "a", rng.randint(0, 15000)] for _ in range(15000)]
    return ops
== slow
class History:
    def __init__(self): self.log = []
    def write(self, key, value, time): self.log.append((key, value, time))
    def read(self, key, time):
        out = ""
        for k, v, t in self.log:
            if k == key and t <= time: out = v
        return out
== wrong
from bisect import bisect_left
class History:
    def __init__(self): self.d = {}
    def write(self, key, value, time): self.d.setdefault(key, []).append((time, value))
    def read(self, key, time):
        vs = self.d.get(key, [])
        i = bisect_left([t for t, _ in vs], time)
        return vs[i - 1][1] if i else ""
== approach
The first version most people write puts every write in one log. A read walks the whole log and remembers the last matching entry. Each read then passes over other notes' entries, and over old versions it has passed on every earlier read. With thousands of reads that's O(n) each.

Two observations remove that work. A read only cares about one key, so keep a separate history per key. And writes arrive with increasing times, so each history is **already sorted** by time without sorting anything.

In a sorted list of times, those at or before the asked time form a stretch at the front, and the later ones follow. Binary search finds the boundary, and the wanted version is the last one in the front stretch.

1. On a write, append the time and the value to that key's two lists.
2. On a read, use `bisect_right` to count the times that are at most the asked time. Call it `i`.
3. If `i` is 0, nothing had been written yet: return `""`. Otherwise return value `i - 1`.

A write is an O(1) append. A read halves the history until the boundary is found, O(log n). All versions are kept, so the space is O(n).
== pitfalls
"At or before" needs `bisect_right`. `bisect_left` misses a version with exactly that time: after writing at 3, `read("a", 3)` returns `""`.
When `i` is 0, `values[i - 1]` is the **last** version, so a read before the first write returns a value from the future.
A read of a key that was never written must not crash.
== follow
What if writes could arrive with any time, out of order?
The lists must stay sorted, so find the place with binary search and insert there. `insort` finds it in O(log n) but shifting the later items is O(n). A balanced search tree does both in O(log n).
== follow
Old versions are filling the memory. You only need to answer reads for times after `T`. What can you delete?
For each key, keep the last version at or before `T` and everything after it. Everything older can never be returned again. Binary search finds where to cut.
== draw
log = [("plan", "buy", 2), ("plan", "cook", 5), ("shop", "milk", 6), ("plan", "eat", 9), ("plan", "wash", 12), ("plan", "rest", 15)]
times, values = {}, {}
def rows(key, **kw):
    return (array(times.get(key, []), name=f"times of {key}", index=True, **kw), array(values.get(key, []), name=f"values of {key}"))
show(5, table({}, name="times"), note="The store starts empty. It will keep one list of times and one list of values for each key.")
for key, value, t in log:
    times.setdefault(key, []).append(t)
    values.setdefault(key, []).append(value)
    show(9, *rows(key, hi=len(times[key]) - 1), note=f"`write({key!r}, {value!r}, {t})` appends to both lists of {key!r}. The time is larger than every earlier one, so the list stays sorted.")
ts = times["plan"]
want = 9
lo, hi = 0, len(ts)
show(13, *rows("plan"), vars(asked=want), note=f"`read('plan', {want})`: count the times that are at most {want}. The lines below show what `bisect_right` does.", ask=("A version was written at exactly time 9. Does it count?", ["yes, at or before includes it", "no, only earlier ones count"]))
while lo < hi:
    mid = (lo + hi) // 2
    fine = ts[mid] <= want
    if fine: lo = mid + 1
    else: hi = mid
    show(13, *rows("plan", hi=mid, dim=[p for p in range(len(ts)) if p < lo or p >= hi]), vars(asked=want, lo=lo, hi=hi), note=f"{ts[mid]} is not after {want}, so the boundary is past position {mid}." if fine else f"{ts[mid]} is after {want}, so the boundary is at position {mid} or earlier.")
show(14, array(ts, name="times of plan", hi=lo - 1), array(values["plan"], name="values of plan", ok=lo - 1), vars(i=lo), note=f"`i` is {lo}, so the last time that isn't too late is at position {lo - 1}. The answer is {values['plan'][lo - 1]!r}.", ask=("Which position holds the answer?", [str(lo - 1), str(lo)]))
show(14, array(times["shop"], name="times of shop", bad=0), vars(asked=4, i=0), note="`read('shop', 4)`: the only version is from time 6, so no time is at most 4 and `i` is 0. The answer is the empty text, not `values[-1]`.")
