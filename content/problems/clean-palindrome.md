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
Ignoring capitals and everything that isn't a letter or digit, does the text read the same both ways?
== cases
"Was it a car or a cat I saw?" => true
"0P" => false
".," => true
"ab_a"
== hint
Compare the outermost characters and move inwards.
== hint
Skip characters that don't count, on each side separately.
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
== approach
Cleaning and reversing a copy is fine and takes O(n) space. Two pointers need none.
== pitfalls
Text with no letters at all counts as a palindrome. Make sure the skipping can't run past the other pointer.
== follow
May you delete at most one character?
At the first mismatch, try skipping the left or the right one, and check that the rest is a palindrome.
