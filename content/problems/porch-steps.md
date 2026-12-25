---
title: Up the lighthouse
pattern: Dynamic programming
level: 1
core: yes
lesson: dsa/dynamic-programming
sig: climbs(n:int)->int
time: O(n)
space: O(1)
decoys: O(2ⁿ), O(n²), O(log n)
limits: 0 to 70 steps
---
A lighthouse keeper climbs a stair of `n` steps. Each stride goes up either one step or two, and she never goes back down. Two climbs are different if their strides differ in any place, so one then two is not the same as two then one. Return the number of different ways to finish exactly on step `n`. A stair with no steps can be climbed in one way: by staying put.
== cases
3 => 3
4 => 5
0 => 1
1
2
5
10
== notes
The climbs are 1+1+1, 1+2 and 2+1.
1+1+1+1, 1+1+2, 1+2+1, 2+1+1 and 2+2.
Doing nothing is the single way.
== hint
Look at the very last stride. Which steps could she have been standing on just before it?
== hint
The ways to reach a step are the ways to reach the step below it plus the ways to reach the one two below.
== hint
Walk up from the bottom, keeping only the counts for the last two steps.
== solution
def climbs(n):
    before, ways = 0, 1
    for step in range(n):
        before, ways = ways, before + ways
    return ways
== brute
def climbs(n):
    from math import comb
    return sum(comb(n - twos, twos) for twos in range(n // 2 + 1))
== gen
def gen(rng, n): return [rng.randint(0, 3 * n)]
def big(rng): return [70]
== slow
def climbs(n):
    if n < 2:
        return 1
    return climbs(n - 1) + climbs(n - 2)
== approach
Most people write this first: from step n, ask how many ways lead to n - 1 and to n - 2, and add them, each by the same function. It's correct. But asking about n - 1 asks about n - 2 again, and both ask about n - 3. The calls roughly multiply by 1.6 for every extra step.

Why is adding right? Every climb to step n ends with a stride of one, from n - 1, or a stride of two, from n - 2. No climb does both, and there's no third kind. So the two counts together cover every climb exactly once.

The repeated work is asking the same step twice. Answer the steps in order instead, from the bottom, and each is worked out once. Only the previous two answers are ever read, so nothing older needs keeping.

1. Start with `ways = 1` for step 0, and `before = 0` for the step below the ground, which has no climbs.
2. For each step, the new count is `before + ways`.
3. Shift: the old `ways` becomes `before`.

There are n rounds with one addition each, so O(n) time, and two numbers are stored, so O(1) space. This is dynamic programming at its smallest: save answers to smaller questions and build on them.
== pitfalls
- Returning 0 for `n = 0`. There's one way to stay put, and the count for step 2 depends on it.
- Counting which strides are used instead of their order. For `n = 3` that gives 2, but 1+2 and 2+1 are different, so it's 3.
- Looping `n - 1` or `n + 1` times. Check `n = 1`, which has one way, and `n = 2`, which has two.
- Plain recursion with no memory. It's fine at 10 steps and never finishes at 70.
== follow
She can take one, two or three steps at a time, and some steps are broken and can't be stood on.
The last stride now comes from one of three steps, so keep the last three counts and add them. A broken step gets the count 0, which stops any climb from passing through it while strides can still jump over it. The time stays O(n).
== draw
n = 6
ways = [1]; before, cur = 0, 1
def pic(i, hi=()): return array(ways + ["?"] * (n + 1 - len(ways)), name="ways to reach each step", hi=list(hi), ok=range(len(ways)))
show(2, pic(0), vars(before=before, ways=cur), note="Step 0 is the ground: one way to be there. Nothing is below it, so `before` is 0.")
for step in range(n):
    nxt = before + cur
    ask = ("How many ways reach step " + str(step + 1) + "?", [str(nxt), str(nxt + 1)]) if step in (2, 4) else None
    show(4, pic(step, [i for i in (step - 1, step) if i >= 0]), vars(before=before, ways=cur), note=f"Step {step + 1} is reached by one stride from step {step} ({cur} ways)" + (f" or a double stride from step {step - 1} ({before} ways)." if step else ". There's no step to take a double stride from."), ask=ask)
    before, cur = cur, nxt; ways.append(cur)
    show(4, pic(step, [step + 1]), vars(before=before, ways=cur), note=f"So step {step + 1} has {cur}. Keep it and the one before it.")
show(5, pic(n), vars(answer=cur), note=f"A stair of {n} steps can be climbed in {cur} ways.")
