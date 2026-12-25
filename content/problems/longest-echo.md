---
title: The longest echo
pattern: String matching
level: 3
core: no
lesson: dsa/string-matching
sig: echo(chant:str)->int
time: O(n log n)
space: O(n)
decoys: O(n²), O(n³), O(n)
limits: up to 30,000 lowercase letters
---
A choir director writes a chant as a string, one letter per syllable. She wants to find the longest phrase that the choir sings at least twice: a run of neighbouring syllables that appears at two different starting positions.

The two copies may overlap, as in `"aaa"`, where `"aa"` occurs twice. Return the length of the longest such phrase. If no syllable repeats, or the chant is empty, return 0.
== cases
"lalalo" => 3
"aaaa" => 3
"abcd" => 0
"" => 0
"a" => 0
"xyzpxyzq" => 3
"abab" => 2
"qrstqrsuqrst" => 4
== notes
"lal" starts at 0 and at 2.
"aaa" starts at 0 and at 1, overlapping itself.
Every syllable appears once.
== hint
If some phrase of length 5 occurs twice, what can you say about length 4? What does that let you do with the answer?
== hint
Yes and no form one clean boundary, so binary search the length. For one length, the question is whether any window of that size appears twice.
== hint
Slide a window of that size and keep a rolling hash of it. Store start positions by hash, and compare the actual text when two hashes agree.
== solution
def echo(chant):
    mod, base = (1 << 61) - 1, 257

    def repeats(size):
        top = pow(base, size - 1, mod)
        code = 0
        seen = {}
        for end, letter in enumerate(chant):
            if end >= size:
                code -= ord(chant[end - size]) * top
            code = (code * base + ord(letter)) % mod
            start = end - size + 1
            if start >= 0:
                for other in seen.get(code, []):
                    if chant[other:other + size] == chant[start:start + size]:
                        return True
                seen.setdefault(code, []).append(start)
        return False

    low, high = 0, max(len(chant) - 1, 0)
    while low < high:
        size = (low + high + 1) // 2
        if repeats(size):
            low = size
        else:
            high = size - 1
    return low
== brute
def echo(chant):
    n = len(chant); best = 0
    run = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(n - 1, i, -1):
            if chant[i] == chant[j]:
                run[i][j] = run[i + 1][j + 1] + 1; best = max(best, run[i][j])
    return best
== gen
def gen(rng, n):
    letters = rng.choice(["a", "ab", "abc", "abcdefgh"])
    return ["".join(rng.choice(letters) for _ in range(rng.randint(0, n * 3)))]
def big(rng):
    part = "".join(rng.choice("ab") for _ in range(8000))
    return [part + "c" + "".join(rng.choice("ab") for _ in range(10000)) + "d" + part]
== slow
def echo(chant):
    best = 0
    for i in range(len(chant)):
        for j in range(i + 1, len(chant)):
            size = 0
            while j + size < len(chant) and chant[i + size] == chant[j + size]:
                size += 1
            best = max(best, size)
    return best
== wrong
def echo(chant):
    best = 0
    for size in range(1, len(chant)):
        pieces = [chant[i:i + size] for i in range(0, len(chant), size)]
        if len(set(pieces)) < len(pieces):
            best = size
    return best
== approach
The first solution compares every pair of starting positions and counts how long they agree. That is about n² / 2 pairs, and the same long stretch is walked again from each of its positions.

Ask a smaller question: does *some* phrase of length L occur twice? If it does, its first L − 1 syllables occur twice too. So the answers run yes, yes, yes, then no for ever, and binary search finds the last yes in about log n questions.

For one length, slide a window and look for a window seen before. Storing each window as text costs L per step. A **rolling hash** avoids that: read the window as a number in base 257, modulo a large prime. Sliding it removes the leading letter's share, multiplies by 257 and adds the new letter, all in constant time.

1. Binary search L from 0 to n − 1.
2. Roll the hash across the chant.
3. When a hash has been seen, compare the two pieces of text. Equal means yes.

Different texts can share a hash, so the comparison keeps the answer correct. With a huge modulus that is rare, so one question takes expected O(n), and the whole search expected O(n log n). The dictionary holds up to n starts: O(n) space.
== pitfalls
Don't cut the chant into blocks of L. Copies can start anywhere and overlap: `"lalalo"` has `"lal"` at 0 and 2.

Take the upper middle, `(low + high + 1) // 2`. With the lower one, `low = size` never moves when `high` is `low + 1`, and `"abab"` loops for ever.

Trusting the hash alone can report a phrase that isn't there, when two different windows collide. Compare the text before answering.
== follow
Return the phrase itself, choosing the first in dictionary order if several are longest.
Run the search for the length as before. Then make one more pass at that length, collect every window that has been seen twice, and take the smallest. The pass costs O(n · L) in the worst case unless you compare candidates by hashes and binary search for their first differing letter.
== follow
The longest phrase that two **different** chants share.
Binary search the length again. For each length put the hashes of the first chant's windows in a dictionary and slide over the second, comparing text on a hit.
== draw
chant = "lalalo"
low, high = 0, len(chant) - 1
show(20, array(chant), vars(low=low, high=high), note="The answer is between 0 and 5: a phrase that occurs twice is shorter than the chant.")
while low < high:
    size = (low + high + 1) // 2
    show(22, array(chant, window=(0, size - 1)), vars(low=low, high=high, size=size), note=f"Ask about length {size}, the upper middle of {low} to {high}.")
    seen, yes = {}, False
    for start in range(len(chant) - size + 1):
        piece = chant[start:start + size]
        if piece in seen:
            yes = True
            show(16, array(chant, window=(start, start + size - 1), ok=range(seen[piece], seen[piece] + size)), table(seen, name="seen windows", hi=piece), vars(size=size), note=f'"{piece}" at {start} was already seen at {seen[piece]}. The hashes agree and so does the text: yes.')
            break
        seen[piece] = start
        show(17, array(chant, window=(start, start + size - 1)), table(seen, name="seen windows", hi=piece), vars(size=size), note=f'"{piece}" is new. Remember where it starts.')
    if yes: low = size
    else: high = size - 1
    show(24 if yes else 26, array(chant), vars(low=low, high=high), note=f"Length {size} repeats, so the answer is at least {size}." if yes else f"No window of length {size} appears twice, and no longer one can either.", ask=("Length 3 repeats. Which lengths are still possible?", ["3, 4 or 5", "only 3", "1, 2 or 3"]) if size == 3 else None)
show(27, array(chant), vars(low=low), note=f"`low` and `high` met: the longest echo has {low} syllables.")
