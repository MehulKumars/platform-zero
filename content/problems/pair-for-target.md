---
title: Two gifts, one voucher
pattern: Hashing
level: 1
core: yes
lesson: dsa/hashing
sig: find_pair(prices:int[], target:int)->int[]
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(log n)
limits: 2 to 20,000 prices; prices may be negative (refunds); exactly one pair works
---
You have a gift voucher that must be spent exactly, on two gifts. `prices` lists what each item in the shop costs, and `target` is the voucher's value. Return the positions of the two different items whose prices add up to `target`, smaller position first. Two items with the same price are still different items. There is always exactly one such pair, so the list has at least two prices.
== cases
[4, 9, 2, 8], 11 => [1, 2]
[5, 5], 10 => [0, 1]
[-3, 8, 1, 20], 17 => [0, 3]
[1, 6, 3], 9
== notes
9 + 2 = 11, at positions 1 and 2.
The two 5s are different items, so together they make 10.
A refund of -3 plus 20 gives 17.
== hint
You're holding one price. What exactly would the other item have to cost?
== hint
For each price there's only one partner that fits: `target - price`. The question becomes whether you've already passed it, and where.
== hint
Keep a dictionary from price to position. Look up the partner before you store the current price.
== solution
def find_pair(prices, target):
    seen = {}
    for i, p in enumerate(prices):
        if target - p in seen:
            return [seen[target - p], i]
        seen[p] = i
    return []
== brute
def find_pair(prices, target):
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            if prices[i] + prices[j] == target:
                return [i, j]
    return []
== gen
def gen(rng, n):
    while True:
        xs = [rng.randint(-20, 20) for _ in range(n + 1)]; i, j = rng.sample(range(n + 1), 2); t = xs[i] + xs[j]
        if sum(xs[a] + xs[b] == t for a in range(n + 1) for b in range(a)) == 1: return [xs, t]
def big(rng):
    xs = [2 * k for k in range(20000)]; rng.shuffle(xs); xs[19998] = 1; xs[19999] = 100001; return [xs, 100002]
== slow
def find_pair(prices, target):
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            if prices[i] + prices[j] == target:
                return [i, j]
    return []
== js
function find_pair(prices, target) {
  const seen = new Map();
  for (let i = 0; i < prices.length; i++) {
    const j = seen.get(target - prices[i]);
    if (j !== undefined) return [j, i];
    seen.set(prices[i], i);
  }
  return [];
}
== go
package main

func find_pair(prices []int, target int) []int {
	seen := map[int]int{}
	for i, p := range prices {
		if j, ok := seen[target-p]; ok {
			return []int{j, i}
		}
		seen[p] = i
	}
	return nil
}
== cpp
vector<int> find_pair(vector<int>& prices, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)prices.size(); i++) {
        auto it = seen.find(target - prices[i]);
        if (it != seen.end()) return {it->second, i};
        seen[prices[i]] = i;
    }
    return {};
}
== approach
Most people start by adding each price to every later price until a sum hits the target. For each item, that reads the rest of the shop again, only to answer one question: is a certain number in there? That's O(n²).

The number is known in advance. If you hold price `p`, the partner must cost exactly `target - p`. So there's nothing to search for by trying sums. You need a fast way to ask "have I seen this price, and at which position?", and a dictionary answers that in constant time on average.

1. Start with an empty dictionary from price to position.
2. Walk through the prices once.
3. If `target - p` is in the dictionary, return its position and the current one.
4. Otherwise store `p` with its position.

No pair can slip through. Call its two positions `a` and `b`, with `a` smaller. When the walk reaches `b`, the price at `a` has already been stored, so the lookup finds it. The stored position is also the earlier one, which puts the answer in the requested order.

Each item costs one lookup and one store, so the time is O(n). In the worst case nearly every price is stored before the partner appears: O(n) space.
== pitfalls
Storing before looking up lets an item pair with itself: for `[5, 1, 9]` with target 10 it would answer `[0, 0]` instead of `[1, 2]`.

Return positions, not prices: `[4, 9, 2, 8]` with target 11 gives `[1, 2]`, not `[9, 2]`.

Building the whole dictionary first and then searching can also match an item with itself, and with `[5, 5]` the second 5 overwrites the first one's position. Check that the two positions differ.

Skipping negative partners breaks refunds: `[-3, 8, 1, 20]` with target 17 needs -3.
== follow
What if the list is sorted and you can't use extra memory?
Put one position at each end. If the sum is too small, move the left one right, and if it's too big, move the right one left. That's O(n) time and O(1) space.
== follow
What if there can be several pairs and you need them all?
Store the list of positions for each price. At each item, output one pair for every stored partner position, then add yourself. The time is O(n) plus the number of pairs, which can reach O(n²) when many prices are equal.
== draw
prices = [8, 4, 13, 5, 7, 2]
target = 11
seen = {}
show(2, array(prices), table(seen, name="seen"), vars(target=target), note="`seen` will map each price already passed to its position.")
for i, p in enumerate(prices):
    want = target - p
    found = want in seen
    show(4, array(prices, hi=i, i=i), table(seen, name="seen", hi=want if found else None), vars(target=target, p=p, want=want), note=f"This item costs {p}, so its partner must cost {want}. " + ("That price was passed already." if found else f"{want} isn't in `seen`."), ask=("Which price would complete this one?", [str(want), str(target + p)]) if i in (1, 3) else None)
    if found:
        show(5, array(prices, ok=[seen[want], i]), table(seen, name="seen", hi=want), vars(target=target), note=f"{want} + {p} = {target}. Return [{seen[want]}, {i}], the earlier position first.")
        break
    seen[p] = i
    show(6, array(prices, hi=i, i=i), table(seen, name="seen", hi=p), vars(target=target), note=f"Remember that {p} is at position {i}, for a later item that needs it.")
