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
limits: 2 to 10,000 prices; prices may be negative (refunds); exactly one pair works
---
A voucher must be spent exactly. Given the prices in a shop, return the positions of the two different items that add up to `target`, smaller position first. There's always exactly one such pair.
== cases
[4, 9, 2, 8], 11 => [1, 2]
[5, 5], 10 => [0, 1]
[-3, 8, 1, 20], 17 => [0, 3]
[1, 6, 3], 9
== notes
9 + 2 = 11, at positions 1 and 2.
== hint
When you look at a price, which exact price would complete the pair?
== hint
Keep a dictionary from price to position, and look up the partner before storing the current one.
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
    xs = [2 * k for k in range(10000)]; rng.shuffle(xs); xs[17] = 1; xs[9000] = 100001; return [xs, 100002]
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
Checking all pairs is O(n²). But for each price `p` you know exactly what you need: `target - p`. A dictionary answers "have I passed it, and where?" in one step, so a single walk is enough.
== pitfalls
Look up **before** you store, or an item can pair with itself. Return positions, not prices.
== follow
What if the list is sorted and you can't use extra memory?
Two pointers from both ends: O(n) time and O(1) space.
== follow
What if there can be several pairs and you need them all?
Store a list of positions per price, and take care with equal prices.
