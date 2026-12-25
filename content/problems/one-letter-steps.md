---
title: One letter at a time
pattern: Breadth-first search
level: 3
core: yes
lesson: dsa/bfs
sig: ladder(start:str, end:str, words:str[])->int
time: O(n · L²)
space: O(n · L)
decoys: O(n² · L), O(26ⁿ), O(n log n)
limits: up to 5,000 different words; every word, start and end has the same length L, 1 to 6, in lowercase letters
---
In a word game you turn `start` into `end` by changing one letter at a time. Each word you make, including `end`, must be in the list `words`. `start` doesn't have to be.

Return the number of words on the shortest route, counting both `start` and `end`. Return 0 if there's no route, or if `end` isn't in the list. If `start` equals `end` and it's in the list, return 1.
== cases
"cat", "dog", ["cot", "cog", "dog", "bat"] => 4
"cat", "dog", ["cot", "cog"] => 0
"warm", "cold", ["worm", "ward", "card", "cord", "cold"] => 5
"a", "c", ["b", "c"] => 2
"sun", "sun", ["sun"] => 1
"sun", "sun", ["fun"] => 0
"abc", "xyz", ["xyz", "abz"] => 0
"pig", "sty", ["pit", "sit", "sat", "say", "sty", "pin"] => 6
"ab", "cd", [] => 0
== notes
cat, cot, cog, dog is four words.
The target itself isn't an allowed word.
warm, ward, card, cord, cold.
== hint
Which words can you reach from `start` with one change, and which with two?
== hint
Words are nodes, joined when they differ in one letter. Two such words look the same once you blank that letter: "cat" and "cot" both become "c*t".
== hint
Group the words by each blanked pattern. Then run breadth-first search from `start`, keeping the length of the route and a set of words already queued.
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
    if end not in words: return 0
    d = {start: 1}; ch = True
    while ch:
        ch = False
        for a in list(d):
            for w in words:
                if sum(x != y for x, y in zip(a, w)) == 1 and d.get(w, 10**9) > d[a] + 1: d[w] = d[a] + 1; ch = True
    return d.get(end, 0)
== gen
def gen(rng, n):
    word = lambda: "".join(rng.choice("abc") for _ in range(3))
    ws = sorted({word() for _ in range(n + 4)})
    return [word(), rng.choice(ws) if rng.random() < 0.85 else word(), ws]

def big(rng):
    pool = set()
    while len(pool) < 4999:
        pool.add("".join(rng.choice("abcdefghij") for _ in range(4)))
    ws = sorted(pool)
    return ["aaaa", "zzzz", ws + ["zzzz"]]
== slow
from collections import deque

def ladder(start, end, words):
    if end not in words:
        return 0
    queue = deque([(start, 1)])
    seen = {start}
    while queue:
        w, steps = queue.popleft()
        if w == end:
            return steps
        for other in words:
            if sum(a != b for a, b in zip(w, other)) == 1 and other not in seen:
                seen.add(other)
                queue.append((other, steps + 1))
    return 0
== approach
You want the fewest changes, and every change counts the same. That's a shortest path in a graph whose nodes are words, so breadth-first search fits.

The slow part is finding neighbours. The usual first version compares the current word with every word in the list, letter by letter. It does that for each word it visits, about n² · L comparisons, and nearly all pairs turn out not to be neighbours.

Two words differ in exactly one position precisely when blanking that position makes them identical. "cot" and "cog" both give "co*". So you can file words under their patterns once, and look neighbours up.

1. If `end` isn't in the list, return 0.
2. File each word under its L patterns.
3. Search from `start` with a count of 1.
4. For the word taken, build its L patterns and queue every unseen word filed there.

The first time `end` leaves the queue, the count is the smallest possible.

Each word makes L patterns of length L, so building and looking up costs O(n · L²). A group holds at most 26 different words, since they differ in one letter, which keeps the scanning small. Storing every word under L patterns takes O(n · L) entries.
== pitfalls
Returning the number of changes instead of the number of words is off by one: `"a", "c", ["b", "c"]` is 2.
Requiring `start` to be in the list makes `"cat", "dog", ["cot", "cog", "dog"]` fail, when the answer is 4.
Skipping the check on `end` gives 1 for `"sun", "sun", ["fun"]`, when the answer is 0.
A depth-first search finds some route, not the shortest one.
== follow
The list is huge and the route is long. How do you search less?
Search from `start` and from `end` at once, each time growing whichever frontier is smaller, and stop when a word appears in both. Two searches of half the depth usually touch far fewer words than one of full depth.
== follow
Return the words on the route.
Record for each queued word the word it was reached from. When you take `end`, follow those links back to `start` and reverse them.
== draw
start, end = "cat", "dog"
words = ["cot", "cog", "dog", "bat", "bot"]
at = {"cat": (0, 1), "bat": (1, 0), "cot": (1.2, 1.4), "bot": (2.4, 0), "cog": (2.6, 1.4), "dog": (3.9, 1.4)}
nodes = [start] + words
edges = [(a, b) for i, a in enumerate(nodes) for b in nodes[i + 1:] if sum(x != y for x, y in zip(a, b)) == 1]
groups = {}
for w in words:
    for i in range(len(w)):
        groups.setdefault(w[:i] + "*" + w[i + 1:], []).append(w)
q = [(start, 1)]
seen = {start: 1}
def pic(hi=None, path=None, patterns=None):
    parts = [graph(edges, nodes=nodes, at=at, hi=hi, ok=[w for w in seen if w != hi], path=path, sub=seen), queue([f"{w} ({s})" for w, s in q], "queue: word (count)")]
    if patterns:
        parts.append(table(patterns, name="patterns looked up"))
    return parts
show(9, *pic(), note="Lines join words one letter apart. The program never draws these lines: it finds them through patterns such as c\\*t.")
show(11, *pic(hi=start), note="The search starts at cat with count 1, because the count is of words on the route.")
while q:
    w, steps = q.pop(0)
    if w == end:
        show(15, *pic(hi=w), note=f"dog leaves the queue with count {steps}. Words leave in order of count, so this route is the shortest.")
        break
    looked, new = {}, []
    for i in range(len(w)):
        p = w[:i] + "*" + w[i + 1:]
        looked[p] = ", ".join(groups.get(p, [])) or "none"
        for o in groups.get(p, []):
            if o not in seen:
                seen[o] = steps + 1
                q.append((o, steps + 1))
                new.append(o)
    extra = {"ask": ("Which words will cat add?", ["bat and cot", "cot and cog"])} if w == start else {}
    if extra:
        show(16, *pic(hi=w, patterns={w[:i] + "*" + w[i + 1:]: "?" for i in range(3)}), note="Take cat and blank each letter in turn to get its three patterns.", **extra)
    show(20 if new else 18, *pic(hi=w, patterns=looked, path=[(w, o) for o in new]), note=(f"The patterns of {w} hold the unseen words {', '.join(new)}. They are one change further, so they get count {steps + 1}." if new else f"Every word filed under the patterns of {w} has been seen already, by a route at least as short."))
