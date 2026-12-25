---
title: Word lookup with blanks
pattern: Trie
level: 2
core: yes
lesson: dsa/tries
sig: class Words(); add(w:str); has(pattern:str)->bool
time: O(length) without blanks
space: O(total letters)
decoys: O(number of words), O(1), O(log n)
limits: up to 30,000 calls; words of 1 to 20 lowercase letters; a pattern has at most 3 dots
---
You're building the word list of a crossword helper. `add` stores a word. `has` says whether some stored word matches a pattern, where `.` stands for exactly one letter, so a match has the same length as the pattern. Adding a word twice changes nothing, and before any word is added every answer is false.
== cases
["Words"], ["add", "cat"], ["add", "car"], ["has", "ca."], ["has", "c.t"], ["has", "ca"], ["has", "..x"] => [null, null, true, true, false, false]
["Words"], ["has", "."] => [false]
["Words"], ["add", "be"], ["add", "bee"], ["has", "be"], ["has", "b.."], ["has", "bee."] => [null, null, true, true, false]
["Words"], ["add", "ab"], ["add", "cd"], ["has", ".d"], ["has", "a."], ["has", "a.."] => [null, null, true, true, false]
== notes
"ca" is only the start of words, and no word ends in x.
Nothing has been added.
Both words are found, and nothing has four letters.
== hint
Many words begin the same way. Could one check of a shared beginning serve all of them?
== hint
Store words letter by letter in a tree. A normal letter picks one branch, and a dot could be any of them.
== hint
Write a function of a node and a position in the pattern. At a dot, try every child until one works. At the end of the pattern, check that a word ends at this node.
== solution
class Words:
    def __init__(self):
        self.root = {}

    def add(self, w):
        node = self.root
        for c in w:
            node = node.setdefault(c, {})
        node["$"] = True

    def has(self, pattern):
        def go(node, i):
            if i == len(pattern):
                return "$" in node
            if pattern[i] == ".":
                return any(go(child, i + 1) for key, child in node.items() if key != "$")
            return pattern[i] in node and go(node[pattern[i]], i + 1)
        return go(self.root, 0)
== brute
class Words:
    def __init__(self): self.w = []
    def add(self, w): self.w.append(w)
    def has(self, pattern): return any(len(w) == len(pattern) and all(p in (".", c) for p, c in zip(pattern, w)) for w in self.w)
== gen
def gen(rng, n):
    return [["Words"]] + [["add", "".join(rng.choice("ab") for _ in range(rng.randint(1, 3)))] if rng.random() < 0.5 else ["has", "".join(rng.choice("ab.") for _ in range(rng.randint(1, 3)))] for _ in range(n * 2)]
def big(rng):
    word = lambda: "".join(rng.choice("abcdefgh") for _ in range(10))
    return [["Words"]] + [["add", word()] for _ in range(15000)] + [["has", word()[:9] + "z"] for _ in range(15000)]
== slow
class Words:
    def __init__(self): self.w = []
    def add(self, w): self.w.append(w)
    def has(self, pattern):
        for w in self.w:
            if len(w) == len(pattern) and all(p in (".", c) for p, c in zip(pattern, w)):
                return True
        return False
== wrong
class Words:
    def __init__(self): self.root = {}
    def add(self, w):
        node = self.root
        for c in w: node = node.setdefault(c, {})
    def has(self, pattern):
        def go(node, i):
            if i == len(pattern): return True
            if pattern[i] == ".": return any(go(ch, i + 1) for ch in node.values())
            return pattern[i] in node and go(node[pattern[i]], i + 1)
        return go(self.root, 0)
== approach
The first solution keeps a list of words and compares the pattern with each one. The next lookup compares it with each one again, and `cat`, `car` and `cart` have their `c` and `a` checked separately every time.

Store shared beginnings once. Make a tree where the root is the empty text and each branch adds a letter. This tree is called a **trie**. A word is a path from the root, and a mark in its last node says that a word ends there.

A pattern without dots names a single path. You follow it letter by letter, and the number of other words doesn't matter. A dot doesn't say which branch to take, so try them all and succeed if any of them leads to a match. If one fails, you come back to the node and try the next.

1. `add` walks the letters, creating missing nodes, and marks the end.
2. `has` starts at the root at position 0.
3. At a letter, move to that child or fail.
4. At a dot, try each child at the next position.
5. When the pattern is used up, answer whether a word ends here.

Without dots that's O(length). Each dot can multiply the branches by up to 26, never beyond the number of nodes. The tree has at most one node per letter added.
== pitfalls
No end mark. `has("ca")` is then true because `cat` exists.
Returning as soon as the first branch of a dot fails. After adding `ab` and `cd`, `has(".d")` must go on to `c`.
Treating the end mark as a child. At a dot, skip the `"$"` entry, or you try to walk into `True`.
Stopping when a word ends before the pattern does. `has("bee.")` is false even though `bee` is stored.
== follow
How would you also support `*`, which stands for any number of letters?
At a `*` there are two choices: skip it and stay on the same node, or take any child and stay on the `*`. The same pair of node and pattern position can then be reached in several ways, so remember the pairs that already failed. That keeps the work at most the number of nodes times the pattern length.
== draw
words = ["cat", "car", "cow"]
nodes = ["all", "c", "ca", "cat", "car", "co", "cow"]
at = {"all": (1.5, 0), "c": (1.5, 1), "ca": (0.7, 2), "cat": (0.2, 3), "car": (1.3, 3), "co": (2.5, 2), "cow": (2.5, 3)}
edges = [(("all" if len(n) == 1 else n[:-1]), n) for n in nodes[1:]]
have = {"all"}; ends = set()
def pic(hi=None, ok=None, bad=None):
    return graph(edges, nodes=nodes, at=at, directed=True, hi=hi, ok=ok, bad=bad, dim=[n for n in nodes if n not in have], sub={w: "end" for w in ends})
for w in words:
    for i in range(len(w)): have.add(w[:i + 1])
    ends.add(w)
    show(9, pic([w[:i + 1] for i in range(len(w))]), vars(added=w), note=f"add({w}) walks its letters and marks the last node. Letters shared with earlier words are not stored twice.")
def run(pat):
    def go(node, i):
        pre = "" if node == "all" else node
        if i == len(pat):
            r = node in ends
            show(14, pic(node, ok=node if r else None, bad=None if r else node), vars(pattern=pat, at=i), note=(f"The pattern is used up and a word ends at {node}: true." if r else f"The pattern is used up, but no word ends at {node}."))
            return r
        kids = [n for n in nodes[1:] if ("all" if len(n) == 1 else n[:-1]) == node]
        if pat[i] == ".":
            show(16, pic(node), vars(pattern=pat, at=i), note=f"A dot at node {node}: it could be any child, so try them one by one.")
            return any(go(k, i + 1) for k in kids)
        nx = pre + pat[i]
        if nx not in kids:
            show(17, pic(bad=node), vars(pattern=pat, at=i), note=f"Node {node} has no child {pat[i]}, so this branch fails.", **({"ask": ("Is the whole search over?", ["no, another branch is left", "yes, the answer is false"])} if nx == "caw" else {}))
            return False
        show(17, pic(nx), vars(pattern=pat, at=i), note=f"The letter {pat[i]} picks one branch, to {nx}.")
        return go(nx, i + 1)
    return go("all", 0)
run("c.w")
show(14, pic(bad="ca"), vars(pattern="ca", result=False), note="has(ca) reaches node ca with nothing left to read. It carries no end mark, so the answer is false.")
