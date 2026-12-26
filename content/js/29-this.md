---
title: this
goal: Say what this is at any call, and fix it when it gets lost.
min: 20
v: 2
needs: js/objects, js/closures
---
A gym has one function that greets a member. It shouldn't care which member it is, so it asks for `this.name`.

@see js One function, two members
function greet() {
  return "Welcome back, " + this.name;
}
const ana = { name: "Ana", greet };
const ken = { name: "Ken", greet };
console.log(ana.greet());
console.log(ken.greet());
== output
Welcome back, Ana
Welcome back, Ken
@end

There's only one `greet`, and it was written outside both objects. Still, it found the right name each time.

@pic One function, and each call hands it an object
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="16" width="150" height="50" rx="8"/>
  <text class="code" x="85" y="47">ana.greet()</text>
  <rect class="box" x="10" y="114" width="150" height="50" rx="8"/>
  <text class="code" x="85" y="145">ken.greet()</text>
  <rect class="main" x="286" y="50" width="164" height="80" rx="10"/>
  <text class="code" x="368" y="84">greet</text>
  <text class="code" x="368" y="108">this.name</text>
  <path d="M164 41L282 76M164 139L282 104"/>
  <text class="soft" x="232" y="42">this is ana</text>
  <text class="soft" x="232" y="150">this is ken</text>
</svg>
== alt
Two calls on the left lead to the same function on the right. In one call this is ana, in the other it is ken.
@end

@predict js One more member. What does this print?
function greet() {
  return "Welcome back, " + this.name;
}
const mia = { name: "Mia", greet };
console.log(mia.greet());
== output
Welcome back, Mia
== why
The call is `mia.greet()`, so inside `greet` the word `this` stood for `mia`.
@end

## The object before the dot

A **method** often needs its object's other properties. The word `this` is how it gets to them, and the **call** decides which object that is.

@anatomy js A call with a dot
ana.greet();
== part ana :: Object | Whatever stands before the dot becomes `this`.
== part greet :: Function | The function that runs.
== part () :: Call | `this` is filled in at this moment, and not before.
@end

@word ~this :: The word a function uses for the object it was called on, as `ana` in `ana.greet()`.

So `this` works like a hidden parameter. Every call fills it in again.

@predict js Where is the dot?
const parrot = {
  word: "hello",
  speak() {
    return this.word;
  },
};
const cage = { word: "squawk", pet: parrot, speak: parrot.speak };
console.log(cage.speak());
console.log(cage.pet.speak());
== options
hello\nhello
squawk\nhello
squawk\nsquawk
== output
squawk
hello
== why
`cage.speak` is the same function that was written in `parrot`, and through `cage` it reads `cage.word`. In `cage.pet.speak()`, the thing before the **last** dot is `cage.pet`, which is `parrot`.
@end

### No dot, no object

You can read a method without calling it. What you get is the bare function, and nothing about the object comes with it.

@walk js Taking a method off its object
== code
function report() {
  return this === undefined ? "no object" : this.name;
}
const van = { name: "van", report };
console.log(van.report());
const loose = van.report;
console.log(loose());
== step 5
| this = van
| out: van
There's a dot, so `this` is `van`.
== step 6
| loose = the bare function
No brackets, so nothing is called. `loose` holds the function alone.
== step 7
| this = undefined
| ask: What will the plain call print? :: no object | van | An error
| out: no object
A plain call has nothing before a dot, so `this` is `undefined`. A function that read `this.name` straight away would fail here with a `TypeError`.
@end

The code on this site runs in **strict mode**, which is why `this` is `undefined`. Old scripts without it put the browser's global object, `window`, there instead.

## Say which object yourself

Sometimes the object doesn't have the function on it at all. A café has one `order` function and two shops. Three methods that every function has let you name `this` yourself.

@flow What each of the three does
== between Your code | The function
== steps
1 > 2 call(shop, "tea", "small"): run now
1 > 2 apply(shop, ["tea", "small"]): run now
1 > 2 bind(shop): run nothing yet
2 > 1 bind hands back a new function
1 > 2 later, you call that new function
@end

With `call` you list the arguments one by one. With `apply` you pass them as one array. `bind` makes a new function whose `this` is fixed for good, and can fill in the first arguments too.

@fill js Two shops share one function
== code
function order(drink, size) {
  return `${this.shop}: ${size} ${drink}`;
}
const north = { shop: "North" };
const south = { shop: "South" };
console.log(order.[[call]](north, "tea", "small"));
console.log(order.[[apply]](south, ["mocha", "large"]));
const usual = order.[[bind]](south, "latte");
console.log(usual("medium"));
== output
North: small tea
South: large mocha
South: medium latte
== why
`call` lists the arguments, `apply` takes an array, and `bind` calls nothing. It made `usual`, with `this` and the first argument already filled in.
@end

## When this gets lost

Handing a method to another function passes the function only. `run(bell.ring)` reads the property and hands over what it finds, like `loose` above. Whoever calls it later chooses `this`.

`setTimeout(f, 1000)` is a ready-made function that calls `f` for you after 1000 milliseconds, which is one second.

@walk text A bell that should ring after a second
== code
const bell = {
  rings: 0,
  ring() { this.rings += 1; },
};
setTimeout(bell.ring, 1000);
== step 5
| bell.rings = 0
| this inside ring = the global object
Only `ring` was handed over. The browser's timer calls it with the global object as `this`, so the bell never changes, and there's no error either.
== step
| fix = setTimeout(() => bell.ring(), 1000)
| this inside ring = bell
| bell.rings = 1
The timer calls the small arrow function. The arrow then writes `bell.ring()`, with a dot.
== step
| fix = setTimeout(bell.ring.bind(bell), 1000)
| this inside ring = bell
| bell.rings = 1
The timer gets a new function whose `this` was fixed before it was handed over.
@end

The arrow is the usual fix.

@code js Fix the timer
`start` should add one to `seconds` by handing `tick` to `run`. It breaks. Fix `timer` without changing `run`.
== starter
const run = (fn) => fn();

const timer = {
  seconds: 0,
  tick() {
    this.seconds++;
  },
  start() {
    run(this.tick);
  },
};
== solution
const run = (fn) => fn();

const timer = {
  seconds: 0,
  tick() {
    this.seconds++;
  },
  start() {
    run(() => this.tick());
  },
};
== tests
timer.start(); timer.start();
check("counted twice", timer.seconds, 2);
check("run is unchanged", src.includes("const run = (fn) => fn();"), true);
== wrong
const run = (fn) => fn();

const timer = {
  seconds: 0,
  tick: () => {
    this.seconds++;
  },
  start() {
    run(this.tick);
  },
};
== wrong
const run = (fn) => fn();

const timer = {
  seconds: 0,
  tick() {
    this.seconds++;
  },
  start() {
    run(function () {
      this.tick();
    });
  },
};
== hint
`this.tick` hands over the bare function. By the time `run` calls it, there's no object before a dot.
== hint
Hand over a small arrow function that makes the call with a dot, or bind the method first.
== why
`run(() => this.tick())` and `run(this.tick.bind(this))` both work. A `function` wrapper doesn't, because it gets a `this` of its own, which is `undefined` here.
@end

## Arrows have no this

An arrow function gets no `this` when it's called. The word inside it means whatever it means in the code **around** the arrow, the way any outer variable is found.

@pic An arrow looks outward for this
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="440" height="180" rx="12"/>
  <text class="start code" x="28" y="38">team.list()</text>
  <text class="start soft" x="170" y="38">this is team</text>
  <rect class="main" x="60" y="80" width="340" height="80" rx="10"/>
  <text class="start code" x="78" y="110">(p) =&gt; this.name</text>
  <text class="start soft" x="78" y="138">no this of its own</text>
  <path d="M330 80V52"/>
  <path class="solid" d="M330 46l-7 10h14z"/>
  <text class="start soft" x="344" y="68">looks out</text>
</svg>
== alt
An arrow function inside the method list has no this of its own, so it uses the this of list, which is team.
@end

That makes an arrow right for a callback inside a method. `call`, `apply` and `bind` can't change what its `this` is.

@quiz When you call `team.list()`, what is `this` inside the arrow given to `map`?
```js
const team = {
  name: "Ops",
  people: ["Ike", "Uma"],
  list() {
    return this.people.map((p) => p + " of " + this.name);
  },
};
```
+ `team`, the same as in `list` | The arrow has no `this` of its own, so it uses the one `list` was called with.
- `undefined`, because `map` calls it plainly | A `function` callback would get that. An arrow ignores how it's called.
- The array `team.people` | The dot before `map` sets `this` for `map` itself, not for your arrow.
- The arrow function | Calling a function doesn't set `this` to that function.
@end

It also makes an arrow wrong as a method. The braces of an object aren't a surrounding function.

@spot js total() should return 30 but stops with a TypeError. Which line is to blame?
== code
const basket = {
  prices: [10, 20],
  total: () => {  //!!
    let sum = 0;  ~~ an ordinary local variable
    for (const p of this.prices) sum += p;  ~~ this line is where it fails, but reading this.prices is what a method should do
    return sum;  ~~ returns what was added up
  },
};
basket.total();  ~~ a normal method call with a dot
== why
An arrow takes `this` from the code around it, and around this one is the file, not `basket`. The dot changes nothing. Write the method as `total() { ... }`.
@end

## On your own

When a method ends with `return this`, the next dot lands on the same object again. That lets calls be **chained**.

@pic return this keeps the chain going
<svg viewBox="0 0 460 90">
  <rect class="main" x="10" y="20" width="100" height="50" rx="8"/>
  <text class="code" x="60" y="51">calc</text>
  <path d="M110 45H164"/>
  <path class="solid" d="M172 45l-10-7v14z"/>
  <rect class="box" x="174" y="20" width="120" height="50" rx="8"/>
  <text class="code" x="234" y="51">add(3)</text>
  <path d="M294 45H320"/>
  <path class="solid" d="M328 45l-10-7v14z"/>
  <rect class="box" x="330" y="20" width="120" height="50" rx="8"/>
  <text class="code" x="390" y="51">times(4)</text>
</svg>
== alt
calc runs add, which hands calc back, so times runs on the same object.
@end

@code js A calculator you can chain
Write `calculator(start)`. It returns an object with a `value` property and the methods `add(n)`, `times(n)` and `reset()`.

Each method changes `value` and returns the object, so `calculator(2).add(3).times(4).value` is 20. `reset` puts back the starting number. Use `this` in the methods.
== starter
function calculator(start) {
  return {
    value: start,
  };
}
== solution
function calculator(start) {
  return {
    value: start,
    add(n) {
      this.value += n;
      return this;
    },
    times(n) {
      this.value *= n;
      return this;
    },
    reset() {
      this.value = start;
      return this;
    },
  };
}
== tests
const c = calculator(2);
check("chains in order", c.add(3).times(4).value, 20);
check("returns the same object", c.add(0) === c, true);
check("reset goes back to the start", c.reset().value, 2);
check("separate calculators", [calculator(10).add(1).value, c.value], [11, 2]);
const copy = { ...c, value: 100 };
check("a copy changes its own value", [copy.add(1).value, c.value], [101, 2]);
== wrong
function calculator(start) {
  return {
    value: start,
    add(n) { this.value += n; },
    times(n) { this.value *= n; },
    reset() { this.value = start; },
  };
}
== wrong
function calculator(start) {
  const self = {
    value: start,
    add(n) { self.value += n; return self; },
    times(n) { self.value *= n; return self; },
    reset() { self.value = start; return self; },
  };
  return self;
}
== hint
`c.add(3).times(4)` calls `times` on whatever `add` returned. What does a function return when it has no `return`?
== hint
End each method with `return this;`. Keep the starting number in the parameter `start`, which the methods can still see.
== why
Returning `this` hands the same object to the next dot. If the methods named the object through a variable instead, a copy's methods would still change the original.
@end

@deep All the rules, in order
For a function written with `function` or as a method, the first row that fits wins.

| The call | `this` is |
|---|---|
| `new f()` | a new object (the next lesson takes `new` apart) |
| `f.call(x)`, `f.apply(x)`, or a bound `f` | `x` |
| `obj.f()` or `obj["f"]()` | `obj` |
| `f()` | `undefined` in strict code |

A bound `this` stays. A second `bind`, a `call` or a dot can't change it. Only `new` overrides it.

`forEach` and `map` call your function plainly, and take an optional second argument to use as `this`. You'll see it in older code.
@end

@why Why does the call decide this?
Objects need to share functions. If `this` were fixed where a function is written, every object would need its own copy. Because each call fills it in, one `speak` can serve a thousand objects.

The price is that a method can be separated from its object without anyone noticing. Falling back to the global object in plain calls caused bugs, and strict mode changed that to `undefined` so the mistake shows.
@end

@ask
? An interviewer asks how `this` is decided. What do I say?
"By how the function is called, not where it's written." Then give the order: `new`, then `call`, `apply` or `bind`, then the object before the dot, then `undefined` in strict mode. Finish with arrows, which use the surrounding `this`.
? Do I have to use `this` at all?
Not always. A closure over local variables, as in the account from the closures lesson, needs none and can't lose its object. You'll still read `this` in classes and in much code written by others.
? How do I find out what `this` is in code I didn't write?
Don't look at the function. Find where it's **called**. If it's an arrow, look at the function around it and ask where that one is called.
@end

@card In what order do you decide <code>this</code>? :: <code>new</code>, then <code>call</code>/<code>apply</code>/<code>bind</code>, then the object before the dot, then <code>undefined</code> (strict mode). Arrows use the surrounding <code>this</code>.
@card Why does <code>run(obj.tick)</code> lose <code>this</code>? :: Only the function is passed, without the object. Wrap it, <code>() =&gt; obj.tick()</code>, or bind it.
@card Why not use an arrow as a method? :: It takes <code>this</code> from the code around the object, so the dot has no effect.
