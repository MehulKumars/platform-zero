---
title: Union-find
goal: Merge groups and ask whether two things are connected, in nearly constant time.
min: 30
needs: dsa/graphs
---
@quiz A network gains cables one at a time, and after each one you're asked "can computer x reach computer y?" There are 100,000 computers, cables and questions. What does a DFS per question cost?
- About 100,000 steps in total | That's the cost of **one** search. Every question needs its own, because new cables change the answer.
+ Up to about 10 billion steps | Yes. 100,000 questions times a search that may visit 100,000 computers. Far too slow.
- Nothing extra, since the marks from the last search can be reused | A new cable can join two areas, and old marks don't know which ones.
@end

A search finds a whole route. The question only asks whether two things are in the **same group**, where a group is a connected component. So store groups, and nothing about routes.

## From labels to leaders

The first idea is a label per computer: same label, same group. A question is then O(1). But joining two groups means relabelling every member of one of them, O(n) for each cable.

The waste is that thousands of members are told the news. Instead, let each group have one **leader**, and let each member point to another member, its **parent**, on the way to the leader. To join two groups, change **one** pointer: make one leader point at the other. Everyone below follows automatically.

@rule Union-find
1. At first every item is its own parent, `parent[i] = i`, so every item leads its own group.
2. `find(x)`: follow parents until you reach an item that is its own parent. That's the leader.
3. `union(a, b)`: find **both leaders**. If they're the same, the two were already connected: report `False`. Otherwise point one leader at the other.
4. a and b are connected exactly when `find(a) == find(b)`.
@end

The parent pointers form a **forest**: a set of trees, one per group, with the leader at each root. A `union` costs two finds plus one assignment, so everything depends on keeping the trees short. **Union by size** does that: the leader of the smaller group goes under the leader of the larger.

@viz Eight computers, one cable at a time
An arrow points from an item to its parent. The row below is the `parent` list, which is all that's stored.
== draw
at = {0: (1.5, 0), 1: (0, 1), 2: (1, 1), 4: (3, 1), 3: (1, 2), 5: (2.5, 2), 6: (3.5, 2), 7: (3.5, 3)}
p = list(range(8))
size = [1] * 8
def find(x):
    while p[x] != x:
        x = p[x]
    return x
def pic(hi=None):
    return graph([(i, p[i]) for i in range(8) if p[i] != i], nodes=list(range(8)), at=at, directed=True, ok=[i for i in range(8) if p[i] == i], hi=hi)
show(None, pic(), array(p, name="parent"), note="Eight groups of one. Each item is its own parent.")
for a, b in [(0, 1), (2, 3), (4, 5), (6, 7), (1, 3), (5, 7), (3, 7), (2, 6)]:
    x, y = find(a), find(b)
    if x == y:
        show(None, pic([a, b]), array(p, name="parent", hi=[a, b]), note=f"union({a}, {b}): both finds end at {x}. They're already connected, so this cable changes nothing and union reports False. It closes a cycle.")
        continue
    if size[x] < size[y]:
        x, y = y, x
    p[y] = x
    size[x] += size[y]
    show(None, pic([a, b]), array(p, name="parent", hi=y), note=f"union({a}, {b}): the leaders are {find(a)} and {y} before joining. Point {y} at {x}. One entry changes, and the group now has {size[x]} members.", ask=("union(1, 3) joins the group of 0, 1 with the group of 2, 3. Which entry of parent changes?", ["entry 2, the leader of 3's group", "entry 3 itself"]) if (a, b) == (6, 7) else None)
@end

@why Why union by size keeps every tree short
An item gets one step further from its root only when its group is hung under another. That happens only if its group is the smaller one, or a tie, so the new group is **at least twice** as big as its old one.

A group can double at most about log₂ n times before it holds everything. So no item is ever more than log₂ n steps from its leader: about 17 for 100,000 items. `find` is O(log n).
@end

@predict py This union links the two items themselves, not their leaders. What does it print?
parent = [0, 1, 2, 3]

def find(x):
    while parent[x] != x:
        x = parent[x]
    return x

def union(a, b):
    parent[a] = b

union(0, 1)
union(0, 2)
print(find(0) == find(1), find(0) == find(2))
== options
False True
True True
True False
== output
False True
== why
The second call overwrites `parent[0]`, so 0 leaves the group of 1 to join 2, and the first cable is forgotten. A leader has no parent to lose, which is why only leaders are ever re-pointed.
@end

## Shortening paths as you go

A `find` walks a path to the leader. Having done the walk, it can leave the path shorter for next time. **Path halving** points each item it passes at its grandparent.

@viz find(7), before and after
The same forest as the end of the last picture.
== draw
at = {0: (1.5, 0), 1: (0, 1), 2: (1, 1), 4: (3, 1), 3: (1, 2), 5: (2.5, 2), 6: (3.5, 2), 7: (3.5, 3)}
p = [0, 0, 0, 2, 0, 4, 4, 6]
def pic(hi=None, path=None):
    return graph([(i, p[i]) for i in range(8) if p[i] != i], nodes=list(range(8)), at=at, directed=True, ok=[0], hi=hi, path=path)
show(None, pic([7], [(7, 6), (6, 4), (4, 0)]), array(p, name="parent", hi=7), note="find(7) has three steps to climb: 7 → 6 → 4 → 0.")
x = 7
while p[x] != x:
    g = p[p[x]]
    changed = p[x] != g
    p[x] = g
    show(None, pic([x, g], [(x, g)]), array(p, name="parent", hi=x), note=(f"Point {x} at its grandparent {g}, then continue from {g}." if changed else f"{x}'s grandparent is its parent, {g}, so nothing changes."), ask=("7 now points at 4. What does the loop look at next?", ["4, the new parent", "6, the old parent"]) if x == 7 else None)
    x = g
show(None, pic([7]), array(p, name="parent"), note="The leader is 0. 7 is now two steps from it, and the answer to every question is the same as before.")
@end

With union by size **and** path halving or full path compression, the average cost of an operation over any long run is O(α(n)). α is the inverse Ackermann function, which grows so slowly that it's at most 4 for any amount of data that could exist. Treat it as constant.

@fill py Complete `find` with path halving.
== code
parent = [0, 0, 1, 2, 3]

def find(x):
    while parent[x] != x:
        parent[x] = parent[[[parent[x]]]]
        x = parent[[[x]]]
    return x

print(find(4), parent)
== output
0 [0, 0, 0, 2, 2]
== why
The first line makes x point at its grandparent. The second moves x there. Items 4 and 2 were updated, and 3 and 1 were skipped over.
@end

@quiz Why is `parent[a] == parent[b]` the wrong test for "same group"?
+ Two members of one group can have different parents | Yes. They only have to end at the same leader, which is what `find` checks.
- Two members of different groups can have the same parent | An item's parent is always in its own group, so this can't happen.
- It's slower than calling find | It's faster. The trouble is that it gives wrong answers.
@end

@code py Groups with sizes
Finish the class. `union` returns whether the two were separate, `count` is the number of groups, and `size(x)` is the number of members in x's group.
== starter
class Groups:
    def __init__(self, n):
        self.parent = list(range(n))
        self.count = n

    def find(self, x):
        return x

    def union(self, a, b):
        return False

    def size(self, x):
        return 1
== solution
class Groups:
    def __init__(self, n):
        self.parent = list(range(n))
        self.members = [1] * n
        self.count = n

    def find(self, x):
        p = self.parent
        while p[x] != x:
            p[x] = p[p[x]]
            x = p[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.members[a] < self.members[b]:
            a, b = b, a
        self.parent[b] = a
        self.members[a] += self.members[b]
        self.count -= 1
        return True

    def size(self, x):
        return self.members[self.find(x)]
== tests
g = Groups(6)
check("new link", g.union(0, 1), True)
g.union(2, 3)
g.union(1, 3)
check("linked through others", g.find(0) == g.find(2), True)
check("already together", g.union(0, 3), False)
check("still separate", g.find(4) == g.find(0), False)
check("group count", g.count, 3)
check("size from any member", [g.size(2), g.size(4)], [4, 1])
big = Groups(20000)
for i in range(19999):
    big.union(i, i + 1)
check("long chains stay fast", [big.count, big.size(0)], [1, 20000])
== wrong
class Groups:
    def __init__(self, n):
        self.parent = list(range(n)); self.members = [1] * n; self.count = n
    def find(self, x):
        while self.parent[x] != x: x = self.parent[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b: return False
        self.parent[b] = a; self.members[a] += self.members[b]; self.count -= 1
        return True
    def size(self, x): return self.members[x]
== hint
Store a size for each item, but only trust the size stored at a leader.
== hint
In `union`, replace `a` and `b` with their leaders first. Only a successful union lowers `count`.
== why
`members` of a non-leader is out of date, so `size` must call `find` first.
@end

@code py Cables to spare
There are n computers, 0 to n − 1. Return `[spare, missing]`: how many of the `cables` could be removed without disconnecting anything, and how many new cables are needed to connect every computer.
== starter
def audit(n, cables):
    return [0, 0]
== solution
def audit(n, cables):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    spare, groups = 0, n
    for a, b in cables:
        x, y = find(a), find(b)
        if x == y:
            spare += 1
        else:
            parent[x] = y
            groups -= 1
    return [spare, groups - 1]
== tests
check("a triangle and a loner", audit(4, [[0, 1], [1, 2], [2, 0]]), [1, 1])
check("a tidy line", audit(3, [[0, 1], [1, 2]]), [0, 0])
check("nothing plugged in", audit(5, []), [0, 4])
check("the same cable twice", audit(2, [[0, 1], [1, 0]]), [1, 0])
check("two loops", audit(6, [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]]), [2, 1])
== wrong
def audit(n, cables):
    spare = max(0, len(cables) - (n - 1))
    return [spare, max(0, n - 1 - len(cables))]
== hint
What does it mean when `union` finds the same leader twice?
== hint
Count failed unions as spare. Each successful union leaves one group fewer, and g groups need g − 1 cables.
== why
A cable is spare when its two ends were already connected. Counting cables alone can't see where they are.
@end

@code py One customer, several records
Each record is a list of contacts (emails and phone numbers). Records that share any contact belong to the same customer, and so do records linked through a third. Return the customers as sorted lists of record numbers, the whole answer sorted.
== starter
def customers(records):
    return []
== solution
def customers(records):
    parent = list(range(len(records)))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    owner = {}
    for i, contacts in enumerate(records):
        for c in contacts:
            if c in owner:
                parent[find(i)] = find(owner[c])
            else:
                owner[c] = i
    groups = {}
    for i in range(len(records)):
        groups.setdefault(find(i), []).append(i)
    return sorted(groups.values())
== tests
check("a shared email", customers([["a@x", "111"], ["b@x"], ["a@x"]]), [[0, 2], [1]])
check("linked through a later record", customers([["a@x"], ["222"], ["222", "a@x"]]), [[0, 1, 2]])
check("nothing shared", customers([["1"], ["2"]]), [[0], [1]])
check("no contacts", customers([[], []]), [[0], [1]])
check("no records", customers([]), [])
== wrong
def customers(records):
    groups = []
    for i, contacts in enumerate(records):
        for g in groups:
            if g[1] & set(contacts):
                g[0].append(i); g[1].update(contacts); break
        else:
            groups.append(([i], set(contacts)))
    return sorted(g[0] for g in groups)
== hint
The records are the items. Which two of them should be joined, and how do you find them without comparing every pair?
== hint
Keep a dictionary from each contact to the first record that had it. A contact seen again means a union.
== why
The third test is the trap: a record can join two customers that already exist. Union-find merges them, and a single pass that drops each record into the first matching group can't.
@end

## Grids and the outside

A grid cell `(r, c)` becomes item number `r * cols + c`. To ask "does this area touch the border?", add one extra item that stands for the outside, and union every border cell with it. That extra item is called a **virtual node**.

@code py Islands rising from the sea
A sea is `rows` by `cols`. Land appears one cell at a time, and a cell may be reported twice. After each report, how many islands are there? Cells touching side by side are one island.
== starter
def islands(rows, cols, cells):
    return []
== solution
def islands(rows, cols, cells):
    parent = {}
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    count, out = 0, []
    for r, c in cells:
        me = r * cols + c
        if me not in parent:
            parent[me] = me
            count += 1
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                other = y * cols + x
                if 0 <= y < rows and 0 <= x < cols and other in parent:
                    a, b = find(me), find(other)
                    if a != b:
                        parent[a] = b
                        count -= 1
        out.append(count)
    return out
== tests
check("two then joined", islands(1, 3, [[0, 0], [0, 2], [0, 1]]), [1, 2, 1])
check("reported twice", islands(2, 2, [[0, 0], [0, 0]]), [1, 1])
check("rows don't wrap", islands(2, 3, [[0, 2], [1, 0]]), [1, 2])
check("four sides at once", islands(3, 3, [[0, 1], [1, 0], [1, 2], [2, 1], [1, 1]]), [1, 2, 3, 4, 1])
== wrong
def islands(rows, cols, cells):
    parent = {}
    def find(x):
        while parent[x] != x: x = parent[x]
        return x
    count, out = 0, []
    for r, c in cells:
        me = r * cols + c
        parent[me] = me; count += 1
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            other = y * cols + x
            if 0 <= y < rows and 0 <= x < cols and other in parent:
                a, b = find(me), find(other)
                if a != b: parent[a] = b; count -= 1
        out.append(count)
    return out
== hint
A new cell starts as its own island, so add 1. Each union with a neighbour that really merges takes 1 away.
== hint
Only union with neighbours that are already land. Skip a cell that's already in `parent`, but still record the count.
== why
Each report costs at most four unions. A search of the whole map after every report would cost the size of the map each time.
@end

## Removals

Union-find can merge groups but it can't split them. The parent pointers don't remember which cable connected what. If all the removals are known in advance, though (the problem is **offline**), run time backwards: each removal becomes an addition.

@code py Cutting cables
`cables` lists pairs among n computers. `cuts` lists positions in `cables`, each cut once, in that order. Return the number of groups after each cut.
== starter
def after_cuts(n, cables, cuts):
    return []
== solution
def after_cuts(n, cables, cuts):
    parent = list(range(n))
    groups = n
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    def union(i):
        nonlocal groups
        a, b = find(cables[i][0]), find(cables[i][1])
        if a != b:
            parent[a] = b
            groups -= 1
    gone = set(cuts)
    for i in range(len(cables)):
        if i not in gone:
            union(i)
    out = []
    for i in reversed(cuts):
        out.append(groups)
        union(i)
    return out[::-1]
== tests
line = [[0, 1], [1, 2], [2, 3]]
check("cut a line in the middle first", after_cuts(4, line, [1, 0, 2]), [2, 3, 4])
check("a ring survives one cut", after_cuts(3, [[0, 1], [1, 2], [2, 0]], [0, 1]), [1, 2])
check("no cuts", after_cuts(3, line[:2], []), [])
check("an uncut cable stays", after_cuts(4, line, [2]), [2])
check("a long line", after_cuts(3000, [[i, i + 1] for i in range(2999)], list(range(2999)))[-3:], [2998, 2999, 3000])
== wrong
def after_cuts(n, cables, cuts):
    parent = list(range(n)); groups = n
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]; x = parent[x]
        return x
    def union(i):
        nonlocal groups
        a, b = find(cables[i][0]), find(cables[i][1])
        if a != b: parent[a] = b; groups -= 1
    gone = set(cuts)
    for i in range(len(cables)):
        if i not in gone: union(i)
    out = []
    for i in reversed(cuts):
        union(i); out.append(groups)
    return out[::-1]
== hint
What does the network look like after **every** cut has happened? You can build that one directly.
== hint
Start with the cables never cut. Walk `cuts` backwards: write down the group count, **then** add that cable back. Reverse the list at the end.
== why
Read backwards, the state just before adding cable i back is the state just after cutting it. Recording after the union shifts every answer by one.
@end

@quiz Users **follow** each other, one way. You want to know whether posts can travel from x to y through reshares. Does union-find answer it?
- Yes, union each follow | A union means "both directions". It would claim y's posts reach x, and x's reach y, when perhaps only one is true.
+ No, because reachability here has a direction | Right. Use a search from x. Union-find fits relations that go both ways and chain together.
- Yes, if you point the parent the same way as the follow | Which leader goes on top is chosen by size, and find only tells you the leader, so the direction is lost.
@end

@ask
? Union-find or DFS?
If the graph is fixed and you ask once, DFS. If edges keep arriving between questions, union-find.
? Can it give me the path between two items?
No. The parent pointers are bookkeeping and aren't the edges you added. Use a search for paths.
? Why halving and not full compression?
Both reach the same bound. Halving is one loop with no second pass or recursion.
@end

@card What two things does union-find do? :: find returns a group's leader, union merges two groups. Connected means same leader.
@card In union, which pointers may you change? :: Only a leader's. Point the smaller group's leader at the larger group's leader.
@card Why are union-by-size trees at most log₂ n deep? :: An item moves deeper only when its group at least doubles.
@card What can't union-find do? :: Remove edges, or follow direction. For known removals, process them backwards as additions.
