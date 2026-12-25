---
title: Find the motif
pattern: String matching
level: 2
core: yes
lesson: dsa/string-matching
sig: starts(song:str, motif:str)->int[]
time: O(n + m)
space: O(m)
decoys: O(n · m), O(n log m), O(n²)
limits: song up to 60,000 notes, motif 1 to 60,000 notes
---
A field recorder has turned a long birdsong into a string, one letter per note. A researcher wants to know every place where a short motif is sung.

Return every position in `song`, counting from 0, where `motif` starts, in increasing order. Occurrences may overlap, and each one counts. If the motif never appears, or the song is empty or shorter than the motif, return an empty list. The motif has at least one note.
== cases
"abababcab", "abab" => [0, 2]
"aaaa", "aa" => [0, 1, 2]
"chirp", "trill" => []
"", "a" => []
"ab", "abc" => []
"aabaaabaaab", "aaab" => [3, 7]
"aabaabaaa", "aabaa" => [0, 3]
"xyz", "xyz" => [0]
== notes
The motif starts at 0 and again at 2, sharing the two notes in between.
Three overlapping copies of "aa".
None of the motif appears as a whole.
== hint
When the motif breaks off after matching several notes, what do you already know about the last notes of the song you read?
== hint
They are the start of the motif. The longest start of the motif that is also the end of that matched part tells you how much you can keep.
== hint
First, for each prefix of the motif, store the length of its longest proper prefix that is also its suffix. Then walk the song once with a count of matched notes, and fall back through that table on a mismatch.
== solution
def starts(song, motif):
    back = [0] * len(motif)
    k = 0
    for i in range(1, len(motif)):
        while k and motif[i] != motif[k]:
            k = back[k - 1]
        if motif[i] == motif[k]:
            k += 1
        back[i] = k
    found = []
    k = 0
    for i, note in enumerate(song):
        while k and note != motif[k]:
            k = back[k - 1]
        if note == motif[k]:
            k += 1
        if k == len(motif):
            found.append(i - len(motif) + 1)
            k = back[k - 1]
    return found
== brute
def starts(song, motif):
    return [i for i in range(len(song) - len(motif) + 1) if song[i:i + len(motif)] == motif]
== gen
def gen(rng, n):
    motif = "".join(rng.choice("ab") for _ in range(rng.randint(1, 5)))
    return ["".join(rng.choice([motif, "a", "b", motif[:2]]) for _ in range(n)), motif]
def big(rng):
    return ["a" * 60000, "a" * 20000 + "b"]
== slow
def starts(song, motif):
    found = []
    for i in range(len(song) - len(motif) + 1):
        j = 0
        while j < len(motif) and song[i + j] == motif[j]:
            j += 1
        if j == len(motif):
            found.append(i)
    return found
== wrong
def starts(song, motif):
    found = []
    k = 0
    for i, note in enumerate(song):
        if note != motif[k]:
            k = 0
        if note == motif[k]:
            k += 1
        if k == len(motif):
            found.append(i - len(motif) + 1)
            k = 0
    return found
== approach
The first solution tries every start in the song and compares note by note. After a mismatch it moves the start by one and reads the same notes of the song again. With a song of all `a` and a motif of many `a` then `b`, nearly every note is read thousands of times.

But those notes are already known. If `k` notes matched and the next one fails, the last `k` notes of the song **are** `motif[:k]`. The next possible start must line up an earlier part of the motif with the end of them. So you need the longest proper prefix of `motif[:k]` that is also its suffix. "Proper" means shorter than the whole.

That depends only on the motif, so compute it once for every `k`, in a table called `back`. It is built by the same matching, run on the motif against itself.

1. Fill `back` for the motif.
2. Walk the song, keeping `k`, the number of motif notes matched.
3. On a mismatch, set `k = back[k - 1]` and try again.
4. When `k` reaches the motif's length, record the start and fall back the same way.

No longer prefix is skipped, so no start is missed. The song is never reread. `k` rises at most once per note and each fallback lowers it, so all fallbacks together are at most n. The total is O(n + m) time and O(m) space.
== pitfalls
Going back to `k = 0` on a mismatch loses starts. In `"aaaab", "aaab"`, the fourth `a` breaks the match, but the last two `a`s before it still count. Resetting to 0 finds nothing.

After a full match, don't reset to 0 either: `"aaaa", "aa"` would give `[0, 2]`. Set `k = back[k - 1]`.

Fall back with `while`, not `if`. One step may still not fit the new note: with `if`, searching `"aabaa"` for `"aaa"` reports a match that isn't there.
== follow
Is the motif made of one shorter block repeated, like `abcabc`?
Let m be its length and p = m − back[m − 1]. The motif is a repeated block exactly when p is smaller than m and divides m, and the block is the first p notes.
== follow
Search for a thousand motifs in one song.
Put all motifs in a trie and give every node a fallback link to the longest suffix that is also in the trie. This is the Aho-Corasick algorithm, which reads the song once for all of them.
== draw
song, motif = "abababcab", "abab"
back = [0, 0, 1, 2]
show(2, array(motif, name="motif"), array(back, name="back"), note="`back[i]` is how long a start of the motif also ends at position i. For `abab` that's `ab`, 2 letters, at the last place.")
found, k = [], 0
for i, note_ in enumerate(song):
    while k and note_ != motif[k]:
        old = k; k = back[k - 1]
        show(14, array(song, name="song", hi=i, window=(i - k, i - 1)), array(motif, name="motif", hi=k), vars(k=k, found=found), note=f"`{note_}` doesn't continue {old} matched notes. Keep the {k} that still line up" + ("." if k else ", so start again."))
    hit = note_ == motif[k]
    if hit: k += 1
    full = k == len(motif)
    if full: found.append(i - len(motif) + 1)
    show(18 if full else 16 if hit else 15, array(song, name="song", hi=i, window=(i - k + 1, i)), array(motif, name="motif", ok=range(k)), vars(k=k, found=found), note=(f"All {len(motif)} notes match, so the motif starts at {found[-1]}. Keep the last 2, `ab`, for an overlapping copy." if full else f"`{note_}` matches, so the count of matched notes is {k}." if hit else f"`{note_}` can't even start the motif. Move on."), ask=("After this full match, what does k become?", ["2", "0", "3"]) if i == 3 else None)
    if full: k = back[k - 1]
show(20, array(song, name="song", ok=range(6)), vars(found=found), note="The song was read once, left to right. The starts are 0 and 2.")
