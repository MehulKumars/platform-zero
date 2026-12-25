---
title: Hash tables and keys
goal: Explain how a hash table finds a key, and use it to remove a search.
min: 28
needs: dsa/arrays, dsa/big-o
---
An array finds slot `i` in one step. But you usually want to look something up by a name, an email or a ticket number, and there's no slot called `"yew"`. Somehow `"yew" in s` still answers without reading the whole set. Try the idea behind it.

@sim hashmap
Add a few keys and watch which bucket each one lands in. Keep going until the table grows.
== why
A rule turns each key into a number, and the number picks the bucket. To find a key again, apply the same rule and look in the same place.
@end

## From a key to a slot

A **hash function** takes a key and returns a whole number, called the key's **hash**. The same key gives the same number every time the program asks. A **hash table** is an array of slots, and it uses the low bits of the hash to pick one. With 8 slots, the low 3 bits are the remainder after dividing by 8.

Two different keys can pick the same slot. That's a **collision**, and it can't be avoided, because there are endlessly many keys and only a few slots. There are two common ways to cope:

- **Chaining:** each slot holds a small list of all the keys that picked it. The demo above does this.
- **Open addressing:** each slot holds at most one key. If the slot is taken, try another slot, and another, by a fixed rule. Each look is called a **probe**. CPython's `dict` and `set` use open addressing.

@viz Five words, a collision, a miss and a resize
This table uses a toy hash (the sum of the letters' codes) and tries the next slot along on a collision. CPython jumps around in a more scattered order, but the reasoning is the same.
== code
def find_slot(slots, key):
    i = toy_hash(key) % len(slots)
    while slots[i] is not None and slots[i] != key:
        i = (i + 1) % len(slots)
    return i
== draw
h = lambda w: sum(map(ord, w))
slots = [""] * 8
def view(**kw): return array(slots, name=f"{len(slots)} slots", **kw)
def probe(key):
    i, path = h(key) % len(slots), []
    while slots[i] and slots[i] != key:
        path.append(i); i = (i + 1) % len(slots)
    return i, path
show(None, view(), note="Eight empty slots.")
for w in ["fir", "oak", "ash", "yew", "bay"]:
    start = h(w) % 8
    i, path = probe(w)
    if w == "bay":
        show(2, view(hi=start), vars(key=w, hash=h(w), start=start), note=f"`bay` has hash {h(w)}, so it starts at slot {start}. `ash` is already there.", ask=("Slots 4 and 5 are taken. Where does `bay` go?", ["slot 6", "it replaces the key in slot 4", "slot 0"]))
        slots[i] = w
        show(4, view(hi=path, ok=i), vars(key=w, probes=len(path) + 1), note="It probes 4 (taken by another key), then 5 (taken), and settles in 6.")
    else:
        slots[i] = w
        show(2, view(ok=i), vars(key=w, hash=h(w), slot=i), note=f"`{w}`: {h(w)} % 8 = {i}. The slot is empty, so `{w}` goes in.")
w = "pine"
i, path = probe(w)
show(3, view(hi=path + [i]), vars(key=w, hash=h(w), start=h(w) % 8), note=f"Looking up `pine`, which was never added. Start at {h(w) % 8} and probe while the slot holds a different key: `ash`, `yew`, `bay`. Slot {i} is empty, so `pine` isn't in the table. Had it been added, it would have stopped there or earlier.")
old = [s for s in slots if s]
show(None, view(ok=[k for k, s in enumerate(slots) if s]), vars(keys=len(old)), note="5 of 8 slots are used. CPython keeps a table at most two thirds full, so a sixth key makes it build a bigger one first.", ask=("Can the keys keep their old slot numbers in a table of 16?", ["no, each slot must be worked out again with % 16", "yes, copy them straight across"]))
slots = [""] * 16
for w in old + ["ivy"]:
    i, _ = probe(w); slots[i] = w
show(2, view(ok=[k for k, s in enumerate(slots) if s]), vars(keys=6), note="Every key is placed again, using the remainder after dividing by 16. `oak` moved from 3 to 11 and `ash` from 4 to 12. `ivy` went into 8.")
@end

Why does a lookup stop at an empty slot? Adding a key walks the same path and takes the first empty slot on it. So if the key had been added, it would be on the path before any gap.

(Deleting needs care for that reason. Emptying a slot would cut a path in two, so the table leaves a "deleted" marker that lookups walk past.)

@rule How a lookup works, and what it costs
1. Hash the key.
2. Use the hash to pick the first slot.
3. Empty slot: the key isn't there. A matching key (equal by `==`): found. Anything else: probe the next slot and repeat.
4. The table is rebuilt, bigger, when about two thirds full.

With hashes spread out, a path is short, so lookup, insert and delete are \(O(1)\) **on average**. Rebuilding makes inserts amortised, as with `append`. If many keys share a path, each operation is \(O(n)\) in the worst case.
@end

The limit of two thirds is there because a fuller table has longer paths. An emptier one wastes memory.

## What can be a key

The table only works if a key is found where it was put. That gives two requirements:

- **Equal keys must have equal hashes.** Otherwise the second would be looked for in the wrong place. `1 == 1.0` is true in Python, so `hash(1) == hash(1.0)`.
- **A key's hash must never change while it's in the table.** A list can be changed after you store it, and its contents decide what it equals. So Python refuses to hash lists.

A tuple can't be changed, so a tuple of hashable things can be a key.

@predict py What happens?
seats = {}
seats[(2, 5)] = "Noor"
seats[(2.0, 5.0)] = "Ivan"
print(len(seats), seats[(2, 5)])
try:
    seats[[2, 6]] = "Mei"
except TypeError:
    print("TypeError")
== options
1 Ivan\nTypeError
2 Noor\nTypeError
1 Ivan
== output
1 Ivan
TypeError
== why
`(2.0, 5.0) == (2, 5)`, so they're the same key, and the second line replaces the value. The list can't be hashed at all, so using it as a key raises `TypeError`.
@end

## Stop searching for things you've passed

The signal for a hash table is that your brute force keeps **looking back through items it has already read**. Take pair sum: find two items that add up to a target. The brute force tries every pair, \(O(n^2)\). Look at its inner loop: for the item `x`, it searches for one particular value, `target - x`. A search for a known value is the thing a hash table removes.

@code py Two that add up
Return the positions of two different items that add up to `target`, smaller position first, or `None`. Walk through the list once.
== starter
def pair_sum(xs, target):
    seen = {}   # value -> position
    for i, x in enumerate(xs):
        pass
    return None
== solution
def pair_sum(xs, target):
    seen = {}
    for i, x in enumerate(xs):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return None
== tests
check("simple", pair_sum([4, 7, 1, 6], 10), [0, 3])
check("same value twice", pair_sum([5, 5], 10), [0, 1])
check("doesn't use one item twice", pair_sum([5, 1], 10), None)
check("negatives", pair_sum([-3, 8, 4], 1), [0, 2])
check("one pass", src.count("for ") == 1, True)
== wrong
def pair_sum(xs, target):
    seen = {}
    for i, x in enumerate(xs):
        seen[x] = i
        if target - x in seen:
            return [seen[target - x], i]
    return None
== hint
For each `x`, which number would complete the pair? Have you already passed it?
== hint
Look **before** you store `x`.
== why
The wrong version stores first, so with a target of 10 a lone 5 finds itself and "pairs" with it. Looking first means `seen` holds only earlier items.
@end

@viz What seen holds at each step
== code
def pair_sum(xs, target):
    seen = {}
    for i, x in enumerate(xs):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return None
== draw
xs, target, seen = [9, 4, 12, 1, 6, 5], 11, {}
for i, x in enumerate(xs):
    need = target - x
    extra = {}
    if i == 4:
        extra = dict(ask=(f"`x` is {x} and the target is {target}. What do we look up?", [str(need), str(x), str(target + x)]))
    show(4, array(xs, i=i, dim=range(i + 1, len(xs))), table(seen, name="seen (value: position)"), vars(x=x, need=need), note=f"At position {i}, the partner of {x} would be {need}.", **extra)
    if need in seen:
        show(6, array(xs, ok=[seen[need], i]), table(seen, name="seen (value: position)", hi=need), note=f"{need} is in `seen`, at position {seen[need]}. One lookup, no search.")
        break
    seen[x] = i
    show(7, array(xs, i=i, dim=range(i + 1, len(xs))), table(seen, name="seen (value: position)", hi=x), note=f"{need} hasn't appeared. Remember {x}, since a later item may need it.")
@end

Why can't it miss a pair? The **invariant** is that when the loop reaches position `i`, `seen` holds exactly the items left of `i`. Take any answer with positions `j < i`. When the loop reaches `i`, item `j` is in `seen`, so the lookup succeeds, unless the function has already returned another pair. Every pair has a later member, so every pair gets its chance.

## The key can be something you work out

Sometimes items belong together without being equal. Then give each a **canonical key**: a value computed so that two items get the same key exactly when they belong together.

@code py Labels with the same letters
A printer scrambled some shelf labels. Group the labels that are rearrangements of each other, keeping the order in which they appear. Return a list of groups.
== starter
def group_labels(labels):
    groups = {}
    return list(groups.values())
== solution
def group_labels(labels):
    groups = {}
    for label in labels:
        key = tuple(sorted(label))
        groups.setdefault(key, []).append(label)
    return list(groups.values())
== tests
check("two groups", group_labels(["tea", "bun", "eat", "nub", "ate"]), [["tea", "eat", "ate"], ["bun", "nub"]])
check("counts matter", group_labels(["aab", "abb"]), [["aab"], ["abb"]])
check("nothing", group_labels([]), [])
check("repeats stay", group_labels(["ox", "ox"]), [["ox", "ox"]])
== wrong
def group_labels(labels):
    groups = {}
    for label in labels:
        groups.setdefault(frozenset(label), []).append(label)
    return list(groups.values())
== hint
What's the same about "tea" and "eat" after you throw the order away?
== hint
`sorted("tea")` is `['a', 'e', 't']`. A list can't be a key, so turn it into a tuple or join it into a string.
== why
The wrong key is a set of the letters, which forgets how many of each there are, so `aab` and `abb` collide on purpose. A good key keeps everything that decides "same group" and drops everything else.
@end

For **counting**, the key is the item and the value is how often you've met it. `collections.Counter(xs)` builds that dictionary for you, and gives 0 for a missing key.

## A run of consecutive numbers

Given ticket numbers in any order, how long is the longest run such as 7, 8, 9, 10? Sorting works in \(O(n \log n)\). With a set you can ask "is `x + 1` here?" in one step, and walk a run upwards. But walking from **every** number repeats work: from 7 you walk 8, 9, 10, then from 8 you walk 9, 10 again. The waste points at the fix: walk only from a number that **starts** a run, meaning `x - 1` is absent.

@viz Only run starts do any walking
== code
have = set(nums)
best = 0
for x in have:
    if x - 1 not in have:
        y = x
        while y + 1 in have:
            y += 1
        best = max(best, y - x + 1)
== draw
nums = [8, 3, 21, 9, 2, 7, 10]
have, best = set(nums), 0
order = list(dict.fromkeys(nums))
for k, x in enumerate(order):
    if x - 1 in have:
        extra = {}
        if x == 9:
            extra = dict(ask=("Next is 9, and 8 is in the set. What happens?", ["skip it: the walk from the run's start covers it", "walk up from 9"]))
            show(4, array(nums, i=nums.index(x)), vars(x=x, best=best), note="Is 9 the start of a run?", **extra)
        show(4, array(nums, dim=nums.index(x)), vars(x=x, best=best), note=f"{x - 1} is present, so {x} is in the middle of a run. Skip it.")
    else:
        y = x
        while y + 1 in have: y += 1
        best = max(best, y - x + 1)
        show(8, array(nums, ok=[nums.index(v) for v in range(x, y + 1)], i=nums.index(x)), vars(x=x, run=f"{x} to {y}", best=best), note=f"{x - 1} is missing, so {x} starts a run. Walking up reaches {y}: length {y - x + 1}.")
@end

There's a `while` inside a `for`, and it's still \(O(n)\). Each number belongs to one run, and each run is walked once, from its only start. So all the `while` rounds together number fewer than `n`.

@code py Longest run of ticket numbers
Return the length of the longest run of consecutive numbers in `nums`, in \(O(n)\). Numbers may repeat.
== starter
def longest_run(nums):
    return 0
== solution
def longest_run(nums):
    have = set(nums)
    best = 0
    for x in have:
        if x - 1 not in have:
            y = x
            while y + 1 in have:
                y += 1
            best = max(best, y - x + 1)
    return best
== tests
import random
random.seed(2)
class T(int):
    used = 0
    def step(self, v):
        T.used += 1
        if T.used > 40000: raise AssertionError("too many steps: the same numbers are being walked again and again")
        return T(v)
    def __add__(self, o): return self.step(int(self) + o)
    def __sub__(self, o): return self.step(int(self) - o)
    def __lt__(self, o):
        T.used += 3
        if T.used > 40000: raise AssertionError("sorting is O(n log n): use a set")
        return int(self) < int(o)
check("a run in a jumble", longest_run([8, 3, 21, 9, 2, 7, 10]), 4)
check("no numbers", longest_run([]), 0)
check("repeats count once", longest_run([4, 4, 5, 5, 6]), 3)
check("negatives", longest_run([-1, 1, 0, 5]), 3)
a = [T(v) for v in random.sample(range(5000), 5000)]
T.used = 0
check("one long run, shuffled", longest_run(a), 5000)
b = [T(0) for _ in range(3000)] + [T(v) for v in range(3000)]
T.used = 0
check("many copies of the first number", longest_run(b), 3000)
== wrong
def longest_run(nums):
    have = set(nums)
    best = 0
    for x in have:
        y = x
        while y + 1 in have:
            y += 1
        best = max(best, y - x + 1)
    return best
== wrong
def longest_run(nums):
    have = set(nums)
    best = 0
    for x in nums:
        if x - 1 not in have:
            y = x
            while y + 1 in have:
                y += 1
            best = max(best, y - x + 1)
    return best
== hint
Put everything in a set first. From which numbers is it worth counting upwards?
== hint
Only from `x` where `x - 1` isn't in the set. And which should you loop over, `nums` or the set?
== why
Both wrong versions give right answers and are quadratic on some input. The first walks from every number. The second walks the whole run again for each copy of its first number, so loop over the set.
@end

## When not to reach for it

@quiz Which jobs does a hash table do badly?
+ Find the stored price closest to 40 | Right. Neighbouring values hash to unrelated slots, so you'd have to check them all. Sorting and binary search fit.
+ List all orders between two dates | Right. There's no order to walk along.
- Count how often each word appears | This is what it's for.
- Check whether a username is taken | One lookup.
+ Keep scores printed from lowest to highest as they arrive | Right. A dict remembers the order keys were **inserted**, which is a different thing from sorted order.
@end

@why Why it gives up order
A hash table is fast because it scatters keys, so that paths stay short. Scattering is what destroys order: 40 and 41 can be far apart. You pay memory for the empty slots too.

Python also adds a random value to string hashes, chosen afresh for each run of the program. Without it, someone could send a web server thousands of keys picked to collide and turn every insert into a long walk. So never save a string's hash and expect it to match tomorrow.
@end

@ask
? So is a dictionary lookup O(1) or not?
On average, yes, and that's the figure people quote. The worst case is O(n). Say "O(1) on average" and nobody can fault you.
? Set or dictionary?
A set if you only need "have I seen it?". A dictionary if you need something about the item: its position, count or group.
? Can my own class be a key?
Yes. By default two objects are equal only if they're the same object, and hashing follows that. If you write `__eq__`, you also need a `__hash__` that agrees with it, built from fields that don't change.
@end

@card How does a hash table find a key? :: It hashes the key, goes to the slot the hash picks, and probes on until it finds an equal key or an empty slot.
@card Why can't a list be a dictionary key? :: Its contents can change, which would change what it equals, and it'd be in the wrong slot.
@card You keep searching back for a value you can name. What do you do? :: Keep what you've passed in a set or dictionary and look it up.
@card How do you find the longest consecutive run in O(n)? :: Put the numbers in a set and walk upwards only from x where x - 1 is absent.
