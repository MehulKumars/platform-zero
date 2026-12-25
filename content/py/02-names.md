---
title: Values, names and types
goal: Predict what every name refers to after a run of assignments.
min: 22
---
A shop's program keeps a price, copies it into a total, and then the price changes. What does the total say?

@predict py Guess before you run it
price = 100
total = price
price = 80
print(total)
== options
100
80
price
== output
100
== why
`total = price` did not tie `total` to the name `price`. It looked up what `price` referred to at that moment, which was 100, and made `total` refer to that. Changing what `price` refers to afterwards has no effect on `total`.
@end

## Values have types

A **value** is one piece of data: the number `100`, the text `"Asha"`. Every value has a **type**, which says what kind of thing it is and so what you can do with it. You can ask for it with `type(...)`.

| Type | What it holds | Examples |
|---|---|---|
| `int` | whole numbers | `7`, `0`, `-12` |
| `float` | numbers with a decimal point | `7.0`, `2.5` |
| `str` | text, called a **string** | `"Asha"`, `"7"` |
| `bool` | a yes or no answer | `True`, `False` |
| `NoneType` | the single value `None`, meaning "nothing here" | `None` |

The quotes and the dot matter. `7`, `7.0` and `"7"` are three different values of three different types.

@predict py What does type say?
print(type(7))
print(type(7.0))
print(type("7"))
print(type(True))
== options
<class 'int'>\n<class 'float'>\n<class 'str'>\n<class 'bool'>
<class 'int'>\n<class 'int'>\n<class 'int'>\n<class 'bool'>
<class 'int'>\n<class 'float'>\n<class 'int'>\n<class 'str'>
== output
<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
== why
`<class 'int'>` is Python's way of writing "the type `int`". "Class" is another word for type. Anything in quotes is a `str`, even when it looks like a number.
@end

## Names refer to values

A **name** is a word you choose that refers to a value, so you can use the value again later. The line `price = 100` is an **assignment**. The `=` sign in it is an order to do something, and it doesn't claim that two things are equal.

@rule What an assignment does
For `name = expression`:

1. Work out the **right side** completely. An **expression** is any piece of code that produces a value, such as `100`, `price` or `price + 20`.
2. Make the name on the **left** refer to that value. This is called **binding** the name.

A name that already referred to something is moved to the new value. No other name is affected.
@end

That order is why `count = count + 1` makes sense, although no number equals itself plus one. Python first works out the right side using the old value, and only then moves `count`.

@walk py Two names, followed line by line
Keep a table in your head with one row for each name. An assignment changes one row.
== code
price = 100
total = price
price = price - 20
print(price, total)
== step 1
| price = 100
The right side is the value 100. The name `price` now refers to it.
== step 2
| total = 100
The right side is `price`, which is looked up and gives 100. `total` is bound to 100. It is not bound to the word `price`.
== step 3
| ask: What will total be after this line? :: 100 | 80 | 120
| price = 80
First the right side: `price - 20` is 100 - 20, which is 80. Then `price` moves to 80. The `total` row isn't touched.
== step 4
| out: 80 100
Each name is looked up where it stands now.
@end

Two names can refer to the same value, as `price` and `total` did after line 2. Rebinding one of them leaves the other where it was.

A name must be bound **before** it's used. If it isn't, you get the `NameError` you met last lesson.

@order py Put these lines in order so the program prints 15. The `*` means multiply.
== lines
hours = 3
rate = 5
pay = hours * rate
print(pay)
== extra
rate = hours
== output
15
== why
Line 3 needs `hours` and `rate`, so both must be bound above it. The spare line would make `rate` refer to 3.
@end

## Choosing names

A name may use letters, digits and the underscore `_`, and can't start with a digit. Capital and small letters are different, so `Total` and `total` are two names. A few words such as `if`, `for`, `True` and `None` are **keywords** that Python keeps for itself.

People who write Python use lowercase words joined with underscores, like `unpaid_total`. This style is called **snake_case**.

Python also comes with some names already bound, the **built-ins**: `print` and `type` are two, and so are `str`, `list` and `sum`. You're allowed to rebind them, and it causes trouble.

@predict py A name that was already taken
print = 5
print("Total:", print)
== options
TypeError: 'int' object is not callable
Total: 5
NameError: name 'print' is not defined
== output
TypeError: 'int' object is not callable
== why
The first line made `print` refer to the number 5. On line 2, `print(...)` tries to call whatever `print` refers to now, and a number can't be called. So avoid `print`, `str`, `list`, `sum`, `type`, `max` and friends as names for your own values.
@end

@sort Which of these are good names for your own values?
== buckets
Fine
Python refuses
Allowed, but avoid it
== items
1 ticket_count | letters and an underscore, in the usual style
2 2nd_prize | a name can't start with a digit
2 class | a keyword, reserved by Python
3 sum | it works, and then the built-in `sum` is hidden
1 room2 | a digit is fine anywhere except the start
2 first name | a space splits it into two words
== why
"Refuses" means a syntax error before anything runs. The third kind runs, and confuses you later.
@end

## Changing and swapping

`x += 1` is a short way to write `x = x + 1`: work out the new value, then bind `x` to it. `-=` and `*=` work the same way. With text, `+` glues two strings together, so `greeting += "!"` binds `greeting` to a new, longer string.

You can also bind several names in one line:

```py
width, height = 4, 9
```

The whole right side is worked out first, and then the names on the left are bound, left to right. That matters when the same names are on both sides.

@walk py Swapping two seats, the broken way and the working way
== code
left = "Asha"
right = "Ben"
left = right
right = left
print(left, right)
== step 1 2
| left = "Asha"
| right = "Ben"
Two names, two values.
== step 3
| left = "Ben"
`left` moves to `"Ben"`. Now **no name** refers to `"Asha"`, so there's no way to get it back.
== step 4
| right = "Ben"
`left` is `"Ben"`, so `right` is bound to the value it already had.
== step 5
| out: Ben Ben
The swap failed. The fix is to keep hold of `"Asha"` with a spare name, `spare = left`, before moving `left`.
@end

@code py Swap them properly
Two players sat in the wrong seats. Make `left` refer to what `right` has, and `right` to what `left` has. Move the values using names, without typing the player names again.
== starter
left = "Asha"
right = "Ben"

# swap them here

print(left, right)
== solution
left = "Asha"
right = "Ben"

spare = left
left = right
right = spare

print(left, right)
== tests
check("left is now Ben", left, "Ben")
check("right is now Asha", right, "Asha")
check("you moved names instead of retyping the players", src.count("Asha") == 1 and src.count("Ben") == 1, True)
== wrong
left = "Asha"
right = "Ben"
left = right
right = left
== wrong
left = "Asha"
right = "Ben"
left = "Ben"
right = "Asha"
== hint
After `left = right`, nothing refers to `"Asha"`. Where could you keep it first?
== hint
Use a third name: `spare = left`, then move `left`, then bind `right` from `spare`.
== why
The spare name holds on to the first value while `left` moves. Python also lets you write `left, right = right, left`: the right side is worked out in full, giving `"Ben", "Asha"`, before either name moves.
@end

@code py Pass the parcels round
Three children each hold a parcel. Everyone passes theirs to the right: `ana` gets what `cara` had, `ben` gets what `ana` had, and `cara` gets what `ben` had. Do it with **one line**, without spare names.
== starter
ana = "kite"
ben = "drum"
cara = "book"

# one line here

print(ana, ben, cara)
== solution
ana = "kite"
ben = "drum"
cara = "book"

ana, ben, cara = cara, ana, ben

print(ana, ben, cara)
== tests
check("ana has the book", ana, "book")
check("ben has the kite", ben, "kite")
check("cara has the drum", cara, "drum")
check("one line does the passing", len([l for l in src.split("\n") if l.strip() and not l.strip().startswith(("#", "print"))]), 4)
== wrong
ana = "kite"
ben = "drum"
cara = "book"
ana = cara
ben = ana
cara = ben
print(ana, ben, cara)
== wrong
ana = "kite"
ben = "drum"
cara = "book"
ana, ben, cara = ben, cara, ana
print(ana, ben, cara)
== hint
Write three names, an `=`, and three names. Commas separate them.
== hint
Left of the `=`, list `ana, ben, cara`. On the right, in the same order, write whose parcel each one should receive.
== why
All three values on the right are looked up before any name moves, so nothing gets lost on the way.
@end

@quiz After these lines, what are `a` and `b`?
```py
a = 2
b = a + 1
a = 10
```
- `a` is 10 and `b` is 11 | That would mean `b` remembers the sum `a + 1` and recalculates it. It refers to the value 3 that the sum produced.
+ `a` is 10 and `b` is 3 | Right. `b` was bound to 3, and nothing rebinds it.
- `a` is 2 and `b` is 3 | The last line rebinds `a` to 10.
@end

## A harder trace

@predict py Keep a table on paper, one row per name
a = 3
b = a
a += 4
c = a * 2
b, a = a, b
a += c
print(a, b, c)
== output
17 7 14
== why
The trick is to change one row at a time, and to work out each right side before touching the left.
== step 1
| a = 3
`a` is bound to 3.
== step 2
| b = 3
`b` is bound to the value `a` has now.
== step 3
| a = 7
`a += 4` means `a = a + 4`, so `a` moves to 7. `b` stays at 3.
== step 4
| c = 14
7 times 2 is 14.
== step 5
| a = 3
| b = 7
The right side `a, b` is worked out first, giving 7 and 3. Then `b` gets 7 and `a` gets 3.
== step 6
| a = 17
`a += c` is 3 + 14.
== step 7
| out: 17 7 14
Each name shows the value it refers to now, and `c` still holds what it was given at step 4.
@end

@why Why names, and why no fixed type
Python has one rule for everything: a name refers to a value. Numbers, text and larger things you'll meet later all follow it, so there's nothing extra to learn for each kind.

The type belongs to the value. A name has no type of its own, so `x = 5` followed by `x = "five"` is allowed, and code you write once can work with any value that supports what you do to it. The price is that Python won't warn you if a name ends up holding the wrong kind of thing. Keep each name to one kind of value.
@end

@ask
? Do I have to say what type a name is?
No. Python takes the type from the value. You'll see optional type notes, called hints, much later.
? Is a name a box with the value inside?
It's safer to picture a label tied to a value. Two labels can be tied to the same value, and moving one label leaves the other alone. This difference becomes important when you reach lists.
? What happens to a value that no name refers to?
You can't reach it any more, and Python reclaims the memory by itself.
@end

@card After <code>a = 1</code>, <code>b = a</code>, <code>a = 2</code>, what is <code>b</code>? :: 1. Assignment binds a name to a value, never to another name.
@card In <code>x = x + 1</code>, what happens first? :: The right side is worked out with the old value. Then x is bound to the result.
@card Where does a value's type live, on the name or the value? :: On the value. A name can later refer to a value of another type.
