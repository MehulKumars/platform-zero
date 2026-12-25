---
title: A night at the telescopes
pattern: Intervals
level: 1
core: yes
lesson: dsa/greedy-intervals
sig: can_attend(slots:int[][])->bool
time: O(n log n)
space: O(1)
decoys: O(n²), O(n), O(log n)
limits: up to 10,000 slots; 0 ≤ start < end
---
An astronomy club booked you on several telescopes for one night. Each slot is `[start, end]` in minutes after dusk, listed in no particular order. You can use only one telescope at a time, and walking between them takes no time, so a slot that starts exactly when another ends is fine. Return `true` if you can attend every slot from start to end, and `false` if any two overlap. With no slots the answer is `true`.
== cases
[[50, 70], [0, 30], [30, 45]] => true
[[0, 60], [15, 20], [70, 80]] => false
[] => true
[[5, 9]]
[[10, 20], [0, 11]]
[[1, 4], [1, 4]]
[[0, 100], [10, 20], [30, 40]]
== notes
In time order they run 0 to 30, 30 to 45 and 50 to 70, with no overlap.
The slot from 15 to 20 lies inside the one from 0 to 60.
Nothing is booked, so nothing clashes.
== hint
If the slots were written on a timeline from left to right, which pairs could possibly clash first?
== hint
Once the slots are sorted by start, any clash shows up between two that are next to each other.
== hint
Sort, then compare each start with the end of the slot just before it.
== solution
def can_attend(slots):
    slots.sort()
    for i in range(1, len(slots)):
        if slots[i][0] < slots[i - 1][1]:
            return False
    return True
== brute
def can_attend(slots):
    used = set()
    for a, b in slots:
        for t in range(a, b):
            if t in used: return False
            used.add(t)
    return True
== gen
def gen(rng, n):
    out = []
    for _ in range(n):
        a = rng.randint(0, 40); out.append([a, a + rng.randint(1, 5)])
    return [out]
def big(rng):
    out = [[3 * i, 3 * i + 3] for i in range(10000)]; rng.shuffle(out); return [out]
== slow
def can_attend(slots):
    for i in range(len(slots)):
        for j in range(i + 1, len(slots)):
            if slots[i][0] < slots[j][1] and slots[j][0] < slots[i][1]:
                return False
    return True
== wrong
def can_attend(slots):
    for i in range(1, len(slots)):
        if slots[i][0] < slots[i - 1][1]:
            return False
    return True
== wrong
def can_attend(slots):
    slots.sort()
    for i in range(1, len(slots)):
        if slots[i][0] <= slots[i - 1][1]:
            return False
    return True
== approach
The first idea is to compare every slot with every other. That's about n²/2 comparisons, and most of them are between slots hours apart that could never clash.

Put the slots in order of start time. Now look at one slot and the next. If the next one starts before this one ends, you've found a clash. If it starts at or after this end, then every slot further along starts later still, so none of them can reach back into this one either.

So a slot only needs to be compared with its neighbour. Could an early, very long slot clash with something far down the list while every neighbouring pair is fine? No: it would have to overlap its own neighbour first, because that neighbour starts even sooner.

1. Sort by start.
2. For each slot after the first, check `start < previous end`.
3. Return `false` at the first such pair, and `true` if you reach the end.

The sort costs O(n log n) and the walk O(n). Sorting the list in place means you keep no second copy of the slots.
== pitfalls
Comparing neighbours without sorting. In `[[50, 70], [0, 30], [30, 45]]` the second slot starts before the first one ends, yet they don't overlap.
== pitfalls
Using `<=`. In `[[0, 30], [30, 45]]` one ends as the other begins, which is allowed.
== follow
Which pairs of slots clash? List them all.
Keep the sorted order and, for each slot, look ahead while the next start is before its end. That costs O(n log n + k) for k clashing pairs. With everything overlapping, k is about n²/2, and no method can do better because the answer is that long.
== draw
slots = [[50, 70], [0, 30], [65, 80], [30, 45], [85, 90]]
def pic(s, **kw): return spans(s, **kw)
show(1, pic(slots), note="Five slots in the order they were booked. Checking every pair would mean ten comparisons.")
slots.sort()
show(2, pic(slots), note="Sorted by start. Now a slot can only be hit first by the one right after it.")
for i in range(1, len(slots)):
    a, b = slots[i - 1], slots[i]; clash = b[0] < a[1]
    ask = None
    if i == 1: ask = ("The first slot ends at 30 and the next starts at 30. Clash?", ["no", "yes"])
    show(4, pic(slots, hi=[i - 1, i]), vars(start=b[0], previous_end=a[1]), note=(f"{b[0]} is before {a[1]}, so both want you at once." if clash else f"{b[0]} is not before {a[1]}. Later slots start later still, so none of them can touch the earlier one."), ask=ask)
    if clash:
        show(5, pic(slots, bad=[i - 1, i]), note="One clash is enough, so the answer is false and the rest needn't be read.")
        break
