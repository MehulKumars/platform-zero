---
title: A slot in the catalogue
pattern: Binary search
level: 1
core: yes
lesson: dsa/binary-search
sig: slot(numbers:int[], new:int)->int
time: O(log n)
space: O(1)
decoys: O(n), O(n log n), O(1)
limits: up to 20,000 call numbers, in increasing order, repeats allowed
---
A library keeps a drawer of catalogue cards, sorted by call number from smallest to largest. A new card has arrived. Return the position (counting from 0) where it should go, so the drawer stays sorted. If cards with the same number are already there, the new one goes **in front of** all of them. A number larger than every card goes at the end, at position `len(numbers)`. In an empty drawer the answer is 0. Do it without looking at every card.
== cases
[104, 210, 210, 356], 210 => 1
[104, 210, 356], 400 => 3
[], 7 => 0
[104, 210, 356], 1
[104], 104
[2, 4, 6, 8], 5
[5, 5, 5, 5, 5], 5
[1, 3], 3
== notes
The new 210 goes in front of the two 210s already there.
400 is larger than every card, so it goes after the last one.
The drawer is empty.
== hint
If you pull out one card from the middle, what does it tell you about all the cards before it, or all the cards after it?
== hint
The cards split into two stretches: those smaller than the new number, then the rest. The answer is where the second stretch starts.
== hint
Keep `lo` and `hi` so that the answer is always between them, with `hi` starting at `len(numbers)`. Look in the middle and move one of the two until they meet.
== solution
def slot(numbers, new):
    lo, hi = 0, len(numbers)
    while lo < hi:
        mid = (lo + hi) // 2
        if numbers[mid] < new:
            lo = mid + 1
        else:
            hi = mid
    return lo
== brute
def slot(numbers, new): return sum(1 for v in numbers if v < new)
== gen
def gen(rng, n):
    xs = sorted(rng.randint(0, rng.choice([3, 20])) for _ in range(n - 1)); return [xs, rng.randint(-1, 21)]
== wrong
def slot(numbers, new):
    lo, hi = 0, len(numbers)
    while lo < hi:
        mid = (lo + hi) // 2
        if numbers[mid] <= new:
            lo = mid + 1
        else:
            hi = mid
    return lo
== wrong
def slot(numbers, new):
    lo, hi = 0, len(numbers) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if numbers[mid] < new:
            lo = mid + 1
        else:
            hi = mid
    return lo
== approach
The first solution most people write walks the drawer from the front and stops at the first card that isn't smaller than the new one. It's correct, and it can read every card: after seeing that one card is too small, it reads the next, and the next.

The order of the drawer says much more than that. If the card at position `mid` is smaller than the new number, then every card before it is smaller too, so none of those positions can be the answer. If it isn't smaller, the answer is at `mid` or earlier. Either way one look settles half of what's left.

1. Set `lo = 0` and `hi = len(numbers)`. The answer is somewhere from `lo` to `hi`, both included.
2. While `lo < hi`, take the middle position.
3. If its card is smaller than the new number, set `lo = mid + 1`. Otherwise set `hi = mid`.
4. When they meet, one position is left.

The statement in step 1 stays true after every round, which is why the final position is correct. The range shrinks every time, so the loop ends.

Halving n can happen about log₂ n times: 15 looks for 20,000 cards. Only two positions are stored.
== pitfalls
Start `hi` at `len(numbers)`, not `len(numbers) - 1`. Otherwise `[104, 210, 356], 400` can't answer 3.
The test is `numbers[mid] < new`. With `<=`, `[104, 210, 210, 356], 210` gives 3, behind the equal cards.
Don't stop as soon as you find an equal card. In `[5, 5, 5, 5, 5], 5` the middle one is equal, but the answer is 0.
Set `lo = mid + 1`, not `lo = mid`. With two cards left, `lo = mid` can loop forever.
== follow
The new card must go behind the equal ones. What changes?
Change the test to `numbers[mid] <= new`, so equal cards count as "before the new one". Python has both ready made: `bisect_left` and `bisect_right`.
== follow
Can you now insert the card in O(log n) too?
Not into a plain list. Finding the place takes O(log n), but every card after it has to move up, which is O(n). A balanced search tree does both in O(log n).
== draw
numbers, new = [104, 118, 210, 210, 265, 356, 401, 512], 210
n = len(numbers)
lo, hi = 0, n
gone = lambda: [i for i in range(n) if i < lo or i >= hi]
show(2, array(numbers, lo=lo), vars(lo=lo, hi=hi, new=new), note=f"The answer is a position from 0 to {n}. Position {n} means after the last card, so `hi` starts there.")
first = True
while lo < hi:
    mid = (lo + hi) // 2
    v = numbers[mid]
    small = v < new
    show(4, array(numbers, dim=gone(), hi=mid, lo=lo, mid=mid), vars(lo=lo, hi=hi, mid=mid, new=new), note=f"Look at the middle of what's left: position {mid} holds {v}.", ask=(f"The new number is {new} and the middle card is {v}. What happens?", ["lo moves past mid", "hi moves to mid"] if small else ["hi moves to mid", "lo moves past mid"]) if first else None)
    first = False
    if small: lo = mid + 1
    else: hi = mid
    show(6 if small else 8, array(numbers, dim=gone(), lo=lo), vars(lo=lo, hi=hi), note=f"{v} is smaller than {new}, and so is everything before it. The new card goes later: `lo = mid + 1`." if small else f"{v} is not smaller than {new}, so the slot is at {mid} or earlier. `hi = mid` keeps position {mid} possible.")
show(9, array(numbers, ok=lo, lo=lo), vars(answer=lo), note=f"`lo` and `hi` met at {lo}. That is in front of the first 210, as the rule for equal numbers asks.")
