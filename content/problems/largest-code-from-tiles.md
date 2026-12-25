---
title: The largest tile code
pattern: Sorting
level: 2
core: no
lesson: dsa/sorting
sig: largest_code(tiles:int[])->str
time: O(n log n)
space: O(n)
decoys: O(n!), O(n²), O(n)
limits: up to 15,000 tiles; each shows a whole number from 0 to 1,000,000,000, without leading zeros
---
In a puzzle room, a box of number tiles opens a lock. Players must lay **all** the tiles in one row, so that the digits, read left to right, form the largest possible number. A tile can't be turned or split.

Given the numbers on the tiles, return that number as text, because it can be very long. If every tile is 0, return `"0"`, not a string of zeros. If there are no tiles, return `""`.
== cases
[4, 40, 9] => "9440"
[12, 121] => "12121"
[0, 0] => "0"
[]
[3, 30, 34]
[8, 89, 898]
[10, 2]
[0, 5, 0]
== notes
9 goes first, then 4 before 40, since 440 beats 404.
12 then 121 reads 12121, which beats 12112.
Two zero tiles spell the number zero, written once.
== hint
You have only two tiles, 4 and 40. How do you decide which goes first?
== hint
For two tiles next to each other, only the two joined strings matter: a then b, or b then a. That rule can be used to order the whole row.
== hint
Turn the numbers into text, sort with a comparison that puts `a` first when `a + b > b + a`, join, and treat the all-zero row separately.
== solution
from functools import cmp_to_key

def order(a, b):
    first, second = a + b, b + a
    return (second > first) - (first > second)

def largest_code(tiles):
    words = [str(t) for t in tiles]
    words.sort(key=cmp_to_key(order))
    code = "".join(words)
    if code.startswith("0"):
        return "0"
    return code
== brute
def largest_code(tiles):
    from itertools import permutations
    if not tiles: return ""
    return str(max(int("".join(map(str, p))) for p in permutations(tiles)))
== gen
def gen(rng, n):
    pool = rng.choice([[0, 1, 10, 100], [3, 30, 34, 303, 33], [0], list(range(40)), [12, 121, 1212, 21]])
    return [[rng.choice(pool) for _ in range(min(n - 1, 6))]]
def big(rng): return [[rng.randint(1, 1000000000) for _ in range(15000)]]
== slow
def largest_code(tiles):
    words = [str(t) for t in tiles]
    for i in range(len(words)):
        for j in range(i + 1, len(words)):
            if words[j] + words[i] > words[i] + words[j]:
                words[i], words[j] = words[j], words[i]
    return "".join(words)
== wrong
def largest_code(tiles):
    return "".join(sorted(map(str, tiles), reverse=True))
== wrong
def largest_code(tiles):
    from functools import cmp_to_key
    words = [str(t) for t in tiles]
    words.sort(key=cmp_to_key(lambda a, b: 1 if a + b < b + a else -1))
    return "".join(words)
== approach
Trying every row of tiles and keeping the largest is correct, but there are n! rows. Sorting the numbers from large to small puts 40 before 4 and gives 404. Sorting the texts in reverse alphabetical order fixes that pair and then fails on others: it puts 30 before 3, giving 303 where 330 is possible.

So ask a smaller question. Take two tiles `a` and `b` that stand next to each other. Swapping them changes only that stretch of the row, and the two versions have the same length. So the row with `a + b` is at least as large exactly when the text `a + b` is at least `b + a`.

In a best row, no neighbouring pair can improve by swapping. This comparison is also consistent: if `a` goes before `b` and `b` before `c`, then `a` goes before `c`. It behaves like comparing the values you get by repeating each tile's digits forever. That means an ordinary sort can use it.

1. Turn every number into text.
2. Sort with "`a` first when `a + b > b + a`".
3. Join. If the result starts with `0`, every tile was zero.

Sorting needs O(n log n) comparisons, each on two short strings of bounded length. The texts take O(n) space.
== pitfalls
Sorting by numeric value or by plain reverse text order is wrong: `[3, 30, 34]` must give `"34330"`.
`[0, 0]` joins to `"00"`. Return `"0"` when the joined text starts with a zero.
Don't compare only the first digits. `[8, 89, 898]` needs the whole joined strings.
== follow
Why is it enough that neighbours are in the right order?
Because the comparison is transitive, neighbours in the right order means every pair is in the right order. Any other row can be turned into the sorted one by swapping wrongly ordered neighbours, and no such swap makes the number smaller. So the sorted row is at least as large as every other row.
== follow
What if you only need the smallest number, and it must not start with 0?
Reverse the comparison. Then, if the first tile is 0 and some tile isn't, move the best non-zero tile to the front: try each non-zero tile as the first one, keeping the rest in sorted order, and take the smallest result.
== draw
words = ["3", "30", "34", "5", "9"]
show(8, array(words, name="tiles"), note="Work on the tiles as text, so that two of them can be joined.")
row = []
asked = 0
for i, w in enumerate(words):
    row.append(w)
    j = len(row) - 1
    show(9, array(row, name="row so far", hi=j), note=f"Tile {w} joins the row at the end. Now it moves left while swapping with its neighbour gives a larger number. A library sort compares other pairs, but by the same rule.")
    while j > 0:
        a, b = row[j - 1], row[j]
        swap = a + b < b + a
        asked += 1
        show(5, array(row, name="row so far", hi=[j - 1, j]), vars(**{"left first": a + b, "right first": b + a}), note=f"{a + b} against {b + a}: {'the right tile must go first, so they swap.' if swap else 'the left tile stays in front, so ' + b + ' has found its place.'}", ask=(f"Which order of {a} and {b} is larger?", [b + a, a + b] if swap else [a + b, b + a]) if asked in (1, 3) else None)
        if not swap: break
        row[j - 1], row[j] = b, a
        j -= 1
code = "".join(row)
show(10, array(row, name="row", ok=range(len(row))), vars(code=code), note=f"Every neighbouring pair is now in its better order, so the row reads {code}.")
