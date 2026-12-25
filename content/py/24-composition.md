---
title: Inheritance or composition
goal: Choose between building on a class and holding one inside another.
min: 30
needs: py/classes, py/special-methods
---
@predict py An online course has videos, and every video is also a lesson. What does this print?
class Lesson:
    def __init__(self, title):
        self.title = title

    def minutes(self):
        return 10

    def card(self):
        return f"{self.title}: {self.minutes()} min"

class Video(Lesson):
    def minutes(self):
        return 4

print(Video("Loops").card())
== options
Loops: 4 min
Loops: 10 min
An error, because Video has no card method
== output
Loops: 4 min
== why
`Video` wrote one method and got the other two from `Lesson`. Inside `card`, `self` is still the video, so `self.minutes()` finds the video's version.
@end

## Building one class on another

`class Video(Lesson)` says that `Video` **inherits** from `Lesson`. `Lesson` is the **parent** (or base class) and `Video` is the **child** (or subclass). Writing a method in the child with the same name as one in the parent is called **overriding** it.

Attribute lookup from the classes lesson gets longer: Python looks on the object, then on its class, then on the parent, then the parent's parent, and takes the first one it finds. Every chain ends at `object`, the class all others come from.

`__init__` is found the same way. If the child writes its own, the parent's no longer runs by itself. You call it with `super().__init__(...)`, where `super()` means "carry on looking after this class".

@spot py This crashes on the last line with AttributeError. Which line is at fault?
== code
class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

class Savings(Account):
    def __init__(self, owner, rate):
        self.rate = rate  #!!

s = Savings("Asha", 0.04)
print(s.balance)  ~~ this is where it fails, but reading a balance from an account is reasonable
== why
`Savings.__init__` replaces the parent's, so `owner` and `balance` were never set. The method needs `super().__init__(owner)` next to the line that sets the rate. The parent can then add new attributes later and every child gets them.
@end

## More than one parent

A class can name several parents, as in `class C(A, B)`. Python then has to choose an order to search them. It works that order out once, when the class is made, and stores it in `C.__mro__`, the **method resolution order**.

@rule The order in which classes are searched
1. A class comes before all of its parents.
2. Parents are searched in the order you listed them.
3. Each class appears once. A shared grandparent waits until every class built on it has been searched.
4. `super()` means "the next class in this order", which isn't always the parent of the class you're reading.

If no order can satisfy rules 1 and 2, Python refuses to create the class.
@end

@walk py Four classes, one search order
== code
class Device:
    def hello(self):
        return "device"
class Printer(Device):
    def hello(self):
        return "printer+" + super().hello()
class Scanner(Device):
    def hello(self):
        return "scanner+" + super().hello()
class Copier(Printer, Scanner):
    pass

print(Copier().hello())
== step 10
| row order: Copier | Printer | Scanner | Device | object
`Copier` first (rule 1), then `Printer` and `Scanner` as listed (rule 2). `Device` waits until both are done (rule 3).
== step 5 6
`Copier` has no `hello`, so the search moves on and finds `Printer`'s.
== step 6
| ask: Which hello does super() call from inside Printer here? :: Scanner's | Device's | Copier's
Rule 4. The object is a `Copier`, so "next after `Printer`" is `Scanner`, although `Printer`'s only parent is `Device`.
== step 9
`Scanner`'s method runs, and its `super()` means the next one again, `Device`.
== step 3
`Device` returns `"device"`, and the calls finish in reverse order.
== step 13
| out: printer+scanner+device
Each class added its part once.
@end

@predict py
class A:
    def who(self):
        return "A"

class B(A):
    pass

class C(A):
    def who(self):
        return "C"

class D(B, C):
    pass

print(D().who())
== options
A
C
An error
== output
C
== why
The order is D, B, C, A, object. `B` has no `who` of its own, so the search goes to `C` before it reaches `A`.
@end

## Asking what something is

`isinstance(x, Lesson)` is true for a `Lesson` and for any subclass, so a `Video` passes. `type(x) == Lesson` is false for a video, which is why `isinstance` is usually the right test.

Often you don't need to ask at all. Python looks a method up when the line runs, so **any** object with the right method works, whatever it inherits from. This is called **duck typing**, after the saying that if it quacks like a duck, you can treat it as one. It's also why `for` works on your deck of cards.

A chain of `if isinstance(...)` tests that does something different for each type is a warning sign. Each new type means finding and editing every such chain. Move the difference into a method with the same name on each class, and call it. That's **polymorphism**: one call, and each object answers in its own way.

@code py Ways to pay
A card payment costs 2% extra, UPI costs nothing and cash on delivery costs a flat 40. Give each class a `fee(amount)` method, then write `total(amount, method)` so that it works with any of them, and with payment types nobody has invented yet.
== starter
class Card:
    pass

class Upi:
    pass

class CashOnDelivery:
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

class CashOnDelivery:
    def fee(self, amount):
        return 40

def total(amount, method):
    return amount + method.fee(amount)
== tests
check("card", total(500, Card()), 510.0)
check("upi", total(500, Upi()), 500)
check("cash on delivery", total(500, CashOnDelivery()), 540)
class Voucher:
    def fee(self, amount):
        return -50
check("a type you've never seen", total(500, Voucher()), 450)
== wrong
class Card:
    pass
class Upi:
    pass
class CashOnDelivery:
    pass
def total(amount, method):
    if isinstance(method, Card):
        return amount * 1.02
    if isinstance(method, CashOnDelivery):
        return amount + 40
    return amount
== hint
`total` needs one line. It asks the method object for its fee.
== why
No parent class was needed. The three classes only share the name and shape of one method, and that's all `total` relies on.
@end

## Inherit, or hold

The other way to use a class is to keep an object of it as an attribute and pass work on to it. That's **composition**: your class **has** one. Passing a call on is called **delegating**. Both ways reuse code, but they promise different things.

@walk py A stack that isn't one
A stack is a pile where you add and take at the top only. Here it is built by inheriting from `list`.
== code
class Stack(list):
    def push(self, item):
        self.append(item)

plates = Stack()
plates.push("red")
plates.push("blue")
plates.insert(0, "green")
print(plates)
== step 7
| row plates: red | blue
So far it behaves like a stack. `pop()` would give back `"blue"`, the last one in.
== step 8
| ask: Stack never defined insert. What happens on this line? :: green goes to the bottom | AttributeError | green goes on top
| row plates: green | red | blue
`insert` is inherited from `list`, so anyone can slide something underneath. Sorting, slicing and deleting from the middle came along too.
== step 9
| out: ['green', 'red', 'blue']
The class is called `Stack`, and its one rule is already broken.
@end

@code py Rebuild it with composition
Write `Stack` so that it **holds** a list. It offers `push(item)`, `pop()`, `peek()` (the top item, left where it is) and `len(stack)`, and nothing that reaches into the middle. `pop` and `peek` on an empty stack raise `IndexError`.
== starter
class Stack(list):
    def push(self, item):
        self.append(item)

    def peek(self):
        return self[-1]
== solution
class Stack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        return self._items.pop()

    def peek(self):
        return self._items[-1]

    def __len__(self):
        return len(self._items)
== tests
s = Stack()
s.push(1)
s.push(2)
check("peek", s.peek(), 2)
check("peek leaves it there", len(s), 2)
check("pop gives the newest first", (s.pop(), s.pop()), (2, 1))
check("empty pop", raises(IndexError, s.pop), True)
check("empty peek", raises(IndexError, s.peek), True)
check("no insert", hasattr(s, "insert"), False)
check("no indexing into the middle", hasattr(s, "__getitem__"), False)
check("two stacks are separate", (Stack().push(1), len(Stack()))[1], 0)
== wrong
class Stack(list):
    def push(self, item):
        self.append(item)
    def peek(self):
        return self[-1]
    def insert(self, i, item):
        raise TypeError("no")
== hint
Remove `(list)` and make a list attribute in `__init__`.
== hint
Each method is one line that passes the work to `self._items`. The list already raises `IndexError` when it's empty.
== why
The new class offers what you wrote and no more. Blocking `insert` in a subclass would still leave slicing, deleting, sorting and the rest, and you'd have to chase each one.
@end

@rule When to inherit
Inherit only when both of these are true:

1. The child can stand in **anywhere** the parent is used, and behave as that code expects.
2. You want **all** of the parent's methods to be available on the child.

Otherwise, hold the object as an attribute and delegate the calls you want.
@end

@why Why holding is the safer default
A child depends on how its parent works inside. If the parent later changes which of its methods call which, a child that overrode one of them can break without changing a line. A class that holds another uses only its public methods, so there's less that can go wrong between them. You can also hand it a different part, such as a fake that records emails during a test. The price of composition is writing small methods that pass calls on.
@end

@sort Would you inherit, or hold?
== buckets
Inherit (is a)
Hold (has a)
== items
2 A car and its engine | A car isn't a kind of engine. It has one, and you might swap it.
1 Your `PaymentDeclined` error and Python's `Exception` | It must work anywhere an exception does, including `raise` and `except`.
2 A music player and its list of songs | Callers shouldn't be able to do everything to the list that a list allows.
2 A report builder and the thing that sends email | Sending is a job it uses, and a test will want to swap in a fake.
1 A `GoldMember` and a `Member`, where every screen that takes a member must take a gold one | It can stand in everywhere and wants everything a member has.
== why
Ask "is every child thing fully a parent thing, in all the code?" before "would this save me typing?".
@end

## Requiring a method

Sometimes you want a parent whose only job is to say "every child must have this method". The `abc` module, short for abstract base classes, does that.

```py
from abc import ABC, abstractmethod

class Sender(ABC):
    @abstractmethod
    def send(self, message):
        ...
```

`Sender()` now raises `TypeError`, and so does making an object of any subclass that hasn't overridden `send`. The mistake shows up when the object is made, instead of later when something tries to send. The `...` is a placeholder body that does nothing.

@code py A notifier you can test
Write three classes. `Sender` is abstract and requires `send(message)`. `FakeSender` is a sender for tests: it appends each message to its `sent` list, but if it was made with `broken=True`, `send` raises `ConnectionError`. `Notifier(senders)` has `notify(message)`, which tries **every** sender, skips the ones that raise `ConnectionError`, and returns how many succeeded.
== starter
from abc import ABC, abstractmethod

class Sender(ABC):
    pass

class FakeSender(Sender):
    def __init__(self, broken=False):
        self.broken = broken

class Notifier:
    def __init__(self, senders):
        self.senders = senders
== solution
from abc import ABC, abstractmethod

class Sender(ABC):
    @abstractmethod
    def send(self, message):
        ...

class FakeSender(Sender):
    def __init__(self, broken=False):
        self.broken = broken
        self.sent = []

    def send(self, message):
        if self.broken:
            raise ConnectionError("can't reach the server")
        self.sent.append(message)

class Notifier:
    def __init__(self, senders):
        self.senders = senders

    def notify(self, message):
        delivered = 0
        for sender in self.senders:
            try:
                sender.send(message)
            except ConnectionError:
                continue
            delivered += 1
        return delivered
== tests
check("Sender itself can't be made", raises(TypeError, Sender), True)
good, bad, other = FakeSender(), FakeSender(broken=True), FakeSender()
n = Notifier([good, bad, other])
check("counts the successes", n.notify("hi"), 2)
check("the one after a failure still gets it", other.sent, ["hi"])
check("the fake records messages", good.sent, ["hi"])
check("a broken fake records nothing", bad.sent, [])
check("no senders", Notifier([]).notify("hi"), 0)
class Pigeon:
    def __init__(self):
        self.got = None
    def send(self, message):
        self.got = message
p = Pigeon()
check("any object with send works", (Notifier([p]).notify("coo"), p.got), (1, "coo"))
== wrong
from abc import ABC, abstractmethod
class Sender(ABC):
    @abstractmethod
    def send(self, message): ...
class FakeSender(Sender):
    def __init__(self, broken=False):
        self.broken = broken
        self.sent = []
    def send(self, message):
        if self.broken:
            raise ConnectionError()
        self.sent.append(message)
class Notifier:
    def __init__(self, senders):
        self.senders = senders
    def notify(self, message):
        delivered = 0
        try:
            for sender in self.senders:
                sender.send(message)
                delivered += 1
        except ConnectionError:
            pass
        return delivered
== hint
`Notifier` shouldn't care what kind of sender it holds. It only calls `send`.
== hint
The `try` belongs inside the loop, around the one call that can fail.
== hint
Add to the count only after `send` has returned without an error.
== why
`Notifier` **has** senders and inherits from nothing. A real email sender and the fake fit the same slot, so you can test what happens when the network is down without unplugging anything.
@end

@deep Mixins
You'll see libraries use several parents for small add-ons called **mixins**: a class with a few methods and no data of its own, such as one that adds a `to_json` method to whatever inherits it. They work because of the search order above. They stay readable while each mixin does one thing and the names don't collide.
@end

@ask
? Is deep inheritance bad?
Each level is another file to read to find where a method comes from. One or two levels are common. Past that, look for something you could hold instead.
? If duck typing works, why bother with `abc`?
You don't have to. It helps when other people will write the classes and you want a clear error, at creation time, if they leave something out.
? Should my errors really use inheritance?
Yes. `except ValueError` also catches subclasses of `ValueError`, which only works because of it.
@end

@card When is inheritance the right choice? :: When the child can stand in anywhere the parent is used and you want all of the parent's methods.
@card What does <code>super()</code> mean? :: The next class after this one in the object's method resolution order.
@card If a child class writes <code>__init__</code>, what must it usually do? :: Call <code>super().__init__(...)</code>, or the parent's attributes are never set.
@card What is duck typing? :: Any object with the needed method works, whatever class it is.
