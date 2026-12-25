---
title: The strongest key pairing
pattern: Trie
level: 3
core: no
lesson: dsa/tries
sig: strongest(codes:int[])->int
time: O(n · bits)
space: O(n · bits)
decoys: O(n²), O(n log n), O(2^bits)
limits: up to 20,000 codes; 0 ≤ code < 2³⁰
---
A locksmith rates two key blanks by the XOR of their code numbers: write both in binary, and each place where they differ becomes a 1. The bigger the result, the stronger the pairing. Return the largest rating over any two blanks at different positions in `codes`. Equal codes rate 0. With fewer than two blanks, return 0.
== cases
[6, 17, 9, 28, 12] => 29
[5, 5] => 0
[] => 0
[1073741823] => 0
[0, 1073741823, 7] => 1073741823
[8, 1, 2] => 10
[4, 6, 7] => 3
== notes
17 is 10001 and 12 is 01100, so their XOR is 11101, which is 29.
Equal codes differ nowhere.
There's no pair.
== hint
Which counts for more, a 1 in the highest binary place or 1s in all the places below it?
== hint
For one code, build the best partner from the top bit down: at each place, you want a code with the opposite bit, if any code still matches what you've chosen so far.
== hint
Store the earlier codes in a tree where each level is one bit. Walk it once per code, taking the opposite branch whenever it exists and noting which places became 1.
== solution
def strongest(codes):
    root = {}
    best = 0
    for x in codes:
        if root:
            node = root
            gain = 0
            for b in range(29, -1, -1):
                bit = (x >> b) & 1
                if 1 - bit in node:
                    gain |= 1 << b
                    node = node[1 - bit]
                else:
                    node = node[bit]
            best = max(best, gain)
        node = root
        for b in range(29, -1, -1):
            node = node.setdefault((x >> b) & 1, {})
    return best
== brute
def strongest(codes): return max((codes[i] ^ codes[j] for i in range(len(codes)) for j in range(i)), default=0)
== gen
def gen(rng, n):
    top = rng.choice([4, 16, 64, 1 << 30])
    return [[rng.randrange(top) for _ in range(n - 1)]]
def big(rng): return [[rng.randrange(1 << 30) for _ in range(20000)]]
== slow
def strongest(codes):
    best = 0
    for i, x in enumerate(codes):
        for y in codes[:i]:
            if x ^ y > best:
                best = x ^ y
    return best
== wrong
def strongest(codes):
    if len(codes) < 2: return 0
    top = max(codes)
    return max(top ^ x for x in codes)
== wrong
def strongest(codes):
    if len(codes) < 2: return 0
    return max(codes) ^ min(codes)
== approach
The first solution XORs every code with every other one. For each code it reads all the others again, about `n²/2` pairs, which is 200 million for 20,000 codes.

A 1 in a higher place is worth more than all lower places together: 16 beats 8 + 4 + 2 + 1. So the best partner of `x` can be chosen bit by bit from the top. At each place, prefer a code whose bit is the opposite of `x`'s, and only settle for the same bit if no remaining code has the opposite. Giving up a higher 1 could never be paid back.

"Which codes remain" means "which codes start with these bits". A **trie** answers that: a tree where each level is one bit, highest first, and codes with equal beginnings share a path.

1. For each code, if the tree isn't empty, walk down from the root.
2. Take the opposite bit if that branch exists, and add that place's value to the result. Otherwise take the same bit.
3. Keep the best result, then insert the code.

Looking before inserting means each pair is considered once and a code never pairs with itself. Each code costs two walks of 30 steps, O(n · bits), and creates at most 30 nodes.
== pitfalls
Pairing only the largest code with the others. In `[8, 1, 2]` this happens to work, but in `[6, 17, 9, 28, 12]` the best pair is 17 and 12, without 28.
Taking the largest XOR the smallest. `[4, 6, 7]` gives 3 either way, while `[6, 17, 9, 28, 12]` gives 26 instead of 29.
Walking bits from low to high. A small early gain can rule out the branch with the large one.
Dropping leading zeros. Every code must be inserted with all 30 bits, or the levels of the tree don't line up.
== follow
Can you do it without building a tree?
Yes. Decide the answer bit by bit from the top: try setting the next bit, put the current prefix of every code into a set, and check whether some prefix XOR the candidate is also in the set. If so, keep the bit. It's still O(n · bits) time, with O(n) space.
== draw
codes = [6, 17, 9, 28, 12]; W = 5
key = lambda x: format(x, "05b")
nodes = ["all"] + sorted({key(x)[:i] for x in codes for i in range(1, W + 1)}, key=lambda s: (len(s), s))
par = lambda n: "all" if len(n) == 1 else n[:-1]
leaves = sorted(key(x) for x in codes); xs = {l: i * 0.85 for i, l in enumerate(leaves)}
for n in reversed(nodes):
    if n not in xs:
        k = [xs[m] for m in nodes[1:] if par(m) == n]; xs[n] = sum(k) / len(k)
at = {n: (xs[n], 0 if n == "all" else len(n) * 0.85) for n in nodes}
edges = [(par(n), n) for n in nodes[1:]]
have = {"all"}; best = 0
def pic(hi=None, ok=None): return graph(edges, nodes=nodes, at=at, directed=True, hi=hi, ok=ok, dim=[n for n in nodes if n not in have])
show(2, array(codes), pic(), note="These codes are below 32, so five bits are enough to draw. The solution does the same with 30, where the upper bits are all 0.")
for x in codes:
    s = key(x)
    if len(have) > 1:
        node = "all"; gain = 0; walked = []
        for i in range(W):
            pre = "" if node == "all" else node
            bit = int(s[i]); other = pre + str(1 - bit); took = other in have
            node = other if took else pre + str(bit)
            walked.append(node); gain |= (1 << (W - 1 - i)) if took else 0
            if x == 28:
                show(11 if took else 13, pic(node, ok=walked[:-1]), vars(x=x, bits=s, gain=gain), note=(f"28 has a {bit} here and a branch with {1 - bit} exists, so take it and gain {1 << (W - 1 - i)}." if took else f"28 has a {bit} here and no code below offers a {1 - bit}, so follow the {bit}. No gain."), **({"ask": ("The next bit of 28 is 1. Is there a 0 branch here?", ["no, only 1", "yes"])} if i == 1 else {}))
        partner = int(node, 2); best = max(best, gain)
        show(14, pic(ok=walked), vars(x=x, partner=partner, gain=gain, best=best), note=f"Best earlier partner of {x} is {partner}, rating {gain}. Best so far: {best}.")
    for i in range(W): have.add(s[:i + 1])
    show(17, pic([s[:i + 1] for i in range(W)]), vars(inserted=x, bits=s), note=f"Insert {x} as {s}, so later codes can pair with it.")
show(18, array(codes, ok=[1, 4]), vars(best=best), note="The strongest pairing is 17 with 12, rating 29. Every code walked down the tree once instead of meeting every other code.")
