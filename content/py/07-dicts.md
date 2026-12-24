---
title: Dictionaries and sets
goal: Look things up by name in one step, and count or group with a single loop.
min: 11
---
@quiz You have 100,000 names in a list and need to check 100,000 more against it. Roughly how many comparisons might that take?
- About 100,000 | That's what it takes with a set. A list is searched item by item.
+ Up to 10 billion | Right: every check may walk the whole list, so 100,000 × 100,000. With a set it's about 100,000.
- About 1.7 million | That would be binary search on a sorted list.

@end

A **dictionary** maps keys to values and finds any key in about one step, however big it gets. A **set** is just the keys.

```py
stock = {"apple": 3, "pear": 0}
stock["fig"] = 7            # add or replace
stock["apple"]              # 3
stock.get("kiwi", 0)        # 0, instead of a KeyError
"pear" in stock             # True: asks about keys
for fruit, n in stock.items():
    print(fruit, n)
```

@sim hashmap
See how it finds things without searching. Add a few keys and watch which bucket each lands in, then keep going until the table grows.
== why
The key's hash picks the bucket, so a lookup goes straight there. When buckets get crowded, the table doubles and everything is placed again. That's why adding is fast *on average*.
@end

@code py Count things
Return a dictionary saying how many times each word appears. Treat `The` and `the` as the same word.
== starter
def count_words(text):
    counts = {}
    for word in text.split():
        pass
    return counts
== solution
def count_words(text):
    counts = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts
== tests
check("simple", count_words("a b a"), {"a": 2, "b": 1})
check("ignores capitals", count_words("The cat the"), {"the": 2, "cat": 1})
check("empty text", count_words(""), {})
== wrong
def count_words(text):
    counts = {}
    for word in text.split():
        counts[word] = counts.get(word, 0) + 1
    return counts
== hint
The first time you meet a word it has no count yet. `counts.get(word, 0)` gives you 0 in that case.
== why
Python's standard library has this ready-made: `collections.Counter(text.lower().split())`. Write it by hand once, then use the library.
@end

@code py Group things
Group words by their first letter: `["ant", "bee", "ape"]` becomes `{"a": ["ant", "ape"], "b": ["bee"]}`.
== starter
def by_letter(words):
    groups = {}
    return groups
== solution
def by_letter(words):
    groups = {}
    for w in words:
        groups.setdefault(w[0], []).append(w)
    return groups
== tests
check("two groups", by_letter(["ant", "bee", "ape"]), {"a": ["ant", "ape"], "b": ["bee"]})
check("nothing", by_letter([]), {})
check("keeps the order", by_letter(["cz", "ca"]), {"c": ["cz", "ca"]})
== wrong
def by_letter(words):
    return {w[0]: [w] for w in words}
== hint
If the letter isn't a key yet, give it an empty list. Then add the word to that list.
== hint
`groups.setdefault(letter, [])` does the first part and hands you the list.
== why
Counting and grouping solve a surprising share of real data work, and of interview questions too. The key is always "what do these things have in common?"
@end

@predict py
a = {1, 2, 3}
b = {3, 4}
print(a & b, a | b, a - b)
print(len({"x", "x", "y"}))
== output
{3} {1, 2, 3, 4} {1, 2}
2
== why
Sets do intersection, union and difference, and they drop duplicates.
@end

@ask
? What can be a key?
Anything that can't change: text, numbers, tuples of those. A list can't, because if it changed, its hash would no longer match its bucket.
? Do dictionaries keep their order?
Yes, in the order keys were added, since Python 3.7. Sets don't promise any order.
? When should I use `d[k]` and when `d.get(k)`?
Use `d[k]` when a missing key would be a bug, so you hear about it. Use `get` when missing is normal.
@end

@card Why is <code>x in some_set</code> fast? :: The value's hash points straight at its bucket, so it takes about one step at any size. A list is checked item by item.
@card One line to count into a dict? :: <code>counts[w] = counts.get(w, 0) + 1</code>
