---
title: Exact postage
pattern: Backtracking
level: 2
core: yes
lesson: dsa/backtracking
sig: mix(stamps:int[], target:int)->int[][]
cmp: deepset
time: O(2^t · t)
space: O(t)
decoys: O(n · t), O(t²), O(n!)
limits: up to 10 different stamp values from 1 to 40; postage from 0 to 40; at most 150 combinations in an answer
---
A post office counter has a full roll of each stamp value in `stamps`. A parcel needs postage of exactly `target`. Return every combination of stamps that adds up to it, each as a list of values.

A value can be used any number of times. Only how many of each matters, so 2 + 3 and 3 + 2 are one combination. Lists and the values in them may be in any order. If nothing fits, return `[]`. A postage of 0 has one combination, the empty one.

(`t` is the postage. Space is counted without the output.)
== cases
[2, 3, 6, 7], 7 => [[2, 2, 3], [7]]
[5, 2], 9 => [[2, 2, 5]]
[4], 6 => []
[3], 0
[1, 2], 4
== notes
Two 2s and a 3, or a single 7.
The stamps aren't given in order. Only one mix makes 9.
4 is too little and 8 is too much.
== hint
A clerk reaches for a 3 and then a 2. Another reaches for a 2 and then a 3. What has to differ between your search and theirs so you count that once?
== hint
Every combination can be written in one standard way, smallest value first. If you only build lists that never go down, each combination is built exactly once.
== hint
Keep track of the postage still missing and the position of the smallest value you're still allowed to use. Using that value again is fine. With the values sorted, one that's too big ends the loop.
== solution
def mix(stamps, target):
    stamps = sorted(stamps)
    out = []
    chosen = []

    def go(start, left):
        if left == 0:
            out.append(chosen[:])
            return
        for i in range(start, len(stamps)):
            if stamps[i] > left:
                break
            chosen.append(stamps[i])
            go(i, left - stamps[i])
            chosen.pop()

    go(0, target)
    return out
== brute
def mix(stamps, target):
    from itertools import product
    return [[v for v, c in zip(stamps, counts) for _ in range(c)] for counts in product(*[range(target // v + 1) for v in stamps]) if sum(v * c for v, c in zip(stamps, counts)) == target]
== gen
def gen(rng, n): return [rng.sample(range(1, 10), rng.randint(0, 4)), rng.choice([0, rng.randint(1, 14)])]
def big(rng): return [[3, 1, 2], 36]
== slow
def mix(stamps, target):
    found = set()
    def go(chosen, left):
        if left == 0:
            found.add(tuple(sorted(chosen)))
        for s in stamps:
            if s <= left:
                go(chosen + [s], left - s)
    go([], target)
    return [list(c) for c in found]
== approach
The first version most people write tries every stamp at every step until the postage is reached. It works on tiny inputs, but it builds 2, 2, 3 and 2, 3, 2 and 3, 2, 2 as three different things. With the values 1, 2 and 3 and a postage of 36 there are only 127 combinations and more than a billion orders.

A combination is a count of each value, so write each one in a single standard order: never smaller than the stamp before. Then the next stamp may only be the current value or a larger one.

1. Sort the values.
2. `go(start, left)` tries each value from position `start` on.
3. Take it, and call `go(i, left - value)`. Passing `i`, not `i + 1`, allows the same value again.
4. Take it off before trying the next.
5. When `left` is 0, save a copy. When a value is larger than `left`, stop: all later ones are larger too.

Every combination has exactly one sorted spelling, and the search can build that spelling and no other, so nothing is missed or doubled.

There are fewer than 2^t sorted lists with a sum of at most t, and saving one costs at most t steps, so O(2^t · t) is a generous upper bound. The list and the waiting calls are never longer than t.
== pitfalls
- Looping from 0 in every call. `[2, 3], 5` then returns both `[2, 3]` and `[3, 2]`.
- Calling `go(i + 1, ...)`. Each value can be used once only, and `[2], 4` returns `[]`.
- Using `break` without sorting. With `[5, 2], 9` the 5 is too big when 4 is left, and the loop stops before it tries the 2.
- Returning `[]` for a postage of 0. `[3], 0` should give `[[]]`.
== follow
You only need the **number** of combinations, and the postage can be 10,000. What changes?
Listing is hopeless then, but counting doesn't need the lists. Keep `ways[s]` for every sum `s`, start with `ways[0] = 1`, and for each stamp value in turn add `ways[s - value]` to `ways[s]`. Taking the values one at a time counts each combination once, in O(number of values × postage).
== draw
stamps = [2, 3, 5]
done, chosen = [], []
def pic(hi=None, left=8): return (array(stamps, name="stamps", hi=hi), stack(chosen, "chosen"), vars(left=left, saved=len(done)))
show(18, *pic(), note="Make 8 with stamps of 2, 3 and 5. The values are sorted, and a stamp is never followed by a smaller one.")
def go(start, left):
    if left == 0:
        done.append(chosen[:])
        show(9, *pic(None, 0), note=f"Nothing is missing, so save a copy of {chosen}.")
        return
    for i in range(start, len(stamps)):
        if stamps[i] > left:
            break
        chosen.append(stamps[i])
        rest = left - stamps[i]
        ask = ("The first stamp is now 3. Can a 2 come after it?", ["no, that mix was already built starting with 2", "yes, any value may follow"]) if chosen == [3] else None
        end = "" if rest == 0 or stamps[i] <= rest else f" Every value from {stamps[i]} up is bigger than {rest}, so this branch is a dead end."
        rule = "" if ask else f", and only values from {stamps[i]} up may follow.{end}"
        show(14, *pic(i, rest), note=f"Take a {stamps[i]}. That leaves {rest}" + (rule or "."), ask=ask)
        go(i, rest)
        chosen.pop()
go(0, 8)
show(19, *pic(), note="Three mixes: four 2s, a 2 with two 3s, and a 3 with a 5. Each was found once.")
