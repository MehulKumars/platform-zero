---
title: Filing by pattern
pattern: String DP
level: 3
core: yes
lesson: dsa/dp-strings
sig: fits(name:str, pattern:str)->bool
time: O(nm)
space: O(nm)
decoys: O(n + m), O(2ⁿ), O(n²m)
limits: name and pattern up to 1,000 characters each; do not use a regular expression library
---
An archive sorts files with its own patterns. In a pattern, `.` stands for any one character. `*` means "the thing just before me, any number of times, including none". Every other character stands for itself.

Return `true` if the pattern describes the **whole** name, not only part of it. A `*` never comes first and two never touch. Names hold lower case letters, digits and dots. An empty pattern fits only an empty name.
== cases
"log7.txt", "log.*txt" => true
"aab", "c*a*b" => true
"report", "rep" => false
"", "a*b*" => true
"", "" => true
"a", "" => false
"", "." => false
"abbbc", "ab*c" => true
"ac", "ab*c" => true
"abcd", ".*" => true
"aaa", "a*a" => true
"ab", ".*c" => false
"ba", "a*" => false
"abab", "a.*b*b" => true
== notes
`log` matches itself, then `.*` covers `7.`, then `txt` matches.
`c*` is used zero times, `a*` twice, then `b`.
The pattern runs out after three letters, and it has to cover all six.
== hint
Look at the end of the pattern. If it isn't a `*`, what has to be true of the last character of the name?
== hint
A final `x*` has two choices: use it zero times, so remove both symbols from the pattern, or let it cover the last character of the name (which must suit `x`) and keep `x*` for more.
== hint
Keep a table `ok[i][j]`: do the first `i` characters of the name fit the first `j` symbols of the pattern? Start with `ok[0][0]`, and don't forget that row 0 can be true later, because of stars.
== solution
def fits(name, pattern):
    n, m = len(name), len(pattern)
    ok = [[False] * (m + 1) for _ in range(n + 1)]
    ok[0][0] = True
    for i in range(n + 1):
        for j in range(1, m + 1):
            if pattern[j - 1] == "*":
                more = i > 0 and pattern[j - 2] in (name[i - 1], ".")
                ok[i][j] = ok[i][j - 2] or (more and ok[i - 1][j])
            elif i > 0 and pattern[j - 1] in (name[i - 1], "."):
                ok[i][j] = ok[i - 1][j - 1]
    return ok[n][m]
== brute
import re

def fits(name, pattern):
    return re.fullmatch(pattern, name) is not None
== wrong
def fits(name, pattern):
    i = j = 0
    while j < len(pattern):
        if j + 1 < len(pattern) and pattern[j + 1] == "*":
            while i < len(name) and pattern[j] in (name[i], "."):
                i += 1
            j += 2
        elif i < len(name) and pattern[j] in (name[i], "."):
            i += 1
            j += 1
        else:
            return False
    return i == len(name)
== gen
def gen(rng, n):
    name = "".join(rng.choice("ab.") for _ in range(rng.randint(0, n)))
    pattern = "".join(rng.choice("ab.") + rng.choice(["", "", "*"]) for _ in range(rng.randint(0, 5)))
    return [name, pattern]
def big(rng):
    return ["a" * 800, "a*" * 400 + "b"]
== slow
def fits(name, pattern):
    def go(i, j):
        if j == len(pattern):
            return i == len(name)
        first = i < len(name) and pattern[j] in (name[i], ".")
        if j + 1 < len(pattern) and pattern[j + 1] == "*":
            return go(i, j + 2) or (first and go(i + 1, j))
        return first and go(i + 1, j + 1)
    return go(0, 0)
== approach
Walking both strings together works until a `*`. Then you don't know how many characters it should take. Taking as many as possible fails on `"aaa"` with `a*a`, so you have to try each amount. With several stars that recursion tries an enormous number of splits, and most of them reach the same point: "this much of the name is left, this much of the pattern is left".

Only `(n+1) × (m+1)` such points exist, so record a yes or no for each. `ok[i][j]` says whether the first `i` characters fit the first `j` symbols.

Look at the last symbol.

1. A letter or `.`: it must suit the last character, and the rest must fit: `ok[i-1][j-1]`.
2. A `*` after `x`, used zero times: drop both, `ok[i][j-2]`.
3. A `*` used at least once: the last character must suit `x`, and the shorter name must still fit the **same** pattern, `ok[i-1][j]`.

Keeping the `*` in case 3 is what allows any number of repeats without a loop. Cases 2 and 3 cover every possible count, so nothing is missed.

Each cell reads at most two earlier ones, so time and space are both O(nm).
== pitfalls
**Letting `*` grab everything it can.** `"aaa"` with `a*a` must leave one `a` for the end.

**Skipping row 0.** The empty name fits `a*b*`, so cells with `i = 0` still need filling.

**Reading `*` as "any text".** `a*` fits `""` and `aaa`, never `ab`.

**Accepting a partial match.** `"report"` doesn't fit `rep`.
== follow
Add `+`, meaning the thing before it one or more times.
`x+` is the same as `x` followed by `x*`, so you can rewrite the pattern first and change nothing else. In the table directly: the last character must suit `x`, and either `ok[i-1][j-2]` (that was the only one) or `ok[i-1][j]` (there were more).
== draw
name, pattern = "aab", "c*a*b"
n, m = len(name), len(pattern)
ok = [[False] * (m + 1) for _ in range(n + 1)]
ok[0][0] = True
rows, cols = ["-"] + list(name), ["-"] + list(pattern)
def pic(**marks):
    return grid([["T" if v else "." for v in r] for r in ok], row_names=rows, col_names=cols, **marks)
show(4, pic(hi=(0, 0)), note="`T` means this much of the name fits this much of the pattern. An empty pattern fits the empty name.")
for i in range(n + 1):
    for j in range(1, m + 1):
        if pattern[j - 1] == "*":
            more = i > 0 and pattern[j - 2] in (name[i - 1], ".")
            zero = ok[i][j - 2]
            ok[i][j] = zero or (more and ok[i - 1][j])
            if ok[i][j]:
                why = f"`{pattern[j - 2]}*` is used zero times: look two columns left." if zero else f"`{pattern[j - 2]}*` covers this `{name[i - 1]}`, and the shorter name already fitted the same pattern (the cell above)."
                show(9, pic(hi=(i, j), ok=(i, j - 2) if zero else (i - 1, j)), note=why, **({"ask": ("Which cell makes this one true?", ["the one above", "two to the left", "diagonally up and left"])} if (i, j) == (2, 4) else {}))
        elif i > 0 and pattern[j - 1] in (name[i - 1], "."):
            ok[i][j] = ok[i - 1][j - 1]
            if ok[i][j]:
                show(11, pic(hi=(i, j), ok=(i - 1, j - 1)), note=f"`{pattern[j - 1]}` suits `{name[i - 1]}`, and everything before both already fitted (diagonal).")
show(12, pic(ok=(n, m)), note=f"The bottom right cell is the whole name against the whole pattern: it {'fits' if ok[n][m] else 'does not fit'}.")
