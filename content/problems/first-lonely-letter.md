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
limits: up to 20,000 lowercase letters
---
Return the position of the first letter that appears exactly once, or -1.
== cases
"level" => 2
"aabb" => -1
"z" => 0
""
== hint
You can't know a letter is lonely until you've seen the whole string.
== hint
Two passes: count, then look for the first with a count of 1.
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
== approach
One pass to count and one to find. At most 26 counters, so the extra space is constant.
== pitfalls
Calling `s.count(c)` for each letter hides a loop, and makes it O(n²).
== follow
Letters arrive one by one, and you must know the first lonely one at any time.
Keep counts plus a queue of candidates. Drop letters from the front once they repeat.
