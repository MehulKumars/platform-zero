---
title: Backtracking
goal: List every sequence of choices, and cut hopeless branches early.
min: 35
needs: dsa/recursion
---
You have three toppings, `a`, `b` and `c`, and you want every possible pizza, the plain one included. With nested loops you'd need one loop per topping, and you can't write a number of loops that depends on the input. Recursion can.

Build one pizza a decision at a time: take `a` or leave it, then the same for `b`, then `c`. Every finished set of decisions is one pizza, and each pizza has exactly one set of decisions. So walking every path lists all 2 × 2 × 2 = 8, with none missed and none twice.

@viz The tree of decisions for a, b, c
Each node shows what's chosen so far. Left means leave, right means take.
== code
def subsets(items):
    out, chosen = [], []
    def go(i):
        if i == len(items):
            out.append(chosen[:])
            return
        go(i + 1)
        chosen.append(items[i])
        go(i + 1)
        chosen.pop()
    go(0)
    return out
== draw
items = "abc"
names, edges, at = [], [], {}
def build(i, text, x, gap):
    name = (text or "{}") + "\u200b" * len(names)
    names.append(name)
    at[name] = (x, i)
    node = [name]
    if i < 3:
        for side, t in [(-1, text), (1, text + items[i])]:
            kid = build(i + 1, t, x + side * gap, gap / 2)
            edges.append((name, kid[0]))
            node.append(kid)
    return node
root = build(0, "", 2.5, 1.28)
chosen, done = [], []
def pic(here=None):
    return graph(edges, nodes=names, at=at, hi=here, ok=done, directed=True)
def go(node, i):
    if i == len(items):
        done.append(node[0])
        show(5, pic(node[0]), vars(chosen="".join(chosen) or "nothing", saved=len(done)), note=f"Every topping is decided. Save a copy of `chosen`.")
        return
    go(node[1], i + 1)
    chosen.append(items[i])
    show(8, pic(node[2][0]), vars(chosen="".join(chosen)), note=f"Everything without {items[i]} here has been listed. Now **choose** {items[i]} and explore.", ask=("When that branch is finished, what must chosen look like?", ["as it was before " + items[i] + " was added", "it keeps " + items[i]]) if i == 1 and chosen == ["a", "b"] else None)
    go(node[2], i + 1)
    chosen.pop()
    if i == 0 or (i == 1 and not chosen):
        show(10, pic(node[0]), vars(chosen="".join(chosen) or "nothing"), note=f"**Undo**: take {items[i]} out again, so the caller finds `chosen` the way it left it.")
show(1, pic(names[0]), vars(chosen="nothing"), note="Start with nothing chosen, deciding about `a`.")
go(root, 0)
show(12, pic(), vars(saved=len(done)), note="All 8 leaves have been visited.")
@end

This is **backtracking**: a walk through the tree of partial answers, going as deep as possible before trying the next branch. There's only one `chosen` list, shared by every call, which is why each change has to be reversed.

@rule The shape of every backtracking solution
1. **State**: what has been chosen so far.
2. **Stop**: when the state is a complete answer, save a **copy** of it.
3. **Choices**: for each option allowed here, **choose** it, **explore** by calling yourself, **undo** it.

The promise that makes it work: when a call returns, the shared state is exactly as it was before the call.
@end

@spot py This lists the ways to climb n steps in ones and twos. ways(3) gives three empty lists. Which line is to blame?
== code
def ways(n):
    out, path = [], []
    def go(left):
        if left == 0:
            out.append(path)  #!!
            return
        for step in (1, 2):
            if step <= left:  ~~ this stops the climb from overshooting
                path.append(step)
                go(left - step)
                path.pop()  ~~ the undo is needed, and it's right
    go(n)
    return out  ~~ it returns what was collected
== why
`path` is one list, and `out.append(path)` stores that very list three times. By the time the search ends, every step has been popped, so all three are empty. `path[:]` stores a copy of how it looks now.
@end

@code py Every subset
Return all subsets of `items`, including the empty one. Any order is fine.
== starter
def subsets(items):
    out = []
    chosen = []

    def go(i):
        # decide about items[i]: leave it out, or take it
        out.append(chosen)

    go(0)
    return out
== solution
def subsets(items):
    out = []
    chosen = []

    def go(i):
        if i == len(items):
            out.append(chosen[:])
            return
        go(i + 1)
        chosen.append(items[i])
        go(i + 1)
        chosen.pop()

    go(0)
    return out
== tests
s = lambda xs: sorted(sorted(x) for x in xs)
check("two items", s(subsets([1, 2])), [[], [1], [1, 2], [2]])
check("none", subsets([]), [[]])
check("2 to the 5th", len({tuple(x) for x in subsets([1, 2, 3, 4, 5])}), 32)
== wrong
def subsets(items):
    out = []
    chosen = []
    def go(i):
        if i == len(items):
            out.append(chosen)
            return
        go(i + 1)
        chosen.append(items[i])
        go(i + 1)
        chosen.pop()
    go(0)
    return out
== hint
At the end (`i == len(items)`), save the result. Before that, call `go(i + 1)` twice: once without the item, and once with it.
== hint
Save a **copy**: `chosen[:]`. There's only one `chosen` list, and it keeps changing.
== why
The tree has 2^n leaves and each copy costs up to n, so the total is O(n × 2^n). The answer itself is that big, so nothing can be much faster.
@end

@predict py Every order of three letters. What gets printed?
def go(word, used):
    if len(word) == 3:
        print(word)
        return
    for c in "abc":
        if c not in used:
            used.add(c)
            go(word + c, used)

go("", set())
== options
abc
abc\nacb\nbac\nbca\ncab\ncba
abc\nbac\ncab
== output
abc
== why
Nothing is ever removed from `used`. After `abc` every letter is marked for good, so no other branch has anything left to choose. A `used.remove(c)` after the call gives all six.
@end

## Choosing without repeats

For **combinations** the order doesn't matter: 2 + 3 and 3 + 2 are one answer. So only build each in one order. Pass a `start` position and never go back before it. If an item may be used again, pass `i`. If not, pass `i + 1`.

This is also the place to **prune**, which means dropping a branch before walking it. It's safe when nothing added later could repair it. With positive numbers, once the total is too big it stays too big.

@code py Exact change
Return every combination of `coins` that adds up to `target`. Each coin can be used many times. Coins are different and positive.
== starter
def change(coins, target):
    out = []

    def go(start, left, chosen):
        pass

    go(0, target, [])
    return out
== solution
def change(coins, target):
    out = []
    coins = sorted(coins)

    def go(start, left, chosen):
        if left == 0:
            out.append(chosen[:])
            return
        for i in range(start, len(coins)):
            if coins[i] > left:
                break
            chosen.append(coins[i])
            go(i, left - coins[i], chosen)
            chosen.pop()

    go(0, target, [])
    return out
== tests
s = lambda xs: sorted(sorted(x) for x in xs)
check("example", s(change([2, 3, 6, 7], 7)), [[2, 2, 3], [7]])
check("no way", change([4], 6), [])
check("each combination once", s(change([1, 2], 3)), [[1, 1, 1], [1, 2]])
check("unsorted coins", s(change([5, 2], 9)), [[2, 2, 5]])
== wrong
def change(coins, target):
    out = []
    def go(left, chosen):
        if left == 0:
            out.append(chosen[:])
            return
        for c in coins:
            if c <= left:
                go(left - c, chosen + [c])
    go(target, [])
    return out
== hint
To avoid getting both 2+3 and 3+2, never go back to an earlier coin. That's what `start` is for.
== hint
Pass `i` again, not `i + 1`, because the same coin may be used once more.
== why
With sorted coins, the first coin that's too big means all the later ones are too, so `break` cuts them together.
@end

## Equal items in the input

With the letters `a a b`, treating the two `a`s as different lists every order twice. Sort the letters so equal ones are neighbours. Then, at **one node**, don't start a branch with a letter you've already started one with: it would grow exactly the same words again.

@viz Orders of a, a, b with repeats cut
Red nodes are never entered.
== draw
s = "aab"
names, edges, at, leaf = [], [], {}, [0]
def build(word, used, cut):
    name = (word or "start") + "\u200b" * len(names)
    names.append(name)
    node = {"name": name, "word": word, "cut": cut, "kids": []}
    xs = []
    if not cut and len(word) < 3:
        for i, c in enumerate(s):
            if i not in used:
                repeat = i > 0 and s[i - 1] == c and i - 1 not in used
                kid = build(word + c, used | {i}, repeat)
                edges.append((name, kid["name"]))
                node["kids"].append(kid)
                xs.append(at[kid["name"]][0])
    if xs:
        x = (xs[0] + xs[-1]) / 2
    else:
        x = leaf[0] * 0.85 + 0.2
        leaf[0] += 1
    at[name] = (x, len(word))
    return node
root = build("", set(), False)
done, cut = [], []
def pic(here):
    return graph(edges, nodes=names, at=at, hi=here, ok=done, bad=cut, directed=True)
show(pic(root["name"]), note="The letters are sorted: a, a, b.")
def walk(node):
    for kid in node["kids"]:
        if kid["cut"]:
            cut.append(kid["name"])
            show(pic(node["name"]), note=f"This branch would start with the second `a`, while the first `a` is free. It would repeat the branch just finished, so it's skipped.")
            continue
        if len(kid["word"]) == 3:
            done.append(kid["name"])
            show(pic(kid["name"]), note=f"Save `{kid['word']}`.")
        else:
            show(pic(kid["name"]), note=f"Choose the next letter: now `{kid['word']}`.", ask=("The second a also can come first. Should that branch be walked?", ["no, it gives the same words", "yes, it's a different letter"]) if kid["word"] == "a" else None)
            walk(kid)
walk(root)
show(pic(None), note="Three words, each once. The cut branches cost one comparison each.")
@end

The condition is: skip position `i` if it equals the letter before it **and** that one is unused. An unused twin on the left means this node has already had, or will have, a branch for this letter. A used twin is part of the word being built, so taking the second is fine, as in `aa`.

@code py Orders with repeated letters
Return every different word made from all the letters of `s`, each once, in alphabetical order.
== starter
def orders(s):
    return []
== solution
def orders(s):
    s = sorted(s)
    used = [False] * len(s)
    out, word = [], []

    def go():
        if len(word) == len(s):
            out.append("".join(word))
            return
        for i in range(len(s)):
            if used[i]:
                continue
            if i > 0 and s[i] == s[i - 1] and not used[i - 1]:
                continue
            used[i] = True
            word.append(s[i])
            go()
            word.pop()
            used[i] = False

    go()
    return out
== tests
check("aab", orders("aab"), ["aab", "aba", "baa"])
check("unsorted input", orders("baa"), ["aab", "aba", "baa"])
check("all different", orders("abc"), ["abc", "acb", "bac", "bca", "cab", "cba"])
check("all equal", orders("aaaa"), ["aaaa"])
check("two pairs", len(orders("aabb")), 6)
== wrong
def orders(s):
    s = sorted(s)
    out = []
    def go(word, rest):
        if not rest:
            out.append(word)
            return
        for i in range(len(rest)):
            go(word + rest[i], rest[:i] + rest[i + 1:])
    go("", s)
    return out
== wrong
def orders(s):
    s = sorted(s)
    out = []
    def go(word, rest):
        if not rest:
            out.append(word)
            return
        for i in range(len(rest)):
            if i > 0 and rest[i] == word[-1:]:
                continue
            go(word + rest[i], rest[:i] + rest[i + 1:])
    go("", s)
    return out
== hint
Sort first, and keep a list of which positions are used.
== hint
Three things happen around each call: mark and append, explore, pop and unmark.
@end

## Pruning with constraints

Put 4 queens on a 4 by 4 board so that no two share a row, column or diagonal. Each row needs exactly one, so decide row by row. Cells on one diagonal have the same `r - c`, and on the other the same `r + c`. Keep three sets of what's taken and each test is O(1).

@viz Four queens, row by row
Red cells in the current row are attacked.
== draw
n = 4
cols, down, up, at = set(), set(), set(), []
def pic(row, note, **kw):
    cells = [["Q" if (r, c) in at else "·" for c in range(n)] for r in range(n)]
    bad = [(row, c) for c in range(n) if c in cols or row - c in down or row + c in up] if row < n else []
    show(grid(cells, ok=list(at), bad=bad), note=note, **kw)
asked = []
def place(r):
    if r == n:
        pic(r, "Four queens, none attacking another. This is one solution.")
        return True
    free = [c for c in range(n) if not (c in cols or r - c in down or r + c in up)]
    if not free:
        pic(r, f"Every cell in row {r} is attacked. Nothing placed below can change that, so go back.", ask=None if asked else ("Which queen gets moved first?", ["the last one placed", "the first one placed"]))
        asked.append(1)
        return False
    for c in free:
        at.append((r, c)); cols.add(c); down.add(r - c); up.add(r + c)
        pic(r + 1, f"Choose column {c} in row {r}." + (f" Now look at row {r + 1}." if r + 1 < n else ""))
        if place(r + 1):
            return True
        at.pop(); cols.remove(c); down.remove(r - c); up.remove(r + c)
        pic(r, f"Undo the queen in row {r}, column {c}. It led nowhere.")
    return False
pic(0, "Start with an empty board, at row 0.")
place(0)
@end

@code py Count the queens
Return the **number** of ways to place `n` queens on an `n` by `n` board.
== starter
def queens(n):
    return 0
== solution
def queens(n):
    cols, down, up = set(), set(), set()

    def go(r):
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if c in cols or r - c in down or r + c in up:
                continue
            cols.add(c)
            down.add(r - c)
            up.add(r + c)
            total += go(r + 1)
            cols.remove(c)
            down.remove(r - c)
            up.remove(r + c)
        return total

    return go(0)
== tests
check("small boards", [queens(n) for n in range(1, 7)], [1, 0, 0, 2, 10, 4])
check("eight", queens(8), 92)
== wrong
def queens(n):
    cols = set()
    def go(r):
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if c not in cols:
                cols.add(c)
                total += go(r + 1)
                cols.remove(c)
        return total
    return go(0)
== hint
Place one queen per row, so rows never need checking.
== hint
Return 1 when `r == n`, and add up what the branches return.
@end

In a grid, the state is often the cells you're standing on. Mark a cell, explore its neighbours, unmark it.

@viz Spelling NOTE through neighbouring cells
Green cells are on the current path.
== draw
g = [["N", "O", "T"], ["O", "X", "E"]]
word, path = "NOTE", []
def pic(note):
    show(grid(g, ok=list(path)), vars(spelled=word[:len(path)]), note=note)
def go(r, c, i):
    path.append((r, c))
    pic(f"`{g[r][c]}` is letter {i + 1}, so mark this cell.")
    if i == len(word) - 1:
        return True
    for a, b in [(r + 1, c), (r, c + 1), (r - 1, c), (r, c - 1)]:
        if 0 <= a < 2 and 0 <= b < 3 and (a, b) not in path and g[a][b] == word[i + 1]:
            if go(a, b, i + 1):
                return True
    path.pop()
    pic(f"No unmarked neighbour of this `{g[r][c]}` has the next letter, `{word[i + 1]}`. Unmark it.")
    return False
go(0, 0, 0)
@end

@quiz Which of these are true? Choose all.
- To list orders of 10 letters without repeats, generate them all and then put them in a set | It gives the right set, but still walks all 3,628,800 orders, even if the letters are nearly all equal and only a few words differ. Cut the repeats while branching.
+ Counting the ways to climb 80 steps in ones and twos shouldn't use backtracking | Right. The count is over 10^16, and backtracking visits each one. The same smaller counts repeat, so remember them: dynamic programming.
- Good pruning makes any backtracking polynomial | If there are 2^n answers to list, listing them takes at least that long. Pruning only skips branches with no answers.
+ Cutting a branch is safe only if no later choice could turn it into an answer | Yes. With negative coins, a total that's too big could come back down, and the `break` would lose answers.
@end

@code py Fill the number grid
Fill a 9 by 9 sudoku, where 0 means empty: each row, column and 3 by 3 box holds 1 to 9 once. Change `grid` and return `True`, or return `False` if it can't be filled. Guess in the cell with the **fewest** possible digits first.
== starter
def solve(grid):
    return False
== solution
def solve(grid):
    def options(r, c):
        seen = set(grid[r]) | {grid[i][c] for i in range(9)}
        top, left = r - r % 3, c - c % 3
        for i in range(top, top + 3):
            seen |= set(grid[i][left:left + 3])
        return [v for v in range(1, 10) if v not in seen]

    best = None
    for r in range(9):
        for c in range(9):
            if grid[r][c] == 0:
                found = options(r, c)
                if best is None or len(found) < len(best[2]):
                    best = (r, c, found)
    if best is None:
        return True
    r, c, found = best
    for v in found:
        grid[r][c] = v
        if solve(grid):
            return True
        grid[r][c] = 0
    return False
== tests
puzzle = [[1,6,0,9,5,4,3,0,8],[0,9,0,0,0,0,0,0,0],[8,0,0,0,0,0,4,9,0],[0,0,9,0,0,7,0,0,2],[2,5,0,0,4,0,0,0,0],[0,0,0,0,2,6,0,8,0],[7,0,0,0,6,5,8,0,0],[9,0,8,2,0,0,0,4,0],[0,0,0,3,0,0,0,2,7]]
def good(g):
    units = g + [list(c) for c in zip(*g)] + [[g[r + i][c + j] for i in range(3) for j in range(3)] for r in (0, 3, 6) for c in (0, 3, 6)]
    return all(sorted(u) == list(range(1, 10)) for u in units)
g = [row[:] for row in puzzle]
check("says it solved it", solve(g), True)
check("the grid is valid", good(g), True)
check("the given digits stay", all(g[r][c] == puzzle[r][c] for r in range(9) for c in range(9) if puzzle[r][c]), True)
bad = [[0] * 9 for _ in range(9)]
bad[0] = [1, 2, 3, 4, 5, 6, 7, 8, 0]
bad[1][8] = 9
check("a cell with no options", solve(bad), False)
== wrong
def solve(grid):
    for r in range(9):
        for c in range(9):
            if grid[r][c] == 0:
                for v in range(1, 10):
                    if v not in grid[r] and all(grid[i][c] != v for i in range(9)):
                        grid[r][c] = v
                        if solve(grid):
                            return True
                        grid[r][c] = 0
                return False
    return True
== hint
Write `options(r, c)` first: the digits not yet in that row, column or box.
== hint
Scan all empty cells and keep the one with the shortest list. No empty cell means you're done.
== hint
A cell with an empty list gets picked at once, its loop does nothing, and you return `False`.
== why
A cell with one option isn't a guess at all, and a dead cell is found immediately. Both keep wrong guesses near the top of the tree from growing large branches.
@end

@why Why choose, explore, undo, and not copies
You could hand every call its own copy of the state, and then nothing needs undoing. That costs a copy at every node. Changing one shared list costs O(1) per step, and you copy only when you save an answer. The price is the discipline of putting it back.
@end

@deep Counting the cost
Multiply the number of nodes in the tree by the work at each one. Subsets have 2^n leaves. Orders have n! leaves, which for 13 items is over 6 billion. When each saved answer is copied, multiply by n.
@end

@ask
? Backtracking or dynamic programming?
To **list** the solutions, backtracking. To get only **how many** or **the best**, when the same smaller question keeps coming back, dynamic programming.
? Does it matter which choice I try first?
Not for listing everything. When you want one solution, as in sudoku, a good order can save a huge amount of work.
? How do I stop at the first solution?
Return `True` when you find it, and in each caller return `True` straight away if the call did. The queens picture does that.
@end

@card The three steps of backtracking? :: Choose, explore, undo.
@card Why append <code>chosen[:]</code> and not <code>chosen</code>? :: There's one list that keeps changing. Without a copy, every saved result ends up the same.
@card How do you avoid duplicate answers when the input has repeats? :: Sort, and at one node skip a value equal to one already tried there.
@card When is it safe to prune a branch? :: When no further choice could turn it into a valid answer.
