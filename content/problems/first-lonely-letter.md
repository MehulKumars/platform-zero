---
title: First lonely letter
pattern: Hashing
level: 1
core: no
lesson: dsa/hashing
sig: lonely(s:str)->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(26ⁿ)
limits: up to 200,000 lowercase letters
---
A shop engraves a word on a ring and highlights one letter: the first one that appears exactly once in the whole word. Given the word `s`, in lowercase letters, return that letter's position, counting from 0. If every letter appears at least twice, or the word is empty, return -1.
== cases
"level" => 2
"aabb" => -1
"z" => 0
""
== notes
`l` appears twice, so look on: `e` does too, and `v` is the first that appears once, at position 2.
Both letters repeat.
The only letter appears once.
== hint
Standing on the first letter, can you already tell whether it will appear again?
== hint
A letter's total doesn't depend on where you're standing. Work out every total once, before asking about positions.
== hint
Count each letter in a dictionary. Then walk the string again and return the first position whose letter has a count of 1.
== solution
from collections import Counter

def lonely(s):
    counts = Counter(s)
    for i, c in enumerate(s):
        if counts[c] == 1:
            return i
    return -1
== brute
def lonely(s):
    for i in range(len(s)):
        if all(s[i] != s[j] for j in range(len(s)) if j != i): return i
    return -1
== gen
def gen(rng, n): return ["".join(rng.choice("abcd") for _ in range(n))]
def big(rng): return ["a" * 199999 + "b"]
== slow
def lonely(s):
    for i, c in enumerate(s):
        if s.count(c) == 1:
            return i
    return -1
== wrong
from collections import Counter

def lonely(s):
    for c, n in Counter(s).items():
        if n == 1:
            return s.index(c) + 1
    return -1
== approach
The first idea is to take each letter in turn and count how often it occurs in the whole string. It works, but it counts the same letter again every time that letter shows up. In a string of 100,000 `a`s, the identical count of `a` is done 100,000 times, which is O(n²).

A letter's count is a property of the letter, not of the position. So work it out once per letter and look it up afterwards.

You can't decide anything during the counting. A letter that has appeared once so far may appear again at the very end. That's why there are two passes.

1. Walk the string and add 1 to a counter for each letter.
2. Walk the string again from the start.
3. Return the first position whose letter has a count of exactly 1.
4. If the walk ends, return -1.

The second pass goes in string order, so the first hit is the leftmost lonely letter.

Two passes of `n` steps each are O(n) time. The counter holds at most 26 entries whatever the length of the string, so the extra space is O(1).
== pitfalls
Returning during the first pass trusts a count that isn't final. In `"aabcb"` the first `b` looks lonely until the second one arrives. The answer is 3.

Return the position, not the letter: `"level"` gives 2.

Calling `s.count(c)` for each letter hides a loop over the whole string, which is too slow for `"a" * 199999 + "b"`.

The empty string has no letters, so it must give -1.
== follow
Letters arrive one by one, and you must know the first lonely one at any time.
Keep a count for each letter and a queue of positions that might still be lonely. When a letter arrives, raise its count and add its position, then drop positions from the front while their letter has repeated. Each position enters and leaves once, so a step costs O(1) on average.
== follow
Can you make the second pass not depend on the length of the string?
Store each letter's first position along with its count. Then look through the at most 26 entries and take the smallest position whose count is 1.
== draw
s = "noonday"
counts = {}
show(4, array(s), table(counts, name="counts"), note="First pass: count every letter. Nothing can be decided yet.")
for c in s:
    counts[c] = counts.get(c, 0) + 1
show(4, array(s), table(counts, name="counts"), note="Now every total is final. `n` and `o` appear twice.")
for i, c in enumerate(s):
    n = counts[c]
    show(6, array(s, hi=i, dim=range(i), i=i), table(counts, name="counts", hi=c), note=f"Position {i} holds `{c}`, which appears {n} time(s).", ask=("Is this the answer?", ["yes", "no, move on"] if n == 1 else ["no, move on", "yes"]) if i in (0, 4) else None)
    if n == 1:
        show(7, array(s, ok=i, dim=range(i)), table(counts, name="counts", hi=c), note=f"`{c}` is the first letter from the left with a count of 1, so return {i}.")
        break
