---
title: Using a debugger
goal: Pause a running program, move through it and read what it holds.
min: 28
---
To check a guess so far, you added a `print`, ran the program, read the line and added another. Each new question cost a new run. A **debugger** is a tool that runs your program, **pauses** it where you choose and lets you look at anything before it carries on.

A **breakpoint** is a mark on a line that says "pause here". The program stops **before** that line runs.

@predict py The `print` stands in for a breakpoint on the line under it. What does this show?
total = 0
for price in [5, 8, 3]:
    print("paused, total is", total)
    total = total + price
== options
paused, total is 0\npaused, total is 5\npaused, total is 13
paused, total is 5\npaused, total is 13\npaused, total is 16
paused, total is 16
== output
paused, total is 0
paused, total is 5
paused, total is 13
== why
At each pause the addition on that line hasn't happened yet. The first time, `total` is still 0 although the breakpoint sits on the line that adds 5. To see the effect of a line, pause and then move one line on.
== step 3
| total = 0
| price = 5
| out: paused, total is 0
First pause. The line below is next, and it hasn't run.
== step 4
| total = 5
Now it has.
== step 3
| price = 8
| out: paused, total is 5
Second pause, again before the addition.
== step 4
| total = 13
The second addition has run.
== step 3
| price = 3
| out: paused, total is 13
Third pause. After it, `total` becomes 16, and no pause shows that.
@end

## Moving from a pause

While paused you choose how far to go next. The difference between the choices only shows at a line that **calls a function**, which means it runs a named block of code written elsewhere.

@rule The four ways to move
| Name | Python's debugger | What runs before the next pause |
|---|---|---|
| step over | `n` (next) | the whole current line, including any functions it calls |
| step into | `s` (step) | up to the first line inside the function being called |
| step out | `r` (return) | the rest of the current function, then pause as it hands back its result |
| continue | `c` | everything up to the next breakpoint |

Step over still **runs** the function. It only doesn't stop inside it. A breakpoint inside that function still pauses there.
@end

The **call stack** is the list of calls that are unfinished at this moment, the same list a traceback prints. A debugger shows it at every pause, and you can move **up** it to see the variables of the function that called this one.

@walk py Stepping into one call and over the next
== code
def discount(price):
    cut = price // 10
    return price - cut

total = 0
for price in [200, 50]:
    total = total + discount(price)
print(total)
== step 7
| total = 0
| price = 200
| row Call stack: main program
Paused before line 7, which calls `discount`. We choose **step into**.
== step 2
| row Call stack: main program | discount(200)
Now we're inside. `price` is what was passed in, and `cut` doesn't exist yet. (`//` divides and drops the remainder.)
== step 3
| cut = 20
The next move ran line 2. The function is about to return 180.
== step 7
| cut gone
| total = 180
| price = 50
| row Call stack: main program
| ask: We choose step over on this line. Where do we pause next? :: back at line 6, for the loop's next turn | on line 2, inside discount | at the end of the program, with nothing run
The call returned, `total` became 180, and the loop came round again. We're before line 7 once more.
== step 6
| total = 225
Step over ran `discount(50)` from start to end without stopping inside. The work was done: `total` grew by 45. The loop finds no more prices.
== step 8
| out: 225
One more move runs the last line.
@end

@quiz You're paused on `receipt = format_receipt(order)`. You trust `format_receipt` and want to see what `receipt` holds afterwards. Which do you press?
- `s` | That takes you inside a function you trust, and you'd have to walk or climb out again.
+ `n` | Right. The call runs completely and you pause on the next line, with `receipt` filled in.
- `c` | That runs on until another breakpoint. With none, the program finishes and `receipt` is gone.

@end

## Why pause at all

@why Questions you didn't think of
A `print` answers only the question you thought of before the run. At a pause, every variable in reach is there, so one surprising value can lead to the next question immediately. That matters most when the program takes minutes to reach the bug. The cost is that a person has to sit and drive it, and while it waits, the work it has paused waits too.
@end

That last point means a debugger **changes timing**. A network reply can give up while you read, and a bug that depends on two things racing each other may vanish when one of them is paused. For those, write timed lines to a log instead.

## The Python debugger

Put `breakpoint()` on its own line in your code and run the program normally. It stops there and shows a `(Pdb)` prompt. Besides `n`, `s`, `r` and `c`:

| Type | To |
|---|---|
| `p total` | print the value of `total`, or of any expression |
| `l` | list the code around you |
| `w` | show where you are: the call stack, newest at the bottom |
| `u`, `d` | move up to the caller, or back down |
| `b 12` | set a breakpoint on line 12 |
| `b 12, price < 0` | pause on line 12 only when the condition is true |
| `q` | quit |

The last kind is a **conditional breakpoint**. In a loop over ten thousand orders, it saves you pressing `c` ten thousand times to reach the bad one.

If a program crashed and left you at Python's `>>>` prompt, as `python -i app.py` does, type `import pdb` and then `pdb.pm()`. It opens the debugger at the moment of the crash, with the variables as they were. This is called **post-mortem** debugging.

@order py Line 4 of `shop.py` is `total += price`, inside `def add_up(prices):`. You started it with `python -m pdb shop.py`, which pauses before the first line. You want to see `total` before and after line 4, the first time through. Order the commands, as a program that prints them.
== lines
print("b 4")
print("c")
print("p total")
print("n")
print("p total")
print("q")
== extra
print("r")
== output
b 4
c
p total
n
p total
q
== why
Set the mark, then `c` to run until you reach it. At the pause, line 4 hasn't run, so `p total` shows the old value. `n` runs that one line, and `p total` shows the new one. `r` would run the whole rest of the function, adding every price, before you could look.
@end

## In JavaScript and in an editor

In JavaScript the line is `debugger;`. It pauses only while a debugger is attached, such as the browser's developer tools, and you can also click a line number in the browser's **Sources** panel to set a breakpoint without changing the file. Right-clicking the number offers a conditional breakpoint and a **logpoint**, which prints a message when the line is reached and doesn't pause. Code editors have the same controls under "Run and Debug", with a list of watched expressions that updates at every pause.

This site has no breakpoints. Python exercises have **Step through**, which records a run and lets you move through it line by line, watching the variables.

@code py The streak that goes missing
`longest_streak` gets a list saying, for each day, whether you went for a walk. It should return the longest run of walking days. Press **Step through** and watch `run` and `best` on the last few lines before you change anything.
== starter
def longest_streak(days):
    best = 0
    run = 0
    for walked in days:
        if walked:
            run += 1
        else:
            best = max(best, run)
            run = 0
    return best

print(longest_streak([True, False, True, True]))
== solution
def longest_streak(days):
    best = 0
    run = 0
    for walked in days:
        if walked:
            run += 1
            best = max(best, run)
        else:
            run = 0
    return best

print(longest_streak([True, False, True, True]))
== tests
check("the longest run is at the end", longest_streak([True, False, True, True]), 2)
check("the longest run is at the start", longest_streak([True, True, True, False]), 3)
check("every day", longest_streak([True, True, True]), 3)
check("no walks", longest_streak([False, False]), 0)
check("no days at all", longest_streak([]), 0)
== wrong
def longest_streak(days):
    best = 0
    run = 0
    for walked in days:
        if walked:
            run += 1
        else:
            best = max(best, run)
            run = 0
    return run
== hint
At the moment of `return`, what's in `run` and what's in `best`?
== hint
`best` is only updated when a day without a walk comes. What if the list ends first?
== why
Stepping shows `run` reaching 2 while `best` stays at 1, and then the function returns. The update was tied to a day off that never came. Updating `best` whenever `run` grows covers every ending.
@end

@code py Record the call stack
A debugger's `w` command shows the stack at one moment. Build it yourself from a recording. Each event is `("call", name)` or `("return", name)`. Every time `target` is called, save the stack as it is at that moment, oldest first. Return the list of saved stacks.
== starter
def stacks_at(events, target):
    stack = []
    found = []
    return found
== solution
def stacks_at(events, target):
    stack = []
    found = []
    for kind, name in events:
        if kind == "call":
            stack.append(name)
            if name == target:
                found.append(list(stack))
        else:
            stack.pop()
    return found
== tests
run = [("call", "main"), ("call", "report"), ("call", "total"), ("return", "total"), ("return", "report"), ("call", "refund"), ("call", "total"), ("return", "total"), ("return", "refund"), ("return", "main")]
check("two different paths to total", stacks_at(run, "total"), [["main", "report", "total"], ["main", "refund", "total"]])
check("the first function", stacks_at(run, "main"), [["main"]])
check("never called", stacks_at(run, "send"), [])
check("calls itself", stacks_at([("call", "walk"), ("call", "walk"), ("return", "walk"), ("return", "walk")], "walk"), [["walk"], ["walk", "walk"]])
== wrong
def stacks_at(events, target):
    stack = []
    found = []
    for kind, name in events:
        if kind == "call":
            stack.append(name)
            if name == target:
                found.append(stack)
        else:
            stack.pop()
    return found
== hint
A call adds a name to the end of `stack` with `append`. A return removes the last one with `pop()`.
== hint
`found.append(stack)` saves the same list, which keeps changing afterwards. Save a copy, `list(stack)`.
== why
The stack grows on a call and shrinks on a return, so the newest call is always at the end. The copy matters for the same reason a debugger's display changes as you step: there's one live stack, and you have to photograph it if you want to keep it.
@end

## Slow is a different question

A debugger finds wrong behaviour. For "why is it slow?", use a **profiler**, which runs the program and counts how long each function takes. On your own machine, `python -m cProfile -s cumulative app.py` prints that table, and browsers have a Performance panel. Measure first, because people guess badly about where time goes, and speeding up a part that takes 1% of the run can't save more than 1%.

@quiz A page takes 6 seconds to build. A teammate wants to rewrite the sorting, "since sorting is slow". What do you do first?
- Let them, because faster sorting can't hurt | It costs their time and can add bugs, perhaps for no visible gain.
+ Profile it and see where the 6 seconds go | Right. If sorting takes 0.02 seconds, the rewrite can't help.
- Set a breakpoint in the sort and step through it | That shows what the code does, and your stepping swamps any timing.

@end

@open When would you add a `print` or a log line even though you know how to use a debugger? Give two situations and say why.
== model
When the bug is on a server that real people are using: pausing it would freeze everyone, while a log line records what happened and lets it carry on. When the problem depends on timing, such as two requests arriving together: a pause changes the order and hides the bug. A third would be when I want to compare a value across a thousand rounds, where reading a list of lines beats stepping.
== rubric
- Gives a case where pausing is impossible or harmful
- Gives a second, different case
- Says why pausing is the problem in each
@end

@ask
? I left `breakpoint()` in my code. Does it matter?
Yes. Anyone who runs it gets a frozen program with a strange prompt, and a server stops answering. Search for it before you commit, or set breakpoints in your editor, which never touch the file.
? Why does my editor's debugger skip my breakpoint?
Usually the line never runs, or the editor is running a different copy of the file from the one you marked. Put a breakpoint on the first line of the program and step towards it.
? Do I need both pdb and an editor's debugger?
The ideas are the same, so learn the one you have to hand. pdb is worth knowing because it works over a plain terminal on a machine that has no editor.
@end

@card Has the line with the breakpoint run when the program pauses there? :: No. It runs when you move on.
@card Step over or step into? :: Over runs the whole call and pauses on the next line. Into pauses inside the called function.
@card What do you do before trying to speed a program up? :: Measure with a profiler to find where the time goes.
