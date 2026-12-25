---
title: Sliding window
goal: Find the best stretch of a list without starting over at each position.
min: 11
needs: dsa/two-pointers
---
**When to think of it:** the question asks for the longest, shortest or best **contiguous** piece: a substring, a run of days.

The slow way restarts at every position. But neighbouring windows overlap almost entirely, so update instead: add what comes in on the right, and remove what drops out on the left.

@code py Busiest week
`visits` has one number per day. Return the largest total of any `k` days in a row. Do it in one pass.
== starter
def busiest(visits, k):
    return max(sum(visits[i:i + k]) for i in range(len(visits) - k + 1))
== solution
def busiest(visits, k):
    total = best = sum(visits[:k])
    for i in range(k, len(visits)):
        total += visits[i] - visits[i - k]
        best = max(best, total)
    return best
== tests
check("example", busiest([1, 5, 2, 8, 1], 2), 10)
check("whole list", busiest([1, 2, 3], 3), 6)
check("negatives", busiest([-5, -1, -9], 1), -1)
check("one pass: no summing inside a loop", src.count("sum(") <= 1 and "for i in range(len(visits)" not in src, True)
== hint
Work out the first window's total. For the next one, add the new day and subtract the day that left.
== why
From O(n × k) to O(n). With k = 1,000 that's a thousand times less work.
@end

The harder kind has a **flexible** size: grow on the right, and shrink from the left while the window breaks a rule.

@sim pointers {"mode":"window"}
Find the longest piece with no repeated letter. Grow the window, and shrink it when a letter appears twice.
== why
The left edge never moves back. So each letter enters once and leaves once: 2n steps at most, although it looks like a loop inside a loop.
@end

@code py Longest without repeats
Return the length of the longest stretch of `s` in which no letter appears twice.
== starter
def longest_unique(s):
    left = 0
    best = 0
    inside = set()
    for right, c in enumerate(s):
        pass
    return best
== solution
def longest_unique(s):
    left = 0
    best = 0
    inside = set()
    for right, c in enumerate(s):
        while c in inside:
            inside.remove(s[left])
            left += 1
        inside.add(c)
        best = max(best, right - left + 1)
    return best
== tests
check("example", longest_unique("abcabcbb"), 3)
check("all the same", longest_unique("aaaa"), 1)
check("repeat further back", longest_unique("abba"), 2)
check("empty", longest_unique(""), 0)
check("dvdf", longest_unique("dvdf"), 3)
== wrong
def longest_unique(s):
    best = 0
    inside = set()
    for c in s:
        if c in inside:
            inside = set()
        inside.add(c)
        best = max(best, len(inside))
    return best
== hint
Before adding `c`, remove letters from the left until `c` is no longer inside.
== hint
The window's length is `right - left + 1`.
== why
Clearing everything on a repeat is wrong: in "dvdf", after the second `d` you can keep the `v`.
@end

@quiz Shortest stretch with a sum of at least 10, but the list may contain **negative** numbers. Does the window work?
- Yes, the same way | With negatives, growing the window can make the sum smaller, so you can't tell when to shrink.
+ No, the rule for shrinking breaks | Right. A window needs growing and shrinking to have predictable effects. Use prefix sums here.

@end

@ask
? How do I know when to shrink?
Say the rule in words: "the window is valid when…". Shrink while it isn't (for longest), or while it still is (for shortest).
? What's a prefix sum?
A list of running totals. The sum of any stretch is one subtraction: `P[right] - P[left]`.
@end

@card "Longest contiguous stretch such that…" Which pattern? :: Sliding window: grow on the right, shrink from the left while the rule is broken.
@card Why is a flexible window O(n) and not O(n²)? :: Each item enters once and leaves once, because the left edge never goes back.
