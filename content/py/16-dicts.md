---
title: Dictionaries and sets
goal: Look up, count, group and remove duplicates in one pass through the data.
min: 30
---
@quiz A shop has a list of 100,000 customer emails. It checks another 100,000 emails against it, one `email in customers` at a time. How many comparisons could that take?
- About 100,000 | That would be one comparison per email. `in` on a list compares against the items one after another until it finds a match, so one check can take far more than one.
- About 1.7 million | That's roughly what halving a sorted list would cost. `in` on a list never halves. It walks from the front.
+ Up to 10 billion | An email that isn't there is compared with all 100,000 items. Do that 100,000 times and you get 10,000,000,000.
@end

You know how to find things in a list: start at the front and compare until something matches. That's fine for 20 items and painful for 100,000. Today's two types find a key in about one step, however many they hold.

A **dictionary** (`dict`) stores pairs. Each pair has a **key**, which you search by, and a **value**, which you get back. A **set** stores keys alone, with no values.

```py
stock = {"apple": 3, "pear": 0}   # two pairs
stock["fig"] = 7                  # new key: adds a pair
stock["apple"] = 2                # old key: replaces the value
del stock["pear"]                 # removes the pair
left = stock.pop("fig")           # removes it and hands you 7
print(stock, left)                # {'apple': 2} 7
```

A key appears at most once. Assigning to a key that's already there overwrites its value, and no error tells you.

## Asking for a key that isn't there

@predict py Read every line before you choose
ages = {"Mira": 31, "Tom": 8}
print("Tom" in ages)
print(8 in ages)
print(ages.get("Ana"), ages.get("Ana", 0))
print(len(ages))
== options
True\nTrue\nNone 0\n2
True\nFalse\nNone 0\n2
True\nFalse\nNone 0\n3
True\nFalse\n0 0\n2
== output
True
False
None 0
2
== why
`in` asks about **keys**. 8 is a value, so the second line is `False`. `get` hands back `None`, or your second argument, when the key is missing, and it adds nothing, so there are still two pairs. Square brackets behave differently: `ages["Ana"]` would stop the program with `KeyError: 'Ana'`.
@end

@rule Reading a dictionary
| You write | Key is there | Key is missing |
|---|---|---|
| `d[k]` | the value | `KeyError` |
| `d.get(k)` | the value | `None` |
| `d.get(k, x)` | the value | `x` |
| `k in d` | `True` | `False` |
| `d.pop(k)` | the value, pair removed | `KeyError` |
| `d.pop(k, x)` | the value, pair removed | `x` |

`in` never looks at values. To search the values, write `v in d.values()`, which compares them one by one like a list.

`get` never adds anything. Only assignment and `setdefault` (below) add pairs through a single key.
@end

Use `d[k]` when a missing key means your program has a mistake, so you hear about it at once. Use `get` when a missing key is normal.

## Counting, one word at a time

Counting is the job dictionaries do most often. The word is the key and the number of times you've seen it is the value.

@walk py Counting words
Watch what `get` returns the first time a word appears, and the second time.
== code
counts = {}
for word in ["tea", "milk", "tea", "tea"]:
    counts[word] = counts.get(word, 0) + 1
print(counts)
== step 1
| counts = {}
An empty dictionary. `{}` means "no pairs yet".
== step 3
| word = "tea"
| counts = {"tea": 1}
The right side runs first. `"tea"` isn't a key, so `get` gives 0, and 0 + 1 is stored under `"tea"`.
== step 3
| word = "milk"
| counts = {"tea": 1, "milk": 1}
`"milk"` is new too. It goes after `"tea"`.
== step 3
| word = "tea"
| ask: What does counts.get(word, 0) give this time? :: 1 | 0 | 2
| counts = {"tea": 2, "milk": 1}
`"tea"` is a key now, so `get` gives its value, 1. Then 2 replaces the 1. The pair stays where it was.
== step 3
| counts = {"tea": 3, "milk": 1}
The same again.
== step 4
| out: {'tea': 3, 'milk': 1}
The keys print in the order they were first added.
@end

A dictionary keeps its keys in **insertion order**, the order in which each key was first added. Python has promised this since version 3.7. Changing a value doesn't move the key, and a key you delete and add again goes to the end.

## Going through a dictionary

```py
for name in ages:                 # the keys
for age in ages.values():         # the values
for name, age in ages.items():    # pairs, unpacked into two names
```

`d | other` builds a new dictionary with the pairs of both. If a key is in both, the right side's value wins. `d |= other` changes `d` itself.

@quiz What happens here? `for name in stock:` and inside the loop, `if stock[name] == 0: del stock[name]`
- The empty items are removed | The loop is walking the dictionary's own storage, and you're changing its size underneath it. Python refuses to guess where the loop should go next.
+ `RuntimeError: dictionary changed size during iteration` | Loop over a copy of the keys instead: `for name in list(stock):`. The list is built first, so deleting from `stock` doesn't disturb it.
- Some empty items are skipped | That's what a **list** does when you remove while looping. A dictionary notices the size change and stops with an error.
@end

## How it finds a key without searching

Python runs a function called `hash` on the key. It gives a whole number worked out from the key's contents, and equal keys always give the same number. That number picks a slot in a table, so Python goes to that slot and doesn't need to look at the others.

@sim hashmap
Add a few keys and watch which bucket each one lands in. Keep adding until the table grows. The picture lets one bucket hold several keys. Real Python handles two keys wanting the same slot by trying another slot, and the idea is the same.
== why
A lookup hashes the key and goes to that place. When the table gets crowded it grows and the keys are placed again, so there are always free places and few keys collide.
@end

That's why `in` on a set or a dictionary takes about one step **on average**, at any size. If many keys wanted the same slot, Python would have to check them one after another, and in the worst case a lookup costs as much as a list search. With ordinary data that doesn't happen.

@rule What can be a key or a set member
1. It must be **hashable**: it has a hash that stays the same for its whole life.
2. Numbers, strings, `True`, `False` and `None` are hashable.
3. A tuple is hashable if everything inside it is.
4. Lists, dictionaries and sets are not hashable. Using one as a key raises `TypeError`.
5. Two keys that are `==` are the same key, even when their types differ.

Values can be anything at all.
@end

@why Why a list can't be a key
The hash decides where the pair is filed. Suppose you filed a pair under the list `[1, 2]` and later appended 3 to that list. Its contents now give a different hash, but the pair is still filed in the old place, so looking up `[1, 2, 3]` searches the wrong slot, and looking up `[1, 2]` finds a key that no longer equals it. The pair would be lost while still taking up room. Python prevents this by not giving lists a hash at all. When you need a list as a key, turn it into a tuple.
@end

@predict py Rule 5 has a consequence
box = {True: "yes", 1: "one", 1.0: "float"}
print(box)
print(len(box))
== options
{True: 'yes', 1: 'one', 1.0: 'float'}\n3
{True: 'float'}\n1
{1.0: 'float'}\n1
== output
{True: 'float'}
1
== why
`True == 1 == 1.0` and all three hash alike, so they're one key. The first one written stays as the key, and each later value replaces the earlier one.
@end

## Sets

A set is for two questions: "have I seen this?" and "what's in one group but not the other?"

```py
seen = set()            # {} would be an empty dictionary
seen.add("red")
seen.add("red")         # already there, nothing changes
seen.discard("blue")    # not there, no error
```

| Operator | Gives |
|---|---|
| `a & b` | in both |
| `a | b` | in either |
| `a - b` | in `a` and not in `b` |
| `a ^ b` | in one of them, not both |
| `a <= b` | `True` if everything in `a` is also in `b` |

A set has **no order** you can rely on and no positions, so `seen[0]` is an error. When you print a set of strings, the order can differ from one run to the next. Use `sorted(seen)` to get a list in a known order.

@predict py
a = {}
b = set([3, 1, 3, 1])
print(type(a).__name__, type(b).__name__)
print(sorted(b), len(b))
print(sorted(b & {1, 2}), sorted(b - {1, 2}))
== output
dict set
[1, 3] 2
[1] [3]
== why
`{}` is an empty **dictionary**, so an empty set has to be written `set()`. Building a set from a list drops the repeats.
@end

@code py Count words
Return a dictionary that says how often each word appears. `The` and `the` are the same word.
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
check("counts repeats", count_words("a b a"), {"a": 2, "b": 1})
check("ignores capitals", count_words("The cat the"), {"the": 2, "cat": 1})
check("empty text", count_words(""), {})
== wrong
def count_words(text):
    counts = {}
    for word in text.split():
        counts[word] = counts.get(word, 0) + 1
    return counts
== wrong
def count_words(text):
    counts = {}
    for word in text.lower().split():
        counts[word] = 1
    return counts
== wrong
def count_words(text):
    counts = {}
    for word in text.lower().split():
        counts[word] += 1
    return counts
== hint
The first time you meet a word it has no count yet. What should `get` give you then?
== hint
`counts.get(word, 0) + 1` is the new count. Store it under `word`. Lower the text before you split it.
== why
Keys are compared exactly, so you have to make `The` and `the` equal **before** they reach the dictionary. And `counts[word] += 1` fails with a `KeyError` on every new word, because it has to read the old count first. The standard library has a ready-made counter, `collections.Counter`, which you'll meet in the toolbox lesson.
@end

Grouping is counting's sibling: the value is a **list** of items instead of a number. `d.setdefault(k, x)` does "if `k` is missing, store `x` under it", then returns whatever is stored under `k`.

@code py Group by first letter
`["ant", "bee", "ape"]` becomes `{"a": ["ant", "ape"], "b": ["bee"]}`. Words keep the order they arrived in. No word is empty.
== starter
def by_letter(words):
    groups = {}
    return groups
== solution
def by_letter(words):
    groups = {}
    for word in words:
        groups.setdefault(word[0], []).append(word)
    return groups
== tests
check("two groups", by_letter(["ant", "bee", "ape"]), {"a": ["ant", "ape"], "b": ["bee"]})
check("nothing to group", by_letter([]), {})
check("keeps arrival order", by_letter(["cz", "ca"]), {"c": ["cz", "ca"]})
== wrong
def by_letter(words):
    groups = {}
    for word in words:
        groups[word[0]] = [word]
    return groups
== wrong
def by_letter(words):
    groups = {}
    for word in words:
        groups = groups.setdefault(word[0], [])
    return groups
== hint
If the letter isn't a key yet, give it an empty list. Then append the word to the list stored there.
== hint
`groups.setdefault(word[0], [])` returns the list for that letter, new or old. You can call `.append` straight on it.
== why
`setdefault` returns the list that lives inside the dictionary, the same object and not a copy. So appending to it changes the group.
@end

## Remember what you've passed

A dictionary can turn "check every pair of items", two loops one inside the other, into one loop. As you go, store what you've seen under the thing you'll be looking for later.

@code py Two prices that make the total
Given a list of prices and a `target`, return the positions of two different items that add up to it, as a tuple with the earlier position first. If no pair exists, return `None`. Use one loop.
== starter
def pair_for(prices, target):
    seen = {}    # price -> position
    for i, price in enumerate(prices):
        pass
    return None
== solution
def pair_for(prices, target):
    seen = {}
    for i, price in enumerate(prices):
        need = target - price
        if need in seen:
            return (seen[need], i)
        seen[price] = i
    return None
== tests
check("a pair", pair_for([8, 3, 5, 11], 8), (1, 2))
check("one item can't be used twice", pair_for([4, 7, 1], 8), (1, 2))
check("two equal prices", pair_for([5, 2, 5], 10), (0, 2))
check("no pair", pair_for([1, 2, 3], 100), None)
check("empty", pair_for([], 0), None)
== wrong
def pair_for(prices, target):
    seen = {}
    for i, price in enumerate(prices):
        seen[price] = i
        if target - price in seen:
            return (seen[target - price], i)
    return None
== wrong
def pair_for(prices, target):
    seen = {}
    for i, price in enumerate(prices):
        seen[price] = i
    for i, price in enumerate(prices):
        if target - price in seen:
            return (i, seen[target - price])
    return None
== hint
When you're looking at a price, you know which other price would complete the total. Have you seen it already?
== hint
Work out `need = target - price`. If `need` is a key in `seen`, you're done.
== hint
Check first, store afterwards. If you store first, a price of 4 with a target of 8 finds itself.
== why
Each item does one lookup and one store, so doubling the list doubles the work. Two nested loops would roughly quadruple it.
@end

@code py Group the anagrams
Two words are anagrams if they use the same letters the same number of times, such as `listen` and `silent`. Return a list of groups. Groups appear in the order their first word appeared, and words keep their order inside a group.
== starter
def anagram_groups(words):
    pass
== solution
def anagram_groups(words):
    groups = {}
    for word in words:
        key = "".join(sorted(word))
        groups.setdefault(key, []).append(word)
    return list(groups.values())
== tests
check("two families", anagram_groups(["listen", "tap", "silent", "pat"]), [["listen", "silent"], ["tap", "pat"]])
check("letter counts matter", anagram_groups(["aab", "abb"]), [["aab"], ["abb"]])
check("different letters, different group", anagram_groups(["ad", "bc"]), [["ad"], ["bc"]])
check("no words", anagram_groups([]), [])
== wrong
def anagram_groups(words):
    groups = {}
    for word in words:
        key = "".join(sorted(set(word)))
        groups.setdefault(key, []).append(word)
    return list(groups.values())
== wrong
def anagram_groups(words):
    groups = {}
    for word in words:
        key = sum(ord(c) for c in word)
        groups.setdefault(key, []).append(word)
    return list(groups.values())
== hint
This is grouping again. The only new question is what to use as the key: something that's identical for `listen` and `silent` and different for everything else.
== hint
What do you get if you put the letters of each word in alphabetical order?
== hint
`sorted(word)` gives a list, and a list can't be a key. Turn it into a string with `"".join(...)`, or into a tuple.
== why
The trick is to build a **standard form** of each item and use it as the key. A set of letters loses how often each letter appears, and a sum of letter codes can collide: `ad` and `bc` give the same total.
@end

@ask
? Do I have to use `setdefault`?
No. `if key not in groups: groups[key] = []` followed by `groups[key].append(word)` does the same in two lines, and many people find it clearer.
? Why are sets unordered when dictionaries aren't?
They're separate types with separate internals. The order promise was made for dictionaries. Sets never made it, so don't rely on what you happen to see.
? Should I always use a set instead of a list?
No. A set drops repeats, has no order and needs hashable items. Use it when you ask "is this in there?" often. Turning a list into a set costs one pass, so it isn't worth it for a single check.
@end

@card Why is <code>x in some_set</code> fast? :: The hash of <code>x</code> picks its place in the table, so Python doesn't compare it with the other items. On average that's one step at any size.
@card Why can't a list be a dictionary key? :: Its contents can change, which would change the hash, and the pair would be filed in the wrong place. So lists have no hash.
@card How do you make an empty set? :: <code>set()</code>. <code>{}</code> is an empty dictionary.
@card One line that counts a word into a dict? :: <code>counts[word] = counts.get(word, 0) + 1</code>
