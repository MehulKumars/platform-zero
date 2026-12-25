---
title: Text, f-strings and conversion
goal: Build text from values, and turn text back into numbers safely.
min: 28
---
A ticket machine has the number of tickets as text, because someone typed it. What does the program make of it?

@predict py Guess each line
quantity = "4"
print(quantity * 2)
print(int(quantity) * 2)
== options
44\n8
8\n8
TypeError: can't multiply sequence by non-int of type 'str'\n8
== output
44
8
== why
`"4"` is a `str`, and a string times 2 means "the string twice". `int(quantity)` makes a new value, the number 4, and then `*` does arithmetic. The type of a value decides what an operator does with it.
@end

## Writing text

A string can be written with `'single'` or `"double"` quotes, and they mean the same. Pick the kind your text doesn't contain: `"It's late"`. **Three** quotes, `"""like this"""`, let a string run over several lines.

Some characters are hard to type inside quotes, so you write them as a backslash and a letter. Such a pair is an **escape**, and it stands for one character.

| You write | You get |
|---|---|
| `\n` | a new line |
| `\t` | a tab, a jump to the next column |
| `\\` | one backslash |
| `\"` | a quote that doesn't end the string |

@predict py How many lines?
print("to:\tMira\nfrom:\tDev")
print('C:\\games')
== options
to:	Mira\nfrom:	Dev\nC:\\games
to:	Mira\nfrom:	Dev\nC:\games
to:\tMira\nfrom:\tDev\nC:\games
== output
to:	Mira
from:	Dev
C:\games
== why
`\n` breaks the first string into two lines, `\t` moves to the next tab stop, and `\\` shows as a single backslash.
@end

## Joining and converting

`+` between two strings joins them end to end, with nothing added: `"sun" + "set"` is `"sunset"`. A string times a whole number repeats it: `"-" * 10` draws a line.

@rule What + and * do, by type
| Left and right | `+` | `*` |
|---|---|---|
| two numbers | adds | multiplies |
| two strings | joins | `TypeError` |
| a string and an `int` | `TypeError` | repeats the string |

A **TypeError** means an operation got a value of a type it can't work with. Python never turns a string into a number, or a number into a string, to make `+` work. You say which you want:

- `int(x)` makes a whole number. From a string, the text must spell a whole number, though spaces around it are ignored. From a `float`, it cuts off the decimals, **towards zero**.
- `float(x)` makes a float: `float("4.5")`.
- `str(x)` makes a string.

Text that doesn't spell the number you asked for raises a **ValueError**: the type was fine, the content wasn't.
@end

@walk py Same two values, two different requests
== step
| expr: "5" + str(3)
The left side is text and the right side is a number. We want them side by side, so `str` is asked for first.
== step
| expr: "5" + «"3"»
`str(3)` produced the string `"3"`.
== step
| expr: «"53"»
Two strings, so `+` joins.
== step
Now the other wish: add them as numbers.
| expr~: int("5") + 3
== step
| expr~: 5 + 3
`int("5")` produced the number 5.
== step
| ask: What's the result? :: the number 8 | the string "8" | the string "53"
| expr~: 8
Two numbers, so `+` adds.
@end

@why Why Python won't convert for you
Some languages, JavaScript among them, convert on their own, so `"5" + 3` gives `"53"` there. The program carries on with a value you didn't mean, and you find out much later, from a wrong total on a bill. Python stops at the line where the types don't match. You write a few more characters, and the line says exactly what you intended.
@end

@sort What happens when Python runs each of these?
== buckets
Gives a value
ValueError
TypeError
== items
1 int(" 42 ") | spaces around the digits are ignored
2 int("3.5") | the text spells a decimal, and `int` only reads whole numbers from text
1 int(-3.9) | a float is cut towards zero, giving -3
3 "Room " + 12 | `+` won't join a string and a number
2 int("") | empty text spells no number
1 float("7") * 2 | gives 14.0
== why
`int` of a float cuts, `int` of a string insists on a whole number. For `"3.5"`, use `float("3.5")` first if you want to cut it: `int(float("3.5"))`.
@end

## f-strings

Gluing with `+` and `str()` gets long. An **f-string** is a string with an `f` before the quote. Anything inside `{ }` is worked out when the line runs, turned into text, and put in that spot.

```py
seats = 3
price = 220
print(f"{seats} seats cost {seats * price} rupees")   # 3 seats cost 660 rupees
```

After a colon inside the braces comes a **format specifier**, which says how to write the value.

| Specifier | Meaning | `value` | Result |
|---|---|---|---|
| `.2f` | 2 digits after the point | `7.5` | `7.50` |
| `,` | commas between thousands | `1500000` | `1,500,000` |
| `>8` | right-aligned in 8 characters | `"tea"` | 5 spaces, then `tea` |
| `<8` | left-aligned in 8 characters | `"tea"` | `tea`, then 5 spaces |
| `05d` | a whole number padded with zeros to 5 wide | `42` | `00042` |
| `.1%` | times 100, 1 decimal, a `%` sign | `0.256` | `25.6%` |

They combine in that order: width first, then the comma, then the decimals, as in `{total:>10,.2f}`.

Two more tools. `{x=}` shows the expression and its value together, handy when hunting a mistake. To show a real brace, type it twice: `{{`.

@predict py
x = 7
print(f"{x=} and {x * 2=}")
print("{x} apples")
print(f"{{x}} is {x}")
== output
x=7 and x * 2=14
{x} apples
{x} is 7
== why
The second line has no `f`, so the braces are ordinary characters. That's the most common f-string mistake, and it causes no error. In the third, `{{x}}` shows as `{x}`.
@end

@fill py Make the price line read `Total: 1,234.50 (GST 18.0%)`.
== code
price = 1234.5
rate = 0.18
print([[f]]"Total: {price:[[,.2f]]} (GST {rate:[[.1%]]})")
== output
Total: 1,234.50 (GST 18.0%)
== why
The `f` switches the braces on. `,.2f` adds the thousands comma and two decimals, and `.1%` multiplies by 100 and adds the sign.
@end

## Text typed by a person

On your own computer, `input` shows a message, waits for the user to type a line and press Enter, and gives you what they typed:

```py
age = input("Your age: ")
print(int(age) + 1)
```

`input` **always** gives a `str`, even when the person types digits. So convert it before doing arithmetic. This site has no keyboard input, so the exercises put the typed text in a name for you.

The habit to keep is to convert **once**, as soon as the text arrives, and bind the number to a name. Every line after that can do arithmetic without wondering what type it holds. In the other direction, stay with numbers while you calculate and turn them into text only at the end, when you show them. A number that has already been formatted, such as `"1,234.50"`, is a string again, and `float` can't read it back because of the comma.

@code py A clock display
Set `text` to the time as minutes, a colon, then seconds with two digits. 65 seconds is `1:05`, and 600 is `10:00`. The check also tries other numbers.
== starter
seconds = 65

text = ""
print(text)
== solution
seconds = 65

text = f"{seconds // 60}:{seconds % 60:02d}"
print(text)
== tests
import re
def run(n):
    ns = {}
    exec(re.sub(r"(?m)^seconds\s*=.*$", f"seconds = {n}", src, count=1), ns)
    return ns.get("text")
check("65 seconds", run(65), "1:05")
check("600 seconds", run(600), "10:00")
check("9 seconds", run(9), "0:09")
check("3599 seconds", run(3599), "59:59")
== wrong
seconds = 65
text = f"{seconds // 60}:{seconds % 60}"
== wrong
seconds = 65
text = str(seconds / 60)
== hint
You need two numbers: whole minutes and leftover seconds. The last lesson had operators for both.
== hint
Inside the second pair of braces, add `:02d`.
== why
`//` and `%` split the number, and `02d` pads with a zero to two digits. Without it, 65 seconds reads `1:5`, which looks like 1:50.
@end

@code py From typed order to total
A customer typed an order such as `"3 x 45.50"`: a quantity, `x`, and a price for one. The line with `split()` cuts the text at the spaces and gives you the three pieces, each still a string. Set `total` to a string like `Total: 136.50`.
== starter
typed = "3 x 45.50"
count, times, each = typed.split()

total = ""
print(total)
== solution
typed = "3 x 45.50"
count, times, each = typed.split()

total = f"Total: {int(count) * float(each):.2f}"
print(total)
== tests
import re
def run(t):
    ns = {}
    exec(re.sub(r"(?m)^typed\s*=.*$", f"typed = {t!r}", src, count=1), ns)
    return ns.get("total")
check("3 x 45.50", run("3 x 45.50"), "Total: 136.50")
check("12 x 5", run("12 x 5"), "Total: 60.00")
check("1 x 0.99", run("1 x 0.99"), "Total: 0.99")
check("250 x 8.4", run("250 x 8.4"), "Total: 2100.00")
== wrong
typed = "3 x 45.50"
count, times, each = typed.split()
total = f"Total: {int(count) * float(each)}"
== wrong
typed = "3 x 45.50"
count, times, each = typed.split()
total = f"Total: {int(count) * int(float(each)):.2f}"
== hint
`count` and `each` are strings. Which should become an `int`, and which a `float`?
== hint
Do the multiplying inside the braces, then add `:.2f` after it.
== why
The pattern is always the same: take text apart, convert each piece, calculate with numbers, then format once at the end. Floats are fine for this exercise. A real till would count paise in an `int`, as you saw in the last lesson.
@end

@code py Line up a receipt
Build three strings, `line1`, `line2` and `line3`, so the columns line up. Each line is the item name in 8 characters (left-aligned), the quantity in 3 (right-aligned), and the amount, quantity times price, in 9 (right-aligned, with a comma for thousands and 2 decimals). For the first item that gives `Tea       2    30.00`.
== starter
item1, qty1, price1 = "Tea", 2, 15
item2, qty2, price2 = "Sandwich", 1, 80
item3, qty3, price3 = "Cake", 12, 120.5

line1 = ""
line2 = ""
line3 = ""
print(line1)
print(line2)
print(line3)
== solution
item1, qty1, price1 = "Tea", 2, 15
item2, qty2, price2 = "Sandwich", 1, 80
item3, qty3, price3 = "Cake", 12, 120.5

line1 = f"{item1:<8}{qty1:>3}{qty1 * price1:>9,.2f}"
line2 = f"{item2:<8}{qty2:>3}{qty2 * price2:>9,.2f}"
line3 = f"{item3:<8}{qty3:>3}{qty3 * price3:>9,.2f}"
print(line1)
print(line2)
print(line3)
== tests
check("the tea line", line1, "Tea       2    30.00")
check("the sandwich line", line2, "Sandwich  1    80.00")
check("the cake line", line3, "Cake     12 1,446.00")
== wrong
item1, qty1, price1 = "Tea", 2, 15
item2, qty2, price2 = "Sandwich", 1, 80
item3, qty3, price3 = "Cake", 12, 120.5
line1 = f"{item1} {qty1} {qty1 * price1:.2f}"
line2 = f"{item2} {qty2} {qty2 * price2:.2f}"
line3 = f"{item3} {qty3} {qty3 * price3:.2f}"
== wrong
item1, qty1, price1 = "Tea", 2, 15
item2, qty2, price2 = "Sandwich", 1, 80
item3, qty3, price3 = "Cake", 12, 120.5
line1 = f"{item1:<8}{qty1:>3}{qty1 * price1:>9.2f}"
line2 = f"{item2:<8}{qty2:>3}{qty2 * price2:>9.2f}"
line3 = f"{item3:<8}{qty3:>3}{qty3 * price3:>9.2f}"
== hint
Three pairs of braces side by side, with nothing between them. The widths do the spacing.
== hint
The first is `{item1:<8}`. The last needs width, comma and decimals together: `>9,.2f`.
== why
Each value is padded to a fixed width, so the next one starts at the same column whatever the length. Every line is 20 characters. Numbers are right-aligned so that their decimal points sit under each other.
@end

@deep What else converts, and the rounding in formats
`int` can read other bases: `int("ff", 16)` is 255. `int("1_000")` works, because underscores are allowed in numbers. `float("inf")` and `float("nan")` are accepted too.

`.2f` rounds the value that's really stored, so `f"{2.675:.2f}"` gives `2.67`: the stored number is slightly below 2.675.

Before f-strings, which arrived in Python 3.6, people wrote `"%s seats" % seats` or `"{} seats".format(seats)`. You'll still meet both in older code. f-strings keep each value in the place where it appears, which is easier to read.
@end

@ask
? Do single and double quotes ever behave differently?
No. Only the matching kind ends the string. Pick one style and switch when the text contains that quote.
? How do I round to whole rupees: `int` or `round`?
`int` cuts towards zero, so `int(9.99)` is 9. `round(9.99)` is 10. Choose on purpose.
? What if the typed text isn't a number?
The program stops with a `ValueError`. Later you'll learn to catch it and ask again.
@end

@card What type does <code>input()</code> give back? :: Always str. Convert it with int() or float() before doing arithmetic.
@card What do <code>int(-3.9)</code> and <code>int("3.5")</code> do? :: The first gives -3, cut towards zero. The second raises ValueError.
@card What is <code>"10" * 2</code>? :: "1010". A string times a number repeats it.
