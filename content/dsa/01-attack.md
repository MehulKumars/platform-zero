---
title: How to attack a problem
goal: Turn a paragraph of story into inputs, outputs, limits and a first plan.
min: 26
needs: py/functions, py/lists, py/loops
---
A café owner sends you this: "I have the till counts for a day, one number per hour. Tell me the busiest neighbouring hours." Before you write anything, try the first question.

@quiz Which questions, if the owner answered them differently, would change your code?
+ Do you want the total, or which hours they were? | One returns a number like 16. The other returns positions, and you have to remember where the best one started.
+ If two stretches tie, which one do you want? | "The first" and "the last" differ by one character in a comparison, `>` or `>=`. It matters as soon as you return positions.
+ How many hours is a stretch: always two? | "Always two" is a fixed sum of two numbers. "Any length I type in" needs a loop or something cleverer.
- What is the café called? | Nothing in the code depends on it.
@end

The story didn't answer any of those. Most statements written by people leave gaps like that, and code written over a gap solves the wrong problem.

## Six steps, in the same order every time

@rule How to attack a problem
1. **Restate it.** Name each input and its type, name the output and its type, say what happens on a tie and on empty input.
2. **Read the limits.** How large can each input get? That decides which kinds of solution are fast enough.
3. **Solve a small example by hand,** and write down what you did.
4. **Write the brute force:** the most direct correct method, and its cost.
5. **Look for waste.** Is the same work done twice? Are you checking candidates that can't win?
6. **Test the edges:** empty, one item, all equal, negatives, the largest size.
@end

A **brute force** is a solution that tries every possibility without being clever. You write it, or at least say it, even when you expect to find something better, because the better idea usually comes from watching what the brute force repeats.

Here are the first three steps on the café problem. The owner has now said: stretches are `k` hours long, return the total, and return `None` if the day has fewer than `k` hours.

@walk text The café problem, before any code
== step
| input = a list of whole numbers (0 or more), and k (1 or more)
| output = one whole number, or None
**Restate.** Because the output is a total, a tie doesn't matter: two stretches with 16 customers both give 16. An empty list has fewer than `k` hours, so it gives `None`.
== step
| hours = 4, 9, 2, 7, 6
| k = 2
**Pick a small example.** Five numbers are enough to see what happens and few enough to do in your head.
== step
| row Stretch totals: 13 | 11 | 9 | 13
| ask: Five hours, stretches of 2. How many stretches are there? :: 4 | 5 | 10
**Solve by hand.** You added 4 and 9, then 9 and 2, then 2 and 7, then 7 and 6. A stretch can start at any position that still has `k` items from there on, so there are `n - k + 1` of them, where `n` is the length of the list.
== step
| answer = 13
**Write down what you did:** "Add up each stretch, keep the biggest total." That sentence is the brute force.
@end

## The brute force, and what it repeats

With `k = 2` there's nothing to improve: each stretch is one addition. Now the owner asks for stretches of 3, and next week maybe 1,000 readings of a minute-by-minute counter. Watch what `sum` does when the stretches get longer.

@viz The same numbers added again and again, then not
The first half is the brute force. The second half reuses the total it already has.
== code
def busiest_slow(a, k):
    best = None
    for i in range(len(a) - k + 1):
        total = sum(a[i:i + k])
        if best is None or total > best:
            best = total
    return best

def busiest_fast(a, k):
    if len(a) < k:
        return None
    total = sum(a[:k])
    best = total
    for i in range(k, len(a)):
        total = total + a[i] - a[i - k]
        best = max(best, total)
    return best
== draw
a, k = [4, 9, 2, 7, 6, 1, 8], 3
best, used = None, 0
for i in range(len(a) - k + 1):
    total = sum(a[i:i + k]); used += k
    best = total if best is None or total > best else best
    extra = {}
    if i == 0:
        extra = dict(ask=("The next stretch starts one place later. How many of these three numbers are in it too?", ["two of them", "none of them", "all three"]))
    note = f"Slow: add up positions {i} to {i + k - 1} from nothing." + ("" if i == 0 else f" {a[i]} and {a[i + 1]} were added a moment ago, and we add them again.")
    show(4, array(a, window=(i, i + k - 1), hi=range(i, i + k)), vars(total=total, best=best, numbers_read=used), note=note, **extra)
total = sum(a[:k]); best = total; used = k
show(12, array(a, window=(0, k - 1), hi=range(k)), vars(total=total, best=best, numbers_read=used), note="Fast: the first stretch has to be added in full. There's nothing to reuse yet.")
for i in range(k, len(a)):
    old = total
    if i == k + 1:
        show(13, array(a, window=(i - k, i - 1), bad=i - k, hi=i), vars(total=old, best=best, numbers_read=used), note=f"{a[i - k]} is about to leave on the left and {a[i]} to arrive on the right.", ask=(f"The total is {old}. The window drops {a[i - k]} and gains {a[i]}. What's the new total?", [str(old + a[i] - a[i - k]), str(old + a[i]), str(old - a[i - k])]))
    total = total + a[i] - a[i - k]; used += 2
    best = max(best, total)
    show(14, array(a, window=(i - k + 1, i), hi=i, dim=i - k), vars(total=total, best=best, numbers_read=used), note=f"`{old} + {a[i]} - {a[i - k]} = {total}`. The two numbers in the middle are already inside `total`, so they aren't touched.")
show(16, array(a), vars(best=best, numbers_read=used), note=f"Both give {best}. The slow one read {(len(a) - k + 1) * k} numbers and the fast one {used}. The slow count grows with `k`. The fast one reads each item at most twice, once arriving and once leaving, whatever `k` is.")
@end

Why is the fast version still correct? Before the loop, `total` is the sum of the first window. Each round removes exactly the item that left and adds exactly the item that arrived, so afterwards `total` is again the sum of the current window. A statement like that, true before the loop and kept true by every round, is called an **invariant**. Since every window gets visited and its true sum is compared with `best`, the answer can't be missed.

## Limits tell you how clever to be

Should you have bothered? With `n = 24` hours, the brute force does under 200 additions, finished before you can blink. With `n = 10,000,000` readings and `k = 5,000,000`, it does about 25,000,000,000,000 additions. The code is the same and only the limit changed, so read limits before you choose a method.

A compiled language such as C++ (translated into machine code before it runs) does very roughly \(10^8\) simple steps in a second (100 million). Python manages something like a tenth of that. These are rough guides, and they're enough to rule methods in or out.

| The largest `n` | Fast enough | What that usually looks like |
|---|---|---|
| 20 | \(2^n\) | try every subset, meaning every possible selection of the items (about a million for 20) |
| 500 | \(n^3\) | every triple (C++ is comfortable, Python is slow) |
| 5,000 | \(n^2\) | every pair |
| 1,000,000 | \(n\) or \(n \log n\) | one pass, or sort then one pass |
| \(10^{18}\) | \(\log n\) or a formula | halve the range each step, or do the maths |

`n²` means about `n × n` steps. `log n` is the number of times you can halve `n` before reaching 1, about 20 for a million. The next lesson shows how to count these from code.

@sort What's the slowest kind of method each limit still allows?
== buckets
Every subset (2ⁿ)
Every pair or triple (n² or n³)
One pass or a sort (n or n log n)
Halving or a formula (log n or less)
== items
1 Choose which of 18 errands to do today | 2¹⁸ is about 260,000 subsets. Trying them all is fine.
2 Find the closest two of 3,000 delivery addresses | 3,000 × 3,000 is 9 million pairs. That fits.
3 Find the two closest values among 800,000 sensor readings | Every pair is 640 billion. Sort, then compare neighbours.
4 Find the largest square number not above 10¹⁸ | You can't even count to 10¹⁸. Halve the range of candidates, or use a square root.
2 Pick the best three players from a club of 200 | 200³ is 8 million triples.
3 Count repeated words in a book of 1,000,000 words | One pass with a dictionary.
== why
The same question can need a different method at a different size. "Closest two" is a pair loop at 3,000 and a sort at 800,000.
@end

@why Why limits are part of the problem
A statement without limits doesn't say what counts as a solution. Returning the right number after three days isn't useful to the café. So the person setting a problem chooses limits that let good methods finish and stop weak ones, and you can read their choice backwards: `n ≤ 20` is a strong hint that trying every subset is expected.

The brute force has a second job. It's short and hard to get wrong, so you can run it beside your clever version on small inputs and compare. The hidden tests of the practice problems on this site are built that way.
@end

## Write the slow one yourself

@code py Two tickets within budget
A festival shop wants to suggest two tickets. Write `best_two(prices, budget)`: the largest total of two **different** tickets that doesn't go over `budget`, or `None` if no two tickets fit. Two tickets may have the same price. There are at most 200 tickets, so trying every pair is the right answer here.
== starter
def best_two(prices, budget):
    best = None
    return best
== solution
def best_two(prices, budget):
    best = None
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            total = prices[i] + prices[j]
            if total <= budget and (best is None or total > best):
                best = total
    return best
== tests
check("picks the largest total that fits", best_two([30, 45, 10, 25], 60), 55)
check("exactly the budget counts", best_two([20, 40, 15], 60), 60)
check("one ticket can't be used twice", best_two([30, 5], 60), 35)
check("two tickets of the same price", best_two([30, 30], 60), 60)
check("nothing fits", best_two([50, 70], 60), None)
check("fewer than two tickets", best_two([10], 60), None)
check("no tickets", best_two([], 60), None)
== wrong
def best_two(prices, budget):
    best = None
    for a in prices:
        for b in prices:
            if a + b <= budget and (best is None or a + b > best):
                best = a + b
    return best
== wrong
def best_two(prices, budget):
    best = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            total = prices[i] + prices[j]
            if total <= budget and total > best:
                best = total
    return best
== hint
Two loops over positions. If the second starts at `i + 1`, a ticket never pairs with itself and no pair is tried twice.
== hint
Start with `best = None`. A total replaces it if it fits, and either `best` is still `None` or the total is bigger.
== why
Looping over positions, not values, is what keeps "two different tickets" apart from "two different prices". Starting `best` at `None` lets "nothing fits" stay different from a total of 0.
@end

## The edges

The example in a statement is usually the friendliest input there is. Code that passes it can still fall over on an **edge case**: an input at the limit of what's allowed, such as an empty list.

@predict py What happens?
def loudest(readings):
    best = readings[0]
    for r in readings:
        if r > best:
            best = r
    return best

print(loudest([]))
== options
None
0
IndexError: list index out of range
== output
IndexError: list index out of range
== why
`readings[0]` asks for a first item before the loop has checked there is one. With `[3, 8, 5]` this function answers 8 and looks finished. The loop itself would have been harmless on an empty list. Decide what empty input should give (that's step 1), and handle it on the first line.
@end

@spot py This should return the best change over any `k` days of a shop's balance. Each number is one day's change and can be negative. Which line is wrong?
== code
def best_run(changes, k):
    if len(changes) < k:  ~~ too few days, so there's no stretch to report
        return None
    total = sum(changes[:k])  ~~ the first window has to be added in full
    best = 0  #!!
    for i in range(k, len(changes)):  ~~ starts at the first position not yet in the window
        total += changes[i] - changes[i - k]
        best = max(best, total)
    return best
== why
`best = 0` claims that a stretch with total 0 exists. If every stretch loses money, the function answers 0, which no stretch has. It also never compares the first window. `best = total` fixes both. This bug passes every test made of positive numbers, which is why "negatives" is on the edge list.
@end

@open A manager writes: "Given the room bookings, find the clashes." Restate this as a problem you could code. Then list the edge cases you'd test.
== model
Input: a list of bookings, each with a room name, a start time and an end time (minutes after midnight, start before end). Output: a list of pairs of bookings that are in the same room and overlap in time, each pair once. A booking that ends at 10:00 doesn't clash with one that starts at 10:00 (ask to confirm this). With no bookings, or one, the output is an empty list.

Edge cases: no bookings; one booking; two that only touch at the ends; two that are identical; one completely inside another; the same times in different rooms; three that all overlap, which is three pairs; the largest number of bookings.

Questions to send back: does "clash" include touching? Do you want the pairs, or a yes or no? How many bookings can there be?
== rubric
- Says what one booking contains and what type the times are
- Says exactly what is returned (pairs, a count, or yes and no)
- Decides, or asks, whether touching end to start is a clash
- Includes empty input and a booking inside another
- Asks how many bookings there can be
@end

## Words that hint, and how far to trust them

Some words in a statement point towards a method: **contiguous** (a moving window), **sorted** (halving, or two positions moving), **smallest X that works** (search over the answers), **next greater** (a stack), **all ways** (try and undo), **fewest steps** (search level by level). Later lessons teach each one. A hint is a reason to check an idea, and you still have to show the idea fits.

@quiz "The list of prices is sorted. Return the total of all of them." What does "sorted" tell you to do?
- Use binary search, since the list is sorted | Binary search finds one place by skipping most items. A total depends on every item, so none can be skipped.
+ Nothing: add them all up | Right. Every price changes the answer, so you have to read all `n`, in any order.
- Add from both ends towards the middle | It gives the right total, but it reads the same `n` items with more code.
@end

Random testing is how you check a clever idea. You generate many small random inputs, run both the brute force and the clever version on each, and stop at the first disagreement. Small inputs with a small range of values work best, because they produce ties, negatives and empty lists often, and the failing input is short enough to debug by hand.

@code py Catch the clever one out
Write `find_failure(slow, fast)`. Both take a list of whole numbers. `slow` is a correct brute force and `fast` may have a bug. Return a list on which they give different results, or `None` if thousands of random tries find none.

The task the two functions solve: the largest total of two neighbours, or `None` for a list shorter than 2. You don't see `fast`, so your inputs need variety. `random.randint(a, b)` gives a whole number from `a` to `b`, both included.
== starter
import random

def find_failure(slow, fast):
    return None
== solution
import random

def find_failure(slow, fast):
    for _ in range(3000):
        xs = [random.randint(-5, 5) for _ in range(random.randint(0, 6))]
        if slow(xs) != fast(xs):
            return xs
    return None
== tests
import random
random.seed(3)
def good(xs): return max((xs[i] + xs[i + 1] for i in range(len(xs) - 1)), default=None)
def starts_at_zero(xs):
    best = 0 if len(xs) > 1 else None
    for a, b in zip(xs, xs[1:]): best = max(best, a + b)
    return best
def skips_last(xs):
    return max((xs[i] + xs[i + 1] for i in range(len(xs) - 2)), default=None) if len(xs) != 2 else xs[0] + xs[1]
def every_other(xs):
    return max((xs[i] + xs[i + 1] for i in range(0, len(xs) - 1, 2)), default=None)
def also_right(xs):
    return max((a + b for a, b in zip(xs, xs[1:])), default=None)
def caught(bad):
    xs = find_failure(good, bad)
    return isinstance(xs, list) and good(xs) != bad(xs)
check("catches a version that starts its best at 0", caught(starts_at_zero), True)
check("catches a version that misses the last pair", caught(skips_last), True)
check("catches a version that only tries every other pair", caught(every_other), True)
check("says None when the two always agree", find_failure(good, also_right), None)
== wrong
def find_failure(slow, fast):
    for xs in ([1, 2, 3], [4, 9, 2, 7], [5, 5, 5]):
        if slow(xs) != fast(xs):
            return xs
    return None
== wrong
import random

def find_failure(slow, fast):
    for _ in range(3000):
        xs = [random.randint(1, 100) for _ in range(random.randint(2, 6))]
        if slow(xs) != fast(xs):
            return xs
    return None
== hint
Build one random list: first pick its length, then fill it. Let the length be 0 sometimes.
== hint
Put that in a loop of a few thousand rounds. In each round, compare `slow(xs)` with `fast(xs)` and return `xs` as soon as they differ.
== hint
Include negative values: something like `randint(-5, 5)` with a length of `randint(0, 6)`.
== why
Hand-picked lists test what you already thought of. Random ones don't share your blind spots. The second wrong version never makes a negative number, so a `best = 0` bug is invisible to it: the range of your random values is a choice about what you can catch.
@end

@deep Why the guide is only rough
"100 million steps a second" assumes each step is small: an addition, a comparison, reading one list item. A step that builds a new list or string costs much more. In Python, work done inside a built-in such as `sum` or `sorted` runs as compiled code and is often many times faster than the same loop written by you. When an estimate lands near the edge, say within ten times either way, measure it.
@end

@ask
? Do I have to write the brute force in an interview?
Say it, with its cost, in a sentence or two. Write it only if you can't find anything better, or if the interviewer asks. A working slow answer beats an unfinished clever one.
? What if the statement gives no limits?
Ask. "How large can the list get?" is a normal question, and the answer tells you what the other person considers a solution.
? What if I can't find the waste?
Go back to step 3 with a bigger example and write down every operation you do by hand. You often skip work without noticing, and that skip is the idea.
@end

@card Name the six steps for attacking a problem. :: Restate, read the limits, solve a small example by hand, write the brute force, look for waste, test the edges.
@card n can be up to 5,000. Which method is usually still fast enough? :: About n² steps, such as checking every pair.
@card How do you find an input that breaks a clever solution? :: Run it and a brute force on many small random inputs until they disagree.
