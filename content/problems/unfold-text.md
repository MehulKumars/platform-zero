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
limits: the result has at most 10,000 letters; at most 30 levels of brackets; input is always valid
---
A knitting chart writes repeated stitches in short: `3[kp]` means `kpkpkp`. Repeats can sit inside other repeats, so `2[a3[b]]` is `abbbabbb`. Stitches are lowercase letters. Every `[` follows a repeat count of at least 1, which may have several digits, and digits appear nowhere else. Return the chart written out in full. An empty chart gives an empty string.
== cases
"2[a3[b]]c" => "abbbabbbc"
"10[x]" => "xxxxxxxxxx"
"plain" => "plain"
"" => ""
"ab2[c]d" => "abccd"
"2[x]3[y]" => "xxyyy"
"12[ab]" => "abababababababababababab"
"k2[2[p]k]" => "kppkppk"
== notes
`3[b]` is `bbb`, then `abbb` is written twice, and `c` follows.
The count is ten, not one followed by zero.
With no brackets there's nothing to unfold.
== hint
When you reach a `[`, you can't finish the repeat yet. What must you remember until its `]` arrives?
== hint
The text built so far outside the bracket, and the count. The bracket that opened last closes first, so keep these on a stack.
== hint
Keep `text` and `times`. At `[` push both and start fresh. At `]` pop them and set `text` to the old text plus the current text repeated.
== solution
def unfold(s):
    stack = []
    text, times = [], 0
    for c in s:
        if c.isdigit():
            times = times * 10 + int(c)
        elif c == "[":
            stack.append((text, times))
            text, times = [], 0
        elif c == "]":
            before, n = stack.pop()
            before += text * n
            text = before
        else:
            text.append(c)
    return "".join(text)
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
The first idea is to find an innermost `n[letters]`, write it out inside the string, and repeat until no brackets are left. It's correct, but every round searches the whole string again and rebuilds it, including long stretches that were already written out.

Read the chart once instead. At a `[` you can't repeat anything yet, because you haven't seen what's inside. You have to set aside two things: the text built so far at this level, and the count in front of the bracket.

Inner brackets close before outer ones, so what you set aside last is needed first. That's a stack.

1. A digit: add it to the count (`times * 10 + digit`).
2. `[`: push `(text, times)`, then start an empty text for the inside.
3. `]`: pop the pair, and the new text is the old text plus the inside repeated.
4. A letter: append it.

At any moment `text` is the full unfolding of the current level so far, so at the end it's the whole chart. The code keeps it as a list of letters, so adding to it doesn't copy what's already there, and joins it at the end.

The letters produced make up the work, and each is copied at most once per level above it. With at most 30 levels, time and space are O(length of the result).
== pitfalls
Reading one digit as the whole count. `12[ab]` must repeat 12 times, not 2.
Forgetting to reset the count after `[`, so `2[2[p]k]` reads the inner count as 22.
Repeating the popped text too: `ab2[c]` is `abcc`, and `text * n` must cover only what was inside the bracket.
== follow
The result would be far too long to build. How do you find only its k-th letter?
First compute the unfolded length of every bracket instead of its text, which takes numbers rather than long strings. Then walk down from the outside: skip whole parts whose length is smaller than what's left of `k`, and when `k` falls inside a repeat, take `k` modulo the length of one copy and look inside. The work depends on the length of the chart and its depth, not on the length of the result.
== draw
s = "x2[a3[b]]c"
st = []; text, times = "", 0
def view(i):
    return [array(s, name="chart", hi=i, ok=range(i)), stack([f'"{b}" × {n}' for b, n in st], name="set aside"), vars(text='"' + text + '"', times=times)]
show(3, array(s, name="chart"), vars(text='""', times=0), note="`text` is what this level has produced so far, `times` is a count being read.")
for i, c in enumerate(s):
    if c.isdigit():
        times = times * 10 + int(c)
        show(6, *view(i), note=f"`{c}` is part of a count. Digits are added on the right, so `12` would read as twelve.")
    elif c == "[":
        st.append((text, times)); was = (text, times); text, times = "", 0
        show([8, 9], *view(i), note=f'`[` opens a repeat. Put away "{was[0]}" and the count {was[1]}, and start the inside with empty text.')
    elif c == "]":
        before, n = st.pop(); inside = text; text = before + text * n
        show(12, *view(i), note=f'`]` closes the newest repeat: "{before}" + "{inside}" written {n} times = "{text}".', ask=("The stack's top is \"a\" × 3 and the inside is \"b\". What is `text` now?", ["abbb", "ababab"]) if n == 3 else None)
    else:
        text += c
        show(14, *view(i), note=f"`{c}` is a stitch, so it joins the text of the current level.")
show(15, array(s, name="chart", ok=range(len(s))), vars(text='"' + text + '"'), note="The stack is empty and `text` holds the whole chart written out.")
