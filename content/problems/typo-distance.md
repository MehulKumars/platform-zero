---
title: Fixing a mistyped place name
pattern: String DP
level: 2
core: yes
lesson: dsa/dp-strings
sig: edits(a:str, b:str)->int
time: O(nm)
space: O(min(n, m))
decoys: O(n + m), O(3ⁿ), O((n + m) log(n + m))
limits: up to 1,500 letters in each name; lower case letters only
---
A parcel depot's scanner reads a place name as `a`, but the address book says `b`. One **edit** adds a letter anywhere, removes a letter, or changes one letter into another. Swapping two neighbouring letters is not a single edit.

Return the fewest edits that turn `a` into `b`. Equal names need `0`, and if one name is empty you need one edit for each letter of the other.
== cases
"stoke", "stock" => 2
"harlow", "arlo" => 2
"", "ely" => 3
"ashby", "ashby" => 0
"ab", "ba" => 2
"abc", "" => 3
"kitson", "sitsan" => 2
== notes
Add a `c` before the `k` and remove the final `e`.
Remove the first `h` and the final `w`.
Three letters have to be added.
== hint
Look at the last letter of each name. In the finished result, what are the only things that can have happened at the right-hand end?
== hint
If the last letters are equal, keep them for free. Otherwise the last step either changes a letter, removes the end of `a`, or adds the end of `b`. Each leaves a smaller question about two beginnings.
== hint
Make a table of "edits from the first `i` letters of `a` to the first `j` of `b`". The top row and left column count up 0, 1, 2 and so on. One row plus the old diagonal value is all you need to keep.
== solution
def edits(a, b):
    if len(b) > len(a):
        a, b = b, a
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        diag = row[0]
        row[0] = i
        for j, y in enumerate(b, 1):
            above = row[j]
            if x == y:
                row[j] = diag
            else:
                row[j] = 1 + min(diag, above, row[j - 1])
            diag = above
    return row[-1]
== brute
from functools import lru_cache

def edits(a, b):
    @lru_cache(None)
    def go(i, j):
        if i == len(a):
            return len(b) - j
        if j == len(b):
            return len(a) - i
        return min(go(i + 1, j) + 1, go(i, j + 1) + 1, go(i + 1, j + 1) + (a[i] != b[j]))
    return go(0, 0)
== wrong
def edits(a, b):
    return sum(x != y for x, y in zip(a, b)) + abs(len(a) - len(b))
== gen
def gen(rng, n):
    return ["".join(rng.choice("abc") for _ in range(rng.randint(0, n))) for _ in range(2)]
def big(rng):
    return ["".join(rng.choice("abcdefgh") for _ in range(1500)) for _ in range(2)]
== slow
def edits(a, b):
    def go(i, j):
        if i == 0 or j == 0:
            return i + j
        if a[i - 1] == b[j - 1]:
            return go(i - 1, j - 1)
        return 1 + min(go(i - 1, j - 1), go(i - 1, j), go(i, j - 1))
    return go(len(a), len(b))
== approach
Comparing letter 1 with letter 1, letter 2 with letter 2 and so on fails as soon as one letter is missing, because everything after it shifts.

So try the choices. Look at the two last letters. If they're equal, leave them and solve the rest. If not, try three things: change one into the other, remove `a`'s last letter, or add `b`'s last letter. Written as recursion that's three calls each time, and the same pair of beginnings is solved over and over.

There are only `n × m` pairs. Call `d[i][j]` the edits from the first `i` letters of `a` to the first `j` of `b`.

These three choices cover everything: in any list of edits, the last letter of the result was either produced from `a`'s last letter (kept or changed), or added, or else `a`'s last letter was removed.

1. Start with `0, 1, 2, …`: from nothing, you add `j` letters.
2. For each letter of `a`, set the first cell to `i` (remove them all).
3. If the letters match, copy the diagonal. Otherwise take 1 plus the smallest of diagonal, above and left.
4. Keep the old diagonal in a variable before it's overwritten.

Every cell takes constant time, so O(nm). Only one row is stored, and swapping the names to make the row shorter is safe because the distance is the same both ways.
== pitfalls
**Comparing position by position.** `"harlow"` to `"arlo"` then looks like 6 differences, but 2 edits do it.

**Leaving the edges at 0.** With `""` and `"ely"` the answer is 3. The first row and column are real answers, not blanks.

**Adding 1 on a match.** `"ashby"` to `"ashby"` must be 0.

**Counting a swap as one edit.** `"ab"` to `"ba"` costs 2 here.
== follow
Now swapping two neighbouring letters also counts as one edit. What changes?
A cell gets a fourth choice: if the last two letters of one beginning are the last two of the other in reverse, take 1 plus the cell two up and two left. You then keep three rows instead of one. This version doesn't edit a swapped pair again, which interviewers usually accept if you say so.
== draw
a, b = "coast", "cost"
cols = ["-"] + list(b)
table = [list(range(len(cols)))]
def names(): return ["-"] + list(a[:len(table) - 1])
show(4, grid(table, row_names=names(), col_names=cols), note="From an empty name, reaching the first `j` letters takes `j` additions. The code keeps only the newest row. Older rows stay here so you can follow.")
for i, x in enumerate(a, 1):
    table.append([i] + [0] * len(b))
    for j, y in enumerate(b, 1):
        above, left, diag = table[i - 1][j], table[i][j - 1], table[i - 1][j - 1]
        table[i][j] = diag if x == y else 1 + min(above, left, diag)
        if (i, j) == (3, 2):
            show(13, grid(table, hi=(i, j), ok=[(i - 1, j - 1), (i - 1, j), (i, j - 1)], row_names=names(), col_names=cols), vars(x=x, y=y), note=f"`{x}` and `{y}` differ. The choices are change ({diag}), remove `{x}` ({above}) or add `{y}` ({left}), plus this one edit. Removing is cheapest.", ask=("What goes in this cell?", [str(1 + min(above, left, diag)), str(2 + max(above, left, diag)), str(max(above, left, diag))]))
        elif x == y and i == j:
            show(11, grid(table, hi=(i, j), ok=(i - 1, j - 1), row_names=names(), col_names=cols), vars(x=x, y=y), note=f"Both end in `{x}`, so keep it. The cost is the diagonal, {diag}, with nothing added.")
    show(14, grid(table, hi=(i, len(b)), row_names=names(), col_names=cols), vars(x=x), note=f"Row for `{x}` done. Its last cell, {table[i][-1]}, is the cost of turning `{a[:i]}` into `{b}`.")
show(15, grid(table, ok=(len(a), len(b)), row_names=names(), col_names=cols), note=f"`{a}` becomes `{b}` in {table[-1][-1]} edit: remove the `a`.")
