---
title: Ones in every number
pattern: Bits
level: 1
core: yes
lesson: dsa/bits
sig: ones(n:int)->int[]
time: O(n)
space: O(1)
decoys: O(n log n), O(n²), O(log n)
limits: 0 ≤ n ≤ 5,000
---
A wall clock shows numbers in binary with a row of lamps: a lit lamp is a 1 and a dark lamp is a 0. To plan the battery, you want to know how many lamps are lit for every number from 0 up to `n`. Return a list of length `n + 1` whose entry `i` is the number of ones in the binary form of `i`. For `n = 0` that is `[0]`. Space is counted without the returned list.
== cases
5 => [0, 1, 1, 2, 1, 2]
0 => [0]
2 => [0, 1, 1]
8
1
== notes
In binary these are 0, 1, 10, 11, 100 and 101.
Zero has no lit lamps.
The numbers are 0, 1 and 10.
== hint
Write 5 (101) and 2 (10) one below the other. How are the two related?
== hint
Cutting off the last bit of `i` gives `i // 2`, a smaller number. Its count is short by the bit you cut off.
== hint
Fill the list from 0 upwards. Entry `i` is entry `i >> 1` plus `i & 1`.
== solution
def ones(n):
    out = [0] * (n + 1)
    for i in range(1, n + 1):
        out[i] = out[i >> 1] + (i & 1)
    return out
== brute
def ones(n): return [bin(i).count("1") for i in range(n + 1)]
== gen
def gen(rng, n): return [rng.randint(0, 40)]
def big(rng): return [5000]
== wrong
def ones(n):
    out = [0] * (n + 1)
    for i in range(1, n + 1):
        out[i] = out[i - 1] + 1 if i & 1 else out[i - 1]
    return out
== approach
The first way is to take each number on its own and count its bits, halving it until nothing is left. That's about log n steps per number, so O(n log n). It also repeats work: counting 13 (1101) walks through 110, 11 and 1, and you already counted 6 (110) a moment ago.

Look at what halving does in binary. It drops the last bit and leaves the others as they were. So the ones in `i` are the ones in `i // 2`, plus 1 if the dropped bit was a 1.

`i // 2` is smaller than `i`, so if you fill the list in increasing order, its entry is ready when you need it. Storing answers to smaller cases and building on them is called dynamic programming.

1. Entry 0 is 0.
2. For each `i` from 1 to `n`: take entry `i >> 1` (the same as `i // 2`) and add `i & 1` (the last bit).

Each entry costs one lookup and one addition, so O(n) time. Apart from the list you return, only the loop counter is stored, so O(1) space.
== pitfalls
Writing `out[i >> 1] + i & 1`. Python adds before it applies `&`, so for `i = 3` this gives `(1 + 3) & 1`, which is 0 and not 2. Put brackets round `i & 1`.
== pitfalls
Building on the previous number, adding 1 when `i` is odd. From 3 (11) to 4 (100) the count drops from 2 to 1, so `n = 5` comes out wrong.
== pitfalls
Making a list of length `n`. For `n = 2` you need three entries, for 0, 1 and 2.
== follow
Count the ones of one very large number, faster than looking at every bit.
`x & (x - 1)` removes the lowest 1 of `x`, because subtracting 1 turns that bit off and the zeros below it on. Repeat until `x` is 0 and count the rounds. The work depends on the number of ones, not on the number of bits.
== draw
n = 7; out_ = [0] * (n + 1)
def bits(v): return format(v, "b")
def row(**kw): return array(out_, name="out", **kw)
show(2, row(), note="Entry 0 is right already: zero has no ones.")
for i in range(1, n + 1):
    h = i >> 1; last = i & 1; out_[i] = out_[h] + last
    ask = None
    if i == 4: ask = ("4 is 100 in binary. Which earlier entry does it build on?", ["entry 2", "entry 3"])
    if i == 7: ask = ("7 is 111 and entry 3 holds 2. What goes in entry 7?", ["3", "2", "4"])
    show(4, row(i=i, hi=h, dim=range(i + 1, n + 1)), vars(number=bits(i), without_last=bits(h), last_bit=last), note=f"Dropping the last bit of {bits(i)} leaves {bits(h)}, which is {h}. Its count {out_[h]} plus the dropped {last} gives {out_[i]}.", ask=ask)
show(5, row(ok=range(n + 1)), note="Every entry took one lookup, because the smaller number it needed was already filled in.")
