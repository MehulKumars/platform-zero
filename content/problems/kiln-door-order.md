---
title: The kiln log
pattern: Stack
level: 1
core: yes
lesson: dsa/stack
sig: balanced(log:str)->bool
time: O(n)
space: O(n)
decoys: O(n²), O(1), O(n log n)
limits: up to 100,000 marks, only ( ) [ ] { }
---
A pottery kiln has three kinds of hatch, and its log records each opening and closing: `(` `)` for the firebox, `[` `]` for the flue and `{` `}` for the loading door. Hatches must be closed in the reverse order of opening, so a closing mark has to match the **most recently opened** hatch that's still open. Return `true` if every closing mark obeys this and nothing is left open at the end. An empty log is `true`.
== cases
"([]{})" => true
"([)]" => false
"" => true
"((" => false
")(" => false
"]" => false
"{[()()]}" => true
"(]" => false
"()[" => false
== notes
Each closing mark matches the hatch opened last.
`)` arrives while the flue, opened after the firebox, is still open.
Nothing was opened, so nothing is wrong.
== hint
When a closing mark appears, which of the open hatches is it allowed to close?
== hint
Only the newest one. The hatch opened before it becomes the newest again once it's closed: last in, first out.
== hint
Keep a stack of opening marks. On a closing mark, check that the stack isn't empty and its top is the matching opener. At the end the stack must be empty.
== solution
def balanced(log):
    opener = {")": "(", "]": "[", "}": "{"}
    still_open = []
    for mark in log:
        if mark in opener:
            if not still_open or still_open.pop() != opener[mark]:
                return False
        else:
            still_open.append(mark)
    return not still_open
== brute
def balanced(log):
    while True:
        shorter = log.replace("()", "").replace("[]", "").replace("{}", "")
        if shorter == log: return log == ""
        log = shorter
== gen
def gen(rng, n):
    def good(d): return "".join(a + (good(d - 1) if d else "") + b for a, b in (rng.choice(["()", "[]", "{}"]) for _ in range(rng.randint(0, 2))))
    s = list(good(3))
    if s and rng.random() < 0.5:
        i = rng.randrange(len(s))
        if rng.random() < 0.5: s[i] = rng.choice("()[]{}")
        else: del s[i]
    return ["".join(s)]
def big(rng): return ["(" * 50000 + ")" * 50000]
== slow
def balanced(log):
    while True:
        shorter = log.replace("()", "").replace("[]", "").replace("{}", "")
        if shorter == log: return log == ""
        log = shorter
== wrong
def balanced(log):
    return all(log.count(a) == log.count(b) for a, b in ("()", "[]", "{}"))
== approach
A common first try is to delete every adjacent pair such as `()` and repeat until nothing changes. It's correct, but each round reads the whole log again, and in `((((...))))` a round removes only one pair. That's O(n²).

Watch what that method finds: a closing mark and the opener that's still waiting nearest to it. You can find it the moment the closing mark arrives if you remember the waiting openers in order.

The rule says a closing mark must match the newest open hatch. When that hatch closes, the one opened before it becomes the newest. So the openers are used in the reverse order of arrival, which is what a stack does.

1. An opening mark goes on the stack.
2. A closing mark takes the top off. If the stack is empty or the top is a different kind, the log is wrong.
3. After the last mark, the stack must be empty. Anything left is a hatch still open.

You can return `false` at the first bad mark, because no later mark can undo it.

Each mark is pushed or popped once, so the time is O(n). A log of only openers puts all n on the stack: O(n) space.
== pitfalls
Counting each kind separately. `([)]` and `)(` have equal counts and are both wrong.
Popping without checking for an empty stack. `]` crashes.
Returning `true` as soon as the loop ends. `((` has no bad closing mark, but two hatches are still open.
== follow
The log may be wrong. What's the smallest number of marks to delete so it becomes right, if there's only one kind of hatch?
Keep a count of open hatches. A `(` raises it. A `)` lowers it, or, if it's already 0, that `)` must be deleted. At the end, every hatch still counted needs its `(` deleted, so the answer is the number of deleted `)` plus the final count, in O(n) time and O(1) space.
== draw
log = "{[()]()}"
opener = {")": "(", "]": "[", "}": "{"}; open_ = []
show(3, array(log, name="log"), stack(open_, name="open (stack)"), note="Nothing is open yet. The stack will hold every hatch that still waits to be closed, newest on top.")
for i, m in enumerate(log):
    if m in opener:
        top = open_.pop()
        assert top == opener[m]
        show(6, array(log, name="log", hi=i, ok=range(i)), stack(open_, name="open (stack)"), note=f"`{m}` closes. The top of the stack was `{top}`, the same kind, so that hatch is done and leaves.")
    else:
        open_.append(m)
        show(9, array(log, name="log", hi=i, ok=range(i)), stack(open_, name="open (stack)"), note=f"`{m}` opens a hatch. It's now the newest, so it has to close before anything under it.", ask=("The next mark is `)`. Which hatch must be on top for it to be allowed?", ["(", "["]) if i == 2 else None)
show(10, array(log, name="log", ok=range(len(log))), stack(open_, name="open (stack)"), note="The log has ended and the stack is empty, so every hatch was closed in order: `true`.")
