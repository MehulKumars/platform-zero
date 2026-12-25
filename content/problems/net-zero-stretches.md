---
title: Stretches that total k
pattern: Prefix sums
level: 2
core: yes
lesson: dsa/prefix-sums
sig: count_stretches(ledger:int[], k:int)->int
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(n · k)
limits: up to 20,000 entries; k may be negative or zero
---
A club treasurer's ledger lists credits as positive numbers and debits as negative ones, in order. An auditor asks how many **stretches** of neighbouring entries add up to exactly `k`. A stretch has at least one entry. Stretches that start or end at different positions are counted separately, even if they hold the same numbers, and they may overlap. An empty ledger gives 0.
== cases
[3, -1, 1, 2, -2, 3], 3 => 7
[0, 0, 0], 0 => 6
[5], 4 => 0
[], 0 => 0
[4], 4 => 1
[1, -1, 1, -1], 0 => 4
[-2, -3, 2], -3 => 2
[2, 2, 2], 4 => 2
== notes
Seven different stretches total 3, among them the first entry alone and the last entry alone.
Each of the 3 single entries, both pairs and the whole list total 0.
The only stretch totals 5.
== hint
Think of the running balance after each entry. How is the total of a stretch related to two of those balances?
== hint
A stretch totals `k` when the balance at its end is exactly `k` more than the balance just before its start. So at each end, ask how many earlier balances equal `balance - k`.
== hint
Keep a map from balance to how many times it has occurred, starting with balance 0 seen once. Look up first, then record the current balance.
== solution
def count_stretches(ledger, k):
    seen = {0: 1}
    total = count = 0
    for entry in ledger:
        total += entry
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
== brute
def count_stretches(ledger, k):
    return sum(1 for i in range(len(ledger)) for j in range(i + 1, len(ledger) + 1) if sum(ledger[i:j]) == k)
== slow
def count_stretches(ledger, k):
    count = 0
    for i in range(len(ledger)):
        total = 0
        for j in range(i, len(ledger)):
            total += ledger[j]
            if total == k:
                count += 1
    return count
== wrong
def count_stretches(ledger, k):
    seen = {}
    total = count = 0
    for entry in ledger:
        total += entry
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
== wrong
def count_stretches(ledger, k):
    seen = {0}
    total = count = 0
    for entry in ledger:
        total += entry
        if total - k in seen:
            count += 1
        seen.add(total)
    return count
== wrong
def count_stretches(ledger, k):
    seen = {0: 1}
    total = count = 0
    for entry in ledger:
        total += entry
        seen[total] = seen.get(total, 0) + 1
        count += seen.get(total - k, 0)
    return count
== gen
def gen(rng, n): return [[rng.randint(-3, 3) for _ in range(n - 1)], rng.randint(-3, 3)]
def big(rng): return [[rng.randint(-5, 5) for _ in range(20000)], 3]
== approach
The first idea is to start at every entry, keep adding to the right and count each time the sum is `k`. Every start adds the same later entries again: O(n²). A sliding window doesn't help, because with debits a longer stretch can have a smaller total.

Write the balance after each entry. The total of a stretch is

`balance at its end - balance just before its start`

So a stretch ending here totals `k` exactly when an earlier balance equals `balance - k`. You don't need to know where those earlier points are, only **how many** there are, and a map of balance to count answers that at once.

1. Record balance 0 as seen once: that's the point before the first entry.
2. Add the next entry to the balance.
3. Add the number of earlier `balance - k` to the answer.
4. Record the current balance.

Each stretch has one end and one start, and it's counted exactly once, when its end is reached. Looking up before recording stops an empty stretch from being counted when `k` is 0.

One pass with constant work per entry is O(n) time. The map may hold up to n + 1 balances, so O(n) space.
== pitfalls
Leaving out the starting `{0: 1}` misses every stretch that begins at the first entry: `[4]` with k 4 gives 0.
Storing only **whether** a balance occurred undercounts: in `[0, 0, 0]` the same balance occurs again and again, and each time is a different start.
Recording before looking up counts empty stretches when `k` is 0.
Shrinking a window when the sum passes `k` fails with negative entries, as in `[3, -1, 1]`.
== follow
Return the length of the **longest** stretch that totals `k`.
Now you want the earliest start, so map each balance to the first position where it appeared and never overwrite it. At each end, look up `balance - k` and compare the distance with the best. It's still O(n) time and space.
== draw
ledger = [3, -1, 1, 2, -2, 3]; k = 3; seen = {0: 1}; total = count = 0; sums = [0]
show(2, array(ledger), table(seen, name="seen"), vars(k=k, count=count), note="Before any entry the balance is 0, so record 0 as seen once. A stretch starting at the first entry needs it.")
for i, e in enumerate(ledger):
    total += e
    hits = seen.get(total - k, 0)
    q = ("How many stretches ending here total 3?", [str(hits), "1" if hits != 1 else "0"]) if i in (2, 5) else None
    show(5, array(ledger, i=i, hi=i), table(seen, name="seen"), vars(total=total, look_for=total - k, count=count), note=f"The balance is now {total}. A stretch ending here totals {k} if it starts right after a point where the balance was {total} - {k} = {total - k}.", ask=q)
    count += hits
    starts = [j for j, b in enumerate(sums) if b == total - k]
    show(6, array(ledger, i=i, ok=range(starts[-1], i + 1) if starts else None), table(seen, name="seen", hi=total - k), vars(total=total, count=count), note=(f"Balance {total - k} was seen {hits} time{'s' if hits > 1 else ''}, so {hits} stretch{'es' if hits > 1 else ''} ending here count{'' if hits > 1 else 's'}. The shortest is marked." if hits else f"Balance {total - k} was never seen, so no stretch ending here works.") + f" Then record {total}.")
    seen[total] = seen.get(total, 0) + 1; sums.append(total)
show(8, array(ledger), table(seen, name="seen"), vars(count=count), note=f"Every stretch was counted once, at its last entry. There are {count}.")
