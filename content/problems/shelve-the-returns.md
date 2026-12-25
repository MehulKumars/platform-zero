---
title: Clearing withdrawn books
pattern: Arrays
level: 1
core: yes
lesson: dsa/arrays
sig: clear_shelf(books:int[], gone:int)->void
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 0 to 100,000 codes, each at least 1; change the list in place
---
A library's shelf list holds one code per slot, and several copies share a code. The title with code `gone` has been withdrawn. Change the list **in place**: move every other code to the front, keeping their order, and set each slot left over at the end to 0. The list keeps its length, so the codes before the first 0 show how many books remain. Return nothing. An empty list stays empty.
== cases
[4, 7, 4, 9, 2], 4 => [7, 9, 2, 0, 0]
[5, 5, 5], 5 => [0, 0, 0]
[1, 2], 8 => [1, 2]
[], 3 => []
[6, 6, 1], 6 => [1, 0, 0]
[3, 8, 8], 8 => [3, 0, 0]
[9, 2, 9, 9, 1], 9 => [2, 1, 0, 0, 0]
== notes
Both 4s go, and 7, 9 and 2 slide forward in their old order.
Every copy is withdrawn, so only empty slots remain.
Code 8 isn't on the shelf, so nothing moves.
== hint
After the withdrawn books are gone, where does the first remaining code belong? And the second?
== hint
A kept code never moves backwards: its new slot is at or before its old one. So you can write it into the same list without destroying anything you still need.
== hint
Keep a write position: the number of codes kept so far. Read every slot, copy the kept ones to the write position, then fill the rest with 0.
== solution
def clear_shelf(books, gone):
    write = 0
    for code in books:
        if code != gone:
            books[write] = code
            write += 1
    for i in range(write, len(books)):
        books[i] = 0
== brute
def clear_shelf(books, gone):
    kept = list(filter(lambda code: code != gone, books))
    books[:] = kept + [0] * (len(books) - len(kept))
== gen
def gen(rng, n):
    return [[rng.randint(1, 3) for _ in range(rng.randint(0, n + 3))], rng.randint(1, 4)]
def big(rng):
    return [[1] * 50000 + [2] * 50000, 2]
== slow
def clear_shelf(books, gone):
    while gone in books:
        books.remove(gone)
        books.append(0)
== wrong
def clear_shelf(books, gone):
    for i, code in enumerate(books):
        if code == gone:
            books.pop(i)
            books.append(0)
== wrong
def clear_shelf(books, gone):
    i, end = 0, len(books)
    while i < end:
        if books[i] == gone:
            end -= 1
            books[i] = books[end]
            books[end] = 0
        else:
            i += 1
== wrong
def clear_shelf(books, gone):
    write = 0
    for code in books:
        if code != gone:
            books[write] = code
            write += 1
== approach
The first idea is usually to find a withdrawn code, delete it, and repeat. Deleting from the middle of a list makes every later item step one slot forward. With many copies, the same books are shifted again and again, once for each deletion in front of them, which can cost O(n²).

A kept book only needs to move once. Its final slot is the number of kept books before it. That number is never larger than its current position, so writing it there can only overwrite a slot you've already read.

1. Keep `write`, the number of codes kept so far. It starts at 0.
2. Read the slots from left to right.
3. If the code isn't `gone`, copy it to `books[write]` and add 1 to `write`.
4. After reading everything, set every slot from `write` to the end to 0.

At every moment the slots before `write` hold exactly the kept codes seen so far, in order. When reading finishes, that's all of them.

Each slot is read once and written at most twice, so the time is O(n). The only extra storage is a position and the current code: O(1).
== pitfalls
Removing items while looping over the same list skips the neighbour that slides into the gap. In `[4, 4, 7]` with `gone = 4`, the second 4 survives.

Filling each hole with the last item is fast but scrambles the order. `[4, 7, 9]` with `gone = 4` must give `[7, 9, 0]`, not `[9, 7, 0]`.

Forgetting to clear the tail leaves old copies behind: `[4, 7]` with `gone = 4` would stay as `[7, 7]`.

Writing `books = [...]` inside the function makes a new list. The caller's list doesn't change.
== follow
Order no longer matters and very few copies are withdrawn. Can you write less?
Keep an end position. When a slot holds `gone`, move the last unchecked code into it, shorten the end and check the same slot again. The number of moves is then the number of withdrawn copies, not the number of books after the first one.
== follow
Several codes are withdrawn at once. What changes?
Put the withdrawn codes in a set and test `code not in withdrawn`. The walk stays O(n), and the set costs space in proportion to the number of withdrawn codes.
== draw
books = [4, 7, 4, 9, 2, 4]
gone = 4
write = 0
show(2, array(books, write=write), vars(gone=gone), note="`write` marks the slot for the next book we keep. Nothing has been kept yet.")
for read, code in enumerate(list(books)):
    keep = code != gone
    show(4, array(books, ok=range(write), hi=read, read=read, write=write), vars(gone=gone), note=f"Slot {read} holds {code}. " + ("It stays in the library." if keep else "It's withdrawn, so `write` doesn't move."), ask=("What happens to this code?", [f"copy it to slot {write}", "leave it and move on"] if keep else ["leave it and move on", f"copy it to slot {write}"]) if read in (1, 2) else None)
    if keep:
        books[write] = code
        write += 1
        show([5, 6], array(books, ok=range(write), write=write), vars(gone=gone), note=f"{code} is copied to slot {write - 1}. That slot had already been read, so nothing is lost.")
for i in range(write, len(books)):
    books[i] = 0
show(8, array(books, ok=range(write), dim=range(write, len(books))), vars(kept=write), note=f"The first {write} slots are the books that remain, in order. The rest are set to 0.")
