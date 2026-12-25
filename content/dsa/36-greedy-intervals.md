---
title: Greedy and intervals
goal: Know when the obvious local choice is provably right.
min: 11
needs: dsa/dynamic-programming
---
A greedy algorithm takes what looks best right now and never looks back. It's fast and simple, and often wrong. The skill is **telling which**.

@quiz You want to attend as many talks as possible, one at a time. Which rule is always right?
- Take the shortest talk first | A short talk in the middle can block two others.
- Take the one that starts first | It might last all day.
+ Take the one that **ends** first | Right. Whatever the best plan's first talk is, swapping it for the one that ends earliest never hurts. That's an exchange argument.

@end

@code py Most talks
Each talk is `[start, end]`. Return the largest number you can attend without overlap. One may start exactly when another ends.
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
check("a short one in the middle", most_talks([[1, 5], [4, 7], [6, 10]]), 2)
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
@end

@code py Merge overlapping bookings
Combine intervals that overlap or touch, and return them in order.
== starter
def merge(intervals):
    out = []
    for start, end in sorted(intervals):
        out.append([start, end])
    return out
== solution
def merge(intervals):
    out = []
    for start, end in sorted(intervals):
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
def merge(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]: out[-1][1] = end
        else: out.append([start, end])
    return out
== hint
After sorting by start, an interval can only overlap the **last** one in your result.
== hint
Careful when one lies inside another: the end doesn't shrink. Use `max`.
@end

@quiz How do you convince someone that a greedy choice is right?
- It passes the examples | The examples were chosen before anyone thought of your bug.
+ Show that any best solution can be changed to include your choice without getting worse | Right. If you can't, look for a small counterexample, and if you find one, use DP.
- It's faster | Fast and wrong is still wrong.

@end

@ask
? How do I find a counterexample?
Write a brute force and compare on thousands of tiny random inputs. Every problem on this site is checked that way.
? Where is greedy used for real?
Huffman compression, Dijkstra, scheduling, and caches that throw out the least recently used item.
@end

@card Most non-overlapping intervals: sort by what? :: By end time. Finishing earliest leaves the most room for the rest.
@card How do you prove a greedy choice? :: The exchange argument: swap your choice into any best solution and show it's no worse.
