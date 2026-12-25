---
title: Classes and objects
goal: Bundle data with the rules that keep it valid.
min: 28
needs: py/functions, py/mutability
---
@predict py A library keeps each loan in a dictionary. What does this print?
loan = {"book": "Dune", "days_left": 14}

def renew(loan):
    if loan["days_left"] > 0:
        loan["days_left"] = 14

loan["days_left"] = -500
renew(loan)
print(loan["days_left"])
== options
-500
14
An error
== output
-500
== why
`renew` checks its rule, but nothing makes people go through `renew`. Any line anywhere can write any value into the dictionary, including one that means nothing. The data and the rules about it live in separate places.
@end

A **class** lets you put them in one place. It's a new type that you design: which values each thing of that type holds, and which functions work on them. You've used types all along, such as `str` with its `.upper()`. Now you can make your own.

```py
class Loan:
    def __init__(self, book):
        self.book = book
        self.days_left = 14

    def pass_day(self):
        self.days_left = self.days_left - 1

first = Loan("Dune")
second = Loan("Emma")
first.pass_day()
```

`first` and `second` are **instances**, also called **objects**: separate things of the type `Loan`. A value stored on an object, such as `book`, is an **attribute**. A function written inside the class is a **method**.

## What happens when you call the class

@rule Making an object and calling a method
1. `Loan("Dune")` first makes a new, empty `Loan` object.
2. Python then calls `__init__` with that new object as the first argument and `"Dune"` after it. `__init__` (two underscores on each side) fills in the object's attributes. It must not return a value.
3. The call `Loan("Dune")` gives you the object.
4. `obj.method(a)` means `Class.method(obj, a)`, where `Class` is the type of `obj`. The object lands in the first parameter, which everyone names `self`.
@end

@walk py Two loans, one method
== code
class Loan:
    def __init__(self, book):
        self.book = book
        self.days_left = 14
    def pass_day(self):
        self.days_left = self.days_left - 1

first = Loan("Dune")
second = Loan("Emma")
first.pass_day()
print(first.days_left, second.days_left)
== step 8
| row first: book = "Dune" | days_left = 14
Rules 1 to 3. An empty object is made, `__init__` runs with `self` meaning that object and `book` meaning `"Dune"`, and the name `first` is bound to the result.
== step 9
| row second: book = "Emma" | days_left = 14
The same steps again, on a second empty object. This time `self` means the new one.
== step 10
| ask: Which object will `self` be inside this call? :: the one named first | the one named second | the class Loan
Rule 4: `first.pass_day()` is `Loan.pass_day(first)`, so `self` is the object on the left of the dot.
== step 6
| row first: book = "Dune" | days_left = 13
The right side is read first: `first` has 14 days, minus 1 is 13. Then 13 is stored on `first`. Nothing here mentions `second`.
== step 11
| out: 13 14
Each object keeps its own values.
@end

Inside a method, `self.days_left` is the object's value. A bare `days_left` would be an ordinary local name, which vanishes when the method returns.

@fill py Fill in the blanks so that each jar keeps its own total.
== code
class Jar:
    def __init__(self):
        [[self]].coins = 0

    def drop([[self]], amount):
        [[self.coins]] += amount

a = Jar()
b = Jar()
a.drop(5)
a.drop(2)
print(a.coins, b.coins)
== output
7 0
== why
`self.coins` lives on the object, so it's still there after `__init__` ends. A plain `coins = 0` would have created a local name and thrown it away.
@end

@why Why you have to write self
Many languages pass the object to a method without showing it. Python's designers borrowed the visible version from a language called Modula-3, and the official FAQ gives the reasons. Reading `self.days_left`, you know it belongs to the object and isn't a local name, without looking up the class. It also means a method is an ordinary function, so `Loan.pass_day(first)` works and needs no special syntax. The price is four extra letters and one common mistake, leaving them out.
@end

## Values shared by the whole class

A name assigned directly in the class body, outside any method, is a **class attribute**. There is one of it, stored on the class, and every instance can see it.

@rule Where an attribute is read from and written to
1. **Reading** `obj.name` looks on the object first. If it isn't there, Python looks on the class.
2. **Assigning** `obj.name = value` writes on the object, even if the class has a `name` too (a property, below, is the exception). From then on the object's own one hides the class one, for that object only.
3. `obj.name += 1` is a read and then a write: it reads by rule 1 and stores by rule 2.
4. `obj.name.append(x)` is only a read, followed by a change to whatever object was found. If it was found on the class, every instance sees the change.
@end

@predict py
class Ticket:
    price = 200

a = Ticket()
b = Ticket()
a.price += 50
Ticket.price = 300
print(a.price, b.price)
== options
250 300
350 300
300 300
250 200
== output
250 300
== why
`a.price += 50` gave `a` its own `price`, so the later change to the class doesn't reach `a`. `b` never got one and still looks at the class.
== step 1
| row Ticket (class): price = 200
| row a:
| row b:
The class has a `price`. Neither object has anything of its own yet.
== step 6
| row a: price = 250
`a.price += 50` reads first. `a` has no `price`, so the class's 200 is found (rule 1). 250 is then stored **on `a`** (rule 2).
== step 7
| row Ticket (class): price = 300
This changes the class's value.
== step 8
| out: 250 300
`a.price` finds its own 250. `b.price` finds nothing on `b` and reads 300 from the class.
@end

Class attributes suit values that really are the same for everyone, such as a tax rate. A list or a dictionary there is usually a bug, because of rule 4.

@spot py Every customer's cart ends up with everyone's items. Which line causes it?
== code
class Cart:
    items = []  #!!

    def __init__(self, owner):
        self.owner = owner  ~~ each cart gets its own owner, which is right

    def add(self, item):
        self.items.append(item)  ~~ correct once items belongs to the object

ravi = Cart("Ravi")
mina = Cart("Mina")
ravi.add("soap")
print(mina.items)
== why
`items = []` runs once, when the class is created, so there's one list. `self.items.append` finds it on the class and changes it (rule 4). The fix is `self.items = []` inside `__init__`, which runs once per cart.
@end

@quiz What is `x` after `x = Jar()`, if `Jar.__init__` sets `self.coins = 0` and has no `return`?
+ A `Jar` object | Right. The object exists before `__init__` runs, and the class call hands it back.
- `None`, because `__init__` returns nothing | `__init__` does give back `None`, but you aren't the one calling it. Python does, then gives you the object it made.
- The number 0 | 0 is stored on the object as `coins`. The object is what you get.
- Nothing, it's an error without a `return` | It's the other way round: returning anything except `None` from `__init__` raises `TypeError`.
@end

@code py A playlist that wraps round
Build `Playlist`. `add(song)` ignores a song that's already there. `play()` returns the current song and moves to the next one, going back to the start after the last. It returns `None` when the playlist is empty. Two playlists must never share songs.
== starter
class Playlist:
    def __init__(self):
        self.songs = []

    def add(self, song):
        pass

    def play(self):
        pass
== solution
class Playlist:
    def __init__(self):
        self.songs = []
        self.at = 0

    def add(self, song):
        if song not in self.songs:
            self.songs.append(song)

    def play(self):
        if not self.songs:
            return None
        song = self.songs[self.at]
        self.at = (self.at + 1) % len(self.songs)
        return song
== tests
p = Playlist()
check("an empty playlist plays None", p.play(), None)
for s in ["A", "B", "A"]:
    p.add(s)
check("no duplicates", len(p.songs), 2)
check("plays in order and wraps", [p.play() for _ in range(5)], ["A", "B", "A", "B", "A"])
check("a new playlist starts with nothing", Playlist().songs, [])
q = Playlist()
q.add("Z")
check("each playlist has its own position", q.play(), "Z")
== wrong
class Playlist:
    songs = []
    at = 0
    def add(self, song):
        if song not in self.songs:
            self.songs.append(song)
    def play(self):
        if not self.songs:
            return None
        song = self.songs[self.at]
        self.at = (self.at + 1) % len(self.songs)
        return song
== hint
The object has to remember where it is between calls. Give it an attribute for that in `__init__`.
== hint
`(self.at + 1) % len(self.songs)` steps forward, and gives 0 after the last position.
== why
`__init__` runs once per object, so each playlist gets its own list and its own position. The position is **state**: a value the object keeps between calls.
@end

## Guarding the data

An **invariant** is a rule about an object that should be true the whole time, such as "a balance is never below zero". Your methods can enforce it. To stop people walking round the methods, Python programmers use two tools.

The first is a name starting with an underscore, such as `_balance`. It means "this is internal, leave it alone". Python does **not** enforce it.

The second is a **property**: a method that's used like an attribute. The line `@property` above a method sets this up. (Lines starting with `@` are decorators, which have a lesson of their own soon.)

```py
class Tank:
    def __init__(self):
        self._litres = 0

    @property
    def litres(self):
        return self._litres

    @litres.setter
    def litres(self, value):
        if value < 0:
            raise ValueError("a tank can't hold less than nothing")
        self._litres = value
```

Now `t.litres` runs the first method and `t.litres = 5` runs the second, with `value` set to 5. If you leave out the setter, assigning raises `AttributeError`, which gives you a read-only attribute. Because properties look like attributes, you can start with a plain attribute and turn it into a property later without changing the code that uses it.

@code py An account that can't go negative
`Account(100)` starts with a balance of 100. `account.balance` reads it, and assigning to `balance` must raise `AttributeError`. `deposit(n)` and `withdraw(n)` change it. Both raise `ValueError` if `n` is zero or less, and `withdraw` also raises `ValueError` if there isn't enough, leaving the balance as it was.
== starter
class Account:
    def __init__(self, balance):
        self.balance = balance

    def deposit(self, n):
        self.balance += n

    def withdraw(self, n):
        self.balance -= n
== solution
class Account:
    def __init__(self, balance):
        self._balance = balance

    @property
    def balance(self):
        return self._balance

    def deposit(self, n):
        if n <= 0:
            raise ValueError("deposit must be positive")
        self._balance += n

    def withdraw(self, n):
        if n <= 0:
            raise ValueError("withdrawal must be positive")
        if n > self._balance:
            raise ValueError("not enough money")
        self._balance -= n
== tests
a = Account(100)
a.deposit(50)
a.withdraw(30)
check("deposit and withdraw", a.balance, 120)
check("too much is refused", raises(ValueError, a.withdraw, 121), True)
check("the balance is unchanged afterwards", a.balance, 120)
check("a negative deposit is refused", raises(ValueError, a.deposit, -5), True)
check("a negative withdrawal is refused", raises(ValueError, a.withdraw, -5), True)
check("balance can't be assigned", raises(AttributeError, setattr, a, "balance", 10**6), True)
a.withdraw(120)
check("you can take everything", a.balance, 0)
== wrong
class Account:
    def __init__(self, balance):
        self._balance = balance
    @property
    def balance(self):
        return self._balance
    def deposit(self, n):
        self._balance += n
    def withdraw(self, n):
        if n > self._balance:
            raise ValueError("not enough money")
        self._balance -= n
== hint
Store the number as `self._balance` and offer `balance` as a property with no setter.
== hint
Check every bad case and `raise` before the line that changes the balance.
== why
`withdraw(-5)` would have **added** money, so "not more than the balance" isn't the only rule. The test uses `setattr(a, "balance", ...)`, which is the function form of `a.balance = ...`.
@end

## A second way to build an object

Sometimes data arrives in another shape, such as the text `"2024-03-01"`. A **class method**, marked `@classmethod`, receives the class itself as its first parameter, named `cls`. It can work out the values and then call `cls(...)` to make the object.

```py
class Date:
    def __init__(self, year, month, day):
        self.year, self.month, self.day = year, month, day

    @classmethod
    def from_text(cls, text):
        year, month, day = text.split("-")
        return cls(int(year), int(month), int(day))

d = Date.from_text("2024-03-01")
```

@code py One temperature, two scales
`Temperature(25)` takes Celsius. Give it properties `celsius` and `fahrenheit` that can both be read and assigned, and that never disagree. Anything below -273.15 °C raises `ValueError`, however it's set, the constructor included. Add the class method `parse`, so that `Temperature.parse("98.6F")` and `Temperature.parse("37C")` both work. The formula is F = C × 9 / 5 + 32.
== starter
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius
        self.fahrenheit = celsius * 9 / 5 + 32
== solution
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self.celsius * 9 / 5 + 32

    @fahrenheit.setter
    def fahrenheit(self, value):
        self.celsius = (value - 32) * 5 / 9

    @classmethod
    def parse(cls, text):
        number = float(text[:-1])
        if text[-1] == "C":
            return cls(number)
        t = cls(0)
        t.fahrenheit = number
        return t
== tests
t = Temperature(25)
check("reads Fahrenheit", t.fahrenheit, 77.0)
t.celsius = 100
check("Fahrenheit follows Celsius", t.fahrenheit, 212.0)
t.fahrenheit = 32
check("Celsius follows Fahrenheit", t.celsius, 0.0)
check("parses Fahrenheit", round(Temperature.parse("98.6F").celsius, 2), 37.0)
check("parses Celsius", Temperature.parse("37C").celsius, 37.0)
check("the constructor refuses", raises(ValueError, Temperature, -300), True)
check("assigning Celsius refuses", raises(ValueError, setattr, t, "celsius", -300), True)
check("assigning Fahrenheit refuses", raises(ValueError, setattr, t, "fahrenheit", -500), True)
check("a refused value changes nothing", t.celsius, 0.0)
== wrong
class Temperature:
    def __init__(self, celsius):
        if celsius < -273.15:
            raise ValueError("below absolute zero")
        self.celsius = celsius
    @property
    def fahrenheit(self):
        return self.celsius * 9 / 5 + 32
    @fahrenheit.setter
    def fahrenheit(self, value):
        self.celsius = (value - 32) * 5 / 9
    @classmethod
    def parse(cls, text):
        number = float(text[:-1])
        if text[-1] == "C":
            return cls(number)
        t = cls(0)
        t.fahrenheit = number
        return t
== hint
If you store both numbers, every change has to update both. Store one and work the other out when asked.
== hint
Let `fahrenheit`'s setter assign to `self.celsius`. Then the check in the `celsius` setter covers it.
== hint
In `__init__`, `self.celsius = celsius` goes through your setter, so the check is written once. The setter itself stores into `self._celsius`.
== why
There's one stored value, so the two can't drift apart, and there's one check that every path goes through. A check in `__init__` alone would guard the object only when it's made.
@end

@deep Two underscores
A name such as `self.__pin`, with two underscores at the front and fewer than two at the end, is **mangled**: inside `class Card`, Python renames it to `_Card__pin`. So `card.__pin` from outside raises `AttributeError`, yet `card._Card__pin` still works.

It isn't a lock. It exists so that a class and another class built on top of it (the next lessons show how) can each use `__pin` without overwriting the other's. For ordinary "please don't touch", one underscore is the convention.
@end

@ask
? Do I need a class for everything?
No. Plain functions and dictionaries are fine for data you read and pass on. A class earns its place when there are rules to protect, or when the same few values travel together through many functions.
? Is `self` a keyword?
No. It's the first parameter of the method, and Python fills it with the object whatever you call it. Every Python programmer calls it `self`, so call it `self`.
? Can I add an attribute to an object from outside, like `first.note = "torn"`?
Yes, for ordinary classes. Only that object gets it. It's also why a typing mistake such as `first.day_left = 3` creates a new attribute without any error.
@end

@card What does <code>obj.method(a)</code> mean? :: <code>Class.method(obj, a)</code>. The object on the left of the dot becomes <code>self</code>.
@card Where does <code>obj.x = 5</code> write, if the class also has <code>x</code>? :: On the object. It hides the class attribute for that object only.
@card Why is a list written in the class body a trap? :: There's one list for all instances. <code>self.items.append</code> changes it for everyone. Create it in <code>__init__</code>.
@card What is a property for? :: Running code when an attribute is read or assigned, to compute it or to check it.
