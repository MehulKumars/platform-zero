---
title: Cooling down between tasks
pattern: Heap
level: 2
core: no
lesson: dsa/heaps
sig: total_time(tasks:str[], rest:int)->int
time: O(n)
space: O(1)
decoys: O(n · rest), O(n²), O(n log n)
limits: up to 10,000 tasks, named "A" to "Z"; 0 ≤ rest ≤ 10,000
---
You have a list of chores, and each takes one minute. After doing a chore, at least `rest` minutes must pass before you do another with the same name. In those minutes you do other chores or wait. You may pick any order. Return the fewest minutes needed to finish them all, or 0 for an empty list.
== cases
["A", "A", "A", "B", "B", "B"], 2 => 8
["A", "B", "C"], 5 => 3
["A", "A"], 3 => 5
[], 1 => 0
["A", "A", "B", "C", "D", "E"], 1 => 6
== notes
One best order is A B wait A B wait A B.
All names differ, so nothing ever has to rest.
A, three waiting minutes, A.
== hint
Which chore name makes the schedule long, and why can't the others do that as easily?
== hint
If the most common name occurs `m` times, its copies cut the schedule into `m − 1` stretches of at least `rest + 1` minutes. Other chores fill the holes.
== hint
You need `m`, the number of names that occur `m` times, and the total number of chores. The answer is never smaller than that total.
== solution
from collections import Counter

def total_time(tasks, rest):
    if not tasks:
        return 0
    counts = Counter(tasks).values()
    most = max(counts)
    last = sum(c == most for c in counts)
    return max(len(tasks), (most - 1) * (rest + 1) + last)
== brute
def total_time(tasks, rest):
    from collections import Counter
    left, ready, t = Counter(tasks), {}, 0
    while +left:
        go = [x for x in left if left[x] > 0 and ready.get(x, 0) <= t]
        if go:
            x = max(go, key=lambda a: left[a]); left[x] -= 1; ready[x] = t + rest + 1
        t += 1
    return t
== gen
def gen(rng, n): return [[rng.choice("ABCD") for _ in range(n)], rng.randint(0, 4)]
def big(rng): return [["A"] * 9000 + ["B"] * 1000, 10000]
== slow
def total_time(tasks, rest):
    left, ready, t = {}, {}, 0
    for x in tasks:
        left[x] = left.get(x, 0) + 1
    while left:
        go = [x for x in left if ready.get(x, 0) <= t]
        if go:
            x = max(go, key=left.get)
            left[x] -= 1
            ready[x] = t + rest + 1
            if not left[x]:
                del left[x]
        t += 1
    return t
== wrong
def total_time(tasks, rest):
    from collections import Counter
    if not tasks:
        return 0
    most = max(Counter(tasks).values())
    return max(len(tasks), (most - 1) * (rest + 1) + 1)
== wrong
def total_time(tasks, rest):
    from collections import Counter
    if not tasks:
        return 0
    counts = Counter(tasks).values()
    most = max(counts)
    return (most - 1) * (rest + 1) + sum(c == most for c in counts)
== approach
The first idea is to act out the schedule: every minute, look for a chore that's allowed, preferring the one with the most copies left, or wait. That's correct, but it repeats the same round over and over and ticks through every waiting minute one at a time.

The question only asks for a length, so look at what forces it. Say the most common name occurs `m` times. Its copies must start at least `rest + 1` minutes apart, so there are `m − 1` full blocks of `rest + 1` minutes before the last copy. After that, one minute is still needed for every name that also occurs `m` times. No schedule can beat `(m − 1) · (rest + 1) + ties`.

It can be reached. Start each block with those most common names and deal the other chores into the holes, one name at a time, most copies first, giving each copy to the next block in turn. Each of them occurs fewer than `m` times, so its copies land in different blocks, far enough apart. If there are more chores than holes, the blocks grow longer, nobody waits, and the length is the number of chores.

So the answer is the larger of the two numbers. Counting takes O(n), and there are at most 26 counts, so the extra space is O(1).
== pitfalls
Forgetting ties. With `["A", "A", "A", "B", "B", "B"]` and `rest = 2`, both names need a minute in the last block, so the answer is 8, not 7.
Leaving out `max(len(tasks), …)`. For `["A", "A", "B", "C", "D", "E"]` with `rest = 1` the formula alone gives 3, but six chores need six minutes.
`max` of an empty collection raises an error, so handle `[]` first.
== follow
Now print an actual schedule, not only its length.
Keep the names in a max-heap by copies left. Each minute, pop the top one, do it, and park it in a queue with the minute at which it may return. Move names from the queue back to the heap when their time comes, and write "wait" when the heap is empty.
== draw
tasks = ["A", "A", "A", "B", "B", "B", "C", "D"]; rest = 3
show(4, array(tasks), note="Eight chores, and equal names need at least 3 minutes between them.")
counts = {}
for t in tasks: counts[t] = counts.get(t, 0) + 1
show(6, table(counts, name="counts"), note="Only the counts matter, because you may pick any order.")
most = max(counts.values()); top = [t for t in counts if counts[t] == most]; last = len(top)
show(7, table(counts, name="counts", hi=top[0]), vars(most=most), note="A occurs most often, 3 times. Its copies must be spread out, so they set the frame of the schedule.")
show(8, table(counts, name="counts"), vars(most=most, last=last), note="B also occurs 3 times. Both A and B will need a minute after the last full block.")
size = (most - 1) * (rest + 1) + last; slots = [""] * size
for b in range(most):
    for j, t in enumerate(top): slots[b * (rest + 1) + j] = t
    show(9, array(slots, name="minutes", hi=[b * (rest + 1) + j for j in range(last)]), note=f"Copy {b + 1} of A and B goes at the start of block {b + 1}. Blocks are rest + 1 = 4 minutes long, which keeps equal names far enough apart.")
free = [i for i, x in enumerate(slots) if not x]
others = [t for t in counts if counts[t] < most for _ in range(counts[t])]
show(9, array(slots, name="minutes", hi=free), note="These are the holes left in the full blocks.", ask=("C and D go into holes. Does the schedule get longer?", ["no", "yes"]))
for i, t in zip(free, others): slots[i] = t
for i in free[len(others):]: slots[i] = "-"
show(9, array(slots, name="minutes", hi=free[:len(others)], bad=free[len(others):]), vars(chores=len(tasks), frame=size), note="C and D fill two holes and the other two are waiting minutes. The frame, 10, is larger than the 8 chores, so the answer is 10.")
