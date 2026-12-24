---
title: Comprehensions and generators
goal: Build collections in one readable line, and process data too big to hold.
min: 9
---
@predict py
nums = [1, 2, 3, 4, 5, 6]
print([n * n for n in nums if n % 2 == 0])
== output
[4, 16, 36]
== why
Read it from the middle: *for each n in nums, if it's even, take n × n*.
@end

A comprehension replaces the "empty list, loop, append" pattern. It works for dictionaries and sets too.

```py
lengths = {w: len(w) for w in words}      # a dictionary
letters = {w[0] for w in words}           # a set
```

If it needs two loops and two conditions, write a normal loop. Short isn't the goal: clear is.

@code py Tidy the sign-ups
Return a sorted list of unique emails: trimmed, lowercase, and only those containing `@`.
== starter
def clean(emails):
    pass
== solution
def clean(emails):
    return sorted({e.strip().lower() for e in emails if "@" in e})
== tests
check("tidies", clean([" Bo@x.com ", "bo@x.com", "nope", "Al@y.org"]), ["al@y.org", "bo@x.com"])
check("empty", clean([]), [])
== wrong
def clean(emails):
    return sorted({e for e in emails if "@" in e})
== hint
Curly braces make a set, which drops duplicates for you. Clean each email *before* it goes in.
== why
Order matters: if you remove duplicates before cleaning, ` Bo@x.com ` and `bo@x.com` still look different.
@end

Now swap the square brackets for round ones and you get a **generator**. It makes one item at a time, only when asked.

@predict py
def numbers():
    print("start")
    yield 1
    print("middle")
    yield 2

g = numbers()
print("ready")
print(next(g))
print(next(g))
== output
ready
start
1
middle
2
== why
Calling `numbers()` runs **nothing**. Each `next` runs until the next `yield`, then freezes there until you ask again.
@end

That's how you process a 50 GB log on a laptop: read a line, use it, forget it.

@code py Batches
Write a generator that yields items in lists of `size`. The last batch may be shorter. It must work on endless input, so don't turn it into a list.
== starter
def batches(items, size):
    batch = []
    for item in items:
        pass
== solution
def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch
== tests
check("uneven", list(batches([1, 2, 3, 4, 5], 2)), [[1, 2], [3, 4], [5]])
check("even", list(batches([1, 2, 3, 4], 2)), [[1, 2], [3, 4]])
check("empty", list(batches([], 3)), [])
from itertools import count
check("endless input", next(batches(count(), 3)), [0, 1, 2])
== wrong
def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
== hint
When the batch is full, `yield` it and start a **new** list.
== hint
What about items left over when the loop ends?
== why
You'll write this exact function in real jobs: sending rows to an API 100 at a time, or feeding a model in batches.
@end

@ask
? Why did my generator give nothing the second time?
A generator can be walked through once. Make a new one, or store a list if you need it twice.
? Are comprehensions faster?
A little. Use them because they're clearer.
? What's `sum(x * x for x in xs)`?
A generator passed straight to `sum`. No list is ever built.
@end

@card What happens when you call a function containing <code>yield</code>? :: Nothing runs yet. You get a generator, and each <code>next</code> runs it up to the next <code>yield</code>.
