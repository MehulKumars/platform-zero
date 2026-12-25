---
title: Labels without spaces
pattern: Dynamic programming
level: 2
core: yes
lesson: dsa/dynamic-programming
sig: readable(label:str, glossary:str[])->bool
time: O(n · L²)
space: O(n)
decoys: O(2ⁿ), O(n), O(n³)
limits: label up to 20,000 lowercase letters; up to 1,000 glossary words, each 1 to 20 letters
---
A museum's old database lost every space in its exhibit labels. A label counts as readable if it can be cut into pieces that are all words from the curator's glossary. The pieces must cover the whole label, in order, with nothing left over. A glossary word may be used any number of times, or not at all.

Return `true` if the label is readable and `false` if it isn't. An empty label is readable. With an empty glossary, no other label is.
== cases
"carpetrug", ["car", "carp", "pet", "rug"] => true
"bluesky", ["blue", "sk", "ky"] => false
"tartar", ["tar"] => true
"", ["oak"] => true
"oak", [] => false
"aaaaaaa", ["aaaa", "aaa"] => true
"aaaaa", ["aaaa", "aaa"] => false
"oaken", ["oak"] => false
"teapotato", ["tea", "pot", "teapot", "potato"] => true
== notes
car, pet, rug. Starting with the longer word "carp" leads nowhere.
"blue" leaves "sky", and neither "sk" nor "ky" covers all of it.
The same word, used twice.
== hint
Think about the last piece of a readable label. What has to be true of everything in front of it?
== hint
The first `end` letters are readable if, for some earlier `start`, the first `start` letters are readable and the piece from `start` to `end` is a word. Each prefix only needs to be settled once.
== hint
Keep one true or false value for every prefix length, with length 0 true. A piece can't be longer than the longest glossary word, so there are few values of `start` to try.
== solution
def readable(label, glossary):
    words = set(glossary)
    longest = max(map(len, words), default=0)
    reach = [False] * (len(label) + 1)
    reach[0] = True
    for end in range(1, len(label) + 1):
        for start in range(max(0, end - longest), end):
            if reach[start] and label[start:end] in words:
                reach[end] = True
                break
    return reach[-1]
== brute
def readable(label, glossary):
    if label == "": return True
    return any(label.startswith(w) and readable(label[len(w):], glossary) for w in glossary)
== gen
def gen(rng, n):
    words = ["".join(rng.choice("ab") for _ in range(rng.randint(1, 3))) for _ in range(rng.randint(0, 4))]
    if words and rng.random() < 0.6:
        label = "".join(rng.choice(words) for _ in range(rng.randint(0, 4)))
        if label and rng.random() < 0.3:
            i = rng.randrange(len(label)); label = label[:i] + rng.choice("ab") + label[i + 1:]
    else:
        label = "".join(rng.choice("ab") for _ in range(rng.randint(0, 8)))
    return [label, words]
def big(rng): return ["a" * 19999 + "b", ["a" * k for k in range(1, 21)]]
== slow
def readable(label, glossary):
    words = set(glossary)
    todo = [0]
    while todo:
        i = todo.pop()
        if i == len(label): return True
        for j in range(i + 1, min(len(label), i + 20) + 1):
            if label[i:j] in words: todo.append(j)
    return False
== wrong
def readable(label, glossary):
    i = 0
    while i < len(label):
        fit = [w for w in glossary if label.startswith(w, i)]
        if not fit: return False
        i += len(max(fit, key=len))
    return True
== approach
Most people first try words from the front: find a word that starts the label, then ask the same question about the rest, and back up if that fails. It works on short labels. The trouble is that different choices can lead to the same spot. After "a, a" and after "aa" you're at letter 2 both times, and everything from there gets searched again. The number of ways to reach a spot can grow exponentially with the length.

The repeated question is "can the rest be cut from position i?". Its answer depends only on the position, never on how you got there. So there are only as many different questions as there are letters.

Ask it from the front. Say a prefix is **reachable** if it can be cut into words. A non-empty prefix is reachable exactly when it has a last word, and what's left before that word is reachable too.

1. Mark the empty prefix reachable.
2. For each prefix length, from short to long, try every possible last word, at most L letters, where L is the longest glossary word.
3. Stop at the first one that works.

There are n prefixes, L starting points each, and cutting and looking up a piece costs up to L. That's O(n · L²) time and O(n) space for the marks, plus the glossary itself.
== pitfalls
Taking the longest word that fits, and never going back, fails on "carpetrug" with car, carp, pet, rug: it takes "carp" and is stuck at "etrug".

Removing each word from the glossary after using it fails on "tartar" with only "tar". Words can be reused.

Forgetting the empty prefix leaves every mark false, so even "tar" with "tar" says no.

Recursion with a memory is correct, but on a label of 20,000 letters it can go 20,000 calls deep and crash. Fill the marks with a loop.
== follow
Now return one actual way of cutting the label.
When you mark a prefix reachable, also store the `start` that did it. Walk back from the full length: cut the piece from that start, jump to it, and repeat until 0. Reverse the pieces at the end.
== draw
label = "carpetrug"; words = ["car", "carp", "pet", "rug"]
reach = [False] * 10; reach[0] = True
def row(**kw): return array(["yes" if x else "no" for x in reach], name="first k letters readable?", **kw)
letters = lambda **kw: array(list(label), name="label", **kw)
show(5, letters(), row(ok=0), note="`reach[k]` answers whether the first k letters can be cut into words. Zero letters can: there's nothing to cut.")
for end in range(1, 10):
    found = None
    for start in range(max(0, end - 4), end):
        if reach[start] and label[start:end] in words:
            found = start; reach[end] = True; break
    extra = {}
    if end == 4: extra["ask"] = ("The first 4 letters are \"carp\". Readable?", ["yes, carp is a word", "no, no last word fits"])
    if end == 6: extra["ask"] = ("Which last word makes the first 6 letters readable?", ["pet, after car", "et, after carp"])
    if found is None:
        show(6, letters(dim=range(end, 9)), row(hi=end), note=f"First {end} letters, \"{label[:end]}\": no word ends here with a readable part before it, so it stays no.", **extra)
    else:
        piece = label[found:end]
        show(9, letters(hi=range(found, end), dim=range(end, 9)), row(ok=found, hi=end), note=f"\"{piece}\" is a word and the {found} letters before it are readable, so the first {end} letters are readable.", **extra)
show(11, letters(), row(ok=9), note="The full length is marked yes, so the label is readable. The dead end after \"carp\" did no harm, because every length was judged on its own.")
