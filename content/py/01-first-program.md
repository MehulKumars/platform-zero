---
title: Your first program
goal: Run a program, and fix it when Python complains.
min: 22
---
Here is a whole program. It has two lines. Guess what appears on the screen before you find out.

@predict py What appears on the screen?
print("Sum:", 7 + 5)
print("7 + 5")
== options
Sum: 12\n7 + 5
Sum: 7 + 5\n7 + 5
Sum: 12\n12
"Sum:" 12\n"7 + 5"
== output
Sum: 12
7 + 5
== why
Text between quotes is shown as it is, and the quotes themselves aren't shown. They mark where the text starts and ends. The `7 + 5` without quotes is a sum, so Python works it out first. The same characters inside quotes are only text.
@end

## What a program is

A **program** is a text file full of instructions. You write it, save it, and hand it to another program called the **Python interpreter**, which reads your instructions and carries them out. When people say they "run" a program, that's what happens.

On this site you type into an editor box and press a button, and the interpreter runs inside your browser. On your own computer you'd install Python from python.org, save your lines in a file such as `hello.py`, and type this in a terminal (a window where you type commands):

```
python3 hello.py
```

On Windows the command is usually `py` or `python`.

Each instruction in your two-line program is a **statement**. For now, one line holds one statement, and Python runs them from the top, one at a time. It never runs line 2 before line 1 has finished.

## Showing things with print

`print` is a **function**: a ready-made action with a name. Writing parentheses, `( )`, also called brackets, after the name tells Python to do the action now, and that's known as **calling** the function. Whatever you put between the parentheses is handed to it. Each thing you hand over is an **argument**, and commas separate them.

@rule What print does
1. Each argument is worked out first, from left to right.
2. The results are shown on one line, in order, with **one space** between each two.
3. Then `print` moves to a new line, so the next `print` starts underneath.

Text must start and end with the same kind of quote, `"like this"` or `'like this'`. Without quotes, Python reads a word as a **name**, something it has to already know, such as `print`.
@end

A `#` outside quotes starts a **comment**. Python skips everything from there to the end of the line. Comments are notes for people.

@predict py Count the spaces and the lines
# the morning message
print("Gate", "B", 12)
print()
print("Boarding","now")   # no space typed after the comma
== options
Gate B 12\n\nBoarding now
Gate B 12\nBoarding now
GateB12\n\nBoardingnow
# the morning message\nGate B 12\n\nBoarding now
== output
Gate B 12

Boarding now
== why
The comments are skipped. `print` adds one space between arguments, and the spaces you type around the commas don't change that. A `print()` with nothing in it still moves to a new line, so it leaves a blank one.
@end

@order py Build a program that prints Ready, then Steady, then Go. One of the spare lines would break it.
== lines
print("Ready")
print("Steady")
print("Go")
== extra
print(Go)
Print("Ready")
== output
Ready
Steady
Go
== why
`print(Go)` has no quotes, so Python would look for something named `Go` and find nothing. `Print` with a capital P is a different name from `print`, because capital and small letters count as different.
@end

## Python doesn't guess

You would read `pront("hello")` and know what was meant. Python won't. It does exactly what the characters say, and when they say something it can't do, it stops and tells you why. That message is called an **error**, and reading it is a normal part of programming. Professionals see errors all day.

Here is a program with one letter wrong on line 2. Step through it.

@walk py A mistake that Python finds while running
== code
print("Opening the shop")
pront("Lights on")
print("Door unlocked")
== step 1
| out: Opening the shop
Line 1 is fine, so it runs, and its text appears.
== step 2
| ask: What happens at line 2? :: Python stops with an error | Python runs print, since that's clearly meant | Python skips the line and goes on
| out:
| out: NameError: name 'pront' is not defined
Python looks for something named `pront` and there is none. This is a **NameError**. The program stops here.
== step 3
Line 3 never runs. It has no mistake in it, but the program had already stopped. The first line's text stays on the screen, because it was shown before the problem came up.
@end

Now a different mistake: a closing quote is missing on line 3. Lines 1 and 2 are perfect.

@walk py A mistake that Python finds before running
== code
print("Opening the shop")
print("Lights on")
print("Door unlocked)
== step 1 2 3
Before running anything, Python reads the **whole file** to check that every line is put together correctly.
== step 3
| out: SyntaxError: unterminated string literal (detected at line 3)
Line 3 starts some text and never ends it. "Unterminated" means never finished, and "string" is the programmer's word for a piece of text. Python can't tell what the file says, so this is a **SyntaxError**: a mistake in how the code is written.
== step 1 2
Nothing is printed, not even by lines 1 and 2. They never got the chance to run.
@end

@rule The two kinds of failure
| | Syntax error | Runtime error |
|---|---|---|
| When is it found? | before any line runs | while running, at the bad line |
| What was already printed? | nothing | everything from the earlier lines |
| Typical causes | missing quote, bracket or comma | a name Python doesn't know |
@end

Spaces at the **start** of a line are part of how the code is written. Python uses them to group lines, which you'll do when you reach decisions. Until then, every line starts at the left edge. A stray space in front gives an `IndentationError`, which is a kind of syntax error.

@quiz Each of these three-line programs has one mistake on its last line. Which ones print **nothing at all**? Choose every one.
+ The last line is `print("Bye"` with no closing bracket. | Right. An open bracket means the line isn't finished, so the file can't be read, and no line runs.
- The last line is `print(Bye)` with no quotes. | The line is written correctly: it asks for something named `Bye`. Python only finds out there's no such name when it gets there, after lines 1 and 2 have printed.
+ The last line is `  print("Bye")` with two spaces in front. | Right. Wrong spacing at the start is caught while reading the file, before anything runs.
- The last line is `prnt("Bye")`. | A misspelt name is spelled like any other name, so it passes the check. It fails when that line runs.
@end

## Reading an error message

On your own computer, the runtime error from the shop program looks like this. The full report is called a **traceback**.

```
Traceback (most recent call last):
  File "shop.py", line 2, in <module>
    pront("Lights on")
    ^^^^^
NameError: name 'pront' is not defined
```

Read it **from the bottom**:

1. The last line says what kind of error it is, then what went wrong.
2. Above it you find the line of code, with `^` marks under the guilty part.
3. Above that are the file name and line number. (`<module>` means "the file itself, not inside anything".)

The top line is only a heading. It's the same every time, so starting there tells you nothing. This site shows you the short version: the line number and the last line of the traceback.

@why Why the spaces at the start matter
Many languages mark groups of lines with symbols such as `{` and `}`, and treat spacing as decoration. Then the spacing can say one thing while the symbols say another, and a reader believes the spacing. Python's creator chose to make the spacing itself the grouping, so what you see is what runs. The price is that one stray space is an error.
@end

@fill py Two things are missing. Fill them in so the program runs.
== code
print([["]]Platform 4", "is closed[["]])
print("Use platform 5"[[)]]
== output
Platform 4 is closed
Use platform 5
== why
Every piece of text needs a quote at both ends, the same kind each time, and every `(` needs its `)`.
@end

@spot py This program prints two lines and then stops with an error. Which line is to blame?
== code
# Boarding screen  ~~ a comment, Python skips it
print("Flight", 208)  ~~ text and a number, separated by a comma, is fine
print('Now boarding')  ~~ single quotes work as well as double quotes
print(Window, "seats first")  #!!
print("Have a good trip")  ~~ nothing wrong here, it never gets the chance to run
== why
`Window` has no quotes, so Python reads it as a name and finds nothing by that name. It's a runtime error, which is why the two lines above it still appear.
@end

@code py Print a receipt
Make the program print these three lines exactly, including spaces and capitals. The first line is done for you.

```
CORNER CAFE
Chai x 2: 30 rupees
Thank you, come again
```
== starter
print("CORNER CAFE")
== solution
print("CORNER CAFE")
print("Chai x 2:", 30, "rupees")
print("Thank you, come again")
== tests
lines = out().rstrip("\n").split("\n") + ["", "", ""]
check("first line", lines[0], "CORNER CAFE")
check("second line", lines[1], "Chai x 2: 30 rupees")
check("third line", lines[2], "Thank you, come again")
check("three lines and no more", len(out().rstrip("\n").split("\n")), 3)
== wrong
print("CORNER CAFE")
print("Chai x 2 :", 30, "rupees")
print("Thank you, come again")
== wrong
print("CORNER CAFE")
print("Chai x 2: 30 rupees", "Thank you, come again")
== hint
You need one `print` for each line of the receipt.
== hint
The middle line can be one piece of text, `"..."`, or several arguments. If you use commas, `print` adds the spaces for you, so don't type them twice.
== why
There's more than one right answer. `print("Chai x 2: 30 rupees")` and `print("Chai x 2:", 30, "rupees")` show the same line. A space before the colon would make it a different line, and a computer compares every character.
@end

@code py Repair the departure board
Someone typed this in a hurry. It should print the four lines below, but it has **four mistakes**. Press **Just run**, read the message, fix that one thing, and run again.

```
Departures
Train 12 to Pune
Status: on time
Mind the gap
```
== starter
print("Departures)
  print("Train", 12, "to Pune")
print("Status:", on time)
Print("Mind the gap")
== solution
print("Departures")
print("Train", 12, "to Pune")
print("Status:", "on time")
print("Mind the gap")
== tests
check("the board shows the four lines", out().rstrip("\n"), "Departures\nTrain 12 to Pune\nStatus: on time\nMind the gap")
== wrong
print("Departures")
print("Train", 12, "to Pune")
print("Status:", "on", "time")
== wrong
print("Departures")
print("Train", "12 to", "Pune")
print("Status :", "on time")
print("Mind the gap")
== hint
Only one syntax error is reported at a time. Fix it and the next one shows up.
== hint
Look for, in turn: a quote, spaces at the start of a line, text without quotes, and a capital letter.
== why
The first three are caught before anything runs, so at first the screen stays empty. `Print` is different: the file reads correctly, three lines appear, and only then does Python fail to find the name. Fixing one error and running again is how everyone works.
@end

@deep What else print can be told
`print` accepts a few named settings. `sep` is the text it puts between arguments, and `end` is what it writes after the last one.

```py
print("18", "04", "2027", sep="/")   # 18/04/2027
print("Loading", end="...")
print("done")                        # Loading...done
```

In older Python, before version 3, `print` was a special statement with its own grammar, written without parentheses. Python 3 turned it into an ordinary function, so that it follows the same rules as every other function and can take settings like these. If you find `print "hello"` in an old tutorial, the tutorial is for Python 2.
@end

@ask
? Do I have to memorise the error names?
No. The message after the name is written to be read, and you'll learn the common names by meeting them. What's worth a habit is reading the last line first.
? Why did `print("Hello" "there")` show `Hellothere` with no error?
Two pieces of text with only spaces between them are glued into one before `print` ever sees them. So a forgotten comma here gives a strange result and no error.
? The error points at line 3, but could the mistake be on line 2?
Yes, sometimes. An unclosed bracket may only be noticed further down. If the marked line looks right, check the line above it.
@end

@card A program has a missing quote on its last line. What gets printed? :: Nothing. Python reads the whole file first, and a syntax error stops it before any line runs.
@card Where do you start reading a traceback? :: At the bottom: the error type and message. The line number and code are above it.
@card What does <code>print("a", "b")</code> put between the two? :: One space. Quotes are never shown.
