---
title: Two pointers
goal: Discard candidates for good by moving one of two positions.
min: 45
needs: dsa/arrays, dsa/hashing
---
You're looking for two prices that add up to a gift card's value, in a list that's **sorted**. Hashing would do it with \(O(n)\) extra memory. The sorted order offers something better. A "pointer" here is nothing more than a position in the list, held in a variable.

@sim pointers {"mode":"two"}
Move the left or right pointer until the two numbers add up to the target. Before each click, say what the move gives up.
== why
If the sum is too small, the left number is too small even with the largest partner still available. Moving `left` drops it for good.
@end

## One comparison, a whole row gone

Start from the brute force: try every pair. Put the first item of the pair on the rows of a grid and the second on the columns. There are \(n(n-1)/2\) squares to check. Now look at what one sum tells you when the list is sorted.

@viz Crossing out the grid of pairs
The square for row `i`, column `j` holds `a[i] + a[j]`. Grey squares are ruled out without being checked.
== code
left, right = 0, len(a) - 1
while left < right:
    s = a[left] + a[right]
    if s == target:
        break
    if s < target:
        left += 1
    else:
        right -= 1
== draw
a, target = [1, 3, 4, 6, 8, 11], 10
n = len(a)
gone, checked = set((i, j) for i in range(n) for j in range(n) if j <= i), set()
def board(hi=None):
    return grid([[a[i] + a[j] if (i, j) in checked else "" for j in range(n)] for i in range(n)], dim=list(gone - ({hi} if hi else set())), hi=[hi] if hi else [], row_names=a, col_names=a, name=f"pairs, target {target}")
left, right = 0, n - 1
show(1, board(), array(a, left=left, right=right), note="15 pairs could be the answer. We look at the top right square first: the smallest item with the largest.")
while left < right:
    s = a[left] + a[right]; checked.add((left, right))
    extra = {}
    if left == 0 and s > target:
        extra = dict(ask=(f"{a[left]} + {a[right]} = {s}, too big. What can be crossed out?", [f"the whole column of {a[right]}", f"the whole row of {a[left]}", "only this square"]))
    show(3, board((left, right)), array(a, left=left, right=right), vars(sum=s), note=f"`{a[left]} + {a[right]} = {s}`.", **extra)
    if s == target:
        show(5, board((left, right)), array(a, ok=[left, right]), vars(sum=s, checks=len(checked)), note=f"Found, after {len(checked)} checks out of 15.")
        break
    if s < target:
        gone |= {(left, j) for j in range(n)}
        show(7, board(), array(a, left=left + 1, right=right, dim=range(left + 1)), note=f"Too small. {a[right]} is the largest partner left, so {a[left]} falls short with every partner. Its row goes.")
        left += 1
    else:
        gone |= {(i, right) for i in range(n)}
        show(9, board(), array(a, left=left, right=right - 1, dim=range(right, n)), note=f"Too big. {a[left]} is the smallest partner left, so {a[right]} overshoots with every partner. Its column goes.")
        right -= 1
@end

That grid is the proof. The **invariant** is: every answer not yet ruled out lies between `left` and `right`. It holds at the start, when the range is the whole list. Suppose `a[left] + a[right]` is too small. Every other partner `a[k]` in the range is at most `a[right]`, so `a[left] + a[k]` is too small as well. `left` is in no answer, and moving past it keeps the invariant. "Too big" is the mirror image.

Each step drops one item, so there are at most `n - 1` steps: \(O(n)\). If the pointers meet, every item has been ruled out and there's no such pair.

@rule When a pointer may move
You may move past an item only after you've shown it can't be part of any answer you still want. If you can't give that reason, two pointers isn't proven for this problem.
@end

@quiz Which of these uses of two pointers are mistakes?
+ Running it on an unsorted list to find a pair sum | Right, a mistake. "Every other partner is at most `a[right]`" is false without order, so the move proves nothing.
+ After a sum that's too small, moving `left` up and `right` down together | Right, a mistake. The sum showed that `a[left]` is useless. It showed nothing against `a[right]`, which may belong to the answer.
- Sorting first when you only need to know whether a pair exists | Fine. It costs O(n log n) and then the search is valid.
+ Sorting first and returning the pointer positions as positions in the original list | Right, a mistake. Sorting moves items. Carry the old positions along, or use a dictionary.
@end

## Water between walls

The same kind of argument works without sorting. Walls of different heights stand at positions 0, 1, 2 and so on. Two of them hold (distance between them) × (height of the **lower** one). Which two hold most?

Start as wide as possible. Now one wall has to move inwards, and the width shrinks. If you keep the lower wall and move the taller one, the height can't rise above the lower wall, so every such pair holds less than the one you have. The lower wall has had its best chance. Drop it.

@viz The lower wall moves
== code
left, right = 0, len(h) - 1
best = 0
while left < right:
    best = max(best, (right - left) * min(h[left], h[right]))
    if h[left] < h[right]:
        left += 1
    else:
        right -= 1
== draw
h = [3, 7, 2, 6, 5, 4]
left, right, best = 0, len(h) - 1, 0
while left < right:
    water = (right - left) * min(h[left], h[right]); best = max(best, water)
    low = left if h[left] < h[right] else right
    extra = {}
    if left == 1 and right == 5:
        extra = dict(ask=(f"Walls of height {h[left]} and {h[right]}. Which one moves?", [f"the one of height {h[low]}", f"the one of height {h[left + right - low]}"]))
    show(4, array(h, name="heights", left=left, right=right, window=(left, right)), vars(width=right - left, height=h[low], water=water, best=best), note=f"{right - left} wide and {h[low]} high: {water}. Wall {h[low]} is the lower one, so no narrower pair with it can do better.", **extra)
    if h[left] < h[right]: left += 1
    else: right -= 1
show(3, array(h, name="heights", left=left, right=right), vars(best=best), note=f"The pointers met. The most water is {best}.")
@end

@code py Most water
Return the largest amount of water any two walls can hold.
== starter
def most_water(h):
    left, right = 0, len(h) - 1
    best = 0
    return best
== solution
def most_water(h):
    left, right = 0, len(h) - 1
    best = 0
    while left < right:
        best = max(best, (right - left) * min(h[left], h[right]))
        if h[left] < h[right]:
            left += 1
        else:
            right -= 1
    return best
== tests
check("example", most_water([1, 8, 6, 2, 5, 4, 8, 3, 7]), 49)
check("two walls", most_water([3, 5]), 3)
check("one wall", most_water([4]), 0)
check("tall in the middle", most_water([1, 2, 100, 100, 2, 1]), 100)
class Walls(list):
    reads = 0
    def __getitem__(self, i):
        Walls.reads += 1
        if Walls.reads > 100000: raise AssertionError("too many pairs tried: drop one wall each step")
        return list.__getitem__(self, i)
check("5,000 walls in one pass", most_water(Walls([9] * 5000)), 44991)
== wrong
def most_water(h):
    left, right = 0, len(h) - 1
    best = 0
    while left < right:
        best = max(best, (right - left) * min(h[left], h[right]))
        if h[left] > h[right]:
            left += 1
        else:
            right -= 1
    return best
== wrong
def most_water(h):
    best = 0
    for i in range(len(h)):
        for j in range(i + 1, len(h)):
            best = max(best, (j - i) * min(h[i], h[j]))
    return best
== hint
Start with the widest pair. Which of the two walls limits the water?
== hint
Keeping the lower wall can't help: every other partner is closer and the water can't get higher. Move past it.
== why
If both walls are equal, either may move: any better pair needs both of them replaced by something taller.
@end

## Both pointers going the same way

Here the two positions are the **reader** and the **writer** you met with arrays. The invariant: `a[:write]` is the finished output for everything read so far. In a sorted list equal items sit together, so a new value is one that differs from the **last one kept**.

@viz Keeping one of each
== code
write = 1
for read in range(1, len(a)):
    if a[read] != a[write - 1]:
        a[write] = a[read]
        write += 1
== draw
a = [2, 2, 5, 5, 5, 7, 9, 9]
write = 1
show(1, array(a, ok=0, write=write), note="The first item is always kept, so both start at position 1.")
for read in range(1, len(a)):
    new = a[read] != a[write - 1]
    extra = {}
    if read == 5:
        extra = dict(ask=("`read` is on 7 and the last kept value is 5. What happens?", ["7 is written at position 2, and write moves on", "nothing is written"]))
        show(3, array(a, ok=range(write), read=read, write=write), note="Compare with `a[write - 1]`.", **extra)
    if new:
        a[write] = a[read]; write += 1
        show(4, array(a, ok=range(write), read=read, write=write), note=f"{a[write - 1]} differs from the last kept value, so it's copied to position {write - 1}.")
    else:
        show(3, array(a, ok=range(write), read=read, write=write, bad=read), note=f"{a[read]} repeats the last kept value. Only `read` moves.")
show(None, array(a, ok=range(write), dim=range(write, len(a))), vars(kept=write), note=f"The first {write} slots are the answer. What's after them is leftovers.")
@end

@code py Remove repeats in place
`dedupe(a)` gets a sorted list. Move one copy of each value to the front, in order, and return how many there are, `k`. Only `a[:k]` is looked at afterwards. Use no second container.
== starter
def dedupe(a):
    return len(a)
== solution
def dedupe(a):
    if not a:
        return 0
    write = 1
    for read in range(1, len(a)):
        if a[read] != a[write - 1]:
            a[write] = a[read]
            write += 1
    return write
== tests
def run(a):
    k = dedupe(a)
    return a[:k]
check("repeats", run([2, 2, 5, 5, 5, 7, 9, 9]), [2, 5, 7, 9])
check("already distinct", run([1, 2, 3]), [1, 2, 3])
check("all the same", run([4, 4, 4]), [4])
check("an empty list has 0 values", dedupe([]), 0)
check("negatives and zero", run([-3, -3, 0, 0, 8]), [-3, 0, 8])
check("no set or dictionary", "set(" not in src and "{" not in src and "fromkeys" not in src, True)
== wrong
def dedupe(a):
    write = 0
    for read in range(len(a) - 1):
        if a[read] != a[read + 1]:
            a[write] = a[read]
            write += 1
    return write
== wrong
def dedupe(a):
    write = 1
    for read in range(1, len(a)):
        if a[read] != a[write - 1]:
            a[write] = a[read]
            write += 1
    return write
== hint
The first item is always kept. After that, what must a new item differ from?
== hint
Compare `a[read]` with `a[write - 1]`, and handle an empty list first.
== why
Both wrong versions break at an edge. One never writes the last value, and the other claims that an empty list has one item.
@end

## Two lists at once

With two sorted lists, give each its own pointer and advance the one with the **smaller** front item. Merging works this way. So does finding common values: if `a[i] < b[j]`, everything still to come in `b` is at least `b[j]`, so `a[i]` has no partner and can go. The same shape tests whether one string's letters appear in order inside another, advancing in the short string only on a match.

@viz Values in both lists
== code
i = j = 0
while i < len(a) and j < len(b):
    if a[i] < b[j]:
        i += 1
    elif a[i] > b[j]:
        j += 1
    else:
        common.append(a[i]); i += 1; j += 1
== draw
a, b, common = [2, 4, 7, 9, 12], [4, 5, 9, 14], []
i = j = 0
while i < len(a) and j < len(b):
    extra = {}
    if a[i] == 7:
        extra = dict(ask=(f"`a[i]` is 7 and `b[j]` is {b[j]}. Which pointer moves?", ["j", "i"] if b[j] < 7 else ["i", "j"]))
    line = 4 if a[i] < b[j] else 6 if a[i] > b[j] else 8
    note = f"{a[i]} < {b[j]}: {a[i]} can't appear later in `b`." if a[i] < b[j] else f"{a[i]} > {b[j]}: {b[j]} can't appear later in `a`." if a[i] > b[j] else f"Both are {a[i]}. Record it and move both, since both are now used."
    show(line, array(a, name="a", i=i, dim=range(i)), array(b, name="b", j=j, dim=range(j)), stack(common, name="common"), note=note, **extra)
    if a[i] < b[j]: i += 1
    elif a[i] > b[j]: j += 1
    else: common.append(a[i]); i += 1; j += 1
show(None, array(a, name="a", dim=range(i)), array(b, name="b", dim=range(j)), stack(common, name="common"), note="One list is used up, so nothing more can be common to both. At most len(a) + len(b) steps.")
@end

## Three that cancel out

Now find all triples with sum 0, listing each set of values once. Three loops are \(O(n^3)\). Sort, fix the first item, and what's left is a pair search for `-a[i]` in the items after it: `n` searches of \(O(n)\) each, \(O(n^2)\) in total.

Sorting also puts equal values side by side, which is how repeats are avoided. Skip a first value that equals the one before. After a hit, move both pointers (with two of the three fixed, the third is decided) and keep moving `left` while it sits on the value it just used.

@viz Fix one, search for the other two
== code
a.sort()
for i in range(len(a) - 2):
    if i and a[i] == a[i - 1]:
        continue
    left, right = i + 1, len(a) - 1
    while left < right:
        s = a[i] + a[left] + a[right]
        if s < 0: left += 1
        elif s > 0: right -= 1
        else:
            found.append((a[i], a[left], a[right]))
            left += 1; right -= 1
            while left < right and a[left] == a[left - 1]:
                left += 1
== draw
a, found = sorted([1, -2, 0, 1, -2, 4]), []
show(1, array(a), note="Sorted first.")
for i in range(len(a) - 2):
    if i and a[i] == a[i - 1]:
        show(4, array(a, i=i, dim=range(i)), note=f"`a[{i}]` is {a[i]} again. Every triple starting with {a[i]} has been found, so skip it.", ask=(f"The next first value is {a[i]}, the same as before. Search again?", ["no, it would find the same triples", "yes, it's a different position"]))
        continue
    left, right = i + 1, len(a) - 1
    while left < right:
        s = a[i] + a[left] + a[right]
        show(7, array(a, i=i, left=left, right=right, dim=range(i), hi=[i, left, right]), stack(found, name="found"), vars(sum=s), note=f"`{a[i]} + {a[left]} + {a[right]} = {s}`: " + ("too small, `left` moves." if s < 0 else "too big, `right` moves." if s > 0 else "a triple."))
        if s < 0: left += 1
        elif s > 0: right -= 1
        else:
            found.append((a[i], a[left], a[right])); left += 1; right -= 1
            while left < right and a[left] == a[left - 1]: left += 1
show(None, array(a), stack(found, name="found"), note="Each set of values appears once.")
@end

@spot py This search reports some triples twice. Which line is to blame?
== code
def triples(nums):
    nums = sorted(nums)  ~~ sorting is what makes the pointer moves valid
    found = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:  ~~ this correctly skips a repeated first value
            continue
        left, right = i + 1, len(nums) - 1
        while left < right:
            total = nums[i] + nums[left] + nums[right]
            if total < 0:  ~~ too small, so the left value can't be used
                left += 1
            elif total > 0:
                right -= 1
            else:
                found.append([nums[i], nums[left], nums[right]])
                left += 1  #!!
    return found
== why
Moving one step isn't enough. In `[-2, 0, 0, 2, 2]` the next `left` is another 0 and `right` is still 2, so the same triple is added again. After moving, keep going while `nums[left] == nums[left - 1]`.
@end

## Palindromes: inwards or outwards

A **palindrome** reads the same both ways. To check one, compare the two ends and move inwards until the pointers meet. To **find** the longest palindrome inside a text, go the other way: pick a centre and move outwards while the letters match. A centre is a letter (odd length) or a gap between letters (even length), so there are `2n - 1` of them. Each costs \(O(n)\) at most: \(O(n^2)\) time and \(O(1)\) space, against \(O(n^3)\) for checking every substring (every unbroken piece of the text).

@viz Growing from two of the centres
== code
while left >= 0 and right < len(s) and s[left] == s[right]:
    left -= 1
    right += 1
== draw
s = "xabbab"
for left, right, what in [(2, 2, "the letter at 2"), (2, 3, "the gap between 2 and 3")]:
    show(1, array(s, left=left, right=right), note=f"Centre: {what}.", **(dict(ask=("Which centre will find the longer palindrome, the letter `b` at 2 or the gap between the two `b`s?", ["the gap", "the letter"])) if left == right else {}))
    while left >= 0 and right < len(s) and s[left] == s[right]:
        show(2, array(s, ok=range(left, right + 1), left=left, right=right), vars(palindrome=s[left:right + 1]), note=f"`{s[left]}` matches `{s[right]}`, so `{s[left:right + 1]}` is a palindrome. Step outwards.")
        left -= 1; right += 1
    stop = "an end of the text" if left < 0 or right >= len(s) else f"`{s[left]}` and `{s[right]}`, which differ"
    show(1, array(s, ok=range(left + 1, right), bad=[k for k in (left, right) if 0 <= k < len(s)]), vars(longest_here=s[left + 1:right]), note=f"Stopped at {stop}. A wider palindrome would contain this mismatch, so there's none from this centre.")
@end

## Three regions

To rearrange a list around a value `p` (smaller, then equal, then larger) in one pass, keep three pointers. Everything before `lo` is smaller, from `lo` to `i - 1` is equal, from `i` to `hi` is unseen, and after `hi` is larger. Each round shrinks the unseen part by one. When it's empty, the list is arranged.

@viz Smaller, equal, unseen, larger
Here `p` is 5.
== code
lo, i, hi = 0, 0, len(a) - 1
while i <= hi:
    if a[i] < p:
        a[lo], a[i] = a[i], a[lo]
        lo += 1; i += 1
    elif a[i] > p:
        a[i], a[hi] = a[hi], a[i]
        hi -= 1
    else:
        i += 1
== draw
a, p = [5, 9, 2, 5, 1, 8], 5
lo, i, hi = 0, 0, len(a) - 1
def view():
    d = array(a, ok=range(lo), hi=range(lo, i), bad=range(hi + 1, len(a)), lo=lo, i=i if i < len(a) else None)
    d["at"].append(["hi", hi])
    return d
show(1, view(), note="`hi` marks the end of the unseen part. At the start everything is unseen.")
asked = False
while i <= hi:
    x = a[i]; extra = {}
    if x > p and not asked:
        asked = True
        show(6, view(), note=f"{x} is larger than 5 and will be swapped to the back.", ask=("After swapping it with `a[hi]`, does `i` move?", ["no, the item that arrived hasn't been looked at", "yes, this position is done"]))
    if x < p:
        a[lo], a[i] = a[i], a[lo]; lo += 1; i += 1
        show(5, view(), note=f"{x} is smaller: swap it to the front region. What comes back to position {i - 1} is an equal item already seen, or {x} itself.")
    elif x > p:
        a[i], a[hi] = a[hi], a[i]; hi -= 1
        show(8, view(), note=f"{x} goes behind `hi`. The new `a[i]`, {a[i]}, is unseen, so `i` stays.")
    else:
        i += 1
        show(10, view(), note=f"{x} is equal: it stays, and `i` moves on.")
show(None, view(), note="Nothing is unseen: smaller, equal, larger.")
@end

@predict py What does this print after four rounds?
a = [2, 0, 2, 1, 0]
lo, i, hi = 0, 0, len(a) - 1
for _ in range(4):
    if a[i] < 1:
        a[lo], a[i] = a[i], a[lo]
        lo += 1
        i += 1
    elif a[i] > 1:
        a[i], a[hi] = a[hi], a[i]
        hi -= 1
    else:
        i += 1
print(a, lo, i, hi)
== output
[0, 0, 1, 2, 2] 2 2 2
== why
Round 1 swaps the first 2 to the back and leaves `i` at 0. Rounds 2 and 3 each meet a 0 and move both `lo` and `i`. Round 4 meets a 2 and swaps it with position 3, so `hi` drops to 2 and `i` stays.
== step 4 9 10
| a = [0, 0, 2, 1, 2]
| lo, i, hi = 0, 0, 3
Round 1: `a[0]` is 2. It changes places with `a[4]`, a 0.
== step 4 5
| lo, i, hi = 1, 1, 3
Round 2: the 0 is swapped with itself.
== step 4 5
| lo, i, hi = 2, 2, 3
Round 3: the next 0, the same way.
== step 9 10
| a = [0, 0, 1, 2, 2]
| lo, i, hi = 2, 2, 2
| out: [0, 0, 1, 2, 2] 2 2 2
Round 4: `a[2]` is 2 and swaps with `a[3]`.
@end

## Trapped rain

Now bars of width 1 stand side by side and rain fills the dips. The water on top of bar `i` reaches the lower of two heights: the tallest bar at or left of `i`, and the tallest at or right of it. Subtract the bar itself.

Finding both maxima afresh for every bar is \(O(n^2)\). Storing them in two lists is \(O(n)\) time and space. To get \(O(1)\) space, come in from both ends with two running maxima, and ask at each step: for which end bar do I already know enough?

@code py Trapped water
Return the total water held, using \(O(1)\) extra space. Before you code, decide which side you can settle when `left_max` is smaller than `right_max`, and why.
== starter
def trapped(h):
    left, right = 0, len(h) - 1
    left_max = right_max = total = 0
    return total
== solution
def trapped(h):
    left, right = 0, len(h) - 1
    left_max = right_max = total = 0
    while left <= right:
        left_max = max(left_max, h[left])
        right_max = max(right_max, h[right])
        if left_max <= right_max:
            total += left_max - h[left]
            left += 1
        else:
            total += right_max - h[right]
            right -= 1
    return total
== tests
check("one dip", trapped([3, 0, 2]), 2)
check("several dips", trapped([4, 1, 0, 3, 1, 5]), 11)
check("a slope holds nothing", trapped([1, 2, 3]), 0)
check("empty", trapped([]), 0)
check("uneven ends", trapped([2, 0, 0, 9]), 4)
import tracemalloc
big = [3, 0, 2] * 3000
tracemalloc.start()
got = trapped(big)
peak = tracemalloc.get_traced_memory()[1]
tracemalloc.stop()
check("9,000 bars", got, 11998)
check("no extra lists", peak < 30000, True)
== wrong
def trapped(h):
    n = len(h)
    lm, rm = h[:], h[:]
    for i in range(1, n):
        lm[i] = max(lm[i - 1], h[i])
    for i in range(n - 2, -1, -1):
        rm[i] = max(rm[i + 1], h[i])
    return sum(min(a, b) - x for a, b, x in zip(lm, rm, h))
== wrong
def trapped(h):
    left, right = 0, len(h) - 1
    left_max = right_max = total = 0
    while left <= right:
        left_max = max(left_max, h[left])
        right_max = max(right_max, h[right])
        if left_max > right_max:
            total += left_max - h[left]
            left += 1
        else:
            total += right_max - h[right]
            right -= 1
    return total
== hint
If `left_max` is 3 and `right_max` is 5, can the true right maximum of the left bar be below 3?
== hint
It can't: there's already a bar of height 5 to its right. So the left bar's water is `left_max - h[left]`. Settle it and move `left`.
== hint
Loop while `left <= right`, and update both maxima before comparing them.
== why
The side with the smaller maximum is the one whose answer is certain. The other maximum may still grow, but growing doesn't change which of the two is lower.
@end

@open In two or three sentences: when `left_max <= right_max`, why is the water on the left bar exactly `left_max - h[left]`, although you haven't seen the bars between the pointers?
== model
The water level on a bar is the smaller of the tallest bar on its left and the tallest on its right. Its left maximum is `left_max`, exactly, because every bar to the left has been read. Its right maximum is at least `right_max`, which is at least `left_max`, so whatever hides between the pointers, the smaller of the two is `left_max`.
== rubric
- Says the left maximum is known exactly
- Says the right maximum is at least right_max, so it can't be lower than left_max
- Concludes that the unseen bars can't change the smaller of the two
@end

@viz The smaller maximum decides
== code
while left <= right:
    left_max = max(left_max, h[left])
    right_max = max(right_max, h[right])
    if left_max <= right_max:
        total += left_max - h[left]
        left += 1
    else:
        total += right_max - h[right]
        right -= 1
== draw
h = [3, 1, 0, 2, 5, 1, 4]
left, right, lm, rm, total = 0, len(h) - 1, 0, 0, 0
done = []
while left <= right:
    lm, rm = max(lm, h[left]), max(rm, h[right])
    go = lm <= rm
    at = left if go else right
    add = (lm if go else rm) - h[at]
    extra = {}
    if len(done) == 1:
        extra = dict(ask=(f"`left_max` is {lm} and `right_max` is {rm}. Which bar gets settled?", ["the left one" if go else "the right one", "the right one" if go else "the left one"]))
    show(4, array(h, name="bars", left=left, right=right, dim=done), vars(left_max=lm, right_max=rm, total=total), note="Compare the two maxima.", **extra)
    total += add; done.append(at)
    show(5 if go else 8, array(h, name="bars", left=left, right=right, hi=at, dim=done[:-1]), vars(left_max=lm, right_max=rm, added=add, total=total), note=f"The {'left' if go else 'right'} maximum is the lower one, so bar {at} holds {lm if go else rm} - {h[at]} = {add}.")
    if go: left += 1
    else: right -= 1
show(None, array(h, name="bars"), vars(total=total), note=f"Every bar has been settled once. Total: {total}.")
@end

@why Why sort at all, if it costs O(n log n)
Order is information, and these methods spend it. Sorting once costs \(O(n \log n)\), which is cheaper than the \(O(n^2)\) of trying pairs, and then each comparison can rule out many of them. You give up the original positions. When you need those, or the data arrives one item at a time, a hash table is usually the better trade.
@end

@ask
? How do I decide which pointer to move?
Ask which of the two items can't be part of any better answer, and say why. If neither can be ruled out, this isn't the right method.
? Do the pointers have to start at the ends?
No. Ends for pairs in sorted data, both at the front for read and write, one per list for two lists, a shared centre for palindromes.
? Is four-number sum the same idea?
Yes. Sort, fix two with loops, and run the pair search: O(n³), with the same skipping of equal values.
@end

@card Sorted list, sum of a pair too small. Why can the left item be thrown away? :: Even the largest remaining partner isn't enough, so no partner is.
@card Most water between two walls: which wall moves, and why? :: The lower one. Any narrower pair that keeps it can't hold more.
@card What is the invariant of a read and write pointer pair? :: Everything before write is the finished output for the items read so far.
@card Triples that sum to zero: how do you avoid repeats? :: Sort, skip a first value equal to the one before, and after a hit skip past equal left values.
