---
title: Sliding windows
goal: Keep a summary of a stretch of a list as its two ends move.
min: 30
needs: dsa/two-pointers, dsa/hashing
---
A shop counts its visitors every day and wants the busiest three days in a row. This program works out the first two candidates, but the second total isn't added up from scratch.

@predict py What does this print?
days = [4, 2, 7, 1, 5]
total = sum(days[:3])
print(total)
total = total + days[3] - days[0]
print(total)
== options
13\n10
13\n14
13\n15
== output
13
10
== why
The first total is 4 + 2 + 7. For the next three days, day 3 joins (plus 1) and day 0 leaves (minus 4), so 13 becomes 10. That's 2 + 7 + 1, found with one addition and one subtraction.
@end

## Start with the slow way

A **window** is a stretch of neighbouring items, from position `left` to position `right`, both included. Neighbouring is the word to notice: the items sit next to each other in the list, with no gaps. Problems often call such a stretch **contiguous**.

The slow way to find the busiest `k` days is to add up every window: `sum(days[i:i + k])` for each start `i`. There are about `n` starts and each sum reads `k` numbers, so the cost is O(n × k). With a year of hourly counts and a window of a month, that's millions of additions.

Now look for work done twice. The window starting at 1 and the window starting at 0 share `k - 1` days, and the slow way adds those shared days again. Keeping a total and changing it by what enters and what leaves removes the repeat.

@viz The busiest 3 days
The frame is the window. It keeps its size and slides one day at a time.
== draw
days, k = [4, 2, 7, 1, 5, 9, 3], 3
total = best = sum(days[:k])
show(array(days, window=(0, k - 1)), vars(total=total, best=best), note="Add up the first window once. It's also the best so far.")
for right in range(k, len(days)):
    total += days[right] - days[right - k]
    best = max(best, total)
    show(array(days, window=(right - k + 1, right), hi=right, bad=right - k), vars(total=total, best=best), note=f"Day {right} comes in (+{days[right]}) and day {right - k} drops out (-{days[right - k]}). The other {k - 1} days are already in the total.", **({"ask": ("The window moves one more day. How many numbers do you need to touch to update the total?", ["two: one in, one out", "three: the whole window", "one: only the new day"])} if right == k else {}))
show(array(days), vars(best=best), note=f"The busiest 3 days in a row had {best} visitors.")
@end

@code py Busiest k days
`visits` has one number per day. Return the largest total of any `k` days in a row. `k` is at least 1 and at most `len(visits)`. Read each day a fixed number of times, however big `k` is.
== starter
def busiest(visits, k):
    return max(sum(visits[i:i + k]) for i in range(len(visits) - k + 1))
== solution
def busiest(visits, k):
    total = sum(visits[:k])
    best = total
    for right in range(k, len(visits)):
        total += visits[right] - visits[right - k]
        best = max(best, total)
    return best
== tests
check("example", busiest([1, 5, 2, 8, 1], 2), 10)
check("the whole list", busiest([1, 2, 3], 3), 6)
check("all negative", busiest([-5, -1, -9], 1), -1)
check("the last window can win", busiest([1, 1, 1, 9, 9], 2), 18)
class Counted(list):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return super().__getitem__(i)
busiest(Counted(range(2000)), 500)
check("reads stay under 3 per day when k is large", Counted.reads <= 6000, True)
== wrong
def busiest(visits, k):
    total = 0
    best = 0
    for right in range(len(visits)):
        total += visits[right]
        if right >= k:
            total -= visits[right - k]
        best = max(best, total)
    return best
== hint
Work out the first window's total before the loop. It's also your first `best`.
== hint
When the window's right end is at `right`, the day that falls off the left is at `right - k`.
== why
The cost drops from O(n × k) to O(n), with O(1) extra memory. Starting `best` at the first real total matters: starting at 0 gives the wrong answer when every number is negative, and it also counts windows shorter than `k`.
@end

## When the size isn't fixed

Now the question is different. A playlist is a list of songs, one letter per artist. What's the **longest** stretch that has songs by at most 2 artists?

The slow way tries every pair of ends, about n² / 2 windows. Call a window **valid** when it has at most 2 artists. Here is the fact that lets you skip most pairs: if a window is invalid, making it longer can't repair it, because the extra songs don't remove any artist.

So once the window from `left` to `right` is invalid, `left` can't be the start of any valid window that reaches `right` or beyond. You can throw that start away for good, and move `left` forward.

@rule The two loops for a window that changes size
| You want | For each new `right` | When to record |
|---|---|---|
| the **longest** valid window | add the item, then **while the window is invalid**, remove the item at `left` and move `left` | after the inner loop, when the window is valid |
| the **shortest** valid window | add the item, then **while the window is valid**, record it, remove the item at `left` and move `left` | inside the inner loop, before removing |

This only works if validity is **monotone**, which means it changes in one direction as a window grows:

- Longest: every part of a valid window is valid too.
- Shortest: every window that contains a valid window is valid too.
@end

To check "at most 2 artists" you need a summary of what's inside. A dictionary from artist to number of songs in the window does it: the number of keys is the number of artists. When a count drops to 0, delete the key, or it keeps being counted.

@viz At most 2 artists
The letters are songs, named by artist. Watch the counts change as each end moves.
== code
counts = {}
left = best = 0
for right, artist in enumerate(songs):
    counts[artist] = counts.get(artist, 0) + 1
    while len(counts) > 2:
        gone = songs[left]
        counts[gone] -= 1
        if counts[gone] == 0:
            del counts[gone]
        left += 1
    best = max(best, right - left + 1)
== draw
songs = list("aabacbbc")
counts = {}
left = best = 0
asked = False
def pic(right, **kw):
    return (array(songs, name="songs", window=(left, right), left=left, right=right, **kw), table(counts, name="counts in the window"), vars(best=best))
for right, artist in enumerate(songs):
    counts[artist] = counts.get(artist, 0) + 1
    if len(counts) > 2:
        show(4, *pic(right, bad=right), note=f"Song {right} is by `{artist}`. Now there are {len(counts)} artists inside, so the window is invalid.", **({} if asked else {"ask": ("What has to happen before this window counts?", ["songs leave from the left until one artist has none left", "only the new song is removed again", "the window restarts at the new song"])}))
        asked = True
    else:
        show(4, *pic(right), note=f"Add song {right}, by `{artist}`. The window has {len(counts)} artist{'s' if len(counts) > 1 else ''}, so it's valid.")
    while len(counts) > 2:
        gone = songs[left]
        counts[gone] -= 1
        dead = counts[gone] == 0
        if dead: del counts[gone]
        left += 1
        show(10, *pic(right), note=f"Drop the `{gone}` on the left. " + (f"Its count reached 0, so the key is deleted and {len(counts)} artists remain." if dead else f"There's still another `{gone}` inside, so it's still {len(counts)} artists. Keep going."))
    old = best
    best = max(best, right - left + 1)
    if best > old:
        show(11, *pic(right, ok=range(left, right + 1)), note=f"This valid window has length {right - left + 1}, the longest so far.")
show(11, array(songs, name="songs"), vars(best=best), note=f"The longest stretch with at most 2 artists has {best} songs.")
@end

## Why no answer is missed

The loop never tries most windows, so you should be able to say why the best one isn't among those skipped.

For each `right`, call the smallest `left` that gives a valid window the **first good start**. The longest valid window ending at `right` begins exactly there. When the inner loop stops, `left` is that first good start: it only moved past starts whose window was invalid.

And the next round can begin from the same `left`. A start that was invalid for `right` is still invalid for `right + 1`, because that window contains the invalid one. So the first good start never moves backwards, and the loop checks, for every `right`, the longest window that could be the answer.

The cost follows from the same fact. `right` moves forward `n` times and `left` moves forward at most `n` times in the whole run, so the total is at most `2n` moves. The `while` inside the `for` looks like O(n²), but one turn of it uses up a position that never comes back.

@sim pointers {"mode":"window"}
Find the longest piece with no repeated letter by hand. Grow the window, and shrink it when a letter appears twice.
== why
Here "valid" means no letter twice, and every part of such a piece has no letter twice either. So the left edge only moves forward.
@end

@why Why keep a window instead of checking each stretch
Neighbouring windows differ by one item at each end, so working out each one from nothing repeats nearly all the work. The window trades that for a small summary (a total, a dictionary of counts) that you update in O(1). The price is a condition: you need to be able to **remove** an item from the summary. A total and counts allow that. A plain "largest so far" doesn't, because when the largest leaves you don't know the next one. A later lesson, on monotonic queues, solves that case.
@end

@quiz Which of these can a window of changing size solve? Every list holds whole numbers, and you want the stated stretch. Choose all.
+ Longest stretch with a sum of at most 100, where no number is negative | Yes. Removing items can't raise the sum, so every part of a valid window is valid.
- Longest stretch with a sum of at most 100, where numbers can be negative | A part of a valid window can have a larger sum than the whole, so validity isn't monotone.
+ Shortest stretch that contains both a 3 and a 7 | Yes. A longer window that contains a valid one still has the 3 and the 7.
- Longest stretch whose average is at least 10 | Adding a small number can spoil the average and adding a big one can repair it. Both directions happen.
@end

## Now with any limit

@code py At most k kinds
`beads` is a string, one letter per bead colour. Return the length of the longest stretch that uses at most `k` colours. `k` can be 0.
== starter
def longest_at_most(beads, k):
    counts = {}
    left = 0
    best = 0
    for right, colour in enumerate(beads):
        pass
    return best
== solution
def longest_at_most(beads, k):
    counts = {}
    left = 0
    best = 0
    for right, colour in enumerate(beads):
        counts[colour] = counts.get(colour, 0) + 1
        while len(counts) > k:
            gone = beads[left]
            counts[gone] -= 1
            if counts[gone] == 0:
                del counts[gone]
            left += 1
        best = max(best, right - left + 1)
    return best
== tests
check("two colours", longest_at_most("aabacbbc", 2), 4)
check("one colour", longest_at_most("abbbccd", 1), 3)
check("more room than colours", longest_at_most("abc", 5), 3)
check("no colours allowed", longest_at_most("abc", 0), 0)
check("empty", longest_at_most("", 2), 0)
check("a colour leaves and comes back", longest_at_most("abcacacb", 2), 5)
== wrong
def longest_at_most(beads, k):
    counts = {}
    left = 0
    best = 0
    for right, colour in enumerate(beads):
        counts[colour] = counts.get(colour, 0) + 1
        while len(counts) > k and left <= right:
            counts[beads[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
== wrong
def longest_at_most(beads, k):
    best = left = 0
    for right in range(len(beads)):
        if len(set(beads[left:right + 1])) > k:
            left = right
        best = max(best, right - left + 1)
    return best
== hint
Add the new colour to `counts` first. Then ask whether the window is still valid.
== hint
`while len(counts) > k:` take one from the count of `beads[left]`, delete the key if it hits 0, and move `left`.
== why
A count of 0 that stays in the dictionary is still a key, so `len(counts)` never goes down and the window shrinks until it's empty. Jumping `left` to `right` throws away starts that were still good.
@end

## Counting windows, not only measuring them

Some questions ask **how many** stretches are valid. The first good start gives that too. If `left` is the first good start for `right`, the valid windows ending at `right` start at `left`, `left + 1`, up to `right`. That's `right - left + 1` of them.

Take `7, 7, 9` with at most 1 kind:

| `right` | first good start | valid windows ending here | total so far |
|---|---|---|---|
| 0 | 0 | `7` | 1 |
| 1 | 0 | `7 7`, `7` | 3 |
| 2 | 2 | `9` | 4 |

What about **exactly** `k` kinds? Exactness isn't monotone: a part of a window with exactly 3 kinds can have 2. But "at most" is monotone, and every stretch with at most `k` kinds has either exactly `k` or at most `k - 1`. So

```math
\text{exactly}(k) = \text{atMost}(k) - \text{atMost}(k - 1)
```

@code py Exactly k kinds
Return how many stretches of the list `values` contain exactly `k` different values. `k` is at least 1.
== starter
def exactly_k(values, k):
    def at_most(limit):
        return 0

    return at_most(k)
== solution
def exactly_k(values, k):
    def at_most(limit):
        counts = {}
        left = total = 0
        for right, v in enumerate(values):
            counts[v] = counts.get(v, 0) + 1
            while len(counts) > limit:
                gone = values[left]
                counts[gone] -= 1
                if counts[gone] == 0:
                    del counts[gone]
                left += 1
            total += right - left + 1
        return total

    return at_most(k) - at_most(k - 1)
== tests
check("small", exactly_k([1, 2, 1], 2), 3)
check("one kind", exactly_k([5, 5, 5], 1), 6)
check("too many kinds asked", exactly_k([1, 2], 3), 0)
check("empty", exactly_k([], 1), 0)
def slow(v, k): return sum(len(set(v[i:j])) == k for i in range(len(v)) for j in range(i + 1, len(v) + 1))
xs = [1, 2, 1, 2, 3, 3, 1, 4, 1, 2]
check("agrees with trying every stretch", [exactly_k(xs, k) for k in range(1, 5)], [slow(xs, k) for k in range(1, 5)])
== wrong
def exactly_k(values, k):
    counts = {}
    left = total = 0
    for right, v in enumerate(values):
        counts[v] = counts.get(v, 0) + 1
        while len(counts) > k:
            counts[values[left]] -= 1
            if counts[values[left]] == 0:
                del counts[values[left]]
            left += 1
        if len(counts) == k:
            total += 1
    return total
== hint
Write `at_most(limit)` first: the longest-window loop, but add `right - left + 1` to a total.
== hint
Then the answer is `at_most(k) - at_most(k - 1)`. When `limit` is 0 your loop should count nothing.
== why
The single window in the wrong version finds at most one stretch per `right`. With exactly `k` kinds there can be several good starts for the same end, and one `left` can't mark both where they begin and where they stop. Two "at most" runs can.
@end

## The shortest window that covers something

You need two apples and one bread. Items pass on a belt, and you want the shortest run of the belt that contains all you need. Here "valid" means **covered**, and a longer window stays covered, so this is the shortest-window loop.

Comparing two dictionaries at every step works but costs extra. Keep one number instead, `missing`: how many items you still lack. `need[item]` says how many more of `item` the window wants, and it goes below zero when there are spares.

- An item comes in: if `need[item] > 0`, it was wanted, so `missing` drops by 1. Then subtract 1 from `need[item]`.
- An item leaves: add 1 to `need[item]`. If it's now above 0, you really lack it, so `missing` rises by 1.

@viz Shortest run with a, a and b
`missing` is 0 exactly when the window covers the list.
== draw
belt, wanted = list("xbayaxab"), "aab"
need = {}
for c in wanted: need[c] = need.get(c, 0) + 1
missing, left, best = len(wanted), 0, None
def pic(right, **kw):
    return (array(belt, name="belt", window=(left, right), left=left, right=right, **kw), table(need, name="still wanted"), vars(missing=missing, best="none" if best is None else best[1] - best[0] + 1))
asked = False
for right, c in enumerate(belt):
    wantedit = need.get(c, 0) > 0
    if wantedit: missing -= 1
    need[c] = need.get(c, 0) - 1
    show(*pic(right), note=f"`{c}` comes in. " + ("It was wanted, so `missing` drops." if wantedit else "It wasn't wanted, so `missing` stays. A negative number means a spare."))
    while missing == 0:
        better = best is None or right - left < best[1] - best[0]
        if better: best = (left, right)
        g = belt[left]
        willmiss = need[g] + 1 > 0
        show(*pic(right, ok=range(left, right + 1)), note=("Covered, and it's the shortest so far. " if better else "Covered, but not shorter than the best. ") + "Try dropping the left item.", **({"ask": (f"`{g}` is about to leave. Is the window still covered afterwards?", ["no, that one was needed", "yes, it was spare"] if willmiss else ["yes, it was spare", "no, that one was needed"])} if not asked else {}))
        asked = True
        need[g] += 1
        if need[g] > 0: missing += 1
        left += 1
        show(*pic(right), note=f"`{g}` leaves. " + ("Now one is lacking, so stop shrinking." if missing else "It was spare: still covered."))
show(array(belt, name="belt", ok=range(best[0], best[1] + 1)), vars(shortest=best[1] - best[0] + 1), note="The shortest run that covers the list.")
@end

Why is it right to drop `left` for good after recording? Any later window with the same start reaches further right, so it's longer than the one you recorded. That start can't do better than it already did.

@code py Everything on the shopping list
`belt` is a list of item names in the order they pass. `wanted` is your shopping list, and it may repeat a name. Return the length of the shortest run of the belt that contains everything, repeats included. Return 0 if there's no such run or the list is empty.
== starter
def shortest_cover(belt, wanted):
    need = {}
    for item in wanted:
        need[item] = need.get(item, 0) + 1
    missing = len(wanted)
    return 0
== solution
def shortest_cover(belt, wanted):
    if not wanted:
        return 0
    need = {}
    for item in wanted:
        need[item] = need.get(item, 0) + 1
    missing = len(wanted)
    left = best = 0
    for right, item in enumerate(belt):
        if need.get(item, 0) > 0:
            missing -= 1
        need[item] = need.get(item, 0) - 1
        while missing == 0:
            length = right - left + 1
            if best == 0 or length < best:
                best = length
            gone = belt[left]
            need[gone] += 1
            if need[gone] > 0:
                missing += 1
            left += 1
    return best
== tests
check("two apples and bread", shortest_cover(["jam", "bread", "apple", "tea", "apple", "jam", "apple", "bread"], ["apple", "apple", "bread"]), 4)
check("repeats matter", shortest_cover(["egg", "milk", "milk", "egg"], ["egg", "egg"]), 4)
check("not there", shortest_cover(["egg", "milk"], ["tea"]), 0)
check("not enough of one", shortest_cover(["egg", "milk"], ["egg", "egg"]), 0)
check("empty list", shortest_cover(["egg"], []), 0)
check("spares in front", shortest_cover(["a", "a", "a", "b"], ["a", "b"]), 2)
== wrong
def shortest_cover(belt, wanted):
    need = set(wanted)
    best = 0
    for i in range(len(belt)):
        for j in range(i, len(belt)):
            if need and need <= set(belt[i:j + 1]):
                if best == 0 or j - i + 1 < best:
                    best = j - i + 1
                break
    return best
== wrong
def shortest_cover(belt, wanted):
    need = {}
    for item in wanted:
        need[item] = need.get(item, 0) + 1
    missing = len(wanted)
    left = 0
    for right, item in enumerate(belt):
        if need.get(item, 0) > 0:
            missing -= 1
        need[item] = need.get(item, 0) - 1
        if missing == 0 and wanted:
            return right - left + 1
    return 0
== hint
Use the shortest-window loop: add `belt[right]`, then `while missing == 0` record the length, remove `belt[left]` and move on.
== hint
`missing` only changes when the count crosses what you need: on the way in if `need[item] > 0` before subtracting, on the way out if `need[gone] > 0` after adding.
== why
Each item enters once and leaves at most once, and each step is a few dictionary operations, so the whole thing is O(n + m) for a belt of `n` and a list of `m`. A set forgets how many of each you want.
@end

## Where a window breaks

@predict py The window says 2. What is the true longest length?
nums = [4, 3, -4]
left = total = best = 0
for right in range(len(nums)):
    total += nums[right]
    while total > 5:
        total -= nums[left]
        left += 1
    best = max(best, right - left + 1)
print(best)
print(max(j - i for i in range(3) for j in range(i + 1, 4) if sum(nums[i:j]) <= 5))
== output
2
3
== why
The whole list sums to 3, which is allowed. The window saw `4 + 3 = 7`, threw the 4 away, and never looked back. That was wrong because the `-4` coming later repairs the sum. With negative numbers, an invalid window can become valid by growing, so no start is ever safely dead. The next lesson, on prefix sums, handles sums with negatives.
@end

Before you write a window, say out loud what "valid" means and why it's monotone. If you can't, use something else.

@ask
? How do I tell a longest problem from a shortest one in the code?
Look at what you want to get out of. For longest, the inner loop runs while the window is **bad**, and you record after it. For shortest, it runs while the window is **good**, and you record inside it.
? Can the inner loop be an `if` instead of a `while`?
Not in general. One removal may not be enough, for example when the colour you must get rid of appears three times near the left. Write `while`.
? Why not use a `set` for the window?
A set is enough when nothing may repeat. As soon as an item can be inside twice, removing one copy must leave the other, so you need counts.
@end

@card What must be true for a sliding window to find the longest valid stretch? :: Every part of a valid window is valid too, so a start that became invalid stays invalid and left never moves back.
@card Why is a window with a while inside a for still O(n)? :: left and right only move forward, each at most n times.
@card How many valid windows end at right, when left is the first good start? :: right - left + 1
@card How do you count stretches with exactly k kinds? :: atMost(k) minus atMost(k - 1), because "exactly" isn't monotone and "at most" is.
