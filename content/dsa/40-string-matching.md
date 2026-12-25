---
title: Finding a pattern in text
goal: Search text in linear time and reuse what a failed match already told you.
min: 45
needs: dsa/hashing, dsa/two-pointers, dsa/dp-strings
---
A gene bank searches a long string of letters for a short one. The first idea is to try every starting place and compare letter by letter. Count what that costs on an unfriendly input.

@predict py How many letter comparisons?
text = "aaaaaaaa"
pattern = "aaab"
looks = 0
for start in range(len(text) - len(pattern) + 1):
    for j in range(len(pattern)):
        looks += 1
        if text[start + j] != pattern[j]:
            break
print(looks)
== options
8
20
32
== output
20
== why
There are 5 starting places, and each matches three letters before failing on the `b`: 4 looks each. With a text of n letters and a pattern of m, this is about n × m. A million letters and a pattern of 10,000 give ten billion.
@end

@viz Trying every start
Watch the text letters that get read more than once.
== draw
text, pat = "ababac", "abac"
for start in range(len(text) - len(pat) + 1):
    for j in range(len(pat)):
        same = text[start + j] == pat[j]
        shifted = [""] * start + list(pat)
        extra = {}
        if start == 0 and j == 3:
            extra = {"ask": ("Three letters matched and the fourth didn't. The next start is 1. Can it possibly match?", ["no: the text letter there is the b we already saw, and the pattern starts with a", "we can't know without looking"])}
        marks = {"ok": range(start, start + j + 1)} if same else {"ok": range(start, start + j), "bad": start + j}
        show(array(text, name="text", hi=start + j), array(shifted + [""] * (len(text) - len(shifted)), name="pattern", **marks), note=f"Start {start}: compare `{text[start+j]}` with `{pat[j]}`. " + ("Same." if same else "Different, so give up on this start."), **extra)
        if not same:
            break
    else:
        break
@end

## What a failed match already knows

Say `j` letters of the pattern matched and the next one didn't. You now **know** the last `j` letters of the text: they are `pattern[:j]`. A later start inside them can only work if the pattern's beginning matches the end of `pattern[:j]`. That is a fact about the pattern alone, so it can be worked out before looking at the text.

A **proper prefix** is a beginning of a string that isn't the whole string. A **border** is a proper prefix that is also an ending. `abab` has the border `ab`.

@rule The prefix function
`pi[i]` is the length of the longest border of `p[:i+1]`.

After `j` matched letters and a mismatch, continue as if `pi[j-1]` letters had matched. The text position doesn't move back.
@end

Jumping to the **longest** border is safe: it is the earliest later start that agrees with everything already read, so no possible match is skipped.

## Building the table without the slow way

Checking every border length for every `i` would cost O(m³). Use the entries you already have.

A border of `p[:i+1]` is some border of `p[:i]` with one more matching letter. So try the longest border of `p[:i]`, of length `j = pi[i-1]`: if `p[j] == p[i]`, the answer is `j + 1`. If not, you need the **next longest** border of `p[:i]`. Any shorter border is both a beginning and an end of the longest one, so it is a border **of that border**, and the longest such has length `pi[j-1]`. Following `j = pi[j-1]` therefore visits every candidate, longest first.

@viz The table for abacabab
`j` is the length of the border being extended.
== code
def prefix_function(p):
    pi = [0] * len(p)
    for i in range(1, len(p)):
        j = pi[i - 1]
        while j and p[i] != p[j]:
            j = pi[j - 1]
        if p[i] == p[j]:
            j += 1
        pi[i] = j
    return pi
== draw
p = "abacabab"
pi = [0] * len(p)
shown = lambda i: [pi[k] if k <= i else "" for k in range(len(p))]
def pic(i, upto, **kw):
    return (array(p, name="pattern", hi=i, **kw), array(shown(upto), name="pi"))
show(2, *pic(0, 0), note="One letter has no proper prefix except the empty one, so pi[0] is 0.")
for i in range(1, len(p)):
    j = pi[i - 1]
    while j and p[i] != p[j]:
        extra = {}
        if i == 7:
            extra = {"ask": (f"The border of length {j} can't be extended. Which length is tried next?", [str(pi[j - 1]), "0", str(j - 1)])}
        show(5, *pic(i, i - 1, ok=range(j), bad=j), vars(i=i, j=j), note=f"The border `{p[:j]}` is followed by `{p[j]}`, but the new letter is `{p[i]}`. Fall back to its own longest border.", **extra)
        j = pi[j - 1]
    if p[i] == p[j]:
        j += 1
    pi[i] = j
    show(9, *pic(i, i, ok=range(j)), vars(i=i, j=j), note=f"pi[{i}] is {j}" + (f": `{p[:j]}` starts and ends `{p[:i+1]}`." if j else f": no border, since no prefix ends at this `{p[i]}`."))
@end

Why is this O(m)? `j` goes up by at most 1 for each `i`, so at most m times in total. Every fall back makes `j` smaller, and `j` never goes below 0. So the `while` loop goes round at most m times in all.

@predict py Work it out on paper first
def prefix_function(p):
    pi = [0] * len(p)
    for i in range(1, len(p)):
        j = pi[i - 1]
        while j and p[i] != p[j]:
            j = pi[j - 1]
        if p[i] == p[j]:
            j += 1
        pi[i] = j
    return pi

print(prefix_function("aabaaab"))
== options
[0, 1, 0, 1, 2, 2, 3]
[0, 1, 0, 1, 2, 0, 1]
[0, 1, 0, 1, 2, 3, 4]
== output
[0, 1, 0, 1, 2, 2, 3]
== why
At the sixth letter the border `aa` wants a `b` next and gets an `a`. Its own border `a` can be extended, giving 2. Giving up there, without trying that shorter border, is the usual slip.
@end

@code py Build the table
Return the prefix function of `p`, in O(len(p)).
== starter
def prefix_function(p):
    pi = [0] * len(p)
    return pi
== solution
def prefix_function(p):
    pi = [0] * len(p)
    for i in range(1, len(p)):
        j = pi[i - 1]
        while j and p[i] != p[j]:
            j = pi[j - 1]
        if p[i] == p[j]:
            j += 1
        pi[i] = j
    return pi
== tests
check("abacabab", prefix_function("abacabab"), [0, 0, 1, 0, 1, 2, 3, 2])
check("fall back, not reset", prefix_function("aabaaab"), [0, 1, 0, 1, 2, 2, 3])
check("empty", prefix_function(""), [])
class Counted(str):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return str.__getitem__(self, i)
prefix_function(Counted("a" * 300))
check("linear number of letter reads", Counted.reads <= 2000, True)
== wrong
def prefix_function(p):
    pi = [0] * len(p)
    for i in range(1, len(p)):
        j = pi[i - 1]
        if j and p[i] != p[j]:
            j = 0
        if p[i] == p[j]:
            j += 1
        pi[i] = j
    return pi
== wrong
def prefix_function(p):
    return [max(k for k in range(i + 1) if p[:k] == p[i + 1 - k:i + 1]) for i in range(len(p))]
== hint
Start from `j = pi[i - 1]`. While the letters differ and `j` isn't 0, what replaces `j`?
== why
Setting `j` to 0 throws away shorter borders that might still extend. This way of matching is called KMP, after Knuth, Morris and Pratt, who published it in 1977.
@end

## Matching

Run the same machine over the text. The invariant: after reading a text letter, `j` is the length of the longest beginning of the pattern that **ends at that letter**. When `j` reaches the pattern's length, you have a match ending here. Then set `j = pi[j-1]`, so that an overlapping match can still be found.

@viz The text pointer only moves forward
== draw
text, p = "abacabacabab", "abacabab"
pi = [0] * len(p)
for i in range(1, len(p)):
    j = pi[i - 1]
    while j and p[i] != p[j]:
        j = pi[j - 1]
    pi[i] = j + (p[i] == p[j])
def pic(i, j, **kw):
    off = i - j
    row = [""] * len(text)
    for k, ch in enumerate(p):
        if 0 <= off + k < len(text):
            row[off + k] = ch
    return (array(text, name="text", hi=i), array(row, name="pattern", **kw), vars(i=i, matched=j))
j = 0
for i, ch in enumerate(text):
    while j and ch != p[j]:
        extra = {"ask": (f"{j} letters matched, and pi[{j - 1}] is {pi[j - 1]}. What is compared next with text letter {i}?", [f"pattern letter {pi[j - 1]}", "pattern letter 0", f"pattern letter {j}"])}
        show(*pic(i, j, bad=i, ok=range(i - j, i)), note=f"`{ch}` isn't `{p[j]}`. The last {j} text letters are `{p[:j]}`.", **extra)
        show(*pic(i, pi[j - 1], ok=range(i - pi[j - 1], i)), note=f"Slide the pattern so that its border `{p[:pi[j-1]]}` sits under the same text letters. The text position stays at {i}.")
        j = pi[j - 1]
    if ch == p[j]:
        j += 1
    show(*pic(i, j if j else 0, ok=range(i + 1 - j, i + 1)) if j else pic(i, 0), note=f"Read `{ch}`: {j} letter{'' if j == 1 else 's'} of the pattern now end here." + (" That is all of it: a match." if j == len(p) else ""))
    if j == len(p):
        break
@end

The same counting argument gives O(n) for the text, so O(n + m) in all.

@code py Every occurrence
Return the starting position of every occurrence of `pattern` in `text`, overlaps included. `pattern` isn't empty.
== starter
def find_all(text, pattern):
    return []
== solution
def find_all(text, pattern):
    pi = [0] * len(pattern)
    for i in range(1, len(pattern)):
        j = pi[i - 1]
        while j and pattern[i] != pattern[j]:
            j = pi[j - 1]
        pi[i] = j + (pattern[i] == pattern[j])
    out, j = [], 0
    for i, ch in enumerate(text):
        while j and ch != pattern[j]:
            j = pi[j - 1]
        if ch == pattern[j]:
            j += 1
        if j == len(pattern):
            out.append(i - j + 1)
            j = pi[j - 1]
    return out
== tests
check("overlaps", find_all("aaaa", "aa"), [0, 1, 2])
check("two places", find_all("abacabacabab", "abacab"), [0, 4])
check("no match", find_all("abc", "d"), [])
check("pattern longer than text", find_all("ab", "abc"), [])
check("needs the fall back", find_all("aaabaaaab", "aaaab"), [4])
class Counted(str):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return str.__getitem__(self, i)
find_all(Counted("a" * 2000), Counted("a" * 500))
check("doesn't restart at every position", Counted.reads <= 15000, True)
== wrong
def find_all(text, pattern):
    return [i for i in range(len(text) - len(pattern) + 1) if text[i:i + len(pattern)] == pattern]
== wrong
def find_all(text, pattern):
    out, j = [], 0
    for i, ch in enumerate(text):
        if ch != pattern[j]:
            j = 0
        if ch == pattern[j]:
            j += 1
        if j == len(pattern):
            out.append(i - j + 1)
            j = 0
    return out
== hint
Build the table for the pattern first. Then keep `j`, the number of pattern letters matched so far.
== hint
After a full match, carry on with `j = pi[j - 1]`.
== why
Resetting to 0 loses matches that overlap, or that began inside a failed attempt.
@end

## The smallest repeating block

A border of length `L` says `s[k] == s[k + n - L]` for every `k < L`: the string repeats with step `n - L`. The longest border gives the smallest such step, `n - pi[-1]`. If that step divides `n`, the string is that block written several times.

@code py The wallpaper tile
`strip` is a row of pattern letters. Return the shortest block that, repeated a whole number of times, gives exactly `strip`.
== starter
def tile(strip):
    return strip
== solution
def tile(strip):
    n = len(strip)
    pi = [0] * n
    for i in range(1, n):
        j = pi[i - 1]
        while j and strip[i] != strip[j]:
            j = pi[j - 1]
        pi[i] = j + (strip[i] == strip[j])
    step = n - pi[-1] if n else 0
    if n and n % step == 0:
        return strip[:step]
    return strip
== tests
check("three times", tile("abcabcabc"), "abc")
check("one letter", tile("aaaa"), "a")
check("a border but no tile", tile("abcab"), "abcab")
check("nothing repeats", tile("abcd"), "abcd")
check("longer block", tile("aabaaabaaaba"), "aaba")
== wrong
def tile(strip):
    n = len(strip)
    pi = [0] * n
    for i in range(1, n):
        j = pi[i - 1]
        while j and strip[i] != strip[j]:
            j = pi[j - 1]
        pi[i] = j + (strip[i] == strip[j])
    return strip[:n - pi[-1]] if n else strip
== hint
Compare `len(strip)` with `len(strip) - pi[-1]`.
== why
`abcab` has the step 3, but 3 doesn't divide 5, so two copies of `abc` don't give it.
@end

@deep Why no other block can work when n - pi[-1] doesn't divide n
Suppose a block of length `k` does tile the string, and let `p = n - pi[-1]` be the smallest step, so `p <= k <= n / 2`. A theorem by Fine and Wilf says that a string of length at least `p + k` with steps `p` and `k` also has the step `gcd(p, k)`. Since `p` is the smallest, the gcd must be `p`, so `p` divides `k`, and `k` divides `n`.
@end

## Comparing by numbers: the rolling hash

Another idea: turn the pattern into one number and compare each window's number with it. Treat the letters as digits in base `B`, and keep the remainder modulo `M` so the number stays small. This is a **hash**, as in the lesson on hash tables.

The point is that the next window's hash comes from the last one in O(1). Multiply by `B`, add the letter coming in, and subtract the letter going out, which is now worth \( B^m \).

@viz A window of three, with a tiny modulus
a is 1, b is 2, and so on. B is 10 and M is 13, chosen small to show what goes wrong.
== draw
text, pat, B, M = "abbacab", "cab", 10, 13
val = lambda c: ord(c) - 96
def h(s):
    v = 0
    for c in s:
        v = (v * B + val(c)) % M
    return v
want, m = h(pat), len(pat)
cur = h(text[:m])
for start in range(len(text) - m + 1):
    if start:
        cur = (cur * B + val(text[start + m - 1]) - val(text[start - 1]) * B**m) % M
    hit, real = cur == want, text[start:start + m] == pat
    extra = {}
    if start == 0:
        extra = {"ask": ("The pattern cab hashes to 0. If a window also hashes to 0, is it cab?", ["not necessarily", "yes"])}
    show(array(text, name="text", window=(start, start + m - 1), ok=range(start, start + m) if hit and real else None, bad=range(start, start + m) if hit and not real else None), vars(window_hash=cur, pattern_hash=want), note=f"Window `{text[start:start+m]}` hashes to {cur}. " + ("Equal, and the letters agree: a match." if hit and real else "Equal, but the letters differ: a **collision**." if hit else "Not equal, so this window can't be the pattern."), **extra)
@end

Different hashes prove the strings differ. Equal hashes prove nothing, because many strings share each remainder. So compare the letters on every hit. With a large prime such as `M = 2**61 - 1`, false hits become very rare, and a base chosen at random stops anyone preparing inputs that collide.

@spot py This search sometimes reports a position that isn't a match. Which line is to blame?
== code
def find(text, pat, B, M):
    want = h(pat, B, M)  ~~ hashing the pattern once is right
    for i in range(len(text) - len(pat) + 1):  ~~ the range covers every window
        if h(text[i:i + len(pat)], B, M) == want:
            return i  #!!
    return -1  ~~ correct when nothing matched
== why
The function returns on equal hashes without looking at the letters. It should return only if `text[i:i + len(pat)] == pat` too. (It also hashes each window from scratch, which is slow, but that doesn't give wrong answers.)
@end

## Two questions, answered with these tools

**The longest stretch that appears twice.** If some stretch of length `L` repeats, then so do its first `L - 1` letters. So the answers for L = 1, 2, 3, ... go yes, yes, yes, no, no, and you can binary search for the last yes. Each test slides a hash over the text and looks in a dictionary.

@viz Searching for the longest repeat in banana
== draw
s = "banana"
lo, hi = 0, len(s) - 1
show(array(s), vars(lo=lo, hi=hi), note="The answer is a length from 0 to 5.")
while lo < hi:
    mid = (lo + hi + 1) // 2
    seen, found = {}, None
    for i in range(len(s) - mid + 1):
        w = s[i:i + mid]
        if w in seen:
            found = (seen[w], i)
            break
        seen[w] = i
    extra = {"ask": ("banana: is there a stretch of 3 letters that appears twice?", ["yes, ana, overlapping itself", "no, two copies don't fit"])} if mid == 3 else {}
    if extra:
        show(array(s), vars(lo=lo, hi=hi, length=mid), note="Test length 3.", **extra)
    if found:
        a, b = found
        show(array(s, ok=range(a, a + mid), hi=range(b, b + mid)), vars(lo=lo, hi=hi, length=mid), note=f"Length {mid}: `{s[a:a+mid]}` starts at {a} and again at {b}. The answer is at least {mid}.")
        lo = mid
    else:
        show(array(s), vars(lo=lo, hi=hi, length=mid), note=f"Length {mid}: every window is new, so the answer is below {mid}.")
        hi = mid - 1
show(array(s), vars(answer=lo), note=f"The longest repeated stretch has {lo} letters.")
@end

@code py The longest echo
Return the length of the longest stretch of `s` that occurs at two different places. The two may overlap. `s` can have 20,000 letters.
== starter
def longest_echo(s):
    return 0
== solution
def longest_echo(s):
    B, M = 131, 2**61 - 1

    def repeats(size):
        drop = pow(B, size, M)
        h, seen = 0, {}
        for i, ch in enumerate(s):
            h = (h * B + ord(ch)) % M
            if i >= size:
                h = (h - ord(s[i - size]) * drop) % M
            if i >= size - 1:
                start = i - size + 1
                window = s[start:i + 1]
                if any(s[k:k + size] == window for k in seen.get(h, [])):
                    return True
                seen.setdefault(h, []).append(start)
        return False

    lo, hi = 0, max(len(s) - 1, 0)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if repeats(mid):
            lo = mid
        else:
            hi = mid - 1
    return lo
== tests
check("banana", longest_echo("banana"), 3)
check("overlapping", longest_echo("aaaa"), 3)
check("nothing repeats", longest_echo("abcd"), 0)
check("empty and single", [longest_echo(""), longest_echo("x")], [0, 0])
check("far apart", longest_echo("maplemoonriverstonemaplemoon"), 9)
import random
random.seed(1)
block = "".join(random.choice("acgt") for _ in range(3000))
check("long input", longest_echo(block + "#" + block + "".join(random.choice("acgt") for _ in range(8000))) , 3000)
== wrong
def longest_echo(s):
    best = 0
    for size in range(1, len(s)):
        if any(s[i:i + size] in s[i + size:] for i in range(min(len(s), 200))):
            best = size
        else:
            break
    return best
== hint
Write `repeats(size)` first, returning True or False. Then search over `size`.
== hint
Keep a dictionary from hash to the start positions seen. On a hit, compare the actual letters.
== why
The second copy doesn't have to start after the first one ends. Binary search does about 15 passes of 20,000 letters each.
@end

**The shortest palindrome by adding letters in front.** You need the longest palindrome that starts at position 0: everything after it gets mirrored to the front. A beginning of `s` is a palindrome exactly when it equals an ending of `s` reversed. So build `s + "#" + s[::-1]` and take the last entry of its prefix function: the longest beginning of `s` that is also an end of the reversed copy. The `#`, which appears in neither, stops a border from running across the middle.

@viz The border of s # reversed s
== draw
s = "aacab"
t = s + "#" + s[::-1]
pi = [0] * len(t)
for i in range(1, len(t)):
    j = pi[i - 1]
    while j and t[i] != t[j]:
        j = pi[j - 1]
    pi[i] = j + (t[i] == t[j])
for i in (4, 5, len(t) - 1):
    extra = {"ask": ("Which beginning of aacab is the longest palindrome?", ["aa", "aacaa", "aaca"])} if i == 4 else {}
    show(array(t, name="s # reversed s", ok=range(pi[i]), hi=range(i + 1 - pi[i], i + 1)), array([pi[k] if k <= i else "" for k in range(len(t))], name="pi"), note={4: "First the table runs over s itself.", 5: "Nothing contains # twice, so its entry is 0 and no later border can be longer than s.", len(t) - 1: f"The last entry is {pi[-1]}: `{s[:pi[-1]]}` is the longest palindrome that s starts with."}[i], **extra)
show(array(s[pi[-1]:][::-1] + s, ok=range(len(s) - pi[-1])), note=f"Mirror the rest, `{s[pi[-1]:]}`, to the front.")
@end

@code py Make it read both ways
Return the shortest palindrome you can make by adding letters in front of `s`. `s` uses only lowercase letters.
== starter
def mirror_front(s):
    return s[::-1] + s
== solution
def mirror_front(s):
    t = s + "#" + s[::-1]
    pi = [0] * len(t)
    for i in range(1, len(t)):
        j = pi[i - 1]
        while j and t[i] != t[j]:
            j = pi[j - 1]
        pi[i] = j + (t[i] == t[j])
    return s[pi[-1]:][::-1] + s
== tests
check("example", mirror_front("aacab"), "bacaacab")
check("already a palindrome", mirror_front("level"), "level")
check("one repeated letter", mirror_front("aaaa"), "aaaa")
check("a long border across the middle", mirror_front("aaba"), "abaaba")
check("no start to reuse", mirror_front("abc"), "cbabc")
check("empty", mirror_front(""), "")
== wrong
def mirror_front(s):
    t = s + s[::-1]
    pi = [0] * len(t)
    for i in range(1, len(t)):
        j = pi[i - 1]
        while j and t[i] != t[j]:
            j = pi[j - 1]
        pi[i] = j + (t[i] == t[j])
    return s[pi[-1]:][::-1] + s if t else s
== hint
Which part of `s` can stay unmirrored? Describe it as something that starts `s` and ends `s[::-1]`.
== why
Without the separator, `aaba` followed by its reverse has a border of 5, longer than `s` itself.
@end

@why When to write these yourself
`pattern in text` and `text.find(pattern)` run in compiled code, so use them for a plain search. Write the table when you need what it knows, such as borders or periods, or when the text arrives one letter at a time. Use hashing when you compare many stretches with each other. KMP is certain and needs care with indices. Hashing is shorter to reason about, but gives up a guarantee: of a right answer if you skip the letter check, of speed if you keep it.
@end

@ask
? Can hashing replace KMP?
For finding a pattern, yes, with a letter comparison on each hit. The worst case is then O(nm) if many hits are real or false, while KMP stays O(n + m).
? Why a prime modulus?
It spreads remainders better than a modulus that shares factors with the base. It doesn't remove collisions.
? What about many patterns at once?
There is a structure that joins a trie with this fall-back idea, called Aho-Corasick. It's beyond this course.
@end

@card What is pi[i] in the prefix function? :: The length of the longest proper prefix of p[:i+1] that is also its suffix.
@card On a mismatch after j matched letters, what does KMP do? :: Sets j to pi[j-1] and compares again, without moving back in the text.
@card Why is KMP linear? :: j rises at most once per letter, and every fall back lowers it.
@card A rolling hash matches. What next? :: Compare the letters, because different strings can share a hash.
