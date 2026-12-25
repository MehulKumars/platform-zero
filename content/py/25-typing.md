---
title: Dataclasses and type hints
goal: Describe your data so that readers and tools catch mistakes early.
min: 30
needs: py/composition
---
@predict py The function says it takes an int. What does this print?
def double(x: int) -> int:
    return x * 2

print(double(4))
print(double("ab"))
== options
8\nabab
8\nTypeError
An error before anything prints
== output
8
abab
== why
`x: int` and `-> int` are **type hints**: notes saying what goes in and what comes out. Python stores them and then runs the code as if they weren't there. `"ab" * 2` is a legal operation, so it happens.
@end

So why write them? A function called `ship(order, when)` leaves you guessing what to pass. `ship(order: Order, when: date) -> bool` answers that in the line you're already reading. Editors use hints to suggest methods, and a **type checker**, a separate program such as mypy or pyright, reads your code without running it and reports places where the types don't fit.

```
$ mypy shop.py
shop.py:5: error: Argument 1 to "double" has incompatible type "str"; expected "int"  [arg-type]
```

That's something to run on your own machine. The browser here runs your code but doesn't check its hints.

@rule What a type hint does
1. A hint can go on a parameter (`x: int`), a return value (`-> str`) or a variable (`count: int = 0`).
2. Python **never** uses it to check or convert a value when the program runs.
3. A type checker and your editor read it before the program runs.
4. Converting is still your job, with `int(...)`, and checking is still your job, with `if` and `raise`.
@end

## The notation

| Hint | Means |
|---|---|
| `list[int]` | a list of ints |
| `dict[str, float]` | a dict with string keys and float values |
| `tuple[int, str]` | a tuple of exactly two: an int, then a string |
| `int \| None` | an int, or `None` |
| `-> None` | the function returns nothing useful |

`int | None` is worth the typing. It tells every caller to handle the empty case, and a checker complains if they forget.

@fill py Add the hints. `find_price` takes a list of names and a dict from name to price, and gives back a price, or `None` when nothing matches.
== code
def find_price(wanted: [[list[str]]], prices: [[dict[str, float]]]) -> [[float | None||None | float]]:
    for name in wanted:
        if name in prices:
            return prices[name]
    return None

hints = find_price.__annotations__
print(hints["wanted"])
print(hints["prices"])
print(len(str(hints["return"])))
== output
list[str]
dict[str, float]
12
== why
`__annotations__` is where Python keeps the hints, which is all it does with them. The last one is `float | None` (or the same two the other way round), 12 characters long.
@end

@why Why Python doesn't enforce them
Python was a language without declared types for more than twenty years before hints were standardised in Python 3.5. Enforcing them would have broken working programs and slowed every call. The designers aimed them at tools that read code, and wrote into the proposal that Python would stay dynamically typed and that they had no wish to make hints mandatory. You can add them one function at a time. The cost is that a wrong hint sits there looking true until a checker reads it.
@end

## Classes that mostly hold values

You've written this kind of class: an `__init__` that copies each argument onto `self`, a `__repr__`, an `__eq__`. A **dataclass** writes them from a list of fields.

@walk py Before and after @dataclass
Each field is a name with a hint, written in the class body.
== code
from dataclasses import dataclass

class Plain:
    def __init__(self, x, y=0):
        self.x = x
        self.y = y

@dataclass
class Point:
    x: int
    y: int = 0

print(Plain(2) == Plain(2))
print(Point(2))
print(Point(2) == Point(2))
== step 3 4 5 6
The plain class has only `__init__`. It can't print itself readably, and equality means "same object".
== step 8 9 10 11
The decorator reads the two annotated names, in order, and adds `__init__`, `__repr__` and `__eq__` to the class. The `= 0` becomes the default for `y`.
== step 13
| out: False
Two separate `Plain` objects.
== step 14
| ask: What does printing Point(2) show? :: Point(x=2, y=0) | <Point object at 0x...> | (2, 0)
| out: Point(x=2, y=0)
The generated `__repr__` names every field.
== step 15
| out: True
The generated `__eq__` compares the fields.
@end

The hint is what marks a name as a field. A line such as `y = 0` with no hint is an ordinary class attribute and `__init__` ignores it. The hint's type still isn't checked: `Point("a", "b")` works.

As with function parameters, fields without a default must come before fields with one.

@predict py
from dataclasses import dataclass

@dataclass
class Item:
    name: str
    qty: int

a = Item("pen", "3")
a.qty = a.qty * 2
print(a)
== options
Item(name='pen', qty=6)
Item(name='pen', qty='33')
An error, because qty is an int
An error, because a dataclass can't be changed
== output
Item(name='pen', qty='33')
== why
The string `"3"` is stored as it came, so `* 2` repeats it. Changing the field is fine too: a dataclass can be changed unless you ask for it not to be.
@end

## Options you'll use

**A list or dict default** needs a factory. Writing `tags: list = []` would give every object the same list, the trap from the classes lesson, so `@dataclass` refuses it with `ValueError` as soon as the class is made. Write `field(default_factory=list)`, which calls `list()` once for each new object.

**`__post_init__`** is a method that the generated `__init__` calls at its end. Put your checks there.

**`frozen=True`** makes assigning to a field raise an error (`FrozenInstanceError`, a kind of `AttributeError`). A frozen dataclass also gets a `__hash__` from its fields, so it can be a dictionary key. One that isn't frozen is unhashable, for the reason you saw with `__eq__`.

**`order=True`** adds `<`, `<=`, `>` and `>=`, comparing the fields like a tuple, in the order you listed them.

@spot py This stops with ValueError before it creates any basket. Which line is at fault?
== code
from dataclasses import dataclass, field

@dataclass
class Basket:
    owner: str  ~~ a field with no default, rightly listed first
    items: list[str] = []  #!!
    coupon: str | None = None  ~~ None can't be changed, so sharing it is safe

a = Basket("Noor")
== why
A list default would be shared by every basket. The fix is `items: list[str] = field(default_factory=list)`.
@end

@code py Orders with a total
Make `Line` and `Order` dataclasses. A `Line` has `name`, `price` (in paise) and `qty`, which defaults to 1. A `qty` below 1 raises `ValueError`. An `Order` has `customer` and `lines`, a list that starts empty. Give it `add(line)` and a read-only property `total`.
== starter
from dataclasses import dataclass, field

class Line:
    pass

class Order:
    pass
== solution
from dataclasses import dataclass, field

@dataclass
class Line:
    name: str
    price: int
    qty: int = 1

    def __post_init__(self):
        if self.qty < 1:
            raise ValueError(f"qty must be at least 1, got {self.qty}")

@dataclass
class Order:
    customer: str
    lines: list[Line] = field(default_factory=list)

    def add(self, line: Line) -> None:
        self.lines.append(line)

    @property
    def total(self) -> int:
        return sum(line.price * line.qty for line in self.lines)
== tests
a, b = Order("Ana"), Order("Ben")
a.add(Line("pen", 1000, 3))
a.add(Line("pad", 4500))
check("total", a.total, 7500)
check("orders don't share lines", (len(b.lines), b.total), (0, 0))
check("lines compare by value", Line("pen", 1000) == Line("pen", 1000, 1))
check("readable repr", repr(Line("pad", 4500)), "Line(name='pad', price=4500, qty=1)")
check("qty 0 is refused", raises(ValueError, Line, "pen", 10, 0), True)
check("total can't be assigned", raises(AttributeError, setattr, a, "total", 0), True)
== wrong
from dataclasses import dataclass, field

@dataclass
class Line:
    name: str
    price: int
    qty: int = 1

@dataclass
class Order:
    customer: str
    lines: list[Line] = field(default_factory=list)
    def add(self, line):
        self.lines.append(line)
    @property
    def total(self):
        return sum(line.price * line.qty for line in self.lines)
== hint
`@dataclass` goes on the line above each `class`. The fields are annotated names.
== hint
The check on `qty` goes in `__post_init__`.
== why
`total` is worked out from the lines each time, so it can't fall out of step with them.
@end

@code py Seats as keys
Make `Seat` a frozen, ordered dataclass with `row` (a letter) and `number`. Then write `book(bookings, seat, name)`: it returns a **new** dict with the booking added and raises `ValueError` if the seat is taken. Write `manifest(bookings)`, which returns a list of `(seat, name)` pairs sorted by row, then number.
== starter
from dataclasses import dataclass

class Seat:
    pass

def book(bookings, seat, name):
    pass

def manifest(bookings):
    pass
== solution
from dataclasses import dataclass

@dataclass(frozen=True, order=True)
class Seat:
    row: str
    number: int

def book(bookings: dict[Seat, str], seat: Seat, name: str) -> dict[Seat, str]:
    if seat in bookings:
        raise ValueError(f"{seat} is taken")
    return {**bookings, seat: name}

def manifest(bookings: dict[Seat, str]) -> list[tuple[Seat, str]]:
    return sorted(bookings.items())
== tests
empty = {}
one = book(empty, Seat("B", 2), "Ira")
two = book(book(one, Seat("A", 10), "Jo"), Seat("A", 9), "Kim")
check("the old dict is unchanged", empty, {})
check("an equal seat finds the booking", one.get(Seat("B", 2)), "Ira")
check("a taken seat is refused", raises(ValueError, book, one, Seat("B", 2), "Lee"), True)
check("sorted by row then number", [n for _, n in manifest(two)], ["Kim", "Jo", "Ira"])
check("a seat can't be changed", raises(AttributeError, setattr, Seat("A", 1), "number", 2), True)
== wrong
from dataclasses import dataclass
@dataclass(unsafe_hash=True, order=True)
class Seat:
    row: str
    number: int
def book(bookings, seat, name):
    if seat in bookings:
        raise ValueError("taken")
    return {**bookings, seat: name}
def manifest(bookings):
    return sorted(bookings.items())
== hint
Two arguments to the decorator give you everything `Seat` needs.
== hint
Tuples `(seat, name)` compare the seat first, so sorting `bookings.items()` works once seats can be ordered.
== why
A key whose fields can change is a key that can get lost, because its hash changes with them. `frozen=True` rules that out.
@end

## A fixed set of choices

A book that's `"on_loan"`, `"onloan"` or `"On Loan"` depending on who typed it is a bug waiting. An **enum** lists the allowed values as named members.

```py
from enum import Enum

class Light(Enum):
    RED = "red"
    GREEN = "green"

now = Light.RED
now == Light.RED        # True
now == "red"            # False: a member isn't its value
now.value               # "red"
Light("green")          # Light.GREEN, looked up by value
```

`Light.GREN` raises `AttributeError` at once, where the string `"gren"` would have travelled on.

@code py A library loan
Write the enum `State` with `AVAILABLE`, `ON_LOAN` and `LOST`, and a dataclass `Book` with `title`, `state` (starts available) and `borrower` (a name or `None`). `lend(name)` works only on an available book. `give_back()` works only on a book on loan. `report_lost()` works on a book on loan, keeping the borrower's name. `found()` works only on a lost book and makes it available. A move that isn't allowed raises `ValueError` and changes nothing. A book that's available never has a borrower.
== starter
from dataclasses import dataclass
from enum import Enum

class State(Enum):
    AVAILABLE = "available"

class Book:
    pass
== solution
from dataclasses import dataclass
from enum import Enum

class State(Enum):
    AVAILABLE = "available"
    ON_LOAN = "on loan"
    LOST = "lost"

@dataclass
class Book:
    title: str
    state: State = State.AVAILABLE
    borrower: str | None = None

    def _require(self, expected: State) -> None:
        if self.state != expected:
            raise ValueError(f"{self.title} is {self.state.value}, not {expected.value}")

    def lend(self, name: str) -> None:
        self._require(State.AVAILABLE)
        self.state, self.borrower = State.ON_LOAN, name

    def give_back(self) -> None:
        self._require(State.ON_LOAN)
        self.state, self.borrower = State.AVAILABLE, None

    def report_lost(self) -> None:
        self._require(State.ON_LOAN)
        self.state = State.LOST

    def found(self) -> None:
        self._require(State.LOST)
        self.state, self.borrower = State.AVAILABLE, None
== tests
b = Book("Kim")
check("starts available", (b.state == State.AVAILABLE, b.borrower), (True, None))
check("can't return what isn't out", raises(ValueError, b.give_back), True)
check("can't lose a shelved book here", raises(ValueError, b.report_lost), True)
b.lend("Uma")
check("lent", (b.state == State.ON_LOAN, b.borrower), (True, "Uma"))
check("can't lend twice", raises(ValueError, b.lend, "Vik"), True)
check("a refused move changes nothing", b.borrower, "Uma")
b.report_lost()
check("lost keeps the name", (b.state == State.LOST, b.borrower), (True, "Uma"))
check("a lost book can't be lent", raises(ValueError, b.lend, "Vik"), True)
check("a lost book isn't returned with give_back", raises(ValueError, b.give_back), True)
b.found()
check("found clears the borrower", (b.state == State.AVAILABLE, b.borrower), (True, None))
b.lend("Vik")
b.give_back()
check("returned", (b.state == State.AVAILABLE, b.borrower), (True, None))
== wrong
from dataclasses import dataclass
from enum import Enum
class State(Enum):
    AVAILABLE = "available"
    ON_LOAN = "on loan"
    LOST = "lost"
@dataclass
class Book:
    title: str
    state: State = State.AVAILABLE
    borrower: str | None = None
    def lend(self, name):
        self.borrower = name
        if self.state != State.AVAILABLE:
            raise ValueError("no")
        self.state = State.ON_LOAN
    def give_back(self):
        if self.state == State.AVAILABLE:
            raise ValueError("no")
        self.state, self.borrower = State.AVAILABLE, None
    def report_lost(self):
        if self.state != State.ON_LOAN:
            raise ValueError("no")
        self.state = State.LOST
    def found(self):
        if self.state != State.LOST:
            raise ValueError("no")
        self.state, self.borrower = State.AVAILABLE, None
== hint
Every method has the same first step: check the current state, and raise before changing anything.
== hint
A small helper that raises unless the state is the expected one saves writing that four times.
== why
The four methods are the only moves you've allowed, so the rules live in one place. The hint `str | None` also tells the next reader that `borrower` may be empty.
@end

## Three more hints you'll meet

A **`TypedDict`** describes the keys of an ordinary dictionary, for data such as parsed JSON. At run time it's a plain `dict` and nothing is checked.

A **`Protocol`** is duck typing written down: "anything with a `send(message: str)` method". A class matches by having the method, without inheriting from the protocol.

A **generic** function links types together. In `def first[T](xs: list[T]) -> T`, `T` stands for whatever the list holds, so a checker knows that `first([1, 2])` is an int. This spelling needs Python 3.12 or newer.

```py
from typing import Protocol, TypedDict

class Movie(TypedDict):
    title: str
    year: int

class CanSend(Protocol):
    def send(self, message: str) -> None: ...

def alert(sender: CanSend) -> None:
    sender.send("disk is full")
```

@quiz Which of these can stop a wrong value **while the program is running**?
+ A check in `__post_init__` that raises | Right. It's ordinary code, so it runs every time an object is made.
+ `frozen=True`, when someone assigns to a field | Right. The dataclass really does block the assignment. It says nothing about the value passed to the constructor.
- A hint such as `qty: int` | Python stores the hint and never compares it with the value.
- A `TypedDict` | It's a plain dictionary while running. Only a checker reads the key types.
- A `Protocol` hint on a parameter | A checker uses it. The call itself goes ahead with anything, and fails only if a missing method is called.
@end

@deep Where the checks come from
Because data from outside your program, such as a form or a web request, has no reliable type, some libraries read the hints and check values with them at run time. pydantic is the best known. That's the library choosing to read `__annotations__`; Python itself still doesn't.

A dataclass's generated `__eq__` and ordering only accept another object of exactly the same class. Comparing with a subclass or a tuple gives `NotImplemented`.
@end

@ask
? Should I put hints on everything?
On functions other code calls, and on dataclass fields, yes. Local variables rarely need them, since a checker can work out their types.
? `List[int]` or `list[int]`?
`list[int]`, since Python 3.9. You'll see the capital form from `typing` in older code.
? Dataclass or dictionary?
A dictionary when the keys aren't known in advance. A dataclass when the fields are fixed, because a misspelt attribute is caught by a checker and by your editor.
@end

@card Does Python check type hints when the program runs? :: No. A type checker or editor reads them.
@card How do you give a dataclass field an empty list default? :: <code>field(default_factory=list)</code>, so each object gets a new one.
@card What does <code>frozen=True</code> do? :: Assigning to a field raises, and the class gets a hash from its fields.
@card What does <code>@dataclass</code> write by default? :: <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>.
