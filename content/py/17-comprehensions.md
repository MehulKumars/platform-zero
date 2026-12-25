---
title: Comprehensions
goal: Build a list, set or dict from another one in a single readable expression.
min: 30
checkpoint: yes
---
@predict py
readings = [18, -2, 25, -7, 3]
warm = []
for t in readings:
    if t > 0:
        warm.append(t * 10)
print(warm)
print([t * 10 for t in readings if t > 0])
== output
[180, 250, 30]
[180, 250, 30]
== why
Both lines of output come from the same three parts: where the items come from (`for t in readings`), which ones to keep (`if t > 0`) and what to put in the new list (`t * 10`).
@end

Much of the code you write follows one shape: make an empty list, loop, sometimes skip an item, append something. A **comprehension** says the same thing as one expression inside brackets.

@rule The parts of a comprehension
```py
[expression  for name in iterable  if condition]
```

1. The `for` takes one item at a time from the iterable (anything you can loop over) and gives it the name.
2. The `if` is optional. When the condition is false, that item is skipped.
3. The expression is worked out for each item that's left, and the results become the new list, in order.

So you write the expression first, but Python runs the `for` first, then the `if`, then the expression.
@end

@walk py Unfolding one into a loop
Every comprehension can be written back as the loop it stands for.
== code
names = ["ada", "bo", "christopher"]
short = [n.title() for n in names if len(n) < 5]
print(short)
== step 1
| names = ["ada", "bo", "christopher"]
The source list. It won't change.
== step 2
| n = "ada"
| building = ["Ada"]
`for` gives the first item. `len("ada") < 5` is true, so `n.title()` is worked out and added.
== step 2
| n = "bo"
| building = ["Ada", "Bo"]
`"bo"` passes too.
== step 2
| n = "christopher"
| ask: What happens to this one? :: it is skipped | "Christopher" is added | the loop stops
The condition is false, so the expression is never run for this item. The loop doesn't stop. It moves on, and here there's nothing left.
== step 2
| n gone
| building gone
| short = ["Ada", "Bo"]
The finished list gets the name `short`. `n` existed only inside the brackets.
== step 3
| out: ['Ada', 'Bo']
Written as a loop, line 2 would be: `short = []`, then `for n in names:`, inside it `if len(n) < 5:`, and inside that `short.append(n.title())`.
@end

That last detail matters. In a normal `for` loop the name is still there after the loop. In a comprehension it isn't, and a name with the same spelling outside is left alone:

```py
n = 100
squares = [n * n for n in range(4)]
print(n)        # still 100
```

@why Why put the expression first
Comprehensions arrived in Python 2.0 as a shorter way to write what needed `map`, `filter` or nested loops with `append`. The order reads like a set written in mathematics: "n squared, for each n in this range". You see what you're building before how you get it. The price is that the eye meets a name in the expression before the `for` that introduces it.
@end

## Sets and dictionaries too

The brackets decide what you get.

| You write | You get |
|---|---|
| `[len(w) for w in words]` | a list, one result per item |
| `{len(w) for w in words}` | a set, repeats dropped |
| `{w: len(w) for w in words}` | a dictionary, one pair per key |

If two items give the same dictionary key, the later one wins, as with ordinary assignment.

@fill py Build a price list in rupees, leaving out anything that's sold out.
== code
paise = {"chai": 1500, "bun": 2500, "cake": 0}
rupees = [[{]]name[[:]] p / 100 for name, p in paise[[.items()||.items( )]] if p > 0[[}]]
print(rupees)
== output
{'chai': 15.0, 'bun': 25.0}
== why
Braces with `key: value` in front make a dictionary. `.items()` gives pairs, which `name, p` unpacks, as in an ordinary loop.
@end

## Two kinds of `if`

An `if` **after** the `for` is a filter: it decides whether an item gets in at all, and it has no `else`. To choose between two values, use the expression `a if condition else b`. That is an expression like any other, so it goes where the expression goes, **before** the `for`.

@predict py Count the items in each result
scores = [35, 80, 52]
print([s for s in scores if s >= 50])
print(["pass" if s >= 50 else "fail" for s in scores])
== options
[80, 52]\n['pass', 'pass']
[80, 52]\n['fail', 'pass', 'pass']
['fail', 80, 52]\n['fail', 'pass', 'pass']
== output
[80, 52]
['fail', 'pass', 'pass']
== why
The first line filters, so the list can get shorter. The second never drops anything: it picks a word for each of the three scores.
@end

## Two `for`s

With two `for` clauses, the left one is the outer loop. Write them in the order you'd write the nested loops.

```py
pairs = [(shirt, size) for shirt in ["red", "blue"] for size in "SM"]
# the same as
pairs = []
for shirt in ["red", "blue"]:
    for size in "SM":
        pairs.append((shirt, size))
```

@order py Flatten a list of teams into one list of the names longer than two letters.
== lines
teams = [["Al", "Bea"], ["Cyrus", "Di"]]
flat = [
    name
    for team in teams
    for name in team
    if len(name) > 2
]
print(flat)
== extra
    for name in team for team in teams
    else None
== output
['Bea', 'Cyrus']
== why
`team` has to exist before you can loop over it, so `for team in teams` comes first, exactly as the outer loop would.
@end

To build a **grid**, a list of rows, put one comprehension inside another. `[[0 for c in range(3)] for r in range(2)]` runs the inner one afresh for every row, so you get two separate lists. Compare `[[0] * 3] * 2`, which repeats one inner list twice.

## Asking a question about every item

`sum`, `max`, `min`, `any` and `all` accept a comprehension written without square brackets:

```py
sum(p * q for p, q in order)
any(age < 18 for age in ages)     # is at least one true?
all(age >= 18 for age in ages)    # is every one true?
```

This is a **generator expression**. It hands over one result at a time and builds no list. `any` stops at the first true result and `all` stops at the first false one, so they may look at only a few items. For an empty source, `any` is `False` and `all` is `True`, because nothing broke the rule.

@predict py
def big(n):
    print("checking", n)
    return n > 10

print(any(big(n) for n in [4, 30, 8]))
== output
checking 4
checking 30
True
== why
`any` asks for one result, gets `False`, asks for the next, gets `True` and stops. 8 is never checked. With `any([big(n) for n in ...])` the square brackets would build the whole list first, and all three lines would print.
@end

## When to write the loop

A comprehension is for **building a collection**. Write an ordinary loop when:

- the point is to do something, such as print or save. `[print(x) for x in xs]` builds a list of `None`s that you throw away.
- it needs two loops and two conditions, or won't fit on two or three lines.
- you need to stop early with `break`, or keep a running value that each step depends on.

## Everything from this unit

The next three exercises mix lists, shared objects, sorting, dictionaries, sets and comprehensions.

@code py Clean the sign-ups
Return a sorted list of unique email addresses. Trim spaces from the ends, make them lowercase, and keep only those that contain `@`. Don't change the list you were given.
== starter
def clean(emails):
    pass
== solution
def clean(emails):
    return sorted({e.strip().lower() for e in emails if "@" in e})
== tests
mine = [" Bo@x.com ", "bo@x.com", "nope", "Al@y.org"]
check("trims, lowers, drops repeats and sorts", clean(mine), ["al@y.org", "bo@x.com"])
check("your list is unchanged", mine, [" Bo@x.com ", "bo@x.com", "nope", "Al@y.org"])
check("empty", clean([]), [])
== wrong
def clean(emails):
    return sorted({e for e in emails if "@" in e})
== wrong
def clean(emails):
    return sorted([e.strip().lower() for e in emails if "@" in e])
== hint
Which of this unit's types drops repeats by itself?
== hint
Clean each address in the expression part, so that it happens **before** it goes into the set.
== why
The order of work matters. `" Bo@x.com "` and `"bo@x.com"` only become equal after trimming and lowering, so cleaning has to come before removing repeats.
@end

@code py Turn the grid
A seating plan is a list of rows, all the same length. Return a new grid in which the columns have become rows: `[[1, 2, 3], [4, 5, 6]]` becomes `[[1, 4], [2, 5], [3, 6]]`. An empty grid gives `[]`.
== starter
def transpose(grid):
    pass
== solution
def transpose(grid):
    if not grid:
        return []
    return [[row[c] for row in grid] for c in range(len(grid[0]))]
== tests
check("wide becomes tall", transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]])
check("one row", transpose([["a", "b"]]), [["a"], ["b"]])
check("empty", transpose([]), [])
g = [[0, 0], [0, 0], [0, 0]]
t = transpose(g)
t[0][0] = 9
check("rows are separate lists", t, [[9, 0, 0], [0, 0, 0]])
check("the input is unchanged", g, [[0, 0], [0, 0], [0, 0]])
== wrong
def transpose(grid):
    if not grid:
        return []
    return [[row[c] for c in range(len(grid[0]))] for row in grid]
== wrong
def transpose(grid):
    return [[row[c] for row in grid] for c in range(len(grid))]
== hint
How many rows will the answer have? It's the number of **columns** you start with.
== hint
The outer comprehension goes over column numbers `c`. For each one, the inner comprehension collects `row[c]` from every row.
== why
The outer `for` decides what a row of the result is. Here each new row is one old column. Python also has `zip(*grid)` for this, which gives tuples.
@end

@code py Who takes what, turned around
You're given each student's courses: `{"Ira": ["art", "maths"], "Ben": ["maths"]}`. Return each course's students: `{"art": ["Ira"], "maths": ["Ben", "Ira"]}`. Sort each list of students by name. A course listed twice for one student counts once.
== starter
def by_course(timetable):
    pass
== solution
def by_course(timetable):
    result = {}
    for student, courses in timetable.items():
        for course in set(courses):
            result.setdefault(course, []).append(student)
    return {course: sorted(names) for course, names in result.items()}
== tests
check("turned around", by_course({"Ira": ["art", "maths"], "Ben": ["maths"]}), {"art": ["Ira"], "maths": ["Ben", "Ira"]})
check("listed twice counts once", by_course({"Mo": ["pe", "pe"]}), {"pe": ["Mo"]})
check("a student with no courses", by_course({"Zed": []}), {})
check("nobody", by_course({}), {})
== wrong
def by_course(timetable):
    return {course: [student] for student, courses in timetable.items() for course in courses}
== wrong
def by_course(timetable):
    result = {}
    for student, courses in timetable.items():
        for course in courses:
            result.setdefault(course, []).append(student)
    return {course: sorted(names) for course, names in result.items()}
== hint
Each course needs to collect several students. A dictionary comprehension writes each key's value once, so which tool from the last lesson collects as you go?
== hint
Loop over `timetable.items()`, then over that student's courses. Use `setdefault(course, [])` and append the student.
== hint
`set(courses)` removes a course listed twice. Sort each list at the end.
== why
Grouping needs a loop because every new student adds to what's already there. A comprehension can't look back at what it has built. It does fit the last step well, which is "the same keys, with each value sorted".
@end

@ask
? Is a comprehension faster than the loop?
Often a little, because it doesn't look up and call `append` each time. That's rarely what makes a program slow. Choose the form that reads better.
? What's the difference between `[...]` and `(...)`?
Square brackets build a list now. Round ones make a generator, which produces items only when asked and can be gone through once. The iterators lesson covers generators properly.
? Can I use `else` with the filter?
No. A filter only says yes or no. If you want something else for the rejected items, you're choosing a value, so put `a if c else b` before the `for`.
@end

@card In which order do the clauses of <code>[x*2 for row in g for x in row if x]</code> run? :: Left to right as nested loops: <code>for row</code>, then <code>for x</code>, then <code>if</code>, and the expression <code>x*2</code> last.
@card Filter or choice: where does the <code>if</code> go? :: A filter goes after the <code>for</code>. A choice, <code>a if c else b</code>, is the expression and goes before it.
@card Why does <code>any(f(x) for x in xs)</code> beat <code>any([f(x) for x in xs])</code>? :: Without brackets no list is built, and <code>f</code> stops being called at the first true result.
