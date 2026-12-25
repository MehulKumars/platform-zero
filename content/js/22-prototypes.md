---
title: Prototypes
goal: Follow where JavaScript finds a property, and what new really does.
min: 30
needs: js/this
---
@predict js Where is push?
const scores = [7, 9];
console.log(Object.hasOwn(scores, "push"));
console.log("push" in scores);
scores.push(4);
console.log(Object.keys(scores));
== options
true\ntrue\n[ "0", "1", "2", "push" ]
false\ntrue\n[ "0", "1", "2" ]
false\nfalse\n[ "0", "1", "2" ]
== output
false
true
[ "0", "1", "2" ]
== why
The array doesn't have a property called `push` of its own, so `Object.hasOwn` says `false`. Yet `"push" in scores` says `true` and the call works. The function is stored on another object, and the array has a link to it.
@end

You've seen this pattern before. `Object.hasOwn` asks about one object, while `in` also counts **inherited** properties: ones found somewhere else on the object's behalf. This lesson is about that "somewhere else".

Every object has a hidden link to one other object, or to `null`. The linked object is called its **prototype**. The language's description writes the hidden link as `[[Prototype]]`, and you can read it with `Object.getPrototypeOf(obj)`.

@rule What happens when you read obj.name
1. Look for a property `name` on `obj` itself. If it's there, that's the answer.
2. If not, follow `obj`'s prototype link and look on that object.
3. Keep following links. Stop at the first object that has the property.
4. If the link is `null` and nothing was found, the answer is `undefined`.

The row of objects you pass through is the **prototype chain**.
@end

@walk js The chain behind an array
== code
const list = ["tea"];
const first = Object.getPrototypeOf(list);
console.log(first === Array.prototype);
console.log(Object.hasOwn(first, "push"));
const second = Object.getPrototypeOf(first);
console.log(second === Object.prototype);
console.log(Object.getPrototypeOf(second));
== step 1
| row Chain: list
`list` owns two things: `"0"` and `length`. That's all.
== step 2 3
| row Chain: list | Array.prototype
| out: true
Its prototype is an object called `Array.prototype`. Every array you make is linked to this same object.
== step 4
| out: true
`push` lives here, together with `map`, `filter`, `slice` and the other array methods. There's one copy for the whole program.
== step 5 6
| row Chain: list | Array.prototype | Object.prototype
| out: true
`Array.prototype` is an object too, so it has its own link. It leads to `Object.prototype`, where methods that any object can use live, such as `toString`.
== step 7
| row Chain: list | Array.prototype | Object.prototype | null
| ask: What does list.colour give? :: undefined | null | an error
| out: null
The chain ends here. Reading `list.colour` would look at all three objects, reach `null` and give `undefined`.
@end

A method found on the chain still gets `this` from the call. In `scores.push(4)`, the object before the dot is `scores`, so `this` is `scores`, although the function was found on `Array.prototype`. That's how one function can serve every array.

## Making your own link

`Object.create(proto)` makes a new, empty object whose prototype is `proto`.

@fill js One description for every printer
Make `hall` inherit from `printer`, then check the link.
== code
const printer = {
  describe() { return `${this.name} prints ${this.colour}`; },
};
const hall = Object.[[create]]([[printer]]);
hall.name = "Hall";
hall.colour = "black";
console.log(hall.describe());
console.log(Object.[[getPrototypeOf]](hall) === printer);
console.log(Object.keys(hall));
== output
Hall prints black
true
[ "name", "colour" ]
== why
`hall` owns only its data. `describe` is found on `printer`, and runs with `this` set to `hall`. `Object.keys` lists own properties, so `describe` isn't in it.
@end

Reading walks the chain. **Writing doesn't.** `obj.name = value` normally creates or changes a property on `obj` itself, even when the chain already has one with that name. Your own property then hides the inherited one, which is called **shadowing**. (The exception is an inherited setter, a function that runs on assignment. You'll meet setters in the next lesson.)

@predict js Settings that fall back to defaults
const defaults = { theme: "light", size: 14 };
const mine = Object.create(defaults);
mine.size = 18;
console.log(mine.size, defaults.size);
console.log(mine.theme);
defaults.theme = "dark";
console.log(mine.theme);
delete mine.size;
console.log(mine.size);
== output
18 14
light
dark
14
== why
The write gave `mine` its own `size` and left `defaults` alone. `theme` was never written on `mine`, so every read goes to `defaults` and sees its current value. Deleting the own `size` uncovers the inherited one.
== step 3
| mine = { size: 18 }
| defaults = { theme: "light", size: 14 }
Writing creates `size` on `mine`. The link stays as it is.
== step 4
| out: 18 14
`mine.size` is found at once. `defaults.size` never changed.
== step 5
| out: light
`mine` has no `theme`, so the search moves to `defaults`.
== step 6 7
| defaults = { theme: "dark", size: 14 }
| out: dark
Nothing was copied when `mine` was made. The read looks at `defaults` now.
== step 8 9
| mine = {}
| out: 14
With its own `size` gone, the search carries on up the chain.
@end

@spot js Ana puts a bell in her basket, and Ben's basket has it too. Which line is the reason?
== code
const basket = {
  items: [], //!!
  add(item) { this.items.push(item); },  ~~ A normal method. `this` is whichever basket you called it on.
};
const ana = Object.create(basket);  ~~ A new, separate object.
const ben = Object.create(basket);  ~~ Another one, with the same prototype.
ana.add("bell");
console.log(ben.items);
== why
There's one array, on the prototype. `this.items` **reads** `items`, finds nothing on `ana` and walks up to `basket`. Then `push` changes that shared array. Nothing ever wrote an own `items` on `ana`. Share methods through a prototype, and give each object its own data.
@end

## What new does

Making an object, linking it and filling in its data is a common job, so there's syntax for it. You write a normal function that fills in `this`, and call it with `new`. Such a function is called a **constructor**, and by habit its name starts with a capital.

Every `function` you write gets a property called `prototype`, holding an object. On its own it does nothing. `new` uses it.

@rule What new F(a, b) does, in order
1. Make a new empty object.
2. Set that object's prototype to `F.prototype`.
3. Run `F(a, b)` with `this` set to the new object.
4. If `F` returned an object (or a function), that is the result. Otherwise the result is the new object.
@end

@predict js Two different things called prototype
function Locker(number) {
  this.number = number;
}
Locker.prototype.open = function () {
  return "Locker " + this.number + " is open";
};
const a = new Locker(12);
console.log(a.open());
console.log(Object.keys(a));
console.log(Object.getPrototypeOf(a) === Locker.prototype);
console.log(Object.getPrototypeOf(Locker) === Locker.prototype);
console.log(Object.getPrototypeOf(Locker) === Function.prototype);
== output
Locker 12 is open
[ "number" ]
true
false
true
== why
`Locker.prototype` is the object that **instances** (the objects made with `new`) will be linked to. It isn't `Locker`'s own prototype. `Locker` is a function, so its own link leads to `Function.prototype`, where `call`, `apply` and `bind` live.
== step 1 2 3
`Locker` is defined. JavaScript gives it a `prototype` object automatically.
== step 4 5 6
| row Locker.prototype: constructor | open
`open` is added to that object, once.
== step 7
| a = { number: 12 }
`new` makes an empty object, links it to `Locker.prototype`, runs `Locker` with `this` as the new object, and returns it.
== step 8 9
| out: Locker 12 is open
| out: [ "number" ]
`open` is found one step up the chain. `a` owns only `number`.
== step 10 11 12
| out: true
| out: false
| out: true
`a`'s link points at `Locker.prototype`. `Locker`'s own link points somewhere else.
@end

The operator `value instanceof F` asks about the chain: is `F.prototype` anywhere on `value`'s chain? So `a instanceof Locker` is `true`, and `[] instanceof Object` is `true` as well.

Strings, numbers and booleans aren't objects, yet `"tea".toUpperCase()` works. For the length of that lookup, JavaScript treats the string as if it were wrapped in an object linked to `String.prototype`, and finds the method there.

@why Why links and not copies
Brendan Eich took the idea of prototypes from a language called Self, and has said he's glad he did. An object passes a question on to another object, which is called **delegation**, and a whole program can be built from that one rule.

A link costs one hidden field per object, while copying every method into every object would cost memory each time. A link also stays current: add a method to a prototype and every object linked to it has it at once. The price is that a property can come from far away, and a change to a shared prototype is felt everywhere. Management also told Eich the language had to look like Java, and in both you make objects with `new`.
@end

@code js A constructor with shared methods
Write the constructor `Playlist(owner)`. Each playlist has its own `owner` and its own list `songs`. Add two methods on `Playlist.prototype`: `add(song)` stores a song and returns how many there are now, and `summary()` returns text such as `"Ana: Drift, Glow"`.
== starter
function Playlist(owner) {
}
== solution
function Playlist(owner) {
  this.owner = owner;
  this.songs = [];
}
Playlist.prototype.add = function (song) {
  this.songs.push(song);
  return this.songs.length;
};
Playlist.prototype.summary = function () {
  return `${this.owner}: ${this.songs.join(", ")}`;
};
== tests
const a = new Playlist("Ana"), b = new Playlist("Ben");
check("add returns the count", a.add("Drift"), 1);
a.add("Glow");
check("summary names owner and songs", a.summary(), "Ana: Drift, Glow");
check("Ben's list is his own", b.summary(), "Ben: ");
check("add is on the prototype", Object.hasOwn(Playlist.prototype, "add"), true);
check("add is not copied into the object", Object.hasOwn(a, "add"), false);
check("both share one summary", a.summary === b.summary, true);
== wrong
function Playlist(owner) {
  this.owner = owner;
  this.songs = [];
  this.add = function (song) { this.songs.push(song); return this.songs.length; };
  this.summary = function () { return `${this.owner}: ${this.songs.join(", ")}`; };
}
== wrong
function Playlist(owner) {
  this.owner = owner;
}
Playlist.prototype.songs = [];
Playlist.prototype.add = function (song) { this.songs.push(song); return this.songs.length; };
Playlist.prototype.summary = function () { return `${this.owner}: ${this.songs.join(", ")}`; };
== hint
Data goes on `this` inside the constructor. Methods go on `Playlist.prototype`, outside it.
== hint
Use `function` for the methods. An arrow has no `this` of its own.
== why
The constructor runs once per object, so anything it creates is new each time. The two assignments to `Playlist.prototype` run once in the whole program.
@end

@code js Write instanceof yourself
Write `myInstanceof(value, F)` to give the same answer as `value instanceof F`, without using `instanceof`. Try it on an array, on plain text and on `null`.
== starter
function myInstanceof(value, F) {
  return false;
}
== solution
function myInstanceof(value, F) {
  if (value === null || (typeof value !== "object" && typeof value !== "function")) {
    return false;
  }
  let current = Object.getPrototypeOf(value);
  while (current !== null) {
    if (current === F.prototype) return true;
    current = Object.getPrototypeOf(current);
  }
  return false;
}
== tests
function Animal() {}
function Dog() {}
Dog.prototype = Object.create(Animal.prototype);
check("a direct link", myInstanceof(new Dog(), Dog), true);
check("two links up", myInstanceof(new Dog(), Animal), true);
check("an array is an Object", myInstanceof([1], Object), true);
check("wrong kind", myInstanceof(new Animal(), Dog), false);
check("plain text is not a String object", myInstanceof("tea", String), false);
check("null", myInstanceof(null, Object), false);
check("a function is an Object", myInstanceof(Dog, Object), true);
check("an object with no prototype", myInstanceof(Object.create(null), Object), false);
== wrong
function myInstanceof(value, F) {
  if (value === null || value === undefined) return false;
  let current = Object.getPrototypeOf(value);
  while (current !== null) {
    if (current === F.prototype) return true;
    current = Object.getPrototypeOf(current);
  }
  return false;
}
== wrong
function myInstanceof(value, F) {
  return value !== null && typeof value === "object" && Object.getPrototypeOf(value) === F.prototype;
}
== hint
Start at `Object.getPrototypeOf(value)` and keep moving up in a `while` loop until you reach `null`.
== hint
`Object.getPrototypeOf("tea")` gives `String.prototype`, yet `"tea" instanceof String` is `false`. Deal with values that aren't objects first.
== why
`instanceof` only ever says `true` for objects. Functions are objects too, and `typeof` calls them `"function"`, so the guard has to let both through.
@end

@code js Write new yourself
Write `myNew(F, ...args)` so that it does the four steps of `new F(...args)`. Don't use `new`.
== starter
function myNew(F, ...args) {
}
== solution
function myNew(F, ...args) {
  const made = Object.create(F.prototype);
  const result = F.apply(made, args);
  const returnedObject =
    result !== null && (typeof result === "object" || typeof result === "function");
  return returnedObject ? result : made;
}
== tests
function Point(x, y) { this.x = x; this.y = y; }
Point.prototype.sum = function () { return this.x + this.y; };
const p = myNew(Point, 2, 3);
check("runs the constructor with the arguments", p?.sum(), 5);
check("linked to F.prototype", Object.getPrototypeOf(p ?? {}) === Point.prototype, true);
const spare = { spare: true };
check("a returned object wins", myNew(function () { return spare; }) === spare, true);
function Num() { this.ok = true; return 5; }
check("a returned number is ignored", myNew(Num)?.ok, true);
function Nothing() { this.ok = true; return null; }
check("a returned null is ignored", myNew(Nothing)?.ok, true);
== wrong
function myNew(F, ...args) {
  const made = Object.create(F.prototype);
  F.apply(made, args);
  return made;
}
== wrong
function myNew(F, ...args) {
  const made = Object.create(F.prototype);
  const result = F.apply(made, args);
  return typeof result === "object" ? result : made;
}
== hint
`Object.create(F.prototype)` does steps 1 and 2. `F.apply(object, args)` does step 3.
== hint
Keep what `F` returned. Decide whether it's an object. Watch out: `typeof null` is `"object"`.
== why
Nothing about `new` is magic once you have `Object.create` and `apply`. Step 4 matters rarely, and it explains why a constructor that returns some other object gives you that object.
@end

@deep __proto__ and prototype pollution
Old code reads and writes the link through a property called `__proto__`. It's deprecated as a way to access an existing object's link. Use `Object.getPrototypeOf` and `Object.setPrototypeOf`.

The name still matters for safety. Suppose a server copies user input into an object with `settings[group][key] = value`, and a user sends `"__proto__"` as `group`. `settings["__proto__"]` **reads** `Object.prototype`, so the write lands on the object at the end of nearly every chain:

```js
const settings = {};
const group = "__proto__";          // came from a user
settings[group]["isAdmin"] = true;
({}).isAdmin;                       // true, for every plain object now
```

This attack is called **prototype pollution**. When keys come from outside, store them in a `Map` (a later lesson) or in `Object.create(null)`, which has no prototype at all, and refuse names like `__proto__`.

For the same reason of sharing, don't add your own methods to `Array.prototype` or `Object.prototype`. Every array in the program gets them, including arrays inside other people's code, and a future version of the language may use your name.
@end

@ask
? Is the method copied into the object the first time I call it?
No. Each read walks the chain again. Engines remember where they found things, so it's fast, but the object doesn't change.
? Can a chain loop back on itself?
No. `Object.setPrototypeOf` throws an error if the new link would make a circle, so every search ends.
? Why can't I use new with an arrow function?
An arrow has no `this` of its own and no `prototype` property, so two of the four steps have nothing to work with. `new` throws a `TypeError`.
@end

@card Where does JavaScript look for a property? :: On the object, then along its prototype chain until found. At <code>null</code>, the answer is <code>undefined</code>.
@card Does writing <code>obj.x = 1</code> change the prototype's <code>x</code>? :: No. It normally makes an own property on <code>obj</code>, which shadows the inherited one.
@card What is <code>F.prototype</code> for? :: It becomes the prototype of objects made with <code>new F()</code>. It isn't <code>F</code>'s own prototype.
