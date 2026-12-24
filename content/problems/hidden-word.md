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
Can you trace the word through neighbouring cells (up, down, left, right) without using any cell twice?
== cases
["ABCE", "SFCS", "ADEE"], "ABCCED" => true
["ABCE", "SFCS", "ADEE"], "ABCB" => false
["A"], "A" => true
== hint
Start a search from every cell with the right first letter.
== hint
Mark a cell as used while you're beyond it, and free it when you come back.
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
== approach
Depth-first search that undoes its marks. After the first step there are only three directions left, because you came from the fourth.
== pitfalls
If you forget to free the cell, other paths through it are wrongly blocked.
== follow
Search for 10,000 words at once.
Put the words in a trie and walk the grid once, following the trie as you go.
