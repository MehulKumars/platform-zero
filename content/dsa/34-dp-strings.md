---
title: Dynamic programming on strings
goal: Compare two strings, or one with itself, one cell at a time.
min: 55
needs: dsa/dp-grids
---
`git diff` shows which lines two versions of a file share. A spell checker finds the word closest to your typo. Both compare two sequences, and both can use one kind of table.

The first question: what's the longest **subsequence** two words share? Remember, a subsequence keeps the order and may skip letters. Try it by filling a table.

@sim table
Each cell says how long the longest common subsequence is for the parts of the two words up to that row and column. Work each one out from its neighbours.
== why
When the two letters match you take the diagonal cell and add 1. When they don't, you take the better of the cell above and the cell to the left. The next section shows why those are the only cases.
@end

## The state: a pair of prefixes

A **prefix** is the first so many letters of a string, possibly none. Let `L[i][j]` be the length of the longest common subsequence of the first i letters of `a` and the first j letters of `b`.

Look at the two last letters, `a[i-1]` and `b[j-1]`. The index is one less than i because string positions start at 0 and the prefix lengths start at "no letters".

@rule Longest common subsequence
1. If i or j is 0, `L[i][j] = 0`: an empty prefix shares nothing.
2. If `a[i-1] == b[j-1]`: `L[i-1][j-1] + 1`. Pair the two letters and solve what's left.
3. Otherwise: `max(L[i-1][j], L[i][j-1])`. The two letters can't both be the end of the shared part, so drop one or the other.

The table has (len(a)+1) × (len(b)+1) cells, so time and space are O(mn) for lengths m and n.
@end

Is it safe to pair matching letters at once? Take any best answer. If it uses neither last letter, you could add them and do better. If it uses one of them paired with an earlier letter, you can move that pairing to the two last letters and lose nothing.

@viz LCS of "crane" and "trace", then the walk back
The row and column headed with a dash are the empty prefixes.
== draw
a, b = "crane", "trace"
rows, cols = ["-"] + list(a), ["-"] + list(b)
L = [[0] * (len(b) + 1)] + [[0] + [""] * len(b) for _ in a]
def pic(**kw):
    return grid([list(r) for r in L], row_names=rows, col_names=cols, name="L", **kw)
show(pic(), note="The empty prefixes give a row and a column of zeros.")
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        same = a[i - 1] == b[j - 1]
        L[i][j] = L[i - 1][j - 1] + 1 if same else max(L[i - 1][j], L[i][j - 1])
        if (i, j) in [(1, 3), (1, 4), (2, 2), (3, 1), (3, 3), (4, 4), (5, 5)]:
            src = [(i - 1, j - 1)] if same else [(i - 1, j), (i, j - 1)]
            value = L[i][j]
            if (i, j) == (3, 3):
                L[i][j] = ""
                show(pic(hi=(i, j)), note="Next: row `a` and column `a`. The letters match.", ask=("Which cell does this one use?", ["the diagonal, plus 1", "the larger of up and left", "the left one, plus 1"]))
                L[i][j] = value
            show(pic(hi=src, ok=(i, j)), note=f"`{a[i - 1]}` and `{b[j - 1]}` match: diagonal {L[i - 1][j - 1]} plus 1 is {value}." if same else f"`{a[i - 1]}` and `{b[j - 1]}` differ: the larger of up ({L[i - 1][j]}) and left ({L[i][j - 1]}) is {value}.")
    show(pic(ok=[(i, j) for j in range(1, len(b) + 1)]), note=f"The row for `{a[:i]}` is filled.")
i, j, found, path = len(a), len(b), "", []
while i and j:
    path.append((i, j))
    if a[i - 1] == b[j - 1]:
        found = a[i - 1] + found
        show(pic(hi=(i, j), ok=path), vars(found=found), note=f"Walking back. The letters match, so `{a[i - 1]}` belongs to the answer. Step diagonally.")
        i, j = i - 1, j - 1
    else:
        up = L[i - 1][j] >= L[i][j - 1]
        show(pic(hi=(i, j), ok=path), vars(found=found), note=f"`{a[i - 1]}` and `{b[j - 1]}` differ. This value came from the {'cell above' if up else 'cell on the left'}, so go there.")
        if up: i -= 1
        else: j -= 1
show(pic(ok=path), vars(found=found), note=f"An edge is reached. The shared subsequence is `{found}`, length {L[len(a)][len(b)]}.")
@end

The walk back is how you get the letters and not only the count: at each cell, repeat the test that filled it and go where the value came from.

@code py The shared letters
Return one longest common subsequence of `a` and `b`, as a string.
== starter
def lcs(a, b):
    return ""
== solution
def lcs(a, b):
    m, n = len(a), len(b)
    L = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            L[i][j] = L[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(L[i - 1][j], L[i][j - 1])
    i, j, found = m, n, []
    while i and j:
        if a[i - 1] == b[j - 1]:
            found.append(a[i - 1])
            i, j = i - 1, j - 1
        elif L[i - 1][j] >= L[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return "".join(reversed(found))
== tests
def inside(s, t):
    it = iter(t)
    return all(ch in it for ch in s)
def good(a, b, length):
    s = lcs(a, b)
    return len(s) == length and inside(s, a) and inside(s, b)
check("crane and trace", good("crane", "trace", 3), True)
check("the first letters count", good("ab", "ab", 2), True)
check("nothing shared", lcs("abc", "xyz"), "")
check("one empty", lcs("", "abc"), "")
check("longer", good("intention", "execution", 5), True)
== wrong
def lcs(a, b):
    best = ""
    for i in range(len(a)):
        for j in range(i + 1, len(a) + 1):
            if a[i:j] in b and j - i > len(best):
                best = a[i:j]
    return best
== wrong
def lcs(a, b):
    L = [[""] * len(b) for _ in a]
    for i in range(1, len(a)):
        for j in range(1, len(b)):
            L[i][j] = L[i - 1][j - 1] + a[i] if a[i] == b[j] else max(L[i - 1][j], L[i][j - 1], key=len)
    return L[-1][-1] if L and L[0] else ""
== hint
Fill the table of lengths first, size (len(a)+1) by (len(b)+1).
== hint
Start in the bottom right. Match: keep the letter, go diagonally. Otherwise go to the larger of up and left.
== why
The first wrong answer finds a shared **substring**, a stretch of neighbours. The second makes the table the same size as the strings, so it has no empty row and never compares the first letters.
@end

## Edit distance

How many single-letter edits turn `a` into `b`? An edit inserts, deletes or replaces one letter. `D[i][j]` is that number for the first i letters of `a` and the first j of `b`.

The base cases aren't zero here. Turning i letters into nothing takes i deletions, and building j letters from nothing takes j insertions. If the last letters match, they cost nothing: `D[i-1][j-1]`. Otherwise the last edit is one of three, and you add 1 to the smallest of:

| Last edit | Cell | What's left to do |
|---|---|---|
| delete `a[i-1]` | up, `D[i-1][j]` | turn the shorter `a` into all of `b` |
| insert `b[j-1]` | left, `D[i][j-1]` | turn all of `a` into the shorter `b` |
| replace one with the other | diagonal, `D[i-1][j-1]` | match what's before both |

@viz From "sun" to "sand"
Every cell is the cheapest way to turn one prefix into another.
== draw
a, b = "sun", "sand"
D = [[j for j in range(len(b) + 1)]] + [[i] + [""] * len(b) for i in range(1, len(a) + 1)]
def pic(**kw):
    return grid([list(r) for r in D], row_names=["-"] + list(a), col_names=["-"] + list(b), name="D", **kw)
show(pic(), note="Top row: insert that many letters. Left column: delete that many.")
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        same = a[i - 1] == b[j - 1]
        src = [(i - 1, j - 1)] if same else [(i - 1, j), (i, j - 1), (i - 1, j - 1)]
        value = D[i - 1][j - 1] if same else 1 + min(D[x][y] for x, y in src)
        if (i, j) == (2, 2):
            show(pic(hi=src), note="`su` to `sa`. The letters differ.", ask=("What's the cost here?", ["1", "2", "0"]))
        D[i][j] = value
        if (i, j) in [(1, 1), (1, 3), (2, 2), (3, 3), (3, 4)]:
            show(pic(hi=src, ok=(i, j)), note=f"Match: `{a[i - 1]}` stays, so copy the diagonal, {value}." if same else f"Differ: 1 plus the smallest of up {D[i - 1][j]}, left {D[i][j - 1]}, diagonal {D[i - 1][j - 1]} gives {value}.")
    show(pic(ok=[(i, j) for j in range(len(b) + 1)]), note=f"Row for `{a[:i]}` done.")
show(pic(ok=(len(a), len(b))), note="Two edits: replace `u` with `a`, then insert `d`.")
@end

@code py Edit distance
Return the fewest insertions, deletions and replacements that turn `a` into `b`. Keep only two rows of the table.
== starter
def edits(a, b):
    return 0
== solution
def edits(a, b):
    above = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        here = [i]
        for j, y in enumerate(b, 1):
            here.append(above[j - 1] if x == y else 1 + min(above[j], here[j - 1], above[j - 1]))
        above = here
    return above[-1]
== tests
check("kitten to sitting", edits("kitten", "sitting"), 3)
check("from nothing", edits("", "abc"), 3)
check("to nothing", edits("abc", ""), 3)
check("the same", edits("same", "same"), 0)
check("a shift costs two", edits("abcd", "bcda"), 2)
check("long ones finish", edits("a" * 500 + "b", "b" + "a" * 500), 2)
== wrong
def edits(a, b):
    return sum(x != y for x, y in zip(a, b)) + abs(len(a) - len(b))
== hint
The first row is 0, 1, 2 and so on. Each new row starts with i.
== hint
`above[j]` is up, `here[j-1]` is left, `above[j-1]` is the diagonal.
== why
Comparing position by position can't see that one deletion shifts everything into place. Two rows are enough for the number. To recover the edits themselves you'd need the whole table.
@end

## Cutting one string into words

`"catsanddogs"` has no spaces. Can it be cut into words from a list? One string needs one index: `ok[end]` says whether the first `end` letters can be cut up. The last choice is where the **last word** started: `ok[end]` is true if some `start` has `ok[start]` true and `s[start:end]` in the list.

@code py Put the spaces back
Return the string with single spaces between dictionary words, or `None` if it can't be cut. Words may repeat. Any valid cut is accepted.
== starter
def add_spaces(s, words):
    return None
== solution
def add_spaces(s, words):
    words = set(words)
    start_of = [None] * (len(s) + 1)
    start_of[0] = 0
    for end in range(1, len(s) + 1):
        for start in range(end):
            if start_of[start] is not None and s[start:end] in words:
                start_of[end] = start
                break
    if start_of[-1] is None:
        return None
    out, end = [], len(s)
    while end:
        out.append(s[start_of[end]:end])
        end = start_of[end]
    return " ".join(reversed(out))
== tests
words = ["cat", "cats", "and", "sand", "dog", "dogs", "a"]
def fine(s):
    r = add_spaces(s, words)
    return r is not None and r.replace(" ", "") == s and all(w in words for w in r.split())
check("cuts it", fine("catsanddogs"), True)
check("the longest first word is a trap", add_spaces("goalsa", ["goals", "go", "al", "sa"]), "go al sa")
check("impossible", add_spaces("catsandog", words), None)
check("empty", add_spaces("", words), "")
check("no exponential blow-up", add_spaces("a" * 300 + "b", ["a", "aa", "aaa"]), None)
== wrong
def add_spaces(s, words):
    out, i = [], 0
    while i < len(s):
        fits = [w for w in words if s.startswith(w, i)]
        if not fits:
            return None
        w = max(fits, key=len)
        out.append(w)
        i += len(w)
    return " ".join(out)
== hint
`ok[end]`: can the first `end` letters be cut into words? `ok[0]` is true.
== hint
For each end, try every start. Remember which start worked, and walk back from the end.
== why
Taking the longest word that fits is greedy and can leave a tail that nothing matches. The table tries every last word.
@end

## One string against itself

A **palindrome** reads the same both ways. For the longest palindromic **substring** you don't need a table: from each of the 2n-1 centres (on a letter or between two), widen while both ends match. That's O(n²) time and O(1) space.

For the longest palindromic **subsequence**, use a table on stretches. `P[l][r]` is the answer for `s[l..r]`. If the end letters match, it's `2 + P[l+1][r-1]`. Otherwise drop one end: `max(P[l+1][r], P[l][r-1])`. Every cell reads shorter stretches, so fill by increasing length, or go l from the end backwards.

@code py Longest mirrored subsequence
Return the length of the longest subsequence of `s` that's a palindrome.
== starter
def mirrored(s):
    return 0
== solution
def mirrored(s):
    n = len(s)
    P = [[0] * n for _ in range(n)]
    for l in range(n - 1, -1, -1):
        P[l][l] = 1
        for r in range(l + 1, n):
            if s[l] == s[r]:
                P[l][r] = 2 + P[l + 1][r - 1]
            else:
                P[l][r] = max(P[l + 1][r], P[l][r - 1])
    return P[0][n - 1] if n else 0
== tests
check("skipping letters", mirrored("bbbab"), 4)
check("two letters", mirrored("aa"), 2)
check("all different", mirrored("abc"), 1)
check("character", mirrored("character"), 5)
check("empty", mirrored(""), 0)
== wrong
def mirrored(s):
    best = 0
    for i in range(len(s)):
        for j in range(i + 1, len(s) + 1):
            if s[i:j] == s[i:j][::-1]:
                best = max(best, j - i)
    return best
== hint
State the stretch: `P[l][r]`. What can you say when `s[l] == s[r]`?
== hint
Loop `l` from the last index down to 0, and `r` upwards from `l`.
== why
There's a second route: the answer equals the LCS of `s` and `s` reversed. The wrong version looks for a substring.
@end

## Counting and interleaving

To **count** how many ways `t` appears as a subsequence of `s`, add up instead of taking a maximum. `N[i][j]` counts the ways for the first i letters of `s` and the first j of `t`. You can always leave `s[i-1]` unused: `N[i-1][j]`. If it equals `t[j-1]`, you can also use it: add `N[i-1][j-1]`. The empty `t` can be made in one way.

@predict py How many ways is "cat" hidden in "catat"?
def count(s, t):
    N = [1] + [0] * len(t)
    for ch in s:
        for j in range(len(t), 0, -1):
            if t[j - 1] == ch:
                N[j] += N[j - 1]
    return N[len(t)]

print(count("catat", "cat"), count("aaa", "aa"))
== options
2 2
3 3
3 2
== output
3 3
== why
In `catat` the letters can be taken from positions (0,1,2), (0,1,4) and (0,3,4). In `aaa` any two of the three letters work. The one row runs `j` downwards for the same reason as the knapsack: each letter of `s` is used once.
@end

**Interleaving** asks whether `c` can be formed by merging `a` and `b`, each keeping its order. Let `ok[i][j]` say that the first i of `a` and first j of `b` form the first i+j letters of `c`. The last letter of that came from `a` or from `b`, so check the cell above or the cell to the left, with the matching letter.

## Patterns with . and *

Here `.` matches any one letter, and `x*` means **zero or more copies of x**. The `*` belongs to the element before it. It never stands for any text on its own, the way it does in file names.

`M[i][j]` says whether the first i letters of the text match the first j characters of the pattern. When the pattern's last character is `*`, there are two choices:

1. **Zero copies:** ignore the `x*` pair, `M[i][j-2]`.
2. **One more copy:** the last text letter matches x, and the same pattern matches the rest, `M[i-1][j]`.

Otherwise the last pattern character must match the last letter, and then `M[i-1][j-1]` decides.

@code py Match a pattern
Return `True` if the **whole** text matches the pattern. Patterns are well formed: `*` never comes first or after another `*`.
== starter
def matches(text, pattern):
    return False
== solution
from functools import cache

def matches(text, pattern):
    @cache
    def M(i, j):
        if j == 0:
            return i == 0
        fits = lambda p: i > 0 and p in (".", text[i - 1])
        if pattern[j - 1] == "*":
            return M(i, j - 2) or (fits(pattern[j - 2]) and M(i - 1, j))
        return fits(pattern[j - 1]) and M(i - 1, j - 1)

    return M(len(text), len(pattern))
== tests
check("star repeats the letter before", matches("aaa", "a*"), True)
check("star allows zero copies", matches("b", "a*b"), True)
check("must cover everything", matches("ab", "a"), False)
check("dot star", matches("anything", ".*"), True)
check("star alone isn't any text", matches("abc", "a*"), False)
check("star must give some back", matches("aaa", "a*a"), True)
check("several stars", matches("aab", "c*a*b"), True)
check("empty text", matches("", "x*y*"), True)
== wrong
def matches(text, pattern):
    if not pattern:
        return not text
    if pattern.endswith("*"):
        return text.startswith(pattern[:-1])
    return pattern == text
== wrong
def matches(text, pattern):
    i = j = 0
    while j < len(pattern):
        if j + 1 < len(pattern) and pattern[j + 1] == "*":
            while i < len(text) and pattern[j] in (".", text[i]):
                i += 1
            j += 2
        elif i < len(text) and pattern[j] in (".", text[i]):
            i, j = i + 1, j + 1
        else:
            return False
    return i == len(text)
== hint
The state is how much of the text and how much of the pattern. What are the two things `x*` can do?
== hint
Skip the pair, or use one letter of the text and keep the pair.
== hint
With nothing left of the pattern, only empty text matches. An empty text can still match a pattern such as `x*`.
== why
The second wrong answer lets each star eat as much as it can and never gives any back, so `a*a` fails on `aaa`. The table tries both choices.
@end

@why Why a pair of prefixes is enough
When you decide what happens to the last letters, the rest of the problem is the same kind of problem on shorter prefixes. How you handled the later letters doesn't change which answers are possible earlier. So two numbers describe everything the future depends on, however many ways you got there.
@end

@ask
? How do I keep the indexes straight?
Make the table one bigger than each string. Then row i means "i letters", and the newest of them is `a[i-1]`.
? Can I always shrink to two rows?
For the length or cost, yes, when a cell reads only its row and the one above. You lose the ability to walk back.
@end

@card LCS: the two cases for L[i][j]? :: Letters match: diagonal + 1. Otherwise max(up, left).
@card Edit distance: which neighbour is which edit? :: Up deletes, left inserts, diagonal replaces (or keeps, at no cost, on a match).
@card What does x* mean in a pattern? :: Zero or more copies of x: skip the pair, or consume one matching letter and keep the pair.
