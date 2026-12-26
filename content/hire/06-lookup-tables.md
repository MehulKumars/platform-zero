---
title: Lookup tables
goal: Trade memory for speed with a Map or a Set, to find, count and group.
min: 20
v: 2
needs: js/maps-sets, js/array-methods
---
A support team's page shows each ticket with the customer's name. The tickets arrive with a `customerId` only, and the names are in another list.

```js
const shown = tickets.map((ticket) => ({
  ...ticket,
  name: customers.find((c) => c.id === ticket.customerId).name,
}));
```

@pic Two lists that have to meet
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="14" width="200" height="120" rx="10"/>
  <text x="110" y="42">tickets</text>
  <text class="code" x="110" y="80">customerId: 9</text>
  <text class="code" x="110" y="110">customerId: 2</text>
  <rect class="box" x="250" y="14" width="200" height="120" rx="10"/>
  <text x="350" y="42">customers</text>
  <text class="code" x="350" y="80">id: 2, Sami</text>
  <text class="code" x="350" y="110">id: 9, Lin</text>
</svg>
== alt
A list of tickets, each with a customer number, beside a list of customers with numbers and names.
@end

@quiz With 500 tickets and 2,000 customers, what does `find` do in the worst case?
- One read per ticket | `find` doesn't know where the customer is. It starts at the front and looks.
+ Up to 2,000 comparisons per ticket, up to a million in all | Right. 500 searches, each up to the whole list.
- 2,500 comparisons | That would be one pass over each list. Here the second list is walked again for every ticket.

@end

The fix is a **lookup table**: walk the customers once, put each one under its `id`, then ask by `id`. In JavaScript that's a `Map`, or a `Set` when you only need yes or no.

@word ~lookup table, lookup tables :: A structure that lets you find a value by its key in one step, such as a `Map` from customer `id` to name.

## Build once, ask many times

@pic The same two lists, with a table in the middle
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="20" width="130" height="164" rx="10"/>
  <text x="75" y="46">customers</text>
  <text class="code" x="75" y="84">{id: 7}</text>
  <text class="code" x="75" y="120">{id: 2}</text>
  <text class="code" x="75" y="156">{id: 9}</text>
  <rect class="main" x="180" y="20" width="130" height="164" rx="10"/>
  <text x="245" y="46">table</text>
  <text class="code" x="245" y="84">7 → Ola</text>
  <text class="code" x="245" y="120">2 → Sami</text>
  <text class="code" x="245" y="156">9 → Lin</text>
  <rect class="box" x="350" y="20" width="100" height="164" rx="10"/>
  <text x="400" y="46">tickets</text>
  <text class="code" x="400" y="120">for 9?</text>
  <path d="M140 102h40M350 120c-20 20-30 36-40 36"/>
  <text class="soft" x="160" y="204">once</text>
  <text class="soft" x="330" y="204">per ticket</text>
</svg>
== alt
The customers are copied once into a table keyed by id. Each ticket then asks the table for one id.
@end

`new Map(pairs)` takes an array of `[key, value]` pairs, so building the table is one line. Then `get` answers, and gives `undefined` for a key that isn't there.

@predict js What does this print?
const customers = [{ id: 7, name: "Ola" }, { id: 2, name: "Sami" }];
const byId = new Map(customers.map((c) => [c.id, c.name]));
console.log(byId.get(2), byId.get("2"), byId.get(5));
== options
Sami undefined undefined
Sami Sami undefined
Sami undefined null
== output
Sami undefined undefined
== why
A `Map` keeps the type of each key, so the number `2` and the text `"2"` are different keys. A missing key gives `undefined`. An `id` read from an address or a form is text, and this is where it bites.
@end

@quiz What did you pay for the speed?
+ Memory: the table holds an entry per customer | Right. Time goes from O(n × m) to O(n + m), and space goes up by O(m).
- Nothing, it's free | The table is a second structure that has to be kept in memory while you use it.
- Correctness: a table can give old answers for this code | Not here. It's built from the list right before it's used.

@end

## Have I seen its partner?

A gift card is worth 50. Which two items in the basket add up to exactly that? The slow way tries every pair. The table way asks, for each price: what would I need to go with it, and have I passed it already?

@walk js One pass, looking backwards
== code
const prices = [20, 35, 10, 30];
const card = 50;
const seen = new Map();
let answer = null;
for (let i = 0; i < prices.length && !answer; i++) {
  const need = card - prices[i];
  if (seen.has(need)) answer = [seen.get(need), i];
  else seen.set(prices[i], i);
}
console.log(answer);
== step 6 7 8
| i = 0
| row seen: 20 at 0
The partner of 20 is 30. Not seen yet, so remember 20 and where it was.
== step 6 7 8
| i = 1
| row seen: 20 at 0 | 35 at 1
35 needs 15. There's no 15 behind us.
== step 6 7 8
| i = 2
| row seen: 20 at 0 | 35 at 1 | 10 at 2
10 needs 40. Still nothing.
== step 6 7
| i = 3
| ask: The price is 30. What happens? :: need is 20, it was seen at 0, so the answer is [0, 3] | need is 30, so it pairs with itself
| answer = [0, 3]
We never look forward. Whichever item of a pair comes second finds the first one waiting.
== step 10
| out: [ 0, 3 ]
Four items, four lookups.
@end

The check comes before the `set`. If you stored first, a price of 25 would find itself and you'd sell one item twice.

## Count and group

The same table counts things. The key is what you count, and the value is how many so far.

@viz Counting what people ordered
The pattern is always the same: read the old count, or 0, and write one more.
== code
const count = new Map();
for (const drink of orders) {
  count.set(drink, (count.get(drink) ?? 0) + 1);
}
== draw
orders = ["tea", "mocha", "tea", "juice", "tea", "mocha"]
count = {}
for i, d in enumerate(orders):
    old = count.get(d, 0)
    count[d] = old + 1
    extra = {}
    if i == 2:
        extra = dict(ask=("tea is already in the table with 1. What's written now?", ["2", "1"]))
    note = f"`{d}` is new, so `?? 0` gives 0 and we write 1." if old == 0 else f"`{d}` had {old}, so it's now {old + 1}."
    show(3, array(orders, name="orders", i=i, hi=i, ok=range(i)), table(count, name="count", hi=d), note=note, **extra)
@end

Grouping is counting with a list in place of a number. The key is what things have in common, and the value collects them.

@fill js Group the parcels by town. Fill the blanks.
== code
const parcels = [{ town: "Oslo", id: "P1" }, { town: "Turin", id: "P2" }, { town: "Oslo", id: "P3" }];
const byTown = new Map();
for (const { town, id } of parcels) {
  if (!byTown.[[has]](town)) byTown.set(town, []);
  byTown.[[get]](town).push(id);
}
console.log(byTown.get("Oslo").join());
== output
P1,P3
== why
The first time a town appears it gets an empty list, and after that every parcel is pushed onto it. `Object.groupBy` does the same job and gives back a plain object.
@end

## Join two lists by key

This is the most common one in web work: two lists that arrive separately and have to be joined.

@pic What you're asked to join
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="20" width="180" height="56" rx="10"/>
  <text class="code" x="100" y="53">userId: 2</text>
  <rect class="main" x="270" y="20" width="180" height="56" rx="10"/>
  <text class="code" x="360" y="53">2 → "Sami"</text>
  <path d="M190 48h72"/>
  <path class="solid" d="M270 48l-12-8v16z"/>
  <text class="soft" x="230" y="120">the comment holds a key, the table holds the name</text>
</svg>
== alt
A comment holds the number 2. The table turns 2 into the name Sami.
@end

@code js Put names on the comments
`comments` is a list of `{ id, userId, text }`. `users` is a list of `{ id, name }`. Write `withNames(comments, users)`: copies of the comments, each with an `author` name added. A comment from a missing user gets `"unknown"`. Both lists are long.
== starter
function withNames(comments, users) {

}
== solution
function withNames(comments, users) {
  const names = new Map(users.map((u) => [u.id, u.name]));
  return comments.map((c) => ({ ...c, author: names.get(c.userId) ?? "unknown" }));
}
== tests
const people = [{ id: 1, name: "Ola" }, { id: 2, name: "Sami" }];
const said = [{ id: 10, userId: 2, text: "hi" }, { id: 11, userId: 9, text: "yo" }];
check("each gets its author", withNames(said, people).map((c) => c.author), ["Sami", "unknown"]);
check("the comment keeps its text", withNames(said, people)[0].text, "hi");
check("the originals are untouched", said[0].author, undefined);
let looks = 0;
const many = Array.from({ length: 2000 }, (_, i) => ({ id: i, name: "u" + i }));
const watched = new Proxy(many, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
const big = withNames(many.map((u) => ({ id: u.id, userId: u.id, text: "x" })), watched);
check("2,000 comments: right authors", big.every((c) => c.author === "u" + c.userId), true);
check("2,000 comments: users is read once through", looks <= 4000, true);
== wrong
function withNames(comments, users) {
  return comments.map((c) => ({ ...c, author: users.find((u) => u.id === c.userId)?.name ?? "unknown" }));
}
== wrong
function withNames(comments, users) {
  const names = new Map(users.map((u) => [u.id, u.name]));
  return comments.map((c) => ({ ...c, author: names.get(c.userId) }));
}
== hint
Which list do you want to ask questions of? Turn that one into a table first.
== hint
`new Map(users.map((u) => [u.id, u.name]))`, then `names.get(c.userId) ?? "unknown"` for each comment.
== why
One pass builds the table and one pass reads it. The wrong version with `find` gives the same output on a handful of test comments, which is why this slip gets all the way to production.
@end

## The same trick in disguise

A question rarely says "use a map". It says something about pairs, repeats, counts or "the matching one". Those words are your signal.

@pic Three kinds of question, three things to store
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="190" height="46" rx="8"/>
  <text x="105" y="39">"seen before?"</text>
  <rect class="box" x="10" y="72" width="190" height="46" rx="8"/>
  <text x="105" y="101">"how many?"</text>
  <rect class="box" x="10" y="134" width="190" height="46" rx="8"/>
  <text x="105" y="163">"which one?"</text>
  <rect class="main" x="260" y="10" width="190" height="46" rx="8"/>
  <text class="code" x="355" y="39">Set of keys</text>
  <rect class="main" x="260" y="72" width="190" height="46" rx="8"/>
  <text class="code" x="355" y="101">key → count</text>
  <rect class="main" x="260" y="134" width="190" height="46" rx="8"/>
  <text class="code" x="355" y="163">key → place</text>
  <path d="M200 33h60M200 95h60M200 157h60"/>
</svg>
== alt
Whether something was seen needs a set of keys. How many needs a count per key. Which one needs a place per key.
@end

@sort What would you keep in the table?
== buckets
Just whether it was seen
How many times
Where it was, or what it holds
== items
1 "Has this email signed up twice?" | A set of emails answers yes or no.
2 "Which word appears most often?" | Each word needs a number.
3 "Find two shifts that add up to 8 hours and say which ones" | You need the position of the partner, so store it.
3 "Show each order with its product's name" | The order holds a key that leads to the product.
1 "Which of these users are blocked?" | Put the blocked users in a set.
2 "Is one word made of the same letters as another?" | Compare the count of each letter.
== why
Set for presence, Map for a count or anything else you need back.
@end

@code js The refund that cancels
A till records amounts in order: sales are positive, refunds negative. Write `firstCancelled(amounts)`. Find the first entry that's the exact opposite of an earlier one, and return `[earlierPosition, thatPosition]`. If an amount came more than once before, use its first position. Return `null` if there's none.
== starter
function firstCancelled(amounts) {

}
== solution
function firstCancelled(amounts) {
  const where = new Map();
  for (let i = 0; i < amounts.length; i++) {
    const need = -amounts[i];
    if (where.has(need)) return [where.get(need), i];
    if (!where.has(amounts[i])) where.set(amounts[i], i);
  }
  return null;
}
== tests
check("a sale and its refund", firstCancelled([30, 12, -30]), [0, 2]);
check("the refund that comes first in time wins", firstCancelled([5, 8, -8, -5]), [1, 2]);
check("the earliest of two equal sales", firstCancelled([9, 9, -9]), [0, 2]);
check("one zero doesn't cancel itself", firstCancelled([0, 4]), null);
check("two zeros do", firstCancelled([0, 4, 0]), [0, 2]);
check("nothing to cancel", firstCancelled([1, 2, 3]), null);
let looks = 0;
const long = Array.from({ length: 2000 }, (_, i) => i + 1).concat(-2000);
const watched = new Proxy(long, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
check("a long till: right pair", firstCancelled(watched), [1999, 2000]);
check("a long till: about one pass", looks <= 8000, true);
== wrong
function firstCancelled(amounts) {
  for (let i = 0; i < amounts.length; i++) {
    for (let j = i + 1; j < amounts.length; j++) {
      if (amounts[j] === -amounts[i]) return [i, j];
    }
  }
  return null;
}
== wrong
function firstCancelled(amounts) {
  const where = new Map();
  for (let i = 0; i < amounts.length; i++) {
    if (!where.has(amounts[i])) where.set(amounts[i], i);
    if (where.has(-amounts[i])) return [where.get(-amounts[i]), i];
  }
  return null;
}
== wrong
function firstCancelled(amounts) {
  const where = new Map();
  for (let i = 0; i < amounts.length; i++) {
    if (where.has(-amounts[i])) return [where.get(-amounts[i]), i];
    where.set(amounts[i], i);
  }
  return null;
}
== hint
It's the gift card again. What partner does each amount need?
== hint
Keep a `Map` from amount to its first position. For each entry, look up `-amounts[i]` first, then store the entry if its amount isn't there yet.
== why
Looking before storing keeps a single zero from matching itself. Storing only the first position gives the earliest partner.

More pair and counting problems are under Practice.
@end

@ask
? Map, Set or a plain object?
A `Set` for yes or no. A `Map` when the keys are data, such as user numbers or words. A plain object is fine for a few fixed names, but its keys become text and some names are already taken.
? Is a lookup really one step?
On average it's much faster than looking through everything, and interviews count it as O(1). Say that you're assuming it.
? When is a table not worth it?
When you search once, or the list is tiny. Building a table costs a pass of its own.
@end

@card What does a lookup table trade for what? :: Extra memory for speed: build it in one pass, then each question takes one step.
@card How do you find two items that add to a target in one pass? :: For each item, look up target minus item among those already passed, then store the item.
@card Why check the table before adding the current item? :: So that an item can't be matched with itself.
