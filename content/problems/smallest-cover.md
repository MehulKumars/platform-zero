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
limits: up to 20,000 letters each
---
A signwriter has a long strip of lettered tiles, `s`, and wants to saw out one piece to spell the sign `need`. The piece must contain every letter of the sign, as many times as the sign uses it. The letters may be in any order, and extra ones are allowed. Return the shortest such piece of neighbouring tiles. If several are equally short, return the first. If there is none, or `need` is empty, return `""`.
== cases
"xaybzcab", "abc" => "cab"
"aa", "aa" => "aa"
"a", "aa" => ""
"abab", "ba" => "ab"
"abc", "" => ""
"", "a" => ""
"bbbbaxx", "ab" => "ba"
"cabbbbac", "abc" => "cab"
== notes
`cab` has one each of a, b and c. No piece of 3 letters before it does.
The sign needs two a's, so the piece takes both.
There is only one a, so it can't be done.
== hint
Once a piece contains everything, what happens if you make it longer? And which of its tiles might be doing nothing?
== hint
Stretch the right end until nothing is missing, then saw tiles off the left while nothing becomes missing. You don't need to compare all the counts each time if you track one number: how many letters are still missing.
== hint
Keep `want[letter]`, how many more of that letter the window still needs (negative means spares), and `missing`, the sum of the positive ones.
== solution
from collections import Counter

def cover(s, need):
    if not need:
        return ""
    want = Counter(need)
    missing = len(need)
    left = 0
    start, size = 0, len(s) + 1
    for right, c in enumerate(s):
        if want[c] > 0:
            missing -= 1
        want[c] -= 1
        while missing == 0:
            if right - left + 1 < size:
                start, size = left, right - left + 1
            want[s[left]] += 1
            if want[s[left]] > 0:
                missing += 1
            left += 1
    return s[start:start + size] if size <= len(s) else ""
== brute
def cover(s, need):
    from collections import Counter
    n = Counter(need); best = ""
    if not need:
        return ""
    for i in range(len(s)):
        for j in range(i + 1, len(s) + 1):
            if not n - Counter(s[i:j]) and (not best or j - i < len(best)): best = s[i:j]
    return best
== slow
def cover(s, need):
    from collections import Counter
    best = ""
    for i in range(len(s)):
        left = Counter(need)
        missing = len(need)
        for j in range(i, len(s)):
            if left[s[j]] > 0:
                missing -= 1
            left[s[j]] -= 1
            if missing == 0:
                if not best or j - i + 1 < len(best):
                    best = s[i:j + 1]
                break
    return best
== gen
def gen(rng, n): return ["".join(rng.choice("abcd") for _ in range(n + rng.randint(-1, 2))), "".join(rng.choice("abc") for _ in range(rng.randint(0, 3)))]
def big(rng): return ["a" * 19999 + "b", "ab"]
== approach
The first idea is to start at every tile, walk right until the sign can be spelled, and keep the shortest. Each start recounts nearly the same tiles as the one before, which is O(n²).

Two facts remove the repeats. Making a good piece longer keeps it good. And if the piece from `left` isn't good when it ends at `right`, it wasn't good for any earlier end either. So both ends only need to move forward.

1. Grow the window to the right until nothing is missing.
2. While nothing is missing, note its size if it's the smallest, then drop the leftmost tile.
3. When something becomes missing, grow again.

For every start, this measures the first end at which the window is good, which is the shortest piece beginning there.

`want[c]` is how many more of `c` the window needs, and it goes negative for spares. `missing` changes only when a needed letter arrives or a needed one is lost, so testing the window costs one comparison.

Counting the sign is O(m). Each tile then enters and leaves at most once: O(n + m) time. The counts take O(m) space, plus at most one entry per letter of the alphabet.
== pitfalls
Count repeats: `aa` needs two a's, so checking that each letter appears is not enough.
Record the size **inside** the shrinking loop, before removing the tile. After the loop the window no longer holds everything.
Lowering `missing` for a spare letter breaks the count. In `bbbbaxx` with sign `ab`, extra b's must not count as progress.
Only replace the best when the new piece is strictly shorter, or a tie returns the later one.
== follow
Why is this O(n) although there's a loop inside a loop?
`left` only moves forward and never passes the end of the strip, so the inner loop runs at most n times **in total**, not n times per outer step. The work is at most n additions plus n removals.
== draw
from collections import Counter
s = "xaybzcab"; need = "abc"
want = Counter(need); missing = len(need); left = 0; start, size = 0, len(s) + 1; asked = set()
def w(): return table({c: want[c] for c in "abc"}, name="want")
def best(): return s[start:start + size] if size <= len(s) else "none"
show(8, array(s), w(), vars(missing=missing, best=best()), note="The sign needs one a, one b and one c. Three letters are missing.")
for right, c in enumerate(s):
    needed = want[c] > 0
    if needed: missing -= 1
    want[c] -= 1
    if missing == 0 and "full" not in asked:
        asked.add("full"); q = ("Nothing is missing now. What next?", ["shrink from the left", "add another tile"])
    else: q = None
    note = f"`{c}` enters. " + ("It was still needed, so missing drops." if needed else "It isn't needed, so missing stays.")
    show(13, array(s, right=right, left=left, window=(left, right), hi=right), w(), vars(missing=missing, best=best()), note=note, ask=q)
    while missing == 0:
        if right - left + 1 < size:
            start, size = left, right - left + 1
        gone = s[left]
        want[gone] += 1
        lost = want[gone] > 0
        if lost: missing += 1
        left += 1
        q = None
        if gone == "y" and "y" not in asked:
            asked.add("y"); q = ("The next tile to leave is b, the only b in the window. What happens to missing?", ["it goes up to 1", "it stays 0"])
        tail = f"The window had no spare `{gone}`, so something is missing again and it must grow." if lost else "Nothing is lost by that, so keep shrinking."
        show(20, array(s, right=right, left=left, window=(left, right), bad=left - 1, dim=range(left - 1)), w(), vars(missing=missing, best=best()), note=f"The window was good, so its size was checked (best is now `{best()}`), then `{gone}` left. " + tail, ask=q)
show(21, array(s, ok=range(start, start + size)), vars(best=best()), note=f"The smallest good window seen was `{best()}`.")
