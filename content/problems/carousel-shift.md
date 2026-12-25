---
title: The sushi belt moves on
pattern: Arrays
level: 1
core: yes
lesson: dsa/arrays
sig: advance(plates:int[], k:int)->void
time: O(n)
space: O(1)
decoys: O(n · k), O(n²), O(n log n)
limits: 0 to 100,000 plates; 0 ≤ k ≤ 1,000,000,000; change the list in place
---
A sushi belt is a loop of seats, and `plates[i]` is the price of the plate in front of seat `i`. The belt advances `k` places: each plate moves `k` seats towards higher numbers, and a plate leaving the last seat continues at seat 0. Update `plates` **in place** to show the belt afterwards, and return nothing. `k` may be 0 or many times longer than the belt. An empty belt stays empty.
== cases
[1, 2, 3, 4, 5], 2 => [4, 5, 1, 2, 3]
[10, 20, 30], 4 => [30, 10, 20]
[], 7 => []
[8], 1000000000 => [8]
[1, 2, 3, 4], 0 => [1, 2, 3, 4]
[1, 2, 3, 4], 4 => [1, 2, 3, 4]
[5, 6, 7, 8, 9, 10], 1 => [10, 5, 6, 7, 8, 9]
== notes
The last two plates, 4 and 5, come round to the front.
Moving 3 places changes nothing on 3 seats, so 4 places is the same as 1.
There are no plates to move.
== hint
If the belt has 5 seats and moves 5 places, what has changed? So how many places really matter?
== hint
After the move, the last `k` plates are at the front and the others follow, each group still in its own order. Reversing the whole belt puts the two groups on the right sides.
== hint
Take `k` modulo the length. Reverse everything, then reverse the first `k` seats and the remaining seats separately.
== solution
def advance(plates, k):
    n = len(plates)
    if n == 0:
        return
    k %= n
    def flip(i, j):
        while i < j:
            plates[i], plates[j] = plates[j], plates[i]
            i += 1
            j -= 1
    flip(0, n - 1)
    flip(0, k - 1)
    flip(k, n - 1)
== brute
def advance(plates, k):
    n = len(plates)
    after = [None] * n
    for seat, price in enumerate(plates):
        after[(seat + k) % n] = price
    plates[:] = after
== gen
def gen(rng, n):
    return [[rng.randint(1, 9) for _ in range(rng.randint(0, n + 3))], rng.randint(0, 25)]
def big(rng):
    return [list(range(20000)), 999999999]
== slow
def advance(plates, k):
    for _ in range(k % len(plates) if plates else 0):
        last = plates[-1]
        for i in range(len(plates) - 1, 0, -1):
            plates[i] = plates[i - 1]
        plates[0] = last
== wrong
def advance(plates, k):
    plates[:] = plates[-k:] + plates[:-k]
== wrong
def advance(plates, k):
    if plates:
        k %= len(plates)
        plates[:] = plates[k:] + plates[:k]
== approach
The direct way is to move the belt one place, `k` times: hold the last plate, shift all the others up, put the held plate at seat 0. Every plate gets moved `k` times, only to end up in one final seat. That's O(n · k).

First, `n` places is a full circle, so only `k % n` matters. After that move, the last `k` plates stand at the front and the first `n - k` follow them. Both groups keep their inner order.

Reversing the whole list brings the last `k` plates to the front. It also puts every plate of both groups in backwards order. Reversing each group on its own repairs that, without moving anything across the boundary.

1. Stop if the belt is empty, since you can't take a remainder by 0.
2. Set `k` to `k % n`.
3. Reverse all seats.
4. Reverse seats 0 to `k - 1`.
5. Reverse seats `k` to `n - 1`.

A reversal swaps the two ends and steps inwards. The first one touches `n` seats and the other two touch `n` together, so the time is O(n). Swapping needs only two positions, so the extra space is O(1).
== pitfalls
Without `k % n`, a large `k` points outside the list: `[1, 2, 3]` with `k = 4` needs the same result as `k = 1`.

`k % len(plates)` crashes on `[]`, so handle the empty belt first.

Turning the wrong way gives `[3, 4, 5, 1, 2]` for `[1, 2, 3, 4, 5]` and `k = 2`, where the answer is `[4, 5, 1, 2, 3]`.

`plates[-k:] + plates[:-k]` builds a second list, and assigning it to the name `plates` leaves the caller's list untouched.
== follow
What if the belt moves backwards by `k`?
Moving back `k` places is the same as moving forward `n - k`. Take `(-k) % n` and use the same three reversals.
== follow
The belt moves thousands of times between two looks at it. How do you make each move cheap?
Don't move anything. Keep one `offset` and add `k` to it, modulo `n`. The plate at seat `i` is then `plates[(i - offset) % n]`, so a move costs O(1) and so does a look.
== draw
plates = [1, 2, 3, 4, 5, 6]
k = 8
n = len(plates)
show(2, array(plates), vars(k=k, n=n), note="Six seats, and the belt advances 8 places.")
k %= n
show(5, array(plates, hi=range(n - k, n)), vars(k=k, n=n), note=f"Six places is a full circle, so 8 places equals {k}. The last {k} plates must end up in front.")
def flip(i, j, what):
    lo, hi = i, j
    while i < j:
        plates[i], plates[j] = plates[j], plates[i]
        show(8, array(plates, hi=[i, j], window=(lo, hi), i=i, j=j), vars(k=k), note=f"{what}: seats {i} and {j} swap.")
        i += 1
        j -= 1
flip(0, n - 1, "Reversing the whole belt")
show(12, array(plates, window=(0, k - 1)), vars(k=k), note=f"5 and 6 are now in the first {k} seats, but as 6, 5. The other group is backwards too.", ask=("What fixes the order without mixing the groups?", ["reverse each group on its own", "reverse the whole belt again"]))
flip(0, k - 1, "Reversing the first group")
flip(k, n - 1, "Reversing the second group")
show(13, array(plates, ok=range(n)), vars(k=k), note="Both groups are in their original order and on the correct sides. Nothing was copied to a second list.")
