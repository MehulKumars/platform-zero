---
title: Lists and slices
goal: Read, slice, sort and rebuild lists without off-by-one mistakes.
min: 10
---
@predict py
xs = [10, 20, 30, 40, 50]
print(xs[0], xs[-1])
print(xs[1:3])
print(xs[::-1])
== output
10 50
[20, 30]
[50, 40, 30, 20, 10]
== why
Positions start at 0, and negative positions count from the end. A slice `[1:3]` starts at 1 and stops before 3. The third number is the step, and -1 walks backwards.
@end

It helps to think of positions as the **gaps between items**, so a slice cuts at two gaps:

```
 0    1    2    3    4    5
 | 10 | 20 | 30 | 40 | 50 |
```

`xs[1:3]` is everything between gap 1 and gap 3. A slice never fails, even past the end. A single position does: `xs[9]` raises an `IndexError`.

| You want | Write | Changes the list? |
|---|---|---|
| add one item | `xs.append(6)` | yes |
| add many | `xs.extend([6, 7])` | yes |
| take the last off | `xs.pop()` | yes, and returns it |
| sort in place | `xs.sort()` | yes, returns `None` |
| a sorted copy | `sorted(xs)` | no |

@predict py
xs = [3, 1, 2]
ys = xs.sort()
print(xs, ys)
== output
[1, 2, 3] None
== why
Methods that change a list return `None`, as a hint that they changed it. `xs = xs.sort()` throws your list away.
@end

@code py Rotate a list
Return a new list with the last `k` items moved to the front. `rotate([1, 2, 3, 4], 1)` gives `[4, 1, 2, 3]`. `k` may be larger than the list, and the list may be empty.
== starter
def rotate(xs, k):
    pass
== solution
def rotate(xs, k):
    if not xs:
        return []
    k = k % len(xs)
    return xs[len(xs) - k:] + xs[:len(xs) - k]
== tests
check("by one", rotate([1, 2, 3, 4], 1), [4, 1, 2, 3])
check("by zero", rotate([1, 2, 3], 0), [1, 2, 3])
check("by more than the length", rotate([1, 2, 3], 4), [3, 1, 2])
check("empty", rotate([], 3), [])
xs = [1, 2]; rotate(xs, 1)
check("the original is untouched", xs, [1, 2])
== wrong
def rotate(xs, k):
    return xs[-k:] + xs[:-k]
== hint
Cut the list at one gap, then join the two pieces the other way round.
== hint
Rotating a list of 3 by 4 is the same as rotating it by 1. Which operator gives you that?
== why
`xs[-k:]` looks right, but when `k` is 0 it means `xs[0:]`, the whole list. Counting from the front avoids that special case.
@end

@code py Sort by something else
Each player is a pair `(name, score)`. Return the names, highest score first. Break ties alphabetically.
== starter
def leaderboard(players):
    pass
== solution
def leaderboard(players):
    ranked = sorted(players, key=lambda p: (-p[1], p[0]))
    return [name for name, score in ranked]
== tests
check("by score", leaderboard([("Zoe", 5), ("Al", 9)]), ["Al", "Zoe"])
check("ties go alphabetically", leaderboard([("Zoe", 5), ("Bo", 5), ("Al", 1)]), ["Bo", "Zoe", "Al"])
== wrong
def leaderboard(players):
    return [n for n, s in sorted(players, key=lambda p: p[1], reverse=True)]
== hint
`sorted` takes a `key`: a function that says what to compare.
== hint
A key can be a tuple. Python compares the first parts and looks at the second only on a tie. Make the score negative to sort it downwards.
== why
`[name for name, score in ranked]` is a comprehension: a compact loop that builds a list. You'll get a whole station on them.
@end

@ask
? List or tuple?
A list is for many things of the same kind, and it changes. A tuple like `(name, score)` is one record with fixed parts, and it can't change.
? How do I copy a list?
`ys = xs[:]` or `ys = list(xs)`. Writing `ys = xs` only adds a second name for the same list. That gets its own station soon.
? Is `x in xs` slow?
It checks items one by one, so it slows down as the list grows. If you do it a lot, use a set.
@end

@card What does <code>ys = xs.sort()</code> put in <code>ys</code>? :: <code>None</code>. <code>sort</code> changes the list in place. Use <code>sorted(xs)</code> for a new list.
@card How do you sort by score descending, then name ascending? :: <code>sorted(ps, key=lambda p: (-p.score, p.name))</code>
