---
title: Lamps far apart
pattern: Binary search
level: 2
core: yes
lesson: dsa/search-the-answer
sig: spread(hooks:int[], k:int)->int
time: O(n log n + n log R)
space: O(1)
decoys: O(n log n), O(n · R), O(n²)
limits: 2 to 20,000 hooks at different whole positions from 0 to 1,000,000,000; 2 ≤ k ≤ number of hooks; R is the distance between the two outermost hooks
---
A café hangs `k` lamps along a beam that already has hooks in fixed places. Each hook holds at most one lamp. To light the room evenly, the two lamps that are closest to each other should be as far apart as possible. Given the positions of the hooks in centimetres, in no particular order, return that largest possible smallest gap. All `k` lamps must be hung, and there are always at least `k` hooks and at least 2 lamps.
== cases
[1, 2, 4, 8, 9], 3 => 3
[50, 0, 100], 2 => 100
[5, 6, 7], 3 => 1
[0, 10], 2
[0, 1, 2, 3, 100], 3
[9, 1, 5, 13, 17], 3
[0, 4, 5, 6, 10], 3
== notes
Lamps at 1, 4 and 8 (or 9) leave gaps of at least 3. No choice keeps all gaps at 4.
Two lamps go on the outermost hooks.
Every hook gets a lamp, so the gap is that between neighbouring hooks.
== hint
Suppose the lamps must be at least 50 cm apart. How would you check whether all `k` can be hung?
== hint
If a gap can be kept, every smaller gap can be kept as well. You want the last gap that still works.
== hint
Sort the hooks. To test a gap, hang a lamp on the first hook, then on each next hook that is far enough from the last lamp. Binary search the gap, keeping `lo` as one that works.
== solution
def spread(hooks, k):
    hooks.sort()

    def fits(gap):
        placed, last = 1, hooks[0]
        for h in hooks[1:]:
            if h - last >= gap:
                placed += 1
                last = h
        return placed >= k

    lo, hi = 1, hooks[-1] - hooks[0]
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if fits(mid):
            lo = mid
        else:
            hi = mid - 1
    return lo
== brute
def spread(hooks, k):
    from itertools import combinations
    return max(min(b - a for a, b in zip(c, c[1:])) for c in combinations(sorted(hooks), k))
== gen
def gen(rng, n):
    m = min(n + 1, 9); xs = rng.sample(range(rng.choice([12, 100])), m); return [xs, rng.randint(2, m)]
def big(rng): return [rng.sample(range(1000000000), 20000), 50]
== slow
def spread(hooks, k):
    hooks = sorted(hooks)
    gap = 1
    while True:
        placed, last = 1, hooks[0]
        for h in hooks:
            if h - last >= gap + 1:
                placed += 1
                last = h
        if placed < k:
            return gap
        gap += 1
== wrong
def spread(hooks, k):
    hooks.sort()
    return (hooks[-1] - hooks[0]) // (k - 1)
== wrong
def spread(hooks, k):
    def fits(gap):
        placed, last = 1, hooks[0]
        for h in hooks[1:]:
            if h - last >= gap:
                placed += 1
                last = h
        return placed >= k
    lo, hi = 1, max(hooks) - min(hooks)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if fits(mid): lo = mid
        else: hi = mid - 1
    return lo
== approach
Trying every set of `k` hooks and measuring its closest pair is correct, but the number of sets is astronomically large. Trying gap 1, 2, 3 and so on is better, yet the beam can be a billion centimetres long.

First the check for one gap. With the hooks sorted, hang a lamp on the first hook, then on the first hook at least `gap` further along, and so on. Taking the earliest possible hook is safe: it leaves the most room for the remaining lamps. So this fits as many lamps as anyone could.

Now the key fact. If lamps can be kept 5 apart, the same hooks keep them 4 apart. So the gaps read yes, yes, yes, no, no, and you want the **last** yes.

1. Sort the hooks.
2. The answer lies from 1 (the hooks differ) to the distance between the outer hooks.
3. Test the middle gap, rounded up. If `k` lamps fit, set `lo = mid`, otherwise `hi = mid - 1`.

Rounding up matters: with `lo = 4` and `hi = 5`, rounding down tests 4 again and `lo = mid` never moves.

Sorting costs O(n log n). Each test is O(n) and there are about log R of them. Beyond the sort, only a few numbers are stored.
== pitfalls
Sort first. The greedy walk on `[50, 0, 100], 2` measures from 50 and gives 50 instead of 100.
The even split `(last - first) // (k - 1)` ignores where the hooks are: `[0, 1, 2, 3, 100], 3` gives 50, but the answer is 3.
With `lo = mid`, use `mid = (lo + hi + 1) // 2`, or two neighbouring values loop forever.
A gap that's exactly reached counts: test `h - last >= gap`.
== follow
How is this different from finding the smallest value that works?
The shape is mirrored: yes first, then no. You keep `lo = mid` when the test passes and round the middle up. In the "smallest that works" shape you keep `hi = mid` and round down.
== follow
Also return which hooks to use.
Run the greedy walk once more with the final gap and record the hooks it picks, stopping after `k`. It costs one more O(n) pass and O(k) space for the list.
== draw
hooks, k = [9, 1, 17, 4, 12, 2], 3
show(2, array(hooks, name="hooks as given"), vars(k=k), note=f"We have to hang {k} lamps. The hooks arrive in no order, so sort them first.")
hooks.sort()
lo, hi = 1, hooks[-1] - hooks[0]
show(12, array(hooks, name="hooks, sorted"), vars(lo=lo, hi=hi), note=f"The smallest gap is at least 1 and at most {hi}, the distance between the outer hooks.")
asked = 0
while lo < hi:
    mid = (lo + hi + 1) // 2
    placed, last, used = 1, hooks[0], [0]
    for i, h in enumerate(hooks[1:], 1):
        if h - last >= mid:
            placed += 1; last = h; used.append(i)
    fits = placed >= k
    asked += 1
    show(16, array(hooks, name="hooks, sorted", ok=used), vars(gap=mid, lamps=placed), note=f"Try a gap of {mid}. Hang on the first hook, then on each hook at least {mid} past the last lamp: {placed} lamps fit (at {', '.join(str(hooks[u]) for u in used)}).", ask=(f"Only {k} are needed and {placed} fit. Which gaps remain?", [f"{mid} and above", f"below {mid}"] if fits else [f"below {mid}", f"{mid} and above"]) if asked <= 2 else None)
    if fits:
        lo = mid
        show(17, vars(lo=lo, hi=hi), note=f"A gap of {mid} works, so keep it and look for a larger one: `lo = mid`.")
    else:
        hi = mid - 1
        show(19, vars(lo=lo, hi=hi), note=f"A gap of {mid} is too wide, and so is anything wider: `hi = mid - 1`.")
show(20, array(hooks, name="hooks, sorted"), vars(answer=lo), note=f"One value is left: the lamps can be kept {lo} cm apart, and no more.")
