---
title: Working inside text
goal: Take text apart and rebuild it with indexes, slices and methods.
min: 30
checkpoint: yes
---
So far you've joined strings and filled them in. Now you'll reach inside one. Python numbers the characters of a string, and the numbering is where most first guesses go wrong.

@predict py Which characters come out?
word = "PYTHON"
print(word[1])
print(word[-1])
print(word[0:3])
== options
Y\nN\nPYT
P\nN\nPYT
Y\nO\nPYTH
P\nO\nYTH
== output
Y
N
PYT
== why
Counting starts at 0, so `word[1]` is the second character. `-1` counts from the end. `word[0:3]` takes positions 0, 1 and 2, and stops **before** 3.
@end

## Positions and slices

A string is a **sequence**: items in a fixed order, each with a position. `len(word)` tells you how many there are, 6 here. The position in square brackets is an **index**.

| Character | P | Y | T | H | O | N |
|---|---|---|---|---|---|---|
| Index from the front | 0 | 1 | 2 | 3 | 4 | 5 |
| Index from the end | -6 | -5 | -4 | -3 | -2 | -1 |

@rule Indexes and slices
1. `s[i]` is the one character at index `i`. Valid indexes run from `-len(s)` to `len(s) - 1`. Anything else is an `IndexError`.
2. `s[a:b]` is a new string from index `a` up to, **not including**, `b`.
3. Leave out `a` to start at the beginning, leave out `b` to go to the end.
4. `s[a:b:step]` takes every `step`-th character. A negative step walks backwards.
5. A slice never fails for being too long. It stops where the string stops, and may be empty, `""`.
@end

@viz Slicing "PYTHON"
The frame shows what each slice takes.
== draw
s = "PYTHON"
show(array(s, window=(0, 2)), note="`s[0:3]` is `\"PYT\"`. It starts at index 0 and stops before index 3, so its length is 3 - 0.")
show(array(s, window=(3, 5)), note="`s[3:]` is `\"HON\"`. No stop means go to the end. Together with `s[:3]` it gives the whole word, with nothing repeated.")
show(array(s, window=(4, 5)), note="`s[-2:]` is `\"ON\"`: start two from the end.")
show(array(s, hi=[0, 2, 4]), note="`s[::2]` is `\"PTO\"`: the whole string, every second character.")
show(array(s, hi=range(6)), note="`s[::-1]` is `\"NOHTYP\"`: a step of -1 walks from the last character to the first.")
show(array(s, window=(4, 5)), note="`s[4:100]` is `\"ON\"`, with no error. A slice stops at the end. `s[100]` on its own would be an `IndexError`.")
@end

`in` asks whether one string appears somewhere inside another: `"th" in "python"` is `True`.

## Methods give you a new string

A **method** is a function that belongs to a value. You call it with a dot: `name.upper()`. Strings have dozens of them.

Strings are **immutable**: once made, a string never changes. So a method can't edit it. It builds a new string and hands it back, and if you don't keep that result, it's lost. Writing `s[0] = "J"` is a `TypeError` for the same reason.

@spot py This should print `ASHA`, but it prints ` asha `. Which line is to blame?
== code
name = " asha "  ~~ the typed value, spaces and all, is what we were given
name.strip().upper()  #!!
print(name)  ~~ printing is right, it shows what name refers to
== why
Line 2 builds `"ASHA"` and throws it away, because nothing is bound to it. It needs `name = name.strip().upper()`.
@end

These are the ones you'll use most.

| Method | What you get back |
|---|---|
| `s.upper()`, `s.lower()` | all capitals, all small letters |
| `s.casefold()` | like `lower`, but stronger, for comparing: `"ß"` becomes `"ss"` |
| `s.strip()` | spaces and new lines removed from both **ends** |
| `s.replace(old, new)` | every `old` swapped for `new` |
| `s.find(t)`, `s.index(t)` | where `t` first starts. If it's missing, `find` gives -1 and `index` raises `ValueError` |
| `s.count(t)` | how many times `t` appears, without overlaps |
| `s.startswith(t)`, `s.endswith(t)` | `True` or `False` |
| `s.isdigit()` | `True` if every character is a digit and there is at least one |

`split` cuts a string into a **list**, which is several values in order, written in square brackets. You index a list the same way as a string: `parts[0]` is the first piece. `join` does the reverse.

- `s.split()` cuts at any run of spaces, tabs or new lines, and never gives empty pieces.
- `s.split(",")` cuts at **every** comma, so two commas in a row leave an empty string between them.
- `"-".join(parts)` glues the pieces, putting `-` between each two. Every piece must already be a string.

Method calls **chain** from left to right: each one works on what the one before returned.

@walk py One call at a time
== code
raw = "  Ann, Lee  "
names = raw.strip().lower().split(", ")
print(names)
print(" & ".join(names))
print(raw)
== step 1
| raw = "  Ann, Lee  "
Two spaces at each end, and one after the comma.
== step 2
| after strip = "Ann, Lee"
`strip` runs first, on `raw`. The space inside stays.
== step 2
| after lower = "ann, lee"
`lower` works on the result of `strip`.
== step 2
| ask: What does split(", ") return? :: ["ann", "lee"] | "ann lee" | ["ann", ",", "lee"]
| names = ["ann", "lee"]
`split` cuts at each comma followed by a space. The separator itself is thrown away.
== step 3
| out: ['ann', 'lee']
Printing a list shows its brackets and quotes.
== step 4
| out: ann & lee
`join` puts `" & "` between the pieces.
== step 5
| out:   Ann, Lee
`raw` still has its capitals and spaces. Nothing changed it.
@end

@why Why strings can't change, and why join looks backwards
Because a string never changes, two names can safely refer to the same one, and Python can use strings as lookup keys, which you'll see with dictionaries.

`", ".join(parts)` puts the separator first, which feels odd. The reason is that joining works with many kinds of collections, not only lists. Writing the method once on the string covers all of them, instead of repeating it on every kind of collection.
@end

## strip takes a set of characters

`strip` can be told what to remove: `s.strip("xy")` keeps removing `x`s and `y`s from both ends, in any order, until it meets some other character. It is a **set of characters**, not a word. To remove a word from the front or back, use `removeprefix` or `removesuffix`.

@predict py
print("banana".strip("ban"))
print("report.txt".strip(".txt"))
print("report.txt".removesuffix(".txt"))
== output

repor
report
== why
Every letter of `banana` is in the set `b`, `a`, `n`, so everything goes and the first line is empty. On the second line the set is `.`, `t`, `x`: the final `t` of `report` is removed too.
@end

@fill py Turn `10/12/2026` into `2026-12-10`.
== code
date = "10/12/2026"
day, month, year = date.[[split]]("[[/]]")
print("-".[[join]]([year, month, day]))
== output
2026-12-10
== why
`split("/")` gives three strings, which are bound to three names. `join` glues them in the new order.
@end

@quiz `scores = [7, 9]` is a list of numbers. Which lines give the string `"7, 9"`?
- `", ".join(scores)` | `join` only accepts strings, so this raises `TypeError`. It won't convert for you.
+ `", ".join([str(scores[0]), str(scores[1])])` | Right. Each number is converted first.
+ `f"{scores[0]}, {scores[1]}"` | Right. An f-string converts whatever it's given.
- `scores.join(", ")` | `join` belongs to the separator string. A list has no `join` method.
@end

## What a character is, and how text is compared

To the computer, each character is a number called a **code point**, from a huge shared table named Unicode. `ord("A")` gives 65, and `chr(98)` gives `"b"`. A Python string is a sequence of code points.

Strings are compared character by character, using those numbers. The first position that differs decides, and if one string runs out first, it's the smaller. All the capitals A to Z (65 to 90) come before all the small letters a to z (97 to 122).

@predict py
print("Zebra" < "apple")
print("10" < "9")
print(10 < 9)
== output
True
True
False
== why
`"Z"` is 90 and `"a"` is 97. In line 2 the first characters are `"1"` and `"9"`, and `"1"` comes first, so nothing else is looked at. Only line 3 compares numbers. To sort or compare words fairly, use `casefold` first, and convert numbers with `int`.
@end

One visible character isn't always one code point. `é` can be stored as one code point, or as `e` followed by a separate accent mark, and `len` then says 2. Many emoji are built from several. When text goes into a file or across a network it becomes **bytes**, small numbers from 0 to 255: `"é".encode()` gives two of them.

## Put the unit together

Three problems to finish. They use names, numbers, conversion and strings together.

@code py Initials
`full_name` has at least two words, with untidy spaces and capitals. Set `initials` to the first letter of the **first** and **last** words, as capitals, each followed by a dot: `"  ada king   lovelace "` gives `"A.L."`.
== starter
full_name = "  ada king   lovelace "

initials = ""
print(initials)
== solution
full_name = "  ada king   lovelace "

parts = full_name.split()
initials = f"{parts[0][0]}.{parts[-1][0]}.".upper()
print(initials)
== tests
import re
def run(n):
    ns = {}
    exec(re.sub(r"(?m)^full_name\s*=.*$", f"full_name = {n!r}", src, count=1), ns)
    return ns.get("initials")
check("three words", run("  ada king   lovelace "), "A.L.")
check("two words", run("ravi Menon"), "R.M.")
check("four words", run("maria de la cruz"), "M.C.")
== wrong
full_name = "  ada king   lovelace "
parts = full_name.split(" ")
initials = f"{parts[0][:1]}.{parts[-1][:1]}.".upper()
== wrong
full_name = "  ada king   lovelace "
parts = full_name.split()
initials = f"{parts[0][0]}.{parts[1][0]}.".upper()
== hint
Get the words into a list first. Which form of `split` ignores extra spaces?
== hint
The last item of a list is at index -1. `parts[-1][0]` is the first letter of the last word.
== why
`parts[0]` is a word, and `[0]` on that word is its first letter. `split()` with nothing in the brackets handles the messy spaces for you.
@end

@code py Clean a phone number
People type the same Indian mobile number in many ways. Set `clean` to the ten digits only. Remove spaces, dashes and brackets, then a leading `+91` or a leading `0`.
== starter
typed = " +91 (98765)-43210 "

clean = typed
print(clean)
== solution
typed = " +91 (98765)-43210 "

clean = typed.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
clean = clean.removeprefix("+91").removeprefix("0")
print(clean)
== tests
import re
def run(t):
    ns = {}
    exec(re.sub(r"(?m)^typed\s*=.*$", f"typed = {t!r}", src, count=1), ns)
    return ns.get("clean")
check("with +91, brackets and a dash", run(" +91 (98765)-43210 "), "9876543210")
check("with a leading 0", run("098765 43210"), "9876543210")
check("already clean", run("9876543210"), "9876543210")
check("a number that begins with 91", run("91234 50000"), "9123450000")
check("a number ending in 0 and 1", run("+91-98100-00191"), "9810000191")
== wrong
typed = " +91 (98765)-43210 "
clean = typed.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
clean = clean.strip("+91").strip("0")
== wrong
typed = " +91 (98765)-43210 "
clean = typed.replace(" ", "").replace("-", "").replace("(", "").replace(")", "").replace("+", "").removeprefix("91").removeprefix("0")
== hint
`replace(x, "")` deletes every `x`. You can chain several.
== hint
Remove the punctuation first, so that `+91` really is at the start. Then use `removeprefix`, not `strip`.
== why
`strip("+91")` would also eat a 9 or a 1 from either end of the real number. `removeprefix` removes that exact text from the front, once, and does nothing when it isn't there.
@end

@code py A secret shift
A Caesar cipher replaces each letter with the one `k` places later in the alphabet, wrapping from z round to a. With `k = 3`, `a` becomes `d` and `y` becomes `b`. Set `secret` to the shifted `message`. Capitals stay capitals, and everything else stays as it is. `k` can be negative or larger than 26.

You need one new tool. `str.maketrans(old, new)` builds a table that pairs each character of `old` with the one at the same position in `new`. `text.translate(table)` then swaps every character that's in the table and leaves the rest.

```py
table = str.maketrans("abc", "xyz")
print("cab, 12".translate(table))   # zxy, 12
```
== starter
message = "Meet at Gate-9, Zoya!"
k = 3

abc = "abcdefghijklmnopqrstuvwxyz"

secret = message
print(secret)
== solution
message = "Meet at Gate-9, Zoya!"
k = 3

abc = "abcdefghijklmnopqrstuvwxyz"

shift = k % 26
shifted = abc[shift:] + abc[:shift]
table = str.maketrans(abc + abc.upper(), shifted + shifted.upper())
secret = message.translate(table)
print(secret)
== tests
import re
def run(m, n):
    ns = {}
    code = re.sub(r"(?m)^message\s*=.*$", f"message = {m!r}", src, count=1)
    exec(re.sub(r"(?m)^k\s*=.*$", f"k = {n}", code, count=1), ns)
    return ns.get("secret")
check("shift by 3", run("Meet at Gate-9, Zoya!", 3), "Phhw dw Jdwh-9, Crbd!")
check("wraps past z", run("xyz XYZ", 3), "abc ABC")
check("a negative shift", run("Phhw dw Jdwh-9, Crbd!", -3), "Meet at Gate-9, Zoya!")
check("a shift of 29 is a shift of 3", run("abc", 29), "def")
check("a shift of -27", run("abc", -27), "zab")
== wrong
message = "Meet at Gate-9, Zoya!"
k = 3
abc = "abcdefghijklmnopqrstuvwxyz"
shifted = abc[k:] + abc[:k]
secret = message.translate(str.maketrans(abc + abc.upper(), shifted + shifted.upper()))
== wrong
message = "Meet at Gate-9, Zoya!"
k = 3
abc = "abcdefghijklmnopqrstuvwxyz"
shift = k % 26
shifted = abc[shift:] + abc[:shift]
secret = message.translate(str.maketrans(abc, shifted))
== hint
You don't need to move letters one at a time. What would the whole alphabet look like after shifting by 3? Build that string with two slices.
== hint
`abc[3:] + abc[:3]` is the alphabet starting at `d`. Pass `abc` as `old` and that as `new`, then deal with capitals by adding `.upper()` versions to both.
== hint
Large and negative values of `k` should first be brought into the range 0 to 25. One operator does that.
== why
Slicing rotates the alphabet, `k % 26` turns any shift into one from 0 to 25, and the table does the swapping. Characters that aren't in the table, such as spaces, digits and `!`, pass through untouched.
@end

@deep Comparing text that looks the same
Two strings can look identical on screen and still be unequal, because one uses a single code point for `é` and the other uses two. The `unicodedata` module can convert both to one form before you compare: `unicodedata.normalize("NFC", text)`.

`isdigit` is also wider than it sounds. It's `True` for digits from other scripts and for characters such as `²`, which `int` refuses. `isdecimal` is the stricter test for characters that `int` can read. Both say `False` for `"-5"`, because the minus sign isn't a digit.
@end

@ask
? How do I change one character of a string?
You build a new string from slices: `s[:i] + "X" + s[i + 1:]`. Or use `replace` if you want every copy changed.
? Should I use `find` or `in`?
Use `in` when you only want yes or no. Use `find` when you need the position, and remember that -1 means "not found". `-1` is also a valid index, so using it without checking gives the last character.
? Do I need to learn every string method?
No. Know that they exist, know the common ones above, and look up the rest. `help(str)` lists them all.
@end

@card What does <code>s[a:b]</code> include? :: Index a up to, not including, b.
@card Why does <code>name.upper()</code> on its own do nothing? :: Strings never change. The method returns a new string, which you have to keep.
@card What does <code>strip("abc")</code> remove? :: Any a, b or c characters from both ends, in any order. It's a set, not a word.
@card Why is <code>"10" &lt; "9"</code> True? :: Text is compared character by character, and "1" comes before "9".
