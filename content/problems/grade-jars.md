---
title: Jars by grade
pattern: Sorting
level: 1
core: yes
lesson: dsa/quick-sorting
sig: grade_jars(grades:int[])->int[]
time: O(n + k)
space: O(k)
decoys: O(n log n), O(n²), O(n · k)
limits: up to 20,000 jars; every grade is a whole number from 0 to 100
---
A honey co-op gives each jar a grade, a whole number from 0 (cloudy) to 100 (perfect). Before packing, the jars must stand in order. Given the grades in the order the jars arrived, return the same grades from lowest to highest. Jars with equal grades all stay in the result. With no jars, return an empty list.

Try it without comparing one jar with another. `k` below is the number of possible grades.
== cases
[88, 12, 88, 0, 100, 45] => [0, 12, 45, 88, 88, 100]
[7, 7, 7] => [7, 7, 7]
[] => []
[100]
[0, 100, 0]
== notes
The two jars graded 88 both appear.
Equal grades stay, all three of them.
No jars, so nothing to return.
== hint
How many different grades can a jar have, however many jars arrive?
== hint
If you know how many jars got each grade, you can write the sorted list without looking at the jars again.
== hint
Keep one counter per grade, 101 of them. Then walk the grades from 0 to 100 and write each grade as many times as it was counted.
== solution
def grade_jars(grades):
    counts = [0] * 101
    for g in grades:
        counts[g] += 1
    result = []
    for grade in range(101):
        result.extend([grade] * counts[grade])
    return result
== brute
def grade_jars(grades): return sorted(grades)
== gen
def gen(rng, n):
    pool = rng.choice([[0, 100], [3, 4, 5], list(range(101))])
    return [[rng.choice(pool) for _ in range(n - 1)]]
def big(rng): return [[rng.randint(0, 100) for _ in range(20000)]]
== slow
def grade_jars(grades):
    xs = list(grades)
    for i in range(len(xs)):
        for j in range(i + 1, len(xs)):
            if xs[j] < xs[i]:
                xs[i], xs[j] = xs[j], xs[i]
    return xs
== wrong
def grade_jars(grades): return sorted(set(grades))
== wrong
def grade_jars(grades):
    counts = [0] * 101
    for g in grades:
        counts[g] += 1
    result = []
    for grade in range(100):
        result.extend([grade] * counts[grade])
    return result
== approach
The first sort many people write finds the smallest jar, moves it to the front, then does the same for the rest. It reads the same jars over and over, comparing values it has compared before, about n²/2 comparisons in all. A library sort does far better at O(n log n), and it works for any values you can compare.

These values are special: there are only 101 of them. In the sorted list, all the 0s come first, then all the 1s, and so on. So the whole answer is decided by one fact per grade: how many jars have it. The order in which the jars arrived doesn't matter, and two jars with the same grade can't be told apart.

So:

1. Make 101 counters, all zero.
2. Walk the jars once and add one to the counter of each jar's grade.
3. Walk the grades from 0 to 100 and write each one as often as its counter says.

No jar is compared with another. The grade is used directly as a position in the list of counters.

Counting takes n steps. Writing takes 101 steps for the grades plus n for the values written, so the time is O(n + k). Apart from the result you return, you only store the k counters.
== pitfalls
There are 101 grades, not 100. A list of 100 counters, or a loop that stops at 99, loses `[100]`.
Don't collect the grades in a set and sort that: `[7, 7, 7]` must give three 7s.
== follow
Each jar now has a label as well as a grade, and jars with equal grades must keep their arrival order. What changes?
Counts alone can't carry the labels. Keep a list per grade, append each jar to its list, and join the lists from 0 to 100. That takes O(n + k) space, and it keeps arrival order because you append in arrival order.
== follow
When would counting sort be a bad choice?
When the range of values is much larger than the number of items. Sorting 10 prices between 0 and a billion would need a billion counters, so an ordinary O(n log n) sort is far better there.
== draw
grades = [3, 1, 3, 0, 4, 1, 3]
K = 5
counts = [0] * K
show(2, array(grades, name="grades"), array(counts, name="counts"), note="To keep the picture small, grades here run from 0 to 4, so there are 5 counters instead of 101. All start at zero.")
for i, g in enumerate(grades):
    before = counts[g]
    counts[g] += 1
    show(4, array(grades, name="grades", hi=i, dim=range(i)), array(counts, name="counts", hi=g), note=f"This jar has grade {g}, so counter {g} goes from {before} to {counts[g]}. The grade itself says which counter to use.", ask=("Which counter changes?", [f"counter {g}", f"counter {i}"]) if i == 2 else None)
result = []
for grade in range(K):
    c = counts[grade]
    result.extend([grade] * c)
    show(7, array(counts, name="counts", hi=grade, ok=range(grade)), array(result, name="result"), note=f"Counter {grade} says {c}, so write grade {grade} {c} times. Every lower grade is already written, so these belong next." if c else f"Counter {grade} is 0: no jar has this grade, so nothing is written.", ask=("How many values get added now?", [str(c), str(grade)]) if grade == 3 else None)
show(8, array(result, name="result", ok=range(len(result))), note="The list is in order, and no jar was ever compared with another.")
