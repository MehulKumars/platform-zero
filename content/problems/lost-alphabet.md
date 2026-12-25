---
title: The lost alphabet
pattern: Topological order
level: 3
core: no
lesson: dsa/ordering-routes
sig: letters(words:str[])->str
time: O(total letters)
space: O(1)
decoys: O(n² · L), O(n log n · L), O(26!)
limits: up to 10,000 words of 1 to 10 lowercase letters a to z
---
You find a glossary of an invented language. It uses our letters a to z in a different order, and its words are sorted by that order, the usual way: the first differing letter decides, and a word comes before any longer word that starts with it.

Return a string of all the letters that appear, in the language's order. If several orders fit, return the one that comes first in ordinary alphabetical order. Return "" if no order fits, or if the glossary is empty. A word may be listed twice in a row.
== cases
["ba", "bc", "ac"] => "bac"
["xy", "x"] => ""
["z", "x", "z"] => ""
[] => ""
["cab"] => "abc"
["d", "d"] => "d"
["t", "ta", "a"] => "ta"
["ca", "cb", "a", "b"] => "cab"
["b", "a", "b"] => ""
["ab", "abc"] => "abc"
["c", "b", "a"] => "cba"
["za", "zb", "ya", "yb"] => "abzy"
== notes
"ba" before "bc" puts a before c. "bc" before "ac" puts b before a.
A longer word can't come before its own beginning.
z comes before x and x before z, which is impossible.
== hint
"ba" is listed before "bc". Which of their letters does that tell you something about?
== hint
Only neighbouring words matter, and each pair gives at most one fact: the letters at their first difference. Those facts are rules of the form "this letter before that one".
== hint
Store the facts as edges between letters, then take letters that nothing must precede, lowest first, with a heap. Also catch a longer word placed before its own prefix.
== solution
import heapq

def letters(words):
    after = {ch: set() for word in words for ch in word}
    for first, second in zip(words, words[1:]):
        for a, b in zip(first, second):
            if a != b:
                after[a].add(b)
                break
        else:
            if len(first) > len(second):
                return ""
    waiting = {ch: 0 for ch in after}
    for ch in after:
        for later in after[ch]:
            waiting[later] += 1
    ready = [ch for ch in after if waiting[ch] == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        ch = heapq.heappop(ready)
        order.append(ch)
        for later in after[ch]:
            waiting[later] -= 1
            if waiting[later] == 0:
                heapq.heappush(ready, later)
    return "".join(order) if len(order) == len(after) else ""
== brute
def letters(words):
    from itertools import permutations
    used = sorted(set("".join(words)))
    if not used: return ""
    for p in permutations(used):
        rank = {c: i for i, c in enumerate(p)}
        keys = [[rank[c] for c in w] for w in words]
        if all(x <= y for x, y in zip(keys, keys[1:])): return "".join(p)
    return ""
== gen
def gen(rng, n):
    abc = list("abcde")
    rng.shuffle(abc)
    words = ["".join(rng.choice(abc) for _ in range(rng.randint(1, 3))) for _ in range(1 + n % 6)]
    if rng.random() < 0.8:
        words.sort(key=lambda w: [abc.index(c) for c in w])
    return [words]

def big(rng):
    abc = "qwertyuiopasdfghjklzxcvbnm"
    words = ["".join(rng.choice(abc) for _ in range(6)) for _ in range(8000)]
    words.sort(key=lambda w: [abc.index(c) for c in w])
    return [words]
== slow
import heapq

def letters(words):
    after = {ch: set() for word in words for ch in word}
    for i in range(len(words)):
        for j in range(i + 1, len(words)):
            for a, b in zip(words[i], words[j]):
                if a != b:
                    after[a].add(b)
                    break
            else:
                if len(words[i]) > len(words[j]):
                    return ""
    waiting = {ch: 0 for ch in after}
    for ch in after:
        for later in after[ch]:
            waiting[later] += 1
    ready = sorted(ch for ch in after if not waiting[ch])
    order = []
    while ready:
        ch = heapq.heappop(ready)
        order.append(ch)
        for later in after[ch]:
            waiting[later] -= 1
            if not waiting[later]:
                heapq.heappush(ready, later)
    return "".join(order) if len(order) == len(after) else ""
== approach
One idea is to try orders of the letters until the glossary comes out sorted. With 26 letters that's 26! orders. Another is to compare every word with every later word, which is correct but quadratic.

Look at what sorting actually says. Two words are ordered by their first differing letters, and everything after that position is ignored. So a pair gives one fact at most: "this letter comes before that one".

Neighbouring words are enough. If the neighbours are each in order, the whole list is in order, so an alphabet satisfying every neighbouring pair satisfies all pairs.

1. Make a node for every letter that appears.
2. For each neighbouring pair, find the first difference and add an edge. If there's none and the first word is longer, return "".
3. Order the letters with Kahn's algorithm. Keep the free letters in a min-heap so that ties go to the ordinary alphabet.
4. If some letters never become free, the facts form a circle: return "".

Reading the pairs takes time proportional to the total number of letters. The graph has at most 26 nodes and 26 × 26 edges, a constant, so time is O(total letters) and the extra space is O(1).
== pitfalls
Reading every letter of a pair, not only the first difference, invents rules. In `["ab", "ba"]` only a before b follows.
Stopping at the end of the shorter word hides the bad case `["xy", "x"]`, which must give "".
Leaving out letters that have no rule shortens the answer: `["cab"]` must give "abc".
A queue instead of a heap returns some valid order. For `["za", "zb", "ya", "yb"]` it can give "zayb" where "abzy" is wanted.
== follow
Is the alphabet fully determined?
It is exactly when, during the ordering, there's never more than one free letter and all letters get placed. Two free letters at once means both could go first, so the glossary doesn't settle them. You could ask for one more word pair that does.
== follow
Given the alphabet, check that a glossary is sorted.
Map each letter to its position, turn each word into the list of positions, and check that every list is at most the next. That reads each letter once or twice, so it's linear in the total length.
== draw
import heapq
words = ["ea", "ec", "ac", "ab", "b"]
edges, after = [], {c: set() for w in words for c in w}
names = sorted(after)
at = {"e": (0, 0.8), "a": (1.2, 0), "c": (1.2, 1.6), "b": (2.6, 0.8)}
done = []
waiting = {c: 0 for c in names}
def g(hi=None, path=None, sub=None):
    return graph(edges, nodes=["e", "a", "c", "b"], at=at, directed=True, hi=hi, ok=done, path=path, sub=sub)
show(4, array(words, name="glossary", index=False), g(), note="The glossary is sorted by an unknown order. Every letter that appears becomes a node, even before any rule is known.")
for i, (first, second) in enumerate(zip(words, words[1:])):
    for a, b in zip(first, second):
        if a != b:
            after[a].add(b)
            edges.append((a, b))
            extra = {"ask": ("What do 'ac' and 'ab' tell us?", ["c comes before b", "a comes before c"])} if i == 2 else {}
            if extra:
                edges.pop()
                show(7, array(words, name="glossary", index=False, hi=[i, i + 1]), g(), note="Compare the next two neighbours, position by position.", **extra)
                edges.append((a, b))
            show(8, array(words, name="glossary", index=False, hi=[i, i + 1]), g(path=[(a, b)]), note=f"'{first}' is before '{second}'. Their first difference is {a} and {b}, so {a} comes before {b}. Later positions say nothing.")
            break
for c in after:
    for l in after[c]:
        waiting[l] += 1
ready = [c for c in names if not waiting[c]]
order = []
def pic(hi=None):
    return (g(hi=hi, sub={c: f"waits {waiting[c]}" for c in names}), queue(ready, "free letters"), vars(order="".join(order)))
show(17, *pic(), note="Now order the letters. Only e has nothing that must come before it.")
while ready:
    c = heapq.heappop(ready)
    order.append(c)
    done.append(c)
    for l in sorted(after[c]):
        waiting[l] -= 1
        if not waiting[l]:
            heapq.heappush(ready, l)
    show(22, *pic(hi=c), note=f"Place {c}, the lowest free letter. Its rules are now met, so the letters after it have one less to wait for.")
show(27, *pic(), note=f"All {len(after)} letters are placed, so the facts don't contradict each other. The order is {''.join(order)}.")
