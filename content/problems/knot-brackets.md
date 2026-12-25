---
title: Nesting the clamps
pattern: Backtracking
level: 2
core: no
lesson: dsa/backtracking
sig: nestings(n:int)->str[]
cmp: set
time: O(Catalan(n) · n)
space: O(n)
decoys: O(2ⁿ), O(n!), O(n²)
limits: 0 ≤ n ≤ 8
---
A joiner glues a frame using `n` identical pairs of clamps. Write `(` when she tightens a clamp and `)` when she releases one. A release always frees the clamp tightened most recently, so there must be one still on. By the end all `n` have been put on and taken off.

Return every possible record as a string of 2n characters, each once, in any order. For `n = 0` the only record is the empty string.

(Space is counted without the output.)
== cases
2 => ["(())", "()()"]
1 => ["()"]
0 => [""]
3
4
== notes
Either the second clamp goes on inside the first, or after it is off.
One clamp goes on and comes off.
No clamps leave an empty record, and that is still one record.
== hint
Halfway through a record, what has to be true for the next character to be allowed to be `)`?
== hint
A half-written record can be finished exactly when it has no more than n of `(` and never more `)` than `(`. So you can refuse a bad character the moment you'd write it.
== hint
Keep two counts: clamps tightened so far and clamps released so far. They tell you which of the two characters may come next.
== solution
def nestings(n):
    out = []
    chosen = []

    def go(opened, closed):
        if closed == n:
            out.append("".join(chosen))
            return
        if opened < n:
            chosen.append("(")
            go(opened + 1, closed)
            chosen.pop()
        if closed < opened:
            chosen.append(")")
            go(opened, closed + 1)
            chosen.pop()

    go(0, 0)
    return out
== brute
def nestings(n):
    from itertools import product
    def fine(s):
        while "()" in s:
            s = s.replace("()", "")
        return s == ""
    return [s for s in ("".join(p) for p in product("()", repeat=2 * n)) if fine(s)]
== gen
def gen(rng, n): return [rng.randint(0, 6)]
== approach
The first idea is to write every string of 2n brackets and keep the valid ones. For n = 8 that's 65,536 strings for 1,430 answers. Most of them are lost early: everything starting with `)` is wrong, yet all 32,768 such strings get written out and checked one by one.

So check while writing. A record goes wrong only in two ways: more than n clamps go on, or a release happens when nothing is on. Both are visible at the moment you add the character.

1. Keep `opened` and `closed`.
2. Add `(` if `opened < n`.
3. Add `)` if `closed < opened`.
4. When `closed` reaches n, save the string.

Why is no time wasted on dead ends? Any half-written record that obeys both rules can be finished: add the missing `(`, then release everything. So every branch ends in an answer. And every valid record obeys the rules at each step, so none is cut off.

The number of answers is the Catalan number of n (1, 1, 2, 5, 14, 42 and so on). Each takes 2n characters and at most 2n calls to reach, which gives O(Catalan(n) · n). The list and the waiting calls never exceed 2n: O(n).
== pitfalls
- Allowing `)` while `closed < n`. For `n = 1` `closed` reaches 1 without any clamp going on, and `")"` is returned too.
- Only checking that the two totals are equal. `"())("` has two of each and is still impossible.
- Writing `elif` for the second branch. After `(` both characters are often possible, and `n = 2` loses `"()()"`.
- Returning `[]` for `n = 0`. The answer is `[""]`.
== follow
Now there are also rubber bands `[` `]`, and each release must match the most recently applied thing. How do you change the search?
Counts aren't enough, because you need to know what's on top. Keep a stack of what is currently applied, allow an opener while its supply lasts, and allow only the closer that matches the top of the stack. Push and undo the stack along with the string.
== draw
n = 3
done, chosen = [], []
def pic(o, c): return (array(chosen + ["·"] * (6 - len(chosen)), name="record", hi=len(chosen) - 1 if chosen else None, index=False), vars(opened=o, closed=c), stack(done, "saved"))
show(19, *pic(0, 0), note="Three pairs of clamps, so six characters. Only `(` is possible first, since nothing can be released yet.")
def go(opened, closed):
    if closed == n:
        done.append("".join(chosen))
        show(7, *pic(opened, closed), note=f"All three clamps are released, so `{done[-1]}` is complete.")
        return
    if 0 < len(chosen) <= 3:
        s = "".join(chosen)
        can = "Both characters are allowed next." if opened < n and closed < opened else ("All three are on, so only `)` can follow." if opened == n else "Nothing is on, so only `(` can follow.")
        ask = ("After `((`, how many characters could come next?", ["two, either one", "one, only (", "one, only )"]) if s == "((" else None
        show(11 if chosen[-1] == "(" else 15, *pic(opened, closed), note=f"So far `{s}`." + ("" if ask else f" {can}"), ask=ask)
    if opened < n:
        chosen.append("(")
        go(opened + 1, closed)
        chosen.pop()
    if closed < opened:
        chosen.append(")")
        go(opened, closed + 1)
        chosen.pop()
go(0, 0)
show(20, *pic(0, 0), note="Five records, and no branch was a dead end.", ask=("How many of the five start with `()`?", ["two", "one", "three"]))
