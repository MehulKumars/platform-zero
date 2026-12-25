---
title: Cards from either end
pattern: Interval and state DP
level: 2
core: yes
lesson: dsa/dp-states
sig: margin(cards:int[])->int
time: O(n²)
space: O(n)
decoys: O(n), O(2ⁿ), O(n³)
limits: up to 2,000 cards; values from -1,000 to 1,000
---
A row of numbered cards lies face up. Two players take turns, and each turn a player must take the card at the left end or the right end of the row. A card adds its number to your score, and some numbers are negative.

Both play as well as possible to finish as far ahead of the other as they can.

Return the first player's score minus the second's. It may be negative or zero. With no cards, return `0`.
== cases
[4, 9, 3] => -2
[5, 1] => 4
[] => 0
[-3] => -3
[2, 2] => 0
[3, 1, 5, 2] => 5
[-1, -5, -2] => -4
[1, 2] => 1
== notes
Whichever end you take, the 9 is opened for your opponent: 4 - 9 + 3.
Take the 5 and leave the 1.
No cards, no scores.
== hint
After your first turn, what game is your opponent playing, and who is ahead in it?
== hint
The rest is the same game on a shorter row with the players swapped. So if the best margin on what's left is `m` for whoever moves, your margin is the card you took minus `m`.
== hint
Solve every unbroken stretch of the row, shortest first. A stretch of length `L` needs only the two stretches of length `L − 1` inside it, so one list indexed by the left end is enough.
== solution
def margin(cards):
    n = len(cards)
    best = cards[:]
    for size in range(2, n + 1):
        for i in range(n - size + 1):
            j = i + size - 1
            best[i] = max(cards[i] - best[i + 1], cards[j] - best[i])
    return best[0] if n else 0
== brute
def margin(cards):
    def play(left, right, sign):
        if left > right:
            return 0
        options = [sign * cards[left] + play(left + 1, right, -sign), sign * cards[right] + play(left, right - 1, -sign)]
        return max(options) if sign == 1 else min(options)
    return play(0, len(cards) - 1, 1)
== wrong
def margin(cards):
    left, right, total, sign = 0, len(cards) - 1, 0, 1
    while left <= right:
        if cards[left] >= cards[right]:
            total += sign * cards[left]
            left += 1
        else:
            total += sign * cards[right]
            right -= 1
        sign = -sign
    return total
== gen
def gen(rng, n): return [[rng.randint(-5, 9) for _ in range(n)]]
def big(rng): return [[rng.randint(-1000, 1000) for _ in range(2000)]]
== slow
def margin(cards):
    def play(i, j):
        if i > j:
            return 0
        return max(cards[i] - play(i + 1, j), cards[j] - play(i, j - 1))
    return play(0, len(cards) - 1)
== approach
Taking the bigger end is what most people try first. It fails because a card also **uncovers** another one for your opponent.

So try both ends and let the opponent answer as well as they can. Recursion does that, but it branches in two at every turn: 2ⁿ games. Yet "left card taken, then right" and "right card taken, then left" leave the same row, and it gets solved again each time.

What's left is always an unbroken stretch, and there are only about n²/2 of them. And you don't need two scores. Store one number per stretch: how far ahead the player **about to move** can finish. After you take a card, the opponent is that player, so their margin counts against you.

1. A single card: the margin is the card.
2. For longer stretches, take the larger of `left card − margin(rest)` and `right card − margin(rest)`.
3. Go by length, so shorter stretches are ready.
4. `best[i]` holds the stretch starting at `i`. When updating it, `best[i]` still has the shorter stretch at the same start, and `best[i+1]` the one starting a card later.

There are O(n²) stretches at constant cost each. Only one list of length n is kept.
== pitfalls
**Grabbing the larger end.** With `[4, 9, 3]` there's no way to get the 9, and with `[3, 2, 20, 4]` greed takes the 4 and hands over the 20, where taking the 3 first wins the 20.

**Adding the opponent's margin.** It's subtracted: their lead is your loss.

**Letting a player pass.** With `[-3]` the first player must take it.

**Looping `i` downwards.** `best[i + 1]` would already describe the longer stretch.
== follow
Return the first player's actual score.
The two scores add up to the total of all cards, and you know their difference. So the first score is `(total + margin) // 2`, which is always a whole number. No extra table is needed.
== draw
cards = [3, 1, 5, 2]
n = len(cards)
best = cards[:]
show(3, array(cards), array(best, "best"), note="A stretch of one card: the player to move takes it, so the margin is the card itself.")
for size in range(2, n + 1):
    for i in range(n - size + 1):
        j = i + size - 1
        a, b = cards[i] - best[i + 1], cards[j] - best[i]
        extra = {"ask": ("What is the margin for the whole row?", [str(max(a, b)), str(min(a, b)), str(cards[j])])} if size == n else {}
        show(6, array(cards, window=(i, j), hi=[i, j]), array(best, "best", hi=[i, i + 1]), vars(size=size), note=f"Stretch {cards[i:j + 1]}. Take {cards[i]} and the opponent leads by {best[i + 1]} on the rest, or take {cards[j]} and they lead by {best[i]}.", **extra)
        best[i] = max(a, b)
        show(7, array(cards, window=(i, j)), array(best, "best", ok=i), vars(left=a, right=b), note=f"The left end gives {a}, the right end {b}. Store {best[i]} at position {i}.")
show(8, array(cards), vars(answer=best[0]), note=f"`best[0]` now covers the whole row: the first player finishes {best[0]} ahead.")
