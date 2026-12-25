---
title: Special methods
goal: Give your class printing, equality, ordering, length and looping.
min: 30
needs: py/classes, py/dicts
---
@predict py Two points with the same numbers. What does this print?
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Point(1, 2)
q = Point(1, 2)
print(p == q)
print(p == p)
== options
True\nTrue
False\nTrue
An error
== output
False
True
== why
Python doesn't know that `x` and `y` are what make a point. Until you say otherwise, an object is equal only to itself, which is the same test as `is`.
@end

`print(p)` is no better. It shows something like `<__main__.Point object at 0x7f3a2c1b>`: the type and a number that identifies the object, and nothing about 1 or 2. Lists and strings print, compare and count properly because their types say how. Your class can say how too.

It does that with **special methods**. Their names start and end with two underscores, and Python calls them for you when someone uses the ordinary syntax. `__init__` is one you already know.

| You write | Python calls |
|---|---|
| `repr(p)` | `p.__repr__()` |
| `str(p)`, `print(p)`, `f"{p}"` | `p.__str__()` |
| `p == q` | `p.__eq__(q)` |
| `len(p)` | `p.__len__()` |
| `x in p` | `p.__contains__(x)` |
| `p[0]` | `p.__getitem__(0)` |
| `p + q` | `p.__add__(q)` |

## Printing: two audiences

`__repr__` is for programmers. It should say what the object is, ideally as the code that would make it: `Point(1, 2)`. `__str__` is for the people using your program, such as `(1, 2)`. Both must **return** a string and print nothing.

If a class has no `__str__`, printing falls back to `__repr__`, so write `__repr__` first. A list printed with `print` uses the `__repr__` of each item, even if the items have a `__str__`.

@fill py Fill in the blanks. `{self.title!r}` means "put the repr of the title here", which adds the quotes.
== code
class Film:
    def __init__(self, title, year):
        self.title = title
        self.year = year

    def [[__repr__]](self):
        return f"Film({self.title!r}, {self.year})"

    def [[__str__]](self):
        [[return]] f"{self.title} ({self.year})"

f = Film("Heat", 1995)
print(f)
print([f])
== output
Heat (1995)
[Film('Heat', 1995)]
== why
`print(f)` asks for `str`. Printing a list asks each item for its `repr`.
@end

## Equality

@walk py p == q, before and after __eq__
== code
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

print(Point(1, 2) == Point(1, 2))
print(Point(1, 2) == (1, 2))
== step 10
| ask: Which object is `self` in this comparison? :: the left one | the right one | the class Point
`a == b` becomes `a.__eq__(b)`, so `self` is the left point and `other` is the right one. Without `__eq__` this line would print `False`, because they're two objects.
== step 6
`isinstance(other, Point)` asks whether `other` is a `Point`. It is, so the method goes on.
== step 8
| out: True
The two tuples `(1, 2)` and `(1, 2)` are equal, item by item.
== step 11
Now the right side is a tuple. `self` has nothing sensible to say about a tuple.
== step 7
It returns the special value `NotImplemented`, which means "I don't know, ask the other one". The tuple doesn't know about points either.
== step 11
| out: False
Both sides have declined, so `==` falls back to asking "same object?". They aren't.
@end

@why Why NotImplemented, when False would give the same answer here
`False` is a verdict: "I checked, and they differ". `NotImplemented` hands the question to the other object. That matters when someone later writes a type that does know how to compare itself with a `Point`. If your method has already answered `False`, theirs is never asked when your object is on the left, and `a == b` disagrees with `b == a`.

It's a value you `return`. Don't confuse it with `NotImplementedError`, which is an exception you `raise`.
@end

### Equality and hashing

A set or a dictionary finds an item by its **hash**, a whole number worked out from the value. It jumps to the place for that number, then uses `==` to confirm. So the two must agree.

@rule Equality and hashing
1. Objects that are equal must have equal hashes.
2. A class that defines neither `__eq__` nor `__hash__` gets both based on identity.
3. A class that defines `__eq__` and no `__hash__` has `__hash__` set to `None`. Its objects can't go in a set or be a dictionary key.
4. If you write `__hash__`, build it from the same fields that `__eq__` compares, usually `hash((self.x, self.y))`.
5. Those fields must not change while the object is in a set or a dictionary.
@end

@predict py
class Tag:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        return isinstance(other, Tag) and self.name == other.name

try:
    print(len({Tag("a"), Tag("a")}))
except TypeError:
    print("unhashable")
== options
1
2
unhashable
== output
unhashable
== why
Rule 3. Once equality means "same name", the old hash based on identity would break rule 1, so Python removes it. The error at once is better than a set that holds duplicates.
@end

@code py Points you can put in a set
Make `Point` comparable and hashable: points with the same `x` and `y` are equal and count once in a set. Give it a `__repr__` that returns text such as `Point(2, 3)`. Treat a point as fixed after it's made.
== starter
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
== solution
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))
== tests
check("same numbers, equal", Point(2, 3) == Point(2, 3))
check("x and y aren't swappable", Point(2, 3) == Point(3, 2), False)
check("a set keeps one of each", len({Point(2, 3), Point(2, 3), Point(3, 2)}), 2)
check("works as a dictionary key", {Point(0, 0): "home"}.get(Point(0, 0)), "home")
check("repr", repr(Point(2, 3)), "Point(2, 3)")
check("comparing with a tuple is False", Point(1, 1) == (1, 1), False)
class Anywhere:
    def __eq__(self, other): return True
check("lets the other side answer for unknown types", Point(1, 1) == Anywhere(), True)
== wrong
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __repr__(self):
        return f"Point({self.x}, {self.y})"
    def __eq__(self, other):
        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)
    def __hash__(self):
        return hash((self.x, self.y))
== hint
You need three methods: one for printing, one for `==`, one for the hash.
== hint
For a type you don't know, `__eq__` returns `NotImplemented`.
== hint
`hash((self.x, self.y))` hashes a tuple of the same two fields that `__eq__` compares.
== why
The last test is the difference between `NotImplemented` and `False`. With `False`, your point would overrule an object that does know how to compare itself with points.
@end

## Ordering

`sorted` and `.sort()` compare items with `<`, so defining `__lt__` ("less than") is enough to sort your objects. `p <= q` and the others are separate methods. The decorator `@functools.total_ordering` on the class writes the missing ones from `__eq__` and one of them. If you only need one special order in one place, `sorted(..., key=...)` is still the shorter way.

## Arithmetic

@rule What a + b does
1. Python calls `a.__add__(b)`.
2. If `a` has no `__add__`, or it returns `NotImplemented`, Python calls the reflected method on the right side, `b.__radd__(a)`.
3. If that's missing or returns `NotImplemented` too, you get `TypeError`.

(One exception: if `b`'s class is built on top of `a`'s class and has its own `__radd__`, `b` is asked first.)
@end

This matters for `sum`, which starts from `0` and adds each item to the running total.

@walk py Why sum needs __radd__
== code
class Steps:
    def __init__(self, n):
        self.n = n
    def __add__(self, other):
        if isinstance(other, Steps):
            return Steps(self.n + other.n)
        return NotImplemented
    def __radd__(self, other):
        if other == 0:
            return self
        return NotImplemented

week = [Steps(3), Steps(4)]
print(sum(week).n)
== step 14
| total = 0
`sum` begins with the total 0, so its first addition is `0 + Steps(3)`.
== step 8
| ask: The left side is the int 0. It doesn't know what Steps is. What happens? :: Python calls __radd__ on the Steps object | TypeError straight away | Python calls __add__ on the Steps object
`int.__add__` returns `NotImplemented`, so rule 2 applies: `Steps(3).__radd__(0)`.
== step 10
| total = Steps(3)
Adding nothing to something gives the something, so it returns `self`.
== step 6
| total = Steps(7)
Next is `Steps(3) + Steps(4)`. Both are `Steps`, so `__add__` returns a new object.
== step 14
| out: 7
`sum(week)` is that last total, and `.n` reads 7.
@end

You could also call `sum(week, Steps(0))`, which gives `sum` a better starting value and needs no `__radd__`.

@code py Money in paise
`Money(150)` means 150 paise. `+` adds two `Money` values and returns a new one, `==` compares the amounts, `repr` gives `Money(150)` and `print` shows `₹1.50`. `sum` must work on a list of them. Adding a plain number other than the 0 that `sum` starts with must raise `TypeError`.
== starter
class Money:
    def __init__(self, paise):
        self.paise = paise
== solution
class Money:
    def __init__(self, paise):
        self.paise = paise

    def __repr__(self):
        return f"Money({self.paise})"

    def __str__(self):
        return f"₹{self.paise / 100:.2f}"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.paise == other.paise

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return Money(self.paise + other.paise)

    def __radd__(self, other):
        if other == 0:
            return self
        return NotImplemented
== tests
a, b = Money(150), Money(5)
check("adds", a + b == Money(155))
check("the originals don't change", (a.paise, b.paise), (150, 5))
check("repr", repr(a), "Money(150)")
check("str", str(b), "₹0.05")
check("sum works", sum([a, b, b]) == Money(160))
check("Money plus a number is refused", raises(TypeError, lambda: a + 5))
check("a number plus Money is refused", raises(TypeError, lambda: 5 + a))
check("not equal to a plain number", a == 150, False)
== wrong
class Money:
    def __init__(self, paise):
        self.paise = paise
    def __repr__(self):
        return f"Money({self.paise})"
    def __str__(self):
        return f"₹{self.paise / 100:.2f}"
    def __eq__(self, other):
        return isinstance(other, Money) and self.paise == other.paise
    def __add__(self, other):
        extra = other.paise if isinstance(other, Money) else other
        return Money(self.paise + extra)
    __radd__ = __add__
== hint
`__add__` should make a new `Money`, and return `NotImplemented` for anything else.
== hint
`__radd__` runs for `0 + a`. Accept 0 and nothing else.
== why
Returning `NotImplemented` lets Python raise the usual `TypeError` for you. Accepting any number would let a price in rupees be added to a total in paise with no complaint.
@end

## Acting like a container

`len(obj)` calls `__len__`. An `if obj:` test calls `__bool__`, or `__len__` when there's no `__bool__`, so an empty container counts as false. With neither, every object is true.

`for x in obj` calls `__iter__`. When your object keeps its items in a list, return `iter(self.items)`, which gives the loop the list's own way of handing out items. A later lesson opens that up.

`obj[key]` calls `__getitem__(key)`. For `obj[1:3]` the key is a **slice** object, and if you pass it to a list, the list does the slicing. `x in obj` calls `__contains__`, and if you don't define it, Python loops over the object looking for `x`.

@quiz You want the number of songs in a `Playlist` that defines `__len__`. What do you write, and why?
+ `len(mix)` | Right. It's the same call you use on every other type, and `len` checks that the result is a whole number that isn't negative.
- `mix.__len__()` | It returns the number, but it skips those checks and reads like an internal detail. Special methods are for Python to call.
- `mix.len()` | There's no method called `len`. `len` is a function, and it looks for `__len__`.
@end

@code py A hand of cards
`Deck(["7H", "2S", "AH"])` holds a copy of the list. Support `len(d)`, `d[0]`, `d[-1]`, `d[0:2]` (a plain list is fine), `"2S" in d`, looping with `for`, and `sorted(d)`. An empty deck must count as false.
== starter
class Deck:
    def __init__(self, cards):
        self.cards = cards
== solution
class Deck:
    def __init__(self, cards):
        self.cards = list(cards)

    def __len__(self):
        return len(self.cards)

    def __getitem__(self, key):
        return self.cards[key]

    def __contains__(self, card):
        return card in self.cards

    def __iter__(self):
        return iter(self.cards)
== tests
mine = ["7H", "2S", "AH"]
d = Deck(mine)
mine.append("KD")
check("keeps its own copy", len(d), 3)
check("indexing", (d[0], d[-1]), ("7H", "AH"))
check("slicing", d[0:2], ["7H", "2S"])
check("in", ("2S" in d, "9C" in d), (True, False))
check("looping", [c for c in d], ["7H", "2S", "AH"])
check("sorted", sorted(d), ["2S", "7H", "AH"])
check("an empty deck is false", bool(Deck([])), False)
== wrong
class Deck:
    def __init__(self, cards):
        self.cards = cards
    def __len__(self):
        return len(self.cards)
    def __getitem__(self, key):
        return self.cards[key]
== hint
Each piece of syntax in the prompt has a row in the tables and paragraphs above.
== hint
`__getitem__` can pass whatever it receives straight to the list, an index or a slice.
== why
You never wrote a sorting method. `sorted` only needs to loop over the deck, and the cards are strings, which already have `<`. One `__getitem__` covered indexes and slices because the list handles both.
@end

## Setup and cleanup

`with` works on your objects too. It calls `__enter__` at the start, and binds what that returns to the name after `as`. It calls `__exit__` at the end, even if an error happened inside.

@predict py
class Door:
    def __enter__(self):
        print("open")
        return self

    def __exit__(self, kind, error, trace):
        print("shut")

try:
    with Door():
        print("inside")
        raise ValueError
except ValueError:
    print("caught")
== output
open
inside
shut
caught
== why
`__exit__` runs as the block is left, before the error travels on to `except`. Its three parameters describe the error, and all are `None` when there wasn't one. It returned `None`, so the error wasn't swallowed. Returning `True` would hide it.
@end

@deep Where Python looks for special methods
For the syntax in this lesson, Python looks the method up on the object's **class**, skipping the object itself. Assigning `p.__len__ = lambda: 5` to one object therefore does nothing for `len(p)`. A class is an object too, with its own type, and `repr(Point)` must use that type's `__repr__` rather than the one you wrote for points. Looking on the class of the thing is what makes that work.

Special methods are a fixed list in the language reference, under "Data model". Don't invent new names with double underscores, since a later Python could give them a meaning.
@end

@ask
? Should every class have all of these?
No. `__repr__` pays for itself almost at once, because it's what you see while debugging. Add the others when your code needs that syntax.
? Is there a shortcut for `__init__`, `__repr__` and `__eq__`?
Yes, for classes that mainly hold values: dataclasses, two lessons from now. They write those three for you.
? Do I need `__ne__` for `!=`?
No. By default `!=` asks `__eq__` and flips the answer.
@end

@card What does <code>==</code> do on your class if you don't define <code>__eq__</code>? :: It's true only for the same object.
@card What happens to hashing when you define <code>__eq__</code>? :: <code>__hash__</code> becomes <code>None</code> unless you define it. Build it from the same fields, and don't change them.
@card What should a special method return for a type it can't handle? :: <code>NotImplemented</code>, so Python can ask the other side.
@card What are <code>__repr__</code> and <code>__str__</code> for? :: repr is for programmers, str for users. Without a str, repr is used.
