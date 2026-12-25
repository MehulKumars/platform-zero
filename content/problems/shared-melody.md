---
title: The tune two birds share
pattern: String DP
level: 2
core: yes
lesson: dsa/dp-strings
sig: shared(a:str, b:str)->int
time: O(nm)
space: O(min(n, m))
decoys: O(n + m), O(2ⁿ), O((n + m) log(n + m))
limits: up to 1,500 notes in each song; notes are the letters a to g
---
A birdwatcher writes down two birds' songs, one letter per note. A tune is **shared** if its notes appear in both songs in the same order. Other notes may come between them, and the gaps don't have to match.

Given the songs `a` and `b`, return the number of notes in the longest shared tune. If they share no note, or either song is empty, return `0`.
== cases
"cegac", "gcac" => 3
"abcde", "edcba" => 1
"", "ceg" => 0
"a", "a" => 1
"aaaa", "aa" => 2
"gab", "abg" => 2
== notes
`c a c` appears in both, in that order. No four notes do.
The second song is the first one backwards, so any two shared notes come in the wrong order.
An empty song has no notes to share.
== hint
Look only at the last note of each song. If they're the same, what can you say about the tune? If they differ, can both of them be the tune's last note?
== hint
Same last note: use it, and solve the two songs without it. Different: at least one of the two is useless, so drop one, then the other, and keep the better answer. The smaller questions are always "the first `i` notes of `a` against the first `j` of `b`".
== hint
Fill those answers row by row, one row for each note of `a`. A cell needs only the cell above, the cell to the left and the one diagonally up and left, so one row and one extra variable are enough.
== solution
def shared(a, b):
    if len(b) > len(a):
        a, b = b, a
    row = [0] * (len(b) + 1)
    for x in a:
        diag = 0
        for j, y in enumerate(b, 1):
            above = row[j]
            if x == y:
                row[j] = diag + 1
            else:
                row[j] = max(above, row[j - 1])
            diag = above
    return row[-1]
== brute
from itertools import combinations

def shared(a, b):
    def inside(tune, song):
        rest = iter(song)
        return all(note in rest for note in tune)
    for size in range(len(a), 0, -1):
        if any(inside(t, b) for t in combinations(a, size)):
            return size
    return 0
== wrong
def shared(a, b):
    at = count = 0
    for x in a:
        k = b.find(x, at)
        if k >= 0:
            count += 1
            at = k + 1
    return count
== gen
def gen(rng, n):
    return ["".join(rng.choice("abc") for _ in range(rng.randint(0, n))) for _ in range(2)]
def big(rng):
    return ["".join(rng.choice("abcdefg") for _ in range(1500)) for _ in range(2)]
== slow
def shared(a, b):
    def best(i, j):
        if i == 0 or j == 0:
            return 0
        if a[i - 1] == b[j - 1]:
            return 1 + best(i - 1, j - 1)
        return max(best(i - 1, j), best(i, j - 1))
    return best(len(a), len(b))
== approach
The first idea is to compare the ends of the two songs and recurse. If the last notes match, count one and shorten both. If not, try shortening `a`, then try shortening `b`, and keep the larger answer. It's correct, but both tries soon shorten the other song too, so they ask about the same pair of beginnings again and again. The calls can double at every step.

There are only `n × m` different questions: "what's the answer for the first `i` notes of `a` and the first `j` of `b`?" Answer each once, small ones first.

Why the rule is right: when the two last notes match, some best tune ends by using them. A tune that doesn't could swap its final note for this pair and be as long. When they differ, they can't both be the tune's last note, so one of them can be thrown away.

1. Keep one row, with a column per note of the shorter song, all 0.
2. For each note of the other song, update the row from left to right.
3. On a match, take the old value diagonally up and left, plus 1. Otherwise take the larger of above and left.
4. Save the old value before overwriting it: it's the next cell's diagonal.

Each of the `n × m` cells costs constant time, and only one row of the shorter length is stored.
== pitfalls
**Taking the first match greedily.** With `"gab"` and `"abg"`, grabbing the `g` first leaves nothing after it. The answer is 2 (`a b`).

**Reading the diagonal too late.** `row[j - 1]` has already been updated for this note, so using it as the diagonal lets one note count twice: `"ab"` against `"aa"` would give 2.

**Confusing this with a shared unbroken run.** `"gab"` and `"ab"` share a run, but in `"cxa"` and `"ca"` the answer 2 skips the `x`.
== follow
Can you return the tune itself, not only its length?
Keep the whole table instead of one row. Start in the bottom right corner: on a match, record the note and step diagonally, otherwise step towards the larger neighbour. Reverse what you recorded. That costs O(nm) space.
== draw
a, b = "gecad", "gcad"
cols = ["-"] + list(b)
table = [[0] * len(cols)]
def names(): return ["-"] + list(a[:len(table) - 1])
show(4, grid(table, row_names=names(), col_names=cols), note="Row and column `-` mean no notes yet. Nothing can be shared with an empty song, so it's all 0. The code keeps only the latest row. The older rows stay in the picture so you can follow.")
for i, x in enumerate(a, 1):
    table.append([0] * len(cols))
    for j, y in enumerate(b, 1):
        above, left, diag = table[i - 1][j], table[i][j - 1], table[i - 1][j - 1]
        table[i][j] = diag + 1 if x == y else max(above, left)
        if x == y:
            show(10, grid(table, hi=(i, j), ok=(i - 1, j - 1), row_names=names(), col_names=cols), vars(x=x, y=y), note=f"`{x}` matches `{y}`. Take the diagonal {diag}, the answer without both notes, and add 1.", **({"ask": ("What goes in this cell?", [str(diag + 1), str(diag), str(diag + 2)])} if i == 3 else {}))
    show(12, grid(table, hi=(i, len(b)), row_names=names(), col_names=cols), vars(x=x), note=f"The row for `{x}` is complete. Cells without a match copied the larger of above and left, which is the same as dropping one of the two last notes.")
show(14, grid(table, ok=(len(a), len(b)), row_names=names(), col_names=cols), note=f"The bottom right cell compares the whole songs: {table[-1][-1]} shared notes.")
