---
title: Every pizza you could order
pattern: Backtracking
level: 1
core: yes
lesson: dsa/backtracking
sig: toppings(names:str[])->str[][]
cmp: deepset
time: O(n · 2ⁿ)
space: O(n)
decoys: O(n²), O(2ⁿ), O(n · n!)
limits: 0 to 12 toppings; all names are different
---
A pizza shop wants to print its whole secret menu. Each topping in `names` can go on a pizza once or be left off. Return every possible selection, each as a list of names.

The plain pizza, with nothing on it, counts. So does the one with everything. The same toppings in another order are the same pizza, so list it only once. The selections, and the names inside each, may come in any order. With no toppings, the only selection is the empty one.

(Space is counted without the output.)
== cases
["basil", "egg"] => [[], ["basil"], ["egg"], ["basil", "egg"]]
["ham"] => [[], ["ham"]]
[] => [[]]
["ham", "egg", "olive"]
== notes
Neither, one of the two, or both.
One topping is either left off or put on.
Nothing to choose, so the plain pizza is the only one.
== hint
Stand at the counter with three toppings. How many separate questions do you answer to describe one pizza?
== hint
Each topping is one yes or no question. If you always ask them in the same order, each pizza comes from exactly one set of answers.
== hint
Keep track of which topping you're deciding about, and one list of the toppings you've said yes to. Save a copy when there's nothing left to decide, and take a topping off again before trying the other answer.
== solution
def toppings(names):
    out = []
    chosen = []

    def decide(i):
        if i == len(names):
            out.append(chosen[:])
            return
        decide(i + 1)
        chosen.append(names[i])
        decide(i + 1)
        chosen.pop()

    decide(0)
    return out
== brute
def toppings(names):
    return [[x for i, x in enumerate(names) if mask >> i & 1] for mask in range(1 << len(names))]
== gen
def gen(rng, n): return [rng.sample(["ham", "egg", "olive", "basil", "corn", "onion", "tuna", "feta", "fig"], n - 1)]
== wrong
def toppings(names):
    out, chosen = [], []
    def decide(i):
        if i == len(names):
            out.append(chosen)
            return
        decide(i + 1)
        chosen.append(names[i])
        decide(i + 1)
        chosen.pop()
    decide(0)
    return out
== approach
A first try often grows pizzas one topping at a time: from every pizza, add any topping it doesn't have yet. That makes ham then egg, and later egg then ham. It's the same pizza built twice, and with 10 toppings the full pizza is built 3,628,800 times. A set can throw the copies away, but the work is already done.

The repeat comes from choosing **which topping comes next**. A pizza doesn't care about order. So ask about each topping once, in a fixed order: on or off?

1. `decide(i)` answers the question for topping `i`.
2. First leave it off and go to `i + 1`.
3. Then put it on, go to `i + 1`, and take it off again.
4. When `i` reaches the end, every question has an answer. Save a copy.

Why is each pizza listed exactly once? A pizza fixes the answer to every question, so one path of answers leads to it. Two different paths differ in some answer, so they end at different pizzas.

There are 2ⁿ pizzas and copying one takes up to n steps, which gives O(n · 2ⁿ). You can't do better, because that's the size of the answer. Besides the output you hold one list and n waiting calls: O(n).
== pitfalls
- Saving `chosen` instead of `chosen[:]`. There's only one list, and it ends up empty, so `["ham"]` gives `[[], []]`.
- Forgetting `chosen.pop()`. Ham stays on for later pizzas: `["ham", "egg"]` gives lists with toppings repeated or missing.
- Returning `[]` for `[]`. No toppings still allows one pizza, the plain one, so the answer is `[[]]`.
== follow
The list of names can contain the same topping twice, and a double helping is a different pizza. How do you avoid printing a pizza twice?
Sort the names so equal ones sit together. Then decide **how many** of each different name to use, from none up to the number you have. Each pizza is one choice of counts, so it appears once.
== draw
names = ["ham", "egg", "olive"]
out_, chosen = [], []
def pic(i, **kw): return (array(names, name="toppings", hi=i if i < len(names) else None, **kw), stack(chosen, "chosen"), vars(saved=len(out_)))
show(14, *pic(0), note="Three yes or no questions, asked left to right. That makes 2 × 2 × 2 = 8 pizzas.")
def decide(i):
    if i == len(names):
        out_.append(chosen[:])
        what = " and ".join(chosen) or "the plain pizza"
        show(7, *pic(i), note=f"No questions left, so this is a finished pizza: {what}. A copy is saved, because `chosen` will keep changing.")
        return
    decide(i + 1)
    chosen.append(names[i])
    ask = ("Ham is now on. What is the next pizza saved?", ["ham alone", "ham and egg", "ham, egg and olive"]) if chosen == ["ham"] else None
    show(10, *pic(i), note=f"Everything without {names[i]} here is done. Now put {names[i]} on and ask the later questions again.", ask=ask)
    decide(i + 1)
    chosen.pop()
decide(0)
show(15, *pic(3), note="Each of the 8 sets of answers was followed once, so no pizza is missing or listed twice.")
