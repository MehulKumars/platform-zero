---
title: Longest mirrored piece
pattern: Dynamic programming
level: 2
core: yes
lesson: dsa/dynamic-programming
sig: mirror_piece(s:str)->str
time: O(n²)
space: O(1)
decoys: O(n³), O(n log n), O(2ⁿ)
limits: up to 1,000 letters
---
Return the longest contiguous piece of `s` that reads the same backwards. If several are equally long, return the first.
== cases
"babad" => "bab"
"cbbd" => "bb"
"a" => "a"
"abc"
== hint
Every such piece has a centre. How many centres are there?
== hint
2n − 1: every letter, and every gap between letters. Expand from each.
== solution
def mirror_piece(s):
    start, length = 0, 0
    for centre in range(2 * len(s) - 1):
        a = centre // 2
        b = a + centre % 2
        while a >= 0 and b < len(s) and s[a] == s[b]:
            a -= 1
            b += 1
        if b - a - 1 > length:
            start, length = a + 1, b - a - 1
    return s[start:start + length]
== brute
def mirror_piece(s):
    best = ""
    for i in range(len(s)):
        for j in range(i + 1, len(s) + 1):
            if s[i:j] == s[i:j][::-1] and j - i > len(best): best = s[i:j]
    return best
== gen
def gen(rng, n): return ["".join(rng.choice("abc") for _ in range(n))]
== approach
Expanding from the centre needs no table. A DP table over (start, end) also takes O(n²) time, but O(n²) space as well.
== pitfalls
Forgetting the even-length ones, such as "bb", whose centre is a gap.
== follow
Can it be done in O(n)?
Yes, with Manacher's algorithm. Knowing that it exists is enough for nearly every interview.
