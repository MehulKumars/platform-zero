---
title: Jam for the hamper
pattern: Backtracking
level: 2
core: yes
lesson: dsa/backtracking
sig: picks(jars:int[], target:int)->int[][]
cmp: deepset
time: O(n · 2ⁿ)
space: O(n)
decoys: O(n²), O(n · t), O(n · n!)
limits: 0 to 30 jars; weights 1 to 50; target 0 to 30; at most 300 selections in an answer
---
A farm shop packs hampers. `jars` gives the weight of every jam jar on the shelf, in hundreds of grams, and a hamper needs exactly `target`. Return every selection of jars with that total, each as a list of weights.

Each jar can be packed only once, but several jars may weigh the same. Selections with the same weights the same number of times count as one. Order doesn't matter. If nothing fits, return `[]`. A target of 0 has one selection, the empty one.

(Space is counted without the output.)
== cases
[2, 1, 2, 5, 1], 5 => [[1, 2, 2], [5]]
[3, 3, 3], 6 => [[3, 3]]
[4, 7], 5 => []
[], 0
[1, 1, 1, 1], 2
== notes
There are two ways to pick a 1 with two 2s, but they look the same, so it's listed once.
Any two of the three jars give the same selection.
Neither jar, nor both together, weighs 5.
== hint
The shelf has two jars of weight 2. You're about to choose the next jar for the hamper. Does it matter which of the two you pick up?
== hint
Sort the weights. When you're choosing the jar for one particular place, trying a second jar of the same weight only repeats what the first one already led to.
== hint
Keep track of the weight still missing and the first jar you may still use. In one loop, skip a weight equal to the one just before it in that same loop, then continue from the jar after the one you took.
== solution
def picks(jars, target):
    jars = sorted(jars)
    out = []
    chosen = []

    def go(start, left):
        if left == 0:
            out.append(chosen[:])
            return
        for i in range(start, len(jars)):
            if jars[i] > left:
                break
            if i > start and jars[i] == jars[i - 1]:
                continue
            chosen.append(jars[i])
            go(i + 1, left - jars[i])
            chosen.pop()

    go(0, target)
    return out
== brute
def picks(jars, target):
    from itertools import combinations
    found = {tuple(sorted(c)) for k in range(len(jars) + 1) for c in combinations(jars, k) if sum(c) == target}
    return [list(c) for c in found]
== gen
def gen(rng, n): return [[rng.randint(1, 4) for _ in range(n - 1)], rng.choice([0, rng.randint(1, 10)])]
def big(rng): return [[1, 2, 3, 4, 5] * 6, 17]
== slow
def picks(jars, target):
    found = set()
    def go(i, chosen):
        if i == len(jars):
            if sum(chosen) == target:
                found.add(tuple(sorted(chosen)))
            return
        go(i + 1, chosen)
        go(i + 1, chosen + [jars[i]])
    go(0, [])
    return [list(c) for c in found]
== approach
The usual first try decides "pack it or not" for every jar, checks the total at the end, and puts results in a set to remove doubles. With 30 jars that's over a billion selections. If six of them weigh 1, packing "one jar of weight 1" is tried six separate times, each followed by the same search.

Sort the weights so equal ones are neighbours. Now build the hamper one place at a time, in a loop over the jars still allowed. Suppose the loop has tried a jar of weight 2 in this place. It then searched everything that can follow, using all later jars, including the other 2s. Putting the second 2 in the **same place** leaves fewer jars to follow, so it can only find selections you already have. Skip it.

The skip applies within one loop only (`i > start`). Deeper down, a second 2 fills the **next** place, which is a new selection.

1. Sort.
2. Loop from `start`. Stop when a jar is heavier than what's left.
3. Skip a weight equal to its left neighbour in this loop.
4. Take the jar, continue from `i + 1`, put it back.

At worst, all weights differ and there are 2ⁿ selections of up to n jars: O(n · 2ⁿ). The list and the calls hold at most n items.
== pitfalls
- Skipping with `i > 0` instead of `i > start`. Then a second equal jar can never be added: `[2, 2], 4` returns `[]`.
- Forgetting the skip. `[1, 1], 1` returns `[[1], [1]]`.
- Skipping equals without sorting. In `[2, 1, 2], 3` the two 2s aren't neighbours, and `[1, 2]` comes out twice.
- Continuing from `i` instead of `i + 1`. One jar gets packed again and again: `[2], 4` returns `[[2, 2]]`.
== follow
The hamper must also hold exactly `k` jars. What changes?
Pass down how many places are left. Save only when both the missing weight and the places are 0, and stop going deeper once no places are left. You can also stop early when fewer jars remain than places to fill.
== draw
jars = [1, 1, 2, 2, 5]
done, chosen = [], []
def pic(hi=None, left=5, bad=None): return (array(jars, name="jars, sorted", hi=hi, bad=bad), stack(chosen, "hamper"), vars(left=left, saved=len(done)))
show(21, *pic(), note="Pack exactly 5. Sorting puts the equal jars next to each other.")
def go(start, left):
    if left == 0:
        done.append(chosen[:])
        show(9, *pic(None, 0), note=f"The weight is exact, so save a copy of {chosen}.")
        return
    for i in range(start, len(jars)):
        if jars[i] > left:
            break
        if i > start and jars[i] == jars[i - 1]:
            if not chosen and i == 1:
                show(13, *pic(i, left), note="Every hamper that starts with the first 1 has been searched. The loop for the first place moves to the second 1.", ask=("Should the second 1 get the first place too?", ["no, it can only repeat what was found", "yes, it is a different jar"]))
            show(15, *pic(None, left, i), note=f"A {jars[i]} has already had this place, with every later jar free to follow it. Skip the twin.")
            continue
        chosen.append(jars[i])
        show(16, *pic(i, left - jars[i]), note=f"Pack this {jars[i]}. {left - jars[i]} is still missing, and only jars to its right may follow.")
        go(i + 1, left - jars[i])
        chosen.pop()
go(0, 5)
show(22, *pic(), note="Two different hampers, `[1, 2, 2]` and `[5]`, and neither appeared twice.")
