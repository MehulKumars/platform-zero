---
title: The letter garden
pattern: Trie
level: 3
core: yes
lesson: dsa/tries
sig: find_names(garden:str[], names:str[])->str[]
cmp: set
time: O(cells · 3^L)
space: O(total letters)
decoys: O(names · cells), O(cells + total letters), O(cells²)
limits: garden up to 12 × 12; up to 5,000 names of 1 to 10 lowercase letters
---
A botanical garden hides plant names in a square of letter tiles, given row by row in `garden`. A name is hidden if you can spell it by stepping from tile to tile up, down, left or right, without using a tile twice within that name. Different names may share tiles. Return every name from `names` that's hidden, each once, in any order. An empty garden or list gives `[]`.
== cases
["fig", "ern", "ony"], ["fig", "fern", "fir", "yew"] => ["fig", "fern", "fir"]
["ab", "cd"], ["abdc", "abcd", "aba"] => ["abdc"]
["a"], ["a", "aa", "a"] => ["a"]
[], ["ivy"] => []
["ivy"], [] => []
["ivx", "xyx"], ["iv", "ivy", "ivyx"] => ["iv", "ivy", "ivyx"]
["aaa"], ["aaaa", "aaa", "b"] => ["aaa"]
== notes
"fern" turns corners: f, e, r, n. There's no y next to an e, so "yew" is missing.
b and c aren't neighbours, and "aba" would need the same a twice.
One tile can't spell "aa", and "a" is reported once.
== hint
If you search for the names one at a time, how much of the work for "fig" do you repeat for "fir"?
== hint
Put all names into one tree of letters. Then walk the garden once from every tile, moving down the tree as you move across the tiles.
== hint
Carry the current tree node into the grid search. Stop when it has no child for the next tile's letter, record a name when you reach its end, and unmark the tile on the way back.
== solution
def find_names(garden, names):
    root = {}
    for name in names:
        node = root
        for c in name:
            node = node.setdefault(c, {})
        node["$"] = name
    rows = len(garden)
    cols = len(garden[0]) if rows else 0
    found = []
    used = set()

    def walk(r, c, parent):
        letter = garden[r][c]
        node = parent.get(letter)
        if node is None:
            return
        if "$" in node:
            found.append(node.pop("$"))
        used.add((r, c))
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols and (y, x) not in used:
                walk(y, x, node)
        used.remove((r, c))
        if not node:
            del parent[letter]

    for r in range(rows):
        for c in range(cols):
            walk(r, c, root)
    return found
== brute
def find_names(garden, names):
    cells = {(r, c): ch for r, row in enumerate(garden) for c, ch in enumerate(row)}
    paths = [((p,), ch) for p, ch in cells.items()]
    spelled = set()
    longest = max((len(n) for n in names), default=0)
    pre = {n[:i] for n in names for i in range(len(n) + 1)}
    while paths:
        path, w = paths.pop()
        spelled.add(w)
        r, c = path[-1]
        for q in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if q in cells and q not in path and w + cells[q] in pre:
                paths.append((path + (q,), w + cells[q]))
    return [n for n in set(names) if n in spelled]
== gen
def gen(rng, n):
    R, C = rng.randint(1, 3), rng.randint(1, 3)
    garden = ["".join(rng.choice("ab") for _ in range(C)) for _ in range(R)]
    return [garden, ["".join(rng.choice("abc" if rng.random() < 0.1 else "ab") for _ in range(rng.randint(1, 5))) for _ in range(n)]]
def big(rng):
    letters = "bcdefghijklmnopqrstuvwxyz"
    names = ["aaaaa" + x + y + z for x in letters for y in letters for z in letters]
    return [["a" * 12] * 12, rng.sample(names, 5000)]
== slow
def find_names(garden, names):
    rows = len(garden)
    cols = len(garden[0]) if rows else 0
    def search(r, c, name, i, used):
        if garden[r][c] != name[i]:
            return False
        if i == len(name) - 1:
            return True
        used.add((r, c))
        hit = any(0 <= y < rows and 0 <= x < cols and (y, x) not in used and search(y, x, name, i + 1, used)
                  for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)))
        used.remove((r, c))
        return hit
    return [n for n in set(names) if any(search(r, c, n, 0, set()) for r in range(rows) for c in range(cols))]
== wrong
def find_names(garden, names):
    rows, cols = len(garden), len(garden[0]) if garden else 0
    def search(r, c, name, i):
        if not (0 <= r < rows and 0 <= c < cols) or garden[r][c] != name[i]:
            return False
        if i == len(name) - 1:
            return True
        return any(search(y, x, name, i + 1) for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)))
    return [n for n in set(names) if any(search(r, c, n, 0) for r in range(rows) for c in range(cols))]
== approach
The first solution takes each name in turn and searches the garden for it: start on every tile with the right first letter, step to neighbours that match the next letter, and back up when stuck. With thousands of names this walks the same tiles again and again. `fig` and `fir` trace the same `f`, `i` separately.

Turn it around: walk the garden once and look for all the names at the same time. Put the names into a **trie**, a tree with one branch per letter, so that names with a shared beginning share a path. While walking the tiles, keep the tree node that matches the letters walked so far. If that node has no child for a neighbour's letter, no name continues that way, and the whole direction is dropped.

1. Build the trie and store each name at its last node.
2. From every tile, search depth first, moving through tiles and trie together.
3. When a node holds a name, record it and remove it, so it's reported once.
4. Unmark the tile when backing up.
5. Delete trie branches that have nothing left to find.

From each tile the path has 4 first steps and then at most 3 onward, so about O(cells · 3^L), however many names there are. The trie takes O(total letters).
== pitfalls
Not marking used tiles. In `["ab", "cd"]`, `aba` would be found by stepping back onto the same `a`.
Not unmarking them afterwards. A tile taken by a dead end stays blocked, and `abdc` or a later name is missed.
Reporting a name once per route. `["a"]` can be asked for `a` twice, and larger gardens spell a name in several places. Remove the end mark when you record it.
Stopping at the first name you reach. `iv`, `ivy` and `ivyx` lie on one path and all count.
== follow
Diagonal steps are now allowed too. What changes, and what does it cost?
Only the list of neighbours changes, from 4 to 8. The bound becomes about `cells · 7^L`, because from each tile up to 7 unused neighbours remain. Pruning with the trie matters even more, and you can also drop up front any name that needs more copies of a letter than the garden has.
== draw
garden = ["fig", "erx", "ony"]; names = ["fig", "fir", "fern", "yew"]
nodes = ["all", "f", "fi", "fig", "fir", "fe", "fer", "fern", "y", "ye", "yew"]
at = {"all": (2.2, 0), "f": (1, 1), "fi": (0.4, 2), "fig": (0, 3), "fir": (0.9, 3), "fe": (2, 2), "fer": (2, 3), "fern": (2, 4), "y": (3.6, 1), "ye": (3.6, 2), "yew": (3.6, 3)}
edges = [(("all" if len(n) == 1 else n[:-1]), n) for n in nodes[1:]]
found = []; path = []
def view(word=None):
    left = [w for w in names if w not in found]
    live = {"all"} | {w[:i] for w in left for i in range(1, len(w) + 1)}
    return [grid(garden, hi=path[-1:] and [path[-1]], ok=path[:-1]), graph(edges, nodes=nodes, at=at, directed=True, hi=word, dim=[n for n in nodes if n not in live], sub={w: "name" for w in left}), queue(found, name="found")]
show(3, *view(), note="All four names go into one tree. fig and fir share f and i.")
def walk(r, c, pre):
    w = pre + garden[r][c]
    live = [n for n in names if n not in found]
    if not any(n.startswith(w) for n in live):
        return
    path.append((r, c))
    hit = w in live
    if hit: found.append(w)
    show(20 if hit else 21, *view(w), note=(f"{w} is a whole name. Record it once and drop its mark." if hit else (f"Tile {w[-1]} fits: the tree has a branch for {w}." if pre else f"Start on tile {w}. The tree has names beginning with {w}.")), **({"ask": ("From this i, which neighbour letters continue a name?", ["g and r", "only g", "x and e"])} if w == "fi" else {}))
    for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        if 0 <= y < 3 and 0 <= x < 3 and (y, x) not in path:
            walk(y, x, w)
    path.pop()
for r in range(3):
    for c in range(3):
        walk(r, c, "")
        if (r, c) == (0, 0):
            show(27, *view(), note="Everything reachable from the f is done. Branches with nothing left to find are pruned (greyed).")
show(29, *view(), note="Every tile has had its turn. Most tiles stopped at once, because no name starts with their letter. yew was never completed: no e touches the y.")
