---
title: The puppet festival
pattern: Intervals
level: 2
core: yes
lesson: dsa/greedy-intervals
sig: most_shows(shows:int[][])->int
time: O(n log n)
space: O(1)
decoys: O(n²), O(2ⁿ), O(n)
limits: up to 10,000 shows; 0 ≤ start < end
---
A puppet festival runs many shows on different stages. Each is `[start, end]` in minutes after the gates open, listed in no particular order. You only count a show if you see it from start to end, so you can't watch two that overlap. The stages are side by side: a show that starts exactly when your last one ends is fine. Return the largest number of shows you can watch. With no shows, return 0.
== cases
[[0, 50], [10, 20], [20, 30], [35, 45]] => 3
[[5, 9], [5, 9], [5, 9]] => 1
[] => 0
[[0, 5], [4, 7], [6, 10]]
[[0, 10], [1, 3], [3, 5]]
[[1, 2], [2, 3], [3, 4]]
== notes
Watch 10 to 20, 20 to 30 and 35 to 45, and skip the long first show.
All three run at the same time.
Nothing is on.
== hint
You're standing at the gate and must pick your first show. Which choice leaves you the most evening afterwards?
== hint
The show that **ends** earliest is always a safe first pick. After it, the same reasoning applies to the shows that are still possible.
== hint
Sort by end time and keep the time at which you are next free.
== solution
def most_shows(shows):
    shows.sort(key=lambda show: show[1])
    count = free = 0
    for start, end in shows:
        if start >= free:
            count += 1
            free = end
    return count
== brute
def most_shows(shows):
    n = len(shows); best = 0
    for mask in range(1 << n):
        pick = sorted(shows[i] for i in range(n) if mask >> i & 1)
        if all(a[1] <= b[0] for a, b in zip(pick, pick[1:])): best = max(best, len(pick))
    return best
== gen
def gen(rng, n):
    out = []
    for _ in range(n):
        a = rng.randint(0, 25); out.append([a, a + rng.randint(1, 8)])
    return [out]
def big(rng):
    out = [[2 * i, 2 * i + 2] for i in range(10000)]; rng.shuffle(out); return [out]
== slow
def most_shows(shows):
    shows.sort()
    best = []
    for i, (a, b) in enumerate(shows):
        m = 0
        for j in range(i):
            if shows[j][1] <= a and best[j] > m:
                m = best[j]
        best.append(m + 1)
    return max(best, default=0)
== wrong
def most_shows(shows):
    shows.sort()
    count = free = 0
    for start, end in shows:
        if start >= free:
            count += 1
            free = end
    return count
== wrong
def most_shows(shows):
    shows.sort(key=lambda s: s[1] - s[0])
    taken = []
    for start, end in shows:
        if all(end <= a or start >= b for a, b in taken):
            taken.append((start, end))
    return len(taken)
== approach
Trying every selection is 2ⁿ. A table of "most shows ending with this one" is O(n²), because each show looks back at all earlier ones.

Think about the first show you'll watch. Two ideas come to mind and both fail. Earliest start: a show from 0 to 50 starts first and eats the evening. Shortest: a short show can straddle two others and cost you both.

What matters is when you become free again, so pick the show that **ends** first. Why is that safe? Take any best plan. Replace its first show with the one that ends first. It ends no later than the show it replaced, so the rest of the plan still fits, and the count is the same. So some best plan starts with that show.

Once you've picked it, shows that start before it ends are gone, and you face the same question with what's left. Sorted by end time, one pass answers it:

1. If the show starts at or after `free`, watch it.
2. Set `free` to its end.

Sorting costs O(n log n) and the pass O(n). Apart from the sort you keep two numbers.
== pitfalls
Sorting by start. `[[0, 50], [10, 20], [20, 30]]` then gives 1 and the answer is 2.
== pitfalls
Picking the shortest first. In `[[0, 5], [4, 7], [6, 10]]` the short middle show blocks both others: 1 instead of 2.
== pitfalls
Using `start > free`. `[[1, 2], [2, 3], [3, 4]]` can all be watched.
== follow
Every show now has a rating, and you want the largest total rating.
Ending early is no longer enough, since one great show can beat two dull ones. Sort by end, and for each show choose between skipping it and taking its rating plus the best total up to the last show that ended by its start. Binary search finds that show, for O(n log n) time and O(n) space.
== draw
shows = [[0, 50], [10, 20], [15, 35], [20, 30], [28, 40], [35, 45]]
show(1, spans(shows), note="Six shows. The long one starts first, but watching it rules out nearly everything.")
shows.sort(key=lambda s: s[1])
show(2, spans(shows), vars(free=0, count=0), note="Sorted by end time. The top one leaves the most time afterwards, so it's safe to take.")
count = free = 0; taken = []; skipped = []
for i, (s, e) in enumerate(shows):
    ask = None
    if i == 2: ask = ("You're free at 30 and this show starts at 15. What now?", ["skip it", "swap it for the show you took"])
    if i == 1: ask = ("You're free at 20 and this show starts at 20. Can you watch it?", ["yes", "no"])
    if s >= free:
        count += 1; taken.append(i); was = free; free = e
        show(6, spans(shows, ok=taken, dim=skipped), vars(free=free, count=count), note=f"It starts at {s}, not before {was}, when you're free. Watch it, and you're busy until {e}.", ask=ask if i == 1 else None)
    else:
        show(5, spans(shows, ok=taken, dim=skipped, hi=i), vars(free=free, count=count), note=f"It starts at {s}, before you're free at {free}. Swapping it in would make you free later, so skip it.", ask=ask if i == 2 else None)
        skipped.append(i)
show(8, spans(shows, ok=taken, dim=skipped), vars(count=count), note=f"The most you can watch whole is {count}.")
