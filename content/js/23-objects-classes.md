---
title: Classes
goal: Build classes that protect their data, and use inheritance with care.
min: 30
needs: js/prototypes
---
@predict js Two bikes, one class. What prints?
class Bike {
  ride() { return "off we go"; }
}
const a = new Bike();
const b = new Bike();
console.log(a.ride === b.ride);
console.log(Object.keys(a));
== options
true\n[]
false\n[ "ride" ]
true\n[ "ride" ]
== output
true
[]
== why
Neither bike holds `ride`. There's one copy of the method, on the object `Bike.prototype`, and both bikes find it up their prototype chain.
@end

In the last lesson you wrote a constructor function and then added methods to its `prototype`, one assignment at a time. A `class` says the same thing in one block. It builds a constructor and a prototype for you, and adds a few things that plain functions can't do.

@walk js Where each part of a class ends up
== code
class Locker {
  static total = 0;
  code = "0000";
  constructor(owner) { this.owner = owner; Locker.total += 1; }
  open() { return this.owner + " opens"; }
}
const a = new Locker("Ana");
const b = new Locker("Ben");
console.log(Object.keys(a));
console.log(Object.hasOwn(Locker.prototype, "open"));
console.log(Locker.total);
== step 1 2
| row On Locker: total = 0
`class Locker` creates something you can call with `new`. A `static` member is stored on that thing itself, so there's one `total`, reached as `Locker.total`.
== step 5
| row On Locker.prototype: constructor | open
A method written in the class body goes on the prototype, once.
== step 3 4 7
| row On a: code = "0000" | owner = "Ana"
| row On Locker: total = 1
`new` makes an object linked to `Locker.prototype`. The **field** `code` is added to it first, then the `constructor` runs and adds `owner`.
== step 8
| row On b: code = "0000" | owner = "Ben"
| row On Locker: total = 2
| ask: Which of these does b get its own copy of? :: code and owner | open | total
The second object gets its own `code` and `owner`. It shares `open`.
== step 9
| out: [ "code", "owner" ]
Only fields and what the constructor added are own properties.
== step 10 11
| out: true
| out: 2
`open` is on the prototype, and the count lives on the class.
@end

@rule Where each member of a class lives
| You write | It lives on | How many copies |
|---|---|---|
| `name() {}` | `X.prototype` | one, shared |
| `get name() {}`, `set name(v) {}` | `X.prototype` | one, shared |
| `name = value;` (a field) | each object | one per object |
| `this.name = value` in the constructor | each object | one per object |
| `static name ...` | the class `X` | one |
| `#name` (private) | only reachable inside the class body | field: one per object |
@end

Three other rules are stricter than for functions. Code in a class body always runs in strict mode. A class can't be used above its line: like `let`, it's in the temporal dead zone until then. And calling `Locker("Ana")` without `new` throws a `TypeError`.

## Getters and setters

A `get` method is read like a property, with no brackets. A `set` method runs when you assign to that name. They let a class check or compute a value while the caller writes ordinary `.name` code.

@predict js A thermostat with limits
class Thermostat {
  #target = 20;
  get target() { return this.#target; }
  set target(value) { this.#target = Math.min(Math.max(value, 10), 28); }
}
const hall = new Thermostat();
hall.target = 50;
console.log(hall.target);
console.log(Object.keys(hall));
== output
28
[]
== why
The assignment didn't store 50 anywhere. It ran the setter, which keeps the value between 10 and 28. `target` is on the prototype, and `#target` is private, so `Object.keys` finds nothing to list.
@end

## Private means private

A name that starts with `#` is a **private** field or method. You declare it in the class body, and only code inside that body can use it. Writing `obj.#pin` anywhere else is a syntax error, so the program doesn't even start.

Many older codebases write `_pin` with an underscore. That's a polite request to leave it alone, and anyone can ignore it.

@fill js Lock the safe
Give `Safe` a real secret. The last line asks whether an object has that private field, which is written `#name in object`.
== code
class Safe {
  [[#]]pin;
  constructor(pin) { this.[[#pin]] = pin; }
  opens(guess) { return guess === this.#pin; }
  static isSafe(thing) { return [[#pin]] in thing; }
}
const safe = new Safe("4711");
console.log(safe.opens("4711"));
console.log(safe.pin);
console.log(Object.keys(safe));
console.log(Safe.isSafe(safe), Safe.isSafe({}));
== output
true
undefined
[]
true false
== why
`safe.pin` is an ordinary property name that nobody set, so it reads `undefined`. It has nothing to do with `#pin`. `#pin in thing` is how a class recognises its own objects.
@end

@code js A dock that can't be tampered with
Write `class Dock`. It starts with a list of bike ids. `take()` removes and returns the last id, or `null` when the dock is empty. `put(id)` adds one. `count` says how many are there, and can't be set from outside. Nothing outside the class may reach the list, and changing the array you passed in must not change the dock.
== starter
class Dock {
  constructor(ids) {
    this.ids = ids;
  }
}
== solution
class Dock {
  #ids;
  constructor(ids) {
    this.#ids = [...ids];
  }
  take() {
    return this.#ids.pop() ?? null;
  }
  put(id) {
    this.#ids.push(id);
  }
  get count() {
    return this.#ids.length;
  }
}
== tests
const start = ["b1", "b2"];
const dock = new Dock(start);
check("counts what's there", dock.count, 2);
start.push("sneaky");
check("has its own copy of the list", dock.count, 2);
check("takes the last one", dock.take(), "b2");
dock.put("b9");
check("put adds one", dock.count, 2);
dock.take(); dock.take();
check("an empty dock gives null", dock.take(), null);
check("the list can't be reached from outside", Object.values(dock).some(Array.isArray), false);
try { dock.count = 99; } catch {}
check("count can't be overwritten", dock.count, 0);
== wrong
class Dock {
  constructor(ids) {
    this._ids = [...ids];
  }
  take() { return this._ids.pop() ?? null; }
  put(id) { this._ids.push(id); }
  get count() { return this._ids.length; }
}
== wrong
class Dock {
  #ids;
  constructor(ids) { this.#ids = ids; }
  take() { return this.#ids.pop() ?? null; }
  put(id) { this.#ids.push(id); }
  get count() { return this.#ids.length; }
}
== hint
Declare `#ids;` at the top of the class, then use `this.#ids`.
== hint
`[...ids]` makes a copy. `count` is a getter: `get count() { ... }`.
== why
A getter with no setter can't be assigned to: in strict code the attempt throws. The copy in the constructor matters as much as the `#`, because a caller who still holds your array can change it.
@end

## One class built on another

`class Child extends Parent` links `Child.prototype` to `Parent.prototype`, so instances find the parent's methods further up the chain. It also links `Child` to `Parent`, so static members are inherited too.

@rule super, in a subclass
1. A `constructor` in a subclass must call `super(...)` before it touches `this`. `super(...)` runs the parent's constructor, and that's what creates the object.
2. If the subclass has no constructor, the parent's is used with the same arguments.
3. `super.method()` runs the parent's version of a method, with the **same** `this`.
4. A method in the subclass with the same name as one in the parent shadows it.
@end

@spot js Making a `Savings` account throws a `ReferenceError`. Which line?
== code
class Account {
  constructor(owner) { this.owner = owner; }  ~~ The parent has no parent, so `this` exists from the start.
}
class Savings extends Account {
  constructor(owner, rate) {
    this.rate = rate; //!!
    super(owner);  ~~ The right call with the right argument. It comes too late.
  }
}
new Savings("Mei", 0.03);
== why
In a subclass, there is no `this` until `super` has run. Swap the two lines.
@end

@code js An electric bike
`Bike` is done. Write `ElectricBike`: it costs the normal price plus 2 per hour, and its `receipt` must show that price without you writing `receipt` again.
== starter
class Bike {
  constructor(name) { this.name = name; }
  price(hours) { return hours * 4; }
  receipt(hours) { return `${this.name}: ${this.price(hours)}`; }
}

class ElectricBike extends Bike {
}
== solution
class Bike {
  constructor(name) { this.name = name; }
  price(hours) { return hours * 4; }
  receipt(hours) { return `${this.name}: ${this.price(hours)}`; }
}

class ElectricBike extends Bike {
  price(hours) {
    return super.price(hours) + hours * 2;
  }
}
== tests
check("normal bikes are unchanged", new Bike("Town").price(3), 12);
check("electric costs more", new ElectricBike("Volt").price(3), 18);
check("the receipt uses the new price", new ElectricBike("Volt").receipt(1), "Volt: 6");
check("still a Bike", new ElectricBike("Volt") instanceof Bike, true);
check("receipt is inherited, not copied", Object.hasOwn(ElectricBike.prototype, "receipt"), false);
== wrong
class Bike {
  constructor(name) { this.name = name; }
  price(hours) { return hours * 4; }
  receipt(hours) { return `${this.name}: ${this.price(hours)}`; }
}
class ElectricBike extends Bike {
  price(hours) { return hours * 2; }
}
== hint
Define only `price` in `ElectricBike`.
== hint
`super.price(hours)` gives the parent's answer. Add to that.
== why
`receipt` calls `this.price`, and `this` is the electric bike, so its own `price` is found first on the chain.
@end

## Methods that get handed around

A class method is an ordinary function, so it loses `this` when you pass it without its object. A field holding an arrow keeps it, because the arrow uses the `this` of the object being built.

@predict js Two ways to write the same thing
class Button {
  label = "Save";
  arrow = () => this.label;
  method() { return this?.label; }
}
const a = new Button();
const b = new Button();
const { arrow, method } = a;
console.log(arrow());
console.log(method());
console.log(a.method === b.method, a.arrow === b.arrow);
== output
Save
undefined
true false
== why
`method` was taken off the object and called bare, so `this` is `undefined`. The arrow was made while `a` was being built and keeps pointing at `a`. The price is in the last line: every object gets its own arrow function, while the method exists once.
@end

@predict js What survives a copy?
class Price {
  constructor(cents) { this.cents = cents; }
  euros() { return this.cents / 100; }
}
const p = new Price(450);
const copy = { ...p };
console.log(copy.cents, typeof copy.euros);
console.log(typeof JSON.parse(JSON.stringify(p)).euros);
== options
450 undefined\nundefined
450 function\nfunction
450 function\nundefined
== output
450 undefined
undefined
== why
Spread copies own properties and JSON writes own data. Neither keeps the prototype, so the methods are gone. Data that comes back from a server or from storage is a plain object: call `new Price(data.cents)` to get an instance again.
@end

@why Why classes look like a layer on top
Class syntax was proposed at the standard committee's first meetings in 1996. Several larger designs came and went, and classes finally arrived in ES2015, the 2015 version of the language. The design that got through was deliberately small: a shorter way to set up the constructors and prototypes that millions of pages already used.

That means old and new code work together, and everything you know about the chain still applies. It also means a JavaScript class isn't the sealed blueprint of Java: methods can still be borrowed, replaced or called with another `this`. Private names, added later, are the one part that a plain prototype can't imitate.
@end

## Inherit less, combine more

`extends` says "a child **is a** parent", and it takes everything the parent has. When a class only needs to use another object's abilities, give it that object as a property. This is called **composition**. Deep family trees are hard to follow, because a method may come from any level.

@code js Shapes, and a sign that has one
`Shape` is done: `describe()` uses `name` and calls `area()`. First write `Circle(radius)` and `Rect(width, height)` as subclasses, named `"circle"` and `"rectangle"`. Then write `Sign`, which is **not** a shape: it takes a shape and a colour, its `describe()` returns text such as `"red circle with area 3.14"`, and `cost(rate)` is the area times the rate. Replacing `sign.shape` later must work.
== starter
class Shape {
  constructor(name) { this.name = name; }
  describe() { return `${this.name} with area ${this.area().toFixed(2)}`; }
}

class Circle {}
class Rect {}
class Sign {}
== solution
class Shape {
  constructor(name) { this.name = name; }
  describe() { return `${this.name} with area ${this.area().toFixed(2)}`; }
}

class Circle extends Shape {
  constructor(radius) {
    super("circle");
    this.radius = radius;
  }
  area() { return Math.PI * this.radius ** 2; }
}

class Rect extends Shape {
  constructor(width, height) {
    super("rectangle");
    this.width = width;
    this.height = height;
  }
  area() { return this.width * this.height; }
}

class Sign {
  constructor(shape, colour) {
    this.shape = shape;
    this.colour = colour;
  }
  describe() { return `${this.colour} ${this.shape.describe()}`; }
  cost(rate) { return this.shape.area() * rate; }
}
== tests
check("a circle describes itself", new Circle(1).describe(), "circle with area 3.14");
check("a rectangle describes itself", new Rect(2, 3).describe(), "rectangle with area 6.00");
check("describe is written once", Object.hasOwn(Circle.prototype, "describe") || Object.hasOwn(Rect.prototype, "describe"), false);
const sign = new Sign(new Rect(2, 3), "red");
check("a sign describes its shape", sign.describe(), "red rectangle with area 6.00");
check("cost follows the area", sign.cost(10), 60);
sign.shape = new Circle(1);
check("the shape can be swapped", sign.describe(), "red circle with area 3.14");
check("a sign is not a shape", sign instanceof Shape, false);
== wrong
class Shape {
  constructor(name) { this.name = name; }
  describe() { return `${this.name} with area ${this.area().toFixed(2)}`; }
}
class Circle extends Shape {
  constructor(radius) { super("circle"); this.radius = radius; }
  area() { return Math.PI * this.radius ** 2; }
}
class Rect extends Shape {
  constructor(width, height) { super("rectangle"); this.width = width; this.height = height; }
  area() { return this.width * this.height; }
}
class Sign {
  constructor(shape, colour) {
    this.text = `${colour} ${shape.describe()}`;
    this.size = shape.area();
    this.shape = shape;
  }
  describe() { return this.text; }
  cost(rate) { return this.size * rate; }
}
== hint
Each shape calls `super("...")` first, stores its sizes and defines `area()`. It inherits `describe`. A circle's area is `Math.PI * radius ** 2`.
== hint
`Sign` stores `this.shape` and asks it each time: `this.shape.area()`. Don't copy the answers in the constructor.
== why
A sign has a shape and can get a different one while the program runs. An object can't change which class it extends, so composition fits here. Asking the shape each time means the sign can't go out of date.
@end

@ask
? Do I need classes at all?
Plenty of code uses only functions, closures and plain objects. A class earns its place when many objects share behaviour and hold data that must stay consistent. You'll meet classes in error types, in the browser's page objects and in many libraries.
? Why does my method lose this as an event handler?
You passed it as a bare function. Wrap it in an arrow where you pass it, or declare it as a field: `onClick = () => this.save();`.
? Closures also give private data. Which should I use?
Both work. A closure makes new functions for every object, while `#` fields let all objects share their methods. In a class, use `#`.
@end

@card Where does a class method live, and a field? :: The method is on the class's prototype, shared. A field is on each instance.
@card What must a subclass constructor do before using <code>this</code>? :: Call <code>super(...)</code>, which runs the parent's constructor and creates the object.
@card What does <code>#name</code> give you that <code>_name</code> doesn't? :: Real privacy. The language refuses access from outside the class body.
