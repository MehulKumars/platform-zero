---
title: Fenwick and segment trees
goal: Query and update ranges of a changing list, both in logarithmic time.
min: 55
needs: dsa/prefix-sums, dsa/recursion, dsa/bits
---
A shop records its takings for each hour and keeps asking two things: "the total from hour 3 to hour 90", and "add this late receipt to hour 17".

@quiz With a prefix sum table over n hours, what do those two cost?
- Both O(1) | A total is one subtraction, but a late receipt changes every prefix from that hour on.
+ Total O(1), receipt O(n) | Right. Prefix sums are built for data that stands still.
- Total O(n), receipt O(1) | That's the plain list, with no table.
@end

The plain list makes totals slow, and prefix sums make changes slow. The way out is to store sums of **blocks**: few enough blocks to cover any range, and few enough blocks to contain any one hour.

## The Fenwick tree

Number the positions from 1. A **Fenwick tree** is a list `t` where `t[i]` holds the sum of the last `i & -i` items ending at position `i`. From the bits lesson, `i & -i` is the value of the lowest 1 in `i`: 1 for 5 and 7, 2 for 6, 8 for 8.

@viz Which positions each entry covers, for 8 items
A bar from a to b means positions a+1 to b.
== draw
made = []
for i in range(1, 9):
    made.append((i - (i & -i), i, f"t[{i}]"))
    extra = {"ask": ("How many positions does t[6] cover?", ["2", "6", "1"])} if i == 5 else {}
    show(spans(made, hi=i - 1), vars(i=f"{i} = {i:04b}", covers=i & -i), note=f"`t[{i}]` covers the {i & -i} position{'s' if i & -i > 1 else ''} ending at {i}.", **extra)
@end

For the sum of positions 1 to `i`, take the block `t[i]`, which reaches back `i & -i` places. What's left is the sum of positions 1 to `i - (i & -i)`, the same question for a smaller number. So the blocks fit end to end. Each step removes one 1 bit, so there are at most about log n steps.

@rule Fenwick operations (positions from 1)
1. **Prefix sum** to `i`: add `t[i]`, then `i -= i & -i`, while `i > 0`.
2. **Add** `v` at `i`: add `v` to `t[i]`, then `i += i & -i`, while `i <= n`.
3. **Range** `l..r`: `prefix(r) - prefix(l - 1)`.
@end

Why does rule 2 reach exactly the blocks that contain `i`? After `t[i]` itself, the number `i + (i & -i)` has a lowest 1 at least twice as big, so its block reaches back past `i`. The numbers in between have smaller lowest ones, and their blocks start after `i`.

@viz A query and an update on 8 items
== code
def prefix(i):
    s = 0
    while i:
        s += t[i]
        i -= i & -i
    return s

def add(i, v):
    while i <= n:
        t[i] += v
        i += i & -i
== draw
a, n = [3, 1, 4, 1, 5, 9, 2, 6], 8
t = [0] * (n + 1)
for k, v in enumerate(a, 1):
    i = k
    while i <= n:
        t[i] += v
        i += i & -i
def pic(**kw): return (array(a, name="items (position 1 on the left)"), array(t[1:], name="t[1] to t[8]", **kw))
show(*pic(), note="The sum of the first seven items is wanted.")
i, s, used = 7, 0, []
while i:
    s += t[i]; used.append(i - 1)
    nxt = i - (i & -i)
    extra = {"ask": ("After t[6], which entry comes next?", ["t[4]", "t[5]", "t[2]"])} if i == 7 else {}
    show(5, *pic(hi=i - 1, ok=used[:-1]), vars(i=i, total=s), note=f"Add `t[{i}]` = {t[i]}. Next i is {i} - {i & -i} = {nxt}.", **extra)
    i = nxt
i, v = 3, 10
a[i - 1] += v
while i <= n:
    t[i] += v
    show(10, *pic(hi=i - 1), vars(i=i), note=f"Item 3 grew by 10. `t[{i}]` contains it, so it grows too. Next i is {i + (i & -i)}.")
    i += i & -i
@end

@predict py Which entries are touched?
def query_path(i):
    path = []
    while i:
        path.append(i)
        i -= i & -i
    return path

def update_path(i, n):
    path = []
    while i <= n:
        path.append(i)
        i += i & -i
    return path

print(query_path(13))
print(update_path(5, 16))
== output
[13, 12, 8]
[5, 6, 8, 16]
== why
13 is `1101`: dropping one 1 at a time gives 12 and 8. Going up from 5 adds the lowest 1 each time: 6, 8, 16. Position 0 would never move, since `0 & -0` is 0, and an update starting there would loop for ever. That's why positions start at 1.
@end

@code py Takings by the hour
Write `Takings(n)` for hours 0 to n-1, all starting at 0. `add(hour, amount)` changes one hour, and `total(lo, hi)` sums hours `lo` to `hi` inclusive. Both O(log n).
== starter
class Takings:
    def __init__(self, n):
        self.n = n
        self.t = [0] * (n + 1)

    def add(self, hour, amount):
        pass

    def total(self, lo, hi):
        return 0
== solution
class Takings:
    def __init__(self, n):
        self.n = n
        self.t = [0] * (n + 1)

    def add(self, hour, amount):
        i = hour + 1
        while i <= self.n:
            self.t[i] += amount
            i += i & -i

    def _prefix(self, i):
        s = 0
        while i:
            s += self.t[i]
            i -= i & -i
        return s

    def total(self, lo, hi):
        return self._prefix(hi + 1) - self._prefix(lo)
== tests
t = Takings(10)
for h, v in [(0, 5), (3, 7), (9, 2), (3, -2)]:
    t.add(h, v)
check("everything", t.total(0, 9), 12)
check("one hour", t.total(3, 3), 5)
check("first and last", [t.total(0, 0), t.total(9, 9)], [5, 2])
check("empty stretch", t.total(4, 8), 0)
big = Takings(50000)
for h in range(50000):
    big.add(h, 1)
check("many questions finish", sum(big.total(0, h) for h in range(0, 50000, 5)), sum(range(1, 50001, 5)))
== wrong
class Takings:
    def __init__(self, n):
        self.n = n
        self.t = [0] * (n + 1)

    def add(self, hour, amount):
        i = hour + 1
        while i <= self.n:
            self.t[i] += amount
            i += i & -i

    def _prefix(self, i):
        s = 0
        while i:
            s += self.t[i]
            i -= i & -i
        return s

    def total(self, lo, hi):
        return self._prefix(hi + 1) - self._prefix(lo + 1)
== hint
The hours start at 0 and the tree starts at 1. Convert once, at the door.
== hint
`total(lo, hi)` is the prefix up to tree position `hi + 1` minus the prefix up to `lo`.
== why
Subtracting the prefix up to `lo + 1` removes hour `lo` as well.
@end

**Counting pairs out of order.** In a list of finishing times, how many pairs `i < j` have `a[i] > a[j]`? Checking all pairs is O(n²). Walk left to right and ask at each value: "how many earlier ones are bigger?" Keep a Fenwick tree of **counts per value**. Values can be huge, so first replace each by its rank among the distinct values, 1, 2, 3 and so on. This is called **compression**.

@viz Counting earlier, larger values
== draw
a = [50, 20, 40, 10, 30]
rank = {v: i for i, v in enumerate(sorted(set(a)), 1)}
count = [0] * len(rank)
total = 0
show(array(a, name="a"), table(rank, name="value: rank"), note="Only the order of values matters, so use ranks 1 to 5.")
for k, v in enumerate(a):
    bigger = sum(count[rank[v]:])
    total += bigger
    extra = {"ask": ("Next is 10. How many earlier values are bigger?", ["3", "1", "0"])} if k == 2 else {}
    count[rank[v] - 1] += 1
    show(array(a, name="a", hi=k), array(count, name="how often each rank has been seen", hi=rank[v] - 1), vars(bigger_before=bigger, total=total), note=f"{v} has rank {rank[v]}. {bigger} seen value{'' if bigger == 1 else 's'} rank higher: that's the number seen so far minus the Fenwick prefix up to {rank[v]}.", **extra)
@end

@code py Out of order
Return the number of pairs `i < j` with `times[i] > times[j]`. There can be 100,000 values.
== starter
def out_of_order(times):
    return 0
== solution
def out_of_order(times):
    rank = {v: i for i, v in enumerate(sorted(set(times)), 1)}
    n = len(rank)
    t = [0] * (n + 1)
    total = 0
    for seen, v in enumerate(times):
        i, not_bigger = rank[v], 0
        while i:
            not_bigger += t[i]
            i -= i & -i
        total += seen - not_bigger
        i = rank[v]
        while i <= n:
            t[i] += 1
            i += i & -i
    return total
== tests
check("example", out_of_order([50, 20, 40, 10, 30]), 7)
check("sorted", out_of_order([1, 2, 3]), 0)
check("equal values aren't out of order", out_of_order([2, 2, 2]), 0)
check("huge and negative", out_of_order([10**12, -5, 0]), 2)
class Counted(int):
    calls = 0
    def _n(self): Counted.calls += 1
    def __lt__(self, o): self._n(); return int(self) < int(o)
    def __gt__(self, o): self._n(); return int(self) > int(o)
    def __le__(self, o): self._n(); return int(self) <= int(o)
    def __ge__(self, o): self._n(); return int(self) >= int(o)
check("reversed list", out_of_order([Counted(i) for i in range(500, 0, -1)]), 124750)
check("doesn't compare every pair", Counted.calls <= 20000, True)
== wrong
def out_of_order(times):
    return sum(1 for i in range(len(times)) for j in range(i + 1, len(times)) if times[i] > times[j])
== hint
After ranking, how many of the earlier values are `<=` the current one? A prefix sum answers that.
== why
Earlier values that are bigger number "seen so far" minus "seen and not bigger". Each value costs two walks of O(log n).
@end

## The segment tree

A Fenwick range needs subtraction. There's no way to subtract for a **minimum**: knowing the smallest of 1 to 9 and of 1 to 4 isn't enough to find the smallest of 5 to 9.

A **segment tree** works for that. The root holds the answer for the whole list, its two children for the two halves, and so on down to single items. Node `k` has children `2k` and `2k + 1`. A query takes a node whole if it lies inside the range, ignores it if it lies outside, and otherwise asks both children.

@viz The smallest of positions 2 to 6
Under each node is the range it covers.
== draw
a = [5, 2, 7, 4, 9, 1, 8, 3]
t, rng = {}, {}
def build(k, lo, hi):
    rng[k] = (lo, hi)
    if lo == hi:
        t[k] = a[lo]
    else:
        m = (lo + hi) // 2
        build(2*k, lo, m); build(2*k+1, m+1, hi)
        t[k] = min(t[2*k], t[2*k+1])
build(1, 0, 7)
vals = [t[k] for k in range(1, 16)]
sub = {k - 1: f"{lo}-{hi}" if lo != hi else f"{lo}" for k, (lo, hi) in rng.items()}
taken, skipped, best = [], [], math.inf
def pic(hi=None): return tree(vals, sub=sub, by="index", ok=taken, dim=skipped, hi=hi)
show(pic(), note="The query is for positions 2 to 6.")
asked = False
def query(k, l, r):
    global best, asked
    lo, hi = rng[k]
    if r < lo or hi < l:
        skipped.append(k - 1)
        show(pic(), vars(best=best), note=f"{lo} to {hi} lies outside: ignore it and everything below.")
    elif l <= lo and hi <= r:
        taken.append(k - 1); best = min(best, t[k])
        show(pic(), vars(best=best), note=f"{lo} to {hi} lies inside: take its {t[k]} without going down.")
    else:
        extra = {}
        if lo == 4 and hi == 7 and not asked:
            asked = True
            extra = {"ask": ("The node for 4 to 7 only partly overlaps. What happens?", ["ask both children", "take its value", "ignore it"])}
        show(pic(k - 1), vars(best=best), note=f"Now the node for {lo} to {hi}." if extra else f"{lo} to {hi} is partly inside, so ask both children.", **extra)
        m = (lo + hi) // 2
        query(2*k, l, r); query(2*k+1, l, r)
query(1, 2, 6)
@end

Why O(log n)? A node is split only if one end of the query falls inside it. On each level at most two nodes can hold an end, so at most four are looked at on the next. To change one item, update its leaf and recompute each parent, one node per level.

The same code works for max, gcd, sum or any operation where grouping doesn't matter, `(x ∘ y) ∘ z == x ∘ (y ∘ z)`, which is called **associative**. A list of size `4 * n` is always big enough.

@code py Coldest reading
Write `Readings(values)` with `set(i, v)` and `coldest(lo, hi)`, the smallest value in positions `lo` to `hi` inclusive. Both O(log n). The list isn't empty.
== starter
class Readings:
    def __init__(self, values):
        self.n = len(values)
        self.t = [0] * (4 * self.n)

    def set(self, i, v):
        pass

    def coldest(self, lo, hi):
        return 0
== solution
class Readings:
    def __init__(self, values):
        self.n = len(values)
        self.t = [0] * (4 * self.n)
        self._build(values, 1, 0, self.n - 1)

    def _build(self, values, k, a, b):
        if a == b:
            self.t[k] = values[a]
            return
        m = (a + b) // 2
        self._build(values, 2 * k, a, m)
        self._build(values, 2 * k + 1, m + 1, b)
        self.t[k] = min(self.t[2 * k], self.t[2 * k + 1])

    def set(self, i, v, k=1, a=0, b=None):
        if b is None:
            b = self.n - 1
        if a == b:
            self.t[k] = v
            return
        m = (a + b) // 2
        if i <= m:
            self.set(i, v, 2 * k, a, m)
        else:
            self.set(i, v, 2 * k + 1, m + 1, b)
        self.t[k] = min(self.t[2 * k], self.t[2 * k + 1])

    def coldest(self, lo, hi, k=1, a=0, b=None):
        if b is None:
            b = self.n - 1
        if hi < a or b < lo:
            return float("inf")
        if lo <= a and b <= hi:
            return self.t[k]
        m = (a + b) // 2
        return min(self.coldest(lo, hi, 2 * k, a, m), self.coldest(lo, hi, 2 * k + 1, m + 1, b))
== tests
r = Readings([5, 2, 7, 4, 9, 1, 8, 3])
check("middle", r.coldest(2, 4), 4)
check("single", r.coldest(4, 4), 9)
r.set(5, 10)
check("after a value rises", r.coldest(2, 6), 4)
r.set(3, -2)
check("after a value falls", r.coldest(0, 7), -2)
check("size one", Readings([6]).coldest(0, 0), 6)
big = Readings(list(range(20000)))
check("many questions finish", sum(big.coldest(i, 19999) for i in range(0, 20000, 4)), sum(range(0, 20000, 4)))
== wrong
class Readings:
    def __init__(self, values):
        self.v = list(values)
        self.low = []
        best = float("inf")
        for x in values:
            best = min(best, x)
            self.low.append(best)

    def set(self, i, v):
        self.v[i] = v

    def coldest(self, lo, hi):
        return self.low[hi]
== hint
Every function takes the node `k` and the range `a..b` that it covers. Start at node 1 with the whole list.
== hint
Outside: return infinity. Inside: return `t[k]`. Partly: the smaller of the two children.
== why
A list of running minimums can't answer a range that starts in the middle, and can't cope with a value going up.
@end

## Changing a whole range at once

"Add 2 to every item from 1 to 6" would mean many leaf updates. Instead, treat it like a query: when a node lies inside the range, add 2 to that node's value and write **lazy** = 2 on it, meaning "my children haven't been told". Before going below a node, **push** its note down to both children.

@viz Add 2 to positions 0 to 3, then ask about 0 to 1
Node values are maximums. Under a node is its pending note.
== draw
a = [3, 1, 4, 2, 6, 5, 2, 1]
mx, lz = {}, {}
def build(k, lo, hi):
    lz[k] = 0
    if lo == hi: mx[k] = a[lo]
    else:
        m = (lo + hi) // 2
        build(2*k, lo, m); build(2*k+1, m+1, hi)
        mx[k] = max(mx[2*k], mx[2*k+1])
build(1, 0, 7)
def pic(**kw): return tree([mx[k] for k in range(1, 16)], sub={k - 1: f"+{lz[k]}" for k in lz if lz[k]}, by="index", **kw)
show(pic(), note="Each node holds the largest value below it.")
mx[2] += 2; lz[2] += 2
show(pic(hi=1), note="Positions 0 to 3 are exactly the left child of the root. Add 2 to its value, note +2, and stop.")
mx[1] = max(mx[2], mx[3])
show(pic(hi=0), note="On the way back up, the root recomputes its maximum.", ask=("Now ask for the maximum of 0 to 1. What must happen at the node with +2?", ["give the note to both children before looking at them", "nothing, its children are correct"]))
for c in (4, 5):
    mx[c] += lz[2]; lz[c] += lz[2]
lz[2] = 0
show(pic(hi=[3, 4]), note="Push: both children get +2 on their values and notes, and the parent's note is cleared.")
show(pic(ok=3), vars(answer=mx[4]), note=f"The node for 0 to 1 lies inside the query, so its {mx[4]} is the answer. Its own note waits until someone goes below it.")
@end

@spot py Range add with range maximum gives answers that are too small. Which line is missing something before it?
== code
def query(k, a, b, lo, hi):
    if hi < a or b < lo:  ~~ outside ranges add nothing
        return float("-inf")
    if lo <= a and b <= hi:  ~~ mx[k] already includes its own note
        return mx[k]
    m = (a + b) // 2
    return max(query(2*k, a, m, lo, hi), query(2*k+1, m+1, b, lo, hi))  #!!
== why
The children may not have heard about an earlier addition. `push(k)` must run before this line, in queries as well as in updates.
@end

@code py Room bookings
A hotel has slots 0 to n-1. `book(lo, hi, guests)` adds that many guests to every slot from `lo` to `hi`, and `peak(lo, hi)` returns the fullest slot there. Both O(log n).
== starter
class Calendar:
    def __init__(self, n):
        self.n = n
        self.mx = [0] * (4 * n)
        self.lazy = [0] * (4 * n)

    def book(self, lo, hi, guests):
        pass

    def peak(self, lo, hi):
        return 0
== solution
class Calendar:
    def __init__(self, n):
        self.n = n
        self.mx = [0] * (4 * n)
        self.lazy = [0] * (4 * n)

    def _apply(self, k, x):
        self.mx[k] += x
        self.lazy[k] += x

    def _push(self, k):
        if self.lazy[k]:
            self._apply(2 * k, self.lazy[k])
            self._apply(2 * k + 1, self.lazy[k])
            self.lazy[k] = 0

    def book(self, lo, hi, guests, k=1, a=0, b=None):
        if b is None:
            b = self.n - 1
        if hi < a or b < lo:
            return
        if lo <= a and b <= hi:
            self._apply(k, guests)
            return
        self._push(k)
        m = (a + b) // 2
        self.book(lo, hi, guests, 2 * k, a, m)
        self.book(lo, hi, guests, 2 * k + 1, m + 1, b)
        self.mx[k] = max(self.mx[2 * k], self.mx[2 * k + 1])

    def peak(self, lo, hi, k=1, a=0, b=None):
        if b is None:
            b = self.n - 1
        if hi < a or b < lo:
            return 0
        if lo <= a and b <= hi:
            return self.mx[k]
        self._push(k)
        m = (a + b) // 2
        return max(self.peak(lo, hi, 2 * k, a, m), self.peak(lo, hi, 2 * k + 1, m + 1, b))
== tests
c = Calendar(8)
c.book(0, 3, 2)
check("under one booking", c.peak(0, 1), 2)
c.book(2, 6, 3)
check("overlap", c.peak(0, 7), 5)
check("outside the overlap", [c.peak(0, 1), c.peak(4, 7), c.peak(7, 7)], [2, 3, 0])
c.book(1, 1, 10)
check("a single slot", [c.peak(1, 1), c.peak(0, 0)], [12, 2])
big = Calendar(100000)
for i in range(2000):
    big.book(i, 99999 - i, 1)
check("long bookings finish", big.peak(0, 99999), 2000)
== wrong
class Calendar:
    def __init__(self, n):
        self.n = n
        self.mx = [0] * (4 * n)

    def book(self, lo, hi, guests, k=1, a=0, b=None):
        if b is None:
            b = self.n - 1
        if hi < a or b < lo:
            return
        if lo <= a and b <= hi:
            self.mx[k] += guests
            return
        m = (a + b) // 2
        self.book(lo, hi, guests, 2 * k, a, m)
        self.book(lo, hi, guests, 2 * k + 1, m + 1, b)
        self.mx[k] = max(self.mx[2 * k], self.mx[2 * k + 1])

    def peak(self, lo, hi, k=1, a=0, b=None):
        if b is None:
            b = self.n - 1
        if hi < a or b < lo:
            return 0
        if lo <= a and b <= hi:
            return self.mx[k]
        m = (a + b) // 2
        return max(self.peak(lo, hi, 2 * k, a, m), self.peak(lo, hi, 2 * k + 1, m + 1, b))
== hint
Write `_apply(k, x)` to change a node and its note together, and `_push(k)` to hand the note to both children.
== hint
Call `_push(k)` just before going below `k`, in both methods, and recompute `mx[k]` after a booking.
== why
Without pushing, a parent's recomputed maximum and a child's answer both ignore what was noted higher up.
@end

## Finding the k-th free place

Lockers are 1 to n, and `t` counts the free ones, so each free locker is a 1. "Which is the k-th free locker?" could binary search on prefix sums in O(log² n). The tree allows one walk: try the biggest block first. If it holds fewer than `k` free lockers, the answer is beyond it, so jump over it and lower `k` by what you passed.

@viz The third free locker of 8
== draw
free = [0, 1, 0, 0, 1, 0, 1, 1]
n, k, pos = 8, 3, 0
t = [0] + [sum(free[i - (i & -i):i]) for i in range(1, n + 1)]
def pic(**kw): return (array(free, name="free? (locker 1 on the left)", dim=range(pos), **kw), array(t[1:], name="t"))
show(*pic(), vars(pos=pos, k=k), note="Looking for the third free locker. `pos` counts lockers known to be before it.")
for step in (8, 4, 2, 1):
    if pos + step > n:
        continue
    have = t[pos + step]
    extra = {"ask": (f"The block of 4 lockers holds {have} free one. Where is the third?", ["beyond it", "inside it"])} if step == 4 else {}
    show(*pic(hi=range(pos, pos + step)), vars(pos=pos, k=k, step=step, block_has=have), note=f"Try the block of {step} after {pos}: `t[{pos + step}]` = {have}.", **extra)
    if have < k:
        pos += step; k -= have
        show(*pic(), vars(pos=pos, k=k), note=f"Fewer than needed, so skip it: {pos} lockers passed, {k} still to find.")
show(*pic(ok=pos), vars(answer=pos + 1), note=f"The answer is the next locker, {pos + 1}.")
@end

@code py Hand out lockers
Lockers 1 to n start free. `take(k)` takes the k-th free locker in order (k from 1) and returns its number, or `None` if fewer than k are free. `leave(x)` frees a taken locker. Both O(log n).
== starter
class Lockers:
    def __init__(self, n):
        self.n = n
        self.free = n
        self.t = [i & -i for i in range(n + 1)]   # every locker free

    def take(self, k):
        return None

    def leave(self, x):
        pass
== solution
class Lockers:
    def __init__(self, n):
        self.n = n
        self.free = n
        self.t = [i & -i for i in range(n + 1)]

    def _add(self, i, v):
        self.free += v
        while i <= self.n:
            self.t[i] += v
            i += i & -i

    def take(self, k):
        if k > self.free:
            return None
        pos, step = 0, 1 << self.n.bit_length()
        while step:
            if pos + step <= self.n and self.t[pos + step] < k:
                pos += step
                k -= self.t[pos]
            step >>= 1
        self._add(pos + 1, -1)
        return pos + 1

    def leave(self, x):
        self._add(x, 1)
== tests
k = Lockers(8)
check("first and first", [k.take(1), k.take(1)], [1, 2])
check("third free", k.take(3), 5)
check("too many", k.take(6), None)
k.leave(2)
check("freed lockers come back", [k.take(1), k.take(1)], [2, 3])
check("the last one", Lockers(8).take(8), 8)
big = Lockers(100000)
check("many lockers finish", sum(big.take(1) for _ in range(30000)), sum(range(1, 30001)))
== wrong
class Lockers:
    def __init__(self, n):
        self.n = n
        self.free = n
        self.t = [i & -i for i in range(n + 1)]

    def _add(self, i, v):
        self.free += v
        while i <= self.n:
            self.t[i] += v
            i += i & -i

    def take(self, k):
        if k > self.free:
            return None
        pos, step = 0, 1 << self.n.bit_length()
        while step:
            if pos + step <= self.n and self.t[pos + step] <= k:
                pos += step
                k -= self.t[pos]
            step >>= 1
        self._add(pos + 1, -1)
        return pos + 1

    def leave(self, x):
        self._add(x, 1)
== hint
Start with `pos = 0` and a `step` that is a power of two at least as big as n. Halve it each round.
== hint
Jump when `pos + step <= n` and `t[pos + step] < k`. The answer is `pos + 1`.
== why
When the block holds exactly `k` free lockers, the k-th is inside it, so you must not jump: the test is `<`.
@end

@quiz Values change up and down, and you're asked for the minimum of a range. Which structure fits?
+ A segment tree | It recombines children, so a value may move either way.
- A Fenwick tree | It can track minimums of prefixes while values only fall. A rise can't be undone, and two prefix minimums can't be subtracted.
- A prefix minimum list | It answers only ranges starting at 0 and costs O(n) per change.
- A heap | It gives the smallest of everything, not of a range.
@end

@rule Choosing
| Data | Questions | Use |
|---|---|---|
| never changes | sums | prefix sums |
| never changes | min or max | a sparse table |
| single items change | sums, counts | Fenwick tree |
| anything else | any associative operation, range changes | segment tree |
@end

A **sparse table** stores the minimum of every block whose length is a power of two, O(n log n) memory. Any range is covered by two such blocks, which may overlap, since counting an item twice doesn't change a minimum. So each query is O(1).

@ask
? Do interviews really ask for these?
Rarely, and mostly at companies that ask hard questions. Many of those problems also yield to sorting plus a heap, or to merge sort. Say which you'd use and why.
? Does Python have a built-in one?
No, not in the standard library. That's why it's worth being able to write the Fenwick tree from memory: it is about ten lines.
? Why 4n and not 2n?
When n isn't a power of two, the recursive numbering leaves gaps, and the largest index used can pass 2n. It stays below 4n.
@end

@card What does Fenwick entry t[i] cover? :: The i &amp; -i items ending at position i, counting from 1.
@card Why can a segment tree do range minimum when a Fenwick tree can't? :: It combines whole blocks inside the range and never needs to subtract.
@card What is a lazy note in a segment tree? :: A change applied to a node but not yet to its children; push it down before visiting them.
