---
title: The badge used twice
pattern: Hashing
level: 1
core: yes
lesson: dsa/hashing
sig: twice_within(badges:int[], k:int)->bool
time: O(n)
space: O(n)
decoys: O(n²), O(n · k), O(n log n)
limits: 0 to 50,000 swipes; 0 ≤ k ≤ 50,000
---
A door reader records the badge number of every swipe, in order. Security suspects that a badge is being passed back to a colleague outside. Return `true` if the same badge number appears twice at positions that differ by at most `k`, and `false` otherwise. Positions count swipes, so two swipes in a row differ by 1. With `k = 0`, or with no swipes, the answer is `false`.
== cases
[17, 4, 17, 9], 2 => true
[17, 4, 9, 17], 2 => false
[], 3 => false
[5, 5], 0 => false
[5, 5], 1 => true
[1, 2, 3, 1, 3], 2 => true
[8, 1, 2, 8], 3 => true
== notes
Badge 17 is at positions 0 and 2, which differ by 2.
Badge 17 is at positions 0 and 3, which differ by 3, more than 2.
Nobody swiped.
== hint
You're standing at one swipe. Which earlier swipe of the same badge has the best chance of being close enough?
== hint
Only the most recent earlier swipe of a badge matters. Any older one is even farther away.
== hint
Keep a dictionary from badge number to the position of its latest swipe. Check the distance, then update it.
== solution
def twice_within(badges, k):
    last = {}
    for i, badge in enumerate(badges):
        if badge in last and i - last[badge] <= k:
            return True
        last[badge] = i
    return False
== brute
def twice_within(badges, k):
    return any(len(set(badges[i:i + k + 1])) < len(badges[i:i + k + 1]) for i in range(len(badges)))
== gen
def gen(rng, n):
    return [[rng.randint(1, 6) for _ in range(rng.randint(0, n + 4))], rng.randint(0, 6)]
def big(rng):
    badges = list(range(40000))
    rng.shuffle(badges)
    return [badges, 40000]
== slow
def twice_within(badges, k):
    for i in range(len(badges)):
        for j in range(max(0, i - k), i):
            if badges[i] == badges[j]:
                return True
    return False
== wrong
def twice_within(badges, k):
    first = {}
    for i, badge in enumerate(badges):
        if badge in first and i - first[badge] <= k:
            return True
        first.setdefault(badge, i)
    return False
== wrong
def twice_within(badges, k):
    return len(set(badges)) < len(badges)
== approach
The first solution most people write compares each swipe with the `k` swipes before it. Neighbouring swipes look at almost the same stretch of the log, so the same numbers are read over and over. With a large `k` that's close to O(n²).

At swipe `i`, you only care whether this badge appeared at position `i - k` or later. If it appeared several times before, the latest of those is the closest. If even the latest one is too far back, every older one is too. So one remembered position per badge is enough.

1. Start with an empty dictionary from badge to position.
2. For each swipe, look the badge up.
3. If it's there and `i - last[badge]` is at most `k`, return `true`.
4. Otherwise store `i` for this badge, replacing any older position.
5. If the log ends, return `false`.

No close pair can be missed: every close pair has a later swipe, and when you stand on it the dictionary holds a swipe at least as close as the other one.

Each swipe needs one lookup and one store, both constant on average, so the time is O(n). The dictionary holds at most one entry per different badge: O(n) space.
== pitfalls
Keeping the first position of each badge measures from the wrong swipe. In `[7, 2, 3, 7, 7]` with `k = 1` the last two swipes are neighbours, but both are far from position 0.

Checking only for any repeat ignores `k`: `[17, 4, 9, 17]` with `k = 2` is `false`.

Using `<` in place of `<=` misses a distance of exactly `k`, as in `[5, 5]` with `k = 1`.
== follow
Can you keep the extra space at O(k)?
Keep a set of the badges in the last `k` swipes. Before adding swipe `i`, test whether its badge is in the set. After adding it, remove `badges[i - k]`, which has become too old, so the set never holds more than `k` badges.
== follow
The log has times instead of positions, and "close" means within 60 seconds. What changes?
Store the latest time of each badge and compare the time difference with 60. The argument is the same, as long as the swipes arrive in time order.
== draw
badges = [17, 4, 9, 17, 4, 8, 4]
k = 2
last = {}
show(2, array(badges), table(last, name="last"), vars(k=k), note="`last` will hold the latest position of every badge. A repeat counts only if it's at most 2 swipes later.")
for i, badge in enumerate(badges):
    seen = badge in last
    close = seen and i - last[badge] <= k
    text = f"Swipe {i} is badge {badge}. " + (f"It was last at position {last[badge]}, a distance of {i - last[badge]}." if seen else "It hasn't been seen.")
    show(4, array(badges, hi=[i] + ([last[badge]] if seen else []), i=i), table(last, name="last", hi=badge if seen else None), vars(k=k), note=text, ask=("Is this close enough?", ["no, keep going", "yes, stop here"]) if i == 3 else ("Is this close enough?", ["yes, stop here", "no, keep going"]) if seen and close else None)
    if close:
        show(5, array(badges, ok=[last[badge], i]), table(last, name="last", hi=badge), vars(k=k), note=f"The distance is at most {k}, so the answer is true. The rest of the log doesn't matter.")
        break
    last[badge] = i
    show(6, array(badges, hi=i, i=i), table(last, name="last", hi=badge), vars(k=k), note=f"Store position {i} for badge {badge}. " + ("The older position is farther from every later swipe, so it can go." if seen else "A later swipe of it will be measured from here."))
