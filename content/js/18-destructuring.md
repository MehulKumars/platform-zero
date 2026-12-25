---
title: Unpacking and spreading
goal: Pull values out of objects and arrays, and put them together, in one line.
min: 26
---
Here are four lines you've written in one form or another:

```js
const id = user.id;
const name = user.name;
const role = user.role;
const team = user.team;
```

Each one says the same name twice. **Destructuring** is one line that does all four: `const { id, name, role, team } = user;`. On the left of `=` you draw the shape of the data, and put variable names where you want values to land.

@predict js Two patterns
const point = [12, 40];
const user = { id: 7, name: "Sana" };
const [x, y] = point;
const { name, id } = user;
console.log(x, y);
console.log(id, name);
== options
12 40\n7 Sana
12 40\nSana 7
[ 12, 40 ]\n7 Sana
== output
12 40
7 Sana
== why
With square brackets, **position** decides: the first name gets item 0. With curly braces, the **key** decides: `name` gets `user.name` wherever you write it in the pattern. The data is only read, so `point` and `user` are unchanged.
@end

## Square brackets: by position

@rule Array patterns
In `const [a, , c = 0, ...others] = list;`

1. Names take items in order: `a` gets item 0.
2. A gap between commas skips an item. Here item 1 is ignored.
3. `c = 0` is a **default**: 0 is used only when the value there is `undefined`, which includes "there is no such item".
4. `...others` is the **rest** element: a new array of everything left, maybe empty. It must come last.
5. A name with no item and no default gets `undefined`.
6. The right side must be **iterable**: something `for...of` can walk, such as an array or a string. A plain object is not, and throws a `TypeError`.
@end

Because the names on the left are filled after the right side has been built, two variables can trade places without a third one: `[a, b] = [b, a];`. The right side makes a new array holding the old values, and the pattern hands them out in the new order.

Watch the line before it. A line that starts with `[` can join the previous line, which is one more reason to end lines with `;`.

## Curly braces: by key

@rule Object patterns
In `const { id, name: title = "?", ...others } = user;`

1. `id` reads `user.id` into a variable called `id`.
2. `name: title` reads `user.name` into a variable called `title`. No variable called `name` is made.
3. `= "?"` is used only when `user.name` is `undefined`. A `null`, `0` or `""` is a value and is kept.
4. `...others` is a new object with every key that wasn't named. It must come last.
5. A missing key gives `undefined`.
6. If the right side is `null` or `undefined`, it throws a `TypeError`.
@end

The colon is the part people misread. It isn't a type, and it isn't how the object was built. In a pattern, the left of the colon is the key to read and the right is where to put it.

@predict js Which defaults are used?
const reply = { total: 0, note: null, sender: "" };
const { total = 10, note = "none", sender: from = "unknown", tag = "new" } = reply;
console.log(total, note, tag);
console.log(from === "");
== options
10 none new\nfalse
0 null new\ntrue
0 none new\ntrue
0 null new\nfalse
== output
0 null new
true
== why
Only `tag` is missing, so only its default is used. `0`, `null` and `""` are all values that somebody put there. `from` holds the empty string, under the new name. If `null` should fall back too, take the value out without a default and write `const text = note ?? "none";`.
@end

@fill js Take what you need from this flight
== code
const flight = { code: "KL1", from: "Oslo", seats: ["12A", "12B", "14C"] };
const { from[[:]] city, gate [[=]] "TBA", seats } = flight;
const [first, [[...]]others] = seats;
console.log(city, gate, first);
console.log(others);
== output
Oslo TBA 12A
[ "12B", "14C" ]
== why
`from: city` renames, `gate = "TBA"` covers the missing key, and `...others` collects the items that `first` didn't take.
@end

## Patterns inside patterns

A pattern can sit where a name would be. `const { address: { city } } = user;` reads `user.address`, then takes `city` from it. It makes a variable `city` and **no** variable `address`.

If `user.address` is missing, the inner pattern is applied to `undefined`, and rule 6 throws. A default on the middle level fixes that: `const { address: { city } = {} } = user;`. Now a missing address is replaced by an empty object, and `city` becomes `undefined`. The default doesn't cover `address: null`, because `null` isn't `undefined`.

## Patterns in parameters

A parameter can be a pattern, and the caller's argument is unpacked into it. This is the usual way to write a function with several optional settings, since the caller names each one and leaves out the rest.

@walk js An options object with defaults
== code
function label({ text, size = 2, border = "*" } = {}) {
  const edge = border.repeat(size);
  return edge + " " + (text ?? "untitled") + " " + edge;
}
console.log(label({ text: "Sale", border: "=" }));
console.log(label());
== step 5
| argument = { text: "Sale", border: "=" }
The caller passes one object. The order of its keys doesn't matter.
== step 1
| text = "Sale"
| size = 2
| border = "="
The pattern reads three keys. `size` isn't there, so its default is used. `border` is there, so `"*"` is ignored.
== step 3
| out: == Sale ==
`edge` is `"=="`, and it goes on both sides.
== step 6
| argument = undefined
| ask: What would happen here without the "= {}" after the pattern? :: a TypeError | it prints "** untitled **" | it prints "undefined"
This call passes nothing, so the parameter is `undefined`. The `= {}` replaces it with an empty object.
== step 1
| text = undefined
| size = 2
| border = "*"
Every key is missing from `{}`, so each default applies. Without `= {}`, unpacking `undefined` would have thrown.
== step 3
| out: ** untitled **
`text` had no default in the pattern, so `??` supplies one here.
@end

@code js A function with settings
Write `formatPrice(amount, options)`. Options: `currency` (default `"EUR"`), `decimals` (default `2`) and `prefix` (default `""`). Return the prefix, the amount with that many decimals, a space and the currency, as in `"19.50 EUR"`. The caller may leave out any option, or all of them.
== starter
function formatPrice(amount, options) {
  return "";
}
== solution
function formatPrice(amount, { currency = "EUR", decimals = 2, prefix = "" } = {}) {
  return `${prefix}${amount.toFixed(decimals)} ${currency}`;
}
== tests
check("all defaults", formatPrice(19.5), "19.50 EUR");
check("one option", formatPrice(3, { currency: "GBP" }), "3.00 GBP");
check("zero decimals is a real choice", formatPrice(8.75, { decimals: 0 }), "9 EUR");
check("all options", formatPrice(2.5, { currency: "USD", decimals: 1, prefix: "about " }), "about 2.5 USD");
check("an empty options object", formatPrice(1, {}), "1.00 EUR");
== wrong
function formatPrice(amount, { currency = "EUR", decimals = 2, prefix = "" }) {
  return `${prefix}${amount.toFixed(decimals)} ${currency}`;
}
== wrong
function formatPrice(amount, options = {}) {
  const currency = options.currency || "EUR";
  const decimals = options.decimals || 2;
  const prefix = options.prefix || "";
  return `${prefix}${amount.toFixed(decimals)} ${currency}`;
}
== hint
Put the pattern where the second parameter is: `{ currency = "EUR", ... }`.
== hint
The first test passes no second argument at all. Give the whole pattern `= {}`.
== why
Pattern defaults only replace `undefined`, so `decimals: 0` survives. The version with `||` replaces 0 with 2.
@end

## The same three dots, the other way round

`...` does two opposite jobs, and its **position** tells you which.

@rule Rest collects, spread expands
| Where you see `...` | Name | What it does |
|---|---|---|
| left of `=` in a pattern, or in a parameter list | rest | gathers leftovers into one new array or object |
| inside `[ ]` or a call's `( )` | spread | lays out the items of an iterable one by one |
| inside `{ }` that builds an object | spread | copies the properties of an object into the new one |

In an array or a call, the value must be iterable: `[...{ a: 1 }]` throws. In an object literal it needn't be. The properties copied are the object's own, the ones `Object.keys` would list, and `null` or `undefined` adds nothing.

When a key appears twice in an object literal, the **later** one wins.
@end

In a call, spread turns a list into separate arguments: with `const temps = [3, 9, 4];`, the call `Math.max(...temps)` is the same as `Math.max(3, 9, 4)`, which is 9. `Math.max(temps)` would give `NaN`.

This "later wins" rule is how you lay someone's choices over your defaults. With `defaults = { size: "M", gift: false }` and `chosen = { size: "L" }`, `{ ...defaults, ...chosen }` gives size `"L"`. The other way round, the defaults overwrite every choice.

@spot js The user picked the dark theme, but the app stays light. Which line is wrong?
== code
const defaults = { theme: "light", zoom: 1 };  ~~ sensible starting values
const saved = { theme: "dark" };  ~~ the user's choice is stored correctly
const settings = { ...saved, ...defaults };  //!!
const { theme } = settings;  ~~ this reads the key it should
console.log(theme);  ~~ it only shows what it was given
== why
Keys are written from left to right and the later value wins, so `defaults.theme` overwrites `saved.theme`. Put the defaults first: `{ ...defaults, ...saved }`.
@end

@predict js How deep does the copy go?
const base = { name: "Basic", limits: { users: 3 } };
const pro = { ...base, name: "Pro" };
pro.limits.users = 50;
console.log(base.name, base.limits.users);
== options
Basic 3
Basic 50
Pro 50
== output
Basic 50
== why
Spread copies one level. `pro` got its own `name`, but its `limits` holds a reference to the same object as `base.limits`. It doesn't merge or copy what's inside. To change a nested value safely, copy that level too: `{ ...base, limits: { ...base.limits, users: 50 } }`.
@end

@why Why does the language have this?
Destructuring, rest, and spread in arrays and calls arrived in the 2015 version of JavaScript. Spread inside `{ }` followed in 2018. Before that you copied properties out one line at a time, gathered extra arguments from a special object called `arguments`, and passed a list to a function with a method called `apply`, which you'll meet in the lesson on `this`.

A pattern mirrors the way you write the data, so reading it tells you the shape you expect. The price is that a deeply nested pattern is hard to read, and that it throws where the data doesn't have the shape you drew.
@end

@code js Everything except one key
Write `omit(obj, key)`. It returns a copy of `obj` without that key. The original stays as it was. A pattern can take its key from a variable with square brackets: `const { [key]: removed, ...rest } = obj;`.
== starter
function omit(obj, key) {
  delete obj[key];
  return obj;
}
== solution
function omit(obj, key) {
  const { [key]: removed, ...rest } = obj;
  return rest;
}
== tests
const account = { id: 4, password: "x", email: "a@b.c" };
check("the key is gone", omit(account, "password"), { id: 4, email: "a@b.c" });
check("the original keeps it", account.password, "x");
check("another key", omit(account, "id"), { password: "x", email: "a@b.c" });
check("a key that isn't there", omit({ a: 1 }, "z"), { a: 1 });
== wrong
function omit(obj, key) {
  const { key: removed, ...rest } = obj;
  return rest;
}
== wrong
function omit(obj, key) {
  delete obj[key];
  return { ...obj };
}
== hint
The starter changes the object it was given. You want a new one that never had the key.
== hint
Unpack the unwanted key into a variable you ignore, and return the rest. Brackets around `key` mean "the key named by this variable".
== why
Without the brackets, `{ key: removed }` removes a property that is literally called `key`.
@end

@code js Read a reply with holes in it
A server sends an order. Any part below the top may be missing. Write `summary(reply)` that returns `{ id, name, city, firstItem, count }`:

- `id` from `reply.order.id`
- `name` from `reply.order.customer.name`, or `"guest"`
- `city` from `reply.order.customer.address.city`, or `"unknown"`
- `firstItem` from the `title` of the first item in `reply.order.items`, or `"nothing"`
- `count`, the number of items

`reply.order` and its `id` are always there.
== starter
function summary(reply) {
  return {};
}
== solution
function summary(reply) {
  const {
    order: {
      id,
      customer: { name = "guest", address: { city = "unknown" } = {} } = {},
      items = [],
    },
  } = reply;
  const [{ title: firstItem = "nothing" } = {}] = items;
  return { id, name, city, firstItem, count: items.length };
}
== tests
const full = { order: { id: 1, customer: { name: "Mo", address: { city: "Lyon" } }, items: [{ title: "Lamp" }, { title: "Rug" }] } };
check("everything present", summary(full), { id: 1, name: "Mo", city: "Lyon", firstItem: "Lamp", count: 2 });
check("no address", summary({ order: { id: 2, customer: { name: "Ana" }, items: [{ title: "Cup" }] } }), { id: 2, name: "Ana", city: "unknown", firstItem: "Cup", count: 1 });
check("no customer", summary({ order: { id: 3, items: [] } }), { id: 3, name: "guest", city: "unknown", firstItem: "nothing", count: 0 });
check("no items at all", summary({ order: { id: 4 } }), { id: 4, name: "guest", city: "unknown", firstItem: "nothing", count: 0 });
== wrong
function summary(reply) {
  const { order: { id, customer: { name = "guest", address: { city = "unknown" } }, items } } = reply;
  const [{ title: firstItem = "nothing" }] = items;
  return { id, name, city, firstItem, count: items.length };
}
== hint
Take it one level at a time. You may use several `const` lines, or `?.` with `??` for the hardest parts.
== hint
Each middle level that can be missing needs `= {}`, and `items` needs `= []`.
== hint
The first element of an empty array is `undefined`, so the pattern for it needs `= {}` as well: `const [{ title: firstItem = "nothing" } = {}] = items;`
== why
Both styles are correct. With this much depth, many people prefer `reply.order.customer?.address?.city ?? "unknown"`, one line per value. Note one difference: `?.` and `??` also cover `null`, and pattern defaults don't.
@end

@ask
? Why did `const { name } = user;` fail with "has already been declared"?
The pattern makes an ordinary variable called `name`, so it clashes with any other `name` in the same scope. Rename it: `const { name: userName } = user;`.
? Can I destructure into variables that already exist?
Yes. For arrays, `[a, b] = [b, a];`. For objects you need brackets around the whole thing, `({ a, b } = source);`, because a line that starts with `{` is read as a block.
? Should a function take separate parameters or one object?
Separate parameters for one to three values whose order is clear, such as `clamp(n, min, max)`. One object when there are more, or when several are optional, so that calls read by name.
@end

@card When is a destructuring default used? :: Only when the value is <code>undefined</code>. <code>null</code>, <code>0</code> and <code>""</code> are kept.
@card What does <code>{ name: title }</code> mean in a pattern? :: Read the key <code>name</code> into a variable called <code>title</code>.
@card In <code>{ ...a, ...b }</code>, who wins when both have a key? :: <code>b</code>, because it's written later. The copy is one level deep.
