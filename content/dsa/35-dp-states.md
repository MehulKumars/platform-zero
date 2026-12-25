---
title: Intervals, states, trees and bitmasks
goal: Work out what a state must remember when a position isn't enough.
min: 60
needs: dsa/dp-strings, dsa/trees
---
So far a state has been a position: a step, a square, a pair of prefixes. Here's a problem where that isn't enough.

You trade a single concert ticket. Each day has a price. You may buy it when you hold none and sell it when you hold it, as often as you like, but **after selling you must rest for one day** before buying. What's the most profit?

On day 4, "the best profit so far" doesn't tell you whether you can buy. That depends on whether you hold a ticket and whether you sold yesterday. The method for finding a state is always the same: **list what the future depends on**.

## Situations and arrows

Here that gives three situations. **Free**: no ticket, allowed to buy. **Holding**: you have it. **Resting**: you sold today. Each day you follow one arrow: stay where you are, buy (free to holding), sell (holding to resting) or finish resting (resting to free).

@viz Three situations, five days
The number under a circle is the most money you can have if you end the day in that situation. Spending makes it negative.
== draw
prices = [1, 2, 3, 0, 2]
at = {"free": (0, 1), "holding": (1.6, 0), "resting": (3.2, 1)}
edges = [("free", "holding", "buy"), ("holding", "resting", "sell"), ("resting", "free", "rest")]
free, hold, rest = 0, -math.inf, -math.inf
def pic(**kw):
    return graph(edges, nodes=list(at), at=at, directed=True, sub={"free": free, "holding": hold, "resting": rest}, **kw)
show(pic(hi="free"), note="Before day 1 you have no ticket and no money. The other two situations are impossible, so they hold -∞.")
for day, p in enumerate(prices, 1):
    if day == 4:
        show(pic(hi="holding"), vars(day=day, price=p), note="Today's price is 0. Holding either stays as it was, or is bought today with yesterday's free money.", ask=("What does holding become?", ["1", "-1", "2"]))
    new_hold = max(hold, free - p)
    new_rest = hold + p
    new_free = max(free, rest)
    changed = [n for n, a, b in (("holding", new_hold, hold), ("resting", new_rest, rest), ("free", new_free, free)) if a != b]
    free, hold, rest = new_free, new_hold, new_rest
    show(pic(hi=changed), vars(day=day, price=p), note=f"Day {day}, price {p}. holding = max(stay, free - {p}). resting = yesterday's holding + {p}. free = max(stay, yesterday's resting). All three use **yesterday's** numbers.")
show(pic(ok=["free", "resting"]), vars(profit=max(free, rest)), note="End without a ticket: the larger of free and resting, which is 3.")
@end

This is a **state machine**: a few situations with allowed moves between them. The DP cell is (day, situation), and since each day reads only the day before, three variables do. A limit of k sales would add another dimension, the number of sales left.

@code py Trade with a rest day
Return the largest profit under the rules above. You may end while still holding, but that ticket earns nothing.
== starter
def profit(prices):
    return 0
== solution
def profit(prices):
    free, hold, rest = 0, float("-inf"), float("-inf")
    for p in prices:
        free, hold, rest = max(free, rest), max(hold, free - p), hold + p
    return max(free, rest)
== tests
check("example", profit([1, 2, 3, 0, 2]), 3)
check("falling prices", profit([5, 4, 1]), 0)
check("rest costs a chance", profit([1, 5, 2, 8]), 7)
check("one day", profit([4]), 0)
check("no days", profit([]), 0)
== wrong
def profit(prices):
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))
== hint
Keep one number for each situation: free, holding, resting.
== hint
Update all three together from the old values. Python's `a, b, c = ...` does that.
== why
Don't just collect every rise: that sells and buys again with no rest day. Each rule of the problem is an arrow in the state machine, or a missing one.
@end

@quiz A game: collect coins along a corridor. You carry a torch that lasts 3 rooms, and each room may hold a new torch. Is `best[room]` a good state?
- Yes, the room is where you are | Two players in the same room with 1 and 3 rooms of light left have different futures.
+ No, it also needs the light left | Right. The state is (room, light). It's still small, because light is only 0 to 3.
- No, it needs the list of rooms visited | In a corridor you've visited every earlier room, and that doesn't change what you can do next.
@end

## Trees: each node answers twice

A company party: each person in a tree of managers adds some fun, but nobody may attend together with their direct manager. The future of a subtree depends on one fact about its top node: was it taken?

So each call returns **two** numbers: the best total with this node, and without it. With the node, both children must be out: `value + left_without + right_without`. Without it, each child chooses freely: `max(left) + max(right)`.

@code py No two neighbours in a tree
Each node has `val`, `left` and `right`. Return the largest sum of values where no chosen node is the parent of another.
== starter
def best_party(root):
    return 0
== solution
def best_party(root):
    def walk(node):
        if not node:
            return 0, 0
        lw, lo = walk(node.left)
        rw, ro = walk(node.right)
        return node.val + lo + ro, max(lw, lo) + max(rw, ro)
    return max(walk(root))
== tests
T = TreeNode
check("empty", best_party(None), 0)
check("one", best_party(T(5)), 5)
check("children beat the parent", best_party(T(3, T(2), T(2))), 4)
check("parent and grandchildren", best_party(T(3, T(2, None, T(3)), T(3, None, T(1)))), 7)
check("levels don't decide", best_party(T(4, T(1, T(2, T(3))))), 7)
== wrong
def best_party(root):
    levels = [0, 0]
    def walk(node, d):
        if node:
            levels[d % 2] += node.val
            walk(node.left, d + 1)
            walk(node.right, d + 1)
    walk(root, 0)
    return max(levels)
== hint
What should a call on a child tell you, so you can decide about its parent?
== hint
Return a pair: (best with this node, best without it). For no node, `(0, 0)`.
== why
Every node is visited once, so O(n). Taking every other level isn't enough, because the best choice may skip two levels in a row.
@end

## Games: the other player plays to win

A row of cards lies face up. You and an opponent take turns, each taking the card at **either end**. Both want the highest total.

Track the **difference**: `D[l][r]` is how far ahead the player to move can finish, using cards l to r. If you take the left card, your opponent then moves first on the rest and finishes `D[l+1][r]` ahead **of you**. So you get `v[l] - D[l+1][r]`. Take the larger of that and `v[r] - D[l][r-1]`.

The minus sign is the opponent playing their best.

@code py Cards from either end
Return `True` if the first player can finish with at least as many points as the second, when both play as well as possible.
== starter
def first_can_win(cards):
    return False
== solution
from functools import cache

def first_can_win(cards):
    @cache
    def lead(l, r):
        if l > r:
            return 0
        return max(cards[l] - lead(l + 1, r), cards[r] - lead(l, r - 1))
    return lead(0, len(cards) - 1) >= 0
== tests
check("the big card is buried", first_can_win([1, 5, 2]), False)
check("two cards", first_can_win([3, 7]), True)
check("greedy loses here", first_can_win([3, 2, 20, 4]), True)
check("a draw counts", first_can_win([4, 4]), True)
check("another loss", first_can_win([2, 9, 3]), False)
== wrong
def first_can_win(cards):
    c, score, turn = list(cards), [0, 0], 0
    while c:
        score[turn] += c.pop(0) if c[0] >= c[-1] else c.pop()
        turn = 1 - turn
    return score[0] >= score[1]
== hint
`lead(l, r)`: the mover's score minus the other's score, from these cards on.
== hint
After you take a card, the value of the rest is **their** lead, so subtract it.
== why
In `[3, 2, 20, 4]`, greed takes the 4 and hands over the 20. The recursion takes the 3 first, which forces the opponent to uncover it.
@end

## Intervals: split in the middle

A wooden beam of length 10 must be cut at the marks 2, 4 and 7. Each cut costs the **length of the piece** you're cutting. The order matters: cutting at 2, then 4, then 7 costs 10 + 8 + 6 = 24.

Once you make a cut, the two pieces never affect each other again. So name the pieces by their end points. With points `0, 2, 4, 7, 10`, let `C[l][r]` be the cheapest way to finish the piece from point l to point r. Choose its first cut k:

`C[l][r] = length + min over k of (C[l][k] + C[k][r])`

A piece with no mark inside costs 0. Longer pieces read shorter ones, so fill by **number of segments**, which walks the table diagonal by diagonal.

@viz Cutting at 2, 4 and 7
Row and column are the end points of a piece. Only cells above the main diagonal mean anything.
== draw
p = [0, 2, 4, 7, 10]
n = len(p)
C = [[""] * n for _ in range(n)]
def pic(**kw):
    return grid([list(r) for r in C], row_names=p, col_names=p, name="cheapest", **kw)
for l in range(n - 1):
    C[l][l + 1] = 0
show(pic(ok=[(l, l + 1) for l in range(n - 1)]), note="Pieces with no mark inside need no cut.")
for gap in range(2, n):
    for l in range(n - gap):
        r = l + gap
        tries = {f"first cut at {p[k]}": f"{C[l][k]} + {C[k][r]}" for k in range(l + 1, r)}
        src = [x for k in range(l + 1, r) for x in ((l, k), (k, r))]
        best = min(range(l + 1, r), key=lambda k: C[l][k] + C[k][r])
        value = p[r] - p[l] + C[l][best] + C[best][r]
        if gap == 3 and l == 0:
            show(pic(hi=src), table(tries, name="the two pieces cost"), note="The piece from 0 to 7, of length 7. It has two possible first cuts.", ask=("Length 7 plus the cheaper pair. What goes in?", [str(value), str(value + 2), str(value - p[r])]))
        C[l][r] = value
        show(pic(hi=src, ok=(l, r)), table(tries, name="the two pieces cost"), note=f"Piece {p[l]} to {p[r]}: length {p[r] - p[l]} plus the cheapest split, first cut at {p[best]}, gives {value}.")
show(pic(ok=(0, n - 1)), note=f"The whole beam costs {C[0][n - 1]}, better than the 24 of cutting left to right.")
@end

@rule Interval DP
1. State: a stretch from l to r.
2. Find the one step that separates the stretch into parts that **no longer affect each other**, and try every choice k of it.
3. Fill from short stretches to long ones.

With n points there are about n²/2 stretches and up to n choices each: O(n³).
@end

Step 2 takes care. When you take something **apart**, like the beam, the **first** cut separates the sides. When you **remove** or **join** things, it's usually the **last** action that does.

@quiz Lanterns hang in a row. Removing one earns the product of its number and its two current neighbours' numbers, and then the neighbours touch. For a stretch between two lanterns that stay, what should k be?
- The first lantern removed | After it, the left and right sides become neighbours of each other, so what happens on one side changes the earnings on the other.
+ The last lantern removed | Yes. Until it's removed it stands between the two sides, so they can't affect each other. Its neighbours at that moment are the two that stay.
- The lantern with the largest number | That's a greedy guess. The DP has to try every k.
@end

@code py Cheapest cutting order
Return the smallest total cost to cut a beam of the given length at all the marks.
== starter
def cut_cost(length, marks):
    return 0
== solution
def cut_cost(length, marks):
    p = [0] + sorted(marks) + [length]
    n = len(p)
    C = [[0] * n for _ in range(n)]
    for gap in range(2, n):
        for l in range(n - gap):
            r = l + gap
            C[l][r] = p[r] - p[l] + min(C[l][k] + C[k][r] for k in range(l + 1, r))
    return C[0][n - 1]
== tests
check("example", cut_cost(10, [2, 4, 7]), 20)
check("marks in any order", cut_cost(10, [7, 2, 4]), 20)
check("no marks", cut_cost(8, []), 0)
check("one mark", cut_cost(8, [3]), 8)
check("cutting nearest the middle loses here", cut_cost(20, [6, 10, 12]), 38)
== wrong
def cut_cost(length, marks):
    def go(a, b):
        inside = [m for m in marks if a < m < b]
        if not inside:
            return 0
        m = min(inside, key=lambda x: abs(x - (a + b) / 2))
        return b - a + go(a, m) + go(m, b)
    return go(0, length)
== hint
Add 0 and the length to the sorted marks. A piece is a pair of positions in that list.
== hint
Loop over `gap = r - l` from 2 upwards.
== why
"Always cut nearest the middle" sounds right and is greedy. The table compares every first cut of every piece.
@end

## Which ones have I used?

A courier starts at station 0 and must visit every station once. The future depends on where she is and **which stations she has visited**. A set of up to 20 items can be one integer, where bit i is 1 if item i is in it. That's a **bitmask**.

| Operation | Code |
|---|---|
| the set holding only i | `1 << i` |
| is i in the set? | `mask >> i & 1` |
| add i | `mask \| (1 << i)` |
| all n items | `(1 << n) - 1` |

@predict py
mask = 0
for i in [0, 3]:
    mask |= 1 << i
print(mask, bin(mask), mask >> 3 & 1, mask >> 2 & 1)
== output
9 0b1001 1 0
== why
`1 << 0` is 1 and `1 << 3` is 8, so the set {0, 3} is 9. Bits are counted from the right, starting at 0. Bit 3 is on and bit 2 is off.
@end

`T[mask][i]` is the cheapest way to have visited exactly the stations in `mask` and be standing at i. To extend it, go to any j not in the mask.

@viz Three stations
Masks only grow, so visiting them in increasing number order is safe.
== draw
d = [[0, 4, 1], [4, 0, 2], [1, 2, 0]]
n = 3
T = {(1, 0): 0}
def pic(hi=None):
    return table({f"{m:03b} at {i}": v for (m, i), v in T.items()}, name="(visited, here) → cost", hi=hi)
show(pic(), vars(visited="001"), note="Only station 0 visited, standing on it, cost 0. The rightmost digit is station 0.")
for mask in range(1, 1 << n):
    for i in range(n):
        if (mask, i) not in T:
            continue
        for j in range(n):
            if mask >> j & 1:
                continue
            key = (mask | 1 << j, j)
            new = T[mask, i] + d[i][j]
            if new < T.get(key, math.inf):
                T[key] = new
                ask = ("Next: from set 101, standing at station 2 with cost 1, travel 2 to station 1. What goes in (111 at 1)?", ["3", "6", "2"]) if key == (7, 2) else None
                show(pic(hi=f"{key[0]:03b} at {j}"), vars(visited=f"{mask:03b}", here=i, go_to=j), note=f"From {i}, travel {d[i][j]} to station {j}. The new set is `{key[0]:03b}`, total {new}.", ask=ask)
full = {i: T[7, i] for i in range(1, n)}
show(pic(), vars(answer=min(full.values())), note="With all three visited (`111`), the cheaper ending wins: 3, going 0, 2, 1.")
@end

@code py Visit every station
`time[i][j]` is the travel time from station i to j (it may differ from j to i). Return the shortest time for a route that starts at 0 and visits every station once. It may end anywhere. There are at most 13 stations.
== starter
def shortest_round(time):
    return 0
== solution
def shortest_round(time):
    n = len(time)
    T = [[float("inf")] * n for _ in range(1 << n)]
    T[1][0] = 0
    for mask in range(1, 1 << n):
        for i in range(n):
            if T[mask][i] == float("inf"):
                continue
            for j in range(n):
                if not mask >> j & 1:
                    new = mask | 1 << j
                    T[new][j] = min(T[new][j], T[mask][i] + time[i][j])
    return min(T[-1])
== tests
check("three", shortest_round([[0, 4, 1], [4, 0, 2], [1, 2, 0]]), 3)
check("only one", shortest_round([[0]]), 0)
check("nearest first is a trap", shortest_round([[0, 1, 2], [9, 0, 9], [9, 1, 0]]), 3)
check("thirteen in a line", shortest_round([[abs(i - j) for j in range(13)] for i in range(13)]), 12)
== wrong
def shortest_round(time):
    here, left, total = 0, set(range(1, len(time))), 0
    while left:
        nxt = min(left, key=lambda j: time[here][j])
        total += time[here][nxt]
        left.remove(nxt)
        here = nxt
    return total
== hint
The state is (set visited, current station). Start with mask 1 at station 0.
== hint
For each reachable state, try every station whose bit is off.
== why
2ⁿ masks times n stations times n next moves is O(2ⁿn²). For 13 that's about 1.4 million steps, while trying every order means 479 million routes. Going to the nearest station each time is greedy and can leave a long trip at the end.
@end

@why Why adding a dimension works
DP needs the state to say everything that matters about the past. When two histories with the same state can have different futures, the table mixes them up. Adding what differs (holding or not, the light left, the set visited) separates them again, and the price is a bigger table.
@end

@ask
? How large can n be for each kind?
As rough guides in Python: interval DP at O(n³), a few hundred. Bitmask at O(2ⁿn²), about 16. In faster languages bitmask reaches about 20.
? How do I find the state for a new problem?
Imagine you're halfway and someone takes over. What must you tell them so they can finish as well as you could? That's the state.
@end

@card How do you find a DP state? :: List what the future depends on. Anything that changes what can happen next belongs in it.
@card Game DP: how is the opponent's best play in the formula? :: value = best over moves of (gain - the value of the position left to the opponent).
@card Interval DP: what do you try every choice of? :: The step that splits the stretch into independent parts: often the first cut, or the last removal or join.
