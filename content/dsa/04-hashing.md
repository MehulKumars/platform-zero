---
title: Remember what you've seen
goal: Turn "look back through everything" into one lookup.
min: 10
needs: dsa/big-o
---
**When to think of it:** you catch yourself searching for the same kind of thing again and again, or you need to count, group or match.

@sim pointers {"mode":"brute"}
Here's the slow way first. Find two numbers that add up to the target by checking pairs. Count your steps.
== why
You compared nearly every pair. But at each number you know *exactly* what you're looking for: the target minus this one. So don't search. Remember.
@end

@code py Two that add up
Return the positions of two different items that add up to `target`, smaller position first, or `None`. Walk through the list once.
== starter
def pair_sum(xs, target):
    seen = {}   # value -> position
    for i, x in enumerate(xs):
        pass
    return None
== solution
def pair_sum(xs, target):
    seen = {}
    for i, x in enumerate(xs):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return None
== tests
check("simple", pair_sum([4, 7, 1, 6], 10), [0, 3])
check("same value twice", pair_sum([5, 5], 10), [0, 1])
check("doesn't use one item twice", pair_sum([5, 1], 10), None)
check("negatives", pair_sum([-3, 8, 4], 1), [0, 2])
== wrong
def pair_sum(xs, target):
    seen = {x: i for i, x in enumerate(xs)}
    for i, x in enumerate(xs):
        if target - x in seen:
            return sorted([i, seen[target - x]])
    return None
== hint
For each `x`, which number would complete the pair? Have you already passed it?
== hint
Look **before** you store `x`. Otherwise 5 pairs with itself to make 10.
== why
From O(n²) to O(n) by remembering. Say it out loud in an interview: "I'll trade memory for time."
@end

The other half of this pattern is choosing a good **key**. Two things belong together when they share a key, so ask: *what stays the same between them?*

@quiz You're grouping words that are anagrams, like "tea" and "eat". What's a good key?
- The word's length | "tea" and "dog" have the same length.
+ Its letters in sorted order | Right: both become "aet". Counting the 26 letters works too, and avoids sorting.
- Its first letter | "tea" and "eat" differ there.

@end

@quiz When does this pattern **not** fit?
+ When you need the closest value rather than an exact one | Right. Hashing destroys order. Think sorting, binary search or a heap.
- When there are duplicates | Counts handle those.
- When values are negative | Any number can be a key.

@end

@ask
? Isn't a dictionary lookup O(n) in the worst case?
In theory, if every key lands in one bucket. In practice, treat it as O(1) and mention it if asked.
? Set or dictionary?
A set if you only need "have I seen it?". A dictionary if you need something about it: its position, its count or its group.
@end

@card You're repeatedly searching for a matching item. Which idea? :: Remember what you've seen in a dictionary or set, and look up what you need.
@card How do you choose a key for grouping? :: Ask what stays the same between things that belong together.
