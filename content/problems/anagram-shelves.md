---
title: Shelves of anagrams
pattern: Hashing
level: 2
core: yes
lesson: dsa/hashing
sig: shelve(words:str[])->str[][]
cmp: deepset
time: O(n · k log k)
space: O(n · k)
decoys: O(n² · k), O(n + k), O(n · k²)
limits: up to 12,000 words; lowercase letters, up to 20 per word
---
A word game shop shelves its wooden words by the tiles they're made of. Two words go on the same shelf when they use exactly the same letters, each the same number of times. Given `words`, return the shelves as lists of words, keeping repeated words. Shelves, and the words on a shelf, may be in any order. With no words, return an empty list. (`k` is the length of the longest word.)
== cases
["tea", "tan", "eat", "nat", "bat"] => [["tea", "eat"], ["tan", "nat"], ["bat"]]
[""] => [[""]]
["ab", "ba", "ab"]
== notes
`tea` and `eat` use a, e, t. `tan` and `nat` use a, n, t. `bat` is alone.
One empty word makes one shelf.
The two copies of `ab` and the word `ba` all share a shelf.
== hint
What is identical for "tea" and "eat", but different for "tan"?
== hint
If every word can be turned into a label that depends only on which letters it has and how many of each, words never need to be compared with each other.
== hint
Use the word's letters in sorted order as a dictionary key, and keep a list of words under each key.
== solution
def shelve(words):
    shelves = {}
    for w in words:
        shelves.setdefault("".join(sorted(w)), []).append(w)
    return list(shelves.values())
== brute
def shelve(words):
    out = []
    for w in words:
        for s in out:
            if sorted(s[0]) == sorted(w):
                s.append(w)
                break
        else:
            out.append([w])
    return out
== gen
def gen(rng, n): return [["".join(rng.choice("abc") for _ in range(rng.randint(0, 3))) for _ in range(n)]]
def big(rng):
    return [["".join(rng.choice("abcdefghijklmnopqrstuvwxy") for _ in range(12)) for _ in range(12000)]]
== slow
def shelve(words):
    out = []
    for w in words:
        for s in out:
            if sorted(s[0]) == sorted(w):
                s.append(w)
                break
        else:
            out.append([w])
    return out
== wrong
def shelve(words):
    shelves = {}
    for w in words:
        shelves.setdefault("".join(sorted(set(w))), []).append(w)
    return list(shelves.values())
== wrong
def shelve(words):
    shelves = {}
    for w in words:
        shelves.setdefault(sum(map(ord, w)), []).append(w)
    return list(shelves.values())
== approach
The first attempt takes each word and compares it with the first word of every shelf built so far. With many shelves, one word is compared many times, and the shelf words are sorted again for every comparison. With `n` different groups that's O(n²) comparisons.

Instead of asking "which shelf matches me?", let each word compute its own shelf label. Two words are anagrams exactly when they hold the same letters the same number of times. Sorting a word writes those letters in one fixed order, so anagrams give identical text and other words don't.

1. Start with an empty dictionary from label to list of words.
2. For each word, sort its letters and join them into the label.
3. Append the word to the list under that label, creating the list if needed.
4. Return the lists.

A dictionary finds a label directly, so no shelf is ever scanned.

Sorting one word of length `k` costs O(k log k), and there are `n` words, giving O(n · k log k). Building and looking up the label is O(k). The dictionary keeps every word and at most one label per word, so the space is O(n · k).
== pitfalls
A list can't be a dictionary key, and `sorted` returns a list. Join it into text or make it a tuple.

Using the set of letters as the label forgets how often each occurs: `"aab"` and `"ab"` must be on different shelves.

Adding up letter codes collides: `"ad"` and `"bc"` have the same sum.

The empty word is a word. `[""]` returns `[[""]]`, not `[]`.
== follow
Can you avoid the `log k`?
Count the letters into an array of 26 numbers and use it, as a tuple, as the label. That's O(k + 26) per word. For short words sorting is often just as fast in practice.
== follow
What if words contain any Unicode character?
Sorting still works. A fixed array of 26 counts doesn't, so count with a dictionary and turn it into a sorted tuple of pairs. Decide first whether an accented letter written in two different ways should count as the same.
== draw
words = ["tea", "tan", "eat", "nat", "bat", "ate"]
shelves = {}
def view(): return table({k: ", ".join(v) for k, v in shelves.items()}, name="shelves")
show(2, array(words), view(), note="Each shelf will be stored under a label: its letters in sorted order.")
for i, w in enumerate(words):
    key = "".join(sorted(w))
    old = key in shelves
    show(4, array(words, hi=i, i=i), view(), vars(w=w, key=key), note=f"Sorting the letters of `{w}` gives `{key}`.", ask=("New shelf or an existing one?", ["existing shelf", "new shelf"] if old else ["new shelf", "existing shelf"]) if i in (2, 4) else None)
    shelves.setdefault(key, []).append(w)
    show(4, array(words, hi=i, i=i), table({k: ", ".join(v) for k, v in shelves.items()}, name="shelves", hi=key), vars(w=w, key=key), note=f"`{w}` " + ("joins the shelf that already has this label. No word was compared with another." if old else "starts a new shelf, because no word so far had this label."))
show(5, view(), note=f"The {len(shelves)} lists in the dictionary are the shelves.")
