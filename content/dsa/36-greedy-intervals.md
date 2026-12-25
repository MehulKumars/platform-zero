---
title: Greedy choices and intervals
goal: Prove that a local choice is safe, and handle overlapping ranges.
min: 55
needs: dsa/sorting, dsa/heaps, dsa/dynamic-programming
---
A hall can host one talk at a time, and you have a list of requests with start and end times. You want as **many** as possible. A talk may start at the moment another ends.

DP would work. But there's a shorter way: pick one talk by a fixed rule, throw out everything that clashes with it, and repeat. That's a **greedy** algorithm: it takes a choice and never reconsiders. The question is which rule.

@quiz Which rule gives the most talks for every possible list?
- Take the shortest talk that still fits | With requests 0 to 5, 4 to 7 and 6 to 11, the short middle one blocks both others: 1 talk instead of 2.
- Take the one that starts first | A talk from 0 to 100 that starts first blocks 1 to 2 and 3 to 4.
- Take the one that clashes with the fewest others | It sounds careful and it still fails. The counterexample here has 11 talks, and it's in the "why" section below.
+ Take the one that **ends** first | Yes, and the rest of this lesson's first half is about why you can be sure.
@end

@viz Five requests, earliest end first
Green is accepted, red is rejected. `free_at` is when the hall is next empty.
== draw
talks = sorted([(1, 4), (3, 5), (0, 6), (5, 7), (6, 8)], key=lambda t: t[1])
free_at, took, refused = 0, [], []
show(spans(talks), vars(free_at=free_at), note="The requests, already sorted by end time, top to bottom.")
for i, (s, e) in enumerate(talks):
    ask = ("This talk runs 5 to 7, and the hall is free from 4. Accept it?", ["yes", "no"]) if (s, e) == (5, 7) else None
    if ask:
        show(spans(talks, hi=i, ok=list(took), bad=list(refused)), vars(free_at=free_at), note="Does it start at or after `free_at`?", ask=ask)
    if s >= free_at:
        took.append(i); free_at = e
        note = f"It starts at {s}, when the hall is free. Accept, and the hall is now busy until {e}."
    else:
        refused.append(i)
        note = f"It starts at {s}, before {free_at}. It clashes, so reject it."
    show(spans(talks, ok=list(took), bad=list(refused)), vars(free_at=free_at, accepted=len(took)), note=note)
@end

## The exchange argument

Passing examples proves nothing, because the examples were chosen before anyone thought of your bug. One way to prove a greedy rule is to show that its choice can be swapped into any best answer without harm.

@walk text Why "ends first" is safe
Let G be the talk that ends first.
== step
| row Best schedule: A | B | C
Take any best schedule, listed in time order. Suppose its first talk, A, isn't G.
== step
| row Best schedule: G | B | C
Swap A for G. G ends no later than A does, by the way G was chosen.
== step
| ask: Can G clash with B? :: no, G ends no later than A, which ended before B began | yes, G might be longer than A | only if B is short
B starts at or after A's end, so at or after G's end. Nothing clashes.
== step
| row Best schedule: G | B | C
The new schedule has the same number of talks, so it's also a best one. So **some** best schedule starts with G, and choosing G loses nothing.
== step
| row Still to solve: talks that start after G ends
What remains is the same problem on fewer talks, so the argument applies again, until none are left.
@end

@rule Proving a greedy choice
1. Take a best solution that differs from greedy at the first choice.
2. Swap greedy's choice in.
3. Show the result is still **valid**.
4. Show it's **no worse**.
5. Note that what's left is a smaller copy of the problem.

If a step fails, search small random inputs for a counterexample. If you find one, use DP.
@end

@open Ride tickets at a fair each cost some number of tokens, and you have T tokens. You want the most rides, each ride once. Prove that buying the cheapest remaining ride first is right.
== model
Take a best set of rides that doesn't include the cheapest ride c. It isn't empty, unless nothing is affordable. Remove any one of its rides, say x, and add c. Since c costs no more than x, the total cost doesn't go up, so it's still affordable. The number of rides is the same, so it's no worse. So some best set includes c. What's left, the other rides with T minus the price of c, is the same problem, so repeat.
== rubric
- starts from a best solution that differs from greedy
- names what is swapped for what
- says why the result is still affordable
- says why the count doesn't drop
- handles the remaining smaller problem
@end

@code py Most talks
Each talk is `[start, end]`. Return the largest number that fit in one hall. One may start exactly when another ends.
== starter
def most_talks(talks):
    free_at = float("-inf")
    count = 0
    return count
== solution
def most_talks(talks):
    free_at = float("-inf")
    count = 0
    for start, end in sorted(talks, key=lambda t: t[1]):
        if start >= free_at:
            count += 1
            free_at = end
    return count
== tests
check("a long one in the way", most_talks([[0, 10], [1, 2], [3, 4]]), 2)
check("a short one in the middle", most_talks([[0, 5], [4, 7], [6, 11]]), 2)
check("back to back", most_talks([[1, 2], [2, 3]]), 2)
check("none", most_talks([]), 0)
== wrong
def most_talks(talks):
    free_at = float("-inf"); count = 0
    for start, end in sorted(talks):
        if start >= free_at: count += 1; free_at = end
    return count
== hint
Sort by end time. Then take each talk that starts after you're free.
== why
Sorting is O(n log n) and the pass is O(n). Sorting by start is the tempting mistake.
@end

## Do touching ranges overlap?

Decide this before writing code. For talks, `[1, 2]` and `[2, 3]` don't clash, so the test is `start >= free_at`. For **merging** booked time into blocks, 1 to 4 and 4 to 5 usually count as one block, so the test is `start <= last_end`.

@code py Merge bookings
Combine ranges that overlap or touch, and return the blocks in order.
== starter
def merge(bookings):
    out = []
    for start, end in sorted(bookings):
        out.append([start, end])
    return out
== solution
def merge(bookings):
    out = []
    for start, end in sorted(bookings):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
== tests
check("overlap", merge([[1, 3], [2, 6], [8, 10]]), [[1, 6], [8, 10]])
check("touching", merge([[1, 4], [4, 5]]), [[1, 5]])
check("one inside another", merge([[1, 10], [2, 3]]), [[1, 10]])
check("unsorted", merge([[5, 6], [1, 2]]), [[1, 2], [5, 6]])
== wrong
def merge(bookings):
    out = []
    for start, end in sorted(bookings):
        if out and start <= out[-1][1]: out[-1][1] = end
        else: out.append([start, end])
    return out
== hint
After sorting by start, a range can only overlap the **last** block in your result.
== hint
When one lies inside another, the block's end mustn't shrink.
== why
Here the sort is by start, because a block grows to the right. `max` keeps a long earlier range from being cut short by a short later one.
@end

## How many rooms?

Now every meeting must happen, and you choose how many rooms to open. You can't need fewer than the largest number of meetings running at one moment. Greedy reaches exactly that number: go through meetings by start time, and reuse the room that frees up soonest if it's free, else open a new one. A **heap** of end times gives the soonest.

It opens a new room only when every open room is busy, so at that moment that many meetings really are running together.

@viz Five meetings and a heap of end times
The top of the heap is the room that frees up first.
== draw
import heapq
meetings = sorted([(0, 9), (2, 5), (4, 8), (6, 10), (9, 12)])
ends = []
show(spans(meetings), heap(ends, name="ends"), note="Sorted by start time.")
for i, (s, e) in enumerate(meetings):
    if ends and ends[0] <= s:
        old = heapq.heapreplace(ends, e)
        note = f"Starts at {s}. The soonest room is free since {old}, so reuse it: replace {old} with {e}."
    else:
        first = ends[0] if ends else None
        heapq.heappush(ends, e)
        note = f"Starts at {s}, and even the soonest room is busy until {first}. Open a new one." if first is not None else "The first meeting opens the first room."
    ask = ("The next meeting starts at 6. The heap's top is 5. What happens?", ["it reuses that room", "it opens a fourth room"]) if i == 2 else None
    show(spans(meetings, hi=i, ok=range(i)), heap(list(ends), name="ends"), vars(rooms=len(ends)), note=note, ask=ask)
show(spans(meetings, ok=range(5)), vars(rooms=len(ends)), note="Three rooms. From time 4 to 5 three meetings run at once, so two could never be enough.")
@end

The same number comes out of a **sweep**: turn each meeting into an event +1 at its start and -1 at its end, sort the events, and keep a running total. Its highest value is the answer. At equal times -1 sorts before +1, so a room freed at 9 can be reused at 9. If touching meetings should clash, order the ties the other way.

@code py Rooms needed
Return the fewest rooms for all the meetings. A room that frees at time t can be used by a meeting starting at t.
== starter
def rooms(meetings):
    return 0
== solution
def rooms(meetings):
    events = []
    for s, e in meetings:
        events.append((s, 1))
        events.append((e, -1))
    now = most = 0
    for _, change in sorted(events):
        now += change
        most = max(most, now)
    return most
== tests
check("example", rooms([[0, 9], [2, 5], [4, 8], [6, 10], [9, 12]]), 3)
check("back to back", rooms([[1, 2], [2, 3]]), 1)
check("all at once", rooms([[1, 5], [1, 5], [1, 5]]), 3)
check("none", rooms([]), 0)
== wrong
def rooms(meetings):
    return max((sum(a < d and c < b for c, d in meetings) for a, b in meetings), default=0)
== hint
Only starts and ends change the count. What order should they be processed in?
== why
Counting how many meetings overlap one meeting isn't enough, because those may not overlap each other. Rooms depend on one **moment**.
@end

@quiz Balloons cover ranges on a line, and one dart at position x pops every balloon covering x, ends included. What gives the fewest darts?
+ Sort by end, throw at the first unpopped balloon's end | Yes. Some dart must hit that balloon, and moving it right to the end only hits more balloons, since no unpopped balloon ends earlier.
- Sort by start, throw at each start not yet covered | A long balloon starting first puts the dart at its left edge, where it may hit nothing else.
- Throw where the most balloons overlap, and repeat | Taking the biggest group can split two other groups and cost an extra dart.
@end

## Other greedy moves

**Farthest reach.** Each position in a list says how far you can jump from it. Keep `reach`, the farthest position reachable so far. Every position up to `reach` is reachable, so if you pass it, you're stuck. Otherwise `reach = max(reach, i + jump[i])`.

**Restart on a negative total.** For the best subarray sum, once the running total drops below 0, throw it away. Any later stretch does better without that negative front. It's the `max(x, end + x)` recurrence you know.

**Deadlines.** You have jobs, each taking some days, each due by a day, and you want the most done on time. Go by deadline and accept each job. If the total time now passes the deadline, drop the **longest** accepted job, kept at the top of a heap of negated lengths. Dropping it frees the most time and leaves the count as high as it can be.

@code py Coin sets that fool greed
Greedy change takes the largest coin that fits, again and again. Given coins that include 1, return the smallest amount below 100 where greedy uses more coins than the best possible, or `None`.
== starter
def first_failure(coins):
    return None
== solution
def first_failure(coins):
    best = [0]
    for a in range(1, 100):
        best.append(1 + min(best[a - c] for c in coins if c <= a))
        left, used = a, 0
        for c in sorted(coins, reverse=True):
            used += left // c
            left %= c
        if used > best[a]:
            return a
    return None
== tests
check("the usual counterexample", first_failure([1, 3, 4]), 6)
check("a sound set", first_failure([1, 5, 10, 25]), None)
check("order given doesn't matter", first_failure([4, 1, 3]), 6)
check("an old British set", first_failure([1, 6, 12, 24, 30]), 48)
check("another", first_failure([1, 7, 10]), 14)
== wrong
def first_failure(coins):
    big = sorted(coins)
    return None if all(b % a == 0 for a, b in zip(big, big[1:])) else big[1] * 2
== hint
You need the true fewest coins to compare against. Which DP gives it?
== hint
For each amount, compute the DP value and the greedy count. Return the first that differs.
== why
This is the brute force habit: a slow correct answer beside the fast guess, compared on every small input. No shortcut about divisibility replaces it, since 1, 5, 10, 25 is safe although 25 isn't a multiple of 10.
@end

@code py Most jobs on time
Each job is `(days, due)`. You do one job at a time, starting on day 0, and a job is on time if it finishes by day `due`. Return the most jobs you can finish on time.
== starter
def most_on_time(jobs):
    return 0
== solution
import heapq

def most_on_time(jobs):
    taken, spent = [], 0
    for days, due in sorted(jobs, key=lambda j: j[1]):
        heapq.heappush(taken, -days)
        spent += days
        if spent > due:
            spent += heapq.heappop(taken)   # a negative number
    return len(taken)
== tests
check("drop the long one", most_on_time([(5, 5), (2, 6), (2, 7)]), 2)
check("all fit", most_on_time([(1, 2), (2, 4)]), 2)
check("none fits", most_on_time([(3, 2)]), 0)
check("swap a long job out", most_on_time([(4, 4), (3, 5), (2, 6), (1, 6)]), 3)
import random
from itertools import permutations
def brute(jobs):
    best = 0
    for order in permutations(jobs):
        t = n = 0
        for d, due in order:
            if t + d <= due:
                t, n = t + d, n + 1
        best = max(best, n)
    return best
random.seed(5)
cases = [[(random.randint(1, 5), random.randint(1, 10)) for _ in range(5)] for _ in range(200)]
check("matches brute force on 200 lists", all(most_on_time(j) == brute(j) for j in cases), True)
== wrong
def most_on_time(jobs):
    spent = n = 0
    for days, due in sorted(jobs, key=lambda j: j[1]):
        if spent + days <= due:
            spent, n = spent + days, n + 1
    return n
== hint
Sort by due day. What should happen when the newest job doesn't fit?
== hint
Accept it anyway, then remove the longest accepted job, which may be the new one.
== why
Skipping only the new job can keep an earlier long one that blocks two short ones. Removing the longest keeps the count and leaves the least time spent.
@end

@why Why greedy can skip the table
DP keeps an answer for every smaller problem because it doesn't know which choice will turn out best. An exchange argument settles that in advance: one particular choice is never worse than any other. With the choice fixed, only one smaller problem remains. The catch is that "fewest clashes" looks as sensible as "ends first" and is wrong. On the 11 talks `0-3, 2-4 (three times), 3-6, 5-7, 6-9, 8-10 (three times), 9-12`, it first takes 5 to 7, which has only two clashes, and ends with 3 talks where 4 fit.
@end

@ask
? Is there a sign that greedy will work?
No reliable one. Words like "most non-overlapping" are familiar cases, and a small change, such as giving each talk a different value, breaks the rule.
? "Stays ahead", what's that?
Another style of proof: show that after k choices, greedy is at least as far along as any other solution after k choices. For talks, greedy's k-th talk ends no later than anyone's k-th talk.
@end

@card Most non-overlapping intervals: sort by what? :: By end time. Finishing earliest leaves the most room for the rest.
@card How do you prove a greedy choice? :: Exchange argument: swap it into any best solution, show it stays valid and no worse.
@card Rooms needed for a set of meetings equals what? :: The largest number running at one moment. Sweep +1 and -1 events, or keep a heap of end times.
