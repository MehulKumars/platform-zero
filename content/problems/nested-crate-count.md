---
title: Crates inside crates
pattern: Recursion
level: 1
core: yes
lesson: dsa/recursion
sig: total(s:str)->int
time: O(n)
space: O(depth)
decoys: O(n²), O(n log n), O(n · depth)
limits: up to 200,000 characters; at most 400 crates inside one another; each number is 0 to 1,000
---
A warehouse writes a crate's contents as text. A crate is `[`, then its entries separated by commas, then `]`. An entry is either a whole number, meaning that many loose items, or another crate. So `[3,[4,1],[],2]` is a crate holding 3 items, a crate with 4 and 1, an empty crate and 2 more items. Return the total number of items. The text is one valid crate with no spaces, and `[]` holds 0.
== cases
"[3,[4,1],[],2]" => 10
"[[[25]]]" => 25
"[]" => 0
"[10,200,3]"
"[[1,2],[3,[4,5]],6]"
"[0,[0],[[]],7]"
== notes
3 + 4 + 1 + 2.
Three crates deep, with 25 loose items in the innermost.
An empty crate holds nothing.
== hint
Suppose a friend could tell you the total of any crate inside this one. What would be left for you to do?
== hint
Counting an inner crate is the same job as counting the outer one, started at a later `[`. The call that counts it can also tell you where it ended.
== hint
Keep one reading position shared by all calls. Each call starts on a `[`, adds numbers and inner totals until its `]`, and leaves the position just after it.
== solution
def total(s):
    pos = 0
    def crate():
        nonlocal pos
        pos += 1
        items = 0
        while s[pos] != "]":
            if s[pos] == "[":
                items += crate()
            elif s[pos] == ",":
                pos += 1
            else:
                number = 0
                while s[pos].isdigit():
                    number = number * 10 + int(s[pos])
                    pos += 1
                items += number
        pos += 1
        return items
    return crate()
== brute
def total(s):
    import json
    def add(x):
        return x if isinstance(x, int) else sum(add(y) for y in x)
    return add(json.loads(s))
== gen
def gen(rng, n):
    def crate(depth):
        entries = []
        for _ in range(rng.randint(0, 3)):
            entries.append(crate(depth + 1) if depth < 4 and rng.random() < 0.4 else str(rng.choice([0, 1, 7, 10, 305, 1000])))
        return "[" + ",".join(entries) + "]"
    return [crate(0)]
def big(rng): return ["[" * 400 + "7," * 90000 + "7" + "]" * 400]
== slow
def total(s):
    if s[0] != "[":
        return int(s)
    items, depth, start = 0, 0, 1
    for i in range(1, len(s)):
        c = s[i]
        if c == "[":
            depth += 1
        elif c == "]" and depth:
            depth -= 1
        elif c in ",]" and not depth:
            if i > start:
                items += total(s[start:i])
            start = i + 1
    return items
== approach
The natural first solution splits the outer crate into its entries by counting brackets, then calls itself on the text of each inner crate. It gives the right answer, but the outer call reads an inner crate to find where it ends, and then the inner call reads the same characters again. With crates 400 deep, the innermost contents are read about 400 times, about O(n · depth).

The inner call walks to its closing bracket anyway. So don't search for the end first. Let the call that counts a crate also move a shared reading position past it, and the caller carries on from there.

1. A call starts on `[` and steps over it.
2. Until it sees `]`: on `[`, call itself and add what comes back. On a comma, step over it. On a digit, read all the digits and add the number.
3. Step over the `]` and return the total.

It's right because each call handles exactly one crate, from its `[` to its matching `]`. Every inner `]` is eaten by the inner call, so the first `]` a call sees itself is its own.

The position only moves forward, so each character is read once: O(n) time. The call stack holds one call per open crate: O(depth) space.
== pitfalls
- Adding digits one at a time. `[10,200,3]` gives 6 when the answer is 213.
- Ignoring brackets and summing every number with a pattern match works for the total, but it falls apart as soon as the rule depends on depth, and an interviewer will ask for that.
- Passing the position as an ordinary number argument without returning it. The caller then rereads the inner crate and `[[1,2]]` counts wrong.
- Not stepping over the final `]`. In `[[1],5]` the outer call takes the inner bracket for its own and returns 1.
== follow
Items in deeper crates are worth more: each number counts times the depth of its crate, with the outer crate at depth 1. How does the code change?
Give the call a `depth` argument, pass `depth + 1` to inner calls, and add `number * depth` instead of `number`. Time and space stay the same. `[1,[2]]` then gives 1 + 2 · 2 = 5.
== draw
s = "[3,[4,1],[],2]"
pos = 0
open_crates = []
def view():
    return [array(s, hi=pos if pos < len(s) else None, dim=range(pos), pos=pos if pos < len(s) else None), stack(open_crates, name="running total of each open crate")]
def crate():
    global pos
    open_crates.append(0)
    show(5, *view(), note=f"This `[` starts crate number {len(open_crates)} deep. A new call gets its own total, 0.")
    pos += 1
    while s[pos] != "]":
        if s[pos] == "[":
            got = crate()
            open_crates[-1] += got
            show(9, *view(), note=f"The inner call returned {got}, and `pos` is already past that crate. Add it here.", **({"ask": ("Where does this call go on reading?", ["right after the inner `]`", "at the inner `[` again", "at the start of the text"])} if got == 5 else {}))
        elif s[pos] == ",":
            pos += 1
        else:
            open_crates[-1] += int(s[pos])
            show(17, *view(), note=f"{s[pos]} loose items go into the innermost open crate.")
            pos += 1
    items = open_crates[-1]
    show(18, *view(), note=f"This `]` closes the innermost open crate. It returns {items}.")
    pos += 1
    open_crates.pop()
    return items
result = crate()
show(20, array(s, ok=range(len(s))), vars(total=result), note=f"The outer call returns {result}. Every character was read once.")
