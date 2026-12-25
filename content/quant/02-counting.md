---
title: Counting without listing
goal: Count outcomes with the product rule, orderings and choices, without writing them out.
min: 30
---
@quiz A lunch stall offers 3 breads, 4 fillings and 2 sauces. You take one of each. How many different lunches are there?
- 9 | That's 3 + 4 + 2, the number of items on the counter. A lunch is a combination of one from each.
+ 24 | For each of 3 breads there are 4 fillings, so 12 pairs, and each pair can take 2 sauces.
- 14 | That's 3 × 4 + 2, which treats the sauce as an alternative to the rest. Every lunch has a sauce as well.
@end

To find a probability with equally likely outcomes you count two things: the favourable outcomes and all of them. With two dice you could list all 36. Five cards from a deck can be dealt in about 2.6 million ways, so you need to count without listing.

@rule The product rule
If something is built in steps, and there are \( a \) ways to do step one and then \( b \) ways to do step two **whatever you did first**, there are \( a \times b \) ways to do both. More steps multiply in the same way.
@end

The number of options must be the same after every earlier choice. **Which** options they are may differ. Eight runners can fill gold, silver and bronze in 8 × 7 × 6 = 336 ways: whoever wins gold, seven runners are left for silver.

Lining up **all** of \( n \) things gives \( n \times (n-1) \times \dots \times 1 \) orders. This product is written \( n! \) and read "n factorial". Four books fit on a shelf in 4! = 4 × 3 × 2 × 1 = 24 orders. By agreement 0! = 1, since there's one way to arrange nothing.

## When order stops mattering

Now pick 3 of the 8 runners for a team, with no medals. The team of Ana, Ben and Cal is one team, however you name them.

@walk text From 336 podiums to teams
== step
| podiums = 8 × 7 × 6 = 336
Count as if order mattered. This counts Ana, Ben, Cal and Ben, Ana, Cal as two things.
== step
| row one team, listed as podiums: ABC | ACB | BAC | BCA | CAB | CBA
Take any one team. It shows up once for every order of its three members, which is 3! = 6 times.
== step
| ask: Every team was counted 6 times. How many teams are there? :: 56 | 2016 | 330
| teams = 336 / 6 = 56
Each team appears exactly 6 times in the 336, so dividing by 6 counts each one once.
== step
The same two moves work for any size: count the ordered choices, then divide by the number of orders of one group.
@end

The number of ways to choose \( k \) things out of \( n \), ignoring order, is written \( \binom{n}{k} \) and read "n choose k". You've computed that "8 choose 3" is 56. In Python it's `math.comb(8, 3)`.

@rule Choosing k things from n
| | Order matters | Order doesn't matter |
|---|---|---|
| no repeats | \( \frac{n!}{(n-k)!} \) | \( \binom{n}{k} = \frac{n!}{k!\,(n-k)!} \) |
| repeats allowed | \( n^k \) | \( \binom{n+k-1}{k} \) |

To pick the box, ask two questions. Can the same thing be taken twice? If I swap the order of my picks, is it a different result?
@end

The top left entry is the medal count: 8!/5! cancels down to 8 × 7 × 6. The bottom left is a 4-digit PIN: 10 options at each of 4 steps, so 10⁴.

The bottom right is the odd one. Take 3 scoops from 4 flavours, repeats allowed, where only the contents of the cup matter. Write each cup as a row of 3 stars and 3 bars, with the bars splitting the row into four flavours: `**||*|` means two of the first and one of the third. Every cup is one such row, so you count the ways to choose which 3 of the 6 places hold stars: 6 choose 3 = 20. This is called **stars and bars**.

@quiz A machine picks each of 3 scoops at random from 4 flavours. Is "all three are flavour one" one chance in 20?
- Yes, since there are 20 possible cups | 20 counts the cups. It doesn't say they're equally likely, and the rule for probability needs that.
+ No, it's one chance in 64 | The machine makes 4 × 4 × 4 = 64 equally likely ordered picks. Only one of them is all flavour one. A cup with three different flavours comes from 6 of them.
- No, it's one chance in 4 | That's the chance for a single scoop. All three have to come out that way.
@end

@predict py What does this print?
import math
print(math.perm(5, 2))
print(math.comb(5, 2))
print(math.comb(5, 3))
== options
20\n10\n10
10\n20\n60
25\n10\n10
20\n10\n6
== output
20
10
10
== why
`perm` cares about order and `comb` doesn't. Choosing 2 of 5 to take is the same decision as choosing the 3 to leave behind, so the last two are equal.
== step 2
| out: 20
5 × 4: a first and a second.
== step 3
| out: 10
Each pair was counted 2! = 2 times among the 20.
== step 4
| out: 10
5 × 4 × 3 = 60 ordered triples, divided by 3! = 6.
@end

## Cards: counting both halves

A **flush** is five cards of one suit. There are 4 suits of 13 cards. All hands: choose 5 of 52, which is 2,598,960. Flushes: pick the suit (4 ways), then 5 of its 13 cards (1,287 ways), giving 5,148. So the probability is 5,148 / 2,598,960, about 0.00198, or 0.2%. This count includes straight flushes, the hands that are also a run of five ranks.

Both the top and the bottom of that fraction ignore the order of the cards. You may count with order or without, but you must do the **same** on both halves.

@fill py Count hands with exactly one pair, such as two kings and three other ranks that all differ.
== code
from math import comb

pair_rank = 13
pair_suits = comb(4, [[2]])
other_ranks = comb([[12]], 3)
other_suits = 4 ** [[3]]

hands = pair_rank * pair_suits * other_ranks * other_suits
print(hands)
print(round(hands / comb(52, 5), 4))
== output
1098240
0.4226
== why
Pick the pair's rank, then 2 of its 4 suits. The other three ranks come from the remaining 12, chosen **together**, because swapping them gives the same hand. Then each takes any of 4 suits. Writing 12 × 11 × 10 instead of "12 choose 3" would count every hand 6 times.
@end

## Counting the same arrangement several times

Dividing by "how many times each was counted" works whenever that number is the same for everything. Seat 5 people at a round table, where only who sits next to whom matters. The 5! = 120 orders around the table fall into groups of 5 that are rotations of each other, so there are 120 / 5 = 24 seatings.

@code py Keep two people apart
`n` people sit at a round table. Rotations of a seating are the same seating. Ravi and Meera, people 0 and 1, must **not** sit next to each other. Write `brute(n)`, which lists the seatings with `itertools`, and `formula(n)`, which counts them with factorials. Fixing person 0 in seat 0 removes the rotations.
== starter
from itertools import permutations
from math import factorial

def brute(n):
    count = 0
    for rest in permutations(range(1, n)):
        table = (0,) + rest
        count += 1
    return count

def formula(n):
    return factorial(n - 1)

for n in range(4, 9):
    print(n, brute(n), formula(n))
== solution
from itertools import permutations
from math import factorial

def brute(n):
    count = 0
    for rest in permutations(range(1, n)):
        table = (0,) + rest
        if table[1] != 1 and table[-1] != 1:
            count += 1
    return count

def formula(n):
    return factorial(n - 1) - 2 * factorial(n - 2)

for n in range(4, 9):
    print(n, brute(n), formula(n))
== tests
check("five people by listing", brute(5), 12)
check("five people by formula", formula(5), 12)
check("four people", (brute(4), formula(4)), (2, 2))
check("they agree up to 8", all(brute(n) == formula(n) for n in range(4, 9)), True)
check("too big to list", formula(20), 17 * factorial(18))
== wrong
from itertools import permutations
from math import factorial

def brute(n):
    count = 0
    for rest in permutations(range(1, n)):
        table = (0,) + rest
        if table[1] != 1:
            count += 1
    return count

def formula(n):
    return factorial(n - 1) - factorial(n - 2)
== hint
With person 0 in seat 0, the neighbours are seats 1 and the last one.
== hint
For the formula, count all seatings and take away the bad ones. A bad one has Meera on Ravi's left or on his right.
== hint
With Meera fixed in one of those two seats, the other `n - 2` people go anywhere: `2 * factorial(n - 2)` bad seatings.
== why
Count the opposite when the opposite is simpler. All seatings are (n − 1)!. The bad ones put Meera in one of Ravi's 2 neighbouring seats, with (n − 2)! ways to seat the others. For 5 people that's 24 − 12 = 12. The program that lists every case is slow and hard to get wrong, which makes it a good referee for a formula.
@end

## At least one

"At least one" hides many cases: exactly one, exactly two and so on. Its complement, "none", is a single case. So count "none" and subtract from 1.

The best known example asks how likely it is that some two people in a room share a birthday. Assume 365 equally likely birthdays. With 3 people, "no shared birthday" leaves 365 choices for the first, 364 for the second and 363 for the third, out of 365³ lists in all.

@viz Chance of a shared birthday
The curve is 1 minus the chance that all birthdays differ.
== code
def shared(n):
    differ = 1.0
    for i in range(n):
        differ *= (365 - i) / 365
    return 1 - differ
== draw
def shared(n):
    d = 1.0
    for i in range(n):
        d *= (365 - i) / 365
    return 1 - d
curve = [(n, shared(n)) for n in range(1, 61)]
def pic(n):
    return plot(points=[(n, shared(n))], lines=[(curve, "shared birthday"), ([(1, 0.5), (60, 0.5)], "one half")], box=(1, 60, 0, 1), x="people", y="probability")
for n, text in ((5, "With 5 people a match is rare."), (10, "Ten people: still under 1 in 8."), (23, "At 23 people the curve passes one half. 23 is nowhere near half of 365, but it's **pairs** that can match, and 23 people make 23 × 22 / 2 = 253 pairs."), (50, "With 50 people there are 1,225 pairs, and a match is close to certain.")):
    ask = ("Is it above or below one half with 23 people?", ["just above", "far below", "almost certain"]) if n == 23 else None
    if ask:
        show(5, pic(10), vars(people=10, pairs=45, probability=round(shared(10), 3)), note="Next, 23 people.", ask=ask)
    show(5, pic(n), vars(people=n, pairs=n * (n - 1) // 2, probability=round(shared(n), 3)), note=text)
@end

@code py How big a room?
Return the smallest number of people for which the chance of a shared birthday is at least `target`, when there are `days` equally likely birthdays.
== starter
def smallest_group(days, target):
    return days // 2
== solution
def smallest_group(days, target):
    differ = 1.0
    n = 0
    while 1 - differ < target:
        differ *= (days - n) / days
        n += 1
    return n
== tests
check("the usual question", smallest_group(365, 0.5), 23)
check("99 percent", smallest_group(365, 0.99), 57)
check("birth months", smallest_group(12, 0.5), 5)
check("a million ticket numbers", smallest_group(10**6, 0.5), 1178)
check("certainty", smallest_group(12, 1.0), 13)
== hint
Keep the chance that everyone differs. It starts at 1 with nobody in the room.
== hint
The next person must avoid the `n` days already taken: multiply by `(days - n) / days`, then add 1 to `n`.
== why
Among a million ticket numbers, only about 1,200 draws give an even chance of a repeat. The number needed grows roughly like the square root of the number of days. The last test is a different kind of fact: with 13 people and 12 months, two **must** share. If you put more things than boxes into boxes, some box gets two. This is the **pigeonhole principle**.
@end

## Overlapping groups

In a class, 20 people play chess and 15 play cricket. If 5 play both, then 20 + 15 = 35 counts those 5 twice, so 30 play at least one. With \( |A| \) meaning "the number of things in A":

```math
|A \text{ or } B| = |A| + |B| - |A \text{ and } B|
```

For three groups, add the three, subtract each of the three pairwise overlaps, then add back the part in all three. The last step is needed because that part was added three times and then subtracted three times. This is **inclusion-exclusion**. It works for probabilities too: replace each count with a probability.

@code py Too many to loop over
Count the whole numbers from 1 to `N` divisible by **at least one** of 4, 6 and 10. `N` can be 10¹⁵, so a loop won't finish. `N // d` counts the multiples of `d`. Think hard about which numbers are in two groups at once.
== starter
import math

def count(N):
    return N // 4 + N // 6 + N // 10
== solution
import math

def count(N):
    ds = (4, 6, 10)
    singles = sum(N // d for d in ds)
    pairs = sum(N // math.lcm(a, b) for a, b in ((4, 6), (4, 10), (6, 10)))
    triple = N // math.lcm(*ds)
    return singles - pairs + triple
== tests
brute = lambda N: sum(1 for x in range(1, N + 1) if x % 4 == 0 or x % 6 == 0 or x % 10 == 0)
check("small", count(12), brute(12))
check("a thousand", count(1000), brute(1000))
check("agrees everywhere up to 300", all(count(N) == brute(N) for N in range(1, 301)), True)
check("huge", count(10**15), 366666666666666)
== wrong
def count(N):
    return N // 4 + N // 6 + N // 10 - N // 24 - N // 40 - N // 60 + N // 240
== hint
Which numbers are multiples of both 4 and 6? Write down the first few.
== hint
12 is one, although it isn't a multiple of 24. The overlap of two groups is the multiples of their **least common multiple**, `math.lcm(a, b)`.
== why
The overlaps are multiples of 12, 20 and 30, and all three together means multiples of 60. Multiplying 4 × 6 = 24 misses 12, because 4 and 6 share a factor of 2. Checking against a loop on small inputs catches this kind of slip before you trust the formula on a huge one.
@end

@open How many different strings can you make by rearranging the letters of BANANA? Explain what you divide by, and why.
== model
Pretend the six letters are all different, say by numbering the three As and two Ns. That gives 6! = 720 orders. Swapping the three As among themselves doesn't change the word, and there are 3! = 6 such swaps. The two Ns can be swapped in 2! = 2 ways. Every real word was therefore counted 6 × 2 = 12 times, so there are 720 / 12 = 60.

A second route: choose the 3 places for the As (6 choose 3 = 20), then 2 of the remaining 3 places for the Ns (3 choose 2 = 3), and the B takes the last one. 20 × 3 = 60.
== rubric
- The answer is 60
- Starts from all letters being different, or places one letter at a time
- Says that each word was counted 3! × 2! times, because swapping equal letters changes nothing
- Multiplies the two repeat counts and doesn't add them
@end

@ask
? How do I know whether order matters?
Swap two of your picks and ask whether you'd call it a different result. A podium changes. A team doesn't.
? Why not always count without order?
Sometimes the ordered outcomes are the equally likely ones and the unordered ones aren't, as with the scoops. For probabilities, count whatever is equally likely.
? Are factorials a problem for computers?
Python's whole numbers can be any size, so `math.factorial(1000)` is exact. In other languages they overflow early, and people add logarithms instead.
@end

@card What does the product rule say? :: If step one has a ways and step two always has b ways, there are a × b ways to do both.
@card Why is n choose k equal to the ordered count divided by k factorial? :: The ordered count lists every group of k once for each of its k factorial orders.
@card How do you usually find the chance of "at least one"? :: One minus the chance of none.
