---
title: Longest stripe after painting
pattern: Sliding window
level: 2
core: yes
lesson: dsa/sliding-window
sig: stripe(tiles:str, k:int)->int
time: O(n)
space: O(1)
decoys: O(n²), O(26 · n²), O(n log n)
limits: up to 30,000 capital letters; k from 0
---
A wall has a row of tiles, and each capital letter in `tiles` is one tile's colour. You may repaint at most `k` tiles, each to any colour you like. Return the length of the longest stretch of neighbouring tiles that can end up all one colour. Using fewer than `k` repaints is fine. Several stretches may tie, and only the length matters. An empty wall gives 0.
== cases
"AABABBA", 1 => 4
"ABAB", 2 => 4
"ABC", 0 => 1
"", 3 => 0
"A", 0 => 1
"ABBBCBB", 1 => 6
"AAAB", 5 => 4
== notes
Repaint the lone B in `AABA` to get `AAAA`. No stretch of 5 needs only one repaint.
Two repaints make the whole wall one colour.
With no paint, only a stretch that already has one colour counts, and here each is 1 long.
== hint
Pick any stretch of tiles. If you want it in one colour, which colour should you choose, and how many tiles would you have to repaint?
== hint
The cheapest choice is the commonest colour in the stretch, so it needs `length - count of that colour` repaints. If a stretch needs more than `k`, every longer stretch containing it does too.
== hint
Keep a window and the count of each colour inside it. Add the tile on the right, and while the window needs more than `k` repaints, remove tiles from the left.
== solution
def stripe(tiles, k):
    counts = {}
    left = best = 0
    for right, c in enumerate(tiles):
        counts[c] = counts.get(c, 0) + 1
        while right - left + 1 - max(counts.values()) > k:
            counts[tiles[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
== brute
def stripe(tiles, k):
    best = 0
    for i in range(len(tiles)):
        for j in range(i + 1, len(tiles) + 1):
            w = tiles[i:j]
            if len(w) - max(w.count(c) for c in w) <= k: best = max(best, j - i)
    return best
== slow
def stripe(tiles, k):
    best = 0
    for i in range(len(tiles)):
        counts = {}
        top = 0
        for j in range(i, len(tiles)):
            counts[tiles[j]] = counts.get(tiles[j], 0) + 1
            top = max(top, counts[tiles[j]])
            if j - i + 1 - top <= k:
                best = max(best, j - i + 1)
    return best
== gen
def gen(rng, n): return ["".join(rng.choice("ABC") for _ in range(n)), rng.randint(0, 3)]
def big(rng): return ["".join(rng.choice("ABCDE") for _ in range(30000)), 6000]
== approach
The first idea is to check every stretch: count its colours, and it works if the tiles outside the commonest colour number at most `k`. Every start counts almost the same tiles again, so it costs O(n²) or worse.

For any stretch, `repaints = length - count of the commonest colour`. Making a stretch longer never lowers that number, since each new tile adds 1 to the length and at most 1 to the top count. So once a stretch needs too much paint, so does anything longer that contains it.

That allows a window whose ends only move forward.

1. Add the tile on the right to the window's counts.
2. While `length - top count` is more than `k`, remove the leftmost tile.
3. The window is now the longest valid one ending here. Keep the largest length.

A start that was removed would still need too much paint for any later end, so no answer is lost.

Each tile enters and leaves once. Finding the top count looks at 26 numbers at most, a fixed amount, so the time is O(n) and the space O(1).
== pitfalls
Count colours inside the **window**, not in the whole wall. In `AAAABBBB` with k 0, the wall has 4 of each but a window holds only what's inside it.
Choosing the colour of the first tile is wrong: in `ABBB` with k 1 the answer is 4, painting the first tile.
Forgetting to lower the count of the tile that leaves makes the window think it needs less paint than it does.
== follow
Can you avoid looking for the top count at every step?
Yes. Keep the largest count ever seen and never lower it. The answer only grows when a window has a higher count than any before, so a stale, too large value can't produce a longer window than one that really existed. The inner `while` then becomes a single `if`.
== draw
tiles = "AABABBA"; k = 1; counts = {}; left = best = 0; asked = 0
show(3, array(tiles), vars(k=k, best=0), note="One repaint is allowed. The window is empty.")
for right, c in enumerate(tiles):
    counts[c] = counts.get(c, 0) + 1
    need = right - left + 1 - max(counts.values())
    q = None
    if need > k and asked == 0:
        q = ("This window needs too many repaints. What happens?", ["tiles leave from the left", "the window starts again, empty"]); asked = 1
    show(5, array(tiles, right=right, left=left, window=(left, right), hi=right), table(counts, name="counts", hi=c), vars(repaints=need, best=best), note=f"{c} enters. The window has {right - left + 1} tile{'s' if right > left else ''}, {max(counts.values())} of them in its commonest colour, so it needs {need} repaint{'' if need == 1 else 's'}" + (f", more than {k}." if need > k else ", which is allowed."), ask=q)
    while right - left + 1 - max(counts.values()) > k:
        gone = tiles[left]; counts[gone] -= 1; left += 1
        need = right - left + 1 - max(counts.values())
        show(7, array(tiles, right=right, left=left, window=(left, right), dim=range(left)), table(counts, name="counts", hi=gone), vars(repaints=need, best=best), note=f"{gone} leaves from the left and its count drops. Now the window needs {need} repaint{'' if need == 1 else 's'}. A window starting at the old position would need too many for every later tile too.")
    before = best; best = max(best, right - left + 1)
    if best > before and right >= 2:
        show(9, array(tiles, window=(left, right), ok=range(left, right + 1)), vars(best=best), note=f"The window is valid and {best} long, longer than any before it.", ask=("Is a stretch of 5 possible on this wall with one repaint?", ["no", "yes"]) if best == 4 else None)
show(10, array(tiles), vars(best=best), note=f"Every tile has been the right end. The longest stripe is {best}.")
