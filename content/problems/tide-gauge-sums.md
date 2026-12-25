---
title: Gauges that get corrected
pattern: Range queries
level: 2
core: yes
lesson: dsa/range-trees
sig: class Gauges(readings:int[]); update(i:int, mm:int); total(first:int, last:int)->int
time: O(log n)
space: O(n)
decoys: O(1), O(n), O(√n)
limits: 1 to 50,000 gauges; up to 20,000 calls; readings from 0 to 1,000
---
A row of rain gauges runs along a coast road, and `readings` holds the millimetres in each, numbered from 0. Observers keep correcting single gauges, and planners keep asking for the rain along a stretch of road.

`update(i, mm)` **replaces** the reading of gauge `i` with `mm`. `total(first, last)` returns the sum of the readings from gauge `first` to gauge `last`, both included. You're always given `0 <= first <= last` and valid gauge numbers, and there is at least one gauge.
== cases
["Gauges", [5, 2, 7, 1]], ["total", 1, 3], ["update", 2, 0], ["total", 1, 3], ["total", 0, 0] => [10, null, 3, 5]
["Gauges", [9]], ["update", 0, 4], ["update", 0, 4], ["total", 0, 0] => [null, null, 4]
["Gauges", [1, 2, 3]] => []
["Gauges", [1, 1, 1, 1, 1, 1, 1, 1]], ["update", 0, 10], ["update", 7, 20], ["total", 0, 7], ["total", 1, 6] => [null, null, 36, 6]
["Gauges", [0, 0, 0]], ["total", 0, 2], ["update", 1, 8], ["update", 1, 3], ["total", 1, 2] => [0, null, null, 3]
== notes
2 + 7 + 1 = 10. After gauge 2 is corrected to 0 the same stretch holds 3.
A correction replaces the reading, so doing it twice changes nothing more.
Nothing is called.
== hint
If you store running totals from the start of the road, how much work is a question, and how much is a correction?
== hint
Don't store all running totals, or all single values. Store sums of blocks, so that any prefix is a few blocks and any gauge is in only a few of them.
== hint
Use a Fenwick tree: entry `i`, counting from 1, sums the last `i & -i` readings ending at `i`. Adding walks `i += i & -i`, a prefix walks `i -= i & -i`.
== solution
class Gauges:
    def __init__(self, readings):
        self.values = [0] * len(readings)
        self.tree = [0] * (len(readings) + 1)
        for i, mm in enumerate(readings):
            self.update(i, mm)

    def update(self, i, mm):
        change = mm - self.values[i]
        self.values[i] = mm
        node = i + 1
        while node < len(self.tree):
            self.tree[node] += change
            node += node & -node

    def _before(self, count):
        rain = 0
        while count > 0:
            rain += self.tree[count]
            count -= count & -count
        return rain

    def total(self, first, last):
        return self._before(last + 1) - self._before(first)
== brute
class Gauges:
    def __init__(self, r): self.r = list(r)
    def update(self, i, mm): self.r[i] = mm
    def total(self, a, b): return sum(self.r[a:b + 1])
== gen
def gen(rng, n):
    size = rng.randint(1, n + 4)
    ops = [["Gauges", [rng.randint(0, 9) for _ in range(size)]]]
    for _ in range(n * 3):
        if rng.random() < 0.5: ops.append(["update", rng.randrange(size), rng.randint(0, 9)])
        else:
            a, b = sorted([rng.randrange(size), rng.randrange(size)]); ops.append(["total", a, b])
    return ops
def big(rng):
    ops = [["Gauges", [rng.randint(0, 1000) for _ in range(40000)]]]
    for k in range(10000):
        ops += [["update", rng.randrange(40000), rng.randint(0, 1000)], ["total", rng.randrange(100), 39999 - rng.randrange(100)]]
    return ops
== slow
class Gauges:
    def __init__(self, readings):
        self.readings = list(readings)
    def update(self, i, mm):
        self.readings[i] = mm
    def total(self, first, last):
        rain = 0
        for i in range(first, last + 1):
            rain += self.readings[i]
        return rain
== wrong
class Gauges:
    def __init__(self, readings):
        self.tree = [0] * (len(readings) + 1)
        for i, mm in enumerate(readings):
            self.update(i, mm)
    def update(self, i, mm):
        node = i + 1
        while node < len(self.tree):
            self.tree[node] += mm
            node += node & -node
    def _before(self, count):
        rain = 0
        while count > 0:
            rain += self.tree[count]
            count -= count & -count
        return rain
    def total(self, first, last):
        return self._before(last + 1) - self._before(first)
== approach
Adding up the stretch on every question costs n steps each time, and re-adds the same gauges again and again. Running totals answer in two lookups, but one correction changes every total after it: n steps again. One side is cheap only because the other pays.

The middle way is to store sums of **blocks**. In a Fenwick tree, entry `i` (counting from 1) holds the sum of the `i & -i` readings that end at gauge `i`. `i & -i` is the lowest 1 bit of `i`, so entry 6 covers 2 readings, entry 8 covers 8 and entry 7 covers 1.

- A prefix of 7 is entry 7, then 6, then 4: remove the lowest bit each time, and the blocks sit side by side with no gap or overlap.
- A gauge belongs to the blocks found by **adding** the lowest bit: 3, then 4, then 8.
- A stretch is the prefix up to `last` minus the prefix before `first`.

The tree stores sums, so a correction must add the **difference** between the new and old reading. Keep the plain values to know it.

Each walk removes or raises a bit every step, so there are about log n steps. The two arrays take O(n) space.
== pitfalls
Adding `mm` instead of the change. After `update(0, 4)` twice on the single gauge `[9]`, the total would be 17, not 4.

The tree counts from 1. With node 0, `0 & -0` is 0, so the loop adds nothing and never ends.

`total(first, last)` needs the prefix **before** `first`. Subtracting the prefix that includes it loses a gauge: `total(1, 3)` on `[5, 2, 7, 1]` would give 8.
== follow
Planners also want the largest single reading in a stretch.
A Fenwick tree relies on subtracting prefixes, which maxima don't allow. Use a segment tree: each node stores the maximum of its half-and-half children, and both a correction and a question take O(log n).
== follow
Can you build the tree in O(n)?
Copy the readings into the tree, then walk `i` from 1 to n and add `tree[i]` to `tree[i + (i & -i)]` if that is inside. Every block is finished before it is passed up.
== draw
values = [5, 2, 7, 1, 3, 4, 6, 2]
n = len(values); tree = [0] * (n + 1)
for i, v in enumerate(values):
    node = i + 1
    while node <= n: tree[node] += v; node += node & -node
names = [f"{k - (k & -k) + 1}..{k}" for k in range(1, n + 1)]
def pic(line, note, gauges=(), nodes=(), ask=None, **kw):
    show(line, array(values, name="gauges", hi=list(gauges)), grid([tree[1:]], col_names=names, row_names=["tree"], hi=[(0, k - 1) for k in nodes]), vars(**kw), note=note, ask=ask)
pic(6, "Each tree entry sums a block of gauges. The column names show which, counting from 1: entry 4 covers gauges 1 to 4.")
def before(count):
    rain = 0
    while count > 0:
        rain += tree[count]
        low = count & -count
        pic(19, f"Take entry {count}, which covers {names[count - 1]}. Removing its lowest bit, {low}, leads to {count - low}.", gauges=range(count - low, count), nodes=[count], count=count, rain=rain)
        count -= low
    return rain
a = before(7)
pic(24, f"The first 7 gauges hold {a}, from three blocks. `total(2, 6)` also needs the first 2.", gauges=range(2, 7), first_7=a)
b = before(2)
pic(24, f"{a} minus {b} is {a - b}, the rain from gauge 2 to gauge 6, numbered from 0.", gauges=range(2, 7), total=a - b)
change = 0 - values[2]; values[2] = 0
pic(9, "`update(2, 0)`: the reading was 7, so every block holding this gauge changes by -7.", gauges=[2], change=change, ask=("Which entries hold gauge number 3 (index 2)?", ["3, 4 and 8", "3 only", "1, 2 and 3"]))
node = 3
while node <= n:
    tree[node] += change
    pic(13, f"Entry {node} covers {names[node - 1]}. Add -7, then add the lowest bit, {node & -node}, to find the next block.", gauges=[2], nodes=[node], node=node)
    node += node & -node
pic(14, "Past the end. Three entries changed, out of eight.", gauges=[2])
