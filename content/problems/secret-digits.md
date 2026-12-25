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
limits: up to 40 digits, each 0 to 9
---
Letters were turned into numbers, A = 1 up to Z = 26, and written one after another without spaces. No number was written with a leading zero. In how many ways can the string of digits be read back as letters? "12" could be AB or L. Every digit must be used. Return 0 if no reading works, and 1 for an empty string, which is the empty message.
== cases
"226" => 3
"06" => 0
"10" => 1
"2101"
""
"27"
"100"
"1111111"
"301"
== notes
BBF, BZ and VF.
No letter is 0, and "06" isn't a way to write 6.
Only J. A 0 can't stand alone.
== hint
Look at the end of the string. How many digits can the last letter take up, and when is each allowed?
== hint
The readings ending in a one-digit letter and those ending in a two-digit letter don't overlap, so their counts add.
== hint
Go left to right, keeping the number of readings of the prefix so far and of the prefix one digit shorter.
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
def gen(rng, n): return ["".join(rng.choice("0012236789") for _ in range(rng.randint(0, n)))]
def big(rng): return ["1" * 40]
== slow
def messages(digits):
    def go(n):
        if n == 0:
            return 1
        total = go(n - 1) if digits[n - 1] != "0" else 0
        if n > 1 and "10" <= digits[n - 2:n] <= "26":
            total += go(n - 2)
        return total
    return go(len(digits))
== wrong
def messages(digits):
    before, ways = 1, 1
    for i, d in enumerate(digits):
        now = ways
        if i and 1 <= int(digits[i - 1:i + 1]) <= 26:
            now += before
        before, ways = ways, now
    return ways
== approach
The first version reads from one end: take one digit as a letter and count the readings of the rest, then take two digits and count again, and add. The two branches soon arrive at the same rest of the string and count it again. With forty 1s that's hundreds of millions of calls for only forty different questions.

So ask each question once. Let `ways(i)` be the number of readings of the first i digits. Every such reading ends in exactly one of two ways:

- a letter written with the last digit, allowed if that digit isn't 0. The rest can be read in `ways(i - 1)` ways.
- a letter written with the last two digits, allowed if they're 10 to 26. The rest can be read in `ways(i - 2)` ways.

The two groups can't overlap, since their last letters have different lengths, so add them. A group that isn't allowed adds nothing.

1. Start with `ways = 1` for the empty prefix, and `before = 0`.
2. For each digit, build the new count from the allowed cases.
3. Shift the two values along.

It's stair climbing with one or two steps, where some strides are forbidden. One pass gives O(n) time, and two numbers give O(1) space.
== pitfalls
- Counting a lone 0 as a letter. `"10"` has one reading, not two.
- Allowing a two-digit number that starts with 0. `"06"` has none, although `int("06")` is 6.
- Checking only the upper limit of 26, or only the lower limit of 10. Try `"27"` and `"05"`.
- Returning early at the first 0. `"101"` is fine: JA.
== follow
Some digits are smudged and shown as `*`, each standing for 1 to 9.
The same two cases remain, but each gets a multiplier: the number of letters those characters could make. A lone `*` counts 9 times, `1*` counts 9 (11 to 19), `2*` counts 6 (21 to 26) and `**` counts 15. Answers grow quickly, so they're usually asked modulo a large number.
== draw
digits = "22106"; before, ways = 0, 1
done = [1]
def pic(i, hi): return array(list(digits), name="digits", hi=hi)
def counts(): return array(done + ["?"] * (len(digits) + 1 - len(done)), name="ways for the first 0, 1, 2 ... digits", ok=range(len(done)))
show(2, array(list(digits), name="digits"), counts(), note="The empty prefix has one reading: nothing.")
for i, d in enumerate(digits):
    now = ways if d != "0" else 0
    pair = digits[i - 1:i + 1] if i else None
    ok2 = bool(pair) and "10" <= pair <= "26"
    if ok2: now += before
    a = f"`{d}` alone is a letter, adding {ways}." if d != "0" else "`0` alone is no letter, adding 0."
    b = "" if not pair else (f" `{pair}` is a letter, adding {before}." if ok2 else f" `{pair}` isn't a letter, adding nothing.")
    ask = ("How many readings does the prefix ending here have?", [str(now), str(now + 1)]) if i in (2, 3) else None
    show(6 if ok2 else 4, pic(i, [i - 1, i] if ok2 else [i]), counts(), vars(before=before, ways=ways), note=a + b, ask=ask)
    before, ways = ways, now; done.append(now)
    show(7, pic(i, [i]), counts(), vars(before=before, ways=ways), note=f"The first {i + 1} digits can be read in {now} way" + ("s." if now != 1 else "."))
show(8, array(list(digits), name="digits"), vars(answer=ways), note=f"The whole string has {ways} reading" + ("s." if ways != 1 else "."))
