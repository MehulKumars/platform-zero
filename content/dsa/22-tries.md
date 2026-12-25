---
title: Tries
goal: Store words by their letters so prefixes are cheap.
min: 45
needs: dsa/trees, dsa/hashing, dsa/backtracking
---
@quiz A search box has 200,000 product names. After each typed letter it asks: "does any name **start with** this?" The names are in a Python set. What does one of those questions cost?
- One hash lookup | A set can find a whole name that way. It has no way to look up the beginning of one.
+ A look at every name, in the worst case | Right. The hash of "lam" tells you nothing about where "lamp" is stored, so you test names one by one.
- About 18 steps, by halving | That would work on a **sorted list**. A set keeps no order.
@end

A sorted list with `bisect` does better: names with the same beginning sit next to each other, so O(log n) comparisons find them. That's often enough. But it starts over for every new letter, and it can't handle a pattern with an unknown letter in the middle.

Here's the other idea. All the names starting with "lam" share those three letters. Store the shared letters **once**, as a path, and let the words branch where they differ.

@viz Inserting tea, ten, to, a
Each circle is a node. The letter in it is the step taken to reach it. A green node ends a word.
== code
class Node:
    def __init__(self):
        self.children = {}
        self.end = False

def insert(root, word):
    node = root
    for ch in word:
        if ch not in node.children:
            node.children[ch] = Node()
        node = node.children[ch]
    node.end = True
== draw
spots = {"": (1.5, 0), "t": (0.9, 1), "a": (2.5, 1), "te": (0.4, 2), "to": (1.5, 2), "tea": (0, 3), "ten": (0.9, 3)}
made, ends = [""], []
def name(p):
    return ("•" if not p else p[-1]) + "\u200b" * list(spots).index(p)
def pic(hi=None):
    edges = [(name(p[:-1]), name(p)) for p in made if p]
    return graph(edges, nodes=[name(p) for p in made], at={name(p): spots[p] for p in made}, hi=name(hi) if hi is not None else None, ok={name(p) for p in ends}, directed=True)
show(3, pic(), note="An empty trie is one node, the root. It stands for the empty beginning.")
for word in ["tea", "ten", "to", "a"]:
    for k, ch in enumerate(word):
        p = word[:k + 1]
        new = p not in made
        if new:
            made.append(p)
        show(10 if new else 11, pic(p), vars(word=word, letter=ch), note=(f"There's no `{ch}` child here, so a node is made for `{p}`." if new else f"`{ch}` is already there from an earlier word. Follow it. Nothing is made."), ask=("The next word is \"to\". How many new nodes does it need?", ["one, for the o", "two, for t and o", "none"]) if (word, k) == ("ten", 2) else None)
    ends.append(word)
    show(12, pic(word), note=f"The last letter is in place, so this node is marked: `{word}` is a word.")
@end

This structure is a **trie** (usually said "try"). It's a tree where a node can have many children, kept in a dict from letter to node. No node stores its word. The word is spelled by the path from the root.

@rule The three questions, and what each one checks
Start at the root and follow one child for each letter.

| Question | Answer is yes when |
|---|---|
| is `s` a stored word? | every letter has a child to follow, **and** the last node's `end` is true |
| does any word start with `s`? | every letter has a child to follow |
| insert `s` | (always works) make any missing child, then set `end` on the last node |

Each takes one dict lookup per letter: O(L) for a string of length L, **however many words are stored**.
@end

@quiz The trie holds only "teapot". You ask about "tea".
+ "starts with" says yes, "is a word" says no | Right. The path exists, but its last node was never marked.
- Both say yes | The letters are there, and `end` on the `a` node is still false. Without that flag you couldn't tell these apart.
- Both say no | The path for "tea" is the first three steps of "teapot".
@end

@code py Insert, search, starts with
Finish the three methods.
== starter
class Node:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        pass

    def search(self, word):
        return False

    def starts_with(self, prefix):
        return False
== solution
class Node:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = Node()
            node = node.children[ch]
        node.end = True

    def walk(self, s):
        node = self.root
        for ch in s:
            node = node.children.get(ch)
            if node is None:
                return None
        return node

    def search(self, word):
        node = self.walk(word)
        return node is not None and node.end

    def starts_with(self, prefix):
        return self.walk(prefix) is not None
== tests
t = Trie()
for w in ["teapot", "ten", "to"]:
    t.insert(w)
check("a stored word", t.search("ten"), True)
check("a prefix isn't a word", t.search("tea"), False)
check("but it is a prefix", t.starts_with("tea"), True)
check("a missing letter", t.starts_with("tx"), False)
check("longer than any word", t.search("tens"), False)
t.insert("tea")
check("a prefix can become a word", t.search("tea"), True)
check("and the longer word stays", t.search("teapot"), True)
== wrong
class Node:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = Node()
    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, Node())
        node.end = True
    def search(self, word):
        return self.starts_with(word)
    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            node = node.children.get(ch)
            if node is None:
                return False
        return True
== hint
`search` and `starts_with` walk the same way. Write one helper that returns the node reached, or `None`.
== hint
`search` also needs `node.end`.
== why
One walk, two questions. `starts_with` only asks whether the walk survived. `search` also asks whether a word stops right there.
@end

## Store answers in the nodes

How many words start with "te"? You could walk to the `te` node and then visit everything below it. If that question is asked often, pay a little on each insert instead: keep a counter in every node, and add 1 to each node the new word passes through.

@code py Count words with a prefix
`add(word)` stores a word, and adding the same word again changes nothing. `count(prefix)` returns how many stored words start with `prefix`, in time that depends only on the length of the prefix.
== starter
class PrefixCounter:
    def __init__(self):
        self.root = {"kids": {}, "n": 0, "end": False}

    def add(self, word):
        pass

    def count(self, prefix):
        return 0
== solution
class PrefixCounter:
    def __init__(self):
        self.root = {"kids": {}, "n": 0, "end": False}

    def add(self, word):
        node, path = self.root, [self.root]
        for ch in word:
            node = node["kids"].setdefault(ch, {"kids": {}, "n": 0, "end": False})
            path.append(node)
        if not node["end"]:
            node["end"] = True
            for passed in path:
                passed["n"] += 1

    def count(self, prefix):
        node = self.root
        for ch in prefix:
            node = node["kids"].get(ch)
            if node is None:
                return 0
        return node["n"]
== tests
c = PrefixCounter()
for w in ["tea", "ten", "to", "a", "tea"]:
    c.add(w)
check("words starting with t", c.count("t"), 3)
check("words starting with te", c.count("te"), 2)
check("a whole word counts itself", c.count("tea"), 1)
check("everything", c.count(""), 4)
check("nothing starts like this", c.count("tex"), 0)
== wrong
class PrefixCounter:
    def __init__(self):
        self.root = {"kids": {}, "n": 0}
    def add(self, word):
        node = self.root
        node["n"] += 1
        for ch in word:
            node = node["kids"].setdefault(ch, {"kids": {}, "n": 0})
            node["n"] += 1
    def count(self, prefix):
        node = self.root
        for ch in prefix:
            node = node["kids"].get(ch)
            if node is None:
                return 0
        return node["n"]
== hint
`setdefault(ch, new)` returns the child for `ch`, creating it first if needed.
== hint
You only know a word is new when you reach its end. Remember the nodes you passed, and raise their counts then.
== why
`setdefault` is a shorter way to write "make the child if it's missing". Raising counts while walking down counts a repeated word twice, which is why the count waits until the end is known.
@end

Deleting a word works backwards. Clear its `end` flag. Then, from the last node upwards, remove any node that now has **no children and no flag**, and stop at the first node that has either. Removing more would destroy words that share the path.

## A blank in the pattern

Say `.` stands for any one letter, and you want to know whether some word matches `t.n`. At a letter you follow one child. At a blank you don't know which, so try each child in turn, and come back if it fails. That's backtracking over the trie.

@viz Matching t.n
The words are to, tea, ten and a, inserted in that order.
== code
def matches(node, pattern, i=0):
    if i == len(pattern):
        return node.end
    ch = pattern[i]
    if ch == ".":
        return any(matches(kid, pattern, i + 1) for kid in node.children.values())
    if ch not in node.children:
        return False
    return matches(node.children[ch], pattern, i + 1)
== draw
spots = {"": (1.5, 0), "t": (0.9, 1), "to": (0.3, 2), "te": (1.6, 2), "tea": (1.2, 3), "ten": (2.1, 3), "a": (2.6, 1)}
def name(p):
    return ("•" if not p else p[-1]) + "\u200b" * list(spots).index(p)
edges = [(name(p[:-1]), name(p)) for p in spots if p]
words = ["to", "tea", "ten", "a"]
dead = set()
def pic(hi=None):
    return graph(edges, nodes=[name(p) for p in spots], at={name(p): spots[p] for p in spots}, hi=name(hi) if hi is not None else None, bad=set(dead), ok={name(w) for w in words}, directed=True)
def matches(prefix, pattern, i=0):
    if i == len(pattern):
        return prefix in words
    ch = pattern[i]
    kids = [p for p in spots if len(p) == len(prefix) + 1 and p.startswith(prefix)]
    kids.sort(key=lambda p: ("to", "te").index(p) if p in ("to", "te") else 0)
    tries = kids if ch == "." else [p for p in kids if p[-1] == ch]
    for kid in tries:
        show(6 if ch == "." else 9, pic(kid), vars(letter=ch, position=i), note=f"The pattern has `{ch}` here, so " + (f"try the child `{kid[-1]}`." if ch == "." else f"follow `{ch}`."))
        if matches(kid, pattern, i + 1):
            return True
    if not tries:
        dead.add(name(prefix))
        show(8, pic(), vars(wanted=ch), note=f"`{prefix}` has no `{ch}` child. This branch fails, and the search goes back to the last blank.", ask=("Where does the search go now?", ["back to t, and try its e child", "back to the start, and give up"]))
    return False
found = matches("", "t.n")
show(3, pic("ten"), vars(result=found), note="All three characters are used and this node ends a word, so the answer is `True`.")
@end

A blank can multiply the work by the number of children, so a pattern of all blanks visits the whole trie. Letters before the first blank cut the search down a lot.

@code py Match with blanks
`add(word)` stores a word. `has(pattern)` says whether some stored word matches, where `.` matches exactly one letter.
== starter
class Words:
    def __init__(self):
        self.root = {}

    def add(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True   # "$" marks the end of a word

    def has(self, pattern):
        return False
== solution
class Words:
    def __init__(self):
        self.root = {}

    def add(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def has(self, pattern):
        def go(node, i):
            if i == len(pattern):
                return "$" in node
            ch = pattern[i]
            if ch == ".":
                return any(go(kid, i + 1) for key, kid in node.items() if key != "$")
            return ch in node and go(node[ch], i + 1)
        return go(self.root, 0)
== tests
w = Words()
for word in ["tea", "ten", "to", "a"]:
    w.add(word)
check("a blank in the middle", w.has("t.n"), True)
check("all blanks, right length", w.has("..."), True)
check("all blanks, no word that long", w.has("...."), False)
check("a prefix isn't a match", w.has("t."), True)
check("te is not a word", w.has("te"), False)
check("a blank at the end", w.has("te."), True)
check("wrong letter after a blank", w.has(".x"), False)
check("one letter", w.has("."), True)
== wrong
class Words:
    def __init__(self):
        self.root = {}
    def add(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True
    def has(self, pattern):
        node = self.root
        for ch in pattern:
            if ch == ".":
                keys = [k for k in node if k != "$"]
                if not keys:
                    return False
                node = node[keys[0]]
            elif ch in node:
                node = node[ch]
            else:
                return False
        return "$" in node
== hint
Here a node is a plain dict: each letter maps to the next dict, and the key `"$"` means a word ends here.
== hint
Write an inner function `go(node, i)`. At a blank, return `True` if **any** child succeeds, and skip the `"$"` key.
== why
The wrong version commits to the first child at a blank and never comes back. A blank is a choice, and a choice needs every option tried.
@end

## Suggestions while typing

@code py Three suggestions per letter
`suggest(names, typed)` returns a list with one entry for each letter typed: the first three names, in alphabetical order, that start with what has been typed so far. Names are different from each other.

For names `["lamp", "lamb", "ladder", "lace", "mug"]` and typed `"lam"`, the answer is `[["lace", "ladder", "lamb"], ["lace", "ladder", "lamb"], ["lamb", "lamp"]]`.
== starter
def suggest(names, typed):
    return []
== solution
def suggest(names, typed):
    root = {}
    for name in sorted(names):
        node = root
        for ch in name:
            node = node.setdefault(ch, {})
            best = node.setdefault("$", [])
            if len(best) < 3:
                best.append(name)
    out, node = [], root
    for ch in typed:
        node = node.get(ch, {})
        out.append(node.get("$", []))
    return out
== tests
names = ["lamp", "lamb", "ladder", "lace", "mug"]
check("the example", suggest(names, "lam"), [["lace", "ladder", "lamb"], ["lace", "ladder", "lamb"], ["lamb", "lamp"]])
check("nothing matches from the second letter", suggest(names, "mx"), [["mug"], []])
check("stays empty after a miss", suggest(names, "xmu"), [[], [], []])
check("a name that is also a prefix", suggest(["mug", "mugs"], "mug"), [["mug", "mugs"]] * 3)
check("nothing typed", suggest(names, ""), [])
== wrong
def suggest(names, typed):
    root = {}
    for name in names:
        node = root
        for ch in name:
            node = node.setdefault(ch, {})
            best = node.setdefault("$", [])
            if len(best) < 3:
                best.append(name)
    out, node = [], root
    for ch in typed:
        node = node.get(ch, {})
        out.append(node.get("$", []))
    return out
== hint
Build the trie once. Each node can keep its own list of up to three names.
== hint
If you insert the names in alphabetical order, the first three to pass through a node are the right three for it.
== why
Sorting once means no node ever has to reorder its list. After building, each typed letter is one step down and one stored answer. When a miss happens, `get` hands back an empty dict, so every later letter misses too.
@end

## Many words in a letter grid

A puzzle grid, a list of words, and the question: which words can be traced through neighbouring cells, using each cell once per word? Searching the grid once per word repeats the same first steps for "tea", "ten" and "team".

Turn it round. Walk the grid **once**, holding a trie node that moves with you. A step to a neighbour is allowed only if the node has that letter as a child. Reaching a flag means you've spelled a word. If the trie has no child, no word on the list continues this way, and the whole branch stops.

@code py Find all the words
`find(grid, words)` returns a sorted list of the words that can be traced in the grid (a list of equal-length strings). Steps go up, down, left or right. A cell can't be used twice in one word. The last test has 200 words and counts how often you read a cell.
== starter
def find(grid, words):
    return []
== solution
def find(grid, words):
    root = {}
    for word in words:
        node = root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = word
    rows, cols = len(grid), len(grid[0])
    found, used = set(), set()

    def go(r, c, parent):
        ch = grid[r][c]
        node = parent.get(ch)
        if node is None:
            return
        if "$" in node:
            found.add(node.pop("$"))
        used.add((r, c))
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and (nr, nc) not in used:
                go(nr, nc, node)
        used.remove((r, c))
        if not node:
            del parent[ch]

    for r in range(rows):
        for c in range(cols):
            go(r, c, root)
    return sorted(found)
== tests
grid = ["tea", "ona", "rmt"]
check("finds what's there", find(grid, ["tea", "ten", "ton", "team", "mat", "xyz"]), ["tea", "ten", "ton"])
check("a cell is used once per word", find(["ab"], ["aba", "ab", "ba"]), ["ab", "ba"])
check("a word and a longer one", find(["cat", "xxs"], ["ca", "cats"]), ["ca", "cats"])
check("no words", find(grid, []), [])
class Row(str):
    reads = 0
    def __getitem__(self, i):
        Row.reads += 1
        return str.__getitem__(self, i)
letters = "bcdefghijklmnopqrstuvwxyz"
many = ["a" * 7 + letters[i // 25] + letters[i % 25] for i in range(200)]
check("200 words that are not there", find([Row("aaaa") for _ in range(4)], many), [])
check("the grid is walked once, not once per word", Row.reads < 100000, True)
== wrong
def find(grid, words):
    rows, cols = len(grid), len(grid[0])
    def trace(word, r, c, i, used):
        if grid[r][c] != word[i]:
            return False
        if i == len(word) - 1:
            return True
        used.add((r, c))
        ok = any(0 <= a < rows and 0 <= b < cols and (a, b) not in used and trace(word, a, b, i + 1, used) for a, b in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)))
        used.remove((r, c))
        return ok
    return sorted(w for w in words if any(trace(w, r, c, 0, set()) for r in range(rows) for c in range(cols)))
== hint
Build a trie of the words first. It helps to store the word itself at its end node.
== hint
`go(r, c, parent)`: look up the cell's letter in `parent`. No child means return at once. Otherwise mark the cell, visit neighbours with the child node, unmark.
== hint
Once a word is found, remove its flag so it isn't reported twice. A node with nothing left in it can be deleted from its parent.
== why
The trie prunes: a path is followed only while **some** word still needs it. Deleting emptied branches means later starts don't walk towards words you already have. The work no longer multiplies by the number of words.
@end

## A trie over bits

A number is a string of bits, so it fits in a trie with two children per node. Bit `i` of `x`, counting from 0 at the right, is `x >> i & 1`: `>>` slides the bits `i` places to the right, and `& 1` keeps the last one.

@predict py
x = 6   # in bits: 110
print([x >> i & 1 for i in (2, 1, 0)])
== output
[1, 1, 0]
== why
Shifting 110 right by 2 leaves 1, by 1 leaves 11, whose last bit is 1, and by 0 leaves 110, whose last bit is 0. Reading from the highest `i` down gives the bits left to right.
@end

The **xor** of two numbers, `a ^ b`, has a 1 in each position where their bits differ. Given many numbers, which one gives the largest xor with 5? Store them all, highest bit first. Then walk down, and at each level **prefer the opposite bit** of 5.

@walk text Largest xor with 5 (101), from 3, 6 and 4
The three numbers in bits are 011, 110 and 100.
== step
| query = 101
| candidates = 011, 110, 100
At the top bit, 5 has a 1. A number with a 0 there is preferred.
== step
| candidates = 011
| result = 1..
Only 011 starts with 0. Its xor with 101 has a 1 in the top position.
== step
| ask: 5's next bit is 0, and the only number left has a 1 there. What does the walk do? :: follow 1 and score a 1 | go back and try 6 | stop
| result = 11.
It differs from 5's bit, which is what we wanted.
== step
| result = 110
The last bits are both 1, so this position gives 0. The answer is 110, which is 6, from 3 xor 5.
@end

Greedy is safe here because a 1 in a higher position is worth more than all lower positions together: 100 beats 011. So a higher bit is never given up for lower ones. Each query takes one step per bit.

@why Why not always use a set
A set answers "is this exact word here" with less memory and less code. It scatters words by their hashes, so words with the same start end up nowhere near each other. A trie keeps them on one path, and that pays for prefix questions, blanks and grid walks.

The cost is one node for every distinct prefix. In Python each node is an object with a dict, far bigger than one letter. Sharing saves space only when many words share long beginnings, so don't assume a trie is smaller.
@end

@quiz A teammate proposes a trie for a spell checker. Which statements are true? Choose all.
- It will use less memory than a set of the words, because shared beginnings are stored once | Sharing removes repeated letters, but every node is a Python object with its own dict, which costs far more than the letters saved. Measure before claiming it.
+ It should be built once and reused for every word checked | Right. Building costs the total length of the dictionary, which dwarfs one lookup.
- Building it inside the check function is fine, since each lookup is only O(L) | The lookup is O(L), but the function would first pay for the whole dictionary, on every call.
+ If the only question is "is this exact word in the dictionary", a set is enough | Yes. A trie earns its cost with prefixes, blanks or walking a grid.
@end

@ask
? Dict or a list of 26 slots for the children?
A list of 26 is fast in languages such as C++ or Java when only lowercase letters appear, and it wastes the empty slots. In Python a dict is the natural choice and works with any character.
? Should I build the trie for each query?
No. Building costs the total length of all words. Build once and keep it, or a plain scan would have been cheaper.
? Are there smaller tries?
Yes. A chain of nodes with one child each can be merged into one node holding the whole piece of text. That's called a radix tree, or compressed trie.
@end

@card What does a trie node hold? :: A map from letter to child, and a flag saying whether a word ends here.
@card "Is it a word" and "is it a prefix": what's the difference in a trie? :: A prefix only needs the path to exist. A word also needs the end flag.
@card What does a trie lookup cost? :: One step per letter, however many words are stored.
@card Many words to find in one grid: what's the move? :: Walk the grid once with a trie node alongside, and stop where the trie has no child.
