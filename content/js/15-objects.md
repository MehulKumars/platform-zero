---
title: Records
goal: Group named values in an object, and walk through them.
min: 30
needs: js/arrays
---
@predict js The object has no "city". What happens?
const rider = { name: "Ravi", age: 30 };
console.log(rider.name);
console.log(rider.city);
== options
Ravi\nundefined
Ravi\nnull
Ravi, then an error
== output
Ravi
undefined
== why
Asking an object for a name it doesn't have gives `undefined`. That's convenient, and it also means a spelling mistake such as `rider.nmae` raises no error.
@end

In an array you find things by position. In an **object** you find them by name. `{ name: "Ravi", age: 30 }` has two **properties**, each made of a **key** (`name`, `age`) and a **value**.

There are two ways to reach a property.

@rule Dot or brackets
| Written | The key that's used |
|---|---|
| `rider.name` | the word after the dot, exactly as spelled |
| `rider["name"]` | the value of the expression in the brackets |

Use the dot when you know the key while writing the code. Use brackets when the key is **in a variable**, is worked out, or isn't a valid variable name, as in `rider["blood group"]`.
@end

@spot js This should show Ravi's age, and shows undefined. Which line?
== code
const rider = { name: "Ravi", age: 30 };  ~~ a fine object
const field = "age";  ~~ storing the wanted key in a variable is normal
console.log(rider.field);  //!!
== why
`rider.field` asks for a property spelled f-i-e-l-d. The dot never looks at your variable. `rider[field]` works out `field` first, giving `"age"`, and reads that.
@end

Setting works the same way, whether the property exists or not. `delete` removes one.

```js
const rider = { name: "Ravi" };
rider.age = 30;          // added
rider.age = 31;          // changed
delete rider.name;       // removed
```

## Reading from nothing

A missing property gives `undefined`. Asking `undefined` or `null` for **its** property is different: there's nothing to look inside, so it throws a `TypeError`.

```js
const order = { id: 7 };
order.address;          // undefined
order.address.city;     // TypeError
order.address?.city;    // undefined
```

`?.` checks what's on its left. If that is `null` or `undefined`, the rest of the chain is skipped and the answer is `undefined`. Pair it with `??`, which you met in the lesson on decisions, to supply a fallback.

@fill js Show the city, or "unknown" when there's no address
== code
const order = { id: 7 };
const city = order.address[[?.]]city [[??]] "unknown";
console.log(city);
== output
unknown
== why
`order.address` is `undefined`, so `?.` stops there and gives `undefined`. `??` then picks the right side. Use `?.` where a part really may be missing. Everywhere else, an error tells you about a bug.
@end

## Ways to write an object

- **Shorthand:** if a variable and a key share a name, `{ name }` means `{ name: name }`.
- **Computed key:** `{ [field]: 30 }` uses the value of `field` as the key.
- **Method:** `{ greet() { return "hi"; } }` stores a function, called as `obj.greet()`.

Keys are always **strings**, apart from the special `symbol` values. A number used as a key is turned into a string, so `scores[1]` and `scores["1"]` are the same property.

To ask whether a key is there, `Object.hasOwn(obj, key)` checks the object's **own** properties. `key in obj` also says yes to **inherited** ones, which objects usually get from a shared parent (the lesson on prototypes explains this). `"toString" in {}` is `true`.

## Walking through an object

`Object.keys(obj)` gives an array of the keys, `Object.values(obj)` of the values, and `Object.entries(obj)` of `[key, value]` pairs. `Object.fromEntries(pairs)` goes the other way.

The order is fixed, and it isn't always the order you wrote.

@predict js
const tally = { pear: 4, 10: 1, apple: 2, 2: 7 };
console.log(Object.keys(tally));
== options
[ "pear", "10", "apple", "2" ]
[ "2", "10", "apple", "pear" ]
[ "2", "10", "pear", "apple" ]
[ "10", "2", "pear", "apple" ]
== output
[ "2", "10", "pear", "apple" ]
== why
Keys that look like whole numbers from 0 upwards come first, in number order. All other keys follow in the order they were added. Nothing is sorted alphabetically.
@end

@walk js Counting letters
== code
const counts = {};
for (const ch of "noon") {
  counts[ch] = (counts[ch] ?? 0) + 1;
}
console.log(Object.entries(counts).join(" "));
== step 1
| counts = {}
Empty, because no letter has been seen.
== step 3
| ch = "n"
| counts = { n: 1 }
`counts["n"]` doesn't exist, so `??` gives 0, and 0 + 1 is stored.
== step 3
| ch = "o"
| counts = { n: 1, o: 1 }
Same again for a new letter.
== step 3
| ch = "o"
| ask: What is stored now? :: counts.o becomes 2 | a second o key is added | counts.o stays 1
| counts = { n: 1, o: 2 }
A key exists only once in an object, so writing to it replaces the value.
== step 3
| ch = "n"
| counts = { n: 2, o: 2 }
The last letter.
== step 5
| out: n,2 o,2
`entries` gives `[["n", 2], ["o", 2]]`, and `join` writes each pair with a comma.
@end

@code js Tally the votes
Given an array of names, return an object saying how many votes each name got.
== starter
function tally(votes) {
  const result = {};

  return result;
}
== solution
function tally(votes) {
  const result = {};
  for (const name of votes) {
    result[name] = (result[name] ?? 0) + 1;
  }
  return result;
}
== tests
check("counts each name", tally(["Ina", "Jo", "Ina"]), { Ina: 2, Jo: 1 });
check("no votes", tally([]), {});
check("one name", tally(["Kim", "Kim", "Kim"]), { Kim: 3 });
== wrong
function tally(votes) {
  const result = {};
  for (const name of votes) {
    result.name = (result.name ?? 0) + 1;
  }
  return result;
}
== hint
The key is the voter's choice, which is in a variable. Dot or brackets?
== hint
`result[name]`, falling back to 0 the first time.
== why
Keys made from data need brackets. With `result.name` every vote lands on one property called `name`.
@end

@code js Turn a lookup round
Write `invert(obj)`: keys become values and values become keys. `{ in: "India" }` becomes `{ India: "in" }`. You may assume no two values are the same.
== starter
function invert(obj) {

}
== solution
function invert(obj) {
  const result = {};
  for (const key of Object.keys(obj)) {
    result[obj[key]] = key;
  }
  return result;
}
== tests
check("country codes", invert({ in: "India", ke: "Kenya" }), { India: "in", Kenya: "ke" });
check("empty", invert({}), {});
check("number values become keys", invert({ one: 1 }), { 1: "one" });
== wrong
function invert(obj) {
  const result = {};
  for (const key of Object.keys(obj)) {
    result.key = obj[key];
  }
  return result;
}
== hint
Loop over `Object.keys(obj)`. For each key, what is the value?
== hint
The value `obj[key]` is the new key: `result[...] = key`.
== why
The new key and its value both come from the data, so the key goes in brackets and the value is a variable.
@end

## JSON is text

Programs send data to each other and save it as text. **JSON** is a text format for that, with a spelling borrowed from the way objects and arrays are written in JavaScript. `JSON.stringify(value)` makes the text and `JSON.parse(text)` reads it back.

@walk js A round trip that loses something
== code
const booking = { who: "Lee", when: new Date("2026-03-05"), note: undefined };
const text = JSON.stringify(booking);
console.log(text);
const back = JSON.parse(text);
console.log(typeof booking.when, typeof back.when);
== step 1
| booking.when = a Date object
`new Date(...)` makes an object that stands for a moment in time.
== step 3
| out: {"who":"Lee","when":"2026-03-05T00:00:00.000Z"}
JSON has no dates, so the date writes itself as a string. `note` has vanished: JSON has no `undefined`. The keys now have double quotes, and the whole thing is one string.
== step 4
| back.when = "2026-03-05T00:00:00.000Z"
`parse` sees a string and gives you a string. It can't know it used to be a date.
== step 5
| out: object string
The data that came back isn't the data that went in.
@end

@rule What JSON.stringify does with awkward values
| Value | Result |
|---|---|
| a property holding `undefined` or a function | left out |
| `undefined` or a function inside an array | `null` |
| `NaN`, `Infinity` | `null` |
| a `Date` | a string |
| a `bigint`, or an object that contains itself | throws `TypeError` |

`JSON.parse` gives back only objects, arrays, strings, numbers, booleans and `null`. Text that breaks the format, such as a key without quotes, throws `SyntaxError`.
@end

@predict js
const data = { score: NaN, tries: [1, undefined], done: undefined };
console.log(JSON.stringify(data));
== options
{"score":NaN,"tries":[1,undefined]}
{"score":null,"tries":[1,null]}
{"score":null,"tries":[1],"done":null}
== output
{"score":null,"tries":[1,null]}
== why
`NaN` becomes `null`. Inside an array the `undefined` is kept as `null` so later positions don't move. As a property, `done` is left out.
@end

@code js Follow a path
Write `get(obj, path)`, where `path` is a string such as `"user.address.city"`. Return the value at the end of the path, or `undefined` if any step is missing. A stored `0` or `false` must come back as it is. `path.split(".")` gives the steps as an array.
== starter
function get(obj, path) {

}
== solution
function get(obj, path) {
  let current = obj;
  for (const key of path.split(".")) {
    current = current?.[key];
  }
  return current;
}
== tests
const data = { user: { name: "Noor", visits: 0, address: null }, ok: false };
check("one step", get(data, "ok"), false);
check("two steps", get(data, "user.name"), "Noor");
check("zero is a real value", get(data, "user.visits"), 0);
check("missing at the end", get(data, "user.age"), undefined);
check("missing in the middle", get(data, "shop.name"), undefined);
check("null in the middle", get(data, "user.address.city"), undefined);
== wrong
function get(obj, path) {
  let current = obj;
  for (const key of path.split(".")) {
    current = current[key];
  }
  return current;
}
== hint
Keep a variable for "where I am now". Start it at `obj` and move one step per key.
== hint
`current = current[key]` moves a step. What if `current` is already `null` or `undefined`?
== hint
`current?.[key]` is the bracket form of `?.`.
== why
Each round goes one level deeper. `?.[key]` turns a missing step into `undefined`, and it stays `undefined` for the rest of the path. Testing with `if (!current)` would be wrong, since 0 and `false` are real values.
@end

@why Why one structure does two jobs
JavaScript uses the object both as a **record**, with fields you know in advance (a rider's name and age), and as a **dictionary**, with keys that come from data (a vote count). One simple structure covered both. The cost is that the dictionary use runs into leftovers of the record one: inherited names like `toString`, and number-like keys jumping the queue. A later lesson shows `Map`, which was made for dictionaries.
@end

@ask
? Is an object the same as JSON?
No. An object is a value in a running program and can hold functions, dates and other objects. JSON is a string that describes plain data.
? When do I need quotes around a key?
In JSON, always. In JavaScript, only when the key isn't a valid name, such as `"first-name"`.
@end

@card When must you use <code>obj[key]</code> instead of <code>obj.key</code>? :: When the key is in a variable, is worked out, or isn't a valid name.
@card What happens when you read a property of <code>undefined</code>? :: A <code>TypeError</code>. <code>?.</code> gives <code>undefined</code> instead.
@card In what order does <code>Object.keys</code> list keys? :: Whole-number keys first, ascending, then the other strings in the order they were added.
