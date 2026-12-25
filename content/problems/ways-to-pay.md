---
title: Ways to pay
pattern: Knapsack
level: 2
core: yes
lesson: dsa/knapsack
sig: ways(coins:int[], price:int)->int
time: O(n · A)
space: O(A)
decoys: O(2ⁿ), O(n · A²), O(n log A)
limits: up to 20 different coin values, each from 1 to 5,000; 0 ≤ price ≤ 5,000 (that's A); the answer is below 2⁵³
---
A vending machine takes a few kinds of coin, and you have as many of each as you like. In how many different ways can you pay `price` exactly, without any change?

Two ways are different only if they use a different number of some coin. The order you put the coins in doesn't matter. The coin values are all different. A price of 0 can be paid in exactly one way, with no coins. If the price can't be made, or there are no coins and the price is above 0, return 0.
== cases
[2, 3, 7], 12 => 4
[4, 6], 9 => 0
[5, 10], 0 => 1
[], 3
[1], 5
[3], 3
[1, 2, 3], 4
[7, 3], 2
[2, 5, 3], 10
== notes
Six 2s, or three 2s with two 3s, or four 3s, or one each of 2, 3 and 7.
Even coins can't make an odd price.
The one way is to pay nothing.
== hint
Take one particular coin value. How could you sort all the ways of paying according to what they do with it?
== hint
Either a way uses none of that coin, or it uses at least one. Removing one leaves a way of paying a smaller price with the same coins still allowed.
== hint
Keep a count for every amount from 0 to the price. Bring in one coin value at a time, and finish it completely before you start the next.
== solution
def ways(coins, price):
    count = [1] + [0] * price
    for coin in coins:
        for amount in range(coin, price + 1):
            count[amount] += count[amount - coin]
    return count[price]
== brute
def ways(coins, price):
    def go(i, left):
        if i == len(coins): return 1 if left == 0 else 0
        return sum(go(i + 1, left - k * coins[i]) for k in range(left // coins[i] + 1))
    return go(0, price)
== gen
def gen(rng, n): return [rng.sample(range(1, 9), rng.randint(0, 4)), rng.randint(0, 14)]
def big(rng): return [[1, 2, 5, 10, 20, 50, 100, 200], 5000]
== slow
def ways(coins, price):
    def go(i, left):
        if left == 0: return 1
        if i == len(coins) or left < 0: return 0
        return go(i, left - coins[i]) + go(i + 1, left)
    return go(0, price)
== wrong
def ways(coins, price):
    count = [1] + [0] * price
    for amount in range(1, price + 1):
        count[amount] = sum(count[amount - c] for c in coins if c <= amount)
    return count[price]
== approach
The first idea is to try, for each coin value, every number of copies that still fits, and count the times the total comes out right. That's correct, but it lists the ways one at a time, and it keeps reaching the same position: "what's left is 6, and only these coins remain".

Count instead of listing. Let `count[a]` be the number of ways to make amount a with the coin values brought in so far. With none, only amount 0 has a way: `count[0] = 1`.

Now add a coin of value c. Ways to make a split into two groups with no overlap:

- those that don't use c: the number already in `count[a]`
- those that use c at least once: take one c away and you have a way to make a − c, which may still use c

So add `count[a - c]` to `count[a]`, walking a **upwards**, so `count[a - c]` already includes coin c.

Handling one coin value completely before the next fixes an order, so each mix is counted once. That's O(n · A) time and O(A) space.
== pitfalls
Putting the amount loop outside and the coin loop inside counts orders: for [1, 2, 3] and 4 it gives 7, but there are 4 mixes.

Walking the amounts downwards allows each coin only once: [1] with price 5 would give 0.

Starting with `count[0] = 0` makes every answer 0, because every way is built on top of the empty one.
== follow
Each coin can now be used at most once. What changes?
Walk the amounts downwards, from the price to the coin's value. Then `count[a - c]` still describes the ways without this coin, so it's added at most once. Time and space stay the same.
== draw
coins = [2, 3, 5]; price = 7
count = [1] + [0] * price
row = lambda **kw: array(count, name="ways to make each amount", **kw)
show(2, array(coins, name="coins"), row(ok=0), note="No coin brought in yet. Amount 0 has one way, the empty payment. The positions are the amounts.")
for i, c in enumerate(coins):
    for a in range(c, price + 1):
        had, add = count[a], count[a - c]
        count[a] += count[a - c]
        extra = {}
        if (c, a) == (3, 6): extra["ask"] = ("Coin 3, amount 6. What is the new count?", [str(had + add), str(add), str(had + add + 1)])
        if (c, a) == (5, 7): extra["ask"] = ("Coin 5, amount 7. What is the new count?", [str(had + add), str(had + 1 + add), str(add)])
        show(5, array(coins, name="coins", hi=i, ok=range(i)), row(hi=a, ok=a - c), note=f"Coin {c}, amount {a}: {had} way(s) without this coin, plus {add} from amount {a - c} with one {c} on top. Now {count[a]}.", **extra)
show(6, array(coins, name="coins", ok=range(3)), row(ok=price), note=f"There are {count[price]} ways to pay {price}: 2 + 5 and 2 + 2 + 3.")
