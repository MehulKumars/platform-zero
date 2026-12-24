---
title: Functions
goal: Package work behind a name, pass values in, and get values back.
min: 10
---
@predict py
def double(n):
    print(n * 2)

result = double(4)
print(result)
== output
8
None
== why
`double` **prints** 8 but never **returns** anything, so the call gives back `None`. Printing shows something to a person. Returning hands it to the rest of your program.
@end

A function takes inputs, does one job and returns a result. Names created inside it are private and disappear when it finishes.

```py
def area(width, height=1):      # height has a default
    return width * height

area(3, 4)            # 12, matched by position
area(height=2, width=5)   # 10, matched by name
```

@fill py
Fill the blanks so this prints `Hi, Ravi!` and then `Hey, Ravi!`.
== code
def greet(name, word=[["Hi"]]):
    [[return]] f"{word}, {name}!"

print(greet("Ravi"))
print(greet("Ravi", [[word]]="Hey"))
== output
Hi, Ravi!
Hey, Ravi!
== why
A default is used only when the caller leaves that argument out.
@end

@predict py
def add(item, basket=[]):
    basket.append(item)
    return basket

print(add("apple"))
print(add("bread"))
== options
['apple']\n['bread']
['apple']\n['apple', 'bread']
== output
['apple']
['apple', 'bread']
== why
The default list is created **once**, when Python reads the `def`, and every call shares it. This is the most famous trap in Python. Use `basket=None`, then make a new list inside.
@end

@code py Fix the shared basket
Make each call without a basket start a fresh one, while still adding to a basket that's passed in.
== starter
def add(item, basket=[]):
    basket.append(item)
    return basket
== solution
def add(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket
== tests
check("first call", add("apple"), ["apple"])
check("second call starts fresh", add("bread"), ["bread"])
mine = ["egg"]
check("adds to a given basket", add("milk", mine), ["egg", "milk"])
empty = []
add("tea", empty)
check("adds to a given empty basket", empty, ["tea"])
== wrong
def add(item, basket=None):
    basket = basket or []
    basket.append(item)
    return basket
== hint
Use a default that can't be changed, such as `None`, and check for it inside.
== hint
Test with `is None`. If you write `if not basket`, an empty basket that someone passed in gets replaced too.
== why
`basket or []` nearly works, but an empty list counts as false, so the caller's own empty basket is silently ignored. Small difference, long afternoon of debugging.
@end

@code py Functions that take functions
A function is a value too. Write `apply_twice(f, x)` that calls `f` on `x`, then `f` again on the result.
== starter
def apply_twice(f, x):
    pass
== solution
def apply_twice(f, x):
    return f(f(x))
== tests
check("add three twice", apply_twice(lambda n: n + 3, 10), 16)
check("shout twice", apply_twice(lambda s: s + "!", "go"), "go!!")
== wrong
def apply_twice(f, x):
    return f(x) + f(x)
== hint
Call `f(x)` first. What do you do with the value that comes back?
== why
`lambda n: n + 3` is a small unnamed function. Passing functions around is how `sorted(people, key=...)` works.
@end

@ask
? When should something become a function?
When you'd otherwise paste it twice, or when a few lines deserve a name. If you can't name it, it may be doing two jobs.
? Can a function return two things?
Yes: `return low, high` gives back a tuple, and the caller can write `low, high = bounds(xs)`.
? Can a function change a variable outside it?
It can read outer names. Assigning creates a new private one instead. Return the new value, because that keeps the effect visible at the call.
@end

@card Why is <code>def f(items=[])</code> a trap? :: The default list is made once and shared by every call. Use <code>None</code> and create the list inside.
@card <code>print</code> or <code>return</code>? :: Print shows a person something. Return hands a value to the caller. A function with no return gives back <code>None</code>.
