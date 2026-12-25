---
title: The missing stub
pattern: Bits
level: 1
core: yes
lesson: dsa/bits
sig: missing(stubs:int[])->int
time: O(n)
space: O(1)
decoys: O(n log n), O(n²), O(log n)
limits: up to 40,000 stubs, all different
---
A raffle sold tickets numbered from 0 to `n`, and every stub went into a box. When the box is emptied, there are only `n` stubs, so exactly one is gone. You get the numbers of the stubs found, all different and in no particular order. Return the missing number. It may be 0 or `n` itself. If the box is empty, only ticket 0 was sold, so return 0.
== cases
[3, 0, 1] => 2
[0, 1] => 2
[] => 0
[1]
[1, 2, 3]
[4, 2, 0, 1]
== notes
Three stubs, so the tickets were 0 to 3, and 2 is absent.
The tickets were 0 to 2 and the last one is gone.
Only ticket 0 existed.
== hint
You know exactly which numbers should be in the box. How does that list differ from what you found?
== hint
Put the expected numbers and the found numbers in one heap: every number appears twice except the missing one. XOR cancels pairs.
== hint
The positions 0 to n - 1 supply most of the expected numbers, and you add n yourself. XOR positions and stubs into one value.
== solution
def missing(stubs):
    out = len(stubs)
    for i, s in enumerate(stubs):
        out ^= i ^ s
    return out
== brute
def missing(stubs): return (set(range(len(stubs) + 1)) - set(stubs)).pop()
== gen
def gen(rng, n):
    xs = list(range(n + 1)); rng.shuffle(xs); xs.pop(); return [xs]
def big(rng):
    xs = list(range(40001)); xs.remove(39999); rng.shuffle(xs); return [xs]
== slow
def missing(stubs):
    for x in range(len(stubs) + 1):
        found = False
        for s in stubs:
            if s == x:
                found = True
                break
        if not found:
            return x
== wrong
def missing(stubs):
    out = 0
    for i, s in enumerate(stubs):
        out ^= i ^ s
    return out
== approach
The first way is to ask, for each number from 0 to n, whether it's in the list. Each question scans the list, so that's O(n²). A set answers faster but stores all n numbers again. Sorting and looking for the gap costs O(n log n).

All of those find out where every number is. You only need the one that has no partner.

XOR compares numbers bit by bit, and it has two handy rules: `x ^ x` is 0, and `x ^ 0` is `x`. The order doesn't matter. So XOR together all the numbers that **should** be there and all the numbers that **are** there. Every ticket that was found appears twice and cancels. The missing one appears once and remains.

You don't need to build the expected list. The loop's positions are 0 to n - 1, and `n` is the length of the input.

1. Start with `n`.
2. For each stub, XOR in its position and its number.

One pass is O(n) time, with one stored number, O(1) space. A position and the stub beside it don't need to match: each only has to meet its twin somewhere in the chain.
== pitfalls
Starting from 0 and forgetting `n`. For `[0, 1]` that answers 0, but the missing ticket is 2.
== pitfalls
Looping over `range(len(stubs))` and testing each number. Ticket `n` is never tried, so `[1, 0]` returns nothing.
== pitfalls
Assuming the stubs are sorted and returning the first position that differs. In `[3, 0, 1]` position 0 holds 3, yet 0 is in the box.
== follow
Can you do it with addition?
Yes: `n * (n + 1) // 2` is the sum of all tickets, and subtracting the sum of the stubs leaves the missing one. In a language with fixed-size integers the sums can get too large for a small type, while XOR never produces more bits than its inputs have.
== draw
stubs = [5, 0, 3, 1, 4]; n = len(stubs); out_ = n
def bits(v): return format(v, "03b")
show(2, array(stubs, name="stubs"), vars(out=out_, out_bits=bits(out_)), note=f"Five stubs, so the tickets were 0 to {n}. Positions only go up to {n - 1}, so {n} is put in at the start.")
for i, s in enumerate(stubs):
    before = out_; out_ ^= i ^ s
    ask = None
    if i == 2: ask = ("Stub 3 is at position 2, not position 3. When does ticket 3 cancel?", ["once both the stub 3 and the position 3 have gone in", "only if stub 3 sits at position 3"])
    show(4, array(stubs, name="stubs", i=i), vars(out=out_, out_bits=bits(out_)), note=f"XOR in position {i} and stub {s}: `{bits(before)} ^ {bits(i)} ^ {bits(s)} = {bits(out_)}`. The value needn't mean anything yet, since partners cancel whenever they arrive.", ask=ask)
show(5, array(stubs, name="stubs", ok=range(n)), vars(out=out_), note=f"Every ticket found has met its twin among the positions and {n}. Only {out_} went in once, so it's missing.")
