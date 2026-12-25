---
title: Results on the hall door
pattern: Sorting
level: 1
core: yes
lesson: dsa/sorting
sig: order(times:int[], bibs:int[])->int[]
time: O(n log n)
space: O(n)
decoys: O(n), O(n²), O(n log² n)
limits: 0 to 20,000 runners; bib numbers are all different
---
A school holds its running exam and pins the results to the exam hall door. Runner `i` wears bib `bibs[i]` and finished in `times[i]` seconds. Return the bib numbers in finishing order: faster times first, and for equal times the smaller bib first. The two lists have the same length, and with no runners the result is an empty list.
== cases
[62, 58, 62, 55], [14, 9, 3, 21] => [21, 9, 3, 14]
[40, 40, 40], [30, 2, 100] => [2, 30, 100]
[], [] => []
[75], [8]
[10, 20, 30], [3, 2, 1]
[9, 100, 9, 100], [100, 9, 25, 1]
== notes
55 wins, then 58. Bibs 3 and 14 both ran 62, so 3 comes first.
All times are equal, so the bib numbers decide.
No runners, no results.
== hint
When you compare two runners by hand, what do you look at first, and when do you look at anything else?
== hint
Sorting needs one value per runner that can be compared. A pair `(time, bib)` compares by time, and by bib only when the times are equal.
== hint
Sort the positions 0 to n-1 using that pair as the key, then read off the bib at each position.
== solution
def order(times, bibs):
    runners = range(len(times))
    ranked = sorted(runners, key=lambda i: (times[i], bibs[i]))
    return [bibs[i] for i in ranked]
== brute
def order(times, bibs):
    result = [None] * len(times)
    for t, b in zip(times, bibs):
        ahead = 0
        for t2, b2 in zip(times, bibs):
            if t2 < t or (t2 == t and b2 < b):
                ahead += 1
        result[ahead] = b
    return result
== gen
def gen(rng, n):
    size = rng.randint(0, n)
    return [[rng.randint(5, 9) for _ in range(size)], rng.sample(range(1, 200), size)]
def big(rng):
    return [[rng.randint(50, 70) for _ in range(20000)], rng.sample(range(1, 100000), 20000)]
== slow
def order(times, bibs):
    left = list(zip(times, bibs))
    result = []
    while left:
        best = 0
        for i in range(1, len(left)):
            if left[i] < left[best]:
                best = i
        result.append(left.pop(best)[1])
    return result
== wrong
def order(times, bibs):
    by_time = sorted(zip(times, bibs), key=lambda r: r[0])
    return [b for _, b in sorted(by_time, key=lambda r: r[1])]
== wrong
def order(times, bibs):
    return [b for _, b in sorted(zip(times, bibs), key=lambda r: r[0])]
== approach
By hand you'd scan for the fastest runner, write them down, cross them off and scan again. Every scan compares nearly the same runners that the last one did, so n runners cost about n² / 2 comparisons.

A good sorting algorithm, such as the one behind `sorted`, keeps what it has already learned by merging ordered groups, and needs about n log n comparisons. All you have to supply is what "comes before" means.

The rule has two levels: time first, bib only for equal times. Tuples already compare that way. `(58, 9)` comes before `(62, 3)` because 58 is smaller, and the bibs are never looked at. `(62, 3)` comes before `(62, 14)` because the first parts tie.

1. Take the positions 0 to n-1.
2. Sort them with the key `(times[i], bibs[i])`, which keeps each runner's two facts together.
3. Return the bib at each sorted position.

Bibs are all different, so no two keys are equal and there is exactly one correct order. Sorting takes O(n log n) time, and the keys and the new list take O(n) space.
== pitfalls
- Sorting the times alone. The bibs stay where they were and no longer belong to their times.
- Sorting by time and then sorting again by bib. The last sort wins, so `[62, 55], [3, 21]` comes out as `[3, 21]`. With two stable sorts, the less important one has to go first.
- Leaving the bib out of the key. Equal times then stay in input order, so `[40, 40], [30, 2]` gives `[30, 2]`.
- Building a text key such as `"9-100"`. As text, `"100"` sorts before `"9"`.
== follow
Now faster times still come first, but among equal times the larger bib must come first. What do you change?
Use the key `(times[i], -bibs[i])`, which turns larger bibs into smaller numbers. For a text field, which can't be negated, sort twice instead: first by the tie field in descending order, then by time. Python's sort is stable, so the second pass keeps the first order among equal times.
== draw
times = [62, 58, 70, 55, 62, 58]
bibs = [14, 9, 8, 21, 3, 4]
keys = []
def table_of(hi=None, ok=None):
    return [array(times, name="times", hi=hi, ok=ok), array(bibs, name="bibs", hi=hi, ok=ok)]
show(2, *table_of(), note="Six runners. Position `i` in one list belongs with position `i` in the other.")
for i in range(6):
    keys.append((times[i], bibs[i]))
    show(3, *table_of(hi=i), queue(keys, name="keys"), note=f"The key of position {i} is {keys[-1]}: the time first, the bib second.")
ranked = sorted(range(6), key=lambda i: keys[i])
out_bibs, used = [], []
for n, i in enumerate(ranked):
    used.append(i)
    out_bibs.append(bibs[i])
    if n and times[ranked[n - 1]] == times[i]:
        note = f"Bib {bibs[i]} also ran {times[i]}. The times tie, so the smaller bib, {bibs[ranked[n - 1]]}, went first."
    else:
        note = f"The smallest key left is {keys[i]}, so bib {bibs[i]} is next."
    show(3, *table_of(ok=used), queue(out_bibs, name="order"), note=note, **({"ask": ("Two runners ran 58. Who is placed first?", ["bib 4", "bib 9, since it comes earlier in the list"])} if n == 0 else {}))
show(4, queue(out_bibs, name="result"), note="Only the bib numbers are returned, in the sorted order.")
