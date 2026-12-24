---
title: Shared or separate?
goal: Tell when two names share one object, and copy when you need to.
min: 9
needs: py/names, py/lists
---
This station explains the bug that confuses more Python learners than any other.

@predict py
a = [1, 2]
b = a
b.append(3)
print(a)
== output
[1, 2, 3]
== why
`b = a` gives the **same list** a second name. There's only one list, so a change through `b` shows up through `a`.
@end

@predict py
a = [1, 2]
b = a
b = b + [3]
print(a)
== output
[1, 2]
== why
`b + [3]` builds a **new** list, and `b` moves to it. The old list is untouched, and `a` still points there.
@end

Those two programs look almost the same. The question to ask is always: **did this line change an object, or move a name?**

- `x.append(..)`, `x[0] = ..`, `d[k] = ..` change the object. Everyone sharing it sees the change.
- `x = ..` moves the name. Nobody else notices.

Numbers, text and tuples can't be changed at all, so sharing them is always safe.

@predict py
grid = [[0] * 3] * 2
grid[0][0] = 9
print(grid)
== output
[[9, 0, 0], [9, 0, 0]]
== why
`* 2` repeated the *same* inner list twice. Build each row separately: `[[0] * 3 for _ in range(2)]`.
@end

@code py Don't touch my data
`with_discount` should return a new list of orders with 10% off each price, leaving the caller's orders alone. Right now it ruins them.
== starter
def with_discount(orders):
    result = orders
    for o in result:
        o["price"] = o["price"] * 0.9
    return result
== solution
def with_discount(orders):
    return [{**o, "price": o["price"] * 0.9} for o in orders]
== tests
mine = [{"id": 1, "price": 100.0}]
new = with_discount(mine)
check("new price", new[0]["price"], 90.0)
check("other fields survive", new[0]["id"], 1)
check("the original price is untouched", mine[0]["price"], 100.0)
check("a separate list", new is mine, False)
== wrong
def with_discount(orders):
    result = list(orders)
    for o in result:
        o["price"] = o["price"] * 0.9
    return result
== hint
`list(orders)` copies the outer list, but both lists still hold the same dictionaries.
== hint
Make a new dictionary for each order. `{**o, "price": ...}` copies `o` and replaces one key.
== why
`list(x)` and `x[:]` are **shallow** copies: a new container around the same contents. `copy.deepcopy` copies everything inside too, but building exactly what you need is usually clearer.
@end

@quiz A function receives your list and calls `.sort()` on it. Afterwards, your list is…
+ sorted | Right. The function's parameter is another name for your list.
- unchanged, because functions get copies | Python passes the object itself, never a copy.

@end

@ask
? How can I see whether two names share an object?
`a is b` is `True` when they do. You can also step through the code here: shared lists change together.
? Does `+=` change or move?
Both, annoyingly. For a list, `x += [3]` changes the shared list. For numbers and text it makes a new value and moves the name.
? Should functions ever change their inputs?
They can, if that's their job and their name says so (`shuffle`, `sort_in_place`). Never do it as a surprise.
@end

@card <code>b = a; b.append(3)</code>: does <code>a</code> change? :: Yes. Both names point at one list. <code>b = b + [3]</code> would build a new list and leave <code>a</code> alone.
@card What is a shallow copy? :: A new container holding the same inner objects. Changing an inner object still shows in both.
