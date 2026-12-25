---
title: Map, Set and WeakMap
goal: Pick the right collection, and know how each one decides that two keys are the same.
min: 28
---
@predict js A café counts visits, using the customer objects themselves as keys.
const visits = {};
const ana = { id: 1 };
const ben = { id: 2 };
visits[ana] = 1;
visits[ben] = 5;
console.log(visits[ana]);
console.log(Object.keys(visits));
== options
1\n[ "[object Object]" ]
5\n[ "[object Object]" ]
1\n[ "[object Object]", "[object Object]" ]
== output
5
[ "[object Object]" ]
== why
A property name on an object is always a string (or a symbol). So JavaScript turns `ana` into a string before using it, and any plain object turns into the same one, `"[object Object]"`. `ben` wrote over `ana`'s entry, and there's only one property in the whole thing.
@end

An object is made for a **record**: a few fields whose names you know while writing the code, such as `name` and `price`. It's a poor fit when the keys are **data**: words a user typed, ids from a server, or objects. For that job JavaScript has `Map`.

A `Map` holds pairs of a key and a value. The key can be any value at all, and it's kept as it is, with no turning into text.

```js
const stock = new Map();
stock.set("flour", 12);
stock.set(42, "a number as a key");
console.log(stock.get("flour"));   // 12
console.log(stock.has("salt"));    // false
console.log(stock.size);           // 2
stock.delete(42);                  // true: there was something to remove
```

You can also start one with pairs: `new Map([["flour", 12], ["salt", 3]])`.

@rule How a Map finds a key
1. `set(key, value)` stores a pair. If the key is already there, only its value changes, and the pair keeps its place in the order.
2. `get(key)` gives the value, or `undefined` when the key isn't there. `has(key)` tells those two cases apart when `undefined` could be a real value.
3. Two keys are the **same key** when `===` says so, with one difference: `NaN` matches `NaN`. The language's own name for this comparison is *SameValueZero*.
4. So strings, numbers and booleans match by value. Objects and arrays match only if they're **the very same object**.
5. A Map remembers the order in which keys were first added, and loops over it follow that order.
6. `map[key] = value` and `map[key]` don't touch the entries. They set and read an ordinary property on the Map object.
@end

@predict js A few questions to one Map. What prints?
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
`table` is the same object that went in, so it's found. `{ number: 4 }` builds a new object. It looks the same, but it isn't the same one, as with `===` in the lesson on references. `NaN` is found by the special case in rule 3. The square-bracket line made a property on the Map object, so there's no entry called `"window"` and the size stays 2.
@end

If you want to look things up by their contents, make the key out of the contents: `seats.set(table.number, "Iqbal")`, then `seats.get(4)`.

## Where an object goes wrong

Counting words is the classic job. Here both kinds of container get the word `"constructor"`, which is an ordinary word on a building site.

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
There's no `asObject.crane` yet, so `??` supplies 0, and 0 + 1 is stored.
== step 3
| w = "constructor"
| ask: What does asObject["constructor"] give before anything was stored there? :: a function | undefined | 0
The object has no property of its own with that name, so the search goes up its prototype chain. `Object.prototype.constructor` is there, and it's a function.
== step 3
| asObject = { crane: 1, constructor: "function Object() { [native code] }1" }
A function isn't `null` or `undefined`, so `??` keeps it. Then `+ 1` turns the function into text and joins a `1` on the end.
== step 5
| w = "constructor"
| asMap = Map { "crane" => 1, "constructor" => 1 }
A Map's entries are stored apart from its properties and prototype. It has no entry called `"constructor"`, so `get` gives `undefined`, and the count starts at 0 as it should.
== step 6
| w gone
| out: string
The "count" in the object is now a string.
== step 7
| out: 1
The Map counted the word once, and `get` gives the number 1.
@end

@why Why there's a separate Map
Objects were in the language from the start and were built for records with methods. That's why every object inherits from a prototype and why property names are strings. Used as a dictionary, those two features turn into bugs: keys that aren't strings get squashed together, and names such as `constructor` are already "there".

`Map` was added in 2015 to be a dictionary and nothing else. The price is a wordier syntax, `get` and `set` instead of a dot, and no literal form like `{ }`.
@end

## Looping, converting and saving

A Map is **iterable**, which means `for...of` and spread work on it. Each step hands you a `[key, value]` pair, and destructuring takes it apart:

```js
for (const [item, count] of stock) console.log(item, count);
const names = [...stock.keys()];       // an array of the keys
const fromObject = new Map(Object.entries({ a: 1, b: 2 }));
const backAgain = Object.fromEntries(fromObject);  // { a: 1, b: 2 }
```

One trap when saving: `JSON.stringify(stock)` gives `"{}"`, because JSON writes an object's properties and a Map's entries aren't properties. Save `JSON.stringify([...stock])`, an array of pairs, and rebuild with `new Map(JSON.parse(text))`.

A very common pattern is **grouping**: one key, a list of things under it. The first time a key appears you must create the list.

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
The starter makes a new one-item list every time, so the second Leith parcel throws the first away.
== hint
`if (!groups.has(town)) groups.set(town, []);` creates the list once.
== hint
`groups.get(town)` hands you the array itself, not a copy, so `push` changes what's stored in the Map.
== why
`get` returns a reference to the stored array. Pushing to it changes the entry, with no second `set` needed.
@end

The newest version of the language (2026) folds "create it if missing" into one method, `getOrInsert`. Your browser may not have it yet, so it's shown here and not run:

```js
groups.getOrInsert(town, []).push(code);
```

## Set: values without repeats

A `Set` holds each value **once**. It uses the same "same key" rule as a Map. `add` puts a value in (adding it again does nothing), `has` asks, `delete` removes, and `size` counts. There's no `length` and no `set[0]`, because a Set has no positions.

```js
const seen = new Set(["ant", "bee", "ant"]);
console.log(seen.size);            // 2
console.log(seen.length);          // undefined
const unique = [...new Set([3, 1, 3, 3])];   // [3, 1]
```

That last line is the usual way to remove duplicates from an array.

`has` on a Set stays fast however big the Set gets. `includes` on an array looks at the items one by one.

Sets can also be compared with each other. These methods are recent (2025), and each leaves both originals alone:

| Method on `a`, given `b` | What you get |
|---|---|
| `a.union(b)` | a new Set: everything in either |
| `a.intersection(b)` | a new Set: only what's in both |
| `a.difference(b)` | a new Set: what's in `a` and not in `b` |
| `a.isSubsetOf(b)` | `true` when everything in `a` is also in `b` |

@fill js A kitchen compares what a recipe needs with what's on the shelf.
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
The order of the two Sets matters for `difference`: `needed.difference(have)` is the shopping list, while `have.difference(needed)` would be `["salt"]`, the things you have no use for.
@end

Because objects match only by identity, `new Set(orders)` won't remove two separate objects that describe the same order. You have to say what "the same" means, usually by an id.

@code js One entry per id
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
    if (seen.has(contact.id)) continue;
    seen.add(contact.id);
    result.push(contact);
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
  const byId = new Map(contacts.map((c) => [c.id, c]));
  return [...byId.values()];
}
== hint
A Set of the contacts compares objects, and these are all different objects. What could you put in a Set that does match?
== hint
Keep a Set of ids you've already met. Skip a contact whose id is in it.
== why
The Set holds numbers, which match by value. Storing the positions in a `Map` with `set` every time is close, but each later `set` replaces the value, so the **last** copy wins.
@end

## WeakMap: notes about an object

Sometimes you want to attach information to an object you didn't make, without changing it. A Map keyed by that object works, with one catch. As long as the Map holds the key, the object can't be thrown away, even when the rest of the program has finished with it. JavaScript frees memory only for objects that nothing can reach any more.

A `WeakMap` holds its keys **weakly**: the entry doesn't count as a reason to keep the key alive. When nothing else refers to the key, the key and its value can both be freed. `WeakSet` is the same idea for a set.

```js
const lastClick = new WeakMap();
function remember(button) {
  lastClick.set(button, Date.now());  // goes away when the button does
}
```

It gives up a lot for that. Keys must be objects (or symbols that weren't made with `Symbol.for`), and there's no `size`, no loop and no `keys()`. Freeing memory happens whenever the engine chooses, so a list of the current entries would change at unpredictable moments.

@quiz Which of these jobs is a `WeakMap` or `WeakSet` right for? Choose all that fit.
+ Caching a computed summary for each order object, while the order exists | The cache entry is only useful while someone holds the order, and it disappears with it.
- Counting how often each search word was typed | The keys are strings, which a `WeakMap` refuses. Use a `Map`.
+ Marking which document objects have already been checked | A `WeakSet` answers "have I seen this object?" without keeping documents alive.
- Keeping a list of everyone online, to show on screen | You must loop over it, and weak collections can't be looped over.
@end

@code js Keep the newest, drop the stalest
Write `class RecentCache` with a fixed `limit`. `set(key, value)` stores a pair and `get(key)` returns the value or `undefined`. Both count as **using** the key. When there are more keys than the limit, remove the one used longest ago.

A Map lists keys in the order they were added, and `map.keys().next().value` reads the oldest one. (`next` is explained in the next lesson.)
== starter
class RecentCache {
  constructor(limit) {
    this.limit = limit;
    this.items = new Map();
  }
  get(key) {
    return this.items.get(key);
  }
  set(key, value) {
    this.items.set(key, value);
  }
}
== solution
class RecentCache {
  constructor(limit) {
    this.limit = limit;
    this.items = new Map();
  }
  get(key) {
    if (!this.items.has(key)) return undefined;
    const value = this.items.get(key);
    this.items.delete(key);
    this.items.set(key, value);
    return value;
  }
  set(key, value) {
    this.items.delete(key);
    this.items.set(key, value);
    if (this.items.size > this.limit) {
      this.items.delete(this.items.keys().next().value);
    }
  }
}
== tests
const a = new RecentCache(2);
a.set("x", 1); a.set("y", 2); a.set("z", 3);
check("the oldest is dropped", [a.get("x"), a.get("y"), a.get("z")], [undefined, 2, 3]);
const b = new RecentCache(2);
b.set("x", 1); b.set("y", 2); b.get("x"); b.set("z", 3);
check("reading a key protects it", [b.get("x"), b.get("y")], [1, undefined]);
const c = new RecentCache(2);
c.set("x", 1); c.set("y", 2); c.set("x", 10); c.set("z", 3);
check("writing a key again protects it", [c.get("x"), c.get("y")], [10, undefined]);
const d = new RecentCache(2);
d.set("n", 0); d.set("m", 2); d.get("n"); d.set("k", 3);
check("a stored 0 is still a real value", [d.get("n"), d.get("m")], [0, undefined]);
== wrong
class RecentCache {
  constructor(limit) { this.limit = limit; this.items = new Map(); }
  get(key) { return this.items.get(key); }
  set(key, value) {
    this.items.set(key, value);
    if (this.items.size > this.limit) this.items.delete(this.items.keys().next().value);
  }
}
== wrong
class RecentCache {
  constructor(limit) { this.limit = limit; this.items = new Map(); }
  get(key) {
    const value = this.items.get(key);
    if (value) { this.items.delete(key); this.items.set(key, value); }
    return value;
  }
  set(key, value) {
    this.items.delete(key);
    this.items.set(key, value);
    if (this.items.size > this.limit) this.items.delete(this.items.keys().next().value);
  }
}
== hint
Rule 1 matters here: calling `set` on a key that exists doesn't move it. How could you move it to the end?
== hint
`delete` it and `set` it again. It's now the newest.
== hint
In `get`, check with `has` first, so a stored `0` is treated as present and a missing key isn't added.
== why
This is called a **least recently used** cache. The Map's order does the bookkeeping: delete and re-add to mark a key as fresh, and the stale ones collect at the front.
@end

@code js A phone book that works both ways
Write `class TwoWay` pairing names with desk numbers. `set(name, desk)` pairs them, `deskOf(name)` and `nameAt(desk)` look them up, and both give `undefined` when there's no pair. One person has one desk and one desk has one person, so a new pair must remove any older pair that used **either** of them.
== starter
class TwoWay {
  constructor() {
    this.desks = new Map();
    this.names = new Map();
  }
  set(name, desk) {
    this.desks.set(name, desk);
    this.names.set(desk, name);
  }
  deskOf(name) {
    return this.desks.get(name);
  }
  nameAt(desk) {
    return this.names.get(desk);
  }
}
== solution
class TwoWay {
  constructor() {
    this.desks = new Map();
    this.names = new Map();
  }
  set(name, desk) {
    if (this.desks.has(name)) this.names.delete(this.desks.get(name));
    if (this.names.has(desk)) this.desks.delete(this.names.get(desk));
    this.desks.set(name, desk);
    this.names.set(desk, name);
  }
  deskOf(name) {
    return this.desks.get(name);
  }
  nameAt(desk) {
    return this.names.get(desk);
  }
}
== tests
const t = new TwoWay();
t.set("Vera", 3);
check("both directions", [t.deskOf("Vera"), t.nameAt(3)], [3, "Vera"]);
t.set("Vera", 5);
check("Vera moved, so desk 3 is free", [t.nameAt(3), t.nameAt(5), t.deskOf("Vera")], [undefined, "Vera", 5]);
t.set("Juno", 5);
check("Juno took desk 5, so Vera has none", [t.deskOf("Vera"), t.nameAt(5), t.deskOf("Juno")], [undefined, "Juno", 5]);
t.set("Juno", 5);
check("setting the same pair twice is harmless", [t.deskOf("Juno"), t.nameAt(5)], [5, "Juno"]);
== wrong
class TwoWay {
  constructor() { this.desks = new Map(); this.names = new Map(); }
  set(name, desk) {
    if (this.desks.has(name)) this.names.delete(this.desks.get(name));
    this.desks.set(name, desk);
    this.names.set(desk, name);
  }
  deskOf(name) { return this.desks.get(name); }
  nameAt(desk) { return this.names.get(desk); }
}
== hint
Set Vera at 3, then Vera at 5, and write out both maps. Which entry is stale?
== hint
There are two ways for an old pair to be in the way: the name already has a desk, or the desk already has a name. Clear both before storing.
== why
Two maps that describe the same facts must be changed together. Keeping both inside a class means no other code can update one and forget the other.
@end

@ask
? When is a plain object still the right choice?
When the field names are known as you write the code (`user.name`), or when the data is going straight to JSON. Reach for a `Map` when keys arrive at run time, aren't strings, are added and removed often, or you need to know how many there are.
? Can I find an entry by value?
Not directly. Loop over the pairs, or keep a second Map the other way round as in the last exercise.
? Does `WeakMap` free memory at once?
No. It only allows the memory to be freed. When that happens is up to the engine, and your program can't watch it happen through the WeakMap.
@end

@card When do two keys count as the same in a Map or Set? :: When <code>===</code> says so, except that <code>NaN</code> matches <code>NaN</code>. Objects match only if they're the same object.
@card Why is <code>map["x"] = 1</code> a bug? :: It sets a property on the Map object. Entries are made with <code>set</code> and read with <code>get</code>.
@card What can a <code>WeakMap</code> not do, and why? :: It can't be looped over or counted, because entries can disappear whenever memory is freed.
