---
title: Backtracking
goal: Try every possibility in order, and turn back early.
min: 11
needs: dsa/trees
---
**When to think of it:** "all combinations", "every way to", or puzzles, with a small input (around 20 or less).

It's three lines, over and over: **choose, explore, undo**.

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
Forgetting the copy is the classic bug here. All 32 results are then the same, empty list.
@end

What makes it fast is **pruning**: notice early that a branch is hopeless, and don't go in.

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
        if left == 0: out.append(chosen[:]); return
        for c in coins:
            if c <= left: go(left - c, chosen + [c])
    go(target, [])
    return out
== hint
To avoid getting both 2+3 and 3+2, never go back to an earlier coin. That's what `start` is for.
== hint
Pass `i` again, not `i + 1`, because the same coin may be used once more.
== why
With sorted coins, `break` skips all the larger ones at once. That's pruning.
@end

@quiz How many leaves does the search tree have for all orders (permutations) of 10 items?
- 1,024 | That's 2 to the 10th: the number of subsets.
+ 3,628,800 | Right: 10 factorial. At 13 items it's over 6 billion, so pruning isn't a luxury.
- 100 | That's the number of pairs.

@end

@ask
? Backtracking or dynamic programming?
If you need to **list** the solutions, backtracking. If you only need **how many** or **the best**, and the same smaller question keeps coming back, dynamic programming.
? How do I avoid duplicates when the input has repeats?
Sort first. At each level, skip a value equal to the one you just tried.
@end

@card The three steps of backtracking? :: Choose, explore, undo.
@card Why append <code>chosen[:]</code> and not <code>chosen</code>? :: There's one list that keeps changing. Without a copy, every saved result ends up the same.
