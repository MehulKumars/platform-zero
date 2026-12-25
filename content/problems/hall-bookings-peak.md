---
title: The busiest day in the hall
pattern: Range queries
level: 3
core: no
lesson: dsa/range-trees
sig: class Hall(days:int); book(first:int, last:int, people:int); busiest(first:int, last:int)->int
time: O(log n)
space: O(n)
decoys: O(1), O(n), O(√n)
limits: 1 to 50,000 days; up to 20,000 calls; 1 to 1,000 people per booking
---
A community hall takes bookings for groups that attend every day of a stretch. Days are numbered `0` to `days - 1`, and at the start nobody is booked.

`book(first, last, people)` adds that many people to every day from `first` to `last`, both included. Bookings stack, and there's no capacity limit. `busiest(first, last)` returns the largest number of people booked on any single day in that stretch, or 0 if nobody is. You're always given `0 <= first <= last < days`.
== cases
["Hall", 6], ["book", 1, 3, 10], ["book", 3, 5, 4], ["busiest", 0, 5], ["busiest", 4, 5], ["busiest", 0, 0] => [null, null, 14, 4, 0]
["Hall", 1], ["book", 0, 0, 2], ["book", 0, 0, 3], ["busiest", 0, 0] => [null, null, 5]
["Hall", 9] => []
["Hall", 8], ["book", 0, 7, 5], ["book", 2, 2, 1], ["busiest", 3, 7], ["busiest", 0, 2] => [null, null, 5, 6]
["Hall", 5], ["book", 0, 1, 7], ["book", 3, 4, 9], ["busiest", 1, 3], ["busiest", 2, 2] => [null, null, 9, 0]
== notes
Day 3 has both groups, 14 people. Days 4 and 5 have 4, and day 0 has nobody.
Two bookings on the same day add up.
Nothing is called.
== hint
A booking covering a thousand days changes a thousand numbers. Could you write it down once for the whole stretch instead?
== hint
Cut the days in half again and again. Any stretch is made of a few of these pieces. A booking can be noted on the pieces, and each piece can know its own maximum.
== hint
For each node of a segment tree keep `added`, people booked for its whole stretch, and `best`, the maximum inside it: `best = added + max(best of the two children)`.
== solution
class Hall:
    def __init__(self, days):
        self.days = days
        self.added = [0] * (4 * days)
        self.best = [0] * (4 * days)

    def book(self, first, last, people):
        def add(node, low, high):
            if last < low or high < first:
                return
            if first <= low and high <= last:
                self.added[node] += people
                self.best[node] += people
                return
            mid = (low + high) // 2
            add(2 * node, low, mid)
            add(2 * node + 1, mid + 1, high)
            below = max(self.best[2 * node], self.best[2 * node + 1])
            self.best[node] = self.added[node] + below

        add(1, 0, self.days - 1)

    def busiest(self, first, last):
        def ask(node, low, high):
            if last < low or high < first:
                return 0
            if first <= low and high <= last:
                return self.best[node]
            mid = (low + high) // 2
            below = max(ask(2 * node, low, mid), ask(2 * node + 1, mid + 1, high))
            return self.added[node] + below

        return ask(1, 0, self.days - 1)
== brute
class Hall:
    def __init__(self, days): self.d = [0] * days
    def book(self, a, b, p):
        for i in range(a, b + 1): self.d[i] += p
    def busiest(self, a, b): return max(self.d[a:b + 1])
== gen
def gen(rng, n):
    days = rng.randint(1, n + 5); ops = [["Hall", days]]
    for _ in range(n * 3):
        a, b = sorted([rng.randrange(days), rng.randrange(days)])
        ops.append(["book", a, b, rng.randint(1, 9)] if rng.random() < 0.5 else ["busiest", a, b])
    return ops
def big(rng):
    ops = [["Hall", 50000]]
    for _ in range(10000):
        ops += [["book", rng.randrange(100), 49999 - rng.randrange(100), rng.randint(1, 1000)], ["busiest", rng.randrange(50000), 49999]]
    return ops
== slow
class Hall:
    def __init__(self, days):
        self.people = [0] * days
    def book(self, first, last, people):
        for day in range(first, last + 1):
            self.people[day] += people
    def busiest(self, first, last):
        return max(self.people[first:last + 1])
== wrong
class Hall:
    def __init__(self, days):
        self.bookings = []
    def book(self, first, last, people):
        self.bookings.append((first, last, people))
    def busiest(self, first, last):
        return sum(p for a, b, p in self.bookings if a <= last and first <= b)
== approach
The first solution keeps one number per day. A booking walks its whole stretch adding people, and a question walks its stretch looking for the maximum. Long stretches make both cost n, touching the same days again and again.

Group the days. Node 1 of a **segment tree** covers all days, its two children cover one half each, and so on down to single days. Any stretch is exactly covered by O(log n) of these nodes.

When a booking covers a node completely, don't go down. Every day inside gains the same amount, so the node's maximum rises by that amount. Note it in `added` and raise `best`. The children don't know, and needn't: whoever passes through this node on the way down adds its `added` on the way back.

1. `book`: split the stretch over covering nodes, then recompute each node above them as `added + max(children)`.
2. `busiest`: collect `best` from the covering nodes, adding the `added` of every node passed through.

This is the idea of lazy updates: work is left at the highest node that it fits.

Each call follows two paths down the tree, so O(log n) time. The two arrays hold 4n entries: O(n) space.
== pitfalls
Adding up all bookings that touch the stretch overcounts: groups on days 0 to 1 and 3 to 4 are never there together, so `busiest(1, 3)` is the larger one, not their sum.

Forgetting `added` when recomputing a parent. After `book(0, 7, 5)` and `book(2, 2, 1)` on 8 days, the root must say 6. `max(children)` alone loses the 5.

A question must also add `added` of the nodes above the answer. After `book(0, 7, 5)`, `busiest(3, 3)` is 5, though no lower node was ever written.
== follow
Bookings can be cancelled.
Cancelling is booking a negative number of people over the same days, and the same code handles it, because maxima still shift by the amount added. The 0 returned for parts outside the stretch stays safe as long as every cancellation matches an earlier booking, so no day goes below 0.
== follow
Refuse a booking that would put more than C people on any day.
Ask `busiest` for the stretch first, and book only if that plus the new group is at most C. Both steps are O(log n).
== draw
days = 8
added = [0] * 16; best = [0] * 16
def pic(line, note, hi=(), ok=(), ask=None, **kw):
    show(line, tree(best[1:], by="index", hi=[h - 1 for h in hi], ok=[o - 1 for o in ok], sub={i - 1: f"+{added[i]}" for i in range(1, 16) if added[i]}, name="best of each node"), vars(**kw), note=note, ask=ask)
pic(5, "Eight days. The root covers days 0 to 7, its children 0 to 3 and 4 to 7, and the leaves are single days. `+k` under a node is its `added`.")
def book(first, last, people):
    def add(node, low, high):
        if last < low or high < first: return
        if first <= low and high <= last:
            added[node] += people; best[node] += people
            pic(13, f"Days {low} to {high} lie inside {first} to {last}. Note +{people} here and stop: nothing below is touched.", ok=[node], booking=f"{first}..{last}, {people}")
            return
        mid = (low + high) // 2
        add(2 * node, low, mid); add(2 * node + 1, mid + 1, high)
        best[node] = added[node] + max(best[2 * node], best[2 * node + 1])
        if last - first and (high - low > 1 or node == 7):
            pic(19, f"Coming back up: the node for days {low} to {high} is its own `added` plus the larger child, {best[node]}.", hi=[node], booking=f"{first}..{last}, {people}")
    add(1, 0, days - 1)
book(2, 7, 5)
book(3, 4, 2)
def ask_(node, low, high, first, last):
    if last < low or high < first: return 0
    if first <= low and high <= last:
        pic(28, f"Days {low} to {high} are inside the question. Its `best`, {best[node]}, is ready.", ok=[node], question="4..7")
        return best[node]
    mid = (low + high) // 2
    res = added[node] + max(ask_(2 * node, low, mid, first, last), ask_(2 * node + 1, mid + 1, high, first, last))
    if low != high and (node == 3 or node == 1):
        pic(31, f"For days {low} to {high}, add this node's `added` ({added[node]}) to the larger answer from below: {res}.", hi=[node], question="4..7", ask=("Day 4 has both groups. What should the answer be?", ["7", "5", "12"]) if node == 1 else None)
    return res
result = ask_(1, 0, 7, 4, 7)
pic(33, f"The busiest of days 4 to 7 has {result} people, found without visiting each day.", result=result)
