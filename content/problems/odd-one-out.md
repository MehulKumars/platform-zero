---
title: The single sock
pattern: Bits
level: 1
core: yes
lesson: dsa/bits
sig: single(xs:int[])->int
time: O(n)
space: O(1)
decoys: O(n log n), O(n²), O(log n)
limits: 1 to 40,001 numbers, which may be negative
---
A laundry gives every pair of socks its own number, and both socks carry it. After a wash, the socks lie in a heap in any order, and exactly one has lost its partner. Given the numbers on all the socks, every number appears exactly twice except one, which appears once. Return that number without using memory that grows with the list. There is always at least one sock.
== cases
[4, 1, 2, 1, 2] => 4
[7] => 7
[-3, 0, 0] => -3
[5, 9, 5]
[2, -2, 2]
== notes
1 and 2 come in pairs, so 4 is left.
The only sock is the single one.
The two zeros pair up.
== hint
If you crossed each pair off the moment you saw its second sock, what would be left? Does the order of the socks change that?
== hint
XOR is an operation where equal numbers cancel: `x ^ x` is 0 and `x ^ 0` is `x`. The order of the numbers doesn't matter.
== hint
Keep one number, start it at 0, and XOR every sock into it.
== solution
def single(xs):
    out = 0
    for x in xs:
        out ^= x
    return out
== brute
def single(xs): return next(x for x in xs if xs.count(x) == 1)
== gen
def gen(rng, n):
    v = rng.sample(range(-20, 20), n); xs = v + v[1:]; rng.shuffle(xs); return [xs]
def big(rng):
    xs = [k for k in range(20000) for _ in range(2)]; rng.shuffle(xs); xs.append(-1); return [xs]
== slow
def single(xs):
    for x in xs:
        seen = 0
        for y in xs:
            if y == x:
                seen += 1
        if seen == 1:
            return x
== wrong
def single(xs):
    out = 0
    for x in xs:
        out = abs(out - x)
    return out
== approach
Counting how often each number occurs by scanning the list once per number is O(n²). A dictionary or set makes it O(n), but it may have to remember half the socks before their partners turn up.

You don't need to know which socks are waiting. You need an operation in which the second copy undoes the first. XOR compares two numbers bit by bit: a result bit is 1 where the two bits differ. So:

- `x ^ x = 0`, because no bit differs.
- `x ^ 0 = x`.
- The order and grouping of a chain of XORs don't change the result.

Think of one bit position. The result there is 1 when an odd number of the values have a 1 there. Each pair adds two or none, so pairs never change whether the count is odd. Only the single sock does, in exactly the positions where it has a 1. The result is that number.

So start at 0 and XOR in every value. It's one pass, O(n) time, and one stored number, O(1) space. Python treats negative numbers as if their sign bit repeats for ever, so they cancel in pairs too.
== pitfalls
Using a set, adding on the first sight and removing on the second. It gives the right answer but holds up to half the list, which the statement rules out.
== pitfalls
Sorting and comparing neighbours in steps of two, then forgetting the case where the single one is last, as in `[1, 1, 9]`. It also costs O(n log n).
== pitfalls
Using subtraction to cancel. You would have to add the first copy of a number and subtract the second, which means remembering which numbers you've seen.
== follow
Two different socks have lost their partners.
XOR everything, which leaves `a ^ b` for the two single numbers. It isn't zero, so pick any bit that is 1 in it: `a` and `b` differ there. XOR separately the numbers with that bit and those without it, and each group gives one answer. It's still O(n) time and O(1) space.
== draw
xs = [4, 1, 2, 1, 2]; out_ = 0
def bits(v): return format(v, "03b")
show(2, array(xs), vars(out=out_, out_bits=bits(out_)), note="The running value starts at 0, which changes nothing when XORed with a number.")
for i, x in enumerate(xs):
    before = out_; out_ ^= x
    ask = None
    if i == 3: ask = ("out is 111 and the next sock is 1, written 001. What is out now?", ["110", "111", "001"])
    note = f"`{bits(before)} ^ {bits(x)} = {bits(out_)}`. Every bit where the sock has a 1 flips."
    if xs[:i + 1].count(x) == 2: note += f" This is the second {x}, so it flips back what the first one flipped."
    show(4, array(xs, i=i), vars(out=out_, out_bits=bits(out_)), note=note, ask=ask)
show(5, array(xs, ok=0, dim=range(1, 5)), vars(out=out_), note=f"Each bit flipped twice for every pair and once for the single sock, so {out_} is left.")
