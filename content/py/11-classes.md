---
title: Classes
goal: Bundle data with the actions that keep it valid.
min: 11
---
Use a class when some data and some rules always travel together. A bank balance shouldn't be a loose number anyone can set to anything.

@predict py
class Counter:
    def __init__(self):
        self.n = 0
    def up(self):
        self.n += 1
        return self

a = Counter()
b = Counter()
a.up().up()
print(a.n, b.n)
== output
2 0
== why
Each call to `Counter()` makes a separate object with its own `n`. `self` is the object the method was called on.
@end

@code py A playlist with rules
Build `Playlist`. `add(song)` ignores a song that's already there. `next()` returns the current song and moves on, wrapping round at the end. It returns `None` when the playlist is empty.
== starter
class Playlist:
    def __init__(self):
        self.songs = []

    def add(self, song):
        pass

    def next(self):
        pass
== solution
class Playlist:
    def __init__(self):
        self.songs = []
        self.at = 0

    def add(self, song):
        if song not in self.songs:
            self.songs.append(song)

    def next(self):
        if not self.songs:
            return None
        song = self.songs[self.at]
        self.at = (self.at + 1) % len(self.songs)
        return song
== tests
p = Playlist()
check("empty", p.next(), None)
for s in ["A", "B", "A"]: p.add(s)
check("no duplicates", len(p.songs), 2)
check("plays and wraps", [p.next() for _ in range(5)], ["A", "B", "A", "B", "A"])
check("two playlists are separate", Playlist().songs, [])
== wrong
class Playlist:
    songs = []
    at = 0
    def add(self, song):
        if song not in self.songs:
            self.songs.append(song)
    def next(self):
        if not self.songs:
            return None
        song = self.songs[self.at]
        self.at = (self.at + 1) % len(self.songs)
        return song
== hint
The object has to remember where it is. Add something in `__init__` for that.
== hint
`(at + 1) % len(songs)` steps forward and wraps to 0.
== why
A list written directly under `class` is shared by **every** object. It's the default-argument trap again. Set it in `__init__`.
@end

For plain records, a **dataclass** writes the boring parts for you: the constructor, a readable `print`, and `==` that compares the contents.

@predict py
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int = 0

print(Point(2))
print(Point(1, 2) == Point(1, 2))
== output
Point(x=2, y=0)
True
== why
Without the decorator, two objects are equal only when they're the *same* object.
@end

@code py Two kinds of payment
Both classes need a `fee(amount)` method: a card costs 2% and UPI is free. Then write `total(amount, method)`, which works with either and never asks which one it got.
== starter
class Card:
    pass

class Upi:
    pass

def total(amount, method):
    pass
== solution
class Card:
    def fee(self, amount):
        return amount * 0.02

class Upi:
    def fee(self, amount):
        return 0

def total(amount, method):
    return amount + method.fee(amount)
== tests
check("card", total(100, Card()), 102.0)
check("upi", total(100, Upi()), 100)
class Crypto:
    def fee(self, amount): return 9
check("a kind you've never seen", total(100, Crypto()), 109)
== wrong
class Card: pass
class Upi: pass
def total(amount, method):
    return amount * 1.02 if isinstance(method, Card) else amount
== hint
`total` should call `method.fee(amount)` and trust it.
== why
If `total` asked "are you a Card?", every new payment type would mean editing it. Letting each object answer for itself is called polymorphism, and it's most of what object-oriented design is for.
@end

@ask
? Class, dictionary or dataclass?
A dictionary for data whose keys you don't know in advance. A dataclass for a record with known fields. A full class when there are rules to protect.
? Should I use inheritance?
Rarely. Prefer an object that *has* another object. Inheritance fits when something truly *is a* special case and needs all of the parent's behaviour.
? What does a leading underscore mean, as in `self._cache`?
"Private, please don't touch." Python doesn't enforce it, but people respect it.
@end

@card What is <code>self</code>? :: The particular object the method was called on. <code>a.up()</code> passes <code>a</code> as <code>self</code>.
@card What does <code>@dataclass</code> write for you? :: <code>__init__</code>, a readable <code>__repr__</code>, and <code>==</code> that compares fields.
