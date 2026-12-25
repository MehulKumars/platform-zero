---
title: Brain teasers from first principles
goal: Attack an unseen puzzle with a method and say your reasoning.
min: 35
---
@quiz An interviewer asks a puzzle you've never seen, about 100 people. What should you say first?
+ Restate it, then try it with 1, 2 and 3 people | Small cases are quick, they expose a misread question, and they often show the pattern.
- Your best guess, quickly | A guess with no reasoning gives the listener nothing to work with.
- Nothing until you've solved it | Silence hides the method, which is what they're there to see.
@end

Puzzle questions test how you work when you don't know the answer. The moves below have all appeared in this course. What's new is choosing one on purpose and saying why.

@rule Moves for an unseen puzzle
1. **Restate** it and say your assumptions.
2. **Small cases:** solve n = 1, 2, 3.
3. **Symmetry:** are some outcomes interchangeable?
4. **Complement:** is "it never happens" easier?
5. **Indicators:** for an expected count, add one probability per item.
6. **States:** write first-step equations for a process that can return to where it was.
7. **Backwards induction:** for choices, solve the last one first.
8. **Invariants:** find something no step can change, such as odd or even.
9. **Check:** is the answer in a sensible range, and right for n = 1?
@end

## The lost seat

100 passengers board a plane with 100 numbered seats. The first has lost their ticket and sits in a random seat. Each later passenger takes their own seat if it's free, and otherwise a random free one. What's the chance the last passenger gets their own seat?

@code py Small cases first
Simulate the boarding. Return the share of `trials` in which the last of `n` passengers gets their own seat. Run it for n = 2 to 8 and look.
== starter
import random

def last_gets_own(n, trials, rng):
    return 0

for n in range(2, 9):
    print(n, last_gets_own(n, 2000, random.Random(n)))
== solution
import random

def last_gets_own(n, trials, rng):
    hits = 0
    for _ in range(trials):
        free = list(range(n))
        free.remove(rng.choice(free))
        for p in range(1, n - 1):
            if p in free:
                free.remove(p)
            else:
                free.remove(rng.choice(free))
        hits += free == [n - 1]
    return hits / trials

for n in range(2, 9):
    print(n, last_gets_own(n, 2000, random.Random(n)))
== tests
import random
check("two passengers", abs(last_gets_own(2, 20000, random.Random(1)) - 0.5) < 0.02, True)
check("eight passengers", abs(last_gets_own(8, 20000, random.Random(1)) - 0.5) < 0.02, True)
check("thirty passengers", abs(last_gets_own(30, 10000, random.Random(1)) - 0.5) < 0.03, True)
== wrong
import random

def last_gets_own(n, trials, rng):
    hits = 0
    for _ in range(trials):
        free = list(range(n))
        for p in range(n - 1):
            free.remove(rng.choice(free))
        hits += free == [n - 1]
    return hits / trials
== hint
Keep a list of free seats. The first passenger removes a random one.
== hint
Passengers 1 to n − 2 remove their own seat if it's in the list, else a random one. Then check what's left.
== why
The share is a half for every n. The wrong version makes everyone sit at random, which gives 1/n.
@end

A constant answer means there's a reason to find.

@walk text Why it is a half
Call the first passenger's correct seat "first", and the last passenger's "last".
== step
| expr~: random choices happen among free seats
Only displaced people choose at random, and each choice treats every free seat alike.
== step
| expr~: someone picks "first" → everyone later sits correctly
The chain of displaced people is closed, so the last seat stays free.
== step
| expr~: someone picks "last" → the last passenger is displaced
The answer is now settled the other way.
== step
| ask: At any random choice, how do the chances of "first" and "last" compare? :: they are equal | "first" is more likely | it depends on who is choosing
| expr~: P(first before last) = 1/2
Both are free and equally likely every time, so by symmetry each is picked first half the time.
@end

## Ants on a stick

Ants walk on a 100 cm stick at 1 cm a second, each facing left or right. When two meet, both turn round. An ant that reaches an end falls off. When has the last one fallen?

@quiz Which move cracks it?
+ Notice that two ants turning round looks the same as passing through | The ants are identical, so swapping their names changes no positions. Each "path" walks straight to an end.
- Track every collision in order | It works and gets long fast.
- Average the positions | An average says nothing about the last one to fall.
@end

So the answer is the longest distance any ant has to the end it first faces. The collisions don't matter.

@code py Last one off
`ants` is a list of (position, direction) pairs, with direction "L" or "R". Return when the stick is empty.
== starter
def last_fall(length, ants):
    return 0
== solution
def last_fall(length, ants):
    return max((pos if d == "L" else length - pos for pos, d in ants), default=0)
== tests
check("one ant going left", last_fall(100, [(30, "L")]), 30)
check("two meeting", last_fall(100, [(10, "R"), (80, "L")]), 90)
check("three", last_fall(100, [(10, "L"), (35, "R"), (80, "R")]), 65)
check("an empty stick", last_fall(100, []), 0)
== wrong
def last_fall(length, ants):
    return max((min(pos, length - pos) for pos, d in ants), default=0)
== hint
Imagine the ants passing through each other.
== hint
An ant going left needs `pos` seconds. Going right needs `length - pos`. Take the largest.
== why
The wrong version ignores which way each ant faces and uses the nearer end.
@end

## Waiting for a pattern

How many fair flips, on average, until HTH appears? Moves 2 and 6: the **state** is how much of the pattern your latest flips have matched.

@code py States for any pattern
Return the expected number of flips to see `pattern`, a string of H and T. From state s (s letters matched), a flip leads to the longest start of the pattern that ends the new text. `E` holds the expected flips left from each state, and improving it repeatedly settles on the answer.
== starter
def next_state(pattern, s, flip):
    text = pattern[:s] + flip
    while not pattern.startswith(text):
        text = text[1:]
    return len(text)

def expected_flips(pattern):
    return 0

print(expected_flips("HT"))
== solution
def next_state(pattern, s, flip):
    text = pattern[:s] + flip
    while not pattern.startswith(text):
        text = text[1:]
    return len(text)

def expected_flips(pattern):
    E = [0.0] * (len(pattern) + 1)
    for _ in range(2000):
        for s in range(len(pattern)):
            E[s] = 1 + (E[next_state(pattern, s, "H")] + E[next_state(pattern, s, "T")]) / 2
    return E[0]

print(expected_flips("HT"))
== tests
check("HT", round(expected_flips("HT"), 4), 4)
check("HH", round(expected_flips("HH"), 4), 6)
check("HTH", round(expected_flips("HTH"), 4), 10)
check("HHH", round(expected_flips("HHH"), 4), 14)
== wrong
def next_state(pattern, s, flip):
    text = pattern[:s] + flip
    while not pattern.startswith(text):
        text = text[1:]
    return len(text)

def expected_flips(pattern):
    return 2 ** len(pattern)
== hint
The finished state has 0 flips left. Every other state costs 1 flip plus the average of the two states it can lead to.
== hint
Start `E` as all zeros and update `E[s]` for each unfinished state a couple of thousand times.
== why
HHH and HTH each have chance 1/8 at a given place, yet the waits are 14 and 10. A miss costs more progress for some patterns than others.
@end

## Say it out loud

@chat Work a puzzle with an interviewer
The puzzle: break a stick at two random places. What's the chance the three pieces make a triangle?
== goal
6
== script
[a] Interviewer: Take your time. Where do you start?
> A triangle needs each piece shorter than the other two together, so every piece must be under half the stick. I'll assume both breaks are independent and uniform along it. -> b (3) You turned the question into a condition and said your assumption.
> I'd say about a half. -> guess (-2) There's no reasoning to follow or correct.
[b] Interviewer: Good. How will you get the chance?
> Use the complement: find when one piece is at least half. Two pieces can't both be over half, so the three cases don't overlap. -> c (3) Now one case settles it.
> Multiply three chances of one half, giving 1/8. -> indep (-2) The pieces share one stick, so they aren't independent.
[c] Interviewer: And the chance the left piece is at least half?
> Both breaks must land in the right half: 1/4. By symmetry each piece has the same chance, so the answer is 1 − 3/4 = 1/4. -> done (3) Complement and symmetry, stated clearly. For the middle piece the symmetry is that of points on a circle cut three times.
> It's 1/2, since one break must be past the middle. -> one (-2) The left piece ends at the **first** break, so both breaks must be past the middle.
[guess] Interviewer: How would you check that?
END You have nothing to check it with. Start from the condition for a triangle.
[indep] Interviewer: If one piece is 0.9 long, what can the others be?
END At most 0.1 together. The pieces constrain each other.
[one] Interviewer: And if the other break is near the left end?
END Then the left piece is short. Both breaks matter.
[done] Interviewer: Good. Would the answer change if you broke once, then broke the longer piece?
END It would, because that's a different random process. Saying so, and then redoing the work, is the right reply.
@end

## Estimates

Some questions have no exact answer: how many cups of tea does a railway station sell in a day? Break it into factors you can bound, multiply, and keep a range. These tricks help the arithmetic: 2 to the 10th is about 1,000, and x% of y equals y% of x, so 16% of 50 is 8.

@open Estimate the cups of tea sold in a day at a made-up station with 40,000 passengers. Say your assumptions and give a range.
== model
Assume 40,000 is people passing through in a day. Perhaps 1 in 5 to 1 in 2 wait long enough to want a drink, and of those 1 in 4 to 1 in 2 buy tea. Low: 40,000 × 0.2 × 0.25 = 2,000. High: 40,000 × 0.5 × 0.5 = 10,000. A middle figure is about 4,500. Check: 10 stalls open 16 hours would each sell under one cup every two minutes at 4,500, which is plausible. The weakest assumption is the share who buy, so I'd measure that first.
== rubric
- States each assumption as a number
- Gives a range and a middle figure
- Checks the result another way
- Names the shakiest assumption
@end

@open Three switches outside a closed room control three bulbs inside, one each. You may enter once. How do you match them? Write it as you'd say it aloud.
== model
One visit gives me one look, and on/off alone splits three bulbs into only two groups, so I need a third observable thing. A bulb that has been on gets warm, if it's an old-style filament bulb, which I'd confirm. Turn switch 1 on for a few minutes, turn it off, turn switch 2 on and go in. The lit bulb is switch 2, the warm unlit one is switch 1 and the cold one is switch 3. With LED bulbs the warmth may be too faint, and I'd say so.
== rubric
- Says why two states can't separate three bulbs
- Finds a third observable state
- States the assumption about the bulbs
- Explains all three cases
@end

@why Why interviewers ask these
A memorised answer shows memory. A fresh problem, or a familiar one with a changed condition, shows whether you can set up assumptions, try a small case and notice a mistake. That's why talking matters: a wrong turn said aloud can be corrected, and a silent one can't.
@end

@ask
? What if I've seen the puzzle before?
Say so. You may get another, and reciting it as if new is easy to spot once the conditions change.
? What if I get stuck?
Say what you've tried and why it failed, then pick another move from the list. A smaller version of the problem is usually a way back in.
@end

@card What do you try first on a puzzle about n things? :: The cases n = 1, 2 and 3.
@card Why can the ants' collisions be ignored? :: Identical ants bouncing look the same as ants passing through each other.
