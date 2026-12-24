---
title: Word lookup with blanks
pattern: Trie
level: 2
core: no
lesson: dsa/trees
sig: class Words(); add(w:str); has(pattern:str)->bool
time: O(length) without blanks
space: O(total letters)
decoys: O(number of words), O(1), O(log n)
limits: up to 1,000 calls; words of up to 20 lowercase letters
---
Store words. `has` says whether some stored word matches the pattern, where `.` stands for any one letter.
== cases
["Words"], ["add", "cat"], ["add", "car"], ["has", "ca."], ["has", "c.t"], ["has", "ca"], ["has", "..x"] => [null, null, true, true, false, false]
["Words"], ["has", "."] => [false]
== hint
Store words letter by letter in a tree, so shared beginnings are stored once.
== hint
For a `.`, try every child.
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
== approach
That tree of letters is called a **trie**. A lookup costs the length of the word, however many words are stored. Blanks turn it into a small search.
== pitfalls
Mark where a word **ends**. Otherwise "ca" is found because "cat" exists.
== follow
Suggest completions while someone types.
Walk to the prefix, then collect what lies below. Store the best few suggestions in each node to make it instant.
