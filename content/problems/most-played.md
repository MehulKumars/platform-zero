---
title: Most played songs
pattern: Heap
level: 2
core: yes
lesson: dsa/heaps
sig: most_played(plays:int[], k:int)->int[]
time: O(n log k)
space: O(n)
decoys: O(n · k), O(n²), O(k)
limits: up to 20,000 plays; 1 ≤ k ≤ number of different songs
---
A music app logs one song id every time a song is played. `plays` is that log. Return the ids of the `k` songs played most often, most played first. If two songs have the same count, the smaller id comes first. The log always holds at least `k` different songs, so it's never empty.
== cases
[7, 3, 7, 1, 3, 7], 2 => [7, 3]
[5, 4], 2 => [4, 5]
[1], 1 => [1]
[9, 9, 2, 2, 5], 1 => [2]
[3, 8, 8, 1, 1, 8, 3], 3 => [8, 1, 3]
== notes
Song 7 was played 3 times and song 3 twice.
Both were played once, so the smaller id goes first.
There's only one song.
== hint
Which number do you need for each song before you can compare two songs?
== hint
After counting, you only care about the best `k` songs. A song that's weaker than `k` others can be forgotten for good.
== hint
Keep at most `k` songs in a heap with the weakest of them on top: lowest count, and among equals the largest id. Each new song only has to beat that one.
== solution
import heapq
from collections import Counter

def most_played(plays, k):
    counts = Counter(plays)
    return heapq.nsmallest(k, counts, key=lambda s: (-counts[s], s))
== brute
def most_played(plays, k):
    return sorted(set(plays), key=lambda s: (-plays.count(s), s))[:k]
== gen
def gen(rng, n):
    xs = [rng.randint(0, 6) for _ in range(n + 2)]; return [xs, rng.randint(1, len(set(xs)))]
def big(rng):
    xs = list(range(20000)); rng.shuffle(xs); return [xs, 10000]
== slow
def most_played(plays, k):
    counts = {}
    for p in plays:
        counts[p] = counts.get(p, 0) + 1
    out = []
    while len(out) < k:
        best = None
        for s in counts:
            if best is None or counts[s] > counts[best] or (counts[s] == counts[best] and s < best):
                best = s
        out.append(best)
        del counts[best]
    return out
== wrong
from collections import Counter
def most_played(plays, k):
    return [s for s, _ in Counter(plays).most_common(k)]
== approach
Most people count the plays, then look through all the counts for the best song, remove it, and repeat `k` times. Every round reads every remaining song again, although almost nothing changed since the last round. With `d` different songs that's about `d · k` steps.

The observation: a song that is already beaten by `k` other songs can never be in the answer. So while reading the counts, you only need to remember the best `k` seen so far, and the one question about a new song is whether it beats the weakest of them.

A heap answers that. It keeps its smallest item on top and can replace it in about `log k` steps.

1. Count the plays in one pass.
2. Put songs into a heap that holds at most `k`, with the weakest on top.
3. When it grows past `k`, pop the top.
4. Sort the survivors from best to worst.

`heapq.nsmallest` with the key `(-count, id)` does steps 2 to 4 for you. Counting is O(n), and each of the `d ≤ n` songs costs at most O(log k), so O(n log k). The counts take O(n) space.
== pitfalls
Ignoring the tie rule. `Counter.most_common` keeps ties in the order they were first seen, so `[5, 4]` with `k = 2` gives `[5, 4]` instead of `[4, 5]`.
In a size-`k` heap built by hand, the top must be the **weakest** song. With tuples that's `(count, -id)`: in `[9, 9, 2, 2, 5]` song 9 has to be popped before song 2.
Calling `plays.count(s)` for every song reads the whole log again each time, which is far too slow with 20,000 different songs.
== follow
Can you avoid the heap and run in O(n)?
Yes. No count can be larger than `n`, so make a list of `n + 1` buckets and drop each song into the bucket of its count. Read the buckets from the top until you have `k` songs. To keep the tie rule you have to visit the ids in increasing order or sort inside a bucket, and that sort brings back a log factor when many songs tie.
== draw
import heapq
plays = [4, 2, 4, 9, 2, 4, 7, 9]; k = 2; counts = {}
show(5, array(plays), note="The log. We want the 2 most played songs. First every song gets a count.")
for i, s in enumerate(plays):
    counts[s] = counts.get(s, 0) + 1
    if i in (0, 2, 4, 7):
        show(5, array(plays, hi=i, dim=range(i)), table(counts, name="counts", hi=s), note=f"After reading play {i + 1}, song {s} has count {counts[s]}. Each play is read once.")
h = []
for s, c in counts.items():
    heapq.heappush(h, (c, -s))
    q = len(h) > k
    show(6, table(counts, name="counts", hi=s), queue([f"{-b}: {a}x" for a, b in sorted(h)], name="kept, weakest first"), note=f"Song {s} with a count of {c} joins the songs being kept." + (" That's one more than we need." if q else " There's still room."), **({"ask": ("Which song gets dropped?", [f"song {-h[0][1]}"] + [f"song {-b}" for a, b in sorted(h)[1:]])} if q else {}))
    if q:
        a, b = heapq.heappop(h)
        show(6, table(counts, name="counts"), queue([f"{-y}: {x}x" for x, y in sorted(h)], name="kept, weakest first"), note=f"Song {-b} is the weakest (fewest plays, and on a tie the larger id), so it's gone for good: {k} songs already beat it.")
res = [-b for a, b in sorted(h, reverse=True)]
show(6, table(counts, name="counts", hi=res[0]), array(res, name="answer", ok=range(k)), note="The survivors, listed from strongest to weakest, are the answer. Songs 2 and 9 tied, and the smaller id stayed.")
