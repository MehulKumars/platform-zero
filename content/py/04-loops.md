---
title: Loops
goal: Repeat work over a collection or until something changes, without going one step too far.
min: 10
---
@predict py
for n in range(1, 4):
    print(n * n)
== options
1\n4\n9
1\n4\n9\n16
0\n1\n4\n9
== output
1
4
9
== why
`range(1, 4)` starts at 1 and stops **before** 4. That feels odd at first, but it means `range(0, n)` runs exactly `n` times.
@end

`for` walks through anything that holds items: numbers, text, lists, files. Python gives you the items themselves, so you rarely need positions.

```py
for city in ["Pune", "Delhi", "Kochi"]:
    print(city)

for i, city in enumerate(["Pune", "Delhi"], start=1):
    print(i, city)          # when you do want the position
```

`while` repeats until a condition stops being true. Use it when you can't know in advance how many rounds you need.

Most loops follow one shape: **start with an empty answer, update it each round, use it after the loop.**

@code py Longest streak
`days` is a list of `True` and `False`, one per day, saying whether you practised. Return the length of the longest run of `True`.
== starter
def longest_streak(days):
    best = 0
    current = 0
    # walk through the days, updating both
    return best
== solution
def longest_streak(days):
    best = 0
    current = 0
    for done in days:
        if done:
            current += 1
            best = max(best, current)
        else:
            current = 0
    return best
== tests
check("a streak in the middle", longest_streak([False, True, True, False, True]), 2)
check("a streak that reaches the end", longest_streak([True, False, True, True, True]), 3)
check("no days at all", longest_streak([]), 0)
check("never practised", longest_streak([False, False]), 0)
== wrong
def longest_streak(days):
    best = 0
    current = 0
    for done in days:
        if done:
            current += 1
        else:
            best = max(best, current)
            current = 0
    return best
== hint
On a `True` day the current run grows by one. On a `False` day it goes back to zero.
== hint
Update `best` every time `current` grows. If you only do it when a run ends, you'll miss a run that reaches the last day.
== why
"Best so far" plus "current run" is a pattern you'll meet again on the Patterns line, where it's called a sliding window.
@end

@predict py
n = 20
steps = 0
while n > 1:
    n = n // 2
    steps += 1
print(steps)
== output
4
== why
20, 10, 5, 2, 1: four halvings. Halving reaches 1 surprisingly fast. A million takes only about 20 steps, which is why binary search is so quick.
@end

`break` leaves a loop at once, and `continue` skips to the next round.

@code py First repeat
Return the first word that appears for a second time, or `None` if none does. For `["a", "b", "a", "b"]` the answer is `"a"`.
== starter
def first_repeat(words):
    seen = []
    pass
== solution
def first_repeat(words):
    seen = set()
    for w in words:
        if w in seen:
            return w
        seen.add(w)
    return None
== tests
check("a comes back first", first_repeat(["a", "b", "a", "b"]), "a")
check("b comes back before a", first_repeat(["a", "b", "b", "a"]), "b")
check("no repeats", first_repeat(["x", "y"]), None)
check("empty", first_repeat([]), None)
== wrong
def first_repeat(words):
    for w in words:
        if words.count(w) > 1:
            return w
    return None
== hint
Keep the words you've already seen. For each word, ask: have I seen this one?
== hint
Check before you add it, or every word will look like a repeat.
== why
`return` inside a loop stops the whole function. Counting each word (`words.count`) gives a different answer: the first word that *has* a repeat, not the first repeat you meet.
@end

@ask
? My loop never stops. What do I do?
Press Stop above the editor. Then check the condition: something inside the loop has to move it towards false every round.
? Can I change a list while looping over it?
Don't remove items from a list you're walking through, because items shift and get skipped. Build a new list instead.
? Is there a loop that runs at least once?
There's no `do while` in Python. Write `while True:` and `break` when you're done.
@end

@card How many times does <code>for i in range(2, 7)</code> run? :: Five: 2, 3, 4, 5, 6. The end is left out, so the count is end minus start.
