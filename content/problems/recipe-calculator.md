---
title: The recipe formula
pattern: Stack
level: 3
core: yes
lesson: dsa/stack
sig: calc(s:str)->int
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(1)
limits: up to 60,000 characters; brackets nest at most 500 deep; every value fits in 32 bits; never divides by zero
---
A bakery writes ingredient amounts as formulas such as `2*(150+25)/3`, using whole numbers, `+ - * /`, round brackets and spaces. The usual rules apply: brackets first, then `*` and `/`, then `+` and `-`, equal priority from left to right. Division drops the fraction, rounding towards zero, at the moment it's done. A minus sign always stands between two values. Return the formula's value. A formula that's empty or only spaces is 0.
== cases
"2+3*4" => 14
"(2+3)*4" => 20
"10 - 4 - 3" => 3
"" => 0
"7/2*2" => 6
"1-(8-3*5)/2" => 4
"12*(3+(4-2)*5)" => 156
"100/10/5" => 2
"2-3*4" => -10
"((6))" => 6
"   " => 0
"20-(2+3)*(9-7)+1" => 11
== notes
The multiplication happens first: 2 + 12.
The bracket is worked out before multiplying.
Equal priority goes left to right: 6 - 3.
== hint
In `2 + 3 * 4`, when you've read `2 + 3`, is it safe to add them?
== hint
No. A number after `+` or `-` can still be claimed by a `*` or `/`. Keep the finished sum apart from the **term** that's still growing.
== hint
Remember the operator before each number: `+` or `-` moves the old term into the total and starts a new term, `*` or `/` changes the term. At `(` push the total, the term and the operator, and at `)` hand the bracket's value back as a number.
== solution
def calc(s):
    saved = []
    total, term, op, num = 0, 0, "+", 0
    for c in s + "+":
        if c.isdigit():
            num = num * 10 + int(c)
        elif c == "(":
            saved.append((total, term, op))
            total, term, op = 0, 0, "+"
        elif c != " ":
            if op == "+":
                total, term = total + term, num
            elif op == "-":
                total, term = total + term, -num
            elif op == "*":
                term *= num
            else:
                term = int(term / num)
            if c == ")":
                num = total + term
                total, term, op = saved.pop()
            else:
                op = c
                num = 0
    return total + term
== brute
def calc(s):
    import ast
    if not s.strip(): return 0
    def value(n):
        if isinstance(n, ast.Constant): return n.value
        a, b = value(n.left), value(n.right)
        if isinstance(n.op, ast.Add): return a + b
        if isinstance(n.op, ast.Sub): return a - b
        if isinstance(n.op, ast.Mult): return a * b
        q = abs(a) // abs(b)
        return q if (a < 0) == (b < 0) else -q
    return value(ast.parse(s.strip(), mode="eval").body)
== gen
def gen(rng, n):
    gap = lambda: " " if rng.random() < 0.15 else ""
    def value(d): return "(" + expr(d - 1) + ")" if d and rng.random() < 0.35 else str(rng.choice([0, 1, 2, 3, 7, 9, 12, 25]))
    def expr(d):
        s = value(d)
        for _ in range(rng.randint(0, 3)):
            op = rng.choice("+-*/")
            s += gap() + op + gap() + (str(rng.randint(2, 4)) if op == "/" else value(d))
        return s
    return [gap() + expr(min(n, 3)) + gap()]
def big(rng): return ["+".join(str(rng.randint(1, 9)) for _ in range(20000)) + "-(2*3-8)/2"]
== slow
def calc(s):
    import re
    t = re.findall(r"\d+|\S", s)
    def flat(p):
        while len(p) > 1:
            i = next((i for i, x in enumerate(p) if x in ("*", "/")), None)
            if i is None: i = next(i for i, x in enumerate(p) if x in ("+", "-"))
            a, b = int(p[i - 1]), int(p[i + 1])
            p[i - 1:i + 2] = [a + b if p[i] == "+" else a - b if p[i] == "-" else a * b if p[i] == "*" else int(a / b)]
        return int(p[0]) if p else 0
    while ")" in t:
        r = t.index(")"); l = max(i for i in range(r) if t[i] == "(")
        t[l:r + 1] = [flat(t[l + 1:r])]
    return flat(t)
== approach
By hand you find the operation that goes first, do it, rewrite the formula and look again. Each round searches the formula from the start, so a long formula costs O(n²).

One pass is enough if you know what can't be added yet. A formula is a sum of **terms**, and a term is numbers joined by `*` and `/`. Reading left to right, everything before the current term is final. The current term can still grow.

So keep `total` (finished terms), `term` (the growing one) and `op` (the operator before the number being read). When the number ends:

1. `+` or `-`: the old term is finished. Add it to `total` and start a new term, `num` or `-num`.
2. `*` or `/`: apply it to `term`.

A bracket is a whole formula that will act as one number. At `(`, push `total`, `term` and `op`, and start fresh. At `)`, `total + term` is the number: pop the outer state and carry on as if you'd read it.

A `+` added at the end makes the last number get applied.

Every character is handled once: O(n) time. The stack grows with the nesting, at most O(n) space.
== pitfalls
Applying each operator as soon as you read its number. `2+3*4` becomes 20.
Using `//` for division. `1-(8-3*5)/2` needs -7 / 2 = -3, and `//` gives -4.
Never applying the last number, so `"2+3*4"` loses the 4.
Clearing the number at a space or forgetting that numbers have several digits: `"12*3"` is 36.
== follow
How would you add a minus sign in front of a value, as in `-3 * (-2 + 1)`?
A `-` is a sign when it comes first, or right after `(` or another operator. Because a new level starts with `total = 0`, `term = 0` and `op = "+"`, a leading minus already works as subtraction from nothing. After `*` or `/` you'd keep a separate `sign` variable and multiply the next number or bracket value by it.
== draw
s = "2+3*(4-1)-8/3"
saved = []; total, term, op, num = 0, 0, "+", 0
def view(i):
    return [array(s + "+", name="formula", hi=i, ok=range(i)), stack([f"{a}, {b}, {o}" for a, b, o in saved], name="saved (total, term, op)"), vars(total=total, term=term, op=op, num=num)]
show(3, array(s + "+", name="formula"), vars(total=0, term=0, op="+", num=0), note="The extra `+` at the end is there so that the last number gets applied.")
for i, c in enumerate(s + "+"):
    if c.isdigit():
        num = num * 10 + int(c)
        continue
    if c == "(":
        saved.append((total, term, op)); total, term, op = 0, 0, "+"
        show([8, 9], *view(i), note="`(` starts a formula of its own. Put the outer total, term and operator aside and begin from zero.")
        continue
    was, n = op, num
    if op == "+": total, term, line, said = total + term, num, 12, f"The `+` before {n} means the old term is finished: it joins the total, and {n} starts a new term."
    elif op == "-": total, term, line, said = total + term, -num, 14, f"The `-` before {n} finishes the old term. The new term is -{n}, so later `*` or `/` act on it with its sign."
    elif op == "*": term, line, said = term * num, 16, f"The `*` before {n} belongs to the current term, so the term becomes {term * num}. The total doesn't move."
    else: said = f"{term} / {num} drops its fraction towards zero and becomes {int(term / num)}."; term, line = int(term / num), 18
    if c == ")":
        num = total + term; value = num; total, term, op = saved.pop()
        show([20, 21], *view(i), note=said + f" Then `)` closes the bracket. Its value {value} becomes `num`, and the outer state comes back.")
    else:
        op, num = c, 0
        show([line, 23], *view(i), note=said + f" Now remember `{c}` for the next number.", ask=("The next number is 3, followed by `*`. Can 3 be added to 2 now?", ["no, the * claims it first", "yes, 2 + 3 = 5"]) if i == 1 else None)
show(25, vars(total=total, term=term), note=f"The last term joins the total: {total} + ({term}) = {total + term}.")
