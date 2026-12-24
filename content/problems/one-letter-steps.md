---
title: One letter at a time
pattern: Graphs
level: 3
core: no
lesson: dsa/graphs
sig: ladder(start:str, end:str, words:str[])->int
time: O(n · L²)
space: O(n · L)
decoys: O(n² · L), O(26ⁿ), O(n log n)
limits: up to 500 words of equal length L ≤ 6
---
Change one letter at a time, and every word on the way (including the last) must be in `words`. Return the number of words on the shortest route, counting both ends, or 0 if there's none.
== cases
"hit", "cog", ["hot", "dot", "dog", "cog", "lot"] => 5
"hit", "cog", ["hot"] => 0
"a", "c", ["b", "c"] => 2
== notes
hit, hot, dot, dog, cog
== hint
Words are nodes. Two are neighbours if they differ in one letter. Shortest route means…
== hint
Finding neighbours quickly: "h*t" is a shared pattern of "hot" and "hit". Group words by such patterns.
== solution
from collections import defaultdict, deque

def ladder(start, end, words):
    if end not in words:
        return 0
    groups = defaultdict(list)
    for w in words:
        for i in range(len(w)):
            groups[w[:i] + "*" + w[i + 1:]].append(w)
    queue = deque([(start, 1)])
    seen = {start}
    while queue:
        w, steps = queue.popleft()
        if w == end:
            return steps
        for i in range(len(w)):
            for other in groups[w[:i] + "*" + w[i + 1:]]:
                if other not in seen:
                    seen.add(other)
                    queue.append((other, steps + 1))
    return 0
== brute
def ladder(start, end, words):
    d = {start: 1}; ch = True
    while ch:
        ch = False
        for a in list(d):
            for w in words:
                if sum(x != y for x, y in zip(a, w)) == 1 and d.get(w, 10**9) > d[a] + 1: d[w] = d[a] + 1; ch = True
    return d.get(end, 0)
== gen
def gen(rng, n):
    while True:
        ws = sorted({"".join(rng.choice("abc") for _ in range(3)) for _ in range(n + 3)}); a, b = "".join(rng.choice("abc") for _ in range(3)), rng.choice(ws)
        if a != b: return [a, b, ws]
== approach
A graph in disguise. BFS gives the shortest route. Grouping by pattern avoids comparing every word with every other.
== pitfalls
The start doesn't have to be in the list, but the end does. Count words, not steps.
== follow
Make it faster for huge lists.
Search from both ends at once and stop when they meet.
