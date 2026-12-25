---
title: Arrays and objects
goal: Transform data with map, filter and reduce, and copy it without breaking the original.
min: 10
---
@predict js
const prices = [5, 40, 100];
console.log(prices.filter((p) => p > 10).map((p) => p * 2));
console.log([10, 9, 1].sort());
== output
[ 80, 200 ]
[ 1, 10, 9 ]
== why
`sort` compares as **text** unless told otherwise, and "10" comes before "9". Use `sort((a, b) => a - b)` for numbers. It also changes the array in place.
@end

| Question | Method |
|---|---|
| change every item | `map` |
| keep some | `filter` |
| find one | `find` (item) or `findIndex` |
| is there any, are they all | `some`, `every` |
| boil down to one value | `reduce` |
| sort without changing the original | `toSorted` |

Spread and destructuring copy and unpack:

```js
const user = { id: 1, name: "Ravi", role: "dev" };
const { id, ...rest } = user;             // rest = { name, role }
const promoted = { ...user, role: "lead" }; // a copy with one change
```

@code js Total by category
Given `[{ category, amount }]`, return an object with the total for each category.
== starter
function totals(items) {
  return items.reduce((acc, item) => {
    return acc;
  }, {});
}
== solution
function totals(items) {
  return items.reduce((acc, { category, amount }) => {
    acc[category] = (acc[category] ?? 0) + amount;
    return acc;
  }, {});
}
== tests
check("groups", totals([{ category: "food", amount: 5 }, { category: "rent", amount: 9 }, { category: "food", amount: 2 }]), { food: 7, rent: 9 });
check("empty", totals([]), {});
== wrong
function totals(items) {
  return items.reduce((acc, i) => ({ ...acc, [i.category]: i.amount }), {});
}
== hint
The first time you see a category there's no total yet. Fall back to 0 with `??`.
== why
Returning `{ ...acc, ... }` each round also works, but copies the whole object every time. On 10,000 items you'd notice.
@end

@code js Update without changing the original
Return a new cart in which the item with the given `id` has its new `qty`. The old cart, and every object inside it, must stay as it was.
== starter
function setQty(cart, id, qty) {
  const item = cart.find((i) => i.id === id);
  item.qty = qty;
  return cart;
}
== solution
function setQty(cart, id, qty) {
  return cart.map((i) => (i.id === id ? { ...i, qty } : i));
}
== tests
const cart = [{ id: 1, qty: 1 }, { id: 2, qty: 1 }];
const next = setQty(cart, 2, 5);
check("updated", next[1].qty, 5);
check("the old cart is untouched", cart[1].qty, 1);
check("a new array", next === cart, false);
check("unchanged items are reused", next[0] === cart[0], true);
check("unknown id changes nothing", setQty(cart, 9, 5), cart);
== wrong
function setQty(cart, id, qty) {
  const copy = [...cart];
  copy.find((i) => i.id === id).qty = qty;
  return copy;
}
== hint
Use `map`: return a new object for the matching item, and the same object for the rest.
== why
React and most state libraries decide what to redraw by checking `old === new`. Change things in place and the screen won't update.
@end

@quiz You need to look up users by id thousands of times. What's best?
- `users.find(u => u.id === id)` each time | This walks the array on every lookup.
+ Build `new Map(users.map(u => [u.id, u]))` once, then `map.get(id)` | Right. One pass to build, then one step per lookup.
- Sort the array first | Better than nothing, but `find` still walks it.

@end

@ask
? Object or `Map`?
An object for records with known fields. A `Map` when keys are data: any type of key works, it keeps insertion order, and it has a `size`.
? How do I copy deeply?
`structuredClone(value)`. Spread copies only one level.
? `for...of` or `forEach`?
`for...of`. It works with `break`, `return` and `await`. `forEach` works with none of them.
@end

@card Why does <code>[10, 9, 1].sort()</code> give 1, 10, 9? :: It compares as text by default. Pass <code>(a, b) =&gt; a - b</code> for numbers.
