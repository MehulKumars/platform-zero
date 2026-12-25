---
title: Knapsack problems
goal: Choose items under a limit, and know which way the loop must run.
min: 50
needs: dsa/dynamic-programming, dsa/dp-grids
---
A delivery drone can lift 7 kg. Three parcels are waiting, and you can take each one or leave it.

| Parcel | Weight | Pays | Pays per kg |
|---|---|---|---|
| lamp | 5 | 10 | 2.0 |
| books | 4 | 7 | 1.75 |
| fan | 3 | 5 | 1.67 |

@quiz What's the most one flight can earn?
- 10 | That's the lamp, the best pay per kg, taken first. After it only 2 kg are free, and nothing else fits.
+ 12 | Books and fan weigh exactly 7 and pay 12. The best-rate parcel isn't in the best load.
- 15 | Lamp and fan weigh 8 kg, one more than the drone can lift.
- 22 | That's all three parcels, 12 kg.
@end

Taking the best rate first is **greedy**: it picks and never reconsiders. It fails here because parcels can't be cut, and the lamp leaves 2 kg of room that nothing can use. This family of problems is called **knapsack**, after packing a bag with a weight limit.

## The state: items so far, room available

Apply the last-choice idea. Look at the fan, the last parcel. Either you leave it, and earn the best you can from the other two with 7 kg. Or you take it, earn 5, and have 4 kg left for the other two.

So a cell needs two facts. `best[i][c]` is the most you can earn using only the **first i parcels** with **at most c kg**.

@rule The 0/1 knapsack recurrence
For parcel i with weight w and pay v:

1. **Skip it:** `best[i-1][c]`.
2. **Take it**, only if `w <= c`: `best[i-1][c-w] + v`.
3. `best[i][c]` is the larger of the two. With no parcels, `best[0][c] = 0`.

It's called **0/1** because each item is taken zero times or once.
@end

Both options read row i-1, the row where parcel i didn't exist yet. That's what stops it being taken twice.

@viz Lamp, books, fan into 7 kg
Columns are the room available. Each new row allows one more parcel. The two orange cells are "skip" and "take".
== draw
items = [("lamp", 5, 10), ("books", 4, 7), ("fan", 3, 5)]
W = 7
t = [[0] * (W + 1)] + [[""] * (W + 1) for _ in items]
names = ["none", "+lamp 5kg", "+books 4kg", "+fan 3kg"]
def pic(**kw):
    return grid([list(r) for r in t], row_names=names, col_names=range(W + 1), name="best", **kw)
show(pic(), note="With no parcels you earn 0, whatever the room.")
for i, (name, w, v) in enumerate(items, 1):
    for c in range(W + 1):
        skip = t[i - 1][c]
        t[i][c] = max(skip, t[i - 1][c - w] + v) if w <= c else skip
        if (i, c) in [(1, 4), (1, 5), (2, 4), (3, 3), (3, 7)]:
            value, ask = t[i][c], None
            src = [(i - 1, c)] + ([(i - 1, c - w)] if w <= c else [])
            if (i, c) == (3, 7):
                t[i][c] = ""
                show(pic(hi=src), note="The last cell. Skip the fan and keep what two parcels earned with 7 kg, or take it and add 5 to what they earned with 4 kg.", ask=("What goes in the last cell?", ["12", "10", "15"]))
                t[i][c] = value
            note = f"{name} weighs {w} and the room is {c}, so it can't be taken. Copy the cell above: {value}." if w > c else f"Skip {name}: {skip}. Take it: {t[i - 1][c - w]} from {c - w} kg plus {v}, which is {t[i - 1][c - w] + v}. The larger is {value}."
            show(pic(hi=src, ok=(i, c)), note=note)
    show(pic(ok=[(i, c) for c in range(W + 1)]), note=f"Row finished: the best earnings for every amount of room when {name} is the newest parcel allowed.")
@end

The table has (items + 1) × (W + 1) cells with constant work each, so the time is O(nW), where n is the number of items and W the limit.

## One row, filled downwards

Each row reads only the row above, so one list will do. Now `best[c - w]` must still hold the **old** value, from before this item, when you read it.

`best[c]` reads a cell to its **left**. If you fill from left to right, that cell has already been updated for this item and may include it. Fill from right to left, and everything to the left is still old.

@viz One parcel, two loop directions
A single item of weight 2 paying 3. It can be taken once.
== draw
w, v, W = 2, 3, 6
for direction in ("upwards", "downwards"):
    best = [0] * (W + 1)
    show(array(best, name=f"filling {direction}"), note=f"Start again with no items. Now fill **{direction}**.")
    order = range(w, W + 1) if direction == "upwards" else range(W, w - 1, -1)
    for c in order:
        read = best[c - w]
        ask = ("Next, cell 4 will read cell 2, which already holds 3. What gets written in cell 4?", ["6, the same item twice", "3, the item once"]) if (direction, c) == ("upwards", 3) else None
        show(array(best, name=f"filling {direction}", hi=[c - w, c], c=c), vars(read=read), note=f"`best[{c}]` compares {best[c]} with `best[{c - w}] + 3`, which is {read + v}." + (" That read cell **already includes the item**." if read else ""), ask=ask)
        best[c] = max(best[c], read + v)
    show(array(best, name=f"filling {direction}", **({"bad": range(4, W + 1)} if direction == "upwards" else {"ok": range(2, W + 1)})), note="Cells 4 and 6 claim 6 and 9: one item has been packed two and three times." if direction == "upwards" else "Every cell that has room holds 3. The item is counted once.")
@end

@predict py Same items, two directions
def pack(order):
    best = [0] * 9
    for w, v in [(3, 5), (4, 6)]:
        for c in order(w):
            best[c] = max(best[c], best[c - w] + v)
    return best[8]

up = lambda w: range(w, 9)
down = lambda w: range(8, w - 1, -1)
print(pack(up), pack(down))
== options
11 11
12 11
11 12
== output
12 11
== why
Downwards each item is used at most once: 5 + 6 = 11 from weights 3 and 4. Upwards an item can be reused, and two of the weight 4 pay 12. Upwards isn't wrong in itself. It solves a different problem, where there's an **unlimited** supply of each item.
@end

## Yes or no: can it be made exactly?

With weights only, ask whether some selection adds to exactly c. The cells hold `True` or `False`, "take or skip" becomes `or`, and only the empty sum, `can[0]`, starts as `True`.

@code py Fill the van exactly
Given box weights (whole numbers) and a target, return `True` if some of the boxes add up to exactly the target. Each box can be used once.
== starter
def can_make(weights, target):
    return False
== solution
def can_make(weights, target):
    can = [True] + [False] * target
    for w in weights:
        for c in range(target, w - 1, -1):
            if can[c - w]:
                can[c] = True
    return can[target]
== tests
check("example", can_make([3, 34, 4, 12, 5, 2], 9), True)
check("not reachable", can_make([3, 34, 4, 12, 5, 2], 30), False)
check("each box once", can_make([3], 6), False)
check("nothing to carry", can_make([5], 0), True)
check("all of them", can_make([2, 3, 4], 9), True)
check("the biggest box first is a mistake", can_make([5, 4, 3], 7), True)
== wrong
def can_make(weights, target):
    can = [True] + [False] * target
    for w in weights:
        for c in range(w, target + 1):
            if can[c - w]:
                can[c] = True
    return can[target]
== wrong
def can_make(weights, target):
    for w in sorted(weights, reverse=True):
        if w <= target:
            target -= w
    return target == 0
== hint
`can[c]` means: some of the boxes seen so far add up to exactly c.
== hint
For each box, go from `target` **down** to its weight: if `can[c - w]` then `can[c]`.
== why
The upward loop lets one box of 3 make 6. The greedy version takes the biggest box that fits and can't take it back.
@end

Python has a compact form of this row. Write the reachable sums as the bits of one whole number, where bit c is 1 when sum c is reachable. `x << w` moves every bit w places up, which adds w to every sum, and `|` keeps a bit that's on in either number. To test sum k afterwards, `reach >> k & 1` moves bit k down to the end and reads it.

@walk py Reachable sums as bits, for weights 2 and 3
== code
reach = 1
for w in [2, 3]:
    reach = reach | (reach << w)
print(bin(reach))
== step 1
| reach = 0b1
Only bit 0 is on: the sum 0.
== step 3
| reach = 0b101
Shifting by 2 gives `0b100`, the sum 2. `|` joins it with the old bits: sums 0 and 2.
== step 3
| ask: Adding weight 3 to sums 0 and 2, which sums are reachable now? :: 0, 2, 3, 5 | 0, 3, 5 | 2, 3, 5
| reach = 0b101101
The shifted copy holds sums 3 and 5. The shift is computed from the old number, so this item can't be counted twice.
== step 4
| out: 0b101101
Read from the right: bits 0, 2, 3 and 5.
@end

## Unlimited supply, and counting

With unlimited items you **want** the current item to be reusable, so fill upwards. For counting ways, keep items in the outer loop, so each collection is counted once, as you saw with coins.

@code py Stamps for a parcel
You have unlimited stamps of each value. Return a tuple `(fewest, count)`: the fewest stamps that make exactly `price` (or -1), and the number of different collections of stamps that make it. Order doesn't matter in a collection.
== starter
def stamps(values, price):
    return (-1, 0)
== solution
def stamps(values, price):
    INF = float("inf")
    fewest = [0] + [INF] * price
    count = [1] + [0] * price
    for v in values:
        for c in range(v, price + 1):
            fewest[c] = min(fewest[c], fewest[c - v] + 1)
            count[c] += count[c - v]
    return (fewest[price] if fewest[price] < INF else -1, count[price])
== tests
check("example", stamps([1, 2, 5], 5), (1, 4))
check("greedy would use three", stamps([1, 3, 4], 6), (2, 4))
check("impossible", stamps([2, 4], 7), (-1, 0))
check("nothing to pay", stamps([3], 0), (0, 1))
== wrong
def stamps(values, price):
    INF = float("inf")
    fewest = [0] + [INF] * price
    count = [1] + [0] * price
    for c in range(1, price + 1):
        for v in values:
            if v <= c:
                fewest[c] = min(fewest[c], fewest[c - v] + 1)
                count[c] += count[c - v]
    return (fewest[price] if fewest[price] < INF else -1, count[price])
== hint
Two rows side by side: one takes a `min`, the other adds.
== hint
Items outside, amounts inside and upwards.
== why
With amounts outside, `1 + 2` and `2 + 1` are counted separately. The minimum doesn't care about loop order, so swapping the loops leaves `fewest` right and makes `count` wrong.
@end

## Two problems in disguise

**Equal split.** Can these numbers be cut into two groups with the same sum? If the total is odd, no. Otherwise one group must add to half the total, and the rest does too: subset sum with target `total // 2`.

@code py Fair teams
Each player has a skill number. Return `True` if the players can be split into two teams (of any sizes) with equal total skill.
== starter
def fair_split(skills):
    return False
== solution
def fair_split(skills):
    total = sum(skills)
    if total % 2:
        return False
    reach = 1
    for s in skills:
        reach |= reach << s
    return bool(reach >> (total // 2) & 1)
== tests
check("can split", fair_split([1, 5, 11, 5]), True)
check("odd total", fair_split([1, 2, 4]), False)
check("even total, no split", fair_split([1, 2, 5]), False)
check("greedy dealing fails", fair_split([5, 5, 4, 3, 3]), True)
check("nobody", fair_split([]), True)
== wrong
def fair_split(skills):
    a = b = 0
    for s in sorted(skills, reverse=True):
        if a <= b:
            a += s
        else:
            b += s
    return a == b
== wrong
def fair_split(skills):
    return sum(skills) % 2 == 0
== hint
What must one team's total be?
== hint
Is `total // 2` a reachable subset sum? A list of booleans or the bit trick both work. To test bit k of x: `x >> k & 1`.
== why
`x >> k` shifts k places down and `& 1` keeps the last bit. Dealing each player to the weaker team is greedy, and `5, 5, 4, 3, 3` breaks it: the split is 5+5 against 4+3+3.
@end

@quiz Put `+` or `-` before every number in `[2, 3, 5]` so that the result is 4. Which question about the plus group is the same? (Call the plus group's sum P.)
+ Is there a subset with sum 7? | Yes. P minus the rest equals 4, and P plus the rest equals 10. Adding the two lines gives 2P = 14. Here 2 + 5 - 3 = 4.
- Is there a subset with sum 4? | That would give the plus group the whole target and ignore what gets subtracted.
- Is there a subset with sum 3? | That's the minus group, (10 - 4) / 2. It also works as a question, but it isn't about the plus group.
@end

In general P = (total + target) / 2. If that isn't a whole number of 0 or more, there's no way.

@quiz A knapsack table takes O(nW) time. You have 30 items, and someone multiplies every weight and the limit by 1,000,000. What happens?
- Nothing, since there are still 30 items | The number of columns is the limit itself, which is now a million times larger.
+ About a million times more work, although the input is barely longer | Right. Each number gained only about 20 bits. The cost grows with the size of the number, not with the digits needed to write it.
- About 20 times more work, one for each extra bit | That would be a cost that follows the input length, which this one doesn't.
@end

This is called **pseudo-polynomial**: polynomial in n and in the value of W, exponential in the number of bits of W. No polynomial algorithm for 0/1 knapsack is known.

## Huge weights, few items

When W is around 10^12 no table fits. With n around 36, trying all 2^36 subsets is too slow as well. **Meet in the middle** splits the items into two halves of 18. Each half has 2^18, about 262,000, subset sums, which you can list.

Every full selection is one sum from the left list plus one from the right. Sort the right list. Then for each left sum a, binary search for the largest right sum that's at most `W - a`.

@code py Load the lift
Up to 36 crates with very large weights. Return the largest total you can load without going over `limit`.
== starter
def heaviest_load(weights, limit):
    return 0
== solution
from bisect import bisect_right

def sums(ws):
    out = [0]
    for w in ws:
        out += [s + w for s in out]
    return out

def heaviest_load(weights, limit):
    half = len(weights) // 2
    right = sorted(sums(weights[half:]))
    best = 0
    for a in sums(weights[:half]):
        if a <= limit:
            b = right[bisect_right(right, limit - a) - 1]
            best = max(best, a + b)
    return best
== tests
check("small", heaviest_load([5, 4, 3], 7), 7)
check("nothing fits", heaviest_load([10, 20], 5), 0)
check("everything fits", heaviest_load([1, 2, 3], 100), 6)
big = [10**12 + i * i * 7919 for i in range(36)]
check("36 huge crates", heaviest_load(big, sum(big[::2])), sum(big[::2]))
== wrong
def heaviest_load(weights, limit):
    total = 0
    for w in sorted(weights, reverse=True):
        if total + w <= limit:
            total += w
    return total
== hint
You can't try 2^36 subsets, and you can't make a table with 10^12 columns. Can you try the two halves separately?
== hint
List all subset sums of each half. Sort one list. For each sum in the other, find the best partner with `bisect_right`.
== why
About 2^18 work to list each half and 2^18 binary searches, instead of 2^36 subsets. `bisect_right(right, x) - 1` is the last position holding at most x, and it always exists because 0 is in the list.
@end

@why Why the direction of one loop matters so much
A one-row table holds two generations at once: cells already updated for the current item and cells not yet touched. The direction decides which kind you read. Downwards reads "before this item", so it's used once. Upwards reads "after this item", so it can be used again. The formula is the same in both.
@end

@ask
? Can greedy ever solve a knapsack?
Yes, when items can be cut, such as sand or liquid. Taking the best rate first and cutting the last item fills every kilogram with the most valuable material available.
? How do I get which items were chosen?
Keep the full table. Walk up from the last cell: if `best[i][c]` differs from `best[i-1][c]`, item i was taken, so subtract its weight.
@end

@card In a one-row knapsack, which way does the capacity loop run? :: Downwards for each item once. Upwards for unlimited copies.
@card Why is O(nW) not polynomial time? :: W is a number's value, and that grows exponentially with the number of bits used to write it.
@card n about 36 and huge weights: what technique? :: Meet in the middle: list both halves' subset sums, sort one, binary search for partners.
