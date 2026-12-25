---
title: Two gloves without partners
pattern: Bits
level: 2
core: yes
lesson: dsa/bits
sig: lonely(codes:int[])->int[]
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 2 to 40,000 codes; each code is from 0 to 1,000,000,000
---
A cloakroom keeps a box of gloves. Each glove has a number sewn inside, and both gloves of a pair carry the same number. After a busy night, every number in the box appears exactly twice, except two different numbers that appear once each.

Return those two numbers, smaller one first. The box always holds exactly two such gloves, so it's never empty. Can you do it with only a few extra variables?
== cases
[5, 9, 5, 3, 7, 3] => [7, 9]
[8, 2] => [2, 8]
[0, 6, 4, 6] => [0, 4]
[12, 1, 12, 1, 1000000000, 999999999] => [999999999, 1000000000]
[1, 2, 3, 2, 1, 7] => [3, 7]
== notes
5 and 3 each have a partner. 9 and 7 don't, and 7 is smaller.
Only two gloves, so both are alone.
The two 6s are a pair. 0 is a normal number and comes first.
== hint
What happens to a number when you combine it with itself using XOR? So what is left after XOR-ing the whole box?
== hint
The total is `a ^ b` for the two lonely numbers. It isn't zero, so some bit is 1 in exactly one of `a` and `b`.
== hint
Pick one such bit. XOR together only the numbers that have it: that gives one lonely number. XOR it with the total to get the other.
== solution
def lonely(codes):
    both = 0
    for code in codes:
        both ^= code
    bit = both & -both
    first = 0
    for code in codes:
        if code & bit:
            first ^= code
    return sorted([first, both ^ first])
== brute
def lonely(codes):
    count = {}
    for code in codes:
        count[code] = count.get(code, 0) + 1
    return sorted(code for code, times in count.items() if times == 1)
== gen
def gen(rng, n):
    picks = rng.sample(range(0, 40), n + 1) if rng.random() < 0.7 else rng.sample(range(0, 1000000001), n + 1)
    codes = picks[:2] + picks[2:] * 2; rng.shuffle(codes); return [codes]
def big(rng):
    picks = rng.sample(range(1000, 1000000000), 20001)
    codes = picks[:2] + picks[2:] * 2; rng.shuffle(codes); return [codes]
== slow
def lonely(codes):
    found = []
    for i in range(len(codes)):
        alone = True
        for j in range(len(codes)):
            if i != j and codes[i] == codes[j]:
                alone = False
        if alone:
            found.append(codes[i])
    return sorted(found)
== wrong
def lonely(codes):
    both = 0
    for code in codes:
        both ^= code
    first = 0
    for code in codes:
        if code & 1:
            first ^= code
    return sorted([first, both ^ first])
== approach
Most people first count: for each number, how often does it appear? Comparing every glove with every other one reads the box once per glove. A dictionary of counts fixes the time, but it stores thousands of numbers that only end up cancelling.

XOR (`^`) can do the cancelling for you. It compares two numbers bit by bit and writes 1 where they differ. So `x ^ x = 0` and `x ^ 0 = x`, and the order doesn't matter. XOR the whole box and every pair disappears, leaving `both = a ^ b`.

That's one number holding two. To pull them apart, notice that `a` and `b` are different, so `both` has at least one 1 bit, and at that position `a` and `b` disagree. `both & -both` keeps the lowest such bit.

Now split the box by that bit:

1. `a` lands in one group and `b` in the other.
2. The two gloves of a pair have the same bits, so they land together.

Each group is now "pairs plus one lonely number". XOR one group to get `a`, then `both ^ a` is `b`.

Two walks over the box give O(n) time, and three numbers of memory give O(1) space.
== pitfalls
Splitting by odd and even only works when one lonely number is odd and the other even. In `[8, 2]` both are even, so one group is empty. Split by a bit where `both` has a 1.

Return them in order. The group with the chosen bit can hold the larger number: in `[8, 2]` the lowest differing bit belongs to 2, but in `[5, 9, 5, 3, 7, 3]` it isn't decided by size at all.

Don't test `code & bit == 1`. The result of `code & bit` is `bit` or 0, so for `[8, 2]`, where `bit` is 2, the test never succeeds.
== follow
Every number appears three times except one. How do you find it?
XOR no longer cancels triples. For each bit position, count how many numbers have a 1 there and take the count modulo 3: what remains is that bit of the lonely number. It's O(32 · n) time and O(1) space.
== draw
codes = [5, 9, 5, 3, 7, 3]
b = lambda x: format(x, "04b")
rows = [b(x) for x in codes]
both = 0
show(2, array(codes), vars(both=b(both)), note="Start with 0. XOR-ing a number into 0 gives the number itself.")
for i, code in enumerate(codes):
    both ^= code
    show(4, array(codes, hi=i, dim=range(i)), vars(code=b(code), both=b(both)), note=f"XOR in {code}. Every 1 bit of {code} flips that bit of `both`, so a second copy of a number flips the same bits back.")
bit = both & -both
show(5, vars(both=b(both), bit=b(bit)), note=f"All pairs have cancelled, so `both` is 7 XOR 9 = {both}. Keep its lowest 1 bit: the two lonely numbers differ there.", ask=("How many of the two lonely numbers have this bit set?", ["exactly one", "both of them", "neither"]))
first = 0
for i, code in enumerate(codes):
    if code & bit: first ^= code
    show(9 if code & bit else 8, array(codes, hi=i, ok=[j for j, c in enumerate(codes) if c & bit and j < i], dim=[j for j, c in enumerate(codes) if not c & bit and j < i]), vars(code=b(code), bit=b(bit), first=first), note=f"{code} has the bit, so XOR it into `first`." if code & bit else f"{code} doesn't have the bit, so it belongs to the other group. Skip it.")
show(10, array(codes, ok=[1, 4]), vars(first=first, other=both ^ first), note=f"The pairs in this group cancelled and left {first}. `both ^ first` removes it from the total and leaves {both ^ first}. Return them in order.")
