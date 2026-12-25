---
title: Two equal piles
pattern: Knapsack
level: 2
core: yes
lesson: dsa/knapsack
sig: fair(xs:int[])->bool
time: O(n · S)
space: O(S)
decoys: O(2ⁿ), O(n log n), O(n²)
limits: up to 100 positive numbers, each at most 100; S is their sum
---
You have a list of positive whole numbers. Can the numbers be split into two piles with the same sum?

Every number goes into exactly one of the two piles. An empty list counts as yes, since both piles sum to 0.
== cases
[1, 5, 11, 5] => true
[1, 2, 5] => false
[2, 2] => true
[3]
[]
[3, 3, 2, 2, 2]
[2, 2, 2]
[100, 100, 100, 100]
[1, 1, 1, 1, 4]
== notes
11 on one side, 1, 5 and 5 on the other.
The total is 8, and no group adds up to 4.
One each.
== hint
If the two piles are equal, what must one of them add up to?
== hint
Half of the total. So the question is whether some of the numbers reach exactly that. Many different groups have the same sum, and only the sum matters.
== hint
Go through the numbers one at a time, keeping the set of sums that can be made so far. Each new number can be added to every old sum or left out.
== solution
def fair(xs):
    total = sum(xs)
    if total % 2:
        return False
    half = total // 2
    reach = {0}
    for x in xs:
        reach |= {r + x for r in reach if r + x <= half}
    return half in reach
== brute
def fair(xs):
    return any(2 * sum(x for i, x in enumerate(xs) if k >> i & 1) == sum(xs) for k in range(1 << len(xs)))
== gen
def gen(rng, n): return [[rng.randint(1, 9) for _ in range(n)]]
def big(rng): return [[100] * 99]
== slow
def fair(xs):
    total = sum(xs)
    def go(i, left):
        if left == 0: return True
        if i == len(xs) or left < 0: return False
        return go(i + 1, left - xs[i]) or go(i + 1, left)
    return total % 2 == 0 and go(0, total // 2)
== approach
The first solution most people write decides, for each number, which pile it goes into, and checks the sums at the end. That's 2ⁿ splits. With 100 numbers it never finishes, and it keeps arriving at the same position: after [1, 2, 3], choosing 1 and 2 or choosing 3 both leave a group summing to 3, and everything after that is explored twice.

First shrink the question. Equal piles each hold half the total, so an odd total means no. Otherwise we only need to know whether **some** of the numbers add up to half.

For the rest of the search, a group matters only through its sum. So keep the set of sums that can be made, not the groups.

1. Start with {0}, the empty group.
2. For each number, add it to every sum already in the set, and keep both the old and the new sums.
3. Drop sums above half, since numbers are positive and they can never come back down.
4. At the end, check whether half is there.

The set never holds more than half + 1 values, so n numbers cost O(n · S) time and O(S) space.
== pitfalls
Sorting and putting each number on the smaller pile (greedy) fails for [3, 3, 2, 2, 2]: it ends at 7 and 5, although 3 + 3 = 2 + 2 + 2.

Adding to the set while looping over it, or updating a boolean array from low to high, uses one number several times. [1, 5] can't be split, but using the 1 three times makes half, 3.

Forgetting the odd total check: with integer division, [1, 2] would look for 1 and say yes.
== follow
Do it with a single integer.
Let bit i mean "sum i can be made". Start with 1, and for each number do `bits |= bits << x`. The answer is whether bit `half` is set, and Python shifts many bits at once, so it's much faster.
== draw
xs = [4, 7, 1, 6, 2]; half = sum(xs) // 2
reach = {0}
def row(new=(), **kw): return array(["yes" if v in reach else "" for v in range(half + 1)], name="can this sum be made?", **kw)
show(6, array(xs, name="numbers"), row(ok=0), vars(total=sum(xs), half=half), note="The total is 20, so each pile must be 10. With no numbers, only the sum 0 can be made. The positions in the lower row are the sums.")
for i, x in enumerate(xs):
    new = sorted({r + x for r in reach if r + x <= half} - reach)
    extra = {"ask": ("Which sums does 1 add?", ["1, 5 and 8", "1 only", "5 and 8 only"])} if x == 1 else {}
    show(7, array(xs, name="numbers", hi=i, dim=range(i)), row(ok=reach), vars(x=x), note=f"Next number: {x}. It can be added to every sum already marked.", **extra)
    reach |= set(new)
    show(8, array(xs, name="numbers", hi=i, dim=range(i)), row(ok=reach - set(new), hi=new), vars(x=x), note=f"New sums: {', '.join(map(str, new))}. Sums above {half} are dropped, and the old ones stay because {x} can be left out.")
    if half in reach: break
show(9, array(xs, name="numbers"), row(ok=half), note=f"{half} can be made, so the other numbers also add up to {half}. The answer is true.")
