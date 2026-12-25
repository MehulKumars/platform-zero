---
title: Dynamic programming in one dimension
goal: Turn a slow recursion into a table by saying what one cell means.
min: 45
needs: dsa/recursion, dsa/hashing, dsa/binary-search
---
You're at the bottom of a staircase and each move takes you up 1 step or 2. In how many different ways can you reach step n? The recursive idea from the recursion lesson works: sort the ways by their **last** move. It came from step n-1 or from step n-2, so add the ways to reach each.

@predict py How many ways, and how many calls?
calls = 0

def ways(n):
    global calls
    calls += 1
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)

print(ways(20), calls)
== options
10946 39
10946 400
10946 21891
== output
10946 21891
== why
The answer is right, and it took 21,891 calls to get it. Yet every call asks one of only 21 questions, `ways(0)` to `ways(20)`. The next picture shows where the other calls come from.
@end

@viz The calls behind ways(5)
Each circle is one call, and the number in it is `n`. Under it is what the call returns.
== draw
nodes, edges, at, val, kids = [], [], {}, {}, {}
column = [0]
def build(n, depth):
    name = str(n) + "\u200b" * sum(x.rstrip("\u200b") == str(n) for x in nodes)
    nodes.append(name)
    below = []
    if n > 1:
        for m in (n - 1, n - 2):
            child = build(m, depth + 1)
            edges.append((name, child))
            below.append(child)
    if below:
        x = sum(at[c][0] for c in below) / 2
        val[name] = val[below[0]] + val[below[1]]
    else:
        x = column[0] * 0.75
        column[0] += 1
        val[name] = 1
    at[name] = (x, depth)
    kids[name] = below
    return name
root = build(5, 0)
def under(name):
    return [name] + [x for c in kids[name] for x in under(c)]
done, sub, repeats = {}, {}, []
def pic(hi=None):
    return graph(edges, nodes=nodes, at=at, hi=hi, ok=list(done.values()), bad=repeats, sub=sub, directed=True)
show(pic(root), note="`ways(5)` needs `ways(4)` and `ways(3)`. It waits for them, left one first.")
def run(name):
    n = int(name.rstrip("\u200b"))
    if n in done:
        repeats.extend(under(name))
        for x in under(name):
            sub[x] = val[x]
        show(pic(name), vars(n=n, answered_before=True), note=f"`ways({n})` was **already answered**: it's {val[name]}. The plain recursion doesn't know that, and repeats the {len(under(name))} calls marked here." if kids[name] else f"`ways({n})` again. A base case, so it's cheap, but it's still a repeat.")
        return
    for c in kids[name]:
        run(c)
    done[n] = name
    sub[name] = val[name]
    ask = None
    if n == 3:
        ask = ("Next, ways(4) calls its second child, ways(2), which was already answered. What does the plain recursion do?", ["works it all out again", "reuses the answer it got before"])
    if n == 4:
        ask = ("Next, ways(5) calls ways(3) again. How many calls will that repeat, counting ways(3) itself?", ["5", "1", "3"])
    show(pic(name), vars(n=n, returns=val[name]), note=f"`ways({n})` adds what its two calls returned and gets {val[name]}." if kids[name] else f"`ways({n})` is a base case: there's exactly one way.", ask=ask)
run(root)
show(pic(), vars(calls=len(nodes), different_questions=len(done)), note=f"{len(nodes)} calls, {len(done)} different questions. The red circles are repeated work, and their share grows fast as `n` grows.")
@end

## Remember each answer

`ways(3)` gives the same number every time you ask. So store it the first time and look it up after that. In Python, `@cache` from `functools` does this for you: it keeps a dictionary from arguments to answers.

```py
from functools import cache

@cache
def ways(n):
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)
```

Now each of the n+1 questions is worked out once, so the time is O(n). This is **memoisation**, or "top down". One problem remains: `ways(5000)` still has to stack up thousands of frames before the first answer comes back, and Python stops it.

So turn it around. Make a list, fill in the smallest questions first, and every answer is ready when you need it. That's a **table**, or "bottom up", and both forms are **dynamic programming**, or DP.

@viz The same answers, filled from the left
`table[i]` means: the number of ways to reach step i. Orange cells are the ones being read.
== draw
n = 5
t = [""] * (n + 1)
t[0] = t[1] = 1
show(array(t, name="table", ok=[0, 1]), note="The two base cases go in first. There's one way to stay at the bottom, and one way to reach step 1.")
for i in range(2, n + 1):
    before = list(t)
    t[i] = t[i - 1] + t[i - 2]
    show(array(before, name="table", hi=[i - 1, i - 2], i=i), vars(i=i), note=f"Fill cell {i}. A way to step {i} ends with a 1-move from step {i - 1} or a 2-move from step {i - 2}.", ask=("What goes into this cell?", [str(t[i]), str(t[i - 1] + 1), str(t[i - 1] * t[i - 2] + 1)]) if i == 4 else None)
    show(array(t, name="table", ok=range(i + 1)), vars(i=i), note=f"{before[i - 1]} + {before[i - 2]} = {t[i]}. It's never computed again.")
@end

Each cell reads only the two before it, so you can keep two variables instead of the whole list: O(1) extra space.

## The seven things to write down

@rule Designing a DP, in order
1. **State.** One sentence saying what one cell means.
2. **Last choice.** List every possibility for the final move.
3. **Recurrence.** A formula building a cell from smaller cells, one term per choice.
4. **Base cases.** The cells the formula can't build.
5. **Order.** Every cell is filled after the cells it reads.
6. **Answer.** Say which cell, or which combination of cells, you return.
7. **Cost.** Number of states times the work per state.
@end

Why is the formula right? Every solution ends with exactly one of the last choices. So if your list of choices is complete, no solution is missed, and if the groups don't overlap, none is counted twice. For a "best" question, the part before the last move must itself be the best for its smaller state: if a better one existed, you could swap it in and improve the whole. This property is called **optimal substructure**, and together with repeated questions it's what DP needs.

@quiz Stalls stand in a row, each with its takings. You may rent any stalls, but never two neighbours. You want the largest total. Which state works?
- best[i] = the takings of stall i | It says nothing about earlier stalls, so there's nothing to build from.
+ best[i] = the largest total using only the first i stalls | Yes. The last choice is about stall i: skip it, giving `best[i-1]`, or rent it, giving `best[i-2]` plus its takings.
- best[i] = the largest total where stall i is rented or not, whichever you did | "Whichever you did" isn't recorded, so the next cell can't tell whether renting its neighbour is allowed.
- The set of stalls rented so far | It's enough to decide anything, but there are up to 2^n sets. A state should keep only what the future depends on.
@end

@code py Rent the stalls
Return the largest total for the stall problem above. There can be 100,000 stalls, so use a loop.
== starter
def best_total(takings):
    return 0
== solution
def best_total(takings):
    two_back, one_back = 0, 0
    for money in takings:
        two_back, one_back = one_back, max(one_back, two_back + money)
    return one_back
== tests
check("no stalls", best_total([]), 0)
check("one stall", best_total([7]), 7)
check("skip two in a row", best_total([9, 1, 1, 9]), 18)
check("taking every other one fails", best_total([2, 10, 3, 4]), 14)
check("a long street", best_total([1] * 100000), 50000)
== wrong
def best_total(takings):
    return max(sum(takings[0::2]), sum(takings[1::2]))
== hint
For the stall you're looking at there are two choices. What does each one leave you free to use before it?
== hint
`best = max(best_of_previous, best_of_two_back + money)`, and only those two bests need keeping.
== why
"Every other stall" is one pattern among many. `[9, 1, 1, 9]` needs a gap of two, and the recurrence finds it because it tries both choices at every stall.
@end

@code py Cross the stream
Stepping stones lie in a row, each with a toll. You start on the near bank, each hop goes forward 1, 2 or 3 places, and the far bank is one place past the last stone. Return the smallest total toll to get across.
== starter
def cheapest_crossing(toll):
    return 0
== solution
def cheapest_crossing(toll):
    cost = [0] + toll + [0]   # both banks are free
    best = [0] * len(cost)
    for i in range(1, len(cost)):
        best[i] = cost[i] + min(best[max(0, i - 3):i])
    return best[-1]
== tests
check("no stones", cheapest_crossing([]), 0)
check("two stones can be jumped", cheapest_crossing([8, 9]), 0)
check("one stop needed", cheapest_crossing([8, 2, 9]), 2)
check("cheapest next stone is a trap", cheapest_crossing([1, 2, 5, 9, 9, 9]), 10)
check("longer", cheapest_crossing([4, 6, 3, 8, 7, 2, 5]), 5)
== wrong
def cheapest_crossing(toll):
    cost = [0] + toll + [0]
    i, paid = 0, 0
    while i < len(cost) - 1:
        reach = range(i + 1, min(i + 4, len(cost)))
        i = len(cost) - 1 if len(cost) - 1 in reach else min(reach, key=lambda j: cost[j])
        paid += cost[i]
    return paid
== hint
State: `best[i]` is the smallest toll paid to be standing on place i, its own toll included.
== hint
You arrived from one of the three places before i. Add this place's toll to the cheapest of them.
== why
Putting both banks in the list as free places removes the special cases at both ends. Hopping to the cheapest stone in reach is greedy, and a cheap stone can leave you in front of three dear ones.
@end

## When impossible is an answer

A kiosk pays change with tokens worth 1, 3 and 4, as many of each as it likes, and wants the **fewest** tokens. Taking the biggest first pays 6 as 4 + 1 + 1. But 3 + 3 uses two.

The last choice is which token was handed over last. Some amounts can't be paid with some token sets, so those cells need a value that never wins a `min`: infinity. A 0 or -1 there would look like an excellent answer.

@viz Fewest tokens of 1, 3 and 4
`fewest[a]` means: the smallest number of tokens that add up to a.
== draw
coins, amount = [1, 3, 4], 6
best = [0] + [math.inf] * amount
last = [""] * (amount + 1)
def pic(a, **kw):
    return (array(best, name="fewest", **kw), array(last, name="last token used", index=False, hi=a))
show(*pic(0, ok=[0]), note="Amount 0 needs no tokens. Every other cell starts at infinity, which means: no way found yet.")
for a in range(1, amount + 1):
    fits = [c for c in coins if c <= a]
    options = {f"last token {c}": f"{best[a - c]} + 1" for c in fits}
    c_best = min(fits, key=lambda c: best[a - c])
    if a == 6:
        show(*pic(a, hi=[a - c for c in fits], ok=None), table(options, name="choices for 6"), note="Three tokens could be last. Each leaves a smaller amount that's already solved.", ask=("What's the smallest number of tokens for 6?", ["2", "3", "1"]))
    best[a], last[a] = best[a - c_best] + 1, c_best
    show(*pic(a, hi=[a - c for c in fits], ok=a), table(options, name=f"choices for {a}"), note=f"The smallest choice is a last token of {c_best}, giving {best[a]}. Writing down that {c_best} lets us rebuild the answer later.")
a, used = amount, []
while a:
    used.append(last[a])
    show(*pic(a, ok=a), vars(used=list(used)), note=f"Walk back: at {a} the last token was {last[a]}, so go to {a - last[a]}.")
    a -= last[a]
@end

The table gives the count. To get the tokens themselves, store each cell's winning choice and follow the choices back from the end. That works for any DP that picks a best choice.

@code py Which tokens?
Return a list of the fewest tokens that add up to `amount`, in any order, or `None` if it can't be done. There's no limit on how often a token is used.
== starter
def change(tokens, amount):
    return None
== solution
def change(tokens, amount):
    best = [0] + [float("inf")] * amount
    last = [0] * (amount + 1)
    for a in range(1, amount + 1):
        for t in tokens:
            if t <= a and best[a - t] + 1 < best[a]:
                best[a], last[a] = best[a - t] + 1, t
    if best[amount] == float("inf"):
        return None
    used = []
    while amount:
        used.append(last[amount])
        amount -= last[amount]
    return used
== tests
check("greedy would use three", sorted(change([1, 3, 4], 6) or []), [3, 3])
check("greedy would give up", sorted(change([3, 5], 9) or []), [3, 3, 3])
check("impossible", change([4, 6], 9), None)
check("nothing to pay", change([5], 0), [])
r = change([83, 186, 408, 419], 6249) or []
check("large: fewest tokens", len(r), 20)
check("large: right total", sum(r), 6249)
== wrong
def change(tokens, amount):
    used = []
    for t in sorted(tokens, reverse=True):
        while t <= amount:
            used.append(t)
            amount -= t
    return used if amount == 0 else None
== wrong
def change(tokens, amount):
    best = [0] + [-1] * amount
    last = [0] * (amount + 1)
    for a in range(1, amount + 1):
        for t in tokens:
            if t <= a and (last[a] == 0 or best[a - t] + 1 < best[a]):
                best[a], last[a] = best[a - t] + 1, t
    if best[amount] < 0:
        return None
    used = []
    while amount and last[amount]:
        used.append(last[amount])
        amount -= last[amount]
    return used
== hint
First fill `best`. Next to it, keep `last[a]`: the token that gave `best[a]`.
== hint
Start at `amount`, take `last[amount]`, subtract it, repeat until 0.
== why
Every token that fits is tried as the last one, so nothing is missed. Marking unpaid amounts with -1 fails, because -1 wins every `min`. The work is `amount` cells times the number of tokens.
@end

## Counting: which loop goes outside

To **count** ways to pay, you add the choices instead of taking the smallest. Now the order of the two loops changes what gets counted.

@predict py Two loops, swapped
coins = [1, 2, 5]

a = [1, 0, 0, 0, 0, 0]
for c in coins:
    for s in range(c, 6):
        a[s] += a[s - c]

b = [1, 0, 0, 0, 0, 0]
for s in range(1, 6):
    for c in coins:
        if c <= s:
            b[s] += b[s - c]

print(a[5], b[5])
== options
4 4
4 9
9 4
== output
4 9
== why
With coins outside, all the 1s are added before any 2 is considered, so each collection of coins is built in one order only. `a` counts **combinations**: `11111`, `1112`, `122`, `5`. With amounts outside, every coin can be last at every amount, so `1112`, `1121`, `1211` and `2111` all count. `b` counts **orders**.
@end

## Cells that end at position i

A **subarray** is a stretch of neighbours. A **subsequence** keeps the order but may skip items. In `[4, 9, 6, 7]`, `4, 6, 7` is a subsequence and not a subarray.

For the largest subarray sum, "best in the first i items" can't be extended, because you don't know where that stretch ended. Say instead: `end[i]` is the best sum of a subarray that **ends at item i**. It either starts fresh or continues the one before: `end[i] = max(x, end[i-1] + x)`. The answer is the largest cell, not the last. For `[3, -5, 4, -1, 2]` the cells are 3, -2, 4, 3, 5, so the answer is 5.

For the largest **product**, also keep the smallest product ending here, because a negative number turns the smallest into the largest. The new pair is the max and min of `x`, `high * x` and `low * x`.

For the longest rising subsequence, `end[i]` is the longest one ending at item i. Any earlier smaller item j could come before it, so `end[i] = 1 + max(end[j])`, or 1 if there's none. That tries all earlier j: O(n²).

@code py Read the pager
A pager sends words as digits with no gaps: A is `1`, B is `2`, up to Z as `26`. Return the number of ways a string of digits can be read. A letter is never written with a leading zero.
== starter
def readings(digits):
    return 0
== solution
def readings(digits):
    two_back, one_back = 0, 1   # one way to read nothing
    for i, d in enumerate(digits):
        here = one_back if d != "0" else 0
        if i > 0 and 10 <= int(digits[i - 1:i + 1]) <= 26:
            here += two_back
        two_back, one_back = one_back, here
    return one_back
== tests
check("12 is AB or L", readings("12"), 2)
check("226", readings("226"), 3)
check("27 has one reading", readings("27"), 1)
check("a leading zero", readings("06"), 0)
check("10 is only J", readings("10"), 1)
check("two zeros", readings("100"), 0)
check("zeros inside", readings("2101"), 1)
check("long", readings("1" * 40), 165580141)
== wrong
def readings(digits):
    a, b = 0, 1
    for i, d in enumerate(digits):
        here = b
        if i > 0 and int(digits[i - 1:i + 1]) <= 26:
            here += a
        a, b = b, here
    return b
== hint
State: the number of readings of the first i digits. What can the last letter be made of?
== hint
The last digit alone, if it isn't 0. The last two digits, if they're between 10 and 26. Add the cells for whichever are allowed.
== why
It's the staircase with rules on which moves are legal. `"06"` isn't 6, so the two digit case needs a lower limit as well as an upper one.
@end

## Faster rising subsequences

Keep a different thing: `tails[k]` is the **smallest** value that can end a rising subsequence of length k+1. A smaller ending is never worse, since everything that could follow the larger one can follow it too. `tails` is always increasing, so binary search finds where each new value goes.

@viz Smallest ending for each length
`bisect_left(tails, x)` is the lower bound from binary search: the first position holding a value of at least x.
== draw
from bisect import bisect_left
a = [4, 9, 6, 7, 2, 8, 3]
tails = []
for i, x in enumerate(a):
    k = bisect_left(tails, x)
    grows = k == len(tails)
    before = list(tails)
    if grows:
        tails.append(x)
    else:
        tails[k] = x
    note = f"{x} is bigger than every ending, so it extends the longest subsequence. Length {len(tails)} now exists." if grows else f"{before[k]} is the first ending that's at least {x}. A subsequence of length {k + 1} can now end in {x}, which is smaller, so it replaces {before[k]}."
    ask = ("Next is 6, and tails is [4, 9]. What happens?", ["6 replaces 9", "6 is added after 9", "6 replaces 4"]) if i == 1 else None
    show(array(a, name="input", hi=i, dim=range(i)), array(tails, name="tails", hi=k), vars(longest=len(tails)), note=note, ask=ask)
show(array(a, name="input"), array(tails, name="tails", ok=range(len(tails))), vars(longest=len(tails)), note="The length is 4, for example 4, 6, 7, 8. `tails` itself reads 2, 3, 7, 8, which isn't a subsequence of the input. Its **length** is the answer, not its contents.")
@end

@code py Longest rising subsequence
Return the length of the longest strictly rising subsequence. The tests count comparisons, so trying every pair is too slow.
== starter
def longest_rising(a):
    return 0
== solution
from bisect import bisect_left

def longest_rising(a):
    tails = []
    for x in a:
        k = bisect_left(tails, x)
        if k == len(tails):
            tails.append(x)
        else:
            tails[k] = x
    return len(tails)
== tests
from functools import total_ordering
check("example", longest_rising([4, 9, 6, 7, 2, 8, 3]), 4)
check("equal values don't rise", longest_rising([5, 5, 5]), 1)
check("skips are allowed", longest_rising([1, 10, 2, 3]), 3)
check("empty", longest_rising([]), 0)
@total_ordering
class Counted:
    used = 0
    def __init__(self, v): self.v = v
    def __eq__(self, o): return self.v == o.v
    def __lt__(self, o):
        Counted.used += 1
        return self.v < o.v
check("2,000 items", longest_rising([Counted(i) for i in range(2000)]), 2000)
check("with at most 50,000 comparisons", Counted.used <= 50000, True)
== wrong
def longest_rising(a):
    best = run = 0
    for i, x in enumerate(a):
        run = run + 1 if i and x > a[i - 1] else 1
        best = max(best, run)
    return best
== wrong
from bisect import bisect_right

def longest_rising(a):
    tails = []
    for x in a:
        k = bisect_right(tails, x)
        tails[k:k + 1] = [x]
    return len(tails)
== hint
Keep only the smallest ending for each length. That list stays sorted.
== hint
Find the first ending that is at least x. Replace it, or append x if there's none.
== why
n values times one binary search each gives O(n log n). Don't measure a stretch of neighbours, which is a subarray. And don't use `bisect_right`: it steps past equal values, so they follow each other.
@end

@why Why a table and not only the recursion
Plain recursion answers the same question again and again, which makes it exponential. Storing each state once makes the time equal to states times work per state. A bottom-up loop adds two things: it never meets Python's recursion limit, and it often lets you throw old cells away. The cache version is quicker to write and only computes the states it needs.
@end

@deep Where the name comes from
Richard Bellman developed the method at the RAND Corporation around 1950, for decisions made one stage after another. In his autobiography he says he chose "dynamic programming" partly to keep the word "mathematical research" away from a defence secretary who disliked it. "Programming" meant planning, as in a timetable, and had nothing to do with writing code.
@end

@ask
? How do I know a problem is DP?
It asks for a count, a best value or whether something is possible, the answer comes from choices made one after another, and different choices lead to the same smaller question. If you have to list every solution, that's backtracking.
? I can never find the state. What do I do?
Write the plain recursion first. Its arguments are the state. Then check that two calls with the same arguments must give the same answer.
? Top down or bottom up?
Start with `@cache` if it comes to you faster. Switch to a table when the recursion gets too deep or you want to keep less memory.
@end

@card What do you write down first in a DP? :: One sentence saying what one cell means. The last choice and the recurrence follow from it.
@card Why must an impossible cell be infinity in a "fewest" table? :: So it never wins the min. A 0 or -1 would look like a very good answer.
@card Counting ways to pay: coins in the outer loop counts what? :: Combinations. Amounts in the outer loop counts different orders.
