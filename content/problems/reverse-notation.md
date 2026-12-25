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
limits: up to 40,000 tokens; always valid; every value fits in 32 bits; never divides by zero
---
An old calculator prints a tape on which each operator comes **after** its two numbers: `2 3 +` means 2 + 3, and `2 3 + 4 *` means (2 + 3) × 4. `tokens` is the tape, one number or operator per item. The operators are `+ - * /`, and numbers may be negative. Division drops the fraction, rounding towards zero, so -7 / 2 is -3. The tape is never empty and always leaves exactly one result. Return it.
== cases
["2", "3", "+", "4", "*"] => 20
["7", "-2", "/"] => -3
["5"] => 5
["8", "3", "-"] => 5
["-7", "2", "/"] => -3
["2", "3", "4", "*", "-"] => -10
["20", "2", "5", "+", "/"] => 2
== notes
First 2 + 3 = 5, then 5 × 4.
7 / -2 is -3.5, and dropping the fraction gives -3.
A tape with one number has that number as its result.
== hint
When you meet an operator, which numbers on the tape does it belong to?
== hint
The two most recent values that no operator has used yet. Its result then becomes the most recent value.
== hint
Keep unused values on a stack. For an operator, pop twice (the **first** pop is the right-hand number), compute, and push the result.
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
def big(rng): return [["1"] * 20000 + ["+"] * 19999]
== slow
def calc(tokens):
    t = list(tokens)
    while len(t) > 1:
        i = 0
        while t[i] not in ("+", "-", "*", "/"): i += 1
        a, b, op = int(t[i - 2]), int(t[i - 1]), t[i]
        t[i - 2:i + 1] = [str(a + b if op == "+" else a - b if op == "-" else a * b if op == "*" else int(a / b))]
    return int(t[0])
== approach
By hand you'd look for the first operator, apply it to the two numbers before it, write the result in their place, and start again from the left. It works, but every round reads again through all the numbers that are still waiting and shifts the rest of the tape. With thousands of waiting numbers that's O(n²).

Notice where the action is. The first operator always takes the two values **immediately before it**, and everything further left stays untouched until later. So you never need to look back further than the newest waiting values, and a stack keeps exactly those on top.

1. Read the tape once.
2. A number goes on the stack.
3. An operator pops the right-hand value, then the left-hand value, computes, and pushes the result.
4. At the end the only value on the stack is the answer.

The result goes back on the stack because it stands where the whole little expression stood, ready to be used by a later operator. No brackets or priorities are needed: the order of the tape already says what happens first.

Each token is handled once with a constant amount of work: O(n) time. The stack can hold about half the tape: O(n) space.
== pitfalls
Swapping the two popped values. `8 3 -` is 5, not -5.
Using `//` in Python, which rounds **down**: `-7 2 /` must give -3, and `-7 // 2` is -4.
Recognising numbers with `t.isdigit()`, which is false for `"-2"`. Test for the four operators instead.
== follow
How would you evaluate ordinary notation such as `2 + 3 * 4`, with priorities and brackets?
You can convert it to this tape first with the shunting-yard algorithm: numbers go straight to the output, and operators wait on a stack until an operator of equal or lower priority, or a closing bracket, forces them out. Then run the tape as here. Both steps are O(n), and they can be merged by keeping one stack of values and one of operators.
== draw
tokens = ["9", "2", "-", "-7", "2", "/", "*"]
st = []
show(2, array(tokens, name="tape"), stack(st, name="waiting values"), note="The stack holds values that no operator has used yet, newest on top.")
for i, t in enumerate(tokens):
    if t in ("+", "-", "*", "/"):
        b, a = st.pop(), st.pop()
        r = a + b if t == "+" else a - b if t == "-" else a * b if t == "*" else int(a / b)
        st.append(r)
        why = " The fraction is dropped towards zero, so -3.5 becomes -3." if t == "/" else " The first pop is the right-hand number."
        line = {"+": 7, "-": 9, "*": 11, "/": 13}[t]
        show(line, array(tokens, name="tape", hi=i, ok=range(i)), stack(st, name="waiting values"), vars(a=a, b=b), note=f"`{t}` takes the two newest values: {a} {t} {b} = {r}, and the result goes back on the stack.{why}")
    else:
        st.append(int(t))
        show(15, array(tokens, name="tape", hi=i, ok=range(i)), stack(st, name="waiting values"), note=f"`{t}` is a number. It waits until an operator asks for it.", ask=("The next token is `-`. What gets pushed?", ["9 - 2 = 7", "2 - 9 = -7"]) if i == 1 else None)
show(16, array(tokens, name="tape", ok=range(len(tokens))), stack(st, name="waiting values"), note=f"One value is left, {st[0]}. That's the result of the whole tape.")
