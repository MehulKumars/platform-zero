---
title: The sinking stepping stones
pattern: Union-find
level: 3
core: yes
lesson: dsa/union-find
sig: first_break(rows:int, cols:int, sinks:int[][])->int
time: O(n · α(n))
space: O(n)
decoys: O(n²), O(n · rows), O(n³)
limits: 1 to 100 rows and columns; each stone sinks at most once; n is rows · cols
---
A ford is a grid of stepping stones, `rows` by `cols`. Row 0 touches the near bank and the last row touches the far bank. You can step between stones that share a side, never diagonally. The stones in `sinks`, each `[row, col]`, go under one at a time in that order. Return how many have sunk when you first can't cross. If you can still cross after the whole list, even an empty one, return -1.
== cases
3, 2, [[0, 0], [1, 1], [2, 0]] => 2
3, 3, [[1, 0], [1, 2], [0, 0], [1, 1], [2, 2]] => 4
2, 2, [[0, 0]] => -1
1, 1, [[0, 0]] => 1
2, 3, []
1, 3, [[0, 1], [0, 0], [0, 2]]
3, 3, [[0, 0], [1, 1], [2, 2], [0, 2], [2, 0], [0, 1], [1, 0]]
4, 3, [[1, 0], [1, 1], [2, 2], [3, 0], [0, 0], [2, 1]]
== notes
After two sinkings the stone at row 0, column 1 only touches sunk stones beside and below it. The diagonal stone doesn't help.
The middle column carries the crossing until its middle stone, the fourth to sink, goes under.
The right-hand column still reaches from bank to bank.
== hint
Removing a stone can split a group of stones in two. Is there an order of events in which groups only ever merge?
== hint
Read the list backwards. Stones rise instead of sinking, and you want the first moment the two banks are connected again.
== hint
Keep a union-find of the standing stones, plus one extra node for each bank. After raising a stone, join it to its standing neighbours and check whether the two bank nodes are in one group.
== solution
def first_break(rows, cols, sinks):
    near, far = rows * cols, rows * cols + 1
    parent = list(range(rows * cols + 2))
    size = [1] * (rows * cols + 2)
    standing = [False] * (rows * cols)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def join(a, b):
        a, b = find(a), find(b)
        if a != b:
            if size[a] < size[b]:
                a, b = b, a
            parent[b] = a
            size[a] += size[b]

    def place(r, c):
        i = r * cols + c
        standing[i] = True
        if r == 0:
            join(i, near)
        if r == rows - 1:
            join(i, far)
        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= nr < rows and 0 <= nc < cols and standing[nr * cols + nc]:
                join(i, nr * cols + nc)

    gone = {(r, c) for r, c in sinks}
    for r in range(rows):
        for c in range(cols):
            if (r, c) not in gone:
                place(r, c)
    if find(near) == find(far):
        return -1
    for k in range(len(sinks) - 1, -1, -1):
        place(*sinks[k])
        if find(near) == find(far):
            return k + 1
== brute
def first_break(rows, cols, sinks):
    def crosses(gone):
        seen = [(0, c) for c in range(cols) if (0, c) not in gone]
        for r, c in seen:
            for p in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                if 0 <= p[0] < rows and 0 <= p[1] < cols and p not in gone and p not in seen:
                    seen.append(p)
        return any(r == rows - 1 for r, c in seen)
    for k in range(1, len(sinks) + 1):
        if not crosses({(r, c) for r, c in sinks[:k]}):
            return k
    return -1
== gen
def gen(rng, n):
    rows, cols = rng.randint(1, 4), rng.randint(1, 4)
    stones = [[r, c] for r in range(rows) for c in range(cols)]
    rng.shuffle(stones)
    return [rows, cols, stones[:rng.randint(0, len(stones))]]
def big(rng):
    return [100, 100, [[r, c] for c in range(100) for r in rng.sample(range(100), 100)]]
== slow
def first_break(rows, cols, sinks):
    gone = set()
    for k, (sr, sc) in enumerate(sinks):
        gone.add((sr, sc))
        seen = {(0, c) for c in range(cols) if (0, c) not in gone}
        todo = list(seen)
        for r, c in todo:
            for p in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                if 0 <= p[0] < rows and 0 <= p[1] < cols and p not in gone and p not in seen:
                    seen.add(p)
                    todo.append(p)
        if not any(r == rows - 1 for r, c in seen):
            return k + 1
    return -1
== approach
The first idea is to sink one stone, search from the near bank, and repeat until the search fails. Each search walks over nearly the same stones as the one before, so with n stones that's about n searches of n stones each.

A faster structure for "are these two connected?" is **union-find**: it keeps items in groups, merges two groups, and tells you which group an item is in, all in almost constant time. It can't split a group, and sinking a stone splits groups.

So run time backwards. In reverse, stones come up, and groups only merge. The state after k sinkings is the same whichever direction you reach it from. Crossing only ever gets harder going forwards, so going backwards there's one moment where it becomes possible again.

1. Raise every stone that never sinks. If the banks are already connected, return -1.
2. Raise the listed stones from last to first, joining each to its standing neighbours and to a bank it touches.
3. When raising `sinks[k]` connects the banks, the crossing existed without that sinking and fails with it. So the answer is k + 1.

Each stone is raised once and makes at most six joins. With path shortening and merging the smaller group into the larger, each costs α(n), a number that stays below 5 for any real input. The arrays take O(n) space.
== pitfalls
- Returning the index `k` instead of the count `k + 1`. With one stone and `sinks = [[0, 0]]` the answer is 1.
- Joining diagonal stones. In a 3 by 2 ford, after `[0, 0]` and `[1, 1]` sink, a diagonal step would wrongly keep the crossing open.
- Giving every stone to a bank node only when it's in row 0. With one row, a stone touches **both** banks, so use two separate `if`s.
- Forgetting the stones that never sink. With `sinks = [[0, 0]]` on a 2 by 2 ford, the other column is what keeps you dry.
== follow
Stones can also come back up, mixed in with the sinkings, and you must answer after every event. Can you still reverse time?
No. Reversing turns each rise into a sinking, so groups would still need to split. When all events are known in advance you can use a segment tree over time with a union-find that can undo merges, which costs about O(n log² n). When they arrive live, you need a dynamic connectivity structure.
== draw
rows, cols, sinks = 3, 3, [[1, 0], [1, 2], [0, 0], [1, 1], [2, 2]]
up = {(r, c) for r in range(rows) for c in range(cols)} - {(r, c) for r, c in sinks}
def reach():
    seen = [(0, c) for c in range(cols) if (0, c) in up]
    for r, c in seen:
        for p in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if p in up and p not in seen: seen.append(p)
    return seen
def pic(new=None):
    cells = [["stone" if (r, c) in up else "water" for c in range(cols)] for r in range(rows)]
    lit = [p for p in reach() if p != new]
    return grid(cells, ok=lit, hi=new, dim=[(r, c) for r in range(rows) for c in range(cols) if (r, c) not in up], row_names=["near", "1", "far"])
def crosses(): return any(r == rows - 1 for r, c in reach())
show(26, grid([[str(sinks.index([r, c]) + 1) if [r, c] in sinks else "-" for c in range(cols)] for r in range(rows)], row_names=["near", "1", "far"], name="the order in which stones will sink"), note="Each number is a stone's place in the list. A dash marks a stone that never sinks.")
show(29, pic(), vars(sunk=len(sinks)), note="Start at the end: all five listed stones are under. Green marks what you can reach from the near bank.")
def question(k):
    r, c = sinks[k]; up.add((r, c)); yes = crosses(); up.remove((r, c))
    return (f"[{r}, {c}] comes up next. Will the banks be connected then?", ["yes", "no"] if yes else ["no", "yes"])
show(33, pic(), vars(sunk=len(sinks)), note="The banks aren't connected, so some sinking in the list broke the crossing. Raise the stones from last to first.", ask=question(len(sinks) - 1))
for k in range(len(sinks) - 1, -1, -1):
    r, c = sinks[k]; up.add((r, c))
    done = crosses()
    show(35, pic((r, c)), vars(k=k, sunk=k), note=f"Raise `sinks[{k}]` = [{r}, {c}] and join it to the standing stones beside it. " + ("The banks are now connected." if done else "Still no way from near to far, so the crossing was already broken before this sinking."), ask=None if done else question(k - 1))
    if done:
        show(37, pic((r, c)), vars(answer=k + 1), note=f"With {k} stones sunk you can cross, with {k + 1} you can't. The answer is {k + 1}.")
        break
