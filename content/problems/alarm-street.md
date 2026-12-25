---
title: The best festival pitches
pattern: Dynamic programming
level: 1
core: yes
lesson: dsa/dynamic-programming
sig: most_footfall(footfall:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(2ⁿ), O(n log n)
limits: up to 10,000 pitches; footfall from 0 to 10,000
---
A street festival has a single row of pitches, and `footfall[i]` is how many visitors are expected to pass pitch `i`. Your food co-op may rent as many pitches as it likes, but the organisers never give one holder two pitches side by side. Return the largest total footfall you can get. Renting nothing is allowed, so an empty street gives 0. Only the total is needed.
== cases
[2, 7, 9, 3, 1] => 12
[5, 1, 1, 5] => 10
[] => 0
[4]
[3, 8]
[0, 0, 0]
[6, 6, 6, 6]
[1, 20, 1, 1, 20, 1]
[10, 11, 10]
== notes
Rent the pitches with 2, 9 and 1.
Rent the first and the last. Two empty pitches between them are fine.
There's nothing to rent.
== hint
Think about the last pitch in the street. You either rent it or you don't. What's left to decide in each case?
== hint
If you rent it, its neighbour is out, and you want the best total from the pitches before that neighbour. If you don't, you want the best total from all the pitches before it.
== hint
Go along the street keeping two numbers: the best total so far, and the best total as it stood one pitch earlier.
== solution
def most_footfall(footfall):
    before, best = 0, 0
    for visitors in footfall:
        before, best = best, max(best, before + visitors)
    return best
== brute
def most_footfall(footfall):
    n = len(footfall)
    return max(sum(footfall[i] for i in range(n) if k >> i & 1) for k in range(1 << n) if not k & k >> 1)
== gen
def gen(rng, n): return [[rng.randint(0, 9) for _ in range(n)]]
def big(rng): return [[rng.randint(0, 10000) for _ in range(10000)]]
== slow
def most_footfall(footfall):
    def go(n):
        if n <= 0:
            return 0
        return max(go(n - 1), go(n - 2) + footfall[n - 1])
    return go(len(footfall))
== wrong
def most_footfall(footfall):
    return max(sum(footfall[::2]), sum(footfall[1::2]))
== wrong
def most_footfall(footfall):
    taken, total = set(), 0
    for i in sorted(range(len(footfall)), key=lambda i: -footfall[i]):
        if i - 1 not in taken and i + 1 not in taken:
            taken.add(i)
            total += footfall[i]
    return total
== approach
The first correct idea tries every allowed choice: for the last pitch, rent it or skip it, and solve the rest the same way. Rent it and the next one down is out, leaving the pitches before that. Skip it and all earlier pitches are open.

That function asks "what's the best for the first i pitches?" over and over with the same i, and the number of calls multiplies with each pitch.

There are only n different questions, so answer each once, in order. Call the answer for the first i pitches `best(i)`. It's the larger of `best(i - 1)`, skipping pitch i, and `best(i - 2)` plus its footfall, renting it. These two cases cover every allowed choice, and inside each you want the earlier pitches filled as well as possible.

Only the last two answers are read:

1. Start both at 0, for an empty street.
2. At each pitch, compare `best` with `before + visitors`.
3. The old `best` becomes `before`, and the larger value becomes `best`.

One pass with fixed work per pitch gives O(n) time, and two numbers give O(1) space.
== pitfalls
- Taking every second pitch, odd or even. In `[5, 1, 1, 5]` both give 6, but the first and last give 10.
- Grabbing the busiest pitch first. In `[10, 11, 10]` that gives 11, and the two ends give 20.
- Updating `before` before using it, so that a pitch gets added to its own neighbour. Assign both at once, or save the old value first.
- Reading `footfall[0]` on an empty street.
== follow
The pitches run all the way round a square, so the first and last are also neighbours.
At most one of those two can be rented. Solve the row without the first pitch, then the row without the last, and take the larger. A single pitch needs its own case, because both of those rows are empty. It's still O(n).
== draw
footfall = [2, 7, 9, 3, 1]; before = best = 0
show(2, array(footfall), vars(before=before, best=best), note="No pitches looked at yet, so both totals are 0.")
for i, v in enumerate(footfall):
    skip, take = best, before + v
    show(3, array(footfall, hi=i, dim=range(i)), vars(before=before, best=best), note=f"Pitch {i} has {v} visitors. Renting it adds {v} to `before` ({before}), the best total that leaves its neighbour free. Skipping it keeps {best}.", ask=("Which is larger here?", ["rent it", "skip it"] if take > skip else ["skip it", "rent it"]))
    before, best = best, max(best, take)
    show(4, array(footfall, hi=i, dim=range(i)), vars(before=before, best=best), note=f"The larger of {skip} and {take} is {best}. The old best, {before}, moves to `before`.")
show(5, array(footfall, ok=[0, 2, 4]), vars(best=best), note=f"The answer is {best}, from the pitches marked: 2 + 9 + 1.")
