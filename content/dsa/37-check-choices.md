---
title: "Checkpoint: greedy or DP"
goal: Decide, with evidence, which choosing method a problem needs.
min: 60
needs: dsa/greedy-intervals, dsa/dp-states, dsa/monotonic-stack
checkpoint: yes
---
You have two ways to make a series of choices. **Greedy** takes one choice by a rule and never looks back. **DP** keeps the best answer for every smaller problem. The story a problem tells won't say which it needs, and changing one word can switch the answer.

@rule How to decide
1. Name a greedy rule, the best one you can think of.
2. Try to **prove** it with an exchange: swap its choice into a best solution. Is the result still valid and no worse?
3. Try to **break** it: compare with a brute force on many tiny random inputs.
4. If it breaks, write down the **state** for DP: what does the future depend on?
5. Check the cost against the limits. A table of 10^12 cells isn't a plan, and neither is a table where a proven greedy rule would do.
@end

@sort Which method is safe for each?
== buckets
Greedy, with a proof
DP, because the obvious greedy rule breaks
== items
1 Most bookings that don't overlap, all worth the same | Earliest end first survives the exchange.
2 Most **money** from bookings that don't overlap, each paying differently | An early-ending cheap booking can block a dear one.
1 Fill a tank with the most valuable mix of liquids that can be poured in any amount | Take the best value per litre first and pour part of the last one.
2 Fill a bag with the most valuable set of whole items | Whole items can leave room that nothing fills.
2 Fewest coins from the set 1, 3, 4 | Greedy pays 6 with three coins. Two will do.
1 Fewest darts to pop balloons that cover ranges on a line | Throwing at the earliest unpopped end can't be beaten.
2 Largest total from a row of values with no two neighbours taken | Grabbing the largest value can cost the two beside it.
== why
Compare the pairs. Equal values against different values, and liquids against whole items: one small change removes the exchange step, because the thing you swap in is no longer as good as the thing you swap out.
@end

@quiz "Always sell the parcel with the best pay per kg that still fits." Which load limit and parcels (weight, pay) show it's wrong?
- Limit 10; parcels (5, 10), (5, 8) | Both fit, so greedy takes both and is optimal.
- Limit 6; parcels (6, 18), (3, 6), (3, 6) | The big parcel has the best rate and earns 18, more than 12 from the two small ones.
+ Limit 6; parcels (4, 12), (3, 8), (3, 8) | Yes. Greedy takes rate 3 for 12 and nothing else fits. The two others earn 16.
@end

@spot py Most points from jobs done one at a time. Which line assumes something unproved?
== code
def most_points(jobs):                      # each job: (start, end, points)
    free_at, total = 0, 0  ~~ nothing is booked yet
    for start, end, points in sorted(jobs, key=lambda j: j[1]):  #!!
        if start >= free_at:  ~~ touching jobs are allowed, so >= is right
            total += points  ~~ an accepted job does add its points
            free_at = end  ~~ the worker is busy until this job ends
    return total
== why
This line makes "earliest end first" the whole method: whatever fits is taken in that order. The exchange argument needed every job to be worth the same. With jobs `(0, 2, 1)` and `(0, 9, 50)` the swap would lose 49 points, and this returns 1.
@end

## Weighted bookings, worked through

Sort by end time anyway, since it gives the DP an order. Let `best[i]` be the most points from the first i jobs. Job i is either left out, giving `best[i-1]`, or done, giving its points plus the best of the jobs that **end by its start**.

Those jobs are a prefix of the sorted list, so `bisect_right(ends, start)` counts them in O(log n).

@viz Greedy against the table
Each bar is a job, with its points written on it.
== draw
from bisect import bisect_right
jobs = sorted([(1, 4, 5), (3, 5, 6), (0, 6, 8), (4, 7, 4), (5, 9, 7)], key=lambda j: j[1])
bars = [(s, e, f"{w} pts") for s, e, w in jobs]
free, got, total = 0, [], 0
for i, (s, e, w) in enumerate(jobs):
    if s >= free:
        got.append(i); free = e; total += w
show(spans(bars, ok=got, bad=[i for i in range(len(jobs)) if i not in got]), vars(greedy_total=total), note=f"Earliest end first ignores the points and collects {total}.")
ends = [e for _, e, _ in jobs]
best = [0] + [""] * len(jobs)
show(spans(bars), array(best, name="best"), note="`best[0] = 0`: no jobs, no points. Jobs are in order of end time.")
for i, (s, e, w) in enumerate(jobs, 1):
    p = bisect_right(ends, s, 0, i - 1)
    take, skip = best[p] + w, best[i - 1]
    if i == 4:
        show(spans(bars, hi=i - 1), array(best, name="best", hi=[i - 1, p]), note="Job 4 runs from 4 to 7. One earlier job ends by time 4.", ask=("Skipping gives best[3]. Taking adds 4 to best[1]. What goes in best[4]?", ["9", "8", "12"]))
    best[i] = max(skip, take)
    show(spans(bars, hi=i - 1, ok=range(p)), array(best, name="best", hi=i), vars(skip=skip, take=f"{best[p]} + {w}"), note=f"{p} job{'s' if p != 1 else ''} end by time {s}. Skipping gives {skip}, taking gives {take}: keep {best[i]}.")
chosen, i = [], len(jobs)
while i:
    s, e, w = jobs[i - 1]
    p = bisect_right(ends, s, 0, i - 1)
    if best[p] + w > best[i - 1]:
        chosen.append(i - 1)
        i = p
    else:
        i -= 1
show(spans(bars, ok=chosen, dim=[i for i in range(len(jobs)) if i not in chosen]), array(best, name="best", ok=len(jobs)), note=f"{best[-1]} points against greedy's {total}, from the jobs 3 to 5 and 5 to 9. Sorting plus n searches is O(n log n).")
@end

@code py Equal pay, then unequal pay
Each job is `(start, end, points)`. Write `most_jobs`, the largest **number** of jobs that don't overlap, and `most_points`, the largest **total points**. Touching is allowed. There can be 100,000 jobs.
== starter
def most_jobs(jobs):
    return 0

def most_points(jobs):
    return 0
== solution
from bisect import bisect_right

def most_jobs(jobs):
    free_at, n = float("-inf"), 0
    for start, end, _ in sorted(jobs, key=lambda j: j[1]):
        if start >= free_at:
            n, free_at = n + 1, end
    return n

def most_points(jobs):
    jobs = sorted(jobs, key=lambda j: j[1])
    ends = [j[1] for j in jobs]
    best = [0]
    for i, (start, end, points) in enumerate(jobs):
        p = bisect_right(ends, start, 0, i)
        best.append(max(best[i], best[p] + points))
    return best[-1]
== tests
J = [(1, 4, 5), (3, 5, 6), (0, 6, 8), (4, 7, 4), (5, 9, 7)]
check("count", most_jobs(J), 2)
check("points", most_points(J), 13)
check("one dear job beats two", most_points([(0, 2, 1), (2, 4, 1), (0, 9, 50)]), 50)
check("touching", most_points([(1, 2, 3), (2, 3, 4)]), 7)
check("none", (most_jobs([]), most_points([])), (0, 0))
big = [(i, i + 2, 1) for i in range(100000)]
check("100,000 jobs", (most_jobs(big), most_points(big)), (50000, 50000))
== wrong
def most_jobs(jobs):
    free_at, n = float("-inf"), 0
    for start, end, _ in sorted(jobs, key=lambda j: j[1]):
        if start >= free_at: n, free_at = n + 1, end
    return n

def most_points(jobs):
    free_at, total = float("-inf"), 0
    for start, end, p in sorted(jobs, key=lambda j: (j[1], -j[2])):
        if start >= free_at: total, free_at = total + p, end
    return total
== hint
The first function is greedy. For the second, sort by end and define `best[i]` over the first i jobs.
== hint
The number of earlier jobs ending by `start` is `bisect_right(ends, start, 0, i)`.
== why
Two nearly identical statements, two methods. The extra arguments `0, i` keep the search among earlier jobs.
@end

@open A walker crosses a row of n squares, each with a score, moving right 1 or 2 squares at a time. She may use the 2-square move **at most k times**. You want the largest total. Define the state, the recurrence, the base case and the cost.
== model
State: best[i][j] is the largest total of a walk that stands on square i having used exactly j long moves. Last choice: a short move from i-1 (j unchanged) or a long move from i-2 (one fewer long move used before). So best[i][j] = score[i] + max(best[i-1][j], best[i-2][j-1]), with missing cells equal to minus infinity. Base: best[0][0] = score[0]. Answer: the largest best[n-1][j] for j from 0 to k. Cost: n times (k+1) states, constant work each, O(nk).
== rubric
- the state includes the number of long moves used, because the future depends on it
- both last moves appear, with the right j
- impossible cells are minus infinity, not 0
- says where the answer is, over all j up to k
- gives O(nk)
@end

@code py Catch a wrong greedy
Write the tester. `fast(items, limit)` and `slow(items, limit)` both take a list of `(weight, pay)` pairs. Try small random inputs and return the first `(items, limit)` where their answers differ, or `None` after 2,000 tries without a difference. Weights and pays are whole numbers of at least 1.
== starter
import random

def find_failure(fast, slow):
    return None
== solution
import random

def find_failure(fast, slow):
    for _ in range(2000):
        n = random.randint(1, 5)
        items = [(random.randint(1, 9), random.randint(1, 9)) for _ in range(n)]
        limit = random.randint(1, 15)
        if fast(list(items), limit) != slow(list(items), limit):
            return items, limit
    return None
== tests
def slow(items, limit):
    best = {0: 0}
    for w, v in items:
        for used, pay in list(best.items()):
            if used + w <= limit:
                best[used + w] = max(best.get(used + w, 0), pay + v)
    return max(best.values())
def greedy(items, limit):
    total = 0
    for w, v in sorted(items, key=lambda p: -p[1] / p[0]):
        if w <= limit:
            limit, total = limit - w, total + v
    return total
r = find_failure(greedy, slow)
check("finds an input where greedy loses", r is not None and greedy(r[0], r[1]) < slow(r[0], r[1]), True)
check("the input is small enough to read", r is not None and len(r[0]) <= 8, True)
check("reports nothing when both agree", find_failure(slow, slow), None)
== wrong
import random

def find_failure(fast, slow):
    items, limit = [(random.randint(1, 9), 1)], 10
    if fast(items, limit) != slow(items, limit):
        return items, limit
    return None
== hint
Make a random list of 1 to 5 pairs and a random limit, call both, compare.
== hint
Pass each function its own copy with `list(items)`, in case one of them sorts in place.
== why
Small inputs are on purpose: they fail often enough and you can work the failing one out by hand. A passing run is strong evidence and never a proof.
@end

@code py The best route with limited jumps
You start on square 0 of a row and must finish on the last. Each move jumps forward 1 to `k` squares. You collect the score of every square you land on, start included, and scores may be negative. Return the largest total. There can be 200,000 squares, and `k` can be as large.
== starter
def best_route(score, k):
    return 0
== solution
from collections import deque

def best_route(score, k):
    best = [score[0]]
    window = deque([0])   # positions, their best values falling
    for i in range(1, len(score)):
        if window[0] < i - k:
            window.popleft()
        best.append(score[i] + best[window[0]])
        while window and best[window[-1]] <= best[i]:
            window.pop()
        window.append(i)
    return best[-1]
== tests
check("jump over the losses", best_route([1, -5, -2, 4, -3, 3], 3), 8)
check("only single steps", best_route([2, -1, -1, 2], 1), 2)
check("one square", best_route([-4], 2), -4)
check("forced to land on a loss", best_route([0, -5, -3, 0], 2), -3)
check("where you land next matters", best_route([0, -1, -9, -9, 10], 2), 1)
check("200,000 squares, long jumps", best_route([-1] * 200000, 100000), -3)
== wrong
def best_route(score, k):
    i, total = 0, score[0]
    while i < len(score) - 1:
        ahead = range(i + 1, min(i + k + 1, len(score)))
        positive = [j for j in ahead if score[j] > 0]
        i = positive[0] if positive else max(ahead, key=lambda j: (score[j], j))
        total += score[i]
    return total
== hint
State: the best total of a route that lands on square i. It's `score[i]` plus the best among the k squares before.
== hint
Taking `max` over those k squares costs O(nk). You've seen how to keep the maximum of a sliding window.
== hint
Keep a deque of positions whose best values fall from front to back. Drop the front when it's out of reach, and drop beaten ones from the back.
== why
The DP says what to compute, and the monotonic deque from the stacks unit computes its `max` in amortised O(1), for O(n) in all. Neither idea is enough alone: greedy gets the wrong total, and the plain table is too slow.
@end

@ask
? In an interview, what if I can't prove my greedy rule?
Say so. Give a try at a counterexample aloud. If you can't find one and can't prove it, a DP you can defend is the safer answer.
? Can a problem be solved by both?
Yes. DP also solves the unweighted bookings. Greedy is shorter and faster there because of the proof.
@end

@card Three checks before trusting a greedy rule? :: An exchange proof, a random test against brute force, and if it breaks, a named DP state.
@card What breaks "earliest end first"? :: Different values per interval. Then use DP over end order with a binary search for the last compatible one.
