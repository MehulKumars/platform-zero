---
title: How work grows
goal: Look at code and say what happens when the input gets ten times bigger.
min: 11
needs: py/dicts
---
Nobody asks "how many seconds does it take?", because that depends on the machine. The useful question is: **if the input doubles, what happens to the work?**

@sim growth
Drag the slider and watch how the four curves pull apart.
== why
At 10 items, everything is fast. At 100,000 items, n² means ten billion steps while n log n means under two million. The shape decides, not the machine.
@end

| Name | Doubling the input… | Typical cause |
|---|---|---|
| O(1) | changes nothing | index, dictionary lookup |
| O(log n) | adds one step | halving each time |
| O(n) | doubles the work | one pass |
| O(n log n) | slightly more than doubles it | sorting |
| O(n²) | makes it 4 times as much | every pair |
| O(2ⁿ) | squares it | every subset |

Two rules: keep only the fastest-growing part, and drop constant factors. `3n + 50` is O(n).

@quiz What's the cost?

```py
for x in xs:
    if x in other_list:
        print(x)
```

- O(n), there's one loop | `in` on a list is a loop too, a hidden one.
+ O(n × m) | Right: for each of n items, up to m comparisons. Make `other_list` a set and it's O(n + m).
- O(log n) | Nothing here halves.

@end

@quiz And this one?

```py
while n > 1:
    n = n // 2
```

+ O(log n) | Right. A million takes about 20 steps.
- O(n) | Each step removes half of what's left, not one.
- O(n / 2) | That would still be O(n). It's far fewer steps than that.

@end

@code py Make it scale
`has_pair(xs)` says whether any two items are equal. It works, but compares every pair. Make it O(n). The tests use 20,000 items.
== starter
def has_pair(xs):
    for i in range(len(xs)):
        for j in range(i + 1, len(xs)):
            if xs[i] == xs[j]:
                return True
    return False
== solution
def has_pair(xs):
    return len(set(xs)) < len(xs)
== tests
import time
check("has one", has_pair([3, 1, 3]), True)
check("has none", has_pair([1, 2, 3]), False)
check("empty", has_pair([]), False)
small, big = list(range(500)), list(range(20000))
class Watch(list):
    reads = 0
    def __getitem__(self, i): Watch.reads += 1; return super().__getitem__(i)
w = Watch(small); has_pair(w)
check("doesn't compare every pair", Watch.reads < 5000, True)
== hint
What could you remember while walking through once, so you don't have to look back?
== hint
A set drops duplicates. Compare its size with the list's.
== why
You paid with memory (O(n) extra) to save time. That trade is the most common move in this whole subject.
@end

@quiz A solution is O(n²) and `n` is at most 100. Should you improve it?
+ Probably not | Right. That's 10,000 steps, a fraction of a millisecond. Clear code wins until the size says otherwise.
- Always | Making it faster has a cost too, in time and in clarity.

@end

@ask
? What does "amortised O(1)" mean?
Usually cheap, sometimes expensive, but cheap on average. Appending to a list is an example: once in a while everything gets copied to a bigger space.
? Does space count too?
Yes. Say both: "O(n) time, O(1) extra space". Recursion uses memory as well: one frame per level.
? How much is allowed in an interview problem?
A rough guide: with n up to 10⁵ you need about O(n log n), up to 5,000 allows O(n²), and up to 20 hints at trying every subset.
@end

@card The input doubles and the work becomes four times as much. Which growth? :: O(n²)
@card n is up to 100,000. What complexity do you aim for? :: O(n log n) or better.
