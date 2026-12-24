---
title: A calculator without brackets
pattern: Stack
level: 1
core: yes
lesson: dsa/stack
sig: calc(tokens:str[])->int
time: O(n)
space: O(n)
decoys: O(n²), O(log n), O(n log n)
limits: up to 1,000 tokens; always valid; division rounds towards zero
---
In reverse Polish notation, the operator comes after its two numbers: `2 3 +` is 5. Work out the result. Operators are `+ - * /`.
== cases
["2", "3", "+", "4", "*"] => 20
["7", "-2", "/"] => -3
["5"] => 5
["8", "3", "-"]
== hint
Which numbers does an operator belong to? The last two you've seen.
== hint
The **second** one you pop is the left-hand number.
== solution
def calc(tokens):
    stack = []
    for t in tokens:
        if t in ("+", "-", "*", "/"):
            b, a = stack.pop(), stack.pop()
            if t == "+":
                stack.append(a + b)
            elif t == "-":
                stack.append(a - b)
            elif t == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]
== brute
def calc(tokens):
    t = list(tokens)
    while len(t) > 1:
        i = next(i for i, x in enumerate(t) if x in ("+", "-", "*", "/")); a, b = int(t[i - 2]), int(t[i - 1])
        q = abs(a) // abs(b) if t[i] == "/" else 0
        t[i - 2:i + 1] = [str(a + b if t[i] == "+" else a - b if t[i] == "-" else a * b if t[i] == "*" else q if (a < 0) == (b < 0) else -q)]
    return int(t[0])
== gen
def gen(rng, n):
    def e(d):
        if d == 0 or rng.random() < 0.3: return [str(rng.choice([-7, -3, 2, 5, 9]))], None
        a, b = e(d - 1)[0], e(d - 1)[0]; op = rng.choice("+-*/")
        if op == "/": b = [str(rng.choice([-3, 2, 4]))]
        return a + b + [op], None
    return [e(min(3, n))[0]]
== approach
Numbers wait on the stack. An operator takes two off and puts one back.
== pitfalls
The order of the two numbers matters for `-` and `/`. In Python, `//` rounds **down**, so -7 // 2 is -4, not -3.
== follow
Ordinary notation with brackets and priorities?
Two stacks, one for numbers and one for operators (the shunting-yard algorithm).
