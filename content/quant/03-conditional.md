---
title: Given that
goal: Update a probability once you've learned something, and test whether two events are independent.
min: 35
---
@quiz I roll two dice where you can't see them and tell you, truthfully, that the sum is 8. What's the chance the first die shows 6?
- 1/6 | That was the chance before I told you anything. The sum of 8 rules out some outcomes, such as a first die of 1.
+ 1/5 | Five outcomes give 8: (2, 6), (3, 5), (4, 4), (5, 3) and (6, 2). They were equally likely before, and they still are. In one of them the first die is 6.
- 5/36 | That's the chance of a sum of 8 in the first place. You already know it happened.
@end

Learning something removes outcomes. You keep only the ones that agree with what you learned, and measure your event **inside** that smaller set. The result is a **conditional probability**, written \( P(A \mid B) \) and read "the probability of A given B". The upright bar means "given". A is what you're asking about, and B is what you know.

@viz Shrinking the sample space
A is "the first die shows 6". B is "the sum is 8".
== draw
faces = range(1, 7)
rows = [[a + b for b in faces] for a in faces]
B = [(r, c) for r in range(6) for c in range(6) if rows[r][c] == 8]
A = [(5, c) for c in range(6)]
both = [x for x in A if x in B]
rest = [(r, c) for r in range(6) for c in range(6) if (r, c) not in B]
def pic(**kw):
    return grid(rows, row_names=list(faces), col_names=list(faces), name="first die down, second die across", **kw)
show(pic(hi=A), vars(P_A="6/36"), note="Before you know anything, A is the bottom row: 6 cells of 36.")
show(pic(hi=B), vars(P_B="5/36"), note="Then you learn B, the sum is 8. These are the only cells that can still be true.")
show(pic(dim=rest), vars(cells_left=5), ask=("How much of what's left belongs to A?", ["1 of 5 cells", "6 of 36 cells", "1 of 6 cells"]), note="Cross out everything outside B. The new sample space has 5 cells.")
show(pic(dim=rest, ok=both), vars(P_A_given_B="1/5"), note="One of the 5 cells is also in A. So the probability of A given B is 1/5: the cells in both A and B, over the cells in B.")
@end

@rule Conditional probability
```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)} \qquad \text{when } P(B) > 0
```

1. Find the probability that B happens.
2. Find the probability that A and B both happen.
3. Divide the second by the first.

For the dice that's (1/36) / (5/36) = 1/5. If \( P(B) = 0 \) there's nothing to condition on, and the formula doesn't apply.

Multiplying both sides by \( P(B) \) gives the **chain rule**, which you'll use even more often:

```math
P(A \text{ and } B) = P(B) \times P(A \mid B)
```
@end

The chain rule reads as a story in order: first B happens, then A happens in the world where B already did.

@walk text Two aces from the top of a deck
== step
| expr~: P(first ace and second ace)
Split the event into two stages with the chain rule. A deck has 52 cards, and 4 of them are aces.
== step
| expr~: 4/52 × P(second ace | first ace)
The first card is an ace in 4 of 52 equally likely cases.
== step
| ask: An ace is gone. What's the chance the next card is an ace? :: 3/51 | 4/52 | 3/52
| expr~: 4/52 × 3/51
The deck now has 51 cards and 3 aces. The second probability is conditional on the first card.
== step
| expr~: 1/221, about 0.0045
Multiply along the path.
@end

## When knowing B changes nothing

Sometimes learning B leaves the probability of A where it was: \( P(A \mid B) = P(A) \). Then A and B are **independent**. Put that into the chain rule and you get the test most people use:

```math
\text{A and B are independent when } P(A \text{ and } B) = P(A) \times P(B)
```

Roll one die. Let A be "even" and B be "4 or less". \( P(A) = 1/2 \), \( P(B) = 2/3 \), and both happen on 2 or 4, which is 1/3. The product is also 1/3, so they're independent: among 1 to 4, half are even, the same as before.

Drawing cards **with replacement** (put it back and shuffle) gives independent draws: two aces is 4/52 × 4/52. **Without replacement** the draws are dependent, and you must use the conditional probability, 3/51.

@quiz On one die, A is "even" and B is "odd". Each has probability 1/2 and they can't both happen. Are they independent?
- Yes, since they have nothing to do with each other | They have a lot to do with each other. If you learn the roll is odd, you know for sure it isn't even.
+ No, because learning B drops the chance of A from 1/2 to 0 | Events that can't happen together are called **mutually exclusive**. With positive chances they're always dependent: the product is above 0 and the chance of both is 0.
- Yes, since 1/2 × 1/2 = 1/4 | The test compares that product with the chance of both, which here is 0 and not 1/4.
@end

## Splitting into cases

Often you can't find \( P(A) \) directly, but you could if you knew which of several cases you were in. A factory's old machine makes 60% of its parts, and 2% of those are faulty. The new machine makes the other 40%, and 5% of those are faulty.

Draw it as a **tree**: one branch for each machine, then one for faulty or fine. Multiply along a path (the chain rule), and add the paths that end in "faulty":

```text
start ─┬─ 0.6 old ─┬─ 0.02 faulty      0.6 × 0.02 = 0.012
       │           └─ 0.98 fine
       └─ 0.4 new ─┬─ 0.05 faulty      0.4 × 0.05 = 0.020
                   └─ 0.95 fine                     -----
                                        P(faulty) = 0.032
```

This is the **law of total probability**. The cases must not overlap, and together they must cover everything.

```math
P(A) = P(B_1)\,P(A \mid B_1) + P(B_2)\,P(A \mid B_2) + \dots
```

@code py The second ball
A bag has `red` red balls and `black` black balls. You draw two without putting the first back. Return the chance that the **second** is red, by splitting on the colour of the first.
== starter
def second_red(red, black):
    total = red + black
    return (red - 1) / (total - 1)

print(second_red(4, 6))
== solution
def second_red(red, black):
    total = red + black
    first_red = red / total
    first_black = black / total
    return first_red * (red - 1) / (total - 1) + first_black * red / (total - 1)

print(second_red(4, 6))
== tests
check("4 red, 6 black", round(second_red(4, 6), 6), 0.4)
check("one red ball", round(second_red(1, 3), 6), 0.25)
check("all red", second_red(5, 0), 1.0)
check("no red", second_red(0, 5), 0.0)
== hint
The starter only follows the branch where the first ball was red. What if it was black?
== hint
Add two paths: (first red) × (second red given that) and (first black) × (second red given that).
== why
The answer is the same as for the first ball, 4/10. If you don't look at the first ball, you've learned nothing, so the second is as likely to be red as any ball. The draws are still dependent: once you **see** the first, the chance moves to 3/9 or 4/9.
@end

@quiz For the factory, the chance a part is faulty given it's from the new machine is 0.05. You pick up a faulty part. What's the chance it came from the new machine?
- 0.05 | That's the chance of "faulty given new". The question asks for "new given faulty".
+ 0.625 | Of all parts, 0.032 are faulty, and 0.020 are faulty and new. 0.020 / 0.032 = 0.625.
- 0.40 | That's the new machine's share of all parts, before you saw that this one is faulty.
@end

\( P(A \mid B) \) and \( P(B \mid A) \) have the same top, \( P(A \text{ and } B) \), and different bottoms. They're equal only when \( P(A) = P(B) \) or when A and B can't happen together. The next lesson is about turning one into the other.

## How you learned it matters

A family has two children. Assume each is a girl or a boy with equal chance, independently. Then GG, GB, BG and BB are equally likely, with the elder written first.

@code py Two children, two questions
Write `given(space, a, b)`: among the outcomes where `b` is true, the share where `a` is true. Then run the two questions.
== starter
space = ["GG", "GB", "BG", "BB"]

def given(space, a, b):
    return sum(a(x) for x in space) / len(space)

both_girls = lambda x: x == "GG"
print(given(space, both_girls, lambda x: x[0] == "G"))
print(given(space, both_girls, lambda x: "G" in x))
== solution
space = ["GG", "GB", "BG", "BB"]

def given(space, a, b):
    left = [x for x in space if b(x)]
    return sum(a(x) for x in left) / len(left)

both_girls = lambda x: x == "GG"
print(given(space, both_girls, lambda x: x[0] == "G"))
print(given(space, both_girls, lambda x: "G" in x))
== tests
both = lambda x: x == "GG"
check("the elder is a girl", given(space, both, lambda x: x[0] == "G"), 0.5)
check("at least one is a girl", round(given(space, both, lambda x: "G" in x), 4), 0.3333)
check("three children, at least one girl", round(given(["".join((a, b, c)) for a in "GB" for b in "GB" for c in "GB"], lambda x: x == "GGG", lambda x: "G" in x), 4), 0.1429)
== wrong
space = ["GG", "GB", "BG", "BB"]

def given(space, a, b):
    return sum(a(x) and b(x) for x in space) / len(space)
== hint
First build the smaller sample space: `[x for x in space if b(x)]`.
== hint
Then count how many of those satisfy `a`, and divide by the length of the **smaller** list.
== why
"The elder is a girl" leaves GG and GB, so the answer is 1/2. "At least one is a girl" leaves GG, GB and BG, so it's 1/3. This assumes you asked "is at least one a girl?" and heard yes. If instead you met one of the two children, picked at random, and she was a girl, the answer is 1/2 again, because a GG family is twice as likely to show you a girl. Always ask **how** the fact reached you.
@end

## Solving by the first step

You have ₹3 and bet ₹1 at a time on a fair coin. You stop at ₹0 (**ruin**) or at ₹10. What's the chance you reach ₹10? The game can go on for any number of flips, so you can't list the paths.

Look only at the **first** flip. It splits the game into two cases, and each case is the same game from a new starting amount. Call the chance of reaching ₹10 from ₹\( i \) by the name \( w_i \).

@walk text One equation for every amount
== step
| expr~: w(3) = ½ × w(4) + ½ × w(2)
Total probability over the first flip. With heads you're at 4, and with tails at 2.
== step
| expr~: w(i) = ½ × w(i+1) + ½ × w(i−1)
The same holds at every amount from 1 to 9. The ends are known: \( w_0 = 0 \) and \( w_{10} = 1 \).
== step
| ask: Each value is the average of its two neighbours. What shape do they make? :: a straight line | a curve that bends up | a zigzag
| expr~: w(i+1) − w(i) = w(i) − w(i−1)
Rearranged, the step up from each amount to the next is always the same size.
== step
| expr~: w(3) = 3/10
Ten equal steps lead from 0 to 1, so each is 0.1, and three of them give 0.3.
@end

@code py An unfair coin
The coin now wins with probability `p`. Return the chance of reaching `goal` from `start`. Keep a list `w` with one guess per amount, and replace each inner value by what its equation says, over and over, until the values settle.
== starter
def reach(p, start, goal):
    w = [0.0] * goal + [1.0]
    return w[start]

print(reach(0.5, 3, 10))
print(reach(0.49, 3, 10))
== solution
def reach(p, start, goal):
    w = [0.0] * goal + [1.0]
    for _ in range(3000):
        for i in range(1, goal):
            w[i] = p * w[i + 1] + (1 - p) * w[i - 1]
    return w[start]

print(reach(0.5, 3, 10))
print(reach(0.49, 3, 10))
== tests
import random
check("fair coin", round(reach(0.5, 3, 10), 3), 0.3)
check("slightly unfair", round(reach(0.49, 3, 10), 3), 0.259)
check("already ruined", reach(0.49, 0, 10), 0.0)
def play(rng):
    money = 3
    while 0 < money < 10:
        money += 1 if rng.random() < 0.45 else -1
    return money == 10
r = random.Random(4)
check("agrees with 20,000 simulated games", abs(reach(0.45, 3, 10) - sum(play(r) for _ in range(20000)) / 20000) < 0.01, True)
== wrong
def reach(p, start, goal):
    return start / goal
== hint
The inner amounts are 1 to `goal - 1`. The two ends never change.
== hint
`w[i] = p * w[i + 1] + (1 - p) * w[i - 1]`, inside a loop over `i`, inside a loop that repeats a few thousand times.
== why
Moving the coin from 0.50 to 0.49 takes the chance from 0.300 to about 0.259. The equations are exact, and repeating the update closes in on their one solution. The method is called **first-step analysis**.
@end

## Independent only once you know the cause

A coin is either fair or has heads on both sides, with equal chance. You flip it twice without looking at it closely.

@predict py Are the two flips independent?
p_h1 = 0.5 * 0.5 + 0.5 * 1
p_both = 0.5 * 0.25 + 0.5 * 1
print(p_h1, p_both, p_h1 * p_h1)
== options
0.75 0.625 0.5625
0.75 0.5625 0.5625
0.5 0.25 0.25
== output
0.75 0.625 0.5625
== why
Two heads happens more often than the product predicts, so the flips are dependent. A first head makes the two-headed coin more likely, which raises the chance of a second head. Once you **know** which coin it is, the flips are independent. That's called **conditional independence**, and it doesn't carry over to the case where you don't know.
@end

@open A lawyer says: "If the accused were innocent, the chance of this blood match would be 1 in 100,000. So the chance that he's innocent is 1 in 100,000." What's wrong? Use a city of 1,000,000 possible suspects.
== model
The lawyer swapped the two sides of the bar. 1 in 100,000 is P(match given innocent). The court wants P(innocent given match).

Among 1,000,000 people, about 10 innocent people would match by chance, plus the guilty one. With no other evidence, a matching person is innocent in about 10 cases out of 11. The match is strong evidence, since it cut a million suspects to about 11, but it doesn't finish the job. Other evidence has to.
== rubric
- Names the swap of P(evidence given innocent) and P(innocent given evidence)
- Estimates about 10 innocent matches in the city
- Concludes that, on this evidence alone, innocence is about 10 in 11
- Says the evidence still counts for something, because it narrows the suspects enormously
@end

@deep What this course leaves out
First-step analysis is the small part of **Markov chains** (processes whose next move depends only on where they are now) that this course teaches. The general theory is left out on purpose. So are derivations that need calculus, here and later.
@end

@ask
? Do events have to happen in time order for "given" to work?
No. You can ask for the chance that the first card was an ace given that the second is. It's information about the outcome, and it doesn't matter which part happened first.
? How can I tell whether two things are independent in real life?
Usually you argue it from how they're produced, such as two separate dice, and then check data. Two shares that both fall when the whole market falls aren't independent, whatever their names suggest.
? Is a chain rule for three events the same idea?
Yes. P(A and B and C) is P(A), times P(B given A), times P(C given A and B). Three aces in a row is 4/52 × 3/51 × 2/50.
@end

@card What is P(A given B)? :: P(A and B) divided by P(B): the share of B's probability that's also in A.
@card What does it mean for two events to be independent? :: Learning one doesn't change the probability of the other, so P(A and B) = P(A) × P(B).
@card Why are mutually exclusive events (with positive chances) never independent? :: Learning that one happened drops the other's probability to zero.
@card What is first-step analysis? :: Split on what happens first, and write the answer in terms of the same problem from the new position.
