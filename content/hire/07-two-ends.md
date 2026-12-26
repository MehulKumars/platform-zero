---
title: Two positions in one list
goal: Use two pointers or a sliding window instead of trying every pair.
min: 20
v: 2
needs: js/maps-sets, js/array-methods
---
A shop builds gift boxes from two items. The prices are already sorted, cheapest first, and the buyer has 20 to spend. Which two items add up to exactly 20?

@pic A sorted price list
<svg viewBox="0 0 460 100">
  <rect class="box" x="10" y="20" width="56" height="48" rx="8"/>
  <text x="38" y="50">3</text>
  <rect class="box" x="74" y="20" width="56" height="48" rx="8"/>
  <text x="102" y="50">6</text>
  <rect class="box" x="138" y="20" width="56" height="48" rx="8"/>
  <text x="166" y="50">8</text>
  <rect class="box" x="202" y="20" width="56" height="48" rx="8"/>
  <text x="230" y="50">11</text>
  <rect class="box" x="266" y="20" width="56" height="48" rx="8"/>
  <text x="294" y="50">14</text>
  <rect class="box" x="330" y="20" width="56" height="48" rx="8"/>
  <text x="358" y="50">19</text>
  <rect class="box" x="394" y="20" width="56" height="48" rx="8"/>
  <text x="422" y="50">23</text>
  <text class="soft" x="38" y="92">first</text>
  <text class="soft" x="422" y="92">last</text>
</svg>
== alt
Seven prices in rising order: 3, 6, 8, 11, 14, 19 and 23.
@end

A lookup table would work. But the list is sorted, and that lets you do it with no extra memory: keep two positions, one at each end.

@predict js How many different pairs are there among 7 items?
let pairs = 0;
for (let i = 0; i < 7; i++) {
  for (let j = i + 1; j < 7; j++) pairs += 1;
}
console.log(pairs);
== options
21
49
14
== output
21
== why
Each of the 7 pairs with the 6 others, and each pair was counted twice: 7 times 6 over 2. With 7,000 items it's about 24 million, so trying them all stops being an option.
@end

## Walk in from both ends

A **pointer** here is a variable that holds a position in the list. Put one on the smallest and one on the largest, and look at their sum.

@word ~pointer, pointers :: A variable that holds a position in a list, such as `left = 0`.

@viz Looking for two prices that make 20
Watch which pointer moves and why.
== code
let left = 0, right = prices.length - 1;
while (left < right) {
  const sum = prices[left] + prices[right];
  if (sum === target) return [left, right];
  if (sum > target) right -= 1;
  else left += 1;
}
return null;
== draw
p = [3, 6, 8, 11, 14, 19, 23]; target = 20
l, r = 0, len(p) - 1
dead = []
show(1, array(p, left=l, right=r), vars(target=target), note="Start with the cheapest and the dearest.")
while l < r:
    s = p[l] + p[r]
    view = lambda: (array(p, left=l, right=r, hi=[l, r], dim=dead), vars(target=target, sum=s))
    if s == target:
        show(4, array(p, left=l, right=r, ok=[l, r], dim=dead), vars(target=target, sum=s), note=f"`{p[l]} + {p[r]} = {s}`. Found, without looking at most of the pairs.")
        break
    if s > target:
        ask = ("The sum is too big. Which pointer should move?", ["right, one step left", "left, one step right"]) if not dead else None
        show(5, *view(), note=f"`{p[l]} + {p[r]} = {s}` is too big. Even the cheapest partner is too much for {p[r]}, so {p[r]} can't be in any answer. Move `right` in.", ask=ask)
        dead.append(r); r -= 1
    else:
        show(6, *view(), note=f"`{p[l]} + {p[r]} = {s}` is too small. Even the dearest partner left isn't enough for {p[l]}, so drop {p[l]}. Move `left` in.")
        dead.append(l); l += 1
@end

### Why nothing is missed

Each move throws away one price **for a reason**: no partner that's still in play could make it work. Say that reason aloud in the interview. It's the part that shows you didn't memorise it.

Each step removes one item, so there are at most `n - 1` steps: `O(n)` time and `O(1)` extra space.

@quiz The list arrives **not** sorted. What happens to this method?
- It works the same | "Too big, so drop the dearest" only makes sense when you know where the dearest is.
+ It can miss pairs, so you'd sort a copy first, or use a lookup table | Right. Sorting costs `O(n log n)`. The table costs memory and keeps the original positions.
- It runs forever | The pointers still meet. You'd get a wrong answer, which is worse than a crash.

@end

## One fast, one slow

The second shape: both pointers start at the front. One reads every item, the other marks where the next one worth keeping goes. Here it removes repeats from a sorted list of visitor numbers, without a second array.

@walk js Squeezing out repeats
== code
const seats = [2, 2, 3, 5, 5, 5, 8];
let write = 1;
for (let read = 1; read < seats.length; read++) {
  if (seats[read] !== seats[write - 1]) {
    seats[write] = seats[read];
    write += 1;
  }
}
console.log(seats.slice(0, write).join());
== step 2
| write = 1
| row seats: 2 | 2 | 3 | 5 | 5 | 5 | 8
The first number is always kept, so the next free place is position 1.
== step 3 4
| read = 1
`seats[1]` is 2, the same as the last kept one. Skip it.
== step 4 5 6
| read = 2
| write = 2
| row seats: 2 | 3 | 3 | 5 | 5 | 5 | 8
3 is new. It's written at position 1, over a repeat we no longer need.
== step 4 5 6
| read = 3
| write = 3
| row seats: 2 | 3 | 5 | 5 | 5 | 5 | 8
5 is new and goes to position 2.
== step 3 4
| read = 5
| ask: read is 4, then 5. Both hold 5. Does write move? :: No, 5 is already kept | Yes, twice
Repeats are read and ignored.
== step 4 5 6
| read = 6
| write = 4
| row seats: 2 | 3 | 5 | 8 | 5 | 5 | 8
8 is new. Everything from position 4 on is left over.
== step 9
| out: 2,3,5,8
The first `write` items are the answer. One pass, no second array.
@end

## A window that slides

The third shape: the two positions mark the ends of a stretch, a **window**. The right end takes in one item at a time. When the window breaks a rule, the left end moves until it's fine again.

@word ~window, windows :: The stretch of a list or text between two positions, which grows on the right and shrinks on the left.

@viz The longest run of different letters
The rule: no letter twice inside the window.
== code
const inside = new Set();
let left = 0, best = 0;
for (let right = 0; right < word.length; right++) {
  while (inside.has(word[right])) {
    inside.delete(word[left]);
    left += 1;
  }
  inside.add(word[right]);
  best = Math.max(best, right - left + 1);
}
== draw
word = list("kayaking"); inside = []; l = 0; best = 0
asked = False
for r, c in enumerate(word):
    while c in inside:
        show(5, array(word, left=l, right=r, bad=r, window=(l, r - 1)), vars(best=best), note=f"`{c}` is already inside. Drop `{word[l]}` from the left.")
        inside.remove(word[l]); l += 1
    inside.append(c); best = max(best, r - l + 1)
    ask = None
    if r == 3 and not asked:
        ask = ("The next letter is k. Is k in the window y a?", ["no, so the window just grows", "yes, so the left end moves"]); asked = True
    show(9, array(word, left=l, right=r, hi=r, window=(l, r)), vars(best=best), note=f"`{c}` joins. The window is {r - l + 1} long.", ask=ask)
show(9, array(word, window=(2, 7), ok=range(2, 8)), vars(best=best), note="The longest was `yaking`, 6 letters. Each letter went in once and came out at most once: `O(n)`.")
@end

The `while` matters. One letter may have to push the left end several places.

## Which one, and then build it

@sort Which shape fits the question?
== buckets
From both ends
One fast, one slow
Sliding window
== items
1 Is this text the same backwards? | Compare the first and last letters, then move inwards.
3 The longest stretch of days under a spending limit | "Longest stretch" is a window.
2 Move all the zeros in a list to the end, without a new list | Read everything, write the keepers.
1 Two heights in a sorted list that add to 300 | Sorted, a pair, a target.
3 The shortest run of words that holds all the search terms | "Run of" means a window again.
== why
Pairs in sorted data point at both ends. Tidying a list in place points at fast and slow. "Longest or shortest stretch" points at a window.
@end

@code js The best gift box
`prices` is sorted, cheapest first. Write `bestPair(prices, budget)`: the largest total of two **different** items that is at most `budget`, or `null` if no two fit. The catalogue is large.
== starter
function bestPair(prices, budget) {

}
== solution
function bestPair(prices, budget) {
  let left = 0, right = prices.length - 1, best = null;
  while (left < right) {
    const sum = prices[left] + prices[right];
    if (sum <= budget) {
      if (best === null || sum > best) best = sum;
      left += 1;
    } else {
      right -= 1;
    }
  }
  return best;
}
== tests
check("an exact total", bestPair([3, 6, 8, 11, 14], 20), 20);
check("the closest under", bestPair([3, 6, 8, 11, 14], 16), 14);
check("one item can't be used twice", bestPair([5, 30], 10), null);
check("nothing fits", bestPair([9, 9], 10), null);
check("a total of zero is still a total", bestPair([0, 0, 7], 0), 0);
check("fewer than two items", bestPair([4], 10), null);
let looks = 0;
const long = Array.from({ length: 2000 }, (_, i) => i * 2);
const watched = new Proxy(long, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
check("2,000 prices: right total", bestPair(watched, 3001), 3000);
check("2,000 prices: one walk, not every pair", looks <= 8000, true);
== wrong
function bestPair(prices, budget) {
  let best = null;
  for (let i = 0; i < prices.length; i++) {
    for (let j = i + 1; j < prices.length; j++) {
      const sum = prices[i] + prices[j];
      if (sum <= budget && (best === null || sum > best)) best = sum;
    }
  }
  return best;
}
== wrong
function bestPair(prices, budget) {
  let left = 0, right = prices.length - 1, best = 0;
  while (left < right) {
    const sum = prices[left] + prices[right];
    if (sum <= budget) {
      best = Math.max(best, sum);
      left += 1;
    } else right -= 1;
  }
  return best || null;
}
== hint
If the two ends are over budget, which of them can never be used? If they're within it, which one could give something bigger?
== hint
Over budget: move `right` down. Otherwise record the sum, then move `left` up to try for more.
== why
"Nothing fits" and "a total of 0" are different answers, so `best` starts at `null` and not at 0. Testing `best || null` turns a real 0 into `null`.
@end

@code js Episodes on a flight
`minutes` is the length of each episode of a series, in order. You watch a run of episodes back to back, starting anywhere. Write `longestRun(minutes, free)`: the most episodes in a row that fit in `free` minutes. All lengths are above 0.
== starter
function longestRun(minutes, free) {

}
== solution
function longestRun(minutes, free) {
  let left = 0, total = 0, best = 0;
  for (let right = 0; right < minutes.length; right++) {
    total += minutes[right];
    while (total > free) {
      total -= minutes[left];
      left += 1;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
== tests
check("a run in the middle", longestRun([50, 20, 25, 20, 60], 70), 3);
check("everything fits", longestRun([10, 10, 10], 100), 3);
check("nothing fits", longestRun([90, 95], 60), 0);
check("an exact fit counts", longestRun([30, 30, 40], 60), 2);
check("no episodes", longestRun([], 60), 0);
check("a long one pushes out several", longestRun([10, 10, 10, 35, 5, 5, 5, 5], 40), 4);
let looks = 0;
const long = Array.from({ length: 3000 }, () => 1);
const watched = new Proxy(long, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
check("3,000 episodes: right", longestRun(watched, 2000), 2000);
check("3,000 episodes: each read about twice", looks <= 9000, true);
== wrong
function longestRun(minutes, free) {
  let total = 0, count = 0, best = 0;
  for (const m of minutes) {
    total += m;
    count += 1;
    if (total > free) {
      total = 0;
      count = 0;
    }
    best = Math.max(best, count);
  }
  return best;
}
== wrong
function longestRun(minutes, free) {
  let best = 0;
  for (let i = 0; i < minutes.length; i++) {
    let total = 0;
    for (let j = i; j < minutes.length; j++) {
      total += minutes[j];
      if (total <= free) best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
== hint
It's "longest stretch under a limit". What enters on the right, and what has to leave on the left?
== hint
Add `minutes[right]` to a running total. While the total is over `free`, take `minutes[left]` off and move `left`. Then compare the window's length with `best`.
== why
Throwing the whole window away when it overflows loses episodes that still fit: for `[50, 20, 25, 20]` with 70 minutes, the run `20, 25, 20` starts inside the window that overflowed. Shrinking from the left keeps them.

The window works here because lengths are positive: adding an episode never makes the total smaller. More of these are under Practice.
@end

@ask
? How do I know it's two pointers and not a lookup table?
Sorted input, or "do it without extra memory", points to pointers. "Return the original positions" of an unsorted list points to a table.
? Can a window work with negative numbers?
Not this one. Shrinking could raise the total, so "move the left end until it fits" stops being safe. Say that aloud if the numbers can be negative.
? Isn't the `while` inside the `for` O(n²)?
No. `left` only ever moves forwards, so over the whole run it moves at most `n` times.
@end

@card When can two pointers start at both ends? :: When the data is sorted, so that each comparison shows which end can never be part of an answer.
@card What are the two pointers in "fast and slow" doing? :: One reads every item, the other marks where the next item worth keeping is written.
@card Why is a sliding window O(n)? :: Both ends only move forwards, so each item enters once and leaves at most once.
