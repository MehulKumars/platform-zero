---
title: Books in the wrong order
pattern: Sorting
level: 3
core: yes
lesson: dsa/sorting
sig: misplaced(books:int[])->int
time: O(n log n)
space: O(n)
decoys: O(n²), O(n), O(n log² n)
limits: up to 20,000 books
---
A librarian wants a score for how badly a shelf is mixed up. Each book has a number, and on a perfect shelf the numbers never go down from left to right. Count the pairs of books, next to each other or not, where the book on the left has a **larger** number than the book on the right. Two copies with the same number are not a wrong pair. Given the numbers from left to right, return the count. An empty shelf or a single book scores 0.
== cases
[3, 1, 4, 2] => 3
[5, 5, 5] => 0
[4, 3, 2, 1] => 6
[]
[7]
[2, 2, 1, 1]
[1, 3, 5, 2, 4, 6]
== notes
The wrong pairs are (3, 1), (3, 2) and (4, 2).
Equal numbers are never a wrong pair.
Every one of the 6 pairs is wrong.
== hint
Cut the shelf in two. Which wrong pairs lie inside one half, and which ones use both halves?
== hint
For pairs across the halves, the order inside each half doesn't matter. If both halves are sorted, one right book that's smaller than a left book is also smaller than every left book after it.
== hint
Write merge sort and let it return a count too. When you take a book from the right half first, add the number of books still waiting in the left half.
== solution
def misplaced(books):
    def sort(xs):
        if len(xs) <= 1:
            return xs, 0
        mid = len(xs) // 2
        left, a = sort(xs[:mid])
        right, b = sort(xs[mid:])
        merged, i, j, pairs = [], 0, 0, a + b
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                merged.append(left[i])
                i += 1
            else:
                merged.append(right[j])
                j += 1
                pairs += len(left) - i
        return merged + left[i:] + right[j:], pairs

    return sort(books)[1]
== brute
def misplaced(books):
    return sum(books[i] > books[j] for i in range(len(books)) for j in range(i + 1, len(books)))
== gen
def gen(rng, n):
    top = rng.choice([2, 5, 100]); return [[rng.randint(1, top) for _ in range(n - 1 + rng.randint(0, 6))]]
def big(rng):
    xs = list(range(20000)); rng.shuffle(xs); return [xs]
== slow
def misplaced(books):
    count = 0
    for i in range(len(books)):
        for j in range(i + 1, len(books)):
            if books[i] > books[j]:
                count += 1
    return count
== wrong
def misplaced(books):
    return sum(books[i] > books[i + 1] for i in range(len(books) - 1))
== approach
The direct way compares every book with every book to its right: about n²/2 comparisons. It asks of each pair separately, although one comparison can often answer for many pairs.

Cut the shelf in half. A wrong pair is either inside the left half, inside the right half, or has one book in each. The first two are the same problem on a shorter shelf. For the third kind, rearranging books **within** a half changes nothing: every left book is still left of every right book. So you may sort both halves first.

Now merge the sorted halves. Compare the front books of each.

1. If the left one is smaller or equal, take it. It forms no wrong pair with anything left on the right.
2. If the right one is smaller, take it. It's also smaller than every book still waiting in the left half, because those are sorted. Add that many pairs at once.

Each cross pair is counted exactly once, at the moment its right book is taken. The sorting that counting needs is done by the merge itself, which gives merge sort with one extra line.

The shelf is halved about log n times, and each level of merging handles n books, so the time is O(n log n). The merged lists take O(n) space.
== pitfalls
Counting only neighbours misses most pairs: `[4, 3, 2, 1]` has 6 wrong pairs, not 3.
Take from the left on a tie (`<=`). With `<`, `[5, 5, 5]` counts equal books as wrong.
Add `len(left) - i`, not 1. In `[3, 4, 1]` the book 1 is wrong with both 3 and 4.
Don't forget the counts returned by the two halves.
== follow
How few swaps of neighbouring books sort the shelf?
Exactly this count. Swapping two neighbours that are in the wrong order removes one wrong pair and touches no other pair, and as long as any wrong pair exists, some neighbours are wrong. So the same merge gives the answer.
== follow
Count only pairs where the left number is more than twice the right one.
Sort the halves the same way, but count in a separate pass before merging. For each left book, move a pointer through the right half past every book with `2 * right < left`. The pointer only moves forward, so each level is still O(n).
== draw
books = [5, 2, 4, 1, 3, 6]
show(2, array(books), note="Count the pairs where a larger number stands left of a smaller one. The shelf is cut in halves until each piece is one book.")
asked = [0]
def sort(xs):
    if len(xs) <= 1: return xs, 0
    mid = len(xs) // 2
    left, a = sort(xs[:mid])
    right, b = sort(xs[mid:])
    merged, i, j, pairs = [], 0, 0, a + b
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i]); i += 1
        else:
            r = right[j]; gain = len(left) - i
            merged.append(r); j += 1; pairs += gain
            asked[0] += 1
            show(17, array(left, name="left, sorted", dim=range(i), hi=range(i, len(left))), array(right, name="right, sorted", hi=j - 1, dim=range(j - 1)), vars(pairs=pairs), note=f"{r} is smaller than {left[i]}, the front of the left half. The left half is sorted, so {r} is smaller than all {gain} books still waiting there: add {gain}.", ask=(f"How many wrong pairs does taking {r} add?", [str(gain), str(gain + 1)]) if asked[0] in (2, 4) else None)
    result = merged + left[i:] + right[j:]
    show(18, array(result, name="merged", ok=range(len(result))), vars(**{"inside halves": a + b, "across": pairs - a - b, "pairs": pairs}), note=f"The piece {xs} is now sorted as {result}. It has {pairs} wrong pairs in total.")
    return result, pairs
total = sort(books)[1]
show(20, array(books), vars(pairs=total), note=f"The shelf has {total} wrong pairs. Each was counted once, when its two books first met in a merge.")
