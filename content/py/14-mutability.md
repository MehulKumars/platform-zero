---
title: Shared or separate?
goal: Tell when two names share one object, and copy exactly as deep as needed.
min: 28
needs: py/names, py/lists
---
@predict py Two programs that look alike. First this one.
a = [1, 2]
b = a
b.append(3)
print(a)
== output
[1, 2, 3]
== why
`b = a` doesn't copy anything. It gives the **same list** a second name. There's one list, so a change made through `b` is there when you look through `a`.
@end

@predict py And this one
a = [1, 2]
b = a
b = b + [3]
print(a)
== output
[1, 2]
== why
`b + [3]` builds a **new** list, and `=` moves the name `b` to it. The old list wasn't touched, and `a` still refers to it.
@end

## Objects and names

Every value in a running program is an **object**. An object has an **identity** (which one it is), a **type** and a **value**. A name only refers to an object, and several names can refer to the same one.

`a == b` asks whether two objects have equal values. `a is b` asks whether they're one and the same object.

@viz Changing an object, or moving a name
Watch which arrow moves and which box changes.
== code
a = [1, 2]
b = a
b.append(3)
b = b + [4]
== draw
def pic(edges, nodes, at, **kw):
    return graph(edges, nodes, at=at, directed=True, **kw)
show(1, pic([("a", "[1, 2]")], ["a", "[1, 2]"], {"a": (0, 0), "[1, 2]": (2, 0)}, hi="[1, 2]"), note="A list object is made, and the name `a` refers to it.")
show(2, pic([("a", "[1, 2]"), ("b", "[1, 2]")], ["a", "b", "[1, 2]"], {"a": (0, 0), "b": (0, 1), "[1, 2]": (2, 0)}, hi="b"), note="`b = a` makes `b` refer to whatever `a` refers to. No second list appears.")
show(3, pic([("a", "[1, 2, 3]"), ("b", "[1, 2, 3]")], ["a", "b", "[1, 2, 3]"], {"a": (0, 0), "b": (0, 1), "[1, 2, 3]": (2, 0)}, hi="[1, 2, 3]"), note="`append` **changes the object**. Both arrows still point at it, so both names see the 3.", ask=("Line 4 is b = b + [4]. What happens to the list a refers to?", ["nothing, b moves to a new list", "it gets a 4 as well"]))
show(4, pic([("a", "[1, 2, 3]"), ("b", "[1, 2, 3, 4]")], ["a", "b", "[1, 2, 3]", "[1, 2, 3, 4]"], {"a": (0, 0), "b": (0, 1), "[1, 2, 3]": (2, 0), "[1, 2, 3, 4]": (2, 1)}, hi="[1, 2, 3, 4]"), note="`b + [4]` builds a **new object**, and `b` is moved to it. `a` isn't affected.")
@end

@rule Change or rebind?
Ask it of every line.

- **Changes an object** (everyone who refers to it sees the change): `x.append(..)` and the other list methods that change things, `x[i] = ..`, `del x[i]`, and `x += [..]` when `x` is a list.
- **Rebinds a name** (nobody else is affected): `x = ..`, whatever is on the right.

An object that can be changed is **mutable**: lists, dictionaries, sets (collections without repeats), and most objects you'll define yourself. One that can't is **immutable**: `int`, `float`, `str`, `bool`, `tuple`, `None`. Sharing an immutable object is safe, unless it holds a mutable one, as a tuple holding a list does.
@end

The rule mentions dictionaries. A **dictionary** stores values under keys: with `d = {"tea": 20}`, `d["tea"]` reads 20 and `d["tea"] = 25` changes the dictionary. They get a full lesson next but one.

@sort Does each line change an object, or only rebind a name?
== buckets
changes an object
rebinds a name
== items
1 scores.append(10) | the list itself gets longer
2 scores = [] | the name moves to a new, empty list, and the old one is left as it was
1 scores[0] = 99 | one slot of the list now refers to another number
2 total = total + 1 | numbers can't change, so a new one is made and the name moves
1 basket += ["jam"] | on a list, += extends the list itself
2 basket = basket + ["jam"] | + builds a new list, then the name moves to it
1 del prices["tea"] | the dictionary loses an entry
2 title = title.upper() | strings can't change, so upper returns a new one
== why
The sign to look for is what stands left of `=`. A bare name means rebinding (with the exception of `+=` on a mutable object). An index such as `x[0]`, or a method like `append`, reaches into the object.
@end

## += is not the same as = +

For a list, `x += [3]` asks the list to extend **itself**. `x = x + [3]` asks for a new list. For a number or a string there's no changing in place, so both forms make a new object.

@predict py What do old and number hold at the end?
items = [1]
old = items
items += [2]
items = items + [3]
print(old)

number = 5
saved = number
number += 1
print(saved)
== output
[1, 2]
5
== why
The `+=` on the list changed the object that `old` shares. The `= +` after it made a new list that `old` knows nothing about. For the number, `+=` can only build 6 and move the name `number`.
== step 3
| old = [1, 2]
| items = the same list
The shared list is extended.
== step 4
| items = [1, 2, 3], a new list
Only `items` moves.
== step 9
| number = 6
| saved = 5
The number 5 didn't change. It can't.
@end

## Functions get the object itself

When you call a function, its parameter becomes one more name for the **same object** you passed. Nothing is copied. So the two rules apply inside functions too: changing the object is visible to the caller, and rebinding the parameter isn't.

@predict py Which change gets out of the function?
def tidy(names):
    names.append("end")
    names = []
    names.append("lost")

team = ["Ravi"]
tidy(team)
print(team)
== output
['Ravi', 'end']
== why
`names` starts as a second name for `team`'s list, so the first `append` changes it. `names = []` then moves the local name to a new list. The second `append` fills that new list, which vanishes when the call ends.
@end

@why Why Python doesn't copy for you
Passing a reference costs the same for a list of three items or three million. Copying every argument would make big data slow, and would make it impossible to write a function whose job is to change a list, such as `append` itself or a shuffle. The price is that you have to know which functions change what they're given. A good habit: a function either changes its argument and returns `None`, or leaves it alone and returns something new.
@end

## The repeated row

`[0] * 3` gives `[0, 0, 0]`. It's tempting to make a grid the same way.

@predict py Only one cell is assigned
grid = [[0] * 3] * 2
grid[0][0] = 9
print(grid)
== options
[[9, 0, 0], [0, 0, 0]]
[[9, 0, 0], [9, 0, 0]]
[[9, 9, 9], [0, 0, 0]]
== output
[[9, 0, 0], [9, 0, 0]]
== why
`* 2` repeats **the reference** to one inner list. The outer list has two slots that point at the same row, so there's only one row to change.
== step 1
| row = [0, 0, 0]
| grid = [row, row]
One inner list, referred to twice.
== step 2
| row = [9, 0, 0]
`grid[0]` is that row, and its first slot gets 9.
== step 3
| out: [[9, 0, 0], [9, 0, 0]]
Printing shows the same row twice.
@end

Repeating `0` inside one row is harmless, because a number can't be changed. Repeating a list is the trap.

@code py A grid with separate rows
Write `make_grid(rows, cols)`. It returns a list of `rows` lists, each holding `cols` zeros. Changing a cell in one row must not change any other row.
== starter
def make_grid(rows, cols):
    return [[0] * cols] * rows
== solution
def make_grid(rows, cols):
    grid = []
    for r in range(rows):
        grid.append([0] * cols)
    return grid
== tests
check("the right shape", make_grid(2, 3), [[0, 0, 0], [0, 0, 0]])
g = make_grid(3, 2)
g[0][0] = 7
check("one change touches one row", g, [[7, 0], [0, 0], [0, 0]])
check("no rows", make_grid(0, 4), [])
== wrong
def make_grid(rows, cols):
    row = [0] * cols
    grid = []
    for r in range(rows):
        grid.append(row)
    return grid
== hint
How many times is `[0] * cols` worked out in the starter?
== hint
Use a loop, so that a new row is built on every round.
== why
The expression `[0] * cols` inside the loop runs once per round and makes a new list each time. Building the row **before** the loop would bring the sharing back.
@end

## Copies, shallow and deep

When you want a separate list, ask for one: `xs[:]`, `list(xs)` or `xs.copy()`. A dictionary can be copied with `d.copy()` or `{**d}`. All of these are **shallow**: they make a new outer container that holds the **same inner objects**.

```py
week = [["run"], ["rest"]]
plan = week[:]           # new outer list, same two inner lists
plan.append(["swim"])    # only plan gets longer
plan[0].append("row")    # week[0] shows it too
```

`import copy` and then `copy.deepcopy(week)` copies the inner objects as well, all the way down. (`import` brings in a tool from Python's standard library, which a later lesson explains.) Use it when you need complete independence. If you only need to change one level, building exactly the new parts is often clearer.

@code py Don't touch my data
`with_discount(orders)` gets a list of dictionaries, each with a `"price"` among other keys. Return a new list in which every price is 10% lower, and leave the caller's data as it was. Right now it ruins the original. `{**o, "price": 5}` makes a copy of the dictionary `o` with the price replaced.
== starter
def with_discount(orders):
    result = orders
    for o in result:
        o["price"] = o["price"] * 0.9
    return result
== solution
def with_discount(orders):
    result = []
    for o in orders:
        result.append({**o, "price": o["price"] * 0.9})
    return result
== tests
mine = [{"id": 1, "price": 100.0}]
new = with_discount(mine)
check("new price", new[0]["price"], 90.0)
check("other keys survive", new[0]["id"], 1)
check("the original price is untouched", mine[0]["price"], 100.0)
check("a separate list", new is mine, False)
== wrong
def with_discount(orders):
    result = list(orders)
    for o in result:
        o["price"] = o["price"] * 0.9
    return result
== hint
`list(orders)` copies the outer list, but both lists still refer to the same dictionaries.
== hint
Start with an empty list and append a new dictionary for each order.
== why
Two levels of data need two levels of copying: a new list, and a new dictionary for each order. The `list(orders)` attempt does only the first.
@end

@code py Write your own deep copy
Write `deep_copy(value)` for data made of lists and dictionaries, nested to any depth, with numbers and strings inside. No list or dictionary in the result may be one from the input. Don't use the `copy` module.

`for key, item in d.items():` walks through a dictionary's pairs, `result = {}` makes an empty one, and `isinstance(value, dict)` tests for a dictionary.
== starter
def deep_copy(value):
    return value
== solution
def deep_copy(value):
    if isinstance(value, list):
        result = []
        for item in value:
            result.append(deep_copy(item))
        return result
    if isinstance(value, dict):
        result = {}
        for key, item in value.items():
            result[key] = deep_copy(item)
        return result
    return value
== tests
data = [1, [2, [3]], {"tags": ["a"], "n": {"deep": [4]}}]
c = deep_copy(data)
check("equal to the original", c, data)
check("a new outer list", c is data, False)
check("a new inner list", c[1][1] is data[1][1], False)
check("a new dictionary", c[2] is data[2], False)
check("a new list inside a dictionary", c[2]["tags"] is data[2]["tags"], False)
check("new all the way down", c[2]["n"]["deep"] is data[2]["n"]["deep"], False)
check("plain values come back", deep_copy("hi"), "hi")
== wrong
def deep_copy(value):
    if isinstance(value, list):
        return value[:]
    if isinstance(value, dict):
        return {**value}
    return value
== wrong
def deep_copy(value):
    if isinstance(value, list):
        result = []
        for item in value:
            result.append(deep_copy(item))
        return result
    return value
== hint
This is recursion, as in `flatten`. What's the base case?
== hint
A number or a string can't be changed, so returning it as it is does no harm.
== hint
For a list, build a new list of `deep_copy(item)`. For a dictionary, build a new one with `result[key] = deep_copy(item)`.
== why
The three branches follow the three kinds of data. This version would end in `RecursionError` on a list that contains itself. The real `copy.deepcopy` remembers what it has already copied, so it copes with that and keeps shared parts shared.
@end

## A tuple holding a list

@quiz After `t = (["a"],)`, what does `t[0] += ["b"]` do?
- Adds "b" to the list, with no error | The list is changed, but the line has a second half: storing the result back into `t[0]`. That half fails.
- Raises `TypeError` and changes nothing | It does raise, but by then the list has already been extended.
+ Changes the list to `["a", "b"]` and then raises `TypeError` | `+=` first asks the list to extend itself, which works, and then assigns the result to `t[0]`, which a tuple forbids.
@end

@ask
? Why does `a is b` sometimes say True for two equal numbers I made separately?
Python is free to reuse one object for equal immutable values, and often does for small numbers and short strings. That's harmless because they can't change. Compare values with `==` and keep `is` for `None`.
? How do I find out whether I'm sharing a list by mistake?
Ask `a is b` for the outer lists and `a[0] is b[0]` for the inner ones. "Step through" on an exercise also shows the values change line by line.
? Is deepcopy the safe default?
It costs time and memory in proportion to everything inside, and it copies things you may have wanted to share. Copy the levels you're going to change.
@end

@card <code>b = a; b.append(3)</code>: does <code>a</code> change? :: Yes. Both names refer to one list. <code>b = b + [3]</code> would build a new list and leave <code>a</code> alone.
@card What is a shallow copy? :: A new outer container holding the same inner objects.
@card Why is <code>[[0] * 3] * 2</code> a bug waiting to happen? :: The outer list refers to one inner list twice, so changing one row changes both.
