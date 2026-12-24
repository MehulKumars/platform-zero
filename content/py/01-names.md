---
title: Names and values
goal: Predict what a name holds after a string of assignments.
min: 8
---
Before any explanation, guess. Being wrong here is the point: a wrong guess you care about sticks better than a right fact you skimmed.

@predict py
price = 100
total = price
price = 80
print(total)
== output
100
== why
`total = price` looked up what `price` meant **at that moment** (100) and gave that value a second name. Moving `price` to 80 later doesn't reach back and change `total`.
@end

Read `=` as "make this name point at that value", never as "equals". Python works out the right side first, then attaches the name on the left.

```py
price = 100          # price points at 100
price = price + 20   # work out 120, then move the name to it
```

A name is a label tied to a value, not a box with the value inside. That picture will save you hours when you reach lists.

@order py Put these lines in order so the program prints 15.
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
A line can only use names that already exist, so `hours` and `rate` must come before `pay`.
@end

@code py Swap two names
Two players sat in the wrong seats. Make `left` hold what `right` holds, and `right` hold what `left` holds. Don't type the player names again.
== starter
left = "Asha"
right = "Ben"

# Swap them here

print(left, right)
== solution
left = "Asha"
right = "Ben"

left, right = right, left

print(left, right)
== tests
check("left", left, "Ben")
check("right", right, "Asha")
check("you moved names instead of retyping them", src.count("Asha") == 1 and src.count("Ben") == 1, True)
== wrong
left = "Asha"
right = "Ben"
left = right
right = left
== hint
If you write `left = right`, nothing points at `"Asha"` any more. Where could you keep it first?
== hint
Use a third name: `spare = left`, then move `left`, then move `right`.
== why
The classic way uses a spare name. Python also lets you write `left, right = right, left`, because the whole right side is worked out before any name moves.
@end

@quiz Which line fails, given `x = 5`?
- `x = x + 1` | Fine. The right side becomes 6, then `x` moves to it.
+ `10 = x` | Right. The left side must be a name that can be moved, and 10 is a value.
- `y = x` | Fine. `y` becomes a second name for 5.

@end

@ask
? Do I need to say what type a name is?
No. Values have types and names don't, so the same name can point at a number now and some text later. It's legal, but confusing to read, so avoid it.
? What makes a good name?
Say what the value means: `unpaid_invoices` beats `data2`. Python style is lowercase words joined with underscores.
? Why does `print(Total)` fail when I have `total`?
Names are case sensitive. `Total` and `total` are different names.
@end

@card After <code>a = 1</code>, <code>b = a</code>, <code>a = 2</code>, what is <code>b</code>? :: 1. Assignment copies where the name points, not a link to the other name.
