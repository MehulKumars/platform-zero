---
title: Prototypes
goal: Follow where JavaScript finds a property, and what new really does.
min: 20
v: 2
needs: js/this
---
You've written `scores.push(4)` many times. But look inside an array and there's no `push` in it.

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
`scores` has no `push` **of its own**, so `Object.hasOwn` says `false`. Yet `in` says `true` and the call works. The function sits on another object that the array is linked to.
@end

`Object.hasOwn` asks about one object. `in` also looks at what the object **inherits**, which means what it can reach through that link.

@pic The array owns its items and borrows push
<svg viewBox="0 0 460 150">
  <rect class="main" x="10" y="30" width="160" height="90" rx="10"/>
  <text class="code" x="90" y="62">scores</text>
  <text class="code" x="90" y="94">"0" "1"</text>
  <path d="M170 75H276"/>
  <path class="solid" d="M284 75l-10-7v14z"/>
  <text class="soft" x="227" y="62">link</text>
  <rect class="box" x="286" y="30" width="164" height="90" rx="10"/>
  <text class="code" x="368" y="62">push</text>
  <text class="code" x="368" y="94">map filter</text>
</svg>
== alt
The object scores holds its two items and has a link to another object, which holds push, map and filter.
@end

## Reading walks up the chain

Every object has a hidden link to one other object, or to `null`. The object at the other end is called its **prototype**.

@word prototype, prototypes :: The object that another object is linked to, and searches when it doesn't have a property itself.
@word prototype chain :: The row of objects you pass through by following the links, ending at `null`.

When you read `obj.name`, JavaScript looks on `obj`. If the name isn't there, it follows the link and looks again, until it finds it or reaches `null`. That row of objects is the **prototype chain**.

@walk js The chain behind an array
`Object.getPrototypeOf(x)` gives you the object that `x` is linked to.
== code
const list = ["tea"];
const first = Object.getPrototypeOf(list);
console.log(first === Array.prototype);
const second = Object.getPrototypeOf(first);
console.log(second === Object.prototype);
console.log(Object.getPrototypeOf(second));
== step 1
| row Chain: list
`list` owns two things, `"0"` and `length`.
== step 2 3
| row Chain: list | Array.prototype
| out: true
Its prototype is an object called `Array.prototype`. `push`, `map` and `filter` live there, one copy for the whole program.
== step 4 5
| row Chain: list | Array.prototype | Object.prototype
| out: true
That object has a link too. `Object.prototype` holds methods any object can use, such as `toString`.
== step 6
| row Chain: list | Array.prototype | Object.prototype | null
| ask: What does list.colour give? :: undefined | null | An error
| out: null
The chain ends here. Reading `list.colour` would search all three objects, reach `null` and give `undefined`.
@end

A method found further up still gets `this` from the call. In `scores.push(4)`, `this` is `scores`. That's how one function serves every array.

## Link two objects yourself

`Object.create(proto)` makes a new, empty object whose prototype is `proto`. A school has two printers that describe themselves the same way.

@fill js One description for every printer
Make `hall` inherit from `printer`, then check the link.
== code
const printer = {
  describe() { return `${this.name} prints in ${this.colour}`; },
};
const hall = Object.[[create]]([[printer]]);
hall.name = "Hall";
hall.colour = "black";
console.log(hall.describe());
console.log(Object.[[getPrototypeOf]](hall) === printer);
console.log(Object.keys(hall));
== output
Hall prints in black
true
[ "name", "colour" ]
== why
`hall` owns only its data. `describe` is found on `printer`, and runs with `this` set to `hall`. `Object.keys` lists own properties, so `describe` isn't in it.
@end

@pic What hall owns and what it borrows
<svg viewBox="0 0 460 150">
  <rect class="main" x="10" y="20" width="190" height="110" rx="10"/>
  <text class="code" x="105" y="50">hall</text>
  <text class="code" x="105" y="84">name: "Hall"</text>
  <text class="code" x="105" y="112">colour: "black"</text>
  <path d="M200 75H274"/>
  <path class="solid" d="M282 75l-10-7v14z"/>
  <rect class="box" x="284" y="20" width="166" height="110" rx="10"/>
  <text class="code" x="367" y="50">printer</text>
  <text class="code" x="367" y="92">describe()</text>
</svg>
== alt
hall holds name and colour, and links to printer, which holds describe.
@end

## Writing stays at home

Reading walks the chain. Writing doesn't. `obj.name = value` normally makes or changes a property on `obj` itself. Your own property then hides the inherited one. This is **shadowing**, as with variables.

@pic Your own property hides the one above
<svg viewBox="0 0 460 150">
  <text class="code" x="110" y="24">mine</text>
  <text class="code" x="350" y="24">defaults</text>
  <rect class="main" x="30" y="40" width="160" height="44" rx="8"/>
  <text class="code" x="110" y="68">size: 18</text>
  <rect class="dash" x="270" y="40" width="160" height="44" rx="8"/>
  <text class="code" x="350" y="68">size: 14</text>
  <rect class="box" x="270" y="96" width="160" height="44" rx="8"/>
  <text class="code" x="350" y="124">theme: "light"</text>
  <path d="M190 62H262"/>
  <path class="solid" d="M270 62l-10-7v14z"/>
  <text class="soft" x="110" y="124">found here first</text>
</svg>
== alt
mine has its own size, which hides the size on defaults. theme exists only on defaults.
@end

@predict js Settings that fall back to defaults
const defaults = { theme: "light", size: 14 };
const mine = Object.create(defaults);
mine.size = 18;
console.log(mine.size, defaults.size);
defaults.theme = "dark";
console.log(mine.theme);
delete mine.size;
console.log(mine.size);
== output
18 14
dark
14
== why
The write gave `mine` its own `size` and left `defaults` alone. `theme` was never written on `mine`, so each read goes to `defaults` and sees its value now. Deleting the own `size` uncovers the inherited one.
== step 3
| mine = { size: 18 }
| defaults = { theme: "light", size: 14 }
Writing creates `size` on `mine`.
== step 4
| out: 18 14
`mine.size` is found at once. `defaults.size` never changed.
== step 5 6
| defaults = { theme: "dark", size: 14 }
| out: dark
Nothing was copied when `mine` was made. The read looks at `defaults` now.
== step 7 8
| mine = {}
| out: 14
With its own `size` gone, the search goes up again.
@end

Changing what's **inside** an inherited array is different. That reads the property and then changes the array it points at.

@spot js Ana puts a bell in her basket, and Ben's basket has it too. Which line is the reason?
== code
const basket = {
  items: [], //!!
  add(item) { this.items.push(item); },  ~~ `this` is whichever basket you called it on
};
const ana = Object.create(basket);  ~~ a new, separate object
const ben = Object.create(basket);  ~~ another one, with the same prototype
ana.add("bell");
console.log(ben.items);
== why
There's one array, on the prototype. `this.items` reads `items`, finds nothing on `ana` and walks up to `basket`, and `push` changes that shared array. Share methods through a prototype, and give each object its own data.
@end

## What new does

Making an object, linking it and filling it in is a common job, so there's syntax for it. You write a function that fills in `this`, and call it with `new`. Such a function is a **constructor**, and by habit its name starts with a capital.

@word ~constructor, constructors :: A function called with `new` to set up a fresh object, such as `Playlist` in `new Playlist("Ana")`.

Every function written with `function` has a property called `prototype`, holding an object. It matters only when you use `new`.

@flow What new Locker(12) does
== between new | Locker | The new object
== steps
1 > 3 makes an empty object
1 > 3 links it to Locker.prototype
1 > 2 runs Locker, with this as that object
2 > 3 this.number = 12
1 . hands the object back
== note
If the function returns an object of its own, you get that one instead.
@end

@code js A playlist with shared methods
Write the constructor `Playlist(owner)`. Each playlist has its own `owner` and its own list `songs`.

Put two methods on `Playlist.prototype`. `add(song)` stores a song and returns how many there are now. `summary()` returns text such as `"Ana: Drift, Glow"`.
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
The constructor runs once per object, so what it creates is new each time. The two lines that add methods run once in the whole program.
@end

## Build new yourself

`new` does nothing you can't do by hand. You have `Object.create` for the linking and `apply` for running the function.

### Two objects called prototype

`Locker.prototype` is the object that new lockers get linked to. It is not `Locker`'s own prototype, because `Locker` is a function and its link leads elsewhere.

@pic Which link goes where
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="20" width="130" height="50" rx="8"/>
  <text class="code" x="75" y="51">a locker</text>
  <rect class="box" x="10" y="110" width="130" height="50" rx="8"/>
  <text class="code" x="75" y="141">Locker</text>
  <path d="M140 45H250"/>
  <path class="solid" d="M258 45l-10-7v14z"/>
  <text class="soft" x="199" y="34">its link</text>
  <rect class="main" x="260" y="20" width="190" height="50" rx="8"/>
  <text class="code" x="355" y="51">Locker.prototype</text>
  <path d="M140 135H250"/>
  <path class="solid" d="M258 135l-10-7v14z"/>
  <text class="soft" x="199" y="124">its link</text>
  <rect class="box" x="260" y="110" width="190" height="50" rx="8"/>
  <text class="code" x="355" y="141">Function.prototype</text>
  <path class="dash open" d="M75 110L300 74"/>
  <text class="start soft" x="250" y="102">.prototype</text>
</svg>
== alt
A locker links to Locker.prototype. The function Locker has a property called prototype that holds that same object, but its own link leads to Function.prototype.
@end

The operator `value instanceof F` asks about the chain: is `F.prototype` anywhere on `value`'s chain?

@code js Write new yourself
Write `myNew(F, ...args)` so that it does what `new F(...args)` does. Don't use `new`.

Remember the note under the diagram: if `F` returns an object or a function, that is the result.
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
`Object.create(F.prototype)` makes and links the object. `F.apply(object, args)` runs the function on it.
== hint
Keep what `F` returned and decide whether it's an object. Watch out: `typeof null` is `"object"`.
== why
The return rule matters rarely. It explains why a constructor that returns some other object gives you that object.
@end

@deep __proto__ and prototype pollution
Old code reads and writes the link through a property called `__proto__`. It's deprecated. Use `Object.getPrototypeOf` and `Object.setPrototypeOf`.

The name still matters for safety. Suppose a program runs `settings[group][key] = value` with what a user typed, and the user sends `"__proto__"` as `group`. The write lands on `Object.prototype`, at the end of nearly every chain.

```js
const settings = {};
const group = "__proto__";          // came from a user
settings[group]["isAdmin"] = true;
({}).isAdmin;                       // true, for every plain object now
```

This attack is called **prototype pollution**. When keys come from outside, store them in a `Map` or in `Object.create(null)`, which has no prototype. For the same reason of sharing, don't add your own methods to `Array.prototype` or `Object.prototype`.
@end

@why Why links and not copies
Brendan Eich took the idea of prototypes from a language called Self. An object passes a question on to another object, which is called **delegation**.

A link costs one hidden link per object, while copying every method into every object would cost memory each time. A link also stays current: add a method to a prototype and every linked object has it at once. The price is that a change to a shared prototype is felt everywhere.
@end

@ask
? Is the method copied into the object the first time I call it?
No. Each read walks the chain again. Engines remember where they found things, so it's fast, but the object doesn't change.
? An interviewer asks what `new` does. What do I say?
Name the steps: it makes an empty object, links it to the function's `prototype`, runs the function with `this` set to it, and returns it unless the function returned an object.
? Why can't I use `new` with an arrow function?
An arrow has no `this` of its own and no `prototype` property, so `new` has nothing to work with, and you get a `TypeError`.
@end

@card Where does JavaScript look for a property? :: On the object, then along its prototype chain until found. At <code>null</code>, the answer is <code>undefined</code>.
@card Does writing <code>obj.x = 1</code> change the prototype's <code>x</code>? :: No. It normally makes an own property on <code>obj</code>, which shadows the inherited one.
@card What is <code>F.prototype</code> for? :: It becomes the prototype of objects made with <code>new F()</code>. It isn't <code>F</code>'s own prototype.
