---
title: Text and numbers
goal: Do arithmetic, build text, and convert between the two.
min: 9
---
@predict py
print("2" + "2")
print(2 + 2)
print(7 / 2, 7 // 2, 7 % 2)
== options
22\n4\n3.5 3 1
4\n4\n3.5 3 1
22\n4\n3 3 1
== output
22
4
3.5 3 1
== why
Quotes make text, and `+` glues text together. `/` always gives a decimal, `//` rounds down to a whole number, and `%` gives what's left over.
@end

`//` and `%` are a pair you'll use constantly: how many whole groups, and how many left over.

```py
minutes = 135
print(minutes // 60, "hours and", minutes % 60, "minutes")   # 2 hours and 15 minutes
```

To put values inside text, use an **f-string**: an `f` before the quote, and braces around anything you want worked out.

```py
name = "Meera"
score = 0.8567
print(f"{name} scored {score:.1%}")   # Meera scored 85.7%
```

After the colon comes a format: `.2f` for two decimals, `,` for thousands separators, `>8` to right-align in eight spaces.

@fill py
Fill the blanks so a price of 1234.5 prints as `Total: 1,234.50`.
== code
price = 1234.5
print([[f]]"Total: {price:[[,.2f]]}")
== output
Total: 1,234.50
== why
The `f` switches on the braces. In the format, `,` adds the separator and `.2f` fixes two decimals.
@end

@code py Split the time
Write `clock(seconds)` that turns a number of seconds into text like `1:05` (minutes, then seconds with two digits). 65 becomes `1:05`, and 600 becomes `10:00`.
== starter
def clock(seconds):
    # return text such as "1:05"
    pass

print(clock(65))
== solution
def clock(seconds):
    return f"{seconds // 60}:{seconds % 60:02d}"

print(clock(65))
== tests
check("clock(65)", clock(65), "1:05")
check("clock(600)", clock(600), "10:00")
check("clock(9)", clock(9), "0:09")
check("clock(3599)", clock(3599), "59:59")
== wrong
def clock(seconds):
    return f"{seconds // 60}:{seconds % 60}"
== hint
You need two numbers: whole minutes (`//`) and leftover seconds (`%`).
== hint
The format `:02d` pads a whole number with zeros to two digits.
== why
`return` hands a value back to whoever called the function. You'll meet functions properly in two stations' time.
@end

@predict py
print(0.1 + 0.2 == 0.3)
print(int("42") + 1)
== output
False
43
== why
Decimals are stored in binary, where 0.1 has no exact form, just as 1/3 has none in decimal. So never compare decimals with `==`, and never store money as a float: count paise or cents as whole numbers.
@end

@ask
? Why do I get "can only concatenate str (not "int") to str"?
You tried to glue text and a number. Turn the number into text with `str(5)`, or better, use an f-string.
? How do I turn typed text into a number?
`int("42")` or `float("4.2")`. If the text isn't a number, Python raises a `ValueError`, which you'll learn to catch.
? Single or double quotes?
No difference. Pick one, and switch when the text itself contains that quote.
@end

@card What do <code>//</code> and <code>%</code> give you? :: How many whole groups fit, and what is left over. <code>135 // 60</code> is 2, <code>135 % 60</code> is 15.
@card Why not store money as a float? :: Many decimals, 0.1 included, have no exact binary form, so errors creep in. Count the smallest unit as an integer.
