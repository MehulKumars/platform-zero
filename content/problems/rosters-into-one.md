---
title: Many rosters into one
pattern: Heap
level: 2
core: yes
lesson: dsa/heaps
sig: merge_rosters(rosters:int[][])->int[]
time: O(N log k)
space: O(k)
decoys: O(N · k), O(N log N), O(k log N)
limits: up to 10,000 rosters with 100,000 start times in total
---
Each depot sends a roster: the start times of its shifts, in minutes, already sorted from early to late. Merge all the rosters into one sorted list. A time that appears several times, in one roster or in different ones, stays that many times. A roster may be empty, and with no rosters or only empty ones, return `[]`.
== cases
[[3, 8, 20], [5, 9], [1]] => [1, 3, 5, 8, 9, 20]
[[4, 4], [], [4]] => [4, 4, 4]
[] => []
[[], []] => []
[[7]] => [7]
[[-5, 0], [-9, 30], [-5]] => [-9, -5, -5, 0, 30]
== notes
The earliest time left is always at the front of one of the rosters.
Repeated times are all kept, and the empty roster adds nothing.
No depots sent anything.
== hint
The very first time of the answer: where can it possibly be, given that every roster is sorted?
== hint
The next time is always among the front items of the rosters, at most one candidate per roster. After you take one, only that roster's front changes.
== hint
Keep a min-heap with one entry per roster: the time, which roster it came from, and its position there. Pop the smallest, then push the next time of the same roster.
== solution
import heapq

def merge_rosters(rosters):
    heads = [(r[0], i, 0) for i, r in enumerate(rosters) if r]
    heapq.heapify(heads)
    out = []
    while heads:
        value, i, j = heapq.heappop(heads)
        out.append(value)
        if j + 1 < len(rosters[i]):
            heapq.heappush(heads, (rosters[i][j + 1], i, j + 1))
    return out
== brute
def merge_rosters(rosters): return sorted(x for r in rosters for x in r)
== gen
def gen(rng, n):
    return [[sorted(rng.randint(-4, 6) for _ in range(rng.randint(0, 3))) for _ in range(rng.randint(0, 4))]]
def big(rng):
    return [[sorted(rng.randint(0, 100000) for _ in range(20)) for _ in range(5000)]]
== slow
def merge_rosters(rosters):
    at = [0] * len(rosters)
    out = []
    while True:
        best = -1
        for i, r in enumerate(rosters):
            if at[i] < len(r) and (best < 0 or r[at[i]] < rosters[best][at[best]]):
                best = i
        if best < 0:
            return out
        out.append(rosters[best][at[best]])
        at[best] += 1
== wrong
def merge_rosters(rosters):
    return sorted({x for r in rosters for x in r})
== wrong
import heapq
def merge_rosters(rosters):
    heads = [(r[0], i, 0) for i, r in enumerate(rosters) if r]
    heapq.heapify(heads)
    out = []
    while len(heads) > 1:
        value, i, j = heapq.heappop(heads)
        out.append(value)
        if j + 1 < len(rosters[i]):
            heapq.heappush(heads, (rosters[i][j + 1], i, j + 1))
    return out + [x for x, _, _ in heads]
== approach
The usual first solution works like merging two lists, stretched to many: look at the front of every roster, take the smallest, repeat. With `k` rosters and `N` times in total, every output item costs `k` comparisons. And almost all of them were already made in the previous round, because only one front changed.

Because each roster is sorted, the smallest remaining time is always one of the `k` fronts. So you need a container that holds the fronts, gives up the smallest, and accepts its replacement cheaply. That's a min-heap: both operations take about `log k` steps.

1. Push the first time of every non-empty roster, along with the roster's number and position 0.
2. Pop the smallest and append it to the answer.
3. If that roster has another time, push it.
4. Stop when the heap is empty.

Nothing can be missed: a time that isn't in the heap yet sits behind a front of its own roster that is no larger. Each of the `N` times is pushed and popped once, so O(N log k). The heap holds at most `k` entries, so O(k) extra space besides the answer.

Gluing everything together and sorting is O(N log N). It's correct and short, but it ignores the order you were given.
== pitfalls
Pushing `r[0]` for an empty roster. `[[4, 4], [], [4]]` raises an error unless you skip it.
Storing only the value in the heap. After popping you can't tell which roster to take the next time from.
Stopping when one roster is left and adding only its front. In `[[3, 8, 20], [5, 9], [1]]` the rest of the last roster goes missing.
Using a set to merge loses repeated times: `[[4, 4], [], [4]]` must give three 4s.
== follow
The rosters are too big for memory and arrive as sorted files. How do you merge them?
The same way. Keep one open reader per file and one line from each in the heap, and write each popped value straight to the output file. Memory stays O(k). If there are more files than can be open at once, merge them in groups and then merge the results, which is how external sorting works.
== draw
import heapq
rosters = [[2, 9, 14], [5, 6], [], [1, 12]]
heads = [(r[0], i, 0) for i, r in enumerate(rosters) if r]; heapq.heapify(heads); out = []
def view(at=None):
    taken = []; front = []
    for i, r in enumerate(rosters):
        left = [j for v, a, j in heads if a == i]
        upto = left[0] if left else len(r)
        taken += [(i, j) for j in range(upto)]
        front += [(i, j) for j in left]
    w = max(len(r) for r in rosters)
    return grid([r + [""] * (w - len(r)) for r in rosters], row_names=[f"depot {i}" for i in range(len(rosters))], dim=taken, hi=front)
h = lambda: queue([f"{v} (depot {i})" for v, i, j in sorted(heads)], name="heap, smallest first")
show(5, view(), h(), note="One entry per roster that has something: its first time. Depot 2 is empty and never enters.")
while heads:
    opts = sorted(heads)
    value, i, j = heapq.heappop(heads); out.append(value)
    more = j + 1 < len(rosters[i])
    if more: heapq.heappush(heads, (rosters[i][j + 1], i, j + 1))
    show(12 if more else 10, view(), h(), array(out, name="merged"), note=f"{value} was the smallest front, so it's next. " + (f"Depot {i} puts its following time, {rosters[i][j + 1]}, into the heap." if more else f"Depot {i} has nothing left, so the heap shrinks."), **({"ask": ("Which time comes out next?", [str(sorted(heads)[0][0])] + [str(x[0]) for x in sorted(heads)[1:]])} if len(out) == 2 else {}))
show(13, array(out, name="merged", ok=range(len(out))), note="The heap is empty, so every time has been written, in order. The heap never held more than 3 entries.")
