---
title: Unfold the text
pattern: Stack
level: 2
core: no
lesson: dsa/stack
sig: unfold(s:str)->str
time: O(length of the result)
space: O(length of the result)
decoys: O(n), O(n²), O(log n)
limits: result has at most 10,000 letters; input is always valid
---
`3[ab]` stands for `ababab`, and these can be nested: `2[a3[b]]` is `abbbabbb`. Unfold the text.
== cases
"2[a3[b]]c" => "abbbabbbc"
"10[x]" => "xxxxxxxxxx"
"plain" => "plain"
== hint
At an opening bracket, what must you remember for later?
== hint
Push the text so far and the number. At the closing bracket, pop both and combine.
== solution
def unfold(s):
    stack = []
    text, times = "", 0
    for c in s:
        if c.isdigit():
            times = times * 10 + int(c)
        elif c == "[":
            stack.append((text, times))
            text, times = "", 0
        elif c == "]":
            before, n = stack.pop()
            text = before + text * n
        else:
            text += c
    return text
== brute
def unfold(s):
    import re
    while "[" in s: s = re.sub(r"(\d+)\[([a-z]*)\]", lambda m: m[2] * int(m[1]), s)
    return s
== gen
def gen(rng, n):
    def e(d): return "".join(rng.choice("abc") if d == 0 or rng.random() < 0.5 else f"{rng.choice([1, 2, 3, 11]) if d == 1 else rng.randint(1, 3)}[{e(d - 1)}]" for _ in range(rng.randint(1, 3)))
    return [e(min(n, 3))]
== approach
Brackets nest, so use a stack. Each level holds what came before it and how often it repeats.
== pitfalls
Numbers can have several digits, so build them up digit by digit.
== follow
What if the result is enormous and you only need its k-th letter?
Compute lengths instead of text, then walk backwards to find where position k comes from.
