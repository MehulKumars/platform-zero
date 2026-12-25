---
title: Canoes for the river trip
pattern: Greedy
level: 1
core: yes
lesson: dsa/greedy-intervals
sig: canoes(weights:int[], limit:int)->int
time: O(n log n)
space: O(1)
decoys: O(n²), O(n), O(2ⁿ)
limits: up to 50,000 people; no single person weighs more than the limit
---
A club is hiring canoes for a river trip. Each canoe seats **one or two** people and carries at most `limit` kilograms in total. A pair weighing exactly `limit` is allowed.

`weights` lists everyone's weight in kilograms, in no particular order. Return the fewest canoes that take the whole group at once. With nobody to take, return `0`.
== cases
[60, 80, 40, 70], 120 => 3
[50, 50, 50, 50], 100 => 2
[], 100 => 0
[30, 30, 30], 100 => 2
[90], 90 => 1
[10, 20, 80, 90], 100 => 2
[70, 30, 20], 100 => 2
[60, 60], 100 => 2
== notes
80 goes with 40. Then 60 and 70 are too heavy together.
Two pairs of exactly 100.
Nobody needs a canoe.
== hint
Think about the heaviest person. Who could possibly share with them?
== hint
If even the lightest person can't join the heaviest, the heaviest goes alone. If the lightest can, pairing those two never makes things worse.
== hint
Sort. Keep one position at the light end and one at the heavy end. Every canoe takes the heavy one, and takes the light one too if they fit.
== solution
def canoes(weights, limit):
    weights.sort()
    light, heavy = 0, len(weights) - 1
    count = 0
    while light <= heavy:
        if weights[light] + weights[heavy] <= limit:
            light += 1
        heavy -= 1
        count += 1
    return count
== brute
def canoes(weights, limit):
    def go(left):
        if not left:
            return 0
        first, rest = left[0], left[1:]
        best = 1 + go(rest)
        for i, other in enumerate(rest):
            if first + other <= limit:
                best = min(best, 1 + go(rest[:i] + rest[i + 1:]))
        return best
    return go(weights)
== wrong
def canoes(weights, limit):
    w = sorted(weights)
    i = count = 0
    while i < len(w):
        i += 2 if i + 1 < len(w) and w[i] + w[i + 1] <= limit else 1
        count += 1
    return count
== gen
def gen(rng, n): return [[rng.randint(1, 10) for _ in range(n)], 10]
def big(rng): return [[rng.randint(51, 100) for _ in range(50000)], 100]
== slow
def canoes(weights, limit):
    left = sorted(weights)
    count = 0
    while left:
        heaviest = left.pop()
        partner = None
        for j in range(len(left)):
            if heaviest + left[j] <= limit:
                partner = j
        if partner is not None:
            left.pop(partner)
        count += 1
    return count
== approach
A first attempt takes the heaviest person left and searches the whole list for the best partner, then repeats. It searches the same people again for every canoe, O(n²).

The search isn't needed. Look at the heaviest person, H, and the lightest, L.

If H and L together are over the limit, nobody can share with H, because everyone else weighs at least as much as L. H goes alone.

If they fit, put them together. That can't hurt. Take any best plan where they're apart: H rides with X and L rides with Y. Change it so H rides with L and X rides with Y. The first canoe fits, as we checked. The second fits too: Y is no heavier than H, so X + Y is at most X + H, which already fitted. (If H or L was alone, the swap works the same way.) So some best plan has H and L together.

1. Sort the weights.
2. Point at the lightest and the heaviest.
3. Each round uses one canoe for the heaviest.
4. If the lightest fits too, move the light pointer.
5. Stop when the pointers cross.

Sorting costs O(n log n) and the walk O(n). Sorting in place needs no extra list.
== pitfalls
**Pairing neighbours in sorted order.** `[10, 20, 80, 90]` with limit 100 needs 2 canoes (10 with 90, 20 with 80), but neighbours give 3.

**Dividing the total weight by the limit.** `[60, 60, 60]` with limit 100 needs 3 canoes, not 2, and three 30s need 2 because of the seats.

**Using `<` in the loop.** When the pointers meet, that person still needs a canoe: `[90]` is 1.
== follow
Canoes now seat three. Does the same method work?
No. Choosing who shares with the heaviest becomes a real choice between one heavier partner and two lighter ones, and simple rules fail. In general this is bin packing, which has no known fast exact method, so you'd use search for small groups or a good approximation such as placing the heaviest first.
== draw
w = [40, 50, 60, 70, 80, 90]
limit = 130
light, heavy, count = 0, len(w) - 1, 0
show(2, array(w), vars(limit=limit), note="Sorted, so the lightest is on the left and the heaviest on the right.")
while light <= heavy:
    total = w[light] + w[heavy]
    fit = total <= limit and light != heavy
    extra = {"ask": ("Can 80 take the lightest person left, 50?", ["yes, 130 is allowed", "no, it has to be under 130"])} if w[heavy] == 80 else {}
    show(6, array(w, light=light, heavy=heavy, hi=[light, heavy], dim=list(range(light)) + list(range(heavy + 1, len(w)))), vars(count=count), note=(f"{w[light]} + {w[heavy]} = {total}, " + ("within the limit." if total <= limit else f"over {limit}. Nobody is lighter than {w[light]}, so {w[heavy]} goes alone.")) if light != heavy else f"One person is left: {w[heavy]}.", **extra)
    passengers = f"{w[light]} and {w[heavy]}" if fit else f"{w[heavy]} alone"
    if total <= limit:
        light += 1
    heavy -= 1
    count += 1
    show(9, array(w, dim=list(range(light)) + list(range(heavy + 1, len(w)))), vars(count=count), note=f"Canoe {count} takes {passengers}.")
show(10, array(w, ok=range(len(w))), vars(count=count), note=f"Everyone is seated in {count} canoes.")
