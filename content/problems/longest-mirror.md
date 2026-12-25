---
title: Longest mirrored piece
pattern: String DP
level: 2
core: yes
lesson: dsa/dp-strings
sig: mirror_piece(s:str)->str
time: O(n²)
space: O(1)
decoys: O(n³), O(n log n), O(2ⁿ)
limits: up to 2,000 letters
---
A sign painter wants to decorate the part of a banner's text `s` that reads the same forwards and backwards.

Return the longest such piece. A piece is unbroken: its letters are next to each other in `s`. If several pieces are equally long, return the one that starts first. A single letter counts, and for an empty banner return an empty string.
== cases
"noonday" => "noon"
"abacdc" => "aba"
"" => ""
"a" => "a"
"abc" => "a"
"xabbay" => "abba"
"cbaaab" => "baaab"
== notes
`noon` reads the same both ways, and nothing longer does.
`aba` and `cdc` are both three letters. `aba` starts first.
There are no letters at all.
== hint
A mirrored piece has a middle. If you're told where the middle is, how would you find the longest piece around it?
== hint
Take the first and last letter off a mirrored piece and it's still mirrored. So you can grow from the middle, one matching pair at a time, and stop at the first mismatch.
== hint
The middle is either a letter or the gap between two letters, `2n − 1` places in all. Keep the start and length of the best piece, and replace them only for a strictly longer one.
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
def big(rng): return ["a" * 2000]
== slow
def mirror_piece(s):
    best = ""
    for i in range(len(s)):
        for j in range(i, len(s)):
            good = True
            for k in range(j - i + 1):
                if s[i + k] != s[j - k]:
                    good = False
            if good and j - i + 1 > len(best):
                best = s[i:j + 1]
    return best
== approach
The first idea is to take every piece and check whether it reads the same backwards. There are about n²/2 pieces and each check walks the piece, so that's O(n³). It also repeats work: checking `abba` compares the inner `bb` again, though you already checked it.

Turn that around. A piece is mirrored exactly when its two end letters match **and** what's between them is mirrored. So start in the middle and grow outwards. Each step checks only the two new letters. When they differ, stop: every wider piece with this middle contains that mismatched pair, so none can be mirrored.

1. List the middles: each letter (odd lengths) and each gap between letters (even lengths).
2. For each, set two positions `a` and `b` there.
3. While both are inside the text and the letters match, move them apart.
4. They've now gone one step too far, so the piece has length `b - a - 1` and starts at `a + 1`.
5. Keep it if it's strictly longer than the best. Middles go left to right, so among equals the earliest stays.

There are `2n − 1` middles and each grows at most n/2 times, which gives O(n²). Only a few numbers are stored, so O(1) space apart from the answer.
== pitfalls
**Only using letters as middles.** `"xabbay"` has its middle in the gap between the two `b`s, and you'd miss `abba`.

**Using `>=` when updating.** `"abacdc"` would return `cdc` instead of the earlier `aba`.

**Off by one after the loop.** When the `while` ends, `a` and `b` point outside the piece. For `"a"`, the length is `1 - (-1) - 1 = 1`.
== follow
Can it be done in O(n)?
Yes, with Manacher's algorithm. It uses the mirror symmetry of the widest piece found so far to start each new middle partly grown, so the right edge only moves forwards. In most interviews it's enough to name it and explain that idea.
== draw
s = "cabbad"
start = length = 0
show(2, array(s), vars(best=""), note="No piece yet. We'll try every middle from left to right: each letter and each gap.")
for c in range(2 * len(s) - 1):
    a = c // 2
    b = a + c % 2
    where = f"the letter `{s[a]}` at {a}" if a == b else f"the gap between positions {a} and {b}"
    while a >= 0 and b < len(s) and s[a] == s[b]:
        a -= 1
        b += 1
    size = b - a - 1
    better = size > length
    if better:
        start, length = a + 1, size
    note = f"Middle: {where}. " + (f"It grows to `{s[a + 1:b]}`, " if size else "The two letters differ, so there's nothing here, ") + ("longer than the best, so keep it." if better else "not longer than the best.")
    extra = {"ask": ("How long is the piece around this gap?", [str(size), "2", "0"])} if c == 5 else {}
    show(10 if better else 9, array(s, hi=range(a + 1, b), ok=range(start, start + length)), vars(best=s[start:start + length]), note=note, **extra)
show(11, array(s, ok=range(start, start + length)), vars(best=s[start:start + length]), note=f"All middles tried. The longest mirrored piece is `{s[start:start + length]}`.")
