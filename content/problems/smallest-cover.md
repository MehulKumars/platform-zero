---
title: Smallest stretch with everything
pattern: Sliding window
level: 3
core: yes
lesson: dsa/sliding-window
sig: cover(s:str, need:str)->str
time: O(n + m)
space: O(m)
decoys: O(n²), O(n · m), O(n log n)
limits: up to 10,000 letters each
---
Return the shortest stretch of `s` that contains every letter of `need`, counting repeats. If several are equally short, return the first. If there's none, return `""`.
== cases
"xaybzcab", "abc" => "cab"
"aa", "aa" => "aa"
"a", "aa" => ""
"abab", "ba" => "ab"
== hint
Grow until the window has everything. Then shrink it as far as you can.
== hint
Keep one number: how many letters are still missing. Then you needn't compare counts each time.
== solution
from collections import Counter

def cover(s, need):
    want = Counter(need)
    missing = len(need)
    left = 0
    best = ""
    for right, c in enumerate(s):
        if want[c] > 0:
            missing -= 1
        want[c] -= 1
        while missing == 0:
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]
            want[s[left]] += 1
            if want[s[left]] > 0:
                missing += 1
            left += 1
    return best
== brute
def cover(s, need):
    from collections import Counter
    n = Counter(need); best = ""
    for i in range(len(s)):
        for j in range(i + 1, len(s) + 1):
            if not n - Counter(s[i:j]) and (not best or j - i < len(best)): best = s[i:j]
    return best
== gen
def gen(rng, n): return ["".join(rng.choice("abcd") for _ in range(n + 2)), "".join(rng.choice("abc") for _ in range(rng.randint(1, 3)))]
== approach
`want[c]` counts what's still needed. It goes negative for letters you have too many of, which tells you what can be dropped from the left.
== pitfalls
Count repeats: "aa" needs two of them. Update the answer **inside** the shrinking loop, while the window is still valid.
== follow
Why is it O(n) with a loop inside a loop?
`left` only moves forward, so the inner loop runs at most n times in total.
