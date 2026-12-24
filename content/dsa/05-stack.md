---
title: Stacks
goal: Handle nesting, and "the next bigger one", with last in, first out.
min: 10
needs: dsa/big-o
---
A stack only lets you touch the top: `append` to push, `pop` to take. **When to think of it:** things open and close (brackets, tags, folders), or you're looking for the nearest larger or smaller item.

@code py Balanced brackets
Return whether every bracket in `s` is closed by the right kind in the right order.
== starter
def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    return True
== solution
def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in s:
        if c in "([{":
            stack.append(c)
        elif c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
    return not stack
== tests
check("nested", balanced("{[()]}"), True)
check("crossed", balanced("([)]"), False)
check("never closed", balanced("(("), False)
check("closed too early", balanced(")("), False)
check("other characters", balanced("f(a[0])"), True)
== wrong
def balanced(s):
    return all(s.count(a) == s.count(b) for a, b in ("()", "[]", "{}"))
== hint
An opening bracket goes on the stack. A closing one must match whatever's on top.
== hint
Don't forget the two edge cases: closing when the stack is empty, and leftovers at the end.
@end

The second use is cleverer. A **monotonic stack** holds items that are still waiting for an answer.

@code py Days until warmer
For each day, how many days until a warmer one? Use 0 if none comes. `[30, 28, 29, 32]` gives `[3, 1, 1, 0]`.
== starter
def warmer(temps):
    out = [0] * len(temps)
    waiting = []   # positions of days still waiting for a warmer one
    for i, t in enumerate(temps):
        pass
    return out
== solution
def warmer(temps):
    out = [0] * len(temps)
    waiting = []
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            j = waiting.pop()
            out[j] = i - j
        waiting.append(i)
    return out
== tests
check("example", warmer([30, 28, 29, 32]), [3, 1, 1, 0])
check("getting colder", warmer([5, 4, 3]), [0, 0, 0])
check("equal isn't warmer", warmer([5, 5, 6]), [2, 1, 0])
check("empty", warmer([]), [])
== wrong
def warmer(temps):
    return [1 if i + 1 < len(temps) and temps[i + 1] > t else 0 for i, t in enumerate(temps)]
== hint
Today's temperature answers every waiting day that's colder. Which of them are easiest to reach?
== hint
The coldest waiting day is always on top. Pop while the top is colder than today, then add today.
== why
Each day is pushed once and popped at most once, so it's O(n), despite the `while` inside the `for`.
@end

@predict py
def f(n):
    if n == 0:
        return
    print("in", n)
    f(n - 1)
    print("out", n)

f(2)
== output
in 2
in 1
out 1
out 2
== why
Function calls use a stack too. The last one started is the first to finish. Any recursion can be rewritten with a stack of your own.
@end

@ask
? Stack or queue?
A stack takes the newest (undo, brackets, depth-first). A queue takes the oldest (waiting lines, breadth-first).
? How do I spot a monotonic stack problem?
The words "next greater", "previous smaller", "how long until", or areas under bars.
@end

@card "For each item, find the next larger one." Which pattern? :: A monotonic stack holding items that are still waiting. Each is pushed and popped once, so O(n).
