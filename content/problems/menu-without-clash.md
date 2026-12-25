---
title: Two dishes that don't clash
pattern: Bits
level: 3
core: no
lesson: dsa/bits
sig: menu(dishes:str[])->int
time: O(n² + total letters)
space: O(n)
decoys: O(n log n), O(n³), O(2ⁿ)
limits: up to 2,000 dishes; each recipe has 1 to 200 lowercase letters
---
At a potluck, each dish comes with its recipe as a string of letters. Every letter is one spoonful, and the letter says of which ingredient, so `"aab"` is three spoonfuls of two ingredients.

The host wants to serve two dishes on one plate. They may not share any ingredient, and the plate should hold as many spoonfuls as possible. Return that number. If no two dishes can share a plate, or there are fewer than two dishes, return 0.
== cases
["abc", "dd", "cd", "efg"] => 6
["aab", "ba", "b"] => 0
["kkkk", "m", "kmm", "nn"] => 6
[] => 0
["abc"] => 0
["xy", "xy", "z"] => 3
["az", "by", "za", "cccccc"] => 8
== notes
"abc" and "efg" share nothing and give 3 + 3 spoonfuls.
Every dish uses b, so no two can be served together.
"kkkk" goes with "nn" for 6. Repeated letters count as spoonfuls but are still one ingredient.
== hint
To decide whether two dishes clash, do you care how many spoonfuls of an ingredient each one has, or their order?
== hint
There are only 26 possible ingredients, so the set of them fits in one integer with one bit per letter. Two sets share nothing when `a & b == 0`.
== hint
Build each dish's integer once, before comparing pairs. Keep it next to the dish's length, and for each pair without a common bit update the best sum.
== solution
def menu(dishes):
    seen = []
    best = 0
    for dish in dishes:
        mask = 0
        for letter in dish:
            mask |= 1 << (ord(letter) - ord("a"))
        for other, size in seen:
            if mask & other == 0:
                best = max(best, len(dish) + size)
        seen.append((mask, len(dish)))
    return best
== brute
def menu(dishes):
    return max([len(a) + len(b) for i, a in enumerate(dishes) for b in dishes[i + 1:] if not set(a) & set(b)], default=0)
== gen
def gen(rng, n):
    return [["".join(rng.choice("abcdez") for _ in range(rng.randint(1, 4))) for _ in range(n - 1)]]
def big(rng):
    return [["".join(rng.choice("abcdefghijklm" if k % 2 else "nopqrstuvwxyz") for _ in range(rng.randint(100, 120))) for k in range(2000)]]
== slow
def menu(dishes):
    best = 0
    for i in range(len(dishes)):
        for j in range(i + 1, len(dishes)):
            clash = False
            for letter in dishes[i]:
                if letter in dishes[j]:
                    clash = True
                    break
            if not clash:
                best = max(best, len(dishes[i]) + len(dishes[j]))
    return best
== wrong
def menu(dishes):
    best = 0
    for i in range(len(dishes)):
        for j in range(i + 1, len(dishes)):
            if not set(dishes[i]) & set(dishes[j]):
                best = max(best, len(set(dishes[i])) + len(set(dishes[j])))
    return best
== wrong
def menu(dishes):
    items = []
    for dish in dishes:
        mask = 0
        for letter in dish:
            mask += 1 << (ord(letter) - ord("a"))
        items.append((mask, len(dish)))
    return max([a[1] + b[1] for i, a in enumerate(items) for b in items[i + 1:] if not a[0] & b[0]], default=0)
== approach
The first idea is to take every pair of dishes and look for each letter of one inside the other. The pairs can't be avoided here, but the letter checking can. It reads the same recipes again for every partner: with 2,000 dishes, each recipe is scanned 1,999 times.

What does a clash depend on? Only on *which* ingredients a dish uses. Order and amounts don't matter. There are 26 letters, so that set fits in the lowest 26 bits of one integer: bit 0 for `a`, bit 1 for `b`, and so on.

`mask |= 1 << k` switches bit `k` on, and switching it on twice changes nothing, which is what a set should do. For two dishes, `x & y` keeps the bits that are on in both. So the dishes share nothing exactly when `x & y == 0`, a single operation whatever the recipe length.

1. For each dish, build its mask.
2. Compare it with the masks of all earlier dishes.
3. Where the result is 0, try the two lengths as the new best.
4. Store the mask and length.

Building the masks reads every letter once, and there are about n² / 2 pairs, so the time is O(n² + total letters). One pair of numbers per dish gives O(n) space.
== pitfalls
Use `|`, not `+`, to build the mask. For `["aab", "ba", "b"]`, adding `a` twice carries into the bit of `b`, and the sets come out wrong.

The plate counts spoonfuls, not different ingredients. In `["kkkk", "nn"]` the answer is 6, not 2.

A dish can't be paired with itself, so `["abc"]` gives 0. Comparing each dish only with earlier ones takes care of that. Two separate dishes with the same recipe clash anyway.
== follow
There are a million dishes but the recipes only use the letters `a` to `p`. Can you avoid comparing all pairs?
There are only 2¹⁶ possible masks, so keep the longest dish for each. Then, for every set of letters, work out the longest dish that uses only letters from it, filling larger sets from smaller ones in 16 · 2¹⁶ steps. Each dish's best partner is the entry for the letters it doesn't use.
== draw
dishes = ["abc", "dd", "cd", "efg", "ab"]
b = lambda m: format(m, "07b")
letters = "gfedcba"
seen, best, rows = [], 0, []
show(3, array(dishes), vars(best=0), note="No dish looked at yet. Masks are written with `a` on the right: the bits stand for g f e d c b a.")
for i, dish in enumerate(dishes):
    mask = 0
    for letter in dish: mask |= 1 << (ord(letter) - ord("a"))
    show(7, array(dishes, hi=i), table({d: b(m) for d, m, _ in rows}, name="earlier masks"), vars(dish=dish, mask=b(mask), best=best), note=f'Build the mask of "{dish}": one bit on for each different letter.' + (" The second d switches on a bit that is on already." if dish == "dd" else ""))
    old = best
    for other, size in seen:
        if mask & other == 0: best = max(best, len(dish) + size)
    if rows:
        free = [d for d, m, _ in rows if m & mask == 0]
        show(10, array(dishes, hi=i, ok=[dishes.index(d) for d in free]), vars(mask=b(mask), best=best), note=(f'Masks with no bit in common with "{dish}": {", ".join(free)}.' if free else f'Every earlier mask shares a bit with "{dish}".') + (f" The best plate grows to {best}." if best > old else f" The best stays {best}."), ask=('Which earlier dishes can go with "efg"?', ["all three", "only \"dd\"", "none"]) if dish == "cd" else None)
    seen.append((mask, len(dish))); rows.append((dish, mask, len(dish)))
show(12, array(dishes, ok=[0, 3]), vars(best=best), note=f'The largest plate holds {best} spoonfuls, for example "abc" with "efg".')
