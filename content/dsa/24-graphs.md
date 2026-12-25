---
title: Graphs and depth-first search
goal: Turn a situation into nodes and edges, and explore all of it.
min: 32
needs: dsa/recursion, dsa/stack, dsa/hashing
---
@predict py A museum's one-way doors are recorded as pairs. What does this print?
doors = [("hall", "maps"), ("maps", "coins"), ("shop", "hall")]
inside = {"hall"}
for here, there in doors:
    if here in inside:
        inside.add(there)
print(sorted(inside))
== options
['coins', 'hall', 'maps']
['coins', 'hall', 'maps', 'shop']
['hall', 'maps']
== output
['coins', 'hall', 'maps']
== why
The loop reads each door once. It worked here because the doors happened to be listed in walking order. Put `("maps", "coins")` first and the coin room is missed, because nobody was in the map room yet when that door was read. This lesson is about exploring connections in an order that can't miss anything.
@end

The museum is a **graph**: a set of things, and a set of links between them. The things are called **nodes** (or vertices) and the links are **edges**. Problems rarely use either word. They talk about rooms and doors, people and friendships, pages and links, or courses and prerequisites.

@rule The words for a graph
| Word | Meaning |
|---|---|
| directed edge | goes one way, from u to v |
| undirected edge | works both ways, like a friendship |
| weighted edge | carries a number, such as a length or a price |
| neighbour of u | a node you can reach from u by one edge |
| degree | how many edges touch a node. Directed graphs have in-degree and out-degree |
| path | a chain of edges, each starting where the last one ended |
| cycle | a path that ends where it began, using no edge twice |
| component | in an undirected graph, a largest set of nodes that can all reach each other |

V is the number of nodes and E the number of edges.
@end

## Storing the links

Your question while exploring is always "where can I go from here?". A list of pairs answers it badly, because you have to read every pair. An **adjacency list** stores, for each node, the list of its neighbours.

@walk py From 6 edges to an adjacency list
The edges are two-way paths between five huts.
== code
edges = [("A","B"), ("A","C"), ("B","C"), ("B","D"), ("C","D"), ("D","E")]
near = {name: [] for name in "ABCDE"}
for u, v in edges:
    near[u].append(v)
    near[v].append(u)
== step 2
| near = {A: [], B: [], C: [], D: [], E: []}
Make an empty list for **every** node first. A hut with no paths still has to exist.
== step 3 4 5
| near = {A: [B], B: [A], C: [], D: [], E: []}
The path A to B is walkable from both ends, so it's written twice.
== step 3 4 5
| near = {A: [B, C], B: [A], C: [A], D: [], E: []}
A to C goes into two lists the same way.
== step 3 4 5
| near = {A: [B, C], B: [A, C], C: [A, B], D: [], E: []}
| ask: Which lists change for the edge ("B","C")? :: B's and C's | only B's | A's, B's and C's
B and C now know about each other.
== step 3 4 5
| near = {A: [B, C], B: [A, C, D], C: [A, B, D], D: [B, C, E], E: [D]}
After all six, the lists hold 12 entries, two per edge. So the whole structure takes O(V + E) space.
@end

The other choice is an **adjacency matrix**, a V by V table where cell `[u][v]` says whether the edge exists. It answers "are u and v linked?" in O(1), but it takes O(V²) space and listing neighbours means reading a whole row. With 100,000 users who each have 200 friends, the list holds 20 million entries and the matrix 10 billion cells. Use the matrix only when V is small or most pairs are linked.

@fill py Build the neighbour lists for one-way roads, so that each town lists where you can drive to.
== code
def build(n, roads):
    out = [[] for _ in range(n)]
    for start, end in roads:
        out[[[start]]].append([[end]])
    return out

print(build(3, [(0, 1), (2, 1), (1, 0)]))
== output
[[1], [0], [1]]
== why
A one-way road is stored once, under the town it leaves. Town 2 can drive to town 1, and nothing in town 1's list leads back.
@end

## Exploring: depth-first search

Which nodes can you reach from a starting node? The museum loop suggests a slow method that does work: read all the edges again and again until a whole round adds nothing. A round costs O(E) and you may need V of them.

The waste is in re-reading. An edge can only teach you something at one moment: when the node it starts from is first reached. So when you reach a new node, look at its own neighbours, right then, and never again.

In code, that's a function that **marks** a node and then calls itself on each unmarked neighbour. It follows one route as far as it goes before trying the next, so it's called **depth-first search**, or DFS.

@viz Exploring from A
Watch the stack of waiting calls. F, G and H are not connected to A.
== code
def dfs(u):
    seen.add(u)
    for v in near[u]:
        if v not in seen:
            dfs(v)
== draw
at = {"A": (0, 1), "B": (1, 0), "C": (1, 2), "D": (2, 1), "E": (3, 1), "F": (4, 0), "G": (4, 2), "H": (3, 2)}
edges = [("A", "B"), ("A", "C"), ("B", "D"), ("C", "D"), ("D", "E"), ("F", "G")]
near = {k: [] for k in at}
for u, v in edges:
    near[u].append(v); near[v].append(u)
seen, path, used = [], [], []
def pic(hi=None):
    return graph(edges, nodes=list(at), at=at, ok=seen, hi=hi, seen=used)
def dfs(u):
    seen.append(u); path.append(u)
    show(2, pic(u), stack(path, "calls"), note=f"Mark {u} as seen. Its neighbours are {', '.join(near[u])}.", ask=("C's first neighbour is A, which is already marked. What does C do with it?", ["skip it", "call dfs on it again"]) if u == "C" else None)
    for v in near[u]:
        if v not in seen:
            used.append((u, v))
            dfs(v)
            show(3, pic(u), stack(path, "calls"), note=f"Back in {u}'s call, which carries on with its next neighbour.")
        elif len(path) > 1 and v != path[-2]:
            show(4, pic(u), stack(path, "calls"), note=f"{v} is already marked, so {u} leaves it alone. Without the mark, the calls would go round this loop until Python stopped them.")
    path.pop()
dfs("A")
show(None, pic(), note="A's call has returned. A, B, C, D and E were reached. F, G and H never appear, because no edge leads to them from the marked part.")
@end

Trees needed no marks: there's only one way into each node. In a graph two routes can meet, or a route can come back to its start, and the mark is what stops you doing a node twice or forever.

@why Why DFS misses nothing, and what it costs
Suppose some node z can be reached from the start but never got marked. Walk a path from the start to z and find the first unmarked node on it, y. The node before y, call it x, was marked. So `dfs(x)` ran, and it looked at every neighbour of x, including y. It would have marked y. So no such z exists.

Each node is marked once, so it gets one call. That call reads its neighbour list once. Added up, that is V calls and all the lists, which hold at most 2E entries: **O(V + E)**.
@end

One search from one start finds one component. To cover the **whole** graph, loop over all nodes and start a new search at each one that's still unmarked.

Python stops at about a thousand nested calls by default (this site allows 3,000), and a graph can easily be one long chain. For big inputs, keep your own list of nodes still to handle: pop one, then mark and push its unmarked neighbours.

@code py Walkie-talkie groups
`n` hikers are numbered 0 to n − 1. Each pair in `links` can hear each other, and messages can be passed on. Return the number of separate groups. There can be 20,000 hikers in one long line.
== starter
def groups(n, links):
    return 0
== solution
def groups(n, links):
    near = [[] for _ in range(n)]
    for a, b in links:
        near[a].append(b)
        near[b].append(a)
    seen = set()
    count = 0
    for start in range(n):
        if start in seen:
            continue
        count += 1
        seen.add(start)
        todo = [start]
        while todo:
            for other in near[todo.pop()]:
                if other not in seen:
                    seen.add(other)
                    todo.append(other)
    return count
== tests
check("two groups", groups(5, [[0, 1], [1, 2], [3, 4]]), 2)
check("loners count", groups(4, [[1, 2]]), 3)
check("a ring", groups(3, [[0, 1], [1, 2], [2, 0]]), 1)
check("nobody", groups(0, []), 0)
check("a link listed backwards", groups(3, [[2, 1], [1, 0]]), 1)
check("a very long line", groups(20000, [[i, i + 1] for i in range(19999)]), 1)
== wrong
def groups(n, links):
    near = [[] for _ in range(n)]
    for a, b in links:
        near[a].append(b)
    seen = set()
    count = 0
    for start in range(n):
        if start in seen:
            continue
        count += 1
        seen.add(start)
        todo = [start]
        while todo:
            for other in near[todo.pop()]:
                if other not in seen:
                    seen.add(other)
                    todo.append(other)
    return count
== wrong
def groups(n, links):
    near = [[] for _ in range(n)]
    for a, b in links:
        near[a].append(b)
        near[b].append(a)
    seen = set()
    def dfs(u):
        seen.add(u)
        for v in near[u]:
            if v not in seen:
                dfs(v)
    count = 0
    for start in range(n):
        if start not in seen:
            count += 1
            dfs(start)
    return count
== hint
Loop over every hiker. Each time you meet one who isn't marked, that's a new group, so explore all of it before moving on.
== hint
Store each link under both hikers. Use a list `todo` instead of recursion, or the long line runs out of call depth.
== why
The outer loop is what handles disconnected parts. The explicit list does the job of the call stack and has no depth limit.
@end

## Grids are graphs too

In a grid of rooms or land, each cell is a node and it has edges to the cells above, below, left and right. You don't build an adjacency list. You work out the neighbours when you need them and skip those that fall off the grid or are walls. Such edges are called **implicit**.

@code py Rooms on a floor plan
`plan` is a list of equal-length strings, `#` for wall and `.` for floor. Floor cells that touch side by side are one room. Return `[number_of_rooms, size_of_the_largest]`, with size 0 if there are none.
== starter
def rooms(plan):
    return [0, 0]
== solution
def rooms(plan):
    seen = set()
    count = largest = 0
    for r in range(len(plan)):
        for c in range(len(plan[0])):
            if plan[r][c] == "#" or (r, c) in seen:
                continue
            count += 1
            seen.add((r, c))
            todo = [(r, c)]
            size = 0
            while todo:
                y, x = todo.pop()
                size += 1
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= ny < len(plan) and 0 <= nx < len(plan[0]) and plan[ny][nx] == "." and (ny, nx) not in seen:
                        seen.add((ny, nx))
                        todo.append((ny, nx))
            largest = max(largest, size)
    return [count, largest]
== tests
check("three rooms", rooms(["..#.", "..#.", "###."]), [2, 4])
check("corners don't touch", rooms([".#", "#."]), [2, 1])
check("all wall", rooms(["##"]), [0, 0])
check("a winding room", rooms(["...", "##.", "..."]), [1, 7])
check("one huge hall", rooms(["." * 80] * 80), [1, 6400])
== wrong
def rooms(plan):
    seen = set()
    count = largest = 0
    for r in range(len(plan)):
        for c in range(len(plan[0])):
            if plan[r][c] == "#" or (r, c) in seen:
                continue
            count += 1
            seen.add((r, c))
            todo = [(r, c)]
            size = 0
            while todo:
                y, x = todo.pop()
                size += 1
                for ny, nx in ((y + 1, x), (y, x + 1)):
                    if ny < len(plan) and nx < len(plan[0]) and plan[ny][nx] == "." and (ny, nx) not in seen:
                        seen.add((ny, nx))
                        todo.append((ny, nx))
            largest = max(largest, size)
    return [count, largest]
== hint
It's the hikers problem again. A node is a `(row, column)` pair.
== hint
Count how many cells you pop while exploring one room. Check the bounds before you read `plan[ny][nx]`, because Python accepts `-1` as an index.
== why
Every floor cell is pushed once and has four neighbours to check, so the time is proportional to rows times columns. Looking only down and right misses rooms that bend back.
@end

## Finding the graph in a story

Before any code, answer two questions. What is a **node**: what do you need to know to describe one situation? What is an **edge**: what does one move change?

@quiz A lock has 3 wheels with digits 0 to 9. One move turns one wheel by one step, and 9 and 0 are one step apart. You want to know whether 427 can be reached from 000 while avoiding some forbidden codes. What is a node?
- One wheel position, so 10 nodes | A single digit doesn't say what the other wheels show, so you couldn't tell whether a move lands on a forbidden code.
+ A whole 3-digit code, so 1,000 nodes | Yes. Each node has 6 neighbours (3 wheels, up or down), and forbidden codes are nodes you never enter.
- A move, such as "turn wheel 2 up" | Moves are the edges. The same move from two different codes leads to two different places.
@end

## Finding a cycle

In an **undirected** graph, DFS finds a cycle when it meets a marked neighbour that it didn't just come from. The edge you arrived by always leads to a marked node, so it must not count.

@spot py This reports a cycle for two rooms joined by a single door. Which line is to blame?
== code
def has_cycle(u, parent):
    seen.add(u)
    for v in near[u]:
        if v not in seen:  ~~ an unmarked neighbour is explored, which is right
            if has_cycle(v, u):  ~~ it passes u on as the parent, so the child knows where it came from
                return True
        else:  #!!
            return True
    return False
== why
From room 0 you go to room 1. Room 1's list contains room 0, which is marked, but that's the same door seen from the other side. The line should be `elif v != parent:`. If two rooms can have **two** doors between them, that is a real cycle, so remember the number of the edge you used instead of the parent node.
@end

In a **directed** graph, one set of marks isn't enough. Meeting a marked node may only mean that two routes lead to the same place. You need to know whether that node is still **on the current path**, so each node gets one of three colours: white (not reached), grey (its call is still running) and black (finished).

@rule Cycle test in a directed graph
1. Every node starts white.
2. On entering a node, colour it grey.
3. For each neighbour: grey means there is a cycle. White means explore it. Black means do nothing.
4. When all neighbours are done, colour the node black.
5. Start a search from every node that's still white.
@end

@viz Three colours on a course chart
An arrow u → v means u leads to v. Each node's colour is written under it.
== draw
at = {"A": (1, 0), "B": (0, 1), "C": (2, 1), "D": (1, 2), "E": (3, 2)}
near = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": [], "E": ["A"]}
edges = [(u, v) for u in near for v in near[u]]
colour = {u: "white" for u in near}
def pic(path=None, bad=None):
    return graph(edges, at=at, directed=True, hi=[u for u in colour if colour[u] == "grey"], ok=[u for u in colour if colour[u] == "black"], sub=colour, path=path, bad=bad)
def dfs(u):
    colour[u] = "grey"
    show(None, pic(), note=f"Enter {u} and colour it grey: its call is running.", ask=("C's first edge leads to D, which is black. Is that a cycle?", ["no", "yes"]) if u == "C" else ("E has an edge back to A, which is still grey. Is that a cycle?", ["yes", "no"]) if u == "E" else None)
    for v in near[u]:
        if colour[v] == "grey":
            show(None, pic(path=[("A", "C"), ("C", "E"), ("E", "A")]), note=f"{u} has an edge to {v}, which is grey. {v} is on the current path, so the path from {v} to {u} plus this edge is a cycle.")
            return True
        if colour[v] == "black":
            show(None, pic(path=[(u, v)]), note=f"{v} is black. It was finished earlier, by way of B. Two routes reach {v}, and that's not a cycle.")
        elif dfs(v):
            return True
    colour[u] = "black"
    show(None, pic(), note=f"All of {u}'s neighbours are done, so {u} turns black.")
    return False
dfs("A")
@end

@why Why a grey neighbour means exactly "cycle"
Grey nodes are the calls waiting on the stack, so they form a path from the start down to where you are. An edge back to one of them closes a loop.

The other direction: suppose a cycle exists, and let w be the first of its nodes to turn grey. All the others are still white and can be reached from w around the cycle, so the search reaches them before w turns black. That includes the node just before w, whose edge to w then finds it grey.
@end

@code py Can every course be taken?
Courses are 0 to n − 1. A pair `[a, b]` means course b must be passed before course a. Return `True` if some order lets you pass all of them.
== starter
def can_finish(n, needs):
    return True
== solution
def can_finish(n, needs):
    then = [[] for _ in range(n)]
    for a, b in needs:
        then[b].append(a)
    colour = [0] * n   # 0 white, 1 grey, 2 black
    def dfs(u):
        colour[u] = 1
        for v in then[u]:
            if colour[v] == 1:
                return False
            if colour[v] == 0 and not dfs(v):
                return False
        colour[u] = 2
        return True
    return all(colour[u] == 2 or dfs(u) for u in range(n))
== tests
check("a chain", can_finish(3, [[1, 0], [2, 1]]), True)
check("two courses need each other", can_finish(2, [[0, 1], [1, 0]]), False)
check("two routes to one course", can_finish(4, [[1, 0], [2, 0], [3, 1], [3, 2]]), True)
check("loop away from course 0", can_finish(5, [[1, 0], [3, 2], [4, 3], [2, 4]]), False)
check("needs itself", can_finish(1, [[0, 0]]), False)
check("no rules", can_finish(3, []), True)
== wrong
def can_finish(n, needs):
    then = [[] for _ in range(n)]
    for a, b in needs:
        then[b].append(a)
    seen = set()
    def dfs(u):
        seen.add(u)
        for v in then[u]:
            if v in seen or not dfs(v):
                return False
        return True
    return all(u in seen or dfs(u) for u in range(n))
== wrong
def can_finish(n, needs):
    then = [[] for _ in range(n)]
    for a, b in needs:
        then[b].append(a)
    colour = [0] * n
    def dfs(u):
        colour[u] = 1
        for v in then[u]:
            if colour[v] == 1 or (colour[v] == 0 and not dfs(v)):
                return False
        colour[u] = 2
        return True
    return dfs(0) if n else True
== hint
Draw the edge from b to a: passing b opens a. The question is whether that directed graph has a cycle.
== hint
Three states per course. A grey neighbour means failure, a black one can be ignored, and every white course needs a search started from it.
== why
One set of marks calls the "two routes" case a cycle. O(V + E), as for any DFS.
@end

## Two colours

A graph is **bipartite** if its nodes can be split into two sides so that every edge crosses from one side to the other. To test it, give the start side 0, each neighbour side 1, their neighbours side 0, and so on. There's never a choice: once one node of a component is placed, every other node's side is forced. So if you find an edge with both ends on the same side, no other splitting could have worked either.

@code py Two teams
Players are 0 to n − 1. Each pair in `rivals` must be on different teams. Return a list giving each player's team, 0 or 1, or `[]` if it can't be done.
== starter
def teams(n, rivals):
    return []
== solution
def teams(n, rivals):
    near = [[] for _ in range(n)]
    for a, b in rivals:
        near[a].append(b)
        near[b].append(a)
    side = [None] * n
    for start in range(n):
        if side[start] is not None:
            continue
        side[start] = 0
        todo = [start]
        while todo:
            u = todo.pop()
            for v in near[u]:
                if side[v] is None:
                    side[v] = 1 - side[u]
                    todo.append(v)
                elif side[v] == side[u]:
                    return []
    return side
== tests
def fair(n, rivals):
    t = teams(n, rivals)
    return len(t) == n and all(x in (0, 1) for x in t) and all(t[a] != t[b] for a, b in rivals)
check("a line of rivals", fair(4, [[0, 1], [1, 2], [2, 3]]), True)
check("a ring of four", fair(4, [[0, 1], [1, 2], [2, 3], [3, 0]]), True)
check("three who all clash", teams(3, [[0, 1], [1, 2], [2, 0]]), [])
check("trouble in a second group", teams(5, [[0, 1], [2, 3], [3, 4], [4, 2]]), [])
check("no rivals at all", fair(3, []), True)
== wrong
def teams(n, rivals):
    near = [[] for _ in range(n)]
    for a, b in rivals:
        near[a].append(b)
        near[b].append(a)
    side = [0] * n
    seen = {0}
    todo = [0]
    while todo:
        u = todo.pop()
        for v in near[u]:
            if v not in seen:
                seen.add(v)
                side[v] = 1 - side[u]
                todo.append(v)
            elif side[v] == side[u]:
                return []
    return side
== hint
This is the same exploring loop, with a side stored where the mark used to be. `None` means unmarked.
== hint
A neighbour with no side gets `1 - side[u]`. A neighbour with the same side as `u` means you return `[]`. Start from every player who has no side yet.
== why
A group with an odd ring, such as three mutual rivals, can't be split. One search from player 0 never looks at the other groups.
@end

## Copying a graph

To copy linked objects, keep a dictionary from each old node to its new one. It's the visited mark and the answer in one. If a node is in it, hand back the copy. Otherwise make the copy, **store it first**, then copy the neighbours.

@predict py
class Spot:
    def __init__(self, name):
        self.name = name
        self.near = []

def copy(node, made):
    if node in made:
        return made[node]
    made[node] = Spot(node.name)
    made[node].near = [copy(v, made) for v in node.near]
    return made[node]

a, b = Spot("a"), Spot("b")
a.near, b.near = [b], [a]
x = copy(a, {})
print(x is a, x.near[0].near[0] is x, x.near[0] is b)
== output
False True False
== why
`x` is a new object. Its neighbour's neighbour is `x` again, because when the copy of `b` asked for a copy of `a`, the dictionary already had one. If `made[node]` were stored after the neighbours, the two calls would chase each other forever.
@end

## Turning the question round

"Which nodes can reach the exit?" sounds like one search per node. Instead, reverse every edge and search **once**, starting at the exit. A node reaches the exit along the edges exactly when the exit reaches it along the reversed ones.

@code py Fields that drain both ways
`land` is a grid of heights. Water on a field can move to a side neighbour that is the same height or lower. A river runs along the top and left edges, and the sea along the bottom and right edges. Return, sorted, every `[row, col]` whose water can end up in the river **and** in the sea.
== starter
def both(land):
    return []
== solution
def both(land):
    rows, cols = len(land), len(land[0])
    def climb(starts):
        seen = set(starts)
        todo = list(seen)
        while todo:
            r, c = todo.pop()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols and (nr, nc) not in seen and land[nr][nc] >= land[r][c]:
                    seen.add((nr, nc))
                    todo.append((nr, nc))
        return seen
    river = climb([(0, c) for c in range(cols)] + [(r, 0) for r in range(rows)])
    sea = climb([(rows - 1, c) for c in range(cols)] + [(r, cols - 1) for r in range(rows)])
    return sorted([r, c] for r, c in river & sea)
== tests
check("a slope", both([[3, 2], [2, 1]]), [[0, 0], [0, 1], [1, 0]])
check("a peak in the middle", both([[1, 1, 1], [1, 9, 1], [1, 1, 1]]), [[r, c] for r in range(3) for c in range(3)])
check("a hollow keeps its water", [1, 1] in both([[5, 5, 5], [5, 1, 5], [5, 5, 5]]), False)
check("one field", both([[7]]), [[0, 0]])
check("flat land", len(both([[4] * 60 for _ in range(60)])), 3600)
== wrong
def both(land):
    rows, cols = len(land), len(land[0])
    def climb(starts):
        seen = set(starts)
        todo = list(seen)
        while todo:
            r, c = todo.pop()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols and (nr, nc) not in seen and land[nr][nc] <= land[r][c]:
                    seen.add((nr, nc))
                    todo.append((nr, nc))
        return seen
    river = climb([(0, c) for c in range(cols)] + [(r, 0) for r in range(rows)])
    sea = climb([(rows - 1, c) for c in range(cols)] + [(r, cols - 1) for r in range(rows)])
    return sorted([r, c] for r, c in river & sea)
== hint
Searching downhill from every field repeats the same work. Which fields touch the river without moving at all?
== hint
Start a search from all river-side fields together, and step only to neighbours that are **as high or higher**: that is water's path backwards. Do the same for the sea and keep the fields in both sets.
== why
One search per field costs O((rows × cols)²). Two searches from the edges cost O(rows × cols). Putting many starting nodes on the list at once is fine: the marks work the same way.
@end

@ask
? Recursion or my own list?
Recursion is shorter and gives you the "finished" moment that the three colours need. Your own list has no depth limit. Use recursion when the depth is surely in the hundreds, and a list when a chain could be thousands long.
? Does popping from my own list visit in the same order as recursion?
No. It marks all neighbours before going deeper. Components and two-colouring don't care. The grey and black test does, because it relies on the stack being the current path.
? How do I do three colours without recursion?
Keep `(node, iterator over its neighbours)` pairs on your list. Look at the top pair, take its next neighbour and push it if white. When the iterator is used up, colour the node black and pop it.
@end

@card What two questions turn a story into a graph? :: What is a node (everything needed to describe one situation), and what is an edge (one move).
@card Why does DFS on a graph need marks when a tree traversal doesn't? :: A graph can have several routes to a node, and cycles. Without marks you repeat work or loop forever.
@card How do you detect a cycle in a directed graph? :: Three colours. An edge to a grey node, one still on the current path, closes a cycle.
@card "Which nodes can reach the exit?" What do you do? :: Reverse the edges and search once, starting from the exit.
