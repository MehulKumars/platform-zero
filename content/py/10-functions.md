---
title: Functions
goal: Design a function with clear inputs and a returned result.
min: 30
needs: py/loops
---
@predict py What appears on the screen?
def double(n):
    print(n * 2)

result = double(4)
print(result)
== options
8\nNone
8\n8
8
== output
8
None
== why
`double` **prints** 8 and hands nothing back, so `result` refers to `None`. You've been using `def` and `return` to fit your code into the tests. Now you get the rules.
@end

A **function** is a block of code with a name. You write it once and run it wherever you need it, with different values each time.

```py
def area(width, height):
    """Area of a rectangle."""
    return width * height

print(area(3, 4))    # 12
print(area(10, 2))   # 20
```

`width` and `height` are the **parameters**: names waiting for values. The `3` and `4` in a call are the **arguments**: the values you send. The text in triple quotes is a **docstring**, a description that `help(area)` shows.

@rule What def does, and what a call does
`def` creates a function object and binds the name to it. The block is **not** run.

A call, the name followed by `( )`:

1. works out the arguments, left to right
2. binds each parameter name to its argument
3. runs the block until a `return`, or until the end
4. puts the returned value where the call was written

A `return` ends the call at once. A function that reaches its end without one, or has a bare `return`, gives back `None`. The `def` line must have run before the call runs.
@end

Without the brackets there is no call. `area` on its own is the function itself, a value like any other, and printing it shows something like `<function area at 0x...>`.

## print is for people, return is for code

@walk py Following result = double(4)
== code
def double(n):
    return n * 2

result = double(4)
print(result + 1)
== step 1
| double = a function
Python makes the function and binds the name. Line 2 doesn't run yet.
== step 4
| n = 4
The call: `n` is bound to 4, and Python jumps into the block.
== step 2
| ask: What does result get? :: 8 | None | the text "n * 2"
`n * 2` is 8, and `return` sends it back.
== step 4
| n gone
| result = 8
The call `double(4)` has turned into 8, and `n` no longer exists.
== step 5
| out: 9
If line 2 were `print(n * 2)`, you'd see 8 on screen, `result` would be `None`, and `None + 1` would raise a `TypeError`.
@end

@predict py
def first_even(numbers):
    for n in numbers:
        if n % 2 == 0:
            return n
        print("no:", n)
    return None
    print("finished")

print(first_even([7, 4, 6]))
== options
no: 7\n4
no: 7\n4\nfinished
no: 7\nNone
== output
no: 7
4
== why
`return n` leaves the whole function, loop included, so 6 is never looked at. The last line of the function can never run: whatever way you go, a `return` comes first.
@end

## Parameters are new names for the same values

A parameter isn't a copy. It's another name for the very object you passed, by the rule you know from `b = a`. Rebinding the parameter leaves the caller's name alone. Changing the object itself is seen by everyone who refers to it. Lists can be changed: `items.append(x)` adds `x` to the end of the list `items`.

@predict py
def change(number, items):
    number = number + 1
    items.append(number)

score = 5
log = []
change(score, log)
print(score, log)
== output
5 [6]
== why
Inside the call, `number` was moved to 6, which does nothing to `score`. But `items` and `log` are the same list, so what was appended is there after the call. Names made inside a function, such as `number` here, vanish when it ends.
@end

## Arguments by position, by name, and by default

```py
def greet(name, word="Hi"):
    return f"{word}, {name}!"

greet("Ravi")                    # "Hi, Ravi!"
greet("Ravi", "Hey")             # "Hey, Ravi!"   matched by position
greet(word="Yo", name="Ravi")    # "Yo, Ravi!"    matched by name
```

A **default**, `word="Hi"`, is used when the caller leaves that argument out. In a call, arguments given by position come first and ones given by name after them. In a `def`, parameters with defaults come after those without.

@fill py
Fill the blanks so this prints `Hi, Ravi!` and then `Hey, Ravi!`.
== code
def greet(name, word=[["Hi"||'Hi']]):
    [[return]] f"{word}, {name}!"

print(greet("Ravi"))
print(greet("Ravi", [[word]]="Hey"))
== output
Hi, Ravi!
Hey, Ravi!
== why
The default fills `word` in the first call. The second call names the parameter and sends its own value, so the default isn't used.
@end

@code py Area with a default
Write `area(width, height)` so that calling it with one number gives the area of a square.
== starter
def area(width, height=1):
    print(width * height)
== solution
def area(width, height=None):
    if height is None:
        height = width
    return width * height
== tests
check("a rectangle", area(3, 4), 12)
check("one number is a square", area(5), 25)
check("by name", area(height=2, width=5), 10)
check("a height of zero is kept", area(5, 0), 0)
== wrong
def area(width, height=1):
    return width * height
== wrong
def area(width, height=None):
    height = height or width
    return width * height
== hint
A default can't mention another parameter, so you can't write `height=width`. Use a stand-in value that means "not given".
== hint
Make the default `None`, and if `height is None`, set `height = width`. Don't forget to return the result.
== why
`height or width` looks neat, but 0 is falsy, so `area(5, 0)` would become a square. `is None` asks the question you mean.
@end

## When a default is made

@predict py
def add(item, basket=[]):
    basket.append(item)
    return basket

print(add("apple"))
print(add("bread"))
== options
['apple']\n['bread']
['apple']\n['apple', 'bread']
['apple', 'bread']\n['apple', 'bread']
== output
['apple']
['apple', 'bread']
== why
The second basket still holds the apple.
@end

@walk py One list, made once
== code
def add(item, basket=[]):
    basket.append(item)
    return basket

add("apple")
add("bread")
== step 1
| row default list:
`def` runs. The expression `[]` is worked out **now**, once, and the function keeps that list.
== step 5
| item = apple
| row default list: apple
No basket was given, so `basket` is bound to the kept list, and `append` changes it.
== step 6
| item = bread
| ask: What is in the list before bread is added? :: apple | nothing | apple and bread
The second call also leaves out the basket.
== step 2
| row default list: apple | bread
`basket` is bound to the same list again, with the apple still in it.
@end

@why Why defaults are made only once
A `def` is a statement that runs like any other, and its defaults are worked out when it does. That's cheap, since nothing is recalculated on each call, and easy to predict. With numbers and text you never notice, because they can't be changed. With a list or another changeable value, every call shares one object. The habit that avoids it: use `None` as the default and make the new list inside.
@end

@code py Fix the shared basket
Each call without a basket should start with a fresh one. A basket that's passed in should still be added to, even if it's empty.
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
Use a default that can't be changed, `None`, and check for it inside.
== hint
Test with `is None`. An empty list is falsy, so `if not basket` would replace a caller's empty basket too.
== why
With `basket or []`, the caller's empty list is swapped for a new one and theirs stays empty. It's the same falsy trap as in the area exercise.
@end

## Any number of arguments, and more than one result

@rule Stars in a def line
| Written | Meaning |
|---|---|
| `*args` | collects any extra positional arguments into a **tuple**, a fixed group in round brackets |
| `**kwargs` | collects any extra named arguments into a **dict**, pairs of name and value |
| a lone `*` | parameters after it can **only** be given by name |
| a lone `/` | parameters before it can **only** be given by position |

`args` and `kwargs` are habits. The stars do the work.
@end

```py
def report(*scores, **labels):
    print(scores, labels)

report(7, 9, team="red")     # (7, 9) {'team': 'red'}
```

A lone `*` is worth using for switches. `connect(host, *, secure=True)` means a caller can only turn it off by writing `secure=False`, which tells the reader far more than a bare `False` would.

To give back several values, separate them with commas. The function returns one tuple, and you can unpack it into names.

```py
def split_time(seconds):
    return seconds // 60, seconds % 60

minutes, rest = split_time(135)    # 2 and 15
```

@code py Describe the items
Write `describe(*items, sep=", ")`. It returns a line such as `3 items: tea, milk, rice`. With one item it says `1 item: tea`, and with none, `nothing`.

`sep.join(items)` glues the items together with `sep` between them, as you saw with strings.
== starter
def describe(*items, sep=", "):
    return items
== solution
def describe(*items, sep=", "):
    if not items:
        return "nothing"
    word = "item" if len(items) == 1 else "items"
    return f"{len(items)} {word}: {sep.join(items)}"
== tests
check("three", describe("tea", "milk", "rice"), "3 items: tea, milk, rice")
check("one", describe("tea"), "1 item: tea")
check("none", describe(), "nothing")
check("another separator", describe("a", "b", sep=" | "), "2 items: a | b")
== wrong
def describe(*items, sep=", "):
    return f"{len(items)} items: {sep.join(items)}"
== hint
`items` is a tuple. `len(items)` counts it, and an empty one is falsy.
== hint
Deal with the empty case first. Then choose between `"item"` and `"items"`.
== why
`sep` comes after `*items`, so it can only be given by name. Without that rule, `describe("a", " | ")` couldn't know whether `" | "` was an item or the separator.
@end

@code py Three functions that make a bill
An order line looks like `"3 x 45.50"`: a quantity, then a price. Write three functions.

1. `parse(line)` returns the quantity as an `int` and the price as a `float`, two values.
2. `line_total(quantity, price, discount=0)` returns quantity times price, reduced by `discount` percent.
3. `bill(*lines)` returns the total of all the lines as text with two decimals, such as `"161.50"`. It should **use the other two**.

`line.split(" x ")` gives the two pieces as a list, and `a, b = ...` unpacks them.
== starter
def parse(line):
    pass

def line_total(quantity, price, discount=0):
    pass

def bill(*lines):
    pass
== solution
def parse(line):
    quantity, price = line.split(" x ")
    return int(quantity), float(price)

def line_total(quantity, price, discount=0):
    return quantity * price * (100 - discount) / 100

def bill(*lines):
    total = 0
    for line in lines:
        quantity, price = parse(line)
        total += line_total(quantity, price)
    return f"{total:.2f}"
== tests
check("parse", parse("3 x 45.50"), (3, 45.5))
check("parse gives a whole quantity", type(parse("3 x 45.50")[0]).__name__, "int")
check("a line", line_total(2, 30), 60)
check("with a discount", line_total(4, 50, discount=25), 150)
check("a bill of two lines", bill("3 x 45.50", "1 x 25"), "161.50")
check("an empty bill", bill(), "0.00")
== wrong
def parse(line):
    quantity, price = line.split(" x ")
    return quantity, price

def line_total(quantity, price, discount=0):
    return quantity * price * (100 - discount) / 100

def bill(*lines):
    total = 0
    for line in lines:
        quantity, price = parse(line)
        total += line_total(int(quantity), float(price))
    return f"{total:.2f}"
== wrong
def parse(line):
    quantity, price = line.split(" x ")
    return int(quantity), float(price)

def line_total(quantity, price, discount=0):
    return quantity * price - discount

def bill(*lines):
    total = 0
    for line in lines:
        quantity, price = parse(line)
        total += line_total(quantity, price)
    return f"{total:.2f}"
== hint
Write `parse` first and try it: `print(parse("3 x 45.50"))`. Both parts of the split are text.
== hint
A discount of 25 percent leaves 75 percent: multiply by `(100 - discount) / 100`.
== hint
In `bill`, start `total` at 0, loop over `lines`, and call `parse` and then `line_total` for each. Format once, after the loop.
== why
Each function has one job and returns a value, so each can be tested by itself. When a bill comes out wrong, you can check `parse` and `line_total` alone and know which to open. Formatting happens only at the very end, because text can't be added up.
@end

@deep Why positions can be forced
`/` was added in Python 3.8. Many built-in functions already refused names for some arguments, such as `len`, and there was no way to say the same in your own `def`. It lets the author rename a parameter later without breaking anyone's call, since no caller can have written the name.
@end

@ask
? When should something become a function?
When you'd otherwise paste it twice, or when a few lines deserve a name. If you can't find a name for it, it may be doing two jobs.
? Can a function use a name from outside?
It can read one. Binding a name inside makes a separate, private name. The next lesson covers exactly which name is meant where.
? Should my function print or return?
Return, nearly always. The caller can print the result, and can also add it up, test it or save it. Once a value has only been printed, your program can't use it.
@end

@card <code>print</code> or <code>return</code>? :: <code>print</code> shows a person something. <code>return</code> hands a value to the caller. With no <code>return</code> the result is <code>None</code>.
@card When is a default value worked out? :: Once, when the <code>def</code> runs, and every call shares it.
@card <code>f</code> or <code>f()</code>? :: <code>f</code> is the function itself. <code>f()</code> calls it and gives what it returns.
@card What does <code>*args</code> collect? :: The extra positional arguments, as a tuple.
