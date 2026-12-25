---
title: Find the word in the grid
pattern: Backtracking
level: 2
core: yes
lesson: dsa/backtracking
sig: hidden(grid:str[], word:str)->bool
time: O(cells · 3^L)
space: O(L)
decoys: O(cells · L), O(cells²), O(L²)
limits: up to 6 × 6 letters; word length L from 1 to 12
---
Each string in `grid` is one row of letters, all rows equally long. Can you trace `word` through neighbouring cells (up, down, left, right) without using any cell twice?

The first letter may be any cell, and each next letter must be next to the one before. Diagonal steps don't count. Capital and small letters are different. Return true if at least one such path exists, false otherwise. The grid and the word are never empty.
== cases
["ABCE", "SFCS", "ADEE"], "ABCCED" => true
["ABCE", "SFCS", "ADEE"], "ABCB" => false
["A"], "A" => true
["SEA", "EXT"], "SEAT"
["AA"], "AAA"
["CAA", "AAA", "BCD"], "AAB"
== notes
The path goes right twice, down, down and left.
The only B next to that C is the one already used.
A single cell spells a single letter.
== hint
You're standing on a cell that matches the third letter of the word. What do you need to know to decide whether this path can be completed?
== hint
You need the cell, how many letters are matched, and which cells the path already covers. A cell is off limits only while it's part of the current path, so it must become free again when you step back.
== hint
Start a search from every cell. Keep the position in the word and a set of cells on the current path. Add a cell before looking at its neighbours and remove it after.
== solution
def hidden(grid, word):
    rows, cols = len(grid), len(grid[0])
    used = set()

    def go(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols) or (r, c) in used or grid[r][c] != word[i]:
            return False
        used.add((r, c))
        found = go(r + 1, c, i + 1) or go(r - 1, c, i + 1) or go(r, c + 1, i + 1) or go(r, c - 1, i + 1)
        used.remove((r, c))
        return found

    return any(go(r, c, 0) for r in range(rows) for c in range(cols))
== brute
def hidden(grid, word):
    R, C = len(grid), len(grid[0])
    paths = [[(r, c)] for r in range(R) for c in range(C) if grid[r][c] == word[0]]
    for ch in word[1:]:
        paths = [p + [(r, c)] for p in paths for r in range(R) for c in range(C) if abs(r - p[-1][0]) + abs(c - p[-1][1]) == 1 and (r, c) not in p and grid[r][c] == ch]
    return bool(paths)
== gen
def gen(rng, n):
    R, C = rng.randint(1, 3), rng.randint(1, 3); return [["".join(rng.choice("AB") for _ in range(C)) for _ in range(R)], "".join(rng.choice("AB") for _ in range(rng.randint(1, 6)))]
== wrong
def hidden(grid, word):
    rows, cols = len(grid), len(grid[0])
    used = set()
    def go(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols) or (r, c) in used or grid[r][c] != word[i]:
            return False
        used.add((r, c))
        return go(r + 1, c, i + 1) or go(r - 1, c, i + 1) or go(r, c + 1, i + 1) or go(r, c - 1, i + 1)
    return any(go(r, c, 0) for r in range(rows) for c in range(cols))
== approach
A first attempt is to list every path of the right length and then compare its letters with the word. In a 6 × 6 grid there are hundreds of thousands of long paths, and thousands of them share the same wrong first two letters. Each one is walked to the end anyway.

A path that's wrong at letter 2 stays wrong however it continues. So compare **while walking**, and turn back at the first mismatch.

1. From every cell, call `go(r, c, 0)`.
2. If all letters are matched, answer true.
3. Turn back if the cell is outside the grid, already on the path, or has the wrong letter.
4. Otherwise mark it, try the four neighbours for the next letter, and unmark it.

Unmarking matters because the mark means "on the path I'm building now". After stepping back, the cell isn't on it, and a different route may need it. Every possible path is still considered unless a prefix of it already failed, so no answer is lost.

There are `cells` starting points. After the first step at most three neighbours are new, since one is where you came from, so a start costs about 3^L: O(cells · 3^L). The set and the waiting calls hold at most L entries: O(L).
== pitfalls
- Not freeing a cell on the way back. A dead end then blocks later routes: `["CAA", "AAA", "BCD"]` with `"AAB"` can give false.
- Never marking cells at all. `["AA"]` with `"AAA"` bounces between two cells and says true.
- Checking the letter before checking the bounds. Stepping off the bottom crashes, and a negative index reads the other side of the grid without any error.
== follow
Now you have 10,000 words to look for in the same grid. What would you change?
Searching once per word repeats the same walks. Put all the words in a trie, a tree with one branch per letter, and walk the grid once while moving down the trie. Stop as soon as no word starts with the letters walked so far, and remove words from the trie once found.
== draw
g = ["SEA", "EXT"]; word = "SEAT"
rows, cols = 2, 3
used = []
def pic(cur=None, bad=None, i=0): return (grid(g, hi=[cur] if cur else None, ok=[u for u in used if u != cur], bad=[bad] if bad else None), array(list(word), name="word", ok=range(i), hi=i if i < len(word) else None), vars(matched=i))
show(15, *pic(), note="Every cell is tried as a start. Only the S in the corner matches the first letter.")
def go(r, c, i):
    if i == len(word):
        show(7, *pic(i=i), note="All four letters are matched, so the answer is true. It travels back through every waiting call.")
        return True
    if not (0 <= r < rows and 0 <= c < cols) or (r, c) in used or g[r][c] != word[i]:
        if 0 <= r < rows and 0 <= c < cols and (r, c) not in used:
            show(9, *pic(bad=(r, c), i=i), note=f"This cell holds {g[r][c]}, but the path needs {word[i]}. Turn back at once, since nothing beyond it can help.")
        return False
    used.append((r, c))
    ask = ("This E has no A next to it. What happens to the E?", ["it is freed again", "it stays marked", "the whole search stops"]) if (r, c) == (1, 0) else None
    show(10, *pic(cur=(r, c), i=i + 1), note=f"{g[r][c]} matches, so it joins the path. Now look for {word[i + 1]} next to it." if i + 1 < len(word) else f"{g[r][c]} matches the last letter.", ask=ask)
    found = go(r + 1, c, i + 1) or go(r - 1, c, i + 1) or go(r, c + 1, i + 1) or go(r, c - 1, i + 1)
    used.remove((r, c))
    if not found:
        show(12, *pic(i=i), note=f"No neighbour of this {g[r][c]} led anywhere. Unmark it and go back one letter.")
    return found
go(0, 0, 0)
