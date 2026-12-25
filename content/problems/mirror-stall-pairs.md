---
title: Mirrored stall signs
pattern: Hashing
level: 3
core: no
lesson: dsa/hashing
sig: mirror_pairs(codes:str[])->int
time: O(n · L²)
space: O(n · L)
decoys: O(n² · L), O(n · L), O(n log n)
limits: 0 to 20,000 codes; each 1 to 10 lowercase letters; codes may repeat (L is the longest length)
---
Each market stall has a short code word. A sign maker hangs two stalls' codes side by side and likes the sign if the joined text reads the same backwards. Count the ordered pairs of **different stalls** `(i, j)` for which `codes[i] + codes[j]` is such a mirror. `(i, j)` and `(j, i)` are counted separately, each only if its own joined text works. Two stalls with the same code are still different stalls. With fewer than two stalls, return 0.
== cases
["ab", "ba", "c"] => 2
["race", "car", "ec"] => 1
["aa", "aa"] => 2
[] => 0
["a"] => 0
["a", "ba"] => 1
["ab", "a"] => 1
["aba", "aba", "b"] => 2
["abc", "ab", "a"]
== notes
`abba` works in both orders of the first two stalls.
`race` + `car` gives `racecar`. The other orders don't mirror.
Both orders of the two stalls give `aaaa`.
== hint
If `codes[i]` is fixed and longer than its partner, what must the partner look like? Which part of `codes[i]` is left in the middle?
== hint
Cut a word in two. If one piece is already a mirror by itself, the partner has to be the other piece reversed, placed on the opposite side.
== hint
Count all codes in a dictionary. For every word and every cut, look up the reversed piece. Let the longer word of a pair find the shorter one, and don't pair a stall with itself.
== solution
from collections import Counter

def mirror_pairs(codes):
    seen = Counter(codes)
    total = 0
    for word in codes:
        for k in range(len(word) + 1):
            left, right = word[:k], word[k:]
            if right == right[::-1]:
                total += seen[left[::-1]]
            if k > 0 and left == left[::-1]:
                total += seen[right[::-1]]
        if word == word[::-1]:
            total -= 1
    return total
== brute
def mirror_pairs(codes):
    count = 0
    for i, a in enumerate(codes):
        for j, b in enumerate(codes):
            joined = a + b
            if i != j and joined == joined[::-1]:
                count += 1
    return count
== gen
def gen(rng, n):
    return [["".join(rng.choice("ab") for _ in range(rng.randint(1, 4))) for _ in range(rng.randint(0, n + 2))]]
def big(rng):
    return [["".join(rng.choice("abc") for _ in range(rng.randint(1, 8))) for _ in range(20000)]]
== slow
def mirror_pairs(codes):
    count = 0
    for i, a in enumerate(codes):
        for j, b in enumerate(codes):
            joined = a + b
            if i != j and joined == joined[::-1]:
                count += 1
    return count
== wrong
def mirror_pairs(codes):
    from collections import Counter
    seen = Counter(codes)
    return sum(seen[w[::-1]] - (w == w[::-1]) for w in codes)
== wrong
def mirror_pairs(codes):
    from collections import Counter
    seen = Counter(codes)
    total = 0
    for word in codes:
        for k in range(len(word) + 1):
            left, right = word[:k], word[k:]
            if right == right[::-1]:
                total += seen[left[::-1]]
            if left == left[::-1]:
                total += seen[right[::-1]]
        if word == word[::-1]:
            total -= 2
    return total
== approach
Joining every word with every other word and testing the result costs O(n² · L). For each word it goes through all the others again, although very few of them could ever fit.

Ask what a partner must look like. Suppose `word` is on the left and the partner is no longer than it. The sign's last letters are the partner, so `word` must begin with the partner reversed. What's left of `word` sits in the middle and must be a mirror by itself. So cut `word` at every place: if the right piece is a mirror, the partner is the left piece reversed.

A longer partner is found from its own side. There, `word` is on the right: cut it so the left piece is a mirror, and look for the right piece reversed.

1. Count how many stalls have each code.
2. For each word and each cut, apply the two tests and add the counts.
3. In the second test, the left piece must not be empty. That partner would be as long as `word`, and the first test already counted it.
4. A word that is a mirror found itself once, so subtract 1.

Each pair is counted exactly once, by its longer word, or by its left word when lengths match.

There are up to `L + 1` cuts per word, each with O(L) slicing and reversing: O(n · L²). The dictionary stores O(n · L) letters.
== pitfalls
Looking up only the whole word reversed misses unequal lengths: `["race", "car"]` has one pair.

A mirror word finds itself. `["aa"]` must give 0, while `["aa", "aa"]` gives 2.

Allowing an empty piece in both tests counts equal lengths twice: `["ab", "ba"]` would give 4.

Using a set in place of counts loses repeated codes: `["ab", "ba", "ba"]` has 4 pairs.
== follow
Can you avoid the slicing cost for very long words?
Put the reversed words in a trie, a tree with one letter per step, and record at each node how many words below it have a mirror as the rest. Finding which parts of a word are mirrors can be done for all cuts in O(L) with Manacher's method. The total becomes linear in the number of letters.
== follow
Return the pairs themselves instead of the number. What changes?
Store the list of positions for each code, and at each hit add every position except your own. The time grows by the size of the output, which can be O(n²) when most codes match.
== draw
codes = ["race", "car", "aa", "aa"]
seen = {}
for w in codes:
    seen[w] = seen.get(w, 0) + 1
total = 0
show(4, array(codes), table(seen, name="seen"), vars(total=total), note="First count the stalls for each code. Then each word looks for its partners.")
for i, word in enumerate(codes):
    show(6, array(codes, hi=i), table(seen, name="seen"), vars(total=total, word=word), note=f"Stall {i}, `{word}`. Every cut into two pieces is tried.")
    for k in range(len(word) + 1):
        left, right = word[:k], word[k:]
        if right == right[::-1] and seen.get(left[::-1], 0):
            found = seen[left[::-1]]
            total += found
            show(10, array(codes, hi=i), table(seen, name="seen", hi=left[::-1]), vars(total=total, left=left, right=right), note=f"The right piece `{right}` is a mirror (or empty), and `{left[::-1]}` exists {found} time(s). `{word}` + `{left[::-1]}` reads both ways.", ask=("Which partner does this cut need?", [left[::-1] + " on the right", left[::-1] + " on the left"]) if i == 0 else None)
        if k > 0 and left == left[::-1] and seen.get(right[::-1], 0):
            total += seen[right[::-1]]
            show(12, array(codes, hi=i), table(seen, name="seen", hi=right[::-1]), vars(total=total, left=left, right=right), note=f"The left piece `{left}` is a mirror, so `{right[::-1]}` can go in front of `{word}`.")
    if word == word[::-1]:
        total -= 1
        show(14, array(codes, hi=i), table(seen, name="seen", hi=word), vars(total=total), note=f"`{word}` is a mirror, so one of the matches was this stall itself. Take it off.", ask=("Why subtract 1?", ["the stall matched its own code", "both orders were counted"]) if i == 2 else None)
show(15, array(codes), vars(total=total), note=f"There are {total} ordered pairs: `race` + `car`, and the two `aa` stalls in both orders.")
