---
title: Everyone else's product
pattern: Prefix sums
level: 2
core: yes
lesson: dsa/prefix-sums
sig: others(xs:int[])->int[]
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 2 to 20,000 numbers; the product of any group of them fits in 32 bits; don't use division
---
Machines stand in a line, and each multiplies whatever passes through it by its own factor. A factor can be zero or negative. To plan repairs, you want to know for every machine what the line would do without it: the product of all the **other** factors. Return these products in the machines' order. Don't use division. (Space is counted without the returned list.)
== cases
[2, 3, 4] => [12, 8, 6]
[0, 5, 2] => [10, 0, 0]
[0, 0, 7] => [0, 0, 0]
[-1, 1] => [1, -1]
[5, 5] => [5, 5]
[-2, -3, 1, -1] => [3, 2, -6, 6]
== notes
Without the first machine the line does 3 × 4 = 12, and so on.
Only the machine with factor 0 can be left out to get something other than 0.
With two zeros, leaving out one machine still leaves a zero behind.
== hint
For one machine, "all the others" come in two groups. Where do they stand?
== hint
The answer is (product of everything to the left) × (product of everything to the right), and the left product for one machine is one multiplication away from the left product for the next.
== hint
Walk left to right carrying a running product and write it down before multiplying in the current factor. Then walk back with a second running product and multiply it in.
== solution
def others(xs):
    out = [1] * len(xs)
    left = 1
    for i in range(len(xs)):
        out[i] = left
        left *= xs[i]
    right = 1
    for i in range(len(xs) - 1, -1, -1):
        out[i] *= right
        right *= xs[i]
    return out
== brute
def others(xs):
    out = []
    for i in range(len(xs)):
        p = 1
        for j, x in enumerate(xs):
            if j != i: p *= x
        out.append(p)
    return out
== gen
def gen(rng, n): return [[rng.randint(-3, 3) for _ in range(n + 1)]]
def big(rng):
    xs = [rng.choice([1, -1]) for _ in range(20000)]
    for i in rng.sample(range(20000), 25): xs[i] = 2
    return [xs]
== slow
def others(xs):
    out = []
    for i in range(len(xs)):
        p = 1
        for j in range(len(xs)):
            if j != i: p *= xs[j]
        out.append(p)
    return out
== approach
The first idea is to take each machine in turn and multiply all the others. That's n multiplications for each of n machines, and most of them are repeats: the answers for machines 7 and 8 both multiply the factors of machines 1 to 6 from scratch.

Split "all the others" at the machine itself. Everything left of it has one product, everything right of it another, and the two groups hold every other machine exactly once. So the answer is left × right.

The left products grow one factor at a time: the left product of machine `i + 1` is the left product of machine `i` times `xs[i]`. One pass gets all of them.

1. Walk forward with `left = 1`. Write `left` into the answer, then multiply `xs[i]` into `left`.
2. Walk backward with `right = 1`. Multiply `right` into the answer, then multiply `xs[i]` into `right`.

Writing before multiplying is what keeps a machine's own factor out. An empty side has product 1, which changes nothing.

Two passes take O(n) time. The left products live in the returned list, so apart from it you hold two numbers: O(1) space.
== pitfalls
Multiplying everything and dividing by each factor breaks on zero: `[0, 5, 2]` would compute 0 / 0 for the first machine.
Multiplying `xs[i]` into the running product before writing it includes the machine itself: `[2, 3, 4]` gives 48 in the first place instead of 12.
Starting a running product at 0 makes every answer 0. An empty side counts as 1.
== follow
You're asked many times for the sum of the factors between two positions. What do you store?
Store running totals once: `total[i]` is the sum of the first `i` numbers. The sum from position `a` to position `b` is then `total[b + 1] - total[a]`, one subtraction per question. It's the same idea of reusing what's on the left, and it works because addition can be undone by subtraction, while multiplication can't safely be undone when zeros are present.
== draw
xs = [2, 3, 1, 4, 5]; out_ = [1] * len(xs); left = 1
show(2, array(xs, name="factors"), array(out_, name="answer"), vars(left=left), note="The answer list starts as all ones. `left` is the product of everything before the current machine, and before the first one there's nothing, so 1.")
for i, x in enumerate(xs):
    out_[i] = left
    show(6, array(xs, name="factors", hi=i, ok=range(i)), array(out_, name="answer", hi=i), vars(left=left), note=f"Machine {i}: everything to its left multiplies to {left}. Write that down **before** taking in its own factor {x}.", ask=("What will `left` be for the next machine?", [str(left * x), str(left + x)]) if i == 1 else None)
    left *= x
right = 1
for i in range(len(xs) - 1, -1, -1):
    before = out_[i]; out_[i] *= right
    show(10, array(xs, name="factors", hi=i, ok=range(i + 1, len(xs))), array(out_, name="answer", hi=i), vars(right=right), note=f"Coming back: left part {before} times right part {right} gives {out_[i]}. Then {xs[i]} joins `right` for the machines further left.")
    right *= xs[i]
show(12, array(out_, name="answer", ok=range(len(xs))), note="Each entry combines both sides and skips its own factor. No division, two passes.")
