---
title: Recursion that remembers
goal: Turn a count-the-ways or best-of-all-choices question into a memo and then a table.
min: 20
v: 2
needs: js/closures, js/maps-sets, js/array-methods
---
A garden path is `n` metres long. You have paving slabs of 1 metre and of 2 metres. In how many different ways can you lay it, counting the order?

@pic A path of 3 metres: three ways
<svg viewBox="0 0 460 170">
  <rect class="main" x="10" y="12" width="140" height="36" rx="6"/>
  <rect class="main" x="160" y="12" width="140" height="36" rx="6"/>
  <rect class="main" x="310" y="12" width="140" height="36" rx="6"/>
  <text x="80" y="36">1</text>
  <text x="230" y="36">1</text>
  <text x="380" y="36">1</text>
  <rect class="main" x="10" y="66" width="140" height="36" rx="6"/>
  <rect class="mark" x="160" y="66" width="290" height="36" rx="6"/>
  <text x="80" y="90">1</text>
  <text x="305" y="90">2</text>
  <rect class="mark" x="10" y="120" width="290" height="36" rx="6"/>
  <rect class="main" x="310" y="120" width="140" height="36" rx="6"/>
  <text x="155" y="144">2</text>
  <text x="380" y="144">1</text>
</svg>
== alt
Three rows, each filling three metres: 1 1 1, then 1 2, then 2 1.
@end

@quiz How many ways are there for a path of 4 metres? Lay them out on paper.
- 4 | You're one short. Check the ones that start with a 2: `2 1 1` and `2 2`.
+ 5 | Right: `1111`, `112`, `121`, `211`, `22`.
- 8 | That would be the case if order didn't matter at all and every metre were a free choice.

@end

## Look at the first slab

The first slab is 1 metre or 2. If it's 1, what's left is a path of `n - 1`. If it's 2, what's left is `n - 2`. Every way falls in exactly one of the two, so the answer is their sum.

@rule A recursive answer needs two things
1. **The stopping cases,** small enough to answer by eye: a path of 0 has one way (lay nothing), a path of 1 has one.
2. **The step** that gets the answer from smaller ones: `ways(n) = ways(n - 1) + ways(n - 2)`.
@end

@predict js How many ways for 6 metres?
function ways(n) {
  if (n <= 1) return 1;
  return ways(n - 1) + ways(n - 2);
}
console.log(ways(6));
== options
13
12
8
== output
13
== why
Work upwards: 1, 1, 2, 3, 5, 8, 13 for 0 to 6 metres. Each is the sum of the two before.
@end

## The same work, again and again

That function is correct and very slow. Look at what `ways(4)` asks for.

@viz Every call of ways(4)
The number is `n`. Watch `ways(2)`.
== draw
level = [4, 3, 2, 2, 1, 1, 0, 1, 0]
show(tree([4, 3, 2, None, None, None, None], by="index"), note="`ways(4)` asks for `ways(3)` and `ways(2)`.")
show(tree([4, 3, 2, 2, 1, 1, 0], by="index", hi=[2, 3]), note="`ways(3)` asks for `ways(2)` as well. It's now asked for twice.", ask=("The second ways(2) has already been worked out. What does the plain code do?", ["works it all out again", "reuses the first answer"]))
show(tree(level, by="index", bad=[2, 5, 6]), note="Plain recursion does it all again. The three marked calls repeat work already done under `ways(3)`.")
@end

@predict js How many times is ways called for 20 metres?
let calls = 0;
function ways(n) {
  calls += 1;
  if (n <= 1) return 1;
  return ways(n - 1) + ways(n - 2);
}
ways(20);
console.log(calls);
== options
21891
40
400
== output
21891
== why
Only 21 different questions exist, 0 to 20, but plain recursion asks them over and over. Add 10 metres and the count grows about 120 times. Keep the answers and each is worked out once.
@end

## Remember the answers

A **memo** is a `Map` from question to answer. Before working something out, look there. After working it out, store it.

@word memo :: A store of answers already worked out, so that each question is solved once.

@fill js Add the memo. Fill the blanks.
== code
function makeWays() {
  const memo = new Map();
  return function ways(n) {
    if (n <= 1) return 1;
    if (memo.[[has]](n)) return memo.get(n);
    const answer = ways(n - 1) + ways(n - 2);
    memo.[[set]](n, answer);
    return answer;
  };
}
console.log(makeWays()(40));
== output
165580141
== why
Forty metres is now about 40 pieces of real work, `O(n)` instead of growing by more than half again with each metre.
@end

### A second one, about the cheapest

Now pick the **best** instead of adding up. You cross stepping stones, each with a toll. You step 1 or 2 stones at a time and must get past the last one. From before the first stone, what's the cheapest way?

@pic Tolls on four stones
<svg viewBox="0 0 460 130">
  <text class="soft" x="40" y="66">start</text>
  <rect class="box" x="90" y="36" width="60" height="48" rx="8"/>
  <text x="120" y="66">3</text>
  <rect class="mark" x="170" y="36" width="60" height="48" rx="8"/>
  <text x="200" y="66">2</text>
  <rect class="box" x="250" y="36" width="60" height="48" rx="8"/>
  <text x="280" y="66">4</text>
  <rect class="mark" x="330" y="36" width="60" height="48" rx="8"/>
  <text x="360" y="66">1</text>
  <text class="soft" x="424" y="66">end</text>
  <text class="soft" x="230" y="112">step on 2, then on 1: a toll of 3</text>
</svg>
== alt
Four stones with tolls 3, 2, 4 and 1. Stepping on the stones with 2 and 1 costs 3 in all.
@end

The step is the same shape: the cost from stone `i` is its toll plus the cheaper of carrying on from `i + 1` or `i + 2`. Past the end costs 0.

@code js The cheapest crossing
Write `cheapest(tolls)`: the smallest total toll to get past the last stone, starting before the first. Stones are numbered from 0, and you may start on stone 0 or stone 1. There can be many stones.
== starter
function cheapest(tolls) {

}
== solution
function cheapest(tolls) {
  const memo = new Map();
  function from(i) {
    if (i >= tolls.length) return 0;
    if (!memo.has(i)) memo.set(i, tolls[i] + Math.min(from(i + 1), from(i + 2)));
    return memo.get(i);
  }
  return Math.min(from(0), from(1));
}
== tests
check("the example", cheapest([3, 2, 4, 1]), 3);
check("one stone can be jumped", cheapest([9]), 0);
check("two stones", cheapest([5, 7]), 5);
check("a cheap step that leads nowhere good", cheapest([1, 2, 100, 100, 1]), 102);
check("no stones", cheapest([]), 0);
let looks = 0;
const long = Array.from({ length: 24 }, (_, i) => (i % 5) + 1);
const watched = new Proxy(long, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
check("24 stones: right total", cheapest(watched), 31);
check("24 stones: each stone worked out once", looks < 100, true);
== wrong
function cheapest(tolls) {
  const from = (i) => (i >= tolls.length ? 0 : tolls[i] + Math.min(from(i + 1), from(i + 2)));
  return Math.min(from(0), from(1));
}
== wrong
function cheapest(tolls) {
  let i = -1, total = 0;
  while (i + 2 < tolls.length) {
    i += tolls[i + 1] < tolls[i + 2] ? 1 : 2;
    total += tolls[i];
  }
  return total;
}
== hint
Write `from(i)`: the cheapest way to finish, given that you're standing on stone `i`. What's `from` past the end?
== hint
`tolls[i] + Math.min(from(i + 1), from(i + 2))`, stored in a `Map` by `i`. The answer is the smaller of `from(0)` and `from(1)`.
== why
Stepping to whichever next stone is cheaper looks sensible and is wrong: a cheap stone can lead to two expensive ones. The memo tries every route while working out each stone once.
@end

## Then as a table

Once you have the memo, you can see the order in which answers are needed: smallest first. So fill an array from the start, with no recursion at all. This is called **bottom up**.

@word ~bottom up :: Filling a table from the smallest questions to the largest, instead of calling a function on itself.

@viz Building the ways table
Each cell is the sum of the two before it.
== draw
n = 6; t = [None] * (n + 1)
t[0] = t[1] = 1
show(array([x if x is not None else "" for x in t], name="ways", ok=[0, 1]), note="The stopping cases go in first.")
for i in range(2, n + 1):
    ask = ("Cells 0 to 3 hold 1, 1, 2, 3. What goes into cell 4?", ["5", "6"]) if i == 4 else None
    if ask: show(array([x if x is not None else "" for x in t], name="ways", hi=[i - 1, i - 2], ok=range(i)), note="Look at the two cells before cell 4.", ask=ask)
    t[i] = t[i - 1] + t[i - 2]
    show(array([x if x is not None else "" for x in t], name="ways", hi=i, ok=[i - 1, i - 2]), note=f"`{t[i-1]} + {t[i-2]} = {t[i]}`")
@end

Only the last two cells are ever read, so two variables would do. Say that as a "with more time" remark.

@quiz Which of these questions can use this method? Choose all.
+ "How many ways can I reach the last square?" | Yes. Counting ways, where each step leaves a smaller question of the same kind.
+ "What's the largest total I can collect without taking two neighbours?" | Yes. The best of all choices, and each choice leaves a smaller question.
- "Put these names in order." | Sorting has nothing to remember between smaller questions.
- "Is this word in the list?" | One lookup. There are no choices to combine.

@end

## The real one: fewest packs

A print shop sells page credits in packs of 1, 3 and 4. A customer needs exactly 6 pages. What's the fewest packs? Grabbing the biggest first gives 4 + 1 + 1, three packs. The answer is 3 + 3.

That's the warning sign: a choice that looks best now can spoil what comes later. So try **every** first pack, and take the best.

@viz Fewest packs for 0 to 6 pages
Sizes are 1, 3 and 4. `∞` means not possible yet.
== draw
import math
sizes = [1, 3, 4]; best = [0] + [math.inf] * 6
show(array(best, name="fewest packs", ok=0), note="0 pages needs 0 packs.")
for a in range(1, 7):
    tries = [(s, best[a - s] + 1) for s in sizes if s <= a]
    best[a] = min(v for _, v in tries)
    note = f"For {a} pages: " + ", ".join(f"pack of {s} then {best[a-s]} more = {v}" for s, v in tries) + f". Smallest: {best[a]}."
    ask = ("For 6 pages the choices lead to 5, 3 and 2 pages left. Which is best?", ["pack of 3, then one more 3", "pack of 4, then two packs of 1"]) if a == 6 else None
    show(array(best, name="fewest packs", hi=a, ok=[a - s for s in sizes if s <= a]), note=note, **({"ask": ask} if ask else {}))
@end

@code js Fewest packs
Write `fewestPacks(sizes, pages)`: the fewest packs that add up to exactly `pages`, or -1 if it can't be done. You may use a size any number of times.
== starter
function fewestPacks(sizes, pages) {

}
== solution
function fewestPacks(sizes, pages) {
  const best = [0];
  for (let amount = 1; amount <= pages; amount++) {
    best[amount] = Infinity;
    for (const size of sizes) {
      if (size <= amount) best[amount] = Math.min(best[amount], best[amount - size] + 1);
    }
  }
  return best[pages] === Infinity ? -1 : best[pages];
}
== tests
check("biggest first would be wrong", fewestPacks([1, 3, 4], 6), 2);
check("one pack", fewestPacks([1, 3, 4], 4), 1);
check("no pages, no packs", fewestPacks([5], 0), 0);
check("impossible", fewestPacks([4, 6], 7), -1);
check("sizes in any order", fewestPacks([9, 2, 5], 14), 2);
let looks = 0;
const watched = new Proxy([1, 3, 4], { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
check("27 pages: right", fewestPacks(watched, 27), 7);
check("27 pages: each amount worked out once", looks < 400, true);
== wrong
function fewestPacks(sizes, pages) {
  let left = pages, count = 0;
  for (const size of sizes.toSorted((a, b) => b - a)) {
    while (left >= size) { left -= size; count++; }
  }
  return left === 0 ? count : -1;
}
== wrong
function fewestPacks(sizes, pages) {
  function go(amount) {
    if (amount === 0) return 0;
    let best = Infinity;
    for (const size of sizes) if (size <= amount) best = Math.min(best, go(amount - size) + 1);
    return best;
  }
  const n = go(pages);
  return n === Infinity ? -1 : n;
}
== hint
If the first pack is of size `s`, what's still to be found? So `best[amount]` comes from which other cells?
== hint
`best[0] = 0`. For each amount, start at `Infinity` and take the smallest `best[amount - size] + 1`. Turn `Infinity` into -1 at the end.
== why
Time is `O(pages × sizes)` and space `O(pages)`. In the interview say what a cell means before you code: "`best[a]` is the fewest packs for exactly `a` pages". Most of the work is in that sentence.

More of this kind are under Practice.
@end

@ask
? How do I spot one of these?
Listen for "how many ways" or "the cheapest, longest or fewest of all choices", with choices that leave a smaller version of the same question.
? Should I start with the table?
Start with the plain recursion, out loud. Add the memo, and turn it into a table if there's time or if the depth could overflow.
? What if I can't find the step?
Ask what the very first choice could be, and what's left after each. Do two small sizes by hand.
@end

@card What two things does a recursive answer need? :: Stopping cases small enough to answer directly, and a step that uses answers to smaller questions.
@card What does a memo change? :: Each question is worked out once, so the cost is the number of different questions times the work for each.
@card Why can taking the biggest choice first be wrong? :: It can leave an amount that's expensive to finish, so every first choice has to be compared.
