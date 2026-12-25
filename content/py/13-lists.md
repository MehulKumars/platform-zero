---
title: Lists, tuples and slices
goal: Read, change and slice sequences without off-by-one errors.
min: 30
---
@predict py Positions and slices
stops = ["Mill", "Park", "Quay", "Rose", "Town"]
print(stops[0], stops[-1])
print(stops[1:3])
print(stops[3:])
== output
Mill Town
['Park', 'Quay']
['Rose', 'Town']
== why
You've done this with strings, and lists follow the same rules. Positions start at 0, negative ones count from the end, and a slice stops **before** its second number.
@end

A **list** holds any number of values in order. The values can be of any type, even mixed. Unlike a string, a list can be **changed** after it's made: items can be replaced, added and taken out.

## Reading and slicing

For slices, it helps to number the **gaps between items** instead of the items.

```
   "Mill"  "Park"  "Quay"  "Rose"  "Town"
 0       1       2       3       4       5
```

`stops[1:3]` cuts at gap 1 and gap 3 and gives what lies between: `Park` and `Quay`. The number of items is 3 minus 1.

@rule Indexes and slices
1. `xs[i]` is one item. Valid `i` runs from `-len(xs)` to `len(xs) - 1`. Anything else raises `IndexError`.
2. `xs[a:b]` is a **new list** of the items from position `a` up to, not including, `b`.
3. A missing `a` means the start and a missing `b` means the end, so `xs[:]` is a copy of the whole list.
4. A slice never raises `IndexError`. Numbers past either end are cut back to fit, and if nothing lies between, the result is `[]`.
5. `xs[a:b:step]` takes every `step`-th item. A negative step walks backwards: `xs[::-1]` is the list reversed.
@end

## Changing a list

You can assign to one position, or to a whole slice. A slice on the left of `=` is replaced by whatever items are on the right, and without a step the two don't need to be the same length. `del` removes a position or a slice.

@predict py Assigning into a list
xs = [10, 20, 30, 40, 50]
xs[0] = 11
xs[1:3] = [99]
del xs[-1]
print(xs)
== output
[11, 99, 40]
== why
Work through the lines in order.
== step 1
| xs = [10, 20, 30, 40, 50]
The starting list, with five items.
== step 2
| xs = [11, 20, 30, 40, 50]
One position replaced.
== step 3
| xs = [11, 99, 40, 50]
The two items in positions 1 and 2 are taken out and one item goes in, so the list is shorter.
== step 4
| xs = [11, 99, 40]
`del` with -1 removes the last item.
== step 5
| out: [11, 99, 40]
Three items are left.
@end

Most changes are made with **methods**, the functions you call with a dot.

| Call | What it does | What it gives back |
|---|---|---|
| `xs.append(x)` | adds `x` as one item at the end | `None` |
| `xs.extend(ys)` | adds every item of `ys` at the end | `None` |
| `xs.insert(i, x)` | puts `x` before position `i` | `None` |
| `xs.pop()` or `xs.pop(i)` | takes out the last item, or item `i` | that item |
| `xs.remove(x)` | takes out the **first** item equal to `x`, `ValueError` if none | `None` |
| `xs.index(x)` | finds the first position of `x`, `ValueError` if none | the position |
| `xs.count(x)` | counts items equal to `x` | a number |

`x in xs`, `len(xs)`, `min(xs)`, `max(xs)` and `sum(xs)` work too, and change nothing.

@walk py append, + and extend
== code
crew = ["Ana"]
crew.append("Bo")
crew.append(["Cy", "Di"])
print(crew)
more = crew + ["Ed"]
crew.extend("Fi")
print(crew)
print(more)
== step 1
| crew = ['Ana']
A list with one name in it.
== step 2
| crew = ['Ana', 'Bo']
`append` adds its argument as one item.
== step 3
| ask: How long is crew after appending the list ["Cy", "Di"]? :: 3 | 4
| crew = ['Ana', 'Bo', ['Cy', 'Di']]
One argument, so one new item, and that item is itself a list.
== step 4
| out: ['Ana', 'Bo', ['Cy', 'Di']]
The printout shows the inner brackets.
== step 5
| more = ['Ana', 'Bo', ['Cy', 'Di'], 'Ed']
`+` leaves `crew` alone and builds a **new** list.
== step 6
| crew = ['Ana', 'Bo', ['Cy', 'Di'], 'F', 'i']
`extend` walks through its argument and adds each item. The items of a string are its characters.
== step 7
| out: ['Ana', 'Bo', ['Cy', 'Di'], 'F', 'i']
The longer `crew`.
== step 8
| out: ['Ana', 'Bo', ['Cy', 'Di'], 'Ed']
`more` was built before the `extend`, so it has no `F` or `i`.
@end

@spot py The list of tasks disappears. Which line is to blame?
== code
tasks = ["wash", "cook"]  ~~ an ordinary list
tasks = tasks.append("shop")  #!!
print("Tasks:", tasks)  ~~ this only shows what tasks holds, which is None by now
== why
`append` changes the list and returns `None`. Line 2 then points the name `tasks` at that `None`. Write `tasks.append("shop")` on a line of its own. The same goes for `extend`, `insert`, `remove` and the `sort` method.
@end

@why Why changing methods return None
If `append` returned the list, `b = a.append(3)` would look like it made a second, longer list and left `a` as it was. In fact there would be one list with two names. Returning `None` makes that line fail early and visibly. The cost is that you can't chain calls such as `xs.append(1).append(2)`.
@end

## Don't remove while looping

@predict py Removing every even number. What's left?
numbers = [1, 2, 4, 5, 6]
for n in numbers:
    if n % 2 == 0:
        numbers.remove(n)
print(numbers)
== options
[1, 5]
[1, 4, 5]
[1, 4, 5, 6]
== output
[1, 4, 5]
== why
The loop walks by **position**, while the items are sliding to the left underneath it.
== step 2
| numbers = [1, 2, 4, 5, 6]
| n = 1
Position 0 holds 1. It's odd, so nothing happens.
== step 4
| n = 2
| numbers = [1, 4, 5, 6]
Position 1 holds 2. Removing it moves 4, 5 and 6 one place left.
== step 2
| n = 5
The loop moves to position 2, which now holds 5. The 4 slid into position 1 and is never looked at.
== step 4
| n = 6
| numbers = [1, 4, 5]
Position 3 holds 6, which is removed. There's no position 4, so the loop ends.
@end

The reliable way is to build a new list of the items you want to keep.

@code py Keep the passing marks
Write `passing(marks, lowest)`. It returns a new list with the marks that are at least `lowest`, in the same order. The list you're given must not change.
== starter
def passing(marks, lowest):
    for m in marks:
        if m < lowest:
            marks.remove(m)
    return marks
== solution
def passing(marks, lowest):
    kept = []
    for m in marks:
        if m >= lowest:
            kept.append(m)
    return kept
== tests
check("keeps the passing ones", passing([70, 30, 55], 40), [70, 55])
check("two failures in a row", passing([10, 20, 90], 40), [90])
check("exactly the limit passes", passing([40], 40), [40])
check("none pass", passing([1, 2, 3], 40), [])
mine = [5, 80]
passing(mine, 40)
check("the original is untouched", mine, [5, 80])
== wrong
def passing(marks, lowest):
    kept = []
    for m in marks:
        if m > lowest:
            kept.append(m)
    return kept
== wrong
def passing(marks, lowest):
    for m in marks[:]:
        if m < lowest:
            marks.remove(m)
    return marks
== hint
Start with an empty list and add the marks that qualify.
== why
Looping over a copy, `marks[:]`, stops the skipping, but it still destroys the caller's list. Building a new list solves both.
@end

## Tuples

A **tuple** is an ordered group that can't be changed. You index, slice and loop over it like a list, but there's no `append`, and assigning to a position raises `TypeError`.

The **comma** makes a tuple (except the empty one, `()`). The parentheses are there to group, and are often needed to keep the commas together.

```py
point = (3, 4)
also = 3, 4        # the same tuple
one = (5,)         # a tuple with one item
five = (5)         # only the number 5
empty = ()
```

**Unpacking** puts the items of a list or tuple into separate names. The number of names has to match, unless one of them has a star: that one takes whatever is left over, as a list.

@fill py Fill the gaps so the output matches
== code
record = ("Iris", 1994, "Kochi")
name, year, [[city]] = record
scores = [9, 7, 6, 4]
best, [[*others]] = scores
single = (name[[,]])
print(city, best, others, single)
== output
Kochi 9 [7, 6, 4] ('Iris',)
== why
Three items need three names. `*others` collects the rest into a list, which may be empty. `(name,)` is a tuple, while `(name)` would be the string itself.
@end

Use a **list** for many things of the same kind, where the number varies: all the marks, all the file names. Use a **tuple** for one record with a fixed shape, where each position means something: `(x, y)`, or `(name, year, city)`.

@why Why there are two
A list is for a collection that grows and shrinks. A tuple promises that its items stay put, so Python lets you use a tuple of numbers or strings as the key of a dictionary (a lookup table you'll meet soon), which you couldn't do with a list: if a key changed after it was filed, the dictionary couldn't find it again. The promise also tells a reader that position 1 will always mean the same thing.

The promise covers which objects the tuple holds. A list inside a tuple can still change: with `pair = ("Iris", [])`, `pair[1].append(5)` is allowed.
@end

## Comparing lists

`==` is `True` when two lists have the same length and equal items in the same order. `<` compares position by position and lets the **first difference** decide, the way words are ordered in a dictionary. So `[1, 9] < [2, 0]` is `True`, and a list that runs out first counts as smaller: `[1, 2] < [1, 2, 0]`. Tuples compare the same way.

## What's cheap and what isn't

A list is one long row of slots, each pointing at a value, so Python can jump straight to any position. `xs[500]` costs the same in a list of a thousand or a million, and `append` is almost always as quick. `insert(0, x)` and `pop(0)` are different: every other item has to shift one place. `x in xs` may have to look at all of them.

@code py Rotate a list
Return a new list with the last `k` items moved to the front: `rotate([1, 2, 3, 4], 1)` gives `[4, 1, 2, 3]`. `k` is 0 or more and may be larger than the list, and the list may be empty.
== starter
def rotate(xs, k):
    pass
== solution
def rotate(xs, k):
    if not xs:
        return []
    k = k % len(xs)
    return xs[len(xs) - k:] + xs[:len(xs) - k]
== tests
check("by one", rotate([1, 2, 3, 4], 1), [4, 1, 2, 3])
check("by zero", rotate([1, 2, 3], 0), [1, 2, 3])
check("by more than the length", rotate([1, 2, 3], 4), [3, 1, 2])
check("by far more than the length", rotate([1, 2, 3], 7), [3, 1, 2])
check("empty", rotate([], 3), [])
xs = [1, 2]
rotate(xs, 1)
check("the original is untouched", xs, [1, 2])
== wrong
def rotate(xs, k):
    return xs[-k:] + xs[:-k]
== wrong
def rotate(xs, k):
    return xs[len(xs) - k:] + xs[:len(xs) - k]
== hint
Cut the list at one gap, then join the two pieces the other way round.
== hint
Rotating a list of 3 by 4 does the same as rotating it by 1. Which operator gives you that?
== why
`xs[-k:]` looks right, but when `k` is 0 it means `xs[0:]`, the whole list, and `xs[:-0]` is empty. Counting from the front avoids that special case. `k % len(xs)` handles large `k`, and the empty check comes first because `% 0` raises an error.
@end

@code py Second largest
Return the second largest **different** value in a list of numbers, or `None` if there aren't two different values. For `[5, 9, 9, 2]` the answer is 5.
== starter
def second_largest(numbers):
    pass
== solution
def second_largest(numbers):
    best = None
    second = None
    for n in numbers:
        if best is None or n > best:
            second = best
            best = n
        elif n != best and (second is None or n > second):
            second = n
    return second
== tests
check("a repeated maximum", second_largest([5, 9, 9, 2]), 5)
check("the largest comes last", second_largest([1, 2, 3]), 2)
check("only one value", second_largest([4, 4, 4]), None)
check("empty", second_largest([]), None)
check("negatives", second_largest([-5, -2, -9]), -5)
check("zero is a real answer", second_largest([0, 3]), 0)
== wrong
def second_largest(numbers):
    best = 0
    second = 0
    for n in numbers:
        if n > best:
            second = best
            best = n
        elif n != best and n > second:
            second = n
    return second
== wrong
def second_largest(numbers):
    best = None
    second = None
    for n in numbers:
        if best is None or n > best:
            second = best
            best = n
        elif second is None or n > second:
            second = n
    return second
== hint
Keep two names while you walk the list: the best so far and the second best so far.
== hint
When a new best appears, the old best becomes second.
== hint
A value equal to the best must not become second. Starting both at `None` also copes with negative numbers.
== why
One pass is enough. Starting at 0 breaks on negative lists, and forgetting `n != best` reports 9 as the second largest of `[9, 9]`.
@end

@code py Merge two sorted lists
`a` and `b` are each already in increasing order. Return one new list with all their items in increasing order. Don't use `sort` or `sorted`: walk through both lists once, taking the smaller front item each time. Leave `a` and `b` as they were.
== starter
def merge(a, b):
    pass
== solution
def merge(a, b):
    result = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result.append(a[i])
            i += 1
        else:
            result.append(b[j])
            j += 1
    result.extend(a[i:])
    result.extend(b[j:])
    return result
== tests
check("interleaved", merge([1, 4, 6], [2, 3, 7]), [1, 2, 3, 4, 6, 7])
check("one entirely before the other", merge([1, 2, 3], [7, 8]), [1, 2, 3, 7, 8])
check("duplicates are all kept", merge([1, 2], [2, 2]), [1, 2, 2, 2])
check("one is empty", merge([], [5, 8]), [5, 8])
check("the other is empty", merge([5], []), [5])
check("one ends much earlier", merge([1], [2, 3, 4]), [1, 2, 3, 4])
a = [1, 3]
b = [2]
merge(a, b)
check("the inputs are untouched", [a, b], [[1, 3], [2]])
== wrong
def merge(a, b):
    result = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result.append(a[i])
            i += 1
        else:
            result.append(b[j])
            j += 1
    return result
== wrong
def merge(a, b):
    result = []
    for i in range(min(len(a), len(b))):
        result.append(min(a[i], b[i]))
        result.append(max(a[i], b[i]))
    longer = a if len(a) > len(b) else b
    result.extend(longer[min(len(a), len(b)):])
    return result
== hint
Keep a position in each list, say `i` and `j`, both starting at 0.
== hint
While both lists still have items, compare `a[i]` with `b[j]`, append the smaller and move only that position on.
== hint
When one list runs out, the rest of the other goes on the end. `a[i:]` is empty if `a` is used up, so you can extend with both.
== why
Each item is looked at once, so the work grows in step with the total length. Taking the items with two positions instead of `pop(0)` avoids shifting the lists, and leaves the inputs alone.
@end

@ask
? Why does counting start at 0?
An index says how far an item is from the start, and the first one is zero steps away. It also makes slices tidy: `xs[:k]` has `k` items and `xs[k:]` has the rest, with nothing lost or repeated.
? What if I need to add and remove at the front a lot?
The standard library has `deque` for that. It's in the lesson on the toolbox.
? Is a string a list of characters?
It can be indexed and looped over like one, but it can't be changed. `list("abc")` gives you a real list `['a', 'b', 'c']`.
@end

@card What does <code>xs = xs.append(1)</code> leave in <code>xs</code>? :: <code>None</code>. <code>append</code> changes the list and returns nothing useful.
@card What's the difference between <code>(5)</code> and <code>(5,)</code>? :: <code>(5)</code> is the number 5. The comma makes <code>(5,)</code> a tuple with one item.
@card Why shouldn't you remove items from a list you're looping over? :: The later items shift left while the loop moves right, so some are skipped. Build a new list.
