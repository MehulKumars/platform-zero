---
title: Reach the hut
pattern: Graphs
level: 1
core: yes
lesson: dsa/graphs
sig: can_reach(huts:int, paths:int[][], start:int, goal:int)->bool
time: O(V + E)
space: O(V + E)
decoys: O(V · E), O(V²), O(E log V)
limits: up to 20,000 huts and 20,000 paths; a recursive search would be too deep
---
A hiking map numbers its mountain huts from `0` to `huts - 1`. Each entry `[a, b]` in `paths` is a trail between huts `a` and `b` that can be walked both ways. Can a hiker get from hut `start` to hut `goal` using any number of trails? Standing at the goal already counts, even with no trails at all.
== cases
4, [[0, 1], [1, 2]], 0, 2 => true
4, [[0, 1], [2, 3]], 0, 3 => false
1, [], 0, 0 => true
2, [], 0, 1 => false
3, [[2, 1], [1, 0]], 0, 2 => true
5, [[0, 1], [1, 2], [2, 0], [3, 4]], 2, 3 => false
5, [[0, 1], [0, 2], [0, 3], [2, 4]], 0, 4 => true
3, [[1, 1], [0, 2]], 1, 0 => false
== notes
Walk 0 to 1 to 2.
The two trails don't touch each other.
You're already there.
== hint
From the start hut, which huts can you get to in one trail, and what can you do from each of those?
== hint
Each hut only needs to be explored once. Remember which ones you've already seen, or a loop of trails will keep you going forever.
== hint
Build a list of neighbours for every hut. Keep a set of seen huts and a pile of huts still to explore, and stop when you meet the goal or the pile is empty.
== solution
def can_reach(huts, paths, start, goal):
    nearby = [[] for _ in range(huts)]
    for a, b in paths:
        nearby[a].append(b)
        nearby[b].append(a)
    seen = {start}
    stack = [start]
    while stack:
        hut = stack.pop()
        if hut == goal:
            return True
        for other in nearby[hut]:
            if other not in seen:
                seen.add(other)
                stack.append(other)
    return False
== brute
def can_reach(huts, paths, start, goal):
    g = list(range(huts))
    for _ in range(huts):
        for a, b in paths:
            g[a] = g[b] = min(g[a], g[b])
    return g[start] == g[goal]
== gen
def gen(rng, n):
    huts = rng.randint(1, 7)
    return [huts, [[rng.randrange(huts), rng.randrange(huts)] for _ in range(rng.randint(0, 7))], rng.randrange(huts), rng.randrange(huts)]
def big(rng):
    return [20000, [[i, i + 1] for i in range(19998, -1, -1)], 0, 19999]
== slow
def can_reach(huts, paths, start, goal):
    seen = {start}
    changed = True
    while changed:
        changed = False
        for a, b in paths:
            if (a in seen) != (b in seen):
                seen.add(a)
                seen.add(b)
                changed = True
    return goal in seen
== wrong
def can_reach(huts, paths, start, goal):
    seen = {start}
    for a, b in paths:
        if a in seen: seen.add(b)
        if b in seen: seen.add(a)
    return goal in seen
== wrong
def can_reach(huts, paths, start, goal):
    nearby = [[] for _ in range(huts)]
    for a, b in paths: nearby[a].append(b)
    seen, stack = {start}, [start]
    while stack:
        for o in nearby[stack.pop()]:
            if o not in seen:
                seen.add(o); stack.append(o)
    return goal in seen
== approach
A common first try keeps a set of reachable huts and reads the whole trail list: if one end of a trail is in the set, add the other. One reading isn't enough, because a trail listed early may only become useful later. So it reads the list again until nothing changes, and each time it rechecks every trail it has already used. A long chain listed backwards needs one full reading per hut.

The wasted work comes from asking every trail about new huts, when only the trails touching a newly reached hut can lead anywhere new. So file the trails by hut first.

1. For each hut, list its neighbours. A trail goes into both lists.
2. Put the start in a set of seen huts and on a stack of huts to explore.
3. Take a hut off the stack. If it's the goal, answer yes.
4. Add each unseen neighbour to both.
5. If the stack empties, answer no.

This is **depth first search**. It finds everything reachable, since every seen hut gets explored. Each hut goes on the stack at most once and each trail is looked at twice, so O(V + E) time and space, with V huts and E trails.
== pitfalls
Adding each trail in one direction only. In `[[2, 1], [1, 0]]` you can't leave hut 0.
Reading the trail list once. That same input needs the second trail before the first.
No seen set. The loop 0, 1, 2, 0 is walked forever.
Recursion on a chain of 20,000 huts goes past Python's limit. Use your own stack.
Forgetting that `start == goal` is already a yes, even when the hut has no trails.
== follow
You're asked about thousands of different pairs of huts on the same map. What do you do?
Do the work once. Run a search from every hut not yet labelled and give all huts it reaches the same group number, O(V + E) in total. After that each question is one comparison. If new trails keep being added between questions, use union-find instead.
== draw
paths = [[0, 1], [0, 2], [1, 3], [2, 3], [4, 5]]; start, goal = 0, 5
at = {0: (0, 1), 1: (1, 0), 2: (1, 2), 3: (2, 1), 4: (3, 0), 5: (3, 2)}
nearby = [[] for _ in range(6)]
for a, b in paths: nearby[a].append(b); nearby[b].append(a)
seen = {start}; st = [start]; done = []
def pic(hi=None): return graph(paths, nodes=range(6), at=at, hi=hi, ok=done)
def lists(): return table({i: str(v) for i, v in enumerate(nearby)}, name="neighbours")
show(5, pic(), lists(), note="Every trail is filed under both of its huts. The question: can you get from hut 0 to hut 5?")
show(7, pic(start), stack(st, name="to explore"), vars(seen=sorted(seen)), note="The start is seen, and waits to be explored.")
while st:
    hut = st.pop()
    show(10, pic(hut), stack(st, name="to explore"), vars(hut=hut, seen=sorted(seen)), note=f"Take hut {hut} off the stack. It isn't the goal, so look at its neighbours {nearby[hut]}.")
    new = [o for o in nearby[hut] if o not in seen]
    for o in new: seen.add(o); st.append(o)
    done.append(hut)
    show(15, pic(new), stack(st, name="to explore"), vars(seen=sorted(seen)), note=(f"New: {', '.join(map(str, new))}. Mark them seen now, so they can't be added twice." if new else "All its neighbours have been seen already, so nothing is added. That's what stops the loop 0, 1, 3, 2."))
    if len(done) == 1:
        show(9, pic(), stack(st, name="to explore"), note="The stack gives back the hut added last first.", ask=("Which hut is explored next?", [str(st[-1])] + [str(x) for x in st[:-1]]))
show(16, pic(), vars(seen=sorted(seen), result=False), note="Nothing left to explore, and 5 was never seen. No trail connects huts 4 and 5 to the rest, so the answer is false.")
