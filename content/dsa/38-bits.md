---
title: Bit manipulation
goal: Store and combine yes/no facts in the binary digits of one integer.
min: 35
needs: dsa/big-o, dsa/hashing
---
@predict py Commit to a guess for each line
print(6 & 3, 6 | 3, 6 ^ 3)
print(1 << 3 - 1)
== options
2 7 5\n4
2 7 5\n7
9 9 3\n7
== output
2 7 5
4
== why
`&`, `|` and `^` work on the binary digits of a number, one column at a time. The second line is a trap: Python does `3 - 1` first and then shifts, so it means `1 << 2`.
@end

## A number is a row of switches

Inside the machine an integer is a row of **bits**, each 0 or 1. Bit 0 is the rightmost and is worth 1, bit 1 is worth 2, bit 2 is worth 4, and bit `i` is worth \( 2^i \). So 6 is `110`, which is 4 + 2, and `bin(6)` shows it as `'0b110'`.

Because every bit can be on or off by itself, one integer can record a yes or a no for many things. If bit 0 means cheese, bit 1 means olives and bit 2 means basil, then `0b101` is "cheese and basil".

@rule The six bit operators
| Written | Each result bit is 1 when | Example with 6 (`110`) and 3 (`011`) |
|---|---|---|
| `a & b` | both bits are 1 | `010`, which is 2 |
| `a \| b` | at least one is 1 | `111`, which is 7 |
| `a ^ b` (XOR) | exactly one is 1 | `101`, which is 5 |
| `~a` | every bit is flipped | `~6` is -7 |
| `a << n` | the bits move left `n` places, zeros come in | `6 << 1` is 12 |
| `a >> n` | the bits move right `n` places, the last `n` drop off | `6 >> 1` is 3 |

Order, from first to last: `**`, then `~` and a minus sign, then `* / // %`, then `+ -`, then `<< >>`, then `&`, then `^`, then `|`, then comparisons such as `==` and `<`.
@end

So `x & 1 == 0` means `(x & 1) == 0` in Python. In C it means `x & (1 == 0)`, so code copied between the two can change its meaning. When in doubt, add brackets.

## Test, set, clear

To talk about one bit, build a number with only that bit on: `1 << i`. Such a number is called a **mask**.

| You want | Write | Why it works |
|---|---|---|
| is bit `i` on? | `x >> i & 1` | move it to the right end, keep only that end |
| switch it on | `x \| 1 << i` | OR with 1 gives 1, OR with 0 changes nothing |
| switch it off | `x & ~(1 << i)` | the mask flipped is all ones except at `i` |
| flip it | `x ^ 1 << i` | XOR with 1 flips, XOR with 0 changes nothing |

@fill py Toppings: add basil (bit 2), remove cheese (bit 0), then ask about olives (bit 1)
== code
CHEESE, OLIVES, BASIL = 0, 1, 2
pizza = 0b011
pizza = pizza [[|]] 1 << BASIL
pizza = pizza [[&]] ~(1 << CHEESE)
print(bin(pizza), pizza >> OLIVES [[&]] 1)
== output
0b110 1
== why
OR switches a bit on whatever it was before. AND with the flipped mask keeps every bit except one. After shifting, `& 1` throws away all the other toppings.
@end

## Pairs cancel under XOR

A drawer holds socks, each marked with a number. Every number appears twice except one. Which?

Counting each sock against all the others costs O(n²). A dictionary of counts costs O(n) time and O(n) memory. To do with less memory, you'd need a way of combining numbers in which a pair **leaves nothing behind**, whatever came in between. Look at one column of bits: XOR gives 1 exactly when the number of ones seen in that column is odd.

@viz Five socks, three columns
The bottom row is the XOR of everything read so far.
== code
def single(socks):
    total = 0
    for x in socks:
        total ^= x
    return total
== draw
socks = [5, 3, 5, 6, 3]
total = 0
def pic(k, **kw):
    rows = [[x >> b & 1 for b in (2, 1, 0)] for x in socks[:k]] + [[total >> b & 1 for b in (2, 1, 0)]]
    return grid(rows, row_names=socks[:k] + ["XOR"], col_names=["4s", "2s", "1s"], **kw)
show(2, pic(0), vars(total=total), note="Nothing read yet, so every column holds an even number of ones: zero of them.")
for k, x in enumerate(socks, 1):
    before = total
    total ^= x
    extra = {}
    if k == 4:
        extra = {"ask": ("The last sock is 3, which is `011`. What will the bottom row be after it?", ["110, which is 6", "101, which is 5", "000"])}
    changed = [(k, c) for c, b in enumerate((2, 1, 0)) if x >> b & 1]
    show(4, pic(k, hi=changed), vars(total=total), note=f"Read {x}. It flips the total in each column where it has a 1: {before} ^ {x} is {total}.", **extra)
show(5, pic(5, ok=[(5, 0), (5, 1), (5, 2)]), vars(total=total), note=f"The two 5s flipped the same columns twice, and so did the two 3s. Only the flips made by {total} are left.")
@end

@rule XOR
1. `a ^ a` is 0.
2. `a ^ 0` is `a`.
3. Order and grouping don't matter, because each column only counts whether its ones are odd or even.
@end

That rule 3 is the proof. You may imagine every pair standing side by side, where each pair is 0, and what remains is `0 ^ single`.

@code py The single sock
Every number in `socks` appears exactly twice, except one that appears once. Return that one, keeping only a fixed number of variables.
== starter
def single(socks):
    total = 0
    return total
== solution
def single(socks):
    total = 0
    for x in socks:
        total ^= x
    return total
== tests
check("example", single([5, 3, 5, 6, 3]), 6)
check("only one sock", single([9]), 9)
check("the single one is 0", single([4, 0, 4]), 0)
check("negative numbers", single([-7, 2, 2]), -7)
check("long drawer", single(list(range(3000)) + [77777] + list(range(3000))), 77777)
== wrong
def single(socks):
    total = socks[0]
    for x in socks:
        total ^= x
    return total
== wrong
def single(socks):
    total = 0
    for x in set(socks):
        total ^= x
    return total
== hint
Start from the number that changes nothing under XOR.
== why
`set(socks)` throws away the second copy of each pair, so nothing cancels. The starting value must be 0, or the first sock gets counted twice.
@end

@quiz Which of these can you solve by XOR-ing all the items and nothing else?
+ One value appears once, every other value four times | Four is two pairs, so those values still cancel.
+ One value appears three times, every other value twice | Two of the three cancel and one is left over.
- The list holds 1 to n, and one value appears a second time | The other values appear once, so they don't cancel. XOR the numbers 1 to n in as well, and then they do.
- One value appears once, every other value three times | Three copies of `v` leave `v` behind, so you get a mixture.
@end

## The lowest bit that's on

Subtracting 1 from a number turns its lowest 1 into 0 and turns the zeros below it into ones. Bits higher up don't change.

@walk text Dropping the lowest one from 44
== step
| x = 101100
44 is 32 + 8 + 4. Its lowest 1 is bit 2.
== step
| x - 1 = 101011
43. Bit 2 became 0, the two zeros below it became ones, and bits 3 and 5 are as before.
== step
| ask: What is x & (x - 1) here? :: 101000 | 000011 | 101011
| x & (x - 1) = 101000
Above bit 2 the two numbers agree, so AND keeps those bits. At bit 2 and below they never both have a 1. The result is 40: the lowest 1 is gone.
== step
| x & -x = 000100
`-x` equals `~x + 1`. Flipping all bits and adding 1 leaves the lowest 1 where it was and makes every bit above it the opposite of `x`. AND therefore keeps that one bit alone, here 4.
@end

That gives a way to count the ones that loops once per **one**, not once per bit: drop the lowest one until nothing is left.

@viz Counting the ones in 44
== code
def count_ones(x):
    n = 0
    while x:
        x &= x - 1
        n += 1
    return n
== draw
x, n = 44, 0
row = lambda v: [v >> b & 1 for b in range(5, -1, -1)]
rows, names = [row(x)], ["44"]
show(2, grid(rows, row_names=names, col_names=[32, 16, 8, 4, 2, 1]), vars(x=x, n=n), note="Three columns hold a 1, so the loop should run three times.")
asked = False
while x:
    low = (x & -x).bit_length() - 1
    old = x
    x &= x - 1
    n += 1
    rows.append(row(x)); names.append(str(x))
    extra = {}
    if not asked and x:
        asked = True
        extra = {"ask": (f"Now x is {x}. What is it after the next round?", ["32", "39", "8"])}
    show(4, grid(rows, row_names=names, col_names=[32, 16, 8, 4, 2, 1], bad=[(len(rows) - 2, 5 - low)]), vars(x=x, n=n), note=f"`{old} & {old - 1}` removes the 1 worth {1 << low} and gives {x}.", **extra)
show(6, grid(rows, row_names=names, col_names=[32, 16, 8, 4, 2, 1]), vars(x=x, n=n), note="x is 0, so no ones remain. There were 3.")
@end

Python also has this built in: `(44).bit_count()` is 3 (added in Python 3.10).

Now suppose you want the count for **every** number from 0 to `n`. Counting each from scratch repeats work: the bits of `i` are the bits of `i >> 1` with one more bit on the right. Since `i >> 1` is smaller than `i`, its count is already in your table.

@viz Each count from an earlier one
== code
def ones_up_to(n):
    c = [0] * (n + 1)
    for i in range(1, n + 1):
        c[i] = c[i >> 1] + (i & 1)
    return c
== draw
n = 7
c = [0] * (n + 1)
shown = lambda i: [c[k] if k <= i else "" for k in range(n + 1)]
show(2, array(shown(0), name="c"), note="0 has no ones.")
for i in range(1, n + 1):
    c[i] = c[i >> 1] + (i & 1)
    extra = {}
    if i == 5:
        extra = {"ask": ("6 is `110`. Which earlier entry does c[6] use, and what is c[6]?", ["c[3], giving 2", "c[5], giving 3", "c[2], giving 2"])}
    show(4, array(shown(i), name="c", ok=i >> 1, hi=i), vars(i=f"{i} = {i:03b}", half=i >> 1, last_bit=i & 1), note=f"Without its last bit, {i} is {i >> 1}, which has {c[i >> 1]} ones. The last bit adds {i & 1}.", **extra)
@end

@code py Ones in every number
Return a list whose item `i` is the number of 1 bits in `i`, for `i` from 0 to `n`. Build each entry from an earlier one, without `bin` or `bit_count`.
== starter
def ones_up_to(n):
    c = [0] * (n + 1)
    return c
== solution
def ones_up_to(n):
    c = [0] * (n + 1)
    for i in range(1, n + 1):
        c[i] = c[i >> 1] + (i & 1)
    return c
== tests
check("up to 5", ones_up_to(5), [0, 1, 1, 2, 1, 2])
check("just zero", ones_up_to(0), [0])
check("matches counting each one", ones_up_to(600), [bin(i).count("1") for i in range(601)])
== wrong
def ones_up_to(n):
    c = [0] * (n + 1)
    for i in range(1, n + 1):
        c[i] = c[i >> 1] + 1
    return c
== wrong
def ones_up_to(n):
    c = [0] * (n + 1)
    for i in range(1, n + 1):
        c[i] = c[i - 1] + 1
    return c
== hint
How are the bits of 13 (`1101`) related to the bits of 6 (`110`)?
== why
Adding 1 every time forgets that even numbers end in 0. `c[i & (i - 1)] + 1` also works, since it drops one 1 to reach a smaller number.
@end

## Every subset is a number

With 3 items, each is in or out, so there are \( 2^3 = 8 \) choices. The numbers 0 to 7 are exactly the eight patterns of 3 bits. So looping over `range(1 << n)` visits every subset once, with bit `i` saying whether item `i` is in.

@viz All subsets of three fruits
== code
def subsets(items):
    out = []
    for mask in range(1 << len(items)):
        out.append([x for i, x in enumerate(items) if mask >> i & 1])
    return out
== draw
items = ["fig", "kiwi", "plum"]
for mask in range(8):
    chosen = [i for i in range(3) if mask >> i & 1]
    extra = {}
    if mask == 4:
        extra = {"ask": ("Which subset does mask 5, `101`, stand for?", ["fig and plum", "kiwi and plum", "fig and kiwi"])}
    show(4, array(items, ok=chosen, name="items (bit 0 is on the left)"), vars(mask=mask, bits=f"{mask:03b}", subset=[items[i] for i in chosen]), note=f"Mask {mask} has {len(chosen)} bit{'' if len(chosen) == 1 else 's'} on.", **extra)
@end

@code py List every subset
Return all subsets of `items`, ordered by mask from 0 upward. Keep the items of each subset in their original order.
== starter
def subsets(items):
    return []
== solution
def subsets(items):
    out = []
    for mask in range(1 << len(items)):
        out.append([x for i, x in enumerate(items) if mask >> i & 1])
    return out
== tests
check("two items", subsets(["a", "b"]), [[], ["a"], ["b"], ["a", "b"]])
check("no items", subsets([]), [[]])
check("five items give 32", len(subsets([1, 2, 3, 4, 5])), 32)
check("mask 5 of three", subsets(["x", "y", "z"])[5], ["x", "z"])
== wrong
def subsets(items):
    out = []
    for mask in range(1, 1 << len(items)):
        out.append([x for i, x in enumerate(items) if mask >> i & 1])
    return out
== wrong
def subsets(items):
    out = []
    for mask in range(1 << len(items)):
        out.append([x for i, x in enumerate(items) if mask & i])
    return out
== hint
Item `i` belongs to the subset when `mask >> i & 1` is 1.
== why
`mask & i` compares the mask with the bits of the position, which means nothing here. The mask for one position is `1 << i`.
@end

Sometimes you need only the subsets **of one mask**, such as every group you can form from the people who turned up. Start at `s = mask` and repeat `s = (s - 1) & mask`.

@viz The submasks of 1101
== code
s = mask
while True:
    print(s)
    if s == 0:
        break
    s = (s - 1) & mask
== draw
mask = 0b1101
s = mask
seen = []
while True:
    seen.append(f"{s:04b}")
    extra = {}
    if s == 0b1000:
        extra = {"ask": ("s is `1000`. What comes next?", ["0101", "0111", "0100"])}
    show(3, vars(mask=f"{mask:04b}", s=f"{s:04b}"), queue(seen, name="visited"), note=f"{s:04b} uses only bits that the mask has.", **extra)
    if s == 0:
        break
    s = (s - 1) & mask
@end

Why is none skipped? `s - 1` clears the lowest 1 of `s` and fills everything below it with ones. AND with the mask then keeps the higher bits of `s` and takes **all** the mask's bits below that point. That is the biggest submask smaller than `s`, so the loop walks down through every one of them.

## Two socks without a partner

Now two different values, `a` and `b`, appear once and the rest twice. XOR-ing everything gives `a ^ b`, which is a blend of the two. It isn't 0, since `a` and `b` differ, so it has a 1 somewhere. In that column `a` and `b` disagree.

Take the lowest such bit with `both & -both`, and split all the socks into two groups by it. Both copies of a pair go to the same group, and `a` and `b` go to different ones. Each group is now the one-sock problem.

@viz Splitting by a bit where they differ
== draw
socks = [4, 7, 2, 4, 2, 1]
both = 0
for x in socks:
    both ^= x
bit = both & -both
show(array(socks), vars(both=f"{both} = {both:03b}", bit=bit), note=f"XOR of everything is {both}: the pairs have gone, leaving a ^ b. Its lowest 1 is worth {bit}.", ask=(f"Which socks have the bit worth {bit} switched on?", ["the 7 and both 2s", "the 7 and the 1", "both 4s and the 7"]))
a = b = 0
for i, x in enumerate(socks):
    if x & bit:
        a ^= x
    else:
        b ^= x
    show(array(socks, hi=i, dim=range(i)), vars(group_with_bit=a, group_without=b), note=f"{x} = {x:03b} {'has' if x & bit else 'lacks'} that bit, so it is XOR-ed into the group {'with' if x & bit else 'without'} it.")
show(array(socks, ok=[i for i, x in enumerate(socks) if x in (a, b)]), vars(a=a, b=b), note=f"Each group's pairs cancelled, so the two singles are {a} and {b}.")
@end

@code py Two unpaired values
Every value in `socks` appears twice except two different ones. Return those two, smaller first, using a fixed number of variables.
== starter
def two_singles(socks):
    both = 0
    for x in socks:
        both ^= x
    return []
== solution
def two_singles(socks):
    both = 0
    for x in socks:
        both ^= x
    bit = both & -both
    a = b = 0
    for x in socks:
        if x & bit:
            a ^= x
        else:
            b ^= x
    return sorted([a, b])
== tests
check("example", two_singles([4, 7, 2, 4, 2, 1]), [1, 7])
check("just the two", two_singles([8, 3]), [3, 8])
check("one of them is 0", two_singles([5, 0, 5, 6]), [0, 6])
check("negative numbers", two_singles([-4, 9, 1, 1]), [-4, 9])
check("they differ only high up", two_singles([256, 0, 3, 3]), [0, 256])
== wrong
def two_singles(socks):
    a = b = 0
    for x in socks:
        if x & 1:
            a ^= x
        else:
            b ^= x
    return sorted([a, b])
== hint
`both` is `a ^ b`. What does a 1 in it tell you about `a` and `b`?
== why
Splitting by odd and even only works when `a` and `b` differ in the last bit. The split has to use a column where you **know** they differ.
@end

## Negative numbers and adding with bits

C and Java keep an integer in a fixed number of bits, often 32, and a result that doesn't fit wraps around or worse. A Python integer grows as far as it needs. Python treats a negative number as if it had endless ones to the left, so `~x` is always `-x - 1`.

@predict py Python's negative numbers
print(~5, -8 >> 1)
print(-1 & 0xFF)
print((-5).bit_count())
== options
-6 -4\n255\n2
-6 -4\n-1\n2
2 4\n255\n3
== output
-6 -4
255
2
== why
`~5` is `-5 - 1`. Shifting right divides by 2 and rounds down. `-1` is ones all the way, so `& 0xFF` keeps eight of them: 255. `bit_count` ignores the sign and counts the ones of 5.
@end

XOR is addition with the carries forgotten, and `(a & b) << 1` is exactly the forgotten carries. So `a + b` equals `(a ^ b) + ((a & b) << 1)`. Replace the pair `a, b` by those two numbers until the carry is 0.

@viz 13 + 7 without a plus sign
The sum of `a` and `b` is the same in every frame.
== code
def add(a, b):
    while b:
        a, b = a ^ b, (a & b) << 1
    return a
== draw
a, b = 13, 7
def pic():
    return grid([[v >> k & 1 for k in range(4, -1, -1)] for v in (a, b)], row_names=["a", "b"], col_names=[16, 8, 4, 2, 1])
asked = False
show(2, pic(), vars(a=a, b=b), note="a + b is 20, and it stays 20.", ask=("After one round, what are a and b?", ["a = 10, b = 10", "a = 20, b = 0", "a = 10, b = 5"]))
while b:
    a, b = a ^ b, (a & b) << 1
    show(3, pic(), vars(a=a, b=b), note=f"`a` is the column sums without carrying, `b` the carries moved one place left. Together they still make {a + b}.")
show(4, pic(), vars(a=a, b=b), note="No carries are left, so `a` is the whole sum. Carries only move left, which is why they run out.")
@end

With a negative number, Python's endless ones mean the carry can travel left forever. To imitate 32 bits, cut after every step with `& 0xFFFFFFFF`, and at the end read a result above `0x7FFFFFFF` as negative by subtracting `1 << 32`.

```py
def add32(a, b):
    a, b = a & 0xFFFFFFFF, b & 0xFFFFFFFF
    while b:
        a, b = a ^ b, (a & b) << 1 & 0xFFFFFFFF
    return a if a <= 0x7FFFFFFF else a - (1 << 32)
```

## The biggest XOR of two numbers

Among many numbers, which two give the largest `a ^ b`? Trying every pair is O(n²). Look at what makes a result large: a 1 in a high column beats anything below it, because \( 2^k \) is more than \( 1 + 2 + \dots + 2^{k-1} \). So for a fixed `x`, choose its partner one bit at a time from the top, asking for the **opposite** bit whenever some number still offers it.

To answer "does some number still offer it?", store the numbers in a **trie**: a tree where each step down is one bit, so numbers that start alike share a path.

@viz Looking for the best partner of 5
The numbers are 3, 10, 5 and 8, written with 4 bits.
== draw
nums = [3, 10, 5, 8]
words = sorted(format(n, "04b") for n in nums)
nodes = sorted({w[:i] for w in words for i in range(5)}, key=lambda p: (len(p), p))
def xpos(p):
    under = [i for i, w in enumerate(words) if w.startswith(p)]
    return sum(under) / len(under)
name = lambda p: p or "start"
at = {name(p): (xpos(p), len(p)) for p in nodes}
edges = [(name(p[:-1]), name(p)) for p in nodes if p]
x = format(5, "04b")
here, gained = "", ""
def pic(**kw):
    trail = [(name(here[:i]), name(here[:i + 1])) for i in range(len(here))]
    return graph(edges, nodes=[name(p) for p in nodes], at=at, path=trail, hi=name(here), directed=True, **kw)
show(pic(), vars(x=x, result=gained), note="x is 5, `0101`. Start at the top and try to make each result bit a 1.")
asked = False
for i, bit in enumerate(x):
    want = "1" if bit == "0" else "0"
    took = want if any(w.startswith(here + want) for w in words) else bit
    here += took
    gained += "1" if took != bit else "0"
    extra = {}
    if i == 1 and not asked:
        asked = True
        extra = {"ask": ("x's third bit is 0, so you want a 1 next. Is there a path with it?", ["yes, so the result gets a 1 there", "no, so the result gets a 0 there"])}
    show(pic(), vars(x=x, result=gained), note=f"x has {bit} here, so ask for {want}. " + (f"Some number offers it: the result bit is 1." if took == want else f"Nothing on this path offers it, so take {took}: the result bit is 0."), **extra)
show(pic(ok=name(here)), vars(partner=int(here, 2), result=int(gained, 2)), note=f"The path ends at {int(here, 2)}, and 5 ^ {int(here, 2)} is {int(gained, 2)}.")
@end

Each number costs one walk of as many steps as there are bits, say 30, so the whole search is O(30n).

@code py The strongest pair
Return the largest `a ^ b` over any two numbers in `nums` (they may be the same item). All are from 0 to \( 2^{30} - 1 \), and there can be 100,000 of them.
== starter
def max_xor(nums):
    root = {}   # each node is a dict: bit -> next node
    best = 0
    return best
== solution
def max_xor(nums):
    root = {}
    for x in nums:
        node = root
        for k in range(29, -1, -1):
            node = node.setdefault(x >> k & 1, {})
    best = 0
    for x in nums:
        node, value = root, 0
        for k in range(29, -1, -1):
            want = (x >> k & 1) ^ 1
            if want in node:
                node = node[want]
                value |= 1 << k
            else:
                node = node[want ^ 1]
        best = max(best, value)
    return best
== tests
check("example", max_xor([3, 10, 5, 8]), 15)
check("one number", max_xor([6]), 0)
check("the largest number is not in the best pair", max_xor([12, 10, 5]), 15)
check("high bits", max_xor([2**29, 1, 2]), 2**29 + 2)
class Counted(int):
    calls = 0
    def __xor__(self, other):
        Counted.calls += 1
        return int(self) ^ int(other)
    __rxor__ = __xor__
max_xor([Counted(i * 37 % 1000) for i in range(200)])
check("doesn't try every pair", Counted.calls <= 2000, True)
== wrong
def max_xor(nums):
    top = max(nums)
    return max(top ^ b for b in nums)
== wrong
def max_xor(nums):
    return max(a ^ b for a in nums for b in nums)
== hint
First put every number into the trie, highest bit first, 30 bits each, so that all paths have the same length.
== hint
For each `x`, walk down asking for `(x >> k & 1) ^ 1`. When it's there, add `1 << k` to the result.
== why
Choosing the opposite bit can't be a mistake: any partner that gives a 1 in this column beats every partner that gives a 0, whatever happens lower down. That is why the walk never needs to turn back.
@end

@why Why bits at all
A processor works on a whole word, commonly 64 bits, in one instruction. An AND of two such sets compares 64 yes/no facts at once, and the set fits in one integer that can be a dictionary key. The price is readability, and items must be numbered from 0. For a handful of named flags in ordinary code, a Python `set` is usually the clearer choice.
@end

@ask
? Do I need to read binary quickly?
No. Use `bin(x)` or `format(x, "08b")` while you learn. What matters is knowing what each operator does to one column.
? When should I think of bit masks in a problem?
When the limits say there are about 20 things or fewer and you need to remember which of them are used. \( 2^{20} \) is about a million.
? Is `x * 2` slower than `x << 1`?
Write what you mean. In Python the difference is too small to matter next to everything else the interpreter does.
@end

@card How do you test, set and clear bit i of x? :: <code>x &gt;&gt; i &amp; 1</code>, <code>x | 1 &lt;&lt; i</code>, <code>x &amp; ~(1 &lt;&lt; i)</code>.
@card What does x &amp; (x - 1) do, and why? :: Removes the lowest 1: subtracting 1 changes only that bit and the zeros below it.
@card Why does XOR-ing a list with pairs leave the single value? :: Each column just counts odd or even, so order is irrelevant and every pair flips it twice.
@card In Python, what does 1 &lt;&lt; i - 1 mean? :: <code>1 &lt;&lt; (i - 1)</code>: minus binds tighter than shifts.
