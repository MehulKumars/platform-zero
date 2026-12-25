---
title: Two tables for the wedding
pattern: Graphs
level: 2
core: yes
lesson: dsa/graphs
sig: seat(n:int, feuds:int[][])->bool
time: O(V + E)
space: O(V + E)
decoys: O(2^V), O(V · E), O(V²)
limits: up to 20,000 guests (V) and 40,000 feuds (E); guests are numbered 0 to n - 1
---
You're planning a wedding dinner with two long tables. Some pairs of guests are feuding, and each pair `[a, b]` in `feuds` must be split: `a` at one table, `b` at the other. Tables can hold any number of guests, and one may stay empty.

Return `true` if every guest can be seated, otherwise `false`. With no feuds, or no guests, the answer is `true`. A pair may be listed twice, and nobody feuds with themselves.
== cases
4, [[0, 1], [1, 2], [2, 3], [3, 0]] => true
3, [[0, 1], [1, 2], [2, 0]] => false
5, [] => true
0, [] => true
6, [[0, 1], [2, 3], [3, 4], [4, 2]] => false
4, [[1, 0], [1, 0], [3, 2]] => true
== notes
Guests 0 and 2 take one table, 1 and 3 the other.
Three guests who all feud with each other can't fit on two tables.
Nobody feuds, so any seating works.
== hint
Pick one guest and seat them. What does that decide about everyone they feud with?
== hint
Each seat forces the next ones. You never have a real choice, except for the first guest of a group that has no feud with anyone seated so far.
== hint
Keep a table number for each guest and a queue of seated guests whose rivals you haven't checked. A rival already at the same table means it can't be done.
== solution
from collections import deque

def seat(n, feuds):
    rivals = [[] for _ in range(n)]
    for a, b in feuds:
        rivals[a].append(b)
        rivals[b].append(a)
    table = [0] * n
    for first in range(n):
        if table[first]:
            continue
        table[first] = 1
        queue = deque([first])
        while queue:
            guest = queue.popleft()
            for other in rivals[guest]:
                if table[other] == table[guest]:
                    return False
                if not table[other]:
                    table[other] = -table[guest]
                    queue.append(other)
    return True
== brute
def seat(n, feuds):
    return any(all((k >> a & 1) != (k >> b & 1) for a, b in feuds) for k in range(1 << n))
== gen
def gen(rng, n):
    pairs = [[a, b] for a in range(n) for b in range(n) if a != b]
    feuds = [rng.choice(pairs) for _ in range(rng.randint(0, n + 1))] if pairs else []
    return [n, feuds]

def big(rng):
    n = 20000
    return [n, [[i, i + 1] for i in range(n - 2, -1, -1)]]
== slow
def seat(n, feuds):
    table = [0] * n
    for first in range(n):
        if table[first]:
            continue
        table[first] = 1
        changed = True
        while changed:
            changed = False
            for a, b in feuds:
                if table[a] and table[b]:
                    if table[a] == table[b]:
                        return False
                elif table[a] or table[b]:
                    if table[a]:
                        table[b] = -table[a]
                    else:
                        table[a] = -table[b]
                    changed = True
    return True
== wrong
def seat(n, feuds):
    table = [0] * n
    for a, b in feuds:
        if not table[a] and not table[b]:
            table[a], table[b] = 1, -1
        elif not table[a]:
            table[a] = -table[b]
        elif not table[b]:
            table[b] = -table[a]
        elif table[a] == table[b]:
            return False
    return True
== approach
The first idea is to try every seating: each guest has two options, so there are 2ⁿ seatings, and each one rechecks every feud. Almost all that work goes into seatings that were broken from the start.

Seat one guest at table 1. Every rival of theirs now **has** to sit at table 2. Their rivals have to sit at table 1, and so on. There's nothing to try, only consequences to follow.

Guests linked by a chain of feuds form a group. Inside a group, the first seat decides all the others. Swapping the two tables for a whole group changes nothing, so it doesn't matter which table the first guest gets. Groups don't affect each other.

So:

1. Draw the feuds as a graph: guests are nodes, feuds are edges.
2. For each guest not yet seated, seat them at table 1 and walk their group with a queue.
3. An unseated rival gets the opposite table and joins the queue.
4. A rival already at the same table is a contradiction. Every seat on the way was forced, so no seating exists.

Each guest enters the queue once and each feud is looked at twice, which gives O(V + E). The graph takes O(V + E) space.
== pitfalls
Handling the feuds in the order given and seating both guests of a new pair guesses too early. With `[[0, 1], [2, 3], [0, 2]]` the feuds form one line, 1, 0, 2, 3, so they can sit alternately, but the guess puts 0 and 2 at the same table and says `false`.
Starting only from guest 0 misses other groups. In `6, [[0, 1], [2, 3], [3, 4], [4, 2]]` the impossible circle doesn't touch guest 0.
A recursive walk can go 20,000 calls deep on one long chain of feuds, past the recursion limit.
== follow
When it's impossible, how would you show the host why?
Remember who forced each guest's seat. When two rivals land at the same table, follow both back until the chains meet. Together with the clashing feud they form a circle with an odd number of guests, and an odd circle can't alternate between two tables.
== follow
What about three tables?
The forced moves disappear, because a rival of table 1 could go to table 2 or 3. Deciding whether three tables are enough is a known NP-complete problem (graph 3-colouring), so you'd use backtracking with pruning for small guest lists.
== draw
n = 5
feuds = [(0, 1), (0, 2), (1, 3), (2, 4), (3, 4)]
at = {0: (1.5, 0), 1: (0.3, 1), 2: (2.7, 1), 3: (0.7, 2.3), 4: (2.3, 2.3)}
rivals = [[] for _ in range(n)]
for a, b in feuds:
    rivals[a].append(b); rivals[b].append(a)
table = [0] * n
def pic(queue_, hi=None, bad=None, path=None):
    name = {1: "table 1", -1: "table 2", 0: "?"}
    return (graph(feuds, nodes=range(n), at=at, sub={g: name[table[g]] for g in range(n)}, hi=hi, bad=bad, path=path, ok=[g for g in range(n) if table[g]]), queue(queue_, "queue"))
show(8, *pic([]), note="Five guests, a line for each feud. Nobody has a table yet.")
table[0] = 1
q = [0]
show(12, *pic(q, hi=0), note="Guest 0 takes table 1. The choice of table doesn't matter, because swapping the two tables keeps every feud split.")
done = False
while q and not done:
    g = q.pop(0)
    show(15, *pic(q, hi=g), note=f"Take guest {g} from the queue and check everyone they feud with.")
    for o in rivals[g]:
        if table[o] == table[g]:
            show(18, *pic(q, bad=[g, o], path=[(g, o)]), note=f"Guests {g} and {o} feud and were both forced to the same table. No seating exists, so the answer is `false`.")
            done = True
            break
        if not table[o]:
            table[o] = -table[g]
            q.append(o)
            show(20, *pic(q, hi=o, path=[(g, o)]), note=f"Guest {o} feuds with {g}, so {o} must take the other table.", ask=(f"Which table does guest {o} get?", ["table 1", "table 2"] if table[o] == 1 else ["table 2", "table 1"]))
