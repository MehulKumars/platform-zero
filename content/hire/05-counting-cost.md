---
title: Say what your code costs
goal: Count how work grows with the input and name it in an interview.
min: 20
v: 2
needs: js/maps-sets, js/array-methods
---
A shop's admin page lists orders and marks the paid ones. In March, with 200 orders, it opened at once. In December, with 20,000, the tab sits frozen. The code hasn't changed.

```js
const marked = orders.map((order) => ({
  ...order,
  paid: paidIds.includes(order.id),
}));
```

@pic Every order searches the whole list again
<svg viewBox="0 0 460 170">
  <rect class="main" x="10" y="14" width="96" height="38" rx="8"/>
  <text x="58" y="38">order 1</text>
  <rect class="main" x="10" y="66" width="96" height="38" rx="8"/>
  <text x="58" y="90">order 2</text>
  <rect class="main" x="10" y="118" width="96" height="38" rx="8"/>
  <text x="58" y="142">order 3</text>
  <rect class="box" x="220" y="66" width="230" height="38" rx="8"/>
  <text x="335" y="90">all the paid ones</text>
  <path d="M106 33l114 40M106 85h114M106 137l114-40"/>
</svg>
== alt
Three orders, each with its own line into the whole list of payments.
@end

@quiz There are 100 times more orders, and 100 times more payments. About how much more work is this code?
- The same, since it's still one line | One line can hide any amount of work. Count what runs, not what's written.
- 100 times more | `map` visits 100 times more orders. But each visit also searches a list that is 100 times longer.
+ 10,000 times more | Right. 100 times more visits, and each one 100 times longer.

@end

Interviewers ask about this in almost every coding round: "What's the cost?" You answer by counting, and this lesson is the counting.

## Count steps, not seconds

Seconds depend on the machine, the browser and what else is running. So count **steps**: comparisons, additions, items read. Then ask one thing: when the input doubles, what happens to the count?

@walk js Two ways through the same list
== code
const list = [7, 2, 9, 4];
let oneLoop = 0;
for (const a of list) oneLoop += 1;
let twoLoops = 0;
for (const a of list) {
  for (const b of list) twoLoops += 1;
}
console.log(oneLoop, twoLoops);
== step 3
| list = 4 items
| oneLoop = 4
One step for each item. With 8 items it would be 8. Double the input, double the work.
== step 5 6
| twoLoops = 16
| ask: With 8 items, what will twoLoops be? :: 64 | 32 | 16
For each of the 4 items, the inner loop runs 4 times. With 8 items it's 8 times 8, so doubling the input gives four times the work.
== step 8
| out: 4 16
The difference is small here. It won't stay small.
@end

@predict js Two loops, one after the other. What's printed for 1,000 items?
const n = 1000;
let steps = 0;
for (let i = 0; i < n; i++) steps += 1;
for (let i = 0; i < n; i++) steps += 1;
console.log(steps);
== options
2000
1000000
1000
== output
2000
== why
Loops one after the other **add**: n plus n. Only a loop inside a loop **multiplies**.
@end

## The shapes and their names

Call the size of the input `n`. What matters is the shape of the growth, and each shape has a short name written with a capital O, said "O of n". This is **Big O**.

@viz Watch three of them pull apart
Each line is the number of steps as the input grows.
== draw
import math
def line(f, upto): return [(n, f(n)) for n in range(1, upto + 1)]
box = (0, 64, 0, 512)
def cap(f, upto): return [(n, v) for n, v in line(f, upto) if v <= 512]
a = lambda n: n
b = lambda n: n * math.log2(n)
c = lambda n: n * n
for upto in (8, 16, 64):
    lines = [(cap(a, upto), "n"), (cap(b, upto), "n log n"), (cap(c, upto), "n squared", "hi")]
    note = {8: "At 8 items the three are 8, 24 and 64 steps. Nobody would notice.",
            16: "At 16 they're 16, 64 and 256. The squared line is leaving.",
            64: "At 64 items: 64, 384 and 4,096. The squared line left the chart long ago."}[upto]
    show(plot(lines=lines, box=box, x="items", y="steps"), note=note)
@end

| Name | Plain words | 1,000 items | A case |
|---|---|---|---|
| `O(1)` | same work at any size | 1 step | read `list[5]` |
| `O(log n)` | halve what's left each time | about 10 | find a word in a sorted list |
| `O(n)` | look at each item once or a few times | 1,000 | add up a list |
| `O(n log n)` | roughly what sorting costs | about 10,000 | sort, then one pass |
| `O(n²)` | each item against each item | 1,000,000 | compare all pairs |

`log n` here means how many times you can halve `n` until 1 is left. For 1,000 that's about 10, and for a million about 20.

### Two things you drop

Fixed numbers go: `2n` and `n / 2` are both O(n). Smaller terms go too: `n² + n` is O(n²), because for large inputs the square is nearly all of it.

@sort What's the shape?
== buckets
O(1)
O(n)
O(n²)
== items
1 Return the last item of an array | One read, whatever the length.
2 Find the largest price in a list | Each price is looked at once.
3 Print every possible pair of players | Each player meets every other.
2 Loop over the list three times in a row | 3n, and the 3 is dropped.
1 Check whether a `Map` has a key | A lookup that doesn't walk through the keys.
3 For each row, search the whole list again | A search inside a loop, and both grow.
== why
Ask what happens at double the size: nothing, double, or four times.
@end

## Loops hiding in one word

The loop you can see is easy to count. The ones inside a method are where people lose the answer.

| What you write | What it does inside | Cost |
|---|---|---|
| `list.includes(x)`, `indexOf`, `find` | looks item by item | `O(n)` |
| `list.shift()`, `unshift` | moves every other item along | `O(n)` |
| `list.push(x)`, `pop()` | works at the end only | `O(1)` |
| `[...list]`, `slice()` | copies each item | `O(n)` |
| `toSorted`, `sort` | compares many pairs | usually `O(n log n)` |
| `set.has(x)`, `map.get(k)` | jumps to the key | counted as O(1) |

The language doesn't fix the exact speed of `sort` or of a `Set`. It does require that a set or map lookup is, on average, faster than looking through all of it. Interviewers count it as O(1).

@pic What shift does to a row
<svg viewBox="0 0 460 170">
  <text class="soft start" x="10" y="22">before</text>
  <rect class="bad" x="10" y="34" width="80" height="40" rx="6"/>
  <text x="50" y="59">Ali</text>
  <rect class="box" x="100" y="34" width="80" height="40" rx="6"/>
  <text x="140" y="59">Bea</text>
  <rect class="box" x="190" y="34" width="80" height="40" rx="6"/>
  <text x="230" y="59">Caz</text>
  <rect class="box" x="280" y="34" width="80" height="40" rx="6"/>
  <text x="320" y="59">Dee</text>
  <text class="soft start" x="10" y="108">after shift()</text>
  <rect class="mark" x="10" y="120" width="80" height="40" rx="6"/>
  <text x="50" y="145">Bea</text>
  <rect class="mark" x="100" y="120" width="80" height="40" rx="6"/>
  <text x="140" y="145">Caz</text>
  <rect class="mark" x="190" y="120" width="80" height="40" rx="6"/>
  <text x="230" y="145">Dee</text>
  <path d="M140 76l-90 42M230 76l-90 42M320 76l-90 42"/>
</svg>
== alt
Removing the first name makes each of the other three move one place to the left.
@end

@spot js This finds which songs on a new playlist are already in your collection. Which line makes it O(n²)?
== code
function alreadyOwned(playlist, library) {
  const titles = library.map((song) => song.title);  ~~ one pass over the library, once
  const found = [];
  for (const song of playlist) {  ~~ one visit per song is needed
    if (titles.includes(song)) found.push(song);  //!!
  }
  return found;
}
== why
`includes` walks through `titles` for every song in the playlist. Turn the titles into a set once, before the loop, and each check stops depending on your collection's size.
@end

## Memory costs too

Big O also counts the extra memory you make, not counting the input. Interviewers usually want both answers: "Time O(n), space O(n)."

@pic Same job, two memory bills
<svg viewBox="0 0 460 180">
  <text x="115" y="22">a running total</text>
  <rect class="good" x="65" y="40" width="100" height="44" rx="8"/>
  <text class="code" x="115" y="68">sum</text>
  <text class="soft" x="115" y="120">one box at any size</text>
  <text class="soft" x="115" y="144">O(1) space</text>
  <text x="345" y="22">a set of what you saw</text>
  <rect class="main" x="250" y="40" width="46" height="44" rx="6"/>
  <rect class="main" x="300" y="40" width="46" height="44" rx="6"/>
  <rect class="main" x="350" y="40" width="46" height="44" rx="6"/>
  <rect class="dash" x="400" y="40" width="46" height="44" rx="6"/>
  <text class="soft" x="345" y="120">grows with the input</text>
  <text class="soft" x="345" y="144">O(n) space</text>
</svg>
== alt
On the left one box for a running total. On the right a row of boxes that gets longer as the input grows.
@end

Spending memory to save time is often the right trade. Say that you're making it: "I'll use extra memory for a set, so the whole thing is one pass."

@quiz A function sorts a copy of the list with `toSorted` and then walks it once. What do you tell the interviewer?
- `O(n) time, O(1) space` | Sorting isn't free, and the sorted copy is a second list as long as the first.
+ `O(n log n) time, because of the sort, and O(n) space for the copy` | Right. The larger step decides the time, and you said where each number comes from.
- `O(n² log n) time` | The sort and the walk happen one after the other, so their costs add. The bigger one remains.

@end

## Fix the frozen page

@pic One list searched, or one set asked
<svg viewBox="0 0 460 172">
  <text class="start" x="10" y="24">before</text>
  <rect class="bad" x="10" y="36" width="440" height="40" rx="8"/>
  <text x="230" y="61">each order reads the list of payments</text>
  <text class="start" x="10" y="108">after</text>
  <rect class="good" x="10" y="120" width="440" height="40" rx="8"/>
  <text x="230" y="145">build a set once, then ask it per order</text>
</svg>
== alt
Before, each order reads the whole payment list. After, a set is built once and each order asks it one question.
@end

@code js Mark the paid orders
`markPaid(orders, paidIds)` returns a new array. Each order is a copy with `paid` set to `true` or `false`. The originals stay as they are. Both lists can have tens of thousands of entries, so it must not search `paidIds` once per order.
== starter
function markPaid(orders, paidIds) {
  return orders.map((order) => ({
    ...order,
    paid: paidIds.includes(order.id),
  }));
}
== solution
function markPaid(orders, paidIds) {
  const paid = new Set(paidIds);
  return orders.map((order) => ({ ...order, paid: paid.has(order.id) }));
}
== tests
const small = [{ id: 1 }, { id: 2 }, { id: 3 }];
check("paid ones are marked", markPaid(small, [3, 1]).map((o) => o.paid), [true, false, true]);
check("the originals are untouched", small[0].paid, undefined);
check("nothing paid", markPaid(small, []).map((o) => o.paid), [false, false, false]);
let looks = 0;
const ids = Array.from({ length: 3000 }, (_, i) => i);
const watched = new Proxy(ids, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
const big = markPaid(ids.map((id) => ({ id })), watched);
check("3,000 orders: all marked", big.every((o) => o.paid), true);
check("3,000 orders: paidIds is read once through", looks <= 6000, true);
== wrong
function markPaid(orders, paidIds) {
  return orders.map((order) => ({ ...order, paid: paidIds.includes(order.id) }));
}
== wrong
function markPaid(orders, paidIds) {
  const paid = new Set(paidIds);
  orders.forEach((order) => (order.paid = paid.has(order.id)));
  return orders;
}
== hint
Which list is being searched again and again? Put that one in a structure built for asking "is this in here?".
== hint
Build `new Set(paidIds)` once, above the `map`. Inside the `map`, ask it with `has`.
== why
Building the set is O(m) for m payments, and the map is O(n) for n orders. They happen one after the other, so it's O(n + m). The old code was O(n × m).

Say both letters when there are two lists. Calling both of them n hides which one hurts.
@end

@code js Who came to both
A club has two lists of names, from the morning and the evening class. A name can be written twice in one list. Write `cameTwice(morning, evening)`: the names found in both, in evening order, each only once. The lists are long.
== starter
function cameTwice(morning, evening) {

}
== solution
function cameTwice(morning, evening) {
  const early = new Set(morning);
  const both = new Set();
  for (const name of evening) {
    if (early.has(name)) both.add(name);
  }
  return [...both];
}
== tests
check("names in both", cameTwice(["Ines", "Tariq", "Mo"], ["Mo", "Ana", "Ines"]), ["Mo", "Ines"]);
check("each name once", cameTwice(["Mo", "Mo"], ["Mo", "Mo"]), ["Mo"]);
check("nobody in both", cameTwice(["Ines"], ["Ana"]), []);
check("an empty morning", cameTwice([], ["Ana"]), []);
let looks = 0;
const early = Array.from({ length: 3000 }, (_, i) => "m" + i);
const watched = new Proxy(early, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
check("long lists: the right names", cameTwice(watched, early.slice(-2).concat("zed")), ["m2998", "m2999"]);
const late = Array.from({ length: 300 }, (_, i) => "m" + (i + 2700));
looks = 0;
cameTwice(watched, late);
check("long lists: the morning is read once through", looks <= 6000, true);
== wrong
function cameTwice(morning, evening) {
  return [...new Set(evening.filter((name) => morning.includes(name)))];
}
== wrong
function cameTwice(morning, evening) {
  const early = new Set(morning);
  return evening.filter((name) => early.has(name));
}
== hint
The answer must have no repeats, and you need to ask "was this name there this morning?". Both are jobs for a set.
== hint
One set from `morning`, and a second set that collects the matches as you walk `evening`. `[...both]` turns it into an array.
== why
A set keeps the order things were added in, so the result follows the evening list. The cost is O(n + m) time and space. In the interview you'd say: "Two sets, one pass over each list."
@end

@ask
? Is O(n) always faster than O(n²)?
For large inputs, yes. For ten items the difference can't be felt, and the plainer code may be the better choice. Say which size you're planning for.
? Do I need to prove the cost?
No. Say where it comes from: "one pass over the orders, and a set lookup inside it". That sentence is the proof an interviewer wants.
? What about best and worst case?
Unless somebody says otherwise, give the worst case. A search may get lucky and find the item first, and you can't plan on luck.
@end

@card What question does Big O answer? :: How the work grows when the input grows, ignoring fixed numbers and smaller terms.
@card What does a loop inside a loop usually cost, and two loops in a row? :: Inside each other they multiply, O(n²). One after the other they add, which is still O(n).
@card Why is <code>list.includes()</code> inside a loop a problem? :: It's a loop too, so the two multiply. A <code>Set</code> built once avoids it.
