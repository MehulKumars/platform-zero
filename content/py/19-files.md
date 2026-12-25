---
title: Files, encodings and JSON
goal: Save data and read it back without losing or corrupting it.
min: 30
---
@predict py What is in the file at the end?
with open("diary.txt", "w", encoding="utf-8") as f:
    f.write("Monday: rain\n")
with open("diary.txt", "w", encoding="utf-8") as f:
    f.write("Tuesday: sun\n")
with open("diary.txt", encoding="utf-8") as f:
    print(f.read(), end="")
== options
Monday: rain\nTuesday: sun
Tuesday: sun
Monday: rain
== output
Tuesday: sun
== why
Opening with `"w"` empties the file the moment it's opened, before you write anything. Monday's line was gone as soon as the second `open` ran.
@end

Everything your programs have held so far vanished when they ended. A **file** stays on the disk. You `open` it, read or write, and close it.

```py
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("first line\n")
```

`open` returns a **file object**, here named `f`. The `with` block closes the file when the block ends. It does so even if an exception is raised halfway through.

@rule The mode decides what happens on opening
| Mode | For | If the file exists | If it doesn't |
|---|---|---|---|
| `"r"` (the default) | reading | opens at the start | `FileNotFoundError` |
| `"w"` | writing | **emptied at once** | created |
| `"a"` | appending | writes go after what's there | created |
| `"x"` | creating | `FileExistsError` | created |

Add `b`, as in `"rb"` or `"wb"`, to work with raw bytes, for pictures and other things that aren't text.
@end

In the browser, files live on a small pretend disk in memory that disappears with the page. On your own machine the same code writes real files, so be careful with `"w"`.

## Lines and their endings

`write` writes the text you give it. It adds no newline, and it takes only strings, so convert numbers with `str` or an f-string.

A loop over a file gives one line at a time, and each line **keeps its `\n`**.

@walk py Write, append, read back
Follow the text in the file.
== code
with open("list.txt", "w", encoding="utf-8") as f:
    f.write("milk")
    f.write("eggs\n")
with open("list.txt", "a", encoding="utf-8") as f:
    f.write("rice\n")
with open("list.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip(), line.endswith("\n"))
== step 2
| file = "milk"
The first write puts four characters in the file. Nothing is added after them.
== step 3
| ask: What is in the file now? :: milkeggs and a newline | milk and eggs on two lines | only eggs
| file = "milkeggs\n"
The second write starts where the first stopped. You never asked for a line break between them.
== step 5
| file = "milkeggs\nrice\n"
`"a"` keeps the old text and writes after it.
== step 8
| line = "milkeggs\n"
| out: milkeggs True
The loop reads up to and including the first newline. `strip()` takes it off for printing, and `True` confirms it was there.
== step 8
| line = "rice\n"
| out: rice True
The second line. Use `line.strip()`, or `line.removesuffix("\n")` to keep other spaces, when you don't want the ending.
@end

@predict py The file holds two names, one per line
with open("names.txt", "w", encoding="utf-8") as f:
    f.write("Ana\nBo\n")

with open("names.txt", encoding="utf-8") as f:
    for line in f:
        print(line == "Ana", len(line))
== options
True 3\nFalse 2
False 4\nFalse 3
True 4\nFalse 3
== output
False 4
False 3
== why
The first line is `"Ana\n"`, four characters, and that isn't equal to `"Ana"`. Comparing lines from a file without removing the newline is a common reason a search finds nothing.
@end

A file object also remembers a **position**, and reading moves it forward. `f.read()` returns everything from the position to the end.

@predict py
with open("two.txt", "w", encoding="utf-8") as f:
    f.write("red\nblue\n")

with open("two.txt", encoding="utf-8") as f:
    first = f.read()
    second = f.read()

print(len(first), len(second))
print(first.split("\n"))
== output
9 0
['red', 'blue', '']
== why
After the first `read` the position is at the end, so the second returns `""`. The `""` in the list comes from the final newline: splitting on `"\n"` gives an empty piece after it. `first.splitlines()` gives only the two words.
@end

@why Why with exists
A file you don't close may hold written text in memory that hasn't reached the disk, and the system limits how many files a program can have open. You could close it with `try` and `finally`, but then every user of every file has to remember to write those lines. The `with` statement, added in Python 2.5, packs that pattern into the object itself: the file knows how to tidy up, and `with` makes sure it's asked to.
@end

@fill py Fill the gaps so that a second run of this block adds to the log and keeps what was there.
== code
from pathlib import Path
Path("visits.log").unlink(missing_ok=True)

for name in ["Asha", "Ben"]:
    [[with]] open("visits.log", "[[a]]", encoding="utf-8") [[as]] f:
        f.write(name + "[[\n]]")

print(Path("visits.log").read_text(encoding="utf-8").splitlines())
== output
['Asha', 'Ben']
== why
`"a"` adds to the end, and you supply the newline yourself. The file is opened and closed once per name here, which is fine for a log. The `unlink` line only deletes the old file so the example starts clean.
@end

## Paths

A **path** says where a file is. A bare name such as `"notes.txt"` is looked up in the folder you ran the program from, which may not be the folder the program is saved in. `pathlib.Path` builds paths without you gluing slashes together:

```py
from pathlib import Path

folder = Path("data")
folder.mkdir(exist_ok=True)          # make it, no error if it's there
file = folder / "scores.txt"         # / joins path parts
file.write_text("10\n", encoding="utf-8")   # open, write, close
print(file.exists())                 # True
print(file.read_text(encoding="utf-8"))
```

## Text on the disk is bytes

A disk stores **bytes**, numbers from 0 to 255. An **encoding** is the rule that turns characters into bytes and back. UTF-8 is the usual one: a plain English letter takes one byte and `é` takes two.

```py
"café".encode("utf-8")     # b'caf\xc3\xa9', five bytes for four characters
```

Always pass `encoding="utf-8"` when you open text. Up to Python 3.14 the default comes from the system's settings, so a file written on one computer can come back garbled on another. Python 3.15 makes UTF-8 the default, and naming it still keeps older versions right.

## Structured data: JSON and CSV

For anything with structure, don't invent your own format. **JSON** is a text format for numbers, strings, true/false, lists and objects with named fields. **CSV** is rows of values separated by commas. Both have standard modules that handle quoting for you.

```py
import json
with open("save.json", "w", encoding="utf-8") as f:
    json.dump(data, f)        # write
with open("save.json", encoding="utf-8") as f:
    data = json.load(f)       # read
```

`json.dumps` and `json.loads` do the same with a string instead of a file.

@predict py What comes back is not quite what went in
import json
before = {1: (3, 4), "done": True, "note": None}
text = json.dumps(before)
print(text)
print(json.loads(text))
== options
{"1": [3, 4], "done": true, "note": null}\n{'1': [3, 4], 'done': True, 'note': None}
{1: (3, 4), "done": true, "note": null}\n{1: (3, 4), 'done': True, 'note': None}
{"1": [3, 4], "done": true, "note": null}\n{1: (3, 4), 'done': True, 'note': None}
== output
{"1": [3, 4], "done": true, "note": null}
{'1': [3, 4], 'done': True, 'note': None}
== why
JSON has its own, smaller set of types. A tuple is written as a list and stays a list. Object names are always strings, so the key `1` returns as `"1"`. `True` and `None` are spelled `true` and `null` in the text and turn back correctly.
@end

A CSV line can't be split on commas, because a value may contain one: `"Bun, large",40`. `csv.reader` understands the quotes and gives each row as a list of strings. Open CSV files with `newline=""`, so that the module handles line endings itself.

```py
import csv
with open("sales.csv", newline="", encoding="utf-8") as f:
    for row in csv.reader(f):
        print(row)            # ['Bun, large', '40']
```

## Data you didn't write

Two tools can run code hidden in their input. `eval` runs a string as Python. `pickle.load`, which reads back saved Python objects, can run any code while loading. Use neither on data from outside your program. JSON only ever produces plain data.

File names from users are risky too. `..` means "the folder above", so a name like `../../secrets.txt` escapes the folder you meant.

```py
if ".." in name or "/" in name or "\\" in name:
    raise ValueError("bad file name")
```

@quiz A web app lets users download their own file with `Path("uploads") / name`. Which `name` is a problem?
+ `"../config.json"` | `..` climbs out of `uploads`, so the app would hand out its own settings file. Reject such names.
+ `"/etc/passwd"` | Joining an absolute path throws away everything before it, so the result is `/etc/passwd` itself.
- `"my holiday.txt"` | A space is an ordinary character in a file name. The path stays inside `uploads`.
@end

@code py Lines that mention a word
`count_lines(path, word)` returns how many lines of the file contain `word`, ignoring capitals. A missing file counts as 0 lines. A line with the word twice counts once.
== starter
def count_lines(path, word):
    pass
== solution
def count_lines(path, word):
    total = 0
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                if word.lower() in line.lower():
                    total += 1
    except FileNotFoundError:
        return 0
    return total
== tests
from pathlib import Path
Path("t_log.txt").write_text("Error: disk\nall fine\nerror error\nERRORS: 2", encoding="utf-8")
Path("t_none.txt").unlink(missing_ok=True)
check("counts matching lines once each", count_lines("t_log.txt", "error"), 3)
check("capitals in the search word too", count_lines("t_log.txt", "DISK"), 1)
check("no matches", count_lines("t_log.txt", "zebra"), 0)
check("missing file", count_lines("t_none.txt", "error"), 0)
== wrong
def count_lines(path, word):
    with open(path, encoding="utf-8") as f:
        return f.read().lower().count(word.lower())
== wrong
def count_lines(path, word):
    with open(path, "a+", encoding="utf-8") as f:
        return sum(1 for line in f if word.lower() in line.lower())
== hint
Loop over the file line by line and test each line with `in`.
== hint
Put the `open` inside `try` and catch `FileNotFoundError`. Lower both the word and the line.
== why
Reading line by line uses little memory even for a huge log. Counting occurrences in the whole text answers a different question.
@end

@code py Save and load high scores
`save_scores(path, scores)` stores a dictionary such as `{1: 900, 2: 450}` (level number to best score) as JSON. `load_scores(path)` returns the same dictionary, with **number** keys. If there is no file yet, it returns `{}`.
== starter
import json

def save_scores(path, scores):
    pass

def load_scores(path):
    pass
== solution
import json

def save_scores(path, scores):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(scores, f)

def load_scores(path):
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        return {}
    return {int(level): best for level, best in data.items()}
== tests
from pathlib import Path
for p in ["t_scores.json", "t_new.json"]:
    Path(p).unlink(missing_ok=True)
save_scores("t_scores.json", {1: 900, 2: 450})
check("comes back with number keys", load_scores("t_scores.json"), {1: 900, 2: 450})
save_scores("t_scores.json", {3: 10})
check("saving again replaces the file", load_scores("t_scores.json"), {3: 10})
check("no file yet", load_scores("t_new.json"), {})
== wrong
import json

def save_scores(path, scores):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(scores, f)

def load_scores(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
== wrong
import json

def save_scores(path, scores):
    with open(path, "a", encoding="utf-8") as f:
        json.dump(scores, f)

def load_scores(path):
    try:
        with open(path, encoding="utf-8") as f:
            return {int(k): v for k, v in json.load(f).items()}
    except FileNotFoundError:
        return {}
== hint
Print what `json.load` gives you after a save. Look closely at the keys.
== hint
Rebuild the dictionary with a comprehension that applies `int` to each key.
== why
A saved file is only useful if the program gets back the types it expects, so convert at the edge, right after loading. Appending a second JSON value leaves a file that `json.load` can't read.
@end

@code py Add up a messy sales file
Each row is `item,amount`, after a header row. `total_sales(path)` returns a tuple: the sum of the amounts, and the number of bad rows. A row is bad if it doesn't have exactly two values or the amount isn't a number. Ignore completely blank lines. Item names may contain commas inside quotes.
== starter
import csv

def total_sales(path):
    total = 0.0
    bad = 0
    return (total, bad)
== solution
import csv

def total_sales(path):
    total = 0.0
    bad = 0
    with open(path, newline="", encoding="utf-8") as f:
        rows = csv.reader(f)
        next(rows, None)          # skip the header
        for row in rows:
            if not row:
                continue
            try:
                item, amount = row
                value = float(amount)
            except ValueError:
                bad += 1
                continue
            total += value
    return (total, bad)
== tests
from pathlib import Path
Path("t_sales.csv").write_text('item,amount\ntea,15\n"Bun, large",40.5\n\ncake,free\nloose row\njam,5,extra\n"Pie, cherry",20\n', encoding="utf-8")
Path("t_head.csv").write_text("item,amount\n", encoding="utf-8")
Path("t_blank.csv").write_text("", encoding="utf-8")
check("total and bad rows", total_sales("t_sales.csv"), (75.5, 3))
check("only a header", total_sales("t_head.csv"), (0.0, 0))
check("an empty file", total_sales("t_blank.csv"), (0.0, 0))
== wrong
import csv

def total_sales(path):
    total = 0.0
    bad = 0
    with open(path, encoding="utf-8") as f:
        for line in f.read().splitlines()[1:]:
            if not line:
                continue
            try:
                item, amount = line.split(",")
                total += float(amount)
            except ValueError:
                bad += 1
    return (total, bad)
== wrong
import csv

def total_sales(path):
    total = 0.0
    bad = 0
    with open(path, newline="", encoding="utf-8") as f:
        rows = csv.reader(f)
        next(rows, None)
        for row in rows:
            try:
                total += float(row[1])
            except (ValueError, IndexError):
                bad += 1
    return (total, bad)
== hint
Let `csv.reader` split the rows. `next(rows, None)` takes the header off, and doesn't fail on an empty file.
== hint
A blank line arrives as an empty list. Test for it before anything else.
== hint
`item, amount = row` raises `ValueError` when the row has the wrong number of values, and `float` raises `ValueError` too. One `except` covers both.
== why
Unpacking doubles as the check for the row's shape. Taking `row[1]` accepts `jam,5,extra` as if nothing were wrong. Counting the bad rows matters: a total that silently leaves rows out looks as trustworthy as a complete one.
@end

@ask
? Do I always need `with`?
For files you open yourself, yes. `read_text` and `write_text` open and close for you.
? How do I keep a file safe if the program dies while writing it?
Write to a second file, then rename it over the first with `Path.replace`. The old version stays whole until the new one is finished.
? Should I use a file or a database?
A file suits settings and small saves that you read and write whole. When many parts change separately, or several programs write at once, use a database.
@end

@card What does opening with <code>"w"</code> do to an existing file? :: Empties it immediately. <code>"a"</code> keeps it and writes at the end.
@card What do lines read from a file end with? :: <code>\n</code>, except perhaps the last one. <code>write</code> adds none for you.
@card Why pass <code>encoding="utf-8"</code>? :: A file holds bytes. Without it, up to Python 3.14 the system's settings choose how to decode them.
@card What changes in a JSON round trip? :: Tuples come back as lists, and dictionary keys come back as strings.
