---
title: Reads the same backwards
pattern: Two pointers
level: 1
core: yes
lesson: dsa/two-pointers
sig: mirror(s:str)->bool
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: up to 10,000 characters
---
A radio club awards a point for messages that mirror themselves. Given the text `s`, look only at its letters and digits, and treat capitals and small letters as equal. Return `true` if what's left reads the same forwards and backwards, and `false` if it doesn't. Spaces and punctuation are ignored wherever they are. A text with no letters or digits, including the empty text, counts as a mirror.
== cases
"Was it a car or a cat I saw?" => true
"0P" => false
".," => true
"ab_a"
== notes
The letters spell `wasitacaroracatisaw`, the same both ways.
`0` is a digit and `P` is a letter, and they differ.
No letters or digits are left, and nothing reads the same both ways.
== hint
If you wrote down only the letters and digits, which two characters would have to match first?
== hint
You don't need the cleaned copy. From either end of the original text you can step over anything that doesn't count, and meet the same characters in the same order.
== hint
Keep one position at each end. Skip on the side that sits on punctuation. When both sit on a letter or digit, compare them without case and move both inwards.
== solution
def mirror(s):
    i, j = 0, len(s) - 1
    while i < j:
        if not s[i].isalnum():
            i += 1
        elif not s[j].isalnum():
            j -= 1
        elif s[i].lower() != s[j].lower():
            return False
        else:
            i += 1
            j -= 1
    return True
== brute
def mirror(s):
    t = [c.lower() for c in s if c.isalnum()]; return t == t[::-1]
== gen
def gen(rng, n): return ["".join(rng.choice("aAb1 ,") for _ in range(n))]
== wrong
def mirror(s):
    t = s.lower().replace(" ", "")
    return t == t[::-1]
== wrong
def mirror(s):
    t = [c.lower() for c in s if c.isalpha()]
    return t == t[::-1]
== approach
The first solution usually builds a cleaned copy of the text, keeping letters and digits in lower case, then builds a reversed copy and compares the two. That's correct and takes O(n) time. But it handles every character several times, stores two new strings, and compares each pair twice: once from the left and again from the right.

A text reads the same both ways when the first character that counts equals the last one that counts, the second equals the second from last, and so on to the middle. Those pairs can be checked directly in the original text.

1. Put `i` at the start and `j` at the end.
2. If `s[i]` isn't a letter or digit, move `i` right.
3. Otherwise, if `s[j]` isn't one, move `j` left.
4. Otherwise compare the two in lower case. If they differ, return `false`.
5. If they match, move both inwards, and repeat while `i < j`.
6. If the positions meet, return `true`.

Skipping removes only characters the rule ignores, so the pairs compared are exactly the pairs of the cleaned text. When they meet, any single middle character matches itself.

Each turn moves at least one position inwards, so there are at most `n` turns: O(n) time. Two positions are O(1) space.
== pitfalls
Text with no letters or digits, such as `".,"`, counts as a mirror. Indexing into it with an unguarded skip loop runs off the end: each inner `while` needs `i < j`.

Digits count. `"ab_a"` is a mirror, but `"1a2"` isn't, and dropping digits would leave just `a`.

Removing only spaces leaves commas and marks in: `"Was it a car or a cat I saw?"` would fail on the `?`.

Capitals must be ignored on both sides: `"Aba"` is `true`.
== follow
May you delete at most one letter or digit?
Walk inwards as before. At the first mismatch, try skipping the left character or the right one, and check that what remains between them is a mirror. That second check happens at most twice, so the time stays O(n).
== follow
The text arrives as a stream and you can't go back. Can you still use two positions?
No, because the last character is unknown until the end. Store the characters that count, or keep a forward and a backward hash of them and compare the two at the end, accepting a tiny chance of a false match.
== draw
s = "No x, on?"
i, j = 0, len(s) - 1
def view(**kw): return array(list(s.replace(" ", "␣")), dim=[*range(i), *range(j + 1, len(s))], i=i, j=j, **kw)
show(2, view(), note="One position at each end of the original text. `␣` is a space.")
while i < j:
    if not s[i].isalnum():
        show(5, view(bad=i), note=f"`{s[i]}` on the left isn't a letter or digit, so `i` steps over it.")
        i += 1
    elif not s[j].isalnum():
        show(7, view(bad=j), note=f"`{s[j]}` on the right doesn't count, so `j` steps over it.", ask=("What should happen here?", ["skip it on the right", "compare it with the left one"]) if j == len(s) - 1 else None)
        j -= 1
    else:
        show(8, view(hi=[i, j]), note=f"Compare `{s[i]}` with `{s[j]}`, ignoring case.", ask=("Do these match?", ["yes", "no"]) if i == 0 else None)
        i += 1
        j -= 1
        show([11, 12], view(), note="They match, so both positions move inwards.")
show(13, array(list(s.replace(" ", "␣")), ok=[k for k, c in enumerate(s) if c.isalnum()]), note="The positions have met and no pair differed, so the text is a mirror.")
