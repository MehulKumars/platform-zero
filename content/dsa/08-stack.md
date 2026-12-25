---
title: Stacks
goal: Use last in, first out for anything that nests or is undone.
min: 30
needs: dsa/arrays
---
An editor checks your brackets as you type. `([)]` has one of each opening and closing bracket, and it's still wrong. So counting isn't enough: the **order** matters, and the bracket opened last has to be closed first.

A **stack** is a list you only use at one end, called the top. `append` puts an item on top (a **push**) and `pop` takes the top item off (a **pop**). Both are amortised O(1), as you saw with lists. The last item in is the first one out.

@viz Matching brackets
The stack holds the brackets that are open and not yet closed.
== code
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
== draw
pairs = {")": "(", "]": "[", "}": "{"}
for text in ["{[()]}(", "([)]"]:
    st = []
    failed = False
    show(3, array(list(text), name="s"), stack(st), note=f"Read `{text}` one character at a time. The stack starts empty.")
    for i, c in enumerate(text):
        if c in "([{":
            st.append(c)
            extra = {}
            if text == "{[()]}(" and i == 2:
                extra = {"ask": ("The next character is `)`. What will the stack hold after it?", ["{ [", "{ [ ( )", "nothing"])}
            if text == "{[()]}(" and i == 6:
                extra = {"ask": ("Every closer matched, and the text ends here. Will it be accepted?", ["no, something is still open", "yes, nothing failed"])}
            show(6, array(list(text), name="s", hi=i), stack(st), note=f"`{c}` opens something, so push it.", **extra)
        else:
            top = st.pop()
            good = top == pairs[c]
            show(8, array(list(text), name="s", hi=i, **({} if good else {"bad": i})), stack(st), vars(popped=top, needed=pairs[c]), note=f"`{c}` closes. Pop the top, `{top}`. " + ("It's the partner, so carry on." if good else f"`{c}` needed `{pairs[c]}`, so the text is wrong."))
            if not good:
                failed = True
                break
    if not failed:
        show(10, array(list(text), name="s", bad=len(text) - 1), stack(st), note=f"The text has ended and `{st[-1]}` is still on the stack. It was never closed, so `not stack` is `False`.")
@end

@rule Checking brackets
1. An opening bracket is pushed.
2. A closing bracket must find its partner on top: pop and compare. An empty stack means there's nothing to close, which is a failure.
3. At the end the stack must be empty.

After each character, the stack holds exactly the unclosed openers, oldest at the bottom. That sentence is the **invariant**, something the loop keeps true, and it's why checking only the top is enough: any closer must belong to the newest open bracket, and the newest is on top.
@end

@why Why last in, first out
Things that nest close from the inside out. In `{[()]}` the `(` was opened last and has to be closed first, or the pairs would cross. A stack gives you the newest unfinished thing in O(1) and hides everything older until that one is dealt with. The same shape appears in undo, in folders inside folders, and in functions that call functions.
@end

@code py Tags, not brackets
`tags` is a list such as `["ul", "li", "/li", "/ul"]`. A name opens a tag, and a name after `/` closes it. Return `True` if every tag is closed in the right order.
== starter
def well_nested(tags):
    stack = []
    for tag in tags:
        pass
    return True
== solution
def well_nested(tags):
    stack = []
    for tag in tags:
        if tag.startswith("/"):
            if not stack or stack.pop() != tag[1:]:
                return False
        else:
            stack.append(tag)
    return not stack
== tests
check("nested", well_nested(["ul", "li", "/li", "/ul"]), True)
check("crossed", well_nested(["b", "i", "/b", "/i"]), False)
check("never closed", well_nested(["div"]), False)
check("closed with nothing open", well_nested(["/p"]), False)
check("two in a row", well_nested(["p", "/p", "p", "/p"]), True)
check("empty", well_nested([]), True)
== wrong
def well_nested(tags):
    stack = []
    for tag in tags:
        if tag.startswith("/"):
            if stack and stack.pop() != tag[1:]:
                return False
        else:
            stack.append(tag)
    return True
== hint
Push opening names. On a closing tag, the name after the slash is `tag[1:]`.
== hint
Two things can go wrong besides a mismatch: popping an empty stack, and tags left over at the end.
== why
Popping an empty list raises an error, so test `not stack` first. It's also a real answer: a closer with nothing open means the input is wrong.
@end

## Function calls use a stack

@predict py In what order do these lines come out?
def visit(n):
    if n == 0:
        return
    print("in", n)
    visit(n - 1)
    print("out", n)

visit(2)
== output
in 2
in 1
out 1
out 2
== why
`visit(2)` can't finish until `visit(1)` has, so the call that started last ends first.
== step 4
| row call stack: visit(2)
| out: in 2
`visit(2)` starts and prints.
== step 5
| row call stack: visit(2) | visit(1)
It calls `visit(1)`. The unfinished `visit(2)` waits underneath, remembering its `n`.
== step 4
| row call stack: visit(2) | visit(1)
| out: in 1
Inside `visit(1)`, `n` is 1, so it prints too.
== step 5
| row call stack: visit(2) | visit(1) | visit(0)
Now `visit(0)` is on top, and both older calls wait.
== step 3
| row call stack: visit(2) | visit(1)
`n` is 0, so this call returns at once and is popped.
== step 6
| out: out 1
`visit(1)` carries on where it stopped, then it's popped too.
== step 6
| row call stack: visit(2)
| out: out 2
`visit(2)` finishes last, although it started first.
@end

Python keeps one entry per unfinished call, on the **call stack**. That means any program where a function calls itself can be rewritten with a list of your own: push what you still have to do, and pop it later. You'll need that when the nesting is too deep for Python's limit.

## Calculating with a stack

In **postfix** notation the operator comes after its two numbers: `3 4 +` means 3 + 4. No brackets are needed. Numbers wait on a stack, and each operator takes the two newest.

@walk py Evaluating 9 2 - 3 *
== code
stack = []
for token in "9 2 - 3 *".split():
    if token.isdigit():
        stack.append(int(token))
    else:
        right = stack.pop()
        left = stack.pop()
        stack.append(left - right if token == "-" else left * right)
print(stack[0])
== step 4
| row stack: 9
A number is pushed.
== step 4
| row stack: 9 | 2
The next number goes on top of it.
== step 6 7
| right = 2
| left = 9
| row stack:
| ask: The operator is -. What is pushed? :: 7 | -7 | 11
`-` pops twice. The **first** pop is the right-hand number, because it was pushed last.
== step 8
| row stack: 7
`left - right` is 9 - 2.
== step 4
| row stack: 7 | 3
`3` is a number, so it waits on top of the 7.
== step 8
| right = 3
| left = 7
| row stack: 21
`*` pops 3 and then 7, and pushes their product.
== step 9
| out: 21
One value is left, and it's the result.
@end

@spot py This gives -5 for "8 3 -", and 0 for "8 2 /". Which line is wrong?
== code
def run(tokens):
    stack = []
    for t in tokens:
        if t not in "+-*/":  ~~ anything that isn't an operator is a number
            stack.append(int(t))
            continue
        a, b = stack.pop(), stack.pop()  #!!
        if t == "+": stack.append(a + b)
        elif t == "-": stack.append(a - b)  ~~ correct, if a is the left-hand number
        elif t == "*": stack.append(a * b)
        else: stack.append(int(a / b))  ~~ int() of a true division cuts toward zero, which is what a calculator does
    return stack[0]
== why
The first `pop` returns the number pushed **last**, which is the right-hand one. It should be `b, a = stack.pop(), stack.pop()`. Plus and times hide the mistake, because order doesn't matter to them.
@end

A detail about division: `int(a / b)` drops the decimals, moving toward zero, while `a // b` rounds down. They agree for positive results and differ for negative ones: `int(-7 / 2)` is `-3` and `-7 // 2` is `-4`. Read which one the problem wants.

## A queue made of two stacks

A **queue** is first in, first out, like people waiting. You can build one from two stacks, `inbox` and `outbox`. New items are pushed onto `inbox`. To remove, pop from `outbox`, and **only when `outbox` is empty**, pour everything from `inbox` into it. Pouring reverses the order, so the oldest ends up on top.

@walk text Two stacks acting as a queue
== step
| row inbox stack: A | B | C
| row outbox stack:
| moves = 0
A, B and C arrived in that order. C is on top of `inbox`.
== step
| row inbox stack:
| row outbox stack: C | B | A
| moves = 3
Someone leaves. `outbox` is empty, so pour: each item moves once, and A lands on top.
== step
| row outbox stack: C | B
Pop A. It arrived first.
== step
| row inbox stack: D
D arrives and goes to `inbox`.
== step
| ask: Who leaves next? :: B, from outbox | D, from inbox
| row outbox stack: C
B leaves. `outbox` isn't empty, so nothing is poured. Pouring now would put D on top of older items.
@end

One removal can cost O(n), the one that pours. But each item is pushed twice and popped twice in its whole life, so `n` operations cost O(n) in total: **amortised** O(1) each.

@code py Queue from two stacks
Finish `add`, `remove` and `size`. Use only `append`, `pop` and `len` on the two lists. `remove` is never called on an empty queue.
== starter
class Queue:
    def __init__(self):
        self.inbox = []
        self.outbox = []

    def add(self, item):
        pass

    def remove(self):
        pass

    def size(self):
        return 0
== solution
class Queue:
    def __init__(self):
        self.inbox = []
        self.outbox = []

    def add(self, item):
        self.inbox.append(item)

    def remove(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        return self.outbox.pop()

    def size(self):
        return len(self.inbox) + len(self.outbox)
== tests
q = Queue()
q.add(1); q.add(2)
a = q.remove()
q.add(3)
check("oldest first, with adds in between", [a, q.remove(), q.remove()], [1, 2, 3])
check("empty again", q.size(), 0)
q.add(7); q.add(8)
check("size counts both stacks", (q.remove(), q.size()), (7, 1))
check("no pop(0) or insert", "pop(0)" in src or "insert(" in src or "deque" in src, False)
== wrong
class Queue:
    def __init__(self):
        self.inbox = []
        self.outbox = []

    def add(self, item):
        self.inbox.append(item)

    def remove(self):
        while self.inbox:
            self.outbox.append(self.inbox.pop())
        return self.outbox.pop()

    def size(self):
        return len(self.inbox) + len(self.outbox)
== hint
`add` only ever touches `inbox`.
== hint
In `remove`, pour only `if not self.outbox`.
== why
In real code you'd use `collections.deque`, which adds and removes at both ends in O(1). This exercise is about the amortised argument, which comes back in many places.
@end

## Remembering something alongside each item

Suppose a stack must also tell you its smallest item at any time. One variable `smallest` works until you pop the smallest, and then you don't know the next one. The stack itself shows the way: what lies below an item never changes while the item is there. So store, **with each item**, the smallest value at or below it.

@code py A stack that knows its minimum
Make `push`, `pop`, `top` and `minimum` all O(1). The methods are only called when they make sense.
== starter
class MinStack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        return self.items.pop()

    def top(self):
        return self.items[-1]

    def minimum(self):
        return min(self.items)
== solution
class MinStack:
    def __init__(self):
        self.items = []

    def push(self, x):
        low = x if not self.items else min(x, self.items[-1][1])
        self.items.append((x, low))

    def pop(self):
        return self.items.pop()[0]

    def top(self):
        return self.items[-1][0]

    def minimum(self):
        return self.items[-1][1]
== tests
s = MinStack()
s.push(5); s.push(2); s.push(8); s.push(2)
check("smallest so far", s.minimum(), 2)
check("pop returns the value", s.pop(), 2)
check("the other 2 is still there", s.minimum(), 2)
s.pop(); s.pop()
check("back to 5", (s.minimum(), s.top()), (5, 5))
s.push(-1)
check("new low", s.minimum(), -1)
check("minimum doesn't scan the stack", "min(self.items)" in src or "sorted(" in src, False)
== wrong
class MinStack:
    def __init__(self):
        self.items = []
        self.low = None

    def push(self, x):
        self.items.append(x)
        if self.low is None or x < self.low:
            self.low = x

    def pop(self):
        return self.items.pop()

    def top(self):
        return self.items[-1]

    def minimum(self):
        return self.low
== hint
Push pairs: `(value, smallest value from here down)`.
== hint
The new pair's smallest is `min(x, the smallest stored in the pair below)`.
== why
Each level is a snapshot of the minimum at that depth, so popping brings the old answer back with no work.
@end

## Brackets that hold work in progress

Some text nests and also needs computing, such as `2[a3[b]]`, meaning `a` followed by three `b`, all twice: `abbbabbb`. When `[` opens, the text built so far isn't finished. Push it, with the repeat number, and start a fresh one. When `]` closes, pop:

```py
def unfold(s):
    stack, text, n = [], "", 0
    for c in s:
        if c.isdigit():
            n = n * 10 + int(c)
        elif c == "[":
            stack.append((text, n))
            text, n = "", 0
        elif c == "]":
            before, times = stack.pop()
            text = before + text * times
        else:
            text += c
    return text
```

A calculator with `+ - * /` needs one more idea. Keep a list of **signed terms** whose sum is the answer. After `+`, append the number. After `-`, append its negative. After `*` or `/`, the number binds to the previous term, so pop that term and push the result. For `2+3*4` the list goes `[2]`, `[2, 3]`, `[2, 12]`. A bracket is handled like above: push the list and the waiting operator, work on a new list, and on `)` its sum becomes an ordinary number.

@code py A calculator
Evaluate an expression with whole numbers, `+ - * /`, brackets and spaces. `*` and `/` go before `+` and `-`, and division drops the decimals toward zero. A `-` may start the expression or follow `(`, but never follows another operator. Don't use `eval`.
== starter
def calculate(text):
    saved = []            # (terms, operator) from outside each open bracket
    terms, number, op = [], 0, "+"
    for c in text + "+":  # the extra + makes the last number count
        pass
    return sum(terms)
== solution
def calculate(text):
    saved = []
    terms, number, op = [], 0, "+"
    for c in text + "+":
        if c.isdigit():
            number = number * 10 + int(c)
        elif c == "(":
            saved.append((terms, op))
            terms, op = [], "+"
        elif c in "+-*/)":
            if op == "+":
                terms.append(number)
            elif op == "-":
                terms.append(-number)
            elif op == "*":
                terms.append(terms.pop() * number)
            else:
                terms.append(int(terms.pop() / number))
            number = 0
            if c == ")":
                number = sum(terms)
                terms, op = saved.pop()
            else:
                op = c
    return sum(terms)
== tests
check("precedence", calculate("2+3*4"), 14)
check("left to right", calculate("20 - 5 - 3"), 12)
check("divide toward zero", calculate("1-7/2"), -2)
check("negative quotient", calculate("(0-7)/2"), -3)
check("brackets", calculate("(2+3)*4"), 20)
check("nested", calculate("2*(10-(3+1)*2)+1"), 5)
check("leading minus", calculate("-(3+4)*2"), -14)
check("long numbers", calculate("100/(2+3)/4"), 5)
check("no eval", "eval(" in src, False)
== wrong
def calculate(text):
    saved = []
    total, number, op = 0, 0, "+"
    for c in text + "+":
        if c.isdigit():
            number = number * 10 + int(c)
        elif c == "(":
            saved.append((total, op))
            total, op = 0, "+"
        elif c in "+-*/)":
            if op == "+": total += number
            elif op == "-": total -= number
            elif op == "*": total *= number
            else: total = int(total / number)
            number = 0
            if c == ")":
                number = total
                total, op = saved.pop()
            else:
                op = c
    return total
== hint
When you meet an operator or `)`, deal with the number you just finished, using the **previous** operator `op`.
== hint
On `(`: `saved.append((terms, op))`, then start with `terms, op = [], "+"`. On `)`: after adding the last number, `number = sum(terms)` and pop the outer pair back.
== why
The single running total in the wrong version works from left to right and gives `(2 + 3) * 4` for `2+3*4`. Keeping terms apart delays the addition until every `*` and `/` has had its turn.
@end

@ask
? Stack or queue: how do I choose?
Ask which waiting item should be served next. The newest: a stack (nesting, undo, going back). The oldest: a queue (fairness, spreading outwards).
? Why a list and not `deque` for a stack?
A list already does both stack operations in amortised O(1). `deque` pays off when you need the front as well.
? Can every recursion become a loop with a stack?
Yes, because that's what Python does when it runs it. Sometimes you also have to record how far each step got, which makes the loop longer than the recursion.
@end

@card What does the stack hold while checking brackets? :: Exactly the openers that aren't closed yet, newest on top.
@card In postfix, which number does the first pop give? :: The right-hand one.
@card How can a stack report its minimum in O(1)? :: Store with each item the minimum at or below it.
@card Why is a queue from two stacks amortised O(1)? :: Each item is pushed and popped at most twice. Pour only when the out stack is empty.
