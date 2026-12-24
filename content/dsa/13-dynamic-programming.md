---
title: Dynamic programming
goal: Turn a slow recursion into a fast table, in four steps.
min: 14
needs: dsa/backtracking
---
It has a scary name and a simple idea: **don't solve the same small question twice.**

@predict py How many calls does this make?
calls = 0
def ways(n):
    global calls
    calls += 1
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)

print(ways(20), calls)
== options
10946 20
10946 400
10946 21891
== output
10946 21891
== why
Climbing 20 stairs, one or two at a time, has 10,946 ways, and took 21,891 calls. But there are only 21 different questions! `ways(5)` alone was worked out nearly a thousand times.
@end

**The four steps**, on any DP problem:

1. **State.** What do I need to know to answer a smaller version? "The cheapest way to reach stair i."
2. **Choice.** What was the last decision? "I came from i − 1 or from i − 2."
3. **Base.** Which cases need no thought?
4. **Order.** Fill in small ones before big ones, or let memoisation do it.

@code py Fewest coins
Return the fewest coins that add up to `amount`, or -1. You have as many of each coin as you like.
== starter
def fewest(coins, amount):
    INF = float("inf")
    best = [0] + [INF] * amount   # best[a]: fewest coins for amount a
    return best[amount]
== solution
def fewest(coins, amount):
    INF = float("inf")
    best = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                best[a] = min(best[a], best[a - c] + 1)
    return best[amount] if best[amount] != INF else -1
== tests
check("example", fewest([1, 2, 5], 11), 3)
check("greedy fails here", fewest([1, 3, 4], 6), 2)
check("impossible", fewest([2], 3), -1)
check("nothing to pay", fewest([1], 0), 0)
check("large", fewest([186, 419, 83, 408], 6249), 20)
== wrong
def fewest(coins, amount):
    n = 0
    for c in sorted(coins, reverse=True):
        n += amount // c
        amount %= c
    return n if amount == 0 else -1
== hint
Think about the **last** coin. If it was a 5, how many coins came before it?
== hint
`best[a] = min(best[a - c] + 1)` over all coins `c` that fit.
== why
Taking the biggest coin first (greedy) gives 4 + 1 + 1 for 6, but 3 + 3 is better. DP considers every last coin, so it can't be fooled.
@end

@sim table
Fill in the table yourself: each cell is how alike two words are so far (their longest common subsequence). Work out each cell from its neighbours.
== why
If the letters match, take the diagonal plus one. If not, take the better of up and left. Every cell needs just three neighbours, so the whole table costs rows × columns.
@end

@code py Edit distance
How many single-letter changes (insert, delete or replace) turn `a` into `b`? Spell checkers and DNA comparison run on this.
== starter
from functools import cache

def edits(a, b):
    @cache
    def go(i, j):
        # changes needed for a[i:] to become b[j:]
        return 0
    return go(0, 0)
== solution
from functools import cache

def edits(a, b):
    @cache
    def go(i, j):
        if i == len(a):
            return len(b) - j
        if j == len(b):
            return len(a) - i
        if a[i] == b[j]:
            return go(i + 1, j + 1)
        return 1 + min(go(i + 1, j), go(i, j + 1), go(i + 1, j + 1))
    return go(0, 0)
== tests
check("kitten to sitting", edits("kitten", "sitting"), 3)
check("from nothing", edits("", "abc"), 3)
check("the same", edits("same", "same"), 0)
check("horse to ros", edits("horse", "ros"), 3)
check("long ones finish", edits("a" * 60 + "b", "b" + "a" * 60), 2)
== hint
If the first letters match, they cost nothing: move on in both words.
== hint
Otherwise one change, then one of three: delete from `a` (i + 1), insert (j + 1), or replace (both).
== hint
When one word runs out, whatever is left of the other must be inserted or deleted.
== why
`@cache` remembers every answer, so the recursion becomes a DP. Start this way: write the plain recursion, check it, then add the cache.
@end

@quiz A row of houses holds money, and you can't take from two neighbours. What's the state?
- The set of houses taken so far | That's 2ⁿ possibilities.
+ The best total using only the first i houses | Right. The choice for house i: skip it (`best[i-1]`), or take it (`best[i-2] + money[i]`).
- The richest house | It doesn't tell you what's possible for the others.

@end

@ask
? Top down with a cache, or bottom up with a table?
Same cost. Top down is easier to write. Bottom up avoids deep recursion and often lets you keep only the last row.
? How do I know it's DP?
It asks for how many ways, the best value, or whether it's possible, **and** the same smaller question comes back. If you need the actual list of solutions, it's backtracking.
? I can never find the state.
Write the brute-force recursion first. The arguments that change are the state.
@end

@card The four steps of dynamic programming? :: State, choice, base cases, order.
@card How do you find the state? :: Write the plain recursion. The arguments that change are the state.
