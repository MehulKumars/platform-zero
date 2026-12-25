---
title: The closest stops
pattern: Heap
level: 1
core: yes
lesson: dsa/heaps
sig: closest(stops:int[][], k:int)->int[][]
time: O(n log k)
space: O(k)
decoys: O(n²), O(n · k), O(k log n)
limits: up to 15,000 stops; 1 ≤ k ≤ number of stops
---
You stand at (0, 0). Return the `k` closest stops `[x, y]`, closest first. Distance is measured in a straight line. For equal distances, the smaller x comes first, then the smaller y. Two entries can have the same position, and each counts as its own stop. There is always at least one stop.
== cases
[[3, 3], [1, -1], [-2, 4]], 2 => [[1, -1], [3, 3]]
[[0, 1], [1, 0]], 2 => [[0, 1], [1, 0]]
[[5, 5]], 1 => [[5, 5]]
[[1, 1], [1, 1], [0, 2]], 2 => [[1, 1], [1, 1]]
[[0, -2], [-2, 0], [2, 0]], 2 => [[-2, 0], [0, -2]]
[[4, 4], [-1, 0], [3, -1], [0, 1]], 4 => [[-1, 0], [0, 1], [3, -1], [4, 4]]
== notes
[1, -1] has squared distance 2, [3, 3] has 18 and [-2, 4] has 20.
Both are 1 away, so the smaller x goes first.
There's only one stop.
== hint
If `k` is 3 and there are 10,000 stops, do you need to know the order of the other 9,997?
== hint
Keep only the best k seen so far. A new stop matters only if it beats the worst of those, so the one you must reach quickly is the worst.
== hint
Hold at most k stops in a heap with the farthest on top, comparing (squared distance, x, y). For each new stop, add it and throw out the top when there are more than k. Sort what's left.
== solution
import heapq

def closest(stops, k):
    return heapq.nsmallest(k, stops, key=lambda p: (p[0] ** 2 + p[1] ** 2, p[0], p[1]))
== brute
def closest(stops, k): return sorted(stops, key=lambda p: ((p[0] * p[0] + p[1] * p[1]) ** 0.5, p))[:k]
== gen
def gen(rng, n): return [[[rng.randint(-3, 3), rng.randint(-3, 3)] for _ in range(n)], rng.randint(1, n)]
def big(rng): return [[[rng.randint(-1000, 1000), rng.randint(-1000, 1000)] for _ in range(15000)], 7500]
== approach
Most people sort all the stops by distance and take the first k. That also puts thousands of far stops in order among themselves, and then throws that work away.

The observation: while reading the stops one by one, a stop that isn't among the k best **so far** can never be among the k best at the end. More stops only push it further down. So you never need more than k of them in memory.

What you need from those k is the **worst**, because that's the one a newcomer has to beat. A heap gives it to you: it keeps the largest (or smallest) item on top and adds or removes in O(log k).

1. Describe each stop by `(x² + y², x, y)`. Comparing these follows the tie rule. The square root is unnecessary, since a larger square means a larger distance.
2. Push the first k into a heap with the farthest on top.
3. For each later stop, if it's closer than the top, replace the top with it.
4. Sort the k survivors, closest first.

`heapq.nsmallest(k, stops, key=...)` in the solution does these steps for you. Each of n stops costs at most O(log k), giving O(n log k), plus O(k log k) for the final sort, which is no larger. Only k stops are kept, so O(k) space.
== pitfalls
- Using a min-heap of size k and popping its top. That throws away the **closest** stop. Python's `heapq` has the smallest on top, so store negated values to keep the farthest there.
- Ignoring ties. In `[[0, 1], [1, 0]]` both are 1 away, and `[0, 1]` must come first.
- Returning the heap as it lies. A heap only promises what's on top, so sort before returning.
- Using a set of positions. In `[[1, 1], [1, 1], [0, 2]]` with `k = 2`, both copies belong in the answer.
== follow
The order of the k stops no longer matters. Can you beat O(n log k)?
Yes: quickselect partitions the stops around a random pivot and only continues into the side that contains position k. That takes O(n) on average and O(n²) in the worst case. It needs all the stops at once, while the heap also works when they arrive one at a time.
== draw
stops = [[3, 3], [1, -1], [-2, 4], [5, 0], [0, 2], [1, 0]]
k = 3
key = lambda p: (p[0] ** 2 + p[1] ** 2, p[0], p[1])
dist = [key(p)[0] for p in stops]
names = [f"{x},{y}" for x, y in stops]
kept = []
def best():
    return array([f"{names[i]} ({dist[i]})" for i in sorted(kept, key=lambda i: key(stops[i]), reverse=True)], name="kept, farthest first", index=False)
show(4, array(names, name="stops"), array(dist, name="x² + y²"), vars(k=k), note="Each stop is measured by x² + y². We keep the 3 best so far, with the worst of them ready to be thrown out.")
for i, p in enumerate(stops):
    if len(kept) < k:
        kept.append(i)
        show(4, array(names, name="stops", hi=i, ok=kept[:-1]), best(), note=f"Fewer than 3 are kept, so {names[i]} goes in.")
        continue
    worst = max(kept, key=lambda j: key(stops[j]))
    wins = key(p) < key(stops[worst])
    show(4, array(names, name="stops", hi=i, ok=kept), best(), vars(new=dist[i], worst=dist[worst]), note=f"{names[i]} is at {dist[i]}. The farthest kept stop, {names[worst]}, is at {dist[worst]}.", ask=("Does the new stop get in?", ["yes", "no"] if wins else ["no", "yes"]) if i in (3, 4) else None)
    if wins:
        kept.remove(worst)
        kept.append(i)
        note = f"It's closer, so {names[worst]} leaves and {names[i]} takes its place."
    else:
        note = f"It's farther than all three, so it's gone for good."
    show(4, array(names, name="stops", ok=kept, dim=[j for j in range(i + 1) if j not in kept]), best(), note=note)
res = sorted(kept, key=lambda i: key(stops[i]))
show(4, array([names[i] for i in res], name="answer", ok=range(k)), note="Sort the three survivors, closest first.")
== slow
def closest(stops, k):
    left = [(p[0] * p[0] + p[1] * p[1], p[0], p[1]) for p in stops]
    out = []
    for _ in range(k):
        m = 0
        for i in range(len(left)):
            if left[i] < left[m]: m = i
        _, x, y = left.pop(m)
        out.append([x, y])
    return out
