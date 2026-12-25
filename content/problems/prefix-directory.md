---
title: The phone directory
pattern: Trie
level: 1
core: yes
lesson: dsa/tries
sig: class Directory(); add(name:str); has(name:str)->bool; starts(prefix:str)->int
time: O(L) per call
space: O(total letters)
decoys: O(number of names), O(L · number of names), O(log n)
limits: up to 30,000 calls; names of 1 to 20 lowercase letters
---
An office phone directory grows one name at a time. `add` lists a name, and adding a name that's already listed changes nothing. `has` says whether exactly that name is listed. `starts` returns how many listed names begin with the given letters, counting a name equal to them. An empty prefix matches every name, and an empty directory matches nothing.
== cases
["Directory"], ["add", "ann"], ["add", "anya"], ["add", "bo"], ["has", "ann"], ["has", "an"], ["starts", "an"], ["starts", "c"] => [null, null, null, true, false, 2, 0]
["Directory"], ["add", "li"], ["add", "li"], ["starts", "l"] => [null, null, 1]
["Directory"], ["has", "a"], ["starts", ""] => [false, 0]
["Directory"], ["add", "sam"], ["add", "samir"], ["has", "sam"], ["starts", "sam"], ["has", "samira"], ["starts", ""] => [null, null, true, 2, false, 2]
["Directory"], ["add", "samir"], ["add", "sam"], ["add", "sam"], ["starts", "s"], ["has", "sam"] => [null, null, null, 2, true]
== notes
"an" is only the start of two names, not a name itself.
The second add of "li" does nothing.
Nothing is listed yet.
== hint
When two names begin with the same letters, how often do you want to store and check those letters?
== hint
Build a tree where each step down is one letter. Names that share a beginning share the path, and a lookup follows one path.
== hint
In each node keep the children by letter, a mark that says a name ends here, and the number of names that pass through it.
== solution
class Directory:
    def __init__(self):
        self.root = {}

    def walk(self, text):
        node = self.root
        for c in text:
            if c not in node:
                return None
            node = node[c]
        return node

    def add(self, name):
        if self.has(name):
            return
        node = self.root
        node["#"] = node.get("#", 0) + 1
        for c in name:
            node = node.setdefault(c, {})
            node["#"] = node.get("#", 0) + 1
        node["$"] = True

    def has(self, name):
        node = self.walk(name)
        return node is not None and "$" in node

    def starts(self, prefix):
        node = self.walk(prefix)
        return node.get("#", 0) if node is not None else 0
== brute
class Directory:
    def __init__(self): self.v = set()
    def add(self, name): self.v.add(name)
    def has(self, name): return name in self.v
    def starts(self, prefix): return sum(1 for w in self.v if w[:len(prefix)] == prefix)
== gen
def gen(rng, n):
    word = lambda lo: "".join(rng.choice("ab") for _ in range(rng.randint(lo, 3)))
    ops = [["Directory"]]
    for _ in range(n * 2):
        t = rng.choice(["add", "add", "has", "starts"])
        ops.append([t, word(0 if t == "starts" else 1)])
    return ops
def big(rng):
    word = lambda: "".join(rng.choice("abcdefgh") for _ in range(8))
    return [["Directory"]] + [["add", word()] for _ in range(15000)] + [["starts", word()[:4]] for _ in range(15000)]
== slow
class Directory:
    def __init__(self): self.v = []
    def add(self, name):
        if name not in self.v:
            self.v.append(name)
    def has(self, name): return name in self.v
    def starts(self, prefix): return sum(1 for w in self.v if w.startswith(prefix))
== wrong
class Directory:
    def __init__(self): self.root = {}
    def walk(self, text):
        node = self.root
        for c in text:
            if c not in node: return None
            node = node[c]
        return node
    def add(self, name):
        node = self.root
        node["#"] = node.get("#", 0) + 1
        for c in name:
            node = node.setdefault(c, {})
            node["#"] = node.get("#", 0) + 1
        node["$"] = True
    def has(self, name):
        node = self.walk(name)
        return node is not None and "$" in node
    def starts(self, prefix):
        node = self.walk(prefix)
        return node.get("#", 0) if node is not None else 0
== wrong
class Directory:
    def __init__(self): self.v = set()
    def add(self, name):
        for i in range(len(name) + 1): self.v.add(name[:i])
    def has(self, name): return name in self.v
    def starts(self, prefix): return sum(1 for w in self.v if w.startswith(prefix))
== approach
The first solution keeps a set of names. `has` is then quick, but `starts` has to test every name against the prefix, and the next call with the same first letters tests them all again. With thousands of names and thousands of calls, that's hundreds of millions of letter checks.

Names that start alike repeat the same letters, so store each shared beginning once. Make a tree: the root is the empty text, and each branch adds one letter. `ann` and `anya` walk down `a`, `n` together and then split. This tree is called a **trie**.

Every name that begins with `an` lies below the node you reach by walking `a`, `n`. So if each node stores how many names pass through it, `starts` only reads that number.

1. To add a new name, walk its letters, creating missing nodes, and raise the count of each node on the way, the root included.
2. Mark the last node as the end of a name.
3. `has` walks the letters and checks the mark.
4. `starts` walks the letters and reads the count.

A call touches one node per letter, O(L), however many names are listed. There's at most one node per letter ever added.
== pitfalls
No end mark. After adding `anya`, `has("an")` would say yes because the path exists.
Counting a repeated name twice. After adding `li` two times, `starts("l")` must be 1, so check `has` before raising any counts.
Forgetting the count in the root. `starts("")` then returns 0 although names are listed.
Following a letter that isn't there. `starts("c")` must return 0, not raise an error.
== follow
Names can now be removed. What do you change?
Check first that the name is listed, or the counts go wrong. Then walk its letters, lower each count, and clear the end mark in the last node. A child whose count drops to 0 has no names below it, so you can delete that whole branch and free its memory.
== draw
words = ["ann", "anya", "bo"]
nodes = ["all", "a", "an", "ann", "any", "anya", "b", "bo"]
at = {"all": (2, 0), "a": (1, 1), "an": (1, 2), "ann": (0.3, 3), "any": (1.7, 3), "anya": (1.7, 4), "b": (3, 1), "bo": (3, 2)}
edges = [(("all" if len(n) == 1 else n[:-1]), n) for n in nodes[1:]]
count = {}; ends = set()
def pic(hi=None):
    return graph(edges, nodes=nodes, at=at, directed=True, hi=hi, dim=[n for n in nodes if n not in count], sub={n: f"{count[n]}" + (" ●" if n in ends else "") for n in count})
count["all"] = 0
show(3, pic(), note="The root stands for the empty text. The number under a node is how many names pass through it, and a dot marks the end of a name.")
for w in words:
    path = ["all"] + [w[:i + 1] for i in range(len(w))]
    new = [p for p in path if p not in count]
    for p in path: count[p] = count.get(p, 0) + 1
    ends.add(w)
    shared = [p for p in path[1:] if p not in new]
    show(21, pic(path), vars(name=w), note=f"Add {w}: every node on its path counts one more name. " + (f"The nodes {', '.join(shared)} were already there and are shared." if shared else "All its letters are new nodes."))
for q in ["an", "ann"]:
    show(27, pic(["all"] + [q[:i + 1] for i in range(len(q))]), vars(has=q), note=f"has({q}) follows the letters and then looks for the dot.", ask=(f"Is {q} listed?", ["yes", "no"] if q in ends else ["no", "yes"]))
    show(27, pic(q), vars(has=q, result=q in ends), note=("The node has a dot, so the name is listed." if q in ends else "The path exists, but no name ends here, so the answer is false."))
show(31, pic(["all", "a", "an"]), vars(starts="an"), note="starts(an) walks two letters and stops.", ask=("What does starts(an) return?", ["2", "3", "0"]))
show(31, pic("an"), vars(starts="an", result=count["an"]), note="The node already knows that 2 names pass through it. Nothing below needs to be visited.")
show(9, pic("all"), vars(starts="c", result=0), note="starts(c): the root has no child c, so the walk ends at once with 0.")
