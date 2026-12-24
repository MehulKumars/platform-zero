---
title: How many messages?
pattern: Dynamic programming
level: 2
core: yes
lesson: dsa/dynamic-programming
sig: messages(digits:str)->int
time: O(n)
space: O(1)
decoys: O(2ⁿ), O(n²), O(n log n)
limits: up to 40 digits
---
Letters were turned into numbers: A = 1 to Z = 26, written without spaces. In how many ways can the digits be read back? "12" could be AB or L.
== cases
"226" => 3
"06" => 0
"10" => 1
"2101"
== hint
How many letters can the last few digits form? One digit, or two.
== hint
`ways[i]` = `ways[i-1]` if the last digit isn't 0, plus `ways[i-2]` if the last two make 10 to 26.
== solution
def messages(digits):
    before, ways = 0, 1
    for i, d in enumerate(digits):
        now = ways if d != "0" else 0
        if i and "10" <= digits[i - 1:i + 1] <= "26":
            now += before
        before, ways = ways, now
    return ways
== brute
def messages(digits):
    if not digits: return 1
    return sum(messages(digits[k:]) for k in (1, 2) if len(digits) >= k and digits[0] != "0" and 1 <= int(digits[:k]) <= 26)
== gen
def gen(rng, n): return ["".join(rng.choice("01223679") for _ in range(n))]
== approach
Like climbing stairs one or two at a time, except that some steps are forbidden.
== pitfalls
Zeros: "0" alone means nothing, and "06" isn't 6. "30" can't be read at all.
== follow
Some digits are unreadable and shown as `*` (1 to 9).
Multiply by the number of possibilities at each step.
