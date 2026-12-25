---
title: No song twice
pattern: Sliding window
level: 2
core: yes
lesson: dsa/sliding-window
sig: longest_fresh(songs:int[])->int
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(n³)
limits: up to 20,000 plays
---
A radio station's log lists the songs it played, in order, each song as a number. A listener wants to know the longest stretch of plays **in a row** in which no song was heard twice. Return how many plays that stretch has. A song may appear many times in the log, as long as it appears once at most inside the stretch. Several stretches may tie, and only the length matters. An empty log gives 0.
== cases
[4, 7, 2, 7, 4, 9, 2] => 4
[5, 5, 5] => 1
[] => 0
[1, 2, 3] => 3
[1, 2, 2, 1] => 2
[3, 8, 1, 3] => 3
[0] => 1
== notes
`2, 7, 4, 9` has four different songs. Every run of five repeats one.
The same song again and again, so only single plays qualify.
Nothing was played.
== hint
You have a stretch with no repeats and the next song is already in it. Which plays have to be given up, and which can stay?
== hint
The start only has to move just past the **earlier copy** of that song. It never has to move backwards, so nothing needs to be checked again.
== hint
Keep a map from each song to the position where it was last played, and the position where the current stretch starts. A copy from before the start doesn't count.
== solution
def longest_fresh(songs):
    last_seen = {}
    start = best = 0
    for i, song in enumerate(songs):
        if song in last_seen and last_seen[song] >= start:
            start = last_seen[song] + 1
        last_seen[song] = i
        best = max(best, i - start + 1)
    return best
== brute
def longest_fresh(songs):
    best = 0
    for i in range(len(songs)):
        for j in range(i + 1, len(songs) + 1):
            if len(set(songs[i:j])) == j - i:
                best = max(best, j - i)
    return best
== slow
def longest_fresh(songs):
    best = 0
    for i in range(len(songs)):
        seen = set()
        for j in range(i, len(songs)):
            if songs[j] in seen:
                break
            seen.add(songs[j])
        best = max(best, len(seen))
    return best
== wrong
def longest_fresh(songs):
    last_seen = {}
    start = best = 0
    for i, song in enumerate(songs):
        if song in last_seen:
            start = last_seen[song] + 1
        last_seen[song] = i
        best = max(best, i - start + 1)
    return best
== wrong
def longest_fresh(songs):
    seen = set()
    best = 0
    for song in songs:
        if song in seen:
            seen = set()
        seen.add(song)
        best = max(best, len(seen))
    return best
== gen
def gen(rng, n): return [[rng.randint(0, 4) for _ in range(n + rng.randint(-1, 3))]]
def big(rng): return [list(range(20000))]
== approach
The first idea is to start at every play and walk right until a song repeats. After starting at play 0 you already know a long piece is free of repeats, then you start at play 1 and check almost all of it again. That's O(n²).

Keep one stretch and only move its ends forward. Add the next song on the right. If it's already inside, every stretch that ends here and contains the earlier copy is invalid. So the start jumps to **just after** that copy.

The start never needs to go back: an earlier start would still include the repeated pair, now and for every later end.

1. Remember where each song was last played.
2. For each play, if its last position is at or after `start`, set `start` to one past it.
3. Record the new position.
4. The stretch from `start` to here is the longest clean one ending here. Keep the largest length.

The best stretch ends somewhere, so taking the longest one for every end finds it. Each play costs one map lookup, giving O(n) time. The map can hold up to n different songs, so O(n) space.
== pitfalls
Jumping to the earlier copy even when it's **before** the start moves the start backwards. In `[4, 7, 2, 7, 4]` the second 4 would drag the start back to position 1 and count two 7s.
Emptying everything on a repeat throws away plays that can stay: `[3, 8, 3, 1]` has the stretch `8, 3, 1`.
The length of the stretch is `i - start + 1`, both ends included.
== follow
Now each song may be heard at most **twice** in the stretch.
The last position isn't enough any more. Keep a count of each song inside the window, and when the new song reaches 3, move the start right, lowering counts, until it's back to 2. The start still only moves forward, so it stays O(n).
== draw
songs = [4, 7, 2, 7, 4, 9, 2]; last = {}; start = best = 0
show(3, array(songs), table({}, name="last_seen"), vars(start=start, best=best), note="Nothing has been played yet. The window starts at position 0 and is empty.")
for i, s in enumerate(songs):
    if i in (3, 4):
        inside = s in last and last[s] >= start
        show(5, array(songs, i=i, hi=i, window=(start, i - 1)), table(last, name="last_seen", hi=s), vars(start=start, best=best), note=f"Song {s} comes next, and it was last played at position {last[s]}.", ask=("Where does the start go?", [f"to {last[s] + 1}", f"it stays at {start}"] if inside else [f"it stays at {start}", f"to {last[s] + 1}"]))
    note = f"Song {s} is new to the window, so the window grows."
    if s in last and last[s] >= start:
        note = f"Song {s} is already in the window at position {last[s]}. The start jumps to {last[s] + 1}, one past that copy, because any stretch holding both copies is invalid."
        start = last[s] + 1
    elif s in last:
        note = f"Song {s} was played at position {last[s]}, but that's before the start at {start}. That copy isn't in the window, so the start stays."
    last[s] = i
    before = best; best = max(best, i - start + 1)
    note += f" The window has {i - start + 1} play{'s' if i > start else ''}, " + (f"a new best." if best > before else f"and the best stays {best}.")
    show(8, array(songs, i=i, hi=i, window=(start, i), dim=range(start)), table(last, name="last_seen", hi=s), vars(start=start, best=best), note=note)
show(9, array(songs), vars(best=best), note=f"Every play was taken as the right end once. The longest clean stretch has {best} plays.")
