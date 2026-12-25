---
title: Decisions
goal: Write branches where every input lands where you meant it to.
min: 25
needs: py/booleans
---
@predict py What does this print?
temp = 35
if temp > 20:
    print("warm")
elif temp > 30:
    print("hot")
else:
    print("cold")
print("done")
== options
warm\ndone
hot\ndone
warm\nhot\ndone
== output
warm
done
== why
35 is over 20 and also over 30, yet only `warm` appears. Python takes the first condition that holds and skips the rest of the chain, so the order of the conditions matters.
@end

A program that does the same thing every time is of limited use. `if` lets it choose. You give it a condition, and the indented lines under it run only when that condition is truthy, in the sense of the last lesson.

```py
if balance < price:
    print("Not enough money")
    print("Top up first")
print("Thank you")
```

The colon at the end of the first line opens a **block**. The block is every following line that's indented further than the `if`, usually by 4 spaces. The first line that steps back out ends it. So `Thank you` prints either way.

@rule How an if chain runs
1. Test the condition after `if`. Truthy: run that block, then skip to the end of the whole chain.
2. Otherwise test each `elif` in turn, top to bottom. The first truthy one runs its block, then skip to the end.
3. If nothing was truthy, run the `else` block, if there is one.

So at most **one** block of a chain runs. With an `else`, exactly one does. You may have any number of `elif` parts, and `else` is optional.
@end

@walk py Why "hot" can never print
== code
temp = 35
if temp > 20:
    print("warm")
elif temp > 30:
    print("hot")
== step 1
| temp = 35
The name `temp` now refers to 35.
== step 2
| ask: Which line runs after this one? :: print("warm") | the elif | print("hot")
`35 > 20` is `True`, so Python goes into this block.
== step 3
| out: warm
The block runs, and the chain is over. Line 4 is never tested.
== step 4 5
Could any temperature reach `hot`? It would have to fail `temp > 20` and pass `temp > 30`. No number is at most 20 and also over 30, so this branch is dead. Put the **strictest test first**.
@end

## Separate ifs are separate questions

An `elif` means "only if nothing above matched". A new `if` starts a new chain, which is tested whatever happened before.

@predict py
total = 120
if total > 50:
    print("free delivery")
if total > 100:
    print("free gift")
if total > 500:
    print("priority")
elif total > 100:
    print("standard")
else:
    print("slow")
== output
free delivery
free gift
standard
== why
There are three chains here. The first two each have one `if`, and both pass. The third chain is `if`, `elif`, `else`, and only its `elif` runs. When two things can both be true and both matter, use two `if`s.
@end

## Edges

Most mistakes in decisions live at the boundary, where one answer turns into another. Read "under 5" as `age < 5`, and "65 and over" as `age >= 65`. Then test the boundary value itself and one step each side of it: 4, 5 and 6 for the first rule.

@code py Ticket prices
Under-5s pay 0. Ages 5 to 17 pay 50. People 65 and over also pay 50. Everyone else pays 100. The code below is wrong for some ages. Fix it.

`return` hands an answer back and leaves the function at once, so no line after it runs for that call. (The `def` line makes a function. More in lesson 10.)
== starter
def ticket(age):
    if age < 18:
        return 50
    elif age < 5:
        return 0
    elif age > 65:
        return 50
    return 100
== solution
def ticket(age):
    if age < 5:
        return 0
    if age < 18 or age >= 65:
        return 50
    return 100
== tests
check("a 3-year-old", ticket(3), 0)
check("4", ticket(4), 0)
check("exactly 5", ticket(5), 50)
check("17", ticket(17), 50)
check("18", ticket(18), 100)
check("64", ticket(64), 100)
check("exactly 65", ticket(65), 50)
check("80", ticket(80), 50)
== wrong
def ticket(age):
    if age < 5:
        return 0
    elif age < 18:
        return 50
    elif age > 65:
        return 50
    return 100
== hint
There are two bugs. Follow `ticket(3)` from the top, then `ticket(65)`.
== hint
The first test catches the toddlers before the free branch gets a chance. The other bug is one character.
== why
The starter has a dead branch (`age < 5` comes after `age < 18`) and an edge that's off by one (`> 65` leaves out 65 itself).
@end

## Blocks inside blocks, and how to get out of them

A block can hold another `if`, indented once more. Three or four levels of this get hard to follow, because each line depends on every condition above it.

```py
if logged_in:
    if paid:
        if not banned:
            print("Play")
        else:
            print("Account blocked")
    else:
        print("Please pay")
else:
    print("Please log in")
```

Inside a function you can turn this inside out. Deal with each problem first and leave. What remains is the normal case, at the left margin.

@walk py The same rules, with guards
== code
def check(logged_in, paid, banned):
    if not logged_in:
        return "Please log in"
    if not paid:
        return "Please pay"
    if banned:
        return "Account blocked"
    return "Play"

print(check(True, False, False))
== step 10
| logged_in = True
| paid = False
| banned = False
The call runs the function with these three values.
== step 2
`not True` is `False`, so this block is skipped.
== step 4
| ask: What happens now? :: it returns "Please pay" | it goes on to check banned | it returns "Play"
`not False` is `True`.
== step 5
| out: Please pay
`return` leaves the function, so lines 6 to 8 never run. The `print` on line 10 shows what came back.
@end

These early exits are called **guard clauses**. Each one reads alone: "if this is wrong, stop here".

@why Why elif exists, and why indentation
Without `elif`, a chain of five choices would need an `else` containing an `if`, containing an `else` containing an `if`, and each one would be indented further. The word lets all the choices line up.

Python uses indentation to mark blocks instead of braces. The benefit is that what your eye sees as grouped is what runs as grouped. In languages with braces, a badly indented line can look like it belongs to an `if` when it doesn't.
@end

## A choice inside an expression

When you're only choosing between two **values**, there's a one-line form:

```py
label = "adult" if age >= 18 else "child"
```

Read it as: `"adult"`, if the condition holds, otherwise `"child"`. It's an expression, so it gives a value, and the `else` is required.

@fill py
Fill the blanks so this prints `1 ticket` and then `3 tickets`.
== code
count = 1
word = "ticket" [[if]] count == 1 [[else]] "tickets"
print(f"{count} {word}")

count = 3
word = "ticket" if [[count == 1||count < 2]] else "tickets"
print(f"{count} {word}")
== output
1 ticket
3 tickets
== why
The condition sits in the middle. The value before `if` is used when it holds, and the value after `else` when it doesn't.
@end

A block can't be empty. If you have nothing to put there yet, write `pass`, a statement that does nothing.

## match, for comparing against fixed shapes

When one value is checked against a list of fixed possibilities, Python 3.10 and newer also offer `match`.

```py
match command:
    case "start":
        print("Starting")
    case "stop" | "quit":
        print("Stopping")
    case _:
        print("Unknown command")
```

The cases are tried from the top and only the first that fits runs. `|` means "or" inside a case, and `case _` fits anything, so it plays the part of `else`.

One thing catches everybody. A bare **name** in a case doesn't compare. It fits any value, and binds the name to it.

@predict py
QUIT = "q"
key = "x"
match key:
    case "h":
        print("help")
    case QUIT:
        print("leaving", QUIT)
== options
(nothing)
leaving x
leaving q
help
== output
leaving x
== why
`case QUIT` does **not** ask whether `key` equals `"q"`. It accepts `"x"` and rebinds `QUIT` to it. To compare with a stored value, use an `if`. Python refuses a program where such a case comes before others, because the later ones could never run.
@end

@code py Marks to grades
Return `"A"` for 80 and above, `"B"` for 60 to 79, `"C"` for 40 to 59 and `"F"` below 40. A score below 0 or above 100 is a typing mistake, so return `"invalid"` for it.
== starter
def grade(score):
    if score >= 40:
        return "C"
    return "F"
== solution
def grade(score):
    if score < 0 or score > 100:
        return "invalid"
    if score >= 80:
        return "A"
    if score >= 60:
        return "B"
    if score >= 40:
        return "C"
    return "F"
== tests
check("100", grade(100), "A")
check("exactly 80", grade(80), "A")
check("79", grade(79), "B")
check("exactly 60", grade(60), "B")
check("59", grade(59), "C")
check("exactly 40", grade(40), "C")
check("39", grade(39), "F")
check("0", grade(0), "F")
check("101", grade(101), "invalid")
check("-1", grade(-1), "invalid")
== wrong
def grade(score):
    if score >= 80:
        return "A"
    elif score >= 60:
        return "B"
    elif score >= 40:
        return "C"
    elif score < 0 or score > 100:
        return "invalid"
    return "F"
== hint
Deal with impossible scores first. If you check them last, what does 101 match before it gets there?
== hint
Then go from the highest grade down. Once you've passed `score >= 80`, you already know the score is under 80.
== why
Order does half the work. In `if score >= 60` you don't need `and score < 80`, because anything 80 or more has already left.
@end

@spot py This program doesn't start at all. Which line is wrong?
== code
colour = "red"  ~~ one = binds a name, which is right here
if colour = "green":  #!!
    print("go")  ~~ indented by four spaces under its condition
else:  ~~ lines up with its if and ends with a colon
    print("stop")  ~~ a normal block
== why
A condition needs a question, `==`. A single `=` is an assignment, and Python rejects it here with a `SyntaxError` before running any line. That's a mercy: in some languages this runs, and changes `colour` instead of testing it.
@end

@code py Rock, paper, scissors
Return `"draw"`, `"a"` or `"b"` to say who wins. Rock beats scissors, scissors beats paper, paper beats rock. Both inputs are always one of those three words.

The catch: use **no more than two** lines that start with `if` or `elif`. Nine pairs of choices don't need nine branches.
== starter
def winner(a, b):
    pass
== solution
def winner(a, b):
    if a == b:
        return "draw"
    a_wins = (a == "rock" and b == "scissors") or (a == "scissors" and b == "paper") or (a == "paper" and b == "rock")
    return "a" if a_wins else "b"
== tests
check("rock rock", winner("rock", "rock"), "draw")
check("paper paper", winner("paper", "paper"), "draw")
check("scissors scissors", winner("scissors", "scissors"), "draw")
check("rock scissors", winner("rock", "scissors"), "a")
check("scissors paper", winner("scissors", "paper"), "a")
check("paper rock", winner("paper", "rock"), "a")
check("scissors rock", winner("scissors", "rock"), "b")
check("paper scissors", winner("paper", "scissors"), "b")
check("rock paper", winner("rock", "paper"), "b")
check("at most two branches", sum(line.strip().startswith(("if ", "elif ")) for line in src.splitlines()) <= 2, True)
== wrong
def winner(a, b):
    if a == b:
        return "draw"
    if a == "rock" or "paper":
        return "a"
    return "b"
== wrong
def winner(a, b):
    if a == b:
        return "draw"
    if a == "rock" and b == "scissors":
        return "a"
    return "b"
== hint
Handle the draw first. After that somebody wins, and if it isn't `a`, it's `b`. So you only need to describe how `a` wins.
== hint
`a` wins in exactly three pairs. You can store one long condition in a name, `a_wins = (... and ...) or (... and ...) or (...)`.
== hint
Another idea: glue the words, `a + " beats " + b`, and ask whether that text is `in` a string that lists the three winning sentences.
== why
Splitting the cases into "draw", "`a` wins" and "everything else" means the six non-draw pairs need only three descriptions. Look for the smallest set you have to spell out, and let `else` take the rest.
@end

@deep What else match can do
`match` was built to take apart **structured** values, not to replace every `if`. A case can describe a shape, such as "a pair whose first item is `"move"`", and bind names to the parts, and it can carry an extra condition after `if`. You'll appreciate it once you work with lists and classes. To compare against a named constant, the name needs a dot, as in `case Colour.RED`, which is how Python tells a value apart from a name to bind.
@end

@ask
? Do I need brackets around the condition?
No. `if (x > 3):` works, but the brackets add nothing. Use them to group parts of a long condition.
? When should I use `elif` and when a second `if`?
`elif` when the choices exclude each other, such as grades. A second `if` when both might apply, such as two different discounts.
? What's an `IndentationError`?
Python found a line whose spaces don't fit any open block, or a colon with nothing indented under it. Look at the line in the message and the one above it, and use 4 spaces for each level.
@end

@card In an <code>if</code>, <code>elif</code>, <code>else</code> chain, how many blocks can run? :: At most one: the first whose condition is truthy, or the <code>else</code>.
@card Why put the strictest test first? :: A looser test above it catches its cases, so the strict branch never runs.
@card What does a bare name do in a <code>case</code>? :: It matches anything and binds the name. It doesn't compare.
