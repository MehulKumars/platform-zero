---
title: Every order
pattern: Backtracking
level: 1
core: yes
lesson: dsa/backtracking
sig: orders(xs:int[])->int[][]
cmp: set
time: O(n · n!)
space: O(n)
decoys: O(2ⁿ), O(n²), O(nⁿ)
limits: up to 6 different numbers
---
Return every possible order of the numbers in `xs`. Each order uses every number exactly once, and all the numbers are different. The list of orders may come in any sequence, but the numbers inside an order are what make it different from the others.

An empty list has one order, the empty one, so the answer is `[[]]`.

(Space is counted without the output.)
== cases
[1, 2, 3] => [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
[7] => [[7]]
[] => [[]]
[4, 9]
== notes
Three choices for the first place, two for the second, one for the last: 6 orders.
One number can only stand in one way.
There is one way to arrange nothing.
== hint
Which number could come first? Once you've picked it, what problem is left?
== hint
What's left is the same problem on the numbers you haven't used. Try every unused number in the next place, then take it back so another one can have that place.
== hint
Keep track of the order built so far and which numbers are already in it. When it has all of them, save a copy. After each try, undo both records.
== solution
def orders(xs):
    out = []
    chosen = []
    used = [False] * len(xs)

    def go():
        if len(chosen) == len(xs):
            out.append(chosen[:])
            return
        for i, x in enumerate(xs):
            if not used[i]:
                used[i] = True
                chosen.append(x)
                go()
                chosen.pop()
                used[i] = False

    go()
    return out
== brute
def orders(xs):
    from itertools import permutations
    return [list(p) for p in permutations(xs)]
== gen
def gen(rng, n): return [rng.sample(range(-9, 10), min(n - 1, 5))]
== approach
The first idea is usually nested loops: one loop per place, skipping numbers already taken. For three numbers that's three loops. It breaks as soon as the list has four, because you can't write a number of loops that depends on the input. Trying every sequence of n numbers and keeping those without repeats does work, but for 6 numbers it builds 46,656 sequences to find 720.

All those loops do the same job: put one unused number in the next place. So write that job once and let it call itself for the next place.

1. If the order is full, save a copy.
2. Otherwise, for each number not used yet: mark it, add it, fill the remaining places, then remove it and unmark it.

It's complete because every unused number gets a turn in every place. Nothing is listed twice, because two branches split by putting different numbers in the same place. A repeat is never started, so no work goes into sequences that would be thrown away.

There are n! orders, and copying each takes n steps: O(n · n!). Apart from the output you hold `chosen`, `used` and at most n waiting calls, which is O(n).
== pitfalls
- Saving `chosen` itself. All entries are the same list, which is empty at the end: `[1, 2]` gives `[[], []]`.
- Popping from `chosen` but leaving `used[i]` set. The number never becomes free again: `[1, 2]` gives only `[[1, 2]]`.
- Answering `[]` for an empty input. The empty order is one order, so `[]` must give `[[]]`.
== follow
What if numbers can repeat, and each different order should appear once?
Sort the numbers first. In the loop, skip a number when the one to its left is equal and not in use. That forces equal numbers to be picked from left to right, so swapping two of them never produces a second copy.
== draw
xs = [1, 2, 3]
done, chosen, used = [], [], [False] * 3
def pic(hi=None): return (array(xs, name="numbers", hi=hi, dim=[i for i in range(3) if used[i] and i != hi]), stack(chosen, "chosen"), vars(saved=len(done)))
show(19, *pic(), note="Nothing is placed yet. Faded numbers will be the ones already in the order.")
def go():
    if len(chosen) == len(xs):
        done.append(chosen[:])
        show(8, *pic(), note=f"All places are filled, so save a copy of {chosen}. Then the calls return and undo their choices.")
        return
    for i, x in enumerate(xs):
        if not used[i]:
            used[i] = True
            chosen.append(x)
            if len(chosen) < 3:
                ask = ("2 is first. Which order is saved next?", ["[2, 1, 3]", "[2, 3, 1]", "[1, 3, 2]"]) if chosen == [2] else None
                why = f"{x} was not in use, so it can take place {len(chosen)}." if len(chosen) == 2 else f"Try {x} in the first place. Everything that starts with {x} comes before anything else."
                show(13, *pic(i), note=why, ask=ask)
            go()
            chosen.pop()
            used[i] = False
go()
show(20, *pic(), note="Three first places, each with two ways to finish: 6 orders, and everything is free again.")
