---
title: this
goal: Say what this is at any call, and fix it when it gets lost.
min: 30
---
An object's method often needs the object's other properties. Inside a method, the word `this` stands for an object, and `this.name` reads that object's `name`. The question of this lesson is **which** object.

@predict js One function, two objects
function hello() {
  return "I am " + this.name;
}
const cat = { name: "Miso", hello };
const dog = { name: "Bruno", hello };
console.log(cat.hello());
console.log(dog.hello());
== options
I am Miso\nI am Bruno
I am undefined\nI am undefined
I am Miso\nI am Miso
== output
I am Miso
I am Bruno
== why
`hello` was written outside both objects, and there's only one of it. What `this` meant was settled each time by the call: the object before the dot.
@end

So `this` is not decided by where a function is written. It works like a hidden parameter that each call fills in, and the way the call is **spelled** decides what goes into it.

## The four ways to call a function

For a function written with the word `function`, or with the short method form `hello() {}`, check these in order. The first one that fits wins.

@rule What this is inside a non-arrow function
| Order | The call looks like | `this` is |
|---|---|---|
| 1 | `new f()` | a new, empty object |
| 2 | `f.call(x, ...)`, `f.apply(x, ...)`, or a function made by `f.bind(x)` | `x` |
| 3 | `obj.f()` or `obj["f"]()` | `obj`, the value left of the last dot |
| 4 | `f()` | `undefined` in strict code |

Old scripts that don't use **strict mode** put the global object in row 4 (in a browser, that's `window`). Code on this site is strict, and so are modules, the files that use `import`.
@end

Three notes on the rows.

**`new`** makes a fresh object, runs the function with `this` set to it, and gives that object back (unless the function returns another object). You'll build on this in the next two lessons.

**`call` and `apply`** run the function immediately with the `this` you name. They differ in how you pass the arguments: `f.call(x, 1, 2)` lists them, `f.apply(x, [1, 2])` takes an array. **`bind`** runs nothing. It returns a new function whose `this` is fixed for good, with any arguments you give it filled in first.

**Row 3** looks only at the call. In `shop.till.total()`, `this` is `shop.till`. It doesn't matter where the function was first stored.

@walk js The same function, four ways
`try` runs a block, and `catch` runs if something in it threw an error.
== code
function report() {
  return this === undefined ? "no object" : this.name ?? "a new object";
}
const van = { name: "van", report };
console.log(van.report());
const loose = van.report;
try {
  console.log(loose());
} catch (error) {
  console.log(error.name);
}
console.log(report.call({ name: "bus" }));
console.log(new report().name);
== step 5
| this = van
| out: van
The call is `van.report()`. There's an object before the dot, so row 3 applies.
== step 6
| loose = report
This reads the property and doesn't call it. `loose` now holds the bare function. Nothing about `van` comes with it.
== step 8
| this = undefined
| ask: What will this line print? :: no object | van | TypeError
| out: no object
A plain call, row 4. The code is strict, so `this` is `undefined`. This function checks for that. One that read `this.name` straight away would throw a `TypeError`.
== step 12
| this = { name: "bus" }
| out: bus
`call` names the object, row 2.
== step 13
| this = new object
| out: undefined
`new` makes an empty object, row 1. The function's return value is a string, not an object, so `new` ignores it and gives the empty object, which has no `name`.
@end

@predict js Where is the dot?
const parrot = {
  word: "hello",
  speak() {
    return this.word;
  },
};
const cage = { word: "squawk", pet: parrot, speak: parrot.speak };
console.log(parrot.speak());
console.log(cage.speak());
console.log(cage.pet.speak());
console.log(parrot.speak.call(cage));
== options
hello\nhello\nhello\nhello
hello\nsquawk\nhello\nsquawk
hello\nsquawk\nsquawk\nsquawk
hello\nhello\nsquawk\nsquawk
== output
hello
squawk
hello
squawk
== why
`cage.speak` is the same function that was written inside `parrot`, and called through `cage` it reads `cage.word`. In `cage.pet.speak()` the value left of the **last** dot is `cage.pet`, which is `parrot`. `call` sets `this` whatever object the function was read from.
@end

@fill js Give each call the right this
== code
function order(drink, size) {
  return `${this.cafe}: ${size} ${drink}`;
}
const north = { cafe: "North" };
const south = { cafe: "South" };
console.log(order.[[call]](north, "tea", "small"));
console.log(order.[[apply]](south, ["mocha", "large"]));
const usual = order.[[bind]](south, "latte");
console.log(usual("medium"));
== output
North: small tea
South: large mocha
South: medium latte
== why
`call` lists the arguments, `apply` takes them as an array, and `bind` calls nothing yet. It made `usual`, which has `this` and the first argument already filled in.
@end

@predict js Can a bound function be re-bound?
function who() {
  return this.id;
}
const first = who.bind({ id: "first" });
const second = first.bind({ id: "second" });
console.log(second());
console.log(first.call({ id: "third" }));
console.log({ id: "fourth", first }.first());
== options
second\nthird\nfourth
first\nfirst\nfirst
second\nfirst\nfourth
== output
first
first
first
== why
Once bound, `this` is fixed. A second `bind`, a `call` and a dot all fail to change it. The one thing that overrides a bound `this` is `new` (row 1 beats row 2).
@end

## Losing this in a callback

Passing a method to another function passes the **function only**. `run(timer.tick)` reads the property and hands over what it finds, the same thing `const loose = van.report` did. Whoever calls it later chooses `this`.

`setTimeout(f, ms)` calls `f` for you after a delay. Look at what that does to a method:

```js
const bell = {
  rings: 0,
  ring() {
    this.rings += 1;
  },
};
setTimeout(bell.ring, 1000); // bell.rings stays 0
```

In a browser, `setTimeout` calls a non-arrow function with `this` set to the global object. So there's no error: `this.rings += 1` writes to `window.rings`, and `bell` never changes. A callback called plainly, as in `run(bell.ring)`, gets `undefined` and throws instead.

@walk text setTimeout(bell.ring), fixed three ways
== step
| line = setTimeout(bell.ring, 1000)
| this inside ring = the global object
| bell.rings = 0
Broken. Only the function was handed over, and the timer calls it its own way.
== step
| line = setTimeout(() => bell.ring(), 1000)
| this inside ring = bell
| bell.rings = 1
The timer calls the **arrow**. The arrow then writes `bell.ring()`, with a dot, so row 3 applies.
== step
| line = setTimeout(bell.ring.bind(bell), 1000)
| this inside ring = bell
| bell.rings = 1
The timer receives a new function whose `this` was fixed before it was handed over, row 2.
== step
| line = const bell = { rings: 0, ring: () => { bell.rings += 1; } }
| this inside ring = not used
| bell.rings = 1
The method stops using `this` and names the object, so `setTimeout(bell.ring, 1000)` works as first written. This works for a single object made like this, and not for a function that several objects share.
@end

The first fix is the common one. There is one difference between the first two: the arrow looks up `bell.ring` when the timer fires, while `bind` takes the function as it is now.

## Arrow functions have no this

@rule this in an arrow function
1. An arrow function doesn't get a `this` of its own when called.
2. `this` inside it is looked up like any other name from the surrounding code: the `this` of the nearest non-arrow function around it, at the moment that function was called.
3. `call`, `apply` and `bind` can't change it, and an arrow can't be used with `new`.
4. The braces of an object literal are **not** a surrounding function.
@end

That makes arrows right for callbacks inside a method, and wrong as methods.

@spot js total() should return 30 but throws a TypeError. Which line is to blame?
== code
const basket = {
  prices: [10, 20],
  total: () => {  //!!
    let sum = 0;  ~~ an ordinary local variable
    for (const p of this.prices) sum += p;  ~~ this line is where it blows up, but reading this.prices is what a method should do
    return sum;  ~~ returns what was added up
  },
};
basket.total();  ~~ a normal method call with the dot
== why
An arrow takes `this` from the code around it. Around this one is the file itself, not `basket`, so the dot in `basket.total()` changes nothing. Write the method as `total() { ... }`.
@end

@quiz Inside `list()` below, what is `this` in the arrow passed to `map`, when you call `team.list()`?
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
- `undefined`, because `map` calls it plainly | That's what a `function` callback would get, and `this.name` would throw. Arrows ignore how they're called.
- The array `team.people` | `map` is called on the array, but that sets `this` for `map` itself, not for your arrow.
- The arrow function | A function call never makes `this` the function being called by itself.
@end

@why Why does the call decide this?
Objects need to share functions. If `this` were fixed where a function is written, every object would need its own copy. Because the call fills it in, one `speak` can serve a thousand objects, and you'll see that this is how classes work.

The price is that a method can be separated from its object without anyone noticing. Using one kind of function for both methods and plain calls, with `this` falling back to the global object, has been a source of confusion and bugs. Strict mode changed that fallback to `undefined` so the mistake shows. Arrows, added in 2015, leave `this` alone, which suits callbacks.
@end

@code js Fix the lost this
`start` should add one to `seconds`, but handing `tick` to `run` breaks it. Fix `timer` without changing `run`.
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
`this.tick` hands over the bare function. By the time `run` calls it, there's no object before the dot.
== hint
Hand over a small arrow function that makes the call properly, or bind the method first.
== why
`run(() => this.tick())` and `run(this.tick.bind(this))` both work. A `function` wrapper doesn't, because it gets its own `this`, which is `undefined` here.
@end

@code js Borrow a method
Write `borrow(method, target)`. It returns a function that runs `method` with `this` set to `target`, passing on all arguments and returning the result. Nothing is added to `target`.
== starter
function borrow(method, target) {
  return method;
}
== solution
function borrow(method, target) {
  return (...args) => method.apply(target, args);
}
== tests
function describe(greeting, mark) { return greeting + " " + this.title + mark; }
const film = { title: "Alien" };
const say = borrow(describe, film);
check("uses the target and both arguments", say("Watch", "!"), "Watch Alien!");
check("the target gets no new property", Object.keys(film), ["title"]);
const counter = { n: 0 };
const add = borrow(function (x) { this.n += x; return this.n; }, counter);
add(2);
check("changes land on the target", [add(3), counter.n], [5, 5]);
check("a dot can't take it elsewhere", { title: "Other", say }.say("See", "."), "See Alien.");
film.title = "Aliens";
check("reads the target as it is now", say("Watch", "?"), "Watch Aliens?");
== wrong
function borrow(method, target) {
  return (...args) => method(...args);
}
== wrong
function borrow(method, target) {
  return (...args) => method.apply(target, ...args);
}
== hint
You have a list of arguments and an object to use as `this`. Which of the three methods takes a list?
== hint
Return `(...args) => method.apply(target, args)`.
== why
`method.bind(target)` does the same job, and is what you'd write in real code. Your version shows that there's nothing hidden in it: a closure remembers `method` and `target`, and `apply` sets `this`.
@end

@code js A calculator you can chain
Write `calculator(start)`. It returns an object with a `value` property and the methods `add(n)`, `times(n)` and `reset()`. Each method changes `value` and returns the object, so that calls can be chained: `calculator(2).add(3).times(4).value` is 20. `reset` puts back the starting number. Use `this` in the methods.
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
`this` is the object before the dot, so returning it hands the same object to the next dot. The `self` version fails the last check: a copy's methods would still change the original, because they name it instead of using `this`.
@end

@ask
? Do I have to use `this` at all?
Not always. A closure over local variables, as in the account from the closures lesson, needs none and can't lose its object. You'll meet `this` in classes and in much code written by others, so you need to read it either way.
? Why does `forEach(function () { this.x })` fail inside a method?
`forEach` calls your function plainly, so row 4 applies. Use an arrow. `forEach` and `map` also accept a second argument to use as `this`, which you'll see in older code.
? How do I find out what `this` is in code I didn't write?
Don't look at the function. Find where it's **called**, and read the rows of the table from the top. If it's an arrow, look at the function around it and repeat.
@end

@card In what order do you decide <code>this</code>? :: <code>new</code>, then <code>call</code>/<code>apply</code>/<code>bind</code>, then the object before the dot, then <code>undefined</code> (strict mode). Arrows use the surrounding <code>this</code>.
@card Why does <code>run(obj.tick)</code> lose <code>this</code>? :: Only the function is passed, without the object. Wrap it, <code>() =&gt; obj.tick()</code>, or bind it.
@card Why not use an arrow as a method? :: It takes <code>this</code> from the code around the object, so the dot has no effect.
