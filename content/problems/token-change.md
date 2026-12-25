---
title: Paying in tokens
pattern: Dynamic programming
level: 2
core: yes
lesson: dsa/dynamic-programming
sig: fewest(tokens:int[], score:int)->int
time: O(n · k)
space: O(n)
decoys: O(k log k), O(2ⁿ), O(n²)
limits: 0 to 12 token values, each from 1 to 10,000; n is the score, 0 to 10,000; k is the number of token values
---
An arcade sells a prize for exactly `score` points, paid in tokens. `tokens` lists the values that exist, and you have as many of each as you want. No change is given. Return the fewest tokens that add up to exactly `score`. Return -1 if no combination does, including when there are no token values at all. A score of 0 needs 0 tokens. The list may repeat a value.
== cases
[1, 3, 4], 6 => 2
[5, 3], 7 => -1
[2, 5], 0 => 0
[], 3
[], 0
[2], 8
[7, 2], 11
[5, 5, 1], 12
[10], 5
[1, 5, 6, 9], 11
== notes
Two tokens of 3. Starting with the 4 would need 4, 1, 1.
No mix of 5s and 3s makes 7.
Nothing to pay.
== hint
Is it always right to use the biggest token that fits? Try making 6 from tokens worth 1, 3 and 4.
== hint
Whatever token you put down last, the rest of the payment must itself be the fewest possible for the smaller amount.
== hint
Work out the fewest tokens for every amount from 0 up to the score, each from amounts you've already done.
== solution
def fewest(tokens, score):
    inf = float("inf")
    best = [0] + [inf] * score
    for amount in range(1, score + 1):
        for token in tokens:
            if token <= amount and best[amount - token] + 1 < best[amount]:
                best[amount] = best[amount - token] + 1
    return best[score] if best[score] < inf else -1
== brute
def fewest(tokens, score):
    seen, layer, used = {0}, {0}, 0
    while layer:
        if score in layer: return used
        layer = {a + t for a in layer for t in tokens if a + t <= score} - seen
        seen |= layer; used += 1
    return -1
== gen
def gen(rng, n): return [[rng.randint(1, 9) for _ in range(rng.randint(0, 4))], rng.randint(0, 4 * n)]
def big(rng): return [[7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], 10000]
== slow
def fewest(tokens, score):
    def go(amount):
        if amount == 0:
            return 0
        return min((1 + go(amount - t) for t in tokens if t <= amount), default=float("inf"))
    found = go(score)
    return found if found < float("inf") else -1
== wrong
def fewest(tokens, score):
    used = 0
    for t in sorted(tokens, reverse=True):
        used += score // t
        score %= t
    return used if score == 0 else -1
== approach
The quick guess is to keep taking the largest token that fits. For 6 with tokens 1, 3 and 4 it takes 4, 1, 1, three tokens, while 3 and 3 needs two. An early choice can leave an awkward rest, so every choice of token has to be considered.

Doing that by recursion, try each token and solve the smaller amount. The same amounts come up through many orders of tokens and are solved again each time, so the work grows exponentially.

There are only `score` different amounts. Solve each once, smallest first. In a best payment of amount a, remove any one token t. What's left must be a best payment of a - t, or you could swap in a better one and improve the whole. So `best(a)` is 1 plus the smallest `best(a - t)` over tokens t that fit.

1. Set `best[0] = 0` and everything else to infinity.
2. For each amount, try every token and keep the smallest result.
3. If `best[score]` is still infinity, nothing adds up to it: return -1.

With n as the score and k token values, that's n × k checks, so O(n · k) time, and one list of n + 1 numbers, so O(n) space.
== pitfalls
- Greedy, largest first. `[1, 3, 4]` with 6 gives 3 instead of 2. It can even miss a payment: `[5, 3]` with 9 is three 3s.
- Using -1 or 0 to mean "can't be made" inside the list. A minimum would then pick it. Use infinity and convert at the end.
- Making the list `score` long instead of `score + 1`.
- Looking up `best[amount - token]` for a token bigger than the amount. In Python a negative index silently reads from the end.
== follow
Count the number of different combinations that make the score, where order doesn't matter.
Keep `count[0] = 1`, loop over the token values on the **outside** and the amounts on the inside, adding `count[a - t]` to `count[a]`. Because each value is finished before the next starts, every combination is built in one fixed order and counted once. Swapping the loops counts orderings instead. Repeated values in the list must be removed first.
== draw
tokens, score = [1, 3, 4], 6
inf = float("inf"); best = [0] + [inf] * score
def pic(a, src=None): return array(best, name="fewest tokens for each amount", hi=a, ok=src)
show(3, pic(0), vars(tokens=tokens), note="Amount 0 needs no tokens. Every other amount is unknown, shown as ∞.")
for a in range(1, score + 1):
    tried = []
    for t in tokens:
        if t <= a:
            tried.append(f"a {t} after amount {a - t} gives {best[a - t] + 1}")
            best[a] = min(best[a], best[a - t] + 1)
    show(7, pic(a, [a - t for t in tokens if t <= a]), vars(amount=a, fewest=best[a]), note=f"For {a}: " + ", ".join(tried) + f". The smallest is {best[a]}.", ask=("Next is 6. Largest first would use 4, 1, 1. What is the true minimum?", ["2", "3"]) if a == 5 else None)
show(8, pic(score, [3]), vars(answer=best[score]), note=f"Six takes {best[score]} tokens: a 3 on top of the best payment for 3.")
