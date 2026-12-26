---
title: Map, Set and WeakMap
goal: Pick the right collection, and know when two keys count as the same.
min: 19
v: 2
---
A café counts visits. The programmer uses each customer's object as a key, so that two people with one name don't get mixed up.

@see js Two customers, one count
const ana = { id: 1 };
const ben = { id: 2 };
const visits = {};
visits[ana] = 1;
visits[ben] = 5;
console.log(visits[ana]);
== output
5
@end

@pic Both keys turn into the same text
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="16" width="130" height="44" rx="8"/>
  <text class="code" x="75" y="43">ana</text>
  <rect class="box" x="10" y="100" width="130" height="44" rx="8"/>
  <text class="code" x="75" y="127">ben</text>
  <rect class="bad" x="254" y="54" width="196" height="54" rx="8"/>
  <text class="code" x="352" y="86">[object Object]</text>
  <path class="open" d="M140 38L254 70M140 122L254 92"/>
  <circle class="solid" cx="254" cy="70" r="4"/>
  <circle class="solid" cx="254" cy="92" r="4"/>
  <text class="soft" x="352" y="134">one property: 5</text>
</svg>
== alt
The objects ana and ben both become the text object Object, so they share one property, which holds 5.
@end

A property name on an object is always a string (leaving aside a rare type called a Symbol). So both objects were turned into text, and both gave the same text.

@predict js So what are the keys of visits?
const visits = {};
visits[{ id: 1 }] = 1;
visits[{ id: 2 }] = 5;
visits[7] = 9;
console.log(Object.keys(visits));
== options
[ "7", "[object Object]" ]
[ "[object Object]", "[object Object]", "7" ]
[ 7, "[object Object]" ]
== output
[ "7", "[object Object]" ]
== why
Both objects became one key, and the number 7 became the string `"7"`. (Keys that are whole numbers are listed first.)
@end

## A Map takes any key

An object suits a few properties whose names you know as you write the code, such as `name` and `price`. When the keys are **data**, such as words someone typed, order numbers that arrive later, or objects, use a `Map`. A key in a Map can be any value, and stays as it is.

`new Map()` makes an empty one. (`new` builds an object of a built-in kind.)

@anatomy js The calls you'll use
const stock = new Map();
stock.set("flour", 12);
console.log(stock.get("flour"), stock.has("salt"), stock.size);
== part set :: Store | Adds a pair of key and value, or replaces the value.
== part get :: Read | Gives the value, or `undefined`.
== part has :: Ask | `true` if the key is there.
== part size :: Count | How many pairs there are.
@end

`stock.delete("flour")` removes a pair. You can also start a Map with pairs, `new Map([["flour", 12], ["salt", 3]])`. It remembers the order keys were first added in.

@pic Entries live apart from properties
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="10" width="440" height="150" rx="12"/>
  <text class="start code" x="28" y="38">seats</text>
  <rect class="good" x="28" y="54" width="246" height="88" rx="8"/>
  <text x="151" y="78">entries: set and get</text>
  <text class="code" x="151" y="106">table → "Iqbal"</text>
  <text class="code" x="151" y="128">NaN → "nobody"</text>
  <rect class="dash" x="290" y="54" width="144" height="88" rx="8"/>
  <text x="362" y="78">properties</text>
  <text class="code" x="362" y="110">seats["x"]</text>
</svg>
== alt
A Map keeps its entries, written by set and read by get, apart from its ordinary properties, written with square brackets.
@end

That picture is the common mistake: `seats["x"] = 1` makes a property, and no entry.

@predict js A few questions to one Map
const seats = new Map();
const table = { number: 4 };
seats.set(table, "Iqbal");
seats.set(NaN, "nobody");
seats["window"] = "Rosa";
console.log(seats.get(table));
console.log(seats.get({ number: 4 }));
console.log(seats.get(NaN));
console.log(seats.has("window"), seats.size);
== output
Iqbal
undefined
nobody
false 2
== why
`table` is the very object that went in. `{ number: 4 }` builds a new one that only looks alike. Keys are compared as with `===`, except that `NaN` matches `NaN`. The square brackets made a property, so there's no entry `"window"`.
@end

## Counting and grouping

Counting words is a classic job. A plain object goes wrong on the word `constructor`, ordinary enough on a building site.

@walk js The same count, twice
== code
const words = ["crane", "constructor"];
const asObject = {};
for (const w of words) asObject[w] = (asObject[w] ?? 0) + 1;
const asMap = new Map();
for (const w of words) asMap.set(w, (asMap.get(w) ?? 0) + 1);
console.log(typeof asObject.constructor);
console.log(asMap.get("constructor"));
== step 3
| w = "crane"
| asObject = { crane: 1 }
Nothing was stored under `crane`, so `??` gives 0, and 1 is stored.
== step 3
| w = "constructor"
| ask: What does asObject["constructor"] give before anything is stored? :: a function | undefined | 0
Every plain object can already reach a few built-in things by name. One of them is a function called `constructor`.
== step 3
| asObject = { crane: 1, constructor: "function…1" }
A function isn't `null` or `undefined`, so `??` keeps it. `+ 1` then turns it into text and joins a 1 on the end.
== step 5
| w = "constructor"
| asMap = crane → 1, constructor → 1
The Map has no such entry, so the count starts at 0.
== step 6
| w gone
| out: string
The "count" in the object is a string.
== step 7
| out: 1
The Map's count is right.
@end

### A list under each key

Often each key needs a list of things. The first time a key appears, you make the empty list. After that, `get` hands you that same array, so `push` changes what's stored.

`for (const [key, value] of map)` walks the pairs, and `[...map.keys()]` gives the keys as an array.

@code js Group parcels by town
Write `byTown(parcels)`. Each parcel is `{ code, town }`. Return a `Map` from each town to an array of the codes going there, with towns and codes in the order they arrive.
== starter
function byTown(parcels) {
  const groups = new Map();
  for (const { code, town } of parcels) {
    groups.set(town, [code]);
  }
  return groups;
}
== solution
function byTown(parcels) {
  const groups = new Map();
  for (const { code, town } of parcels) {
    if (!groups.has(town)) groups.set(town, []);
    groups.get(town).push(code);
  }
  return groups;
}
== tests
const result = byTown([{ code: "A1", town: "Leith" }, { code: "B2", town: "Ayr" }, { code: "C3", town: "Leith" }]);
check("it returns a Map", result instanceof Map, true);
check("both Leith parcels are kept", result.get("Leith"), ["A1", "C3"]);
check("towns in order of arrival", [...result.keys()], ["Leith", "Ayr"]);
check("a town called constructor works", byTown([{ code: "Z", town: "constructor" }]).get("constructor"), ["Z"]);
check("no parcels, no towns", byTown([]).size, 0);
== wrong
function byTown(parcels) {
  const groups = {};
  for (const { code, town } of parcels) {
    if (!groups[town]) groups[town] = [];
    groups[town].push(code);
  }
  return groups;
}
== hint
The starter makes a new one-item list every time, so the second Leith parcel replaces the first.
== hint
`if (!groups.has(town)) groups.set(town, []);` makes the list once, and then you `push` to `groups.get(town)`.
== why
`get` gives a reference to the stored array, so no second `set` is needed.
@end

## A Set keeps each value once

A `Set` is a collection with no repeats. `add` puts a value in, `has` asks, `delete` removes and `size` counts. It has no positions, so there's no `set[0]` and no `length`.

@see js Four names go in, three stay
const seen = new Set(["ant", "bee", "ant", "cat"]);
console.log(seen.size);
console.log([...seen]);
== output
3
[ "ant", "bee", "cat" ]
== note
`[...new Set(list)]` is the usual way to remove repeats from an array.
@end

`has` stays fast however big a Set gets. `includes` on an array looks at the items one by one.

### Comparing two Sets

@pic What two Sets share, and what they don't
<svg viewBox="0 0 460 190">
  <text class="soft" x="110" y="20">needed</text>
  <text class="soft" x="350" y="20">have</text>
  <rect class="open" x="10" y="32" width="292" height="120" rx="14"/>
  <rect class="dash" x="158" y="44" width="292" height="96" rx="14"/>
  <text x="82" y="98">milk</text>
  <text x="230" y="84">eggs</text>
  <text x="230" y="112">flour</text>
  <text x="376" y="98">salt</text>
  <text class="soft" x="82" y="176">difference</text>
  <text class="soft" x="230" y="176">intersection</text>
</svg>
== alt
Milk is only in needed, salt only in have, and eggs and flour are in both.
@end

`a.difference(b)` gives what's in `a` and not in `b`. `a.intersection(b)` gives what's in both, and `a.union(b)` everything in either. `a.isSubsetOf(b)` asks whether all of `a` is in `b`. None of them changes `a` or `b`. They reached all major browsers in 2024, so older ones may not have them.

@fill js What has to be bought, and what's already there?
== code
const needed = new Set(["eggs", "milk", "flour"]);
const have = new Set(["flour", "salt", "eggs"]);
console.log([...needed.[[difference]](have)]);
console.log([...needed.[[intersection]](have)]);
console.log(needed.[[isSubsetOf]](have));
== output
[ "milk" ]
[ "eggs", "flour" ]
false
== why
The order matters for `difference`: `needed.difference(have)` is the shopping list, while `have.difference(needed)` would be `salt`.
@end

## Alike isn't the same

A Set uses the same rule as a Map. Two objects with equal contents are two different values.

@pic Two objects that look alike
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="14" width="440" height="122" rx="12"/>
  <text class="soft" x="230" y="40">the Set, size 2</text>
  <rect class="main" x="34" y="56" width="180" height="56" rx="8"/>
  <text class="code" x="124" y="90">{ id: 7 }</text>
  <rect class="main" x="246" y="56" width="180" height="56" rx="8"/>
  <text class="code" x="336" y="90">{ id: 7 }</text>
</svg>
== alt
A Set holds two separate objects that both have id 7, so its size is 2.
@end

So `new Set(contacts)` won't remove two objects describing one person. You have to say what "the same" means, usually by an `id`.

@code js One contact per id
A sync went wrong and some contacts arrived twice. Write `uniqueById(contacts)`: return an array with one contact for each `id`, keeping the **first** one you meet, in order.
== starter
function uniqueById(contacts) {
  return [...new Set(contacts)];
}
== solution
function uniqueById(contacts) {
  const seen = new Set();
  const result = [];
  for (const contact of contacts) {
    if (!seen.has(contact.id)) {
      seen.add(contact.id);
      result.push(contact);
    }
  }
  return result;
}
== tests
const list = [{ id: 7, name: "Oto" }, { id: 9, name: "Kim" }, { id: 7, name: "Oto (old)" }];
check("two people remain", uniqueById(list).length, 2);
check("the first copy wins", uniqueById(list).map((c) => c.name), ["Oto", "Kim"]);
check("id 0 is an id too", uniqueById([{ id: 0 }, { id: 0 }]).length, 1);
check("the input is left alone", list.length, 3);
== wrong
function uniqueById(contacts) {
  const byId = new Map();
  for (const contact of contacts) byId.set(contact.id, contact);
  return [...byId.values()];
}
== hint
A Set of the contacts compares objects, and these are all different objects. What could you put in a Set that does match?
== hint
Keep a Set of ids you've already met. Add a contact to the result only if its id isn't in it.
== why
The Set holds numbers, which match by value. A Map with `set` every time comes close, but each later `set` replaces the value, so the **last** copy wins.
@end

## WeakMap lets things go

JavaScript frees the memory of an object once nothing can reach it. A Map counts as reaching its keys. So notes you keep about an object in a Map also keep that object alive. A button you've taken off the page stays in memory this way.

A `WeakMap` holds its keys **weakly**. When nothing else refers to a key, the key and its value can both be freed. `WeakSet` is the same idea for a set.

@pic The note leaves with the object
<svg viewBox="0 0 460 170">
  <text class="soft" x="115" y="20">Map</text>
  <text class="soft" x="345" y="20">WeakMap</text>
  <rect class="box" x="20" y="34" width="190" height="44" rx="8"/>
  <text x="115" y="61">notes</text>
  <rect class="main" x="20" y="112" width="190" height="44" rx="8"/>
  <text x="115" y="139">old button, kept</text>
  <path d="M115 78V104"/>
  <path class="solid" d="M115 112l-6-10h12z"/>
  <rect class="box" x="250" y="34" width="190" height="44" rx="8"/>
  <text x="345" y="61">notes</text>
  <rect class="dash" x="250" y="112" width="190" height="44" rx="8"/>
  <text class="soft" x="345" y="139">old button, freed</text>
  <path class="open" d="M345 78V84M345 92V98M345 106V110"/>
</svg>
== alt
A Map keeps the removed button in memory. A WeakMap's dashed link doesn't, so the button can be freed.
@end

The price is high. Keys must be objects (or certain Symbols), and there's no `size`, no loop and no list of keys. Entries vanish whenever memory is freed, so such a list would change at random moments.

@quiz Which jobs suit a `WeakMap` or `WeakSet`? Choose all that fit.
+ Caching a summary worked out for each order object | The entry is only useful while something holds the order, and goes when the order goes.
- Counting how often each search word was typed | The keys are strings, which a `WeakMap` refuses. Use a `Map`.
+ Marking which objects have already been checked | A `WeakSet` answers "have I seen this one?" without keeping them alive.
- Keeping a list of who is online, to show on screen | You have to loop over it, and weak collections can't be looped over.
@end

@deep Saving, and newer methods
`JSON.stringify(map)` gives `"{}"`, because `JSON` writes properties and a Map's entries aren't properties. Save `JSON.stringify([...map])`, a list of pairs, and rebuild it with `new Map(JSON.parse(text))`. `Object.entries` and `Object.fromEntries` turn an object into pairs and back.

The 2026 edition of the language added `getOrInsert`, so that `groups.getOrInsert(town, []).push(code)` does the grouping in one line. Your browser may not have it yet.

Keys match by a rule called *SameValueZero*: like `===`, but `NaN` matches `NaN`.
@end

@ask
? When is a plain object still the right choice?
When you know the property names as you write the code, or the data goes straight into `JSON.stringify`. Use a `Map` when keys arrive while the program runs, aren't strings, or come and go often.
? How would you keep only the most recently used items?
A Map keeps keys in the order they were added. On each use, `delete` the key and `set` it again, so the stalest one is always first.
? Does a `WeakMap` free memory at once?
No. It only allows it. When memory is freed is up to the engine, and your program can't watch it happen.
@end

@card When do two keys count as the same in a Map or Set? :: When <code>===</code> says so, except that <code>NaN</code> matches <code>NaN</code>. Objects match only if they're the same object.
@card Why is <code>map["x"] = 1</code> a bug? :: It sets a property on the Map. Entries are made with <code>set</code> and read with <code>get</code>.
@card What can a <code>WeakMap</code> not do, and why? :: It can't be looped over or counted, because entries can vanish whenever memory is freed.
