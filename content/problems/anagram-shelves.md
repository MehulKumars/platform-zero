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
decoys: O(n²), O(n + k), O(n · k log k)
limits: up to 1,000 words; lowercase letters, up to 20 per word
---
Put words made of exactly the same letters on the same shelf. Return the shelves, in any order. (`k` is the length of the longest word.)
== cases
["tea", "tan", "eat", "nat", "bat"] => [["tea", "eat"], ["tan", "nat"], ["bat"]]
[""] => [[""]]
["ab", "ba", "ab"]
== hint
What's identical for "tea" and "eat", but different for "tan"?
== hint
Use the sorted letters as a dictionary key.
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
== approach
Grouping is always about the key. Sorting a word's letters gives every anagram the same key. Counting the 26 letters and using the counts as a key removes the `log k`.
== pitfalls
A list can't be a dictionary key. Join it into text, or make it a tuple. Remember the empty word.
== follow
What if words contain any Unicode character?
Sorting still works. A fixed array of 26 counts doesn't, so use a dictionary of counts turned into a sorted tuple.
