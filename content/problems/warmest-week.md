---
title: The warmest stretch
pattern: Sliding window
level: 1
core: yes
lesson: dsa/sliding-window
sig: warmest(temps:int[], k:int)->float
cmp: float
time: O(n)
space: O(1)
decoys: O(n · k), O(n log n), O(n²)
limits: up to 60,000 readings from -50 to 60; k at least 1
---
A greenhouse sensor records one temperature a day, in `temps`. A grower wants the warmest run of `k` days **in a row**, judged by average temperature. Return that highest average. Temperatures can be below zero, so the answer can be too. If there are fewer than `k` readings, including none, return 0. Several runs may tie, and only the average matters. Answers within a millionth of the exact value are accepted.
== cases
[18, 21, 25, 19, 17, 24], 3 => 21.666666666666668
[-5, -2, -9], 2 => -3.5
[20, 22], 3 => 0
[], 1 => 0
[7], 1 => 7
[30, 10, 10, 10], 2 => 20
[1, 2, 3, 4], 4 => 2.5
[9, 1, 1, 9, 9], 2 => 9
== notes
The run 21, 25, 19 adds to 65, and 65 / 3 is the highest average.
The runs average -3.5 and -5.5, so the first wins although it's below zero.
There aren't 3 readings, so the answer is 0.
== hint
Compare the run that starts on day 1 with the run that starts on day 2. How many readings do they share?
== hint
Moving the run one day forward removes one reading and adds one. The total of the new run follows from the old total without adding everything again.
== hint
Keep the total of the current `k` readings and the largest total so far. Divide by `k` once, at the end.
== solution
def warmest(temps, k):
    if k > len(temps):
        return 0.0
    total = sum(temps[i] for i in range(k))
    best = total
    for right in range(k, len(temps)):
        total += temps[right] - temps[right - k]
        best = max(best, total)
    return best / k
== brute
def warmest(temps, k):
    averages = [sum(temps[i:i + k]) / k for i in range(len(temps) - k + 1)]
    return max(averages) if averages else 0.0
== slow
def warmest(temps, k):
    best = None
    for i in range(len(temps) - k + 1):
        total = sum(temps[i:i + k])
        best = total if best is None else max(best, total)
    return 0.0 if best is None else best / k
== wrong
def warmest(temps, k):
    if k > len(temps):
        return 0.0
    total, best = sum(temps[:k]), 0
    for right in range(k, len(temps)):
        total += temps[right] - temps[right - k]
        best = max(best, total)
    return best / k
== gen
def gen(rng, n): return [[rng.randint(-6, 6) for _ in range(n + rng.randint(-1, 2))], rng.randint(1, n)]
def big(rng): return [[rng.randint(-50, 60) for _ in range(60000)], 30000]
== approach
The first idea is to take every starting day, add up its `k` readings and keep the best average. Two neighbouring runs share `k - 1` readings, and this adds those shared ones again for every start: about n · k additions.

Look at what changes when the run moves one day to the right. The reading on the left drops out and one new reading comes in. Everything between them is the same, so:

`new total = old total + entering reading - leaving reading`

1. Add up the first `k` readings. That's the first run.
2. For each later day, add that day and subtract the day `k` places before it.
3. Keep the largest total.
4. Divide it by `k`.

All runs have the same length, so the largest total is also the largest average. Comparing whole numbers also avoids small rounding errors piling up.

Every run is visited once, so none is missed. Each reading is added once and subtracted at most once, which is O(n) time. Only a total and a best are stored, which is O(1) space.
== pitfalls
Starting `best` at 0 is wrong when every run is below zero: `[-5, -2, -9]` with k 2 must give -3.5. Start it at the first run's total.
The reading that leaves is `temps[right - k]`, not `temps[right - k + 1]`. `[10, 10, 30, 30]` with k 2 must give 30.
Fewer than `k` readings has to be handled before adding up the first run.
== follow
What if the run may be **at least** `k` days long instead of exactly `k`?
One moving total no longer works, because a longer run can have a higher average. You can binary search the answer: for a guess x, subtract x from every reading and ask whether some run of length k or more has a sum of at least 0, which prefix sums answer in O(n). The total cost is O(n log(range / precision)).
== draw
temps = [18, 21, 25, 19, 17, 24, 23]; k = 3
total = sum(temps[:k]); best = total
show(4, array(temps, window=(0, k - 1)), vars(total=total), note=f"Add up the first {k} readings: {total}. This is the only time a whole run is added from scratch.")
show(5, array(temps, window=(0, k - 1)), vars(total=total, best=best), note="It's the only run seen so far, so it's the best. Starting from 0 would be wrong for readings below zero.")
for right in range(k, len(temps)):
    old = total
    gone = temps[right - k]
    q = ("What is the new total?", [str(old + temps[right] - gone), str(old + temps[right])]) if right == 3 else ("Which reading leaves as this one enters?", [str(gone), str(temps[right - k + 1])]) if right == 5 else None
    show(6, array(temps, window=(right - k, right - 1), hi=right, bad=right - k), vars(total=old, best=best), note=f"The run is about to move. {temps[right]} comes in on the right and {gone} drops off the left.", ask=q)
    total += temps[right] - gone
    before = best; best = max(best, total)
    show(8, array(temps, window=(right - k + 1, right)), vars(total=total, best=best), note=f"{old} + {temps[right]} - {gone} = {total}. " + (f"That's a new best, up from {before}." if total > before else f"The best stays {best}."))
show(9, array(temps), vars(best=best, k=k, average=best / k), note=f"All runs had the same length, so the largest total gives the largest average: {best} / {k}.")
