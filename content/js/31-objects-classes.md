---
title: Classes
goal: Build classes that protect their data, and use inheritance with care.
min: 20
v: 2
needs: js/prototypes
---
A bike rental keeps a few hundred bikes in its program. Each has its own number, and all of them can do the same things.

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
Neither bike holds `ride`. There's one copy, on `Bike.prototype`, and both bikes find it up their prototype chain.
@end

A `class` is a shorter way to write what you did by hand: a constructor, and methods on its `prototype`.

@pic One class, one shared method, many bikes
<svg viewBox="0 0 460 190">
  <rect class="main" x="130" y="14" width="200" height="56" rx="10"/>
  <text class="code" x="230" y="39">Bike.prototype</text>
  <text class="code" x="230" y="60">ride()</text>
  <rect class="box" x="40" y="124" width="150" height="50" rx="8"/>
  <text class="code" x="115" y="155">a</text>
  <rect class="box" x="270" y="124" width="150" height="50" rx="8"/>
  <text class="code" x="345" y="155">b</text>
  <path d="M115 124L190 74M345 124L270 74"/>
  <text class="soft" x="230" y="112">links</text>
</svg>
== alt
Two objects, a and b, both link to Bike.prototype, which holds the single method ride.
@end

## The pieces of a class

@anatomy js A locker, with a member of each kind
class Locker {
  static total = 0;
  code = "0000";
  constructor(owner) { this.owner = owner; }
  open() { return this.owner + " opens"; }
}
== part static total = 0 :: Static | Belongs to the class itself. There's one, read as `Locker.total`.
== part code = "0000" :: Field | A property every new object gets.
== part constructor(owner) :: Constructor | Runs on `new`, with `this` as the new object.
== part open() :: Method | Goes on `Locker.prototype`, once.
@end

@word ~field, fields :: A property declared in a class body, such as `code = "0000";`, which every new object gets its own copy of.

@walk js Where each part ends up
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
console.log(Locker.total);
== step 1 2
| row On Locker: total = 0
The class exists. No locker does yet.
== step 5
| row On Locker.prototype: constructor | open
The method goes on the prototype.
== step 7
| row On a: code = "0000" | owner = "Ana"
| row On Locker: total = 1
The field is added first, then the constructor runs.
== step 8
| row On b: code = "0000" | owner = "Ben"
| row On Locker: total = 2
| ask: Which of these does b get its own copy of? :: code and owner | open | total
The second object has its own `code` and `owner`. It shares `open`.
== step 9
| out: [ "code", "owner" ]
Only the field and what the constructor added are its own.
== step 10
| out: 2
The count lives on the class.
@end

Class bodies always run in strict mode. A class can't be used above the line that declares it, and calling `Locker("Ana")` without `new` gives a `TypeError`.

## Private data

A thermostat mustn't be set to 90 degrees. If `target` is an ordinary property, any line in the program can do that.

A name that starts with `#` is **private**. Only code inside the class body can use it, and writing `hall.#target` outside is a `SyntaxError`, so the program doesn't even start.

@see js A getter and a setter guard the value
class Thermostat {
  #target = 20;
  get target() { return this.#target; }
  set target(value) { this.#target = Math.min(value, 28); }
}
const hall = new Thermostat();
hall.target = 90;
console.log(hall.target);
== output
28
@end

`Math.min` picks the smaller number. A **getter**, marked `get`, is read like a property. A **setter**, marked `set`, runs when you assign to that name.

@word getter, getters :: A method marked `get` that runs when you read a property name, so `hall.target` can be worked out or guarded.
@word setter, setters :: A method marked `set` that runs when you assign to a property name, as in `hall.target = 90`.

@code js A dock that can't be tampered with
Write `class Dock`. It starts with a list of bike numbers. `take()` removes and returns the last one with `pop`, or `null` when the dock is empty. `put(number)` adds one. `count` says how many are there, and can't be set from outside.

Nothing outside the class may reach the list, and changing the array you passed in must not change the dock.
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
A getter with no setter can't be assigned to. The copy matters as much as the `#`, because a caller who still holds your array could change it. An underscore, as in `_ids`, only asks politely.
@end

## One class built on another

An electric bike is a bike with a different price. `extends` says so: the new class gets everything the old one has, and you write only what differs.

@pic Where a method is looked for
<svg viewBox="0 0 460 220">
  <rect class="box" x="110" y="10" width="240" height="46" rx="8"/>
  <text class="code" x="230" y="39">the bike object</text>
  <rect class="main" x="110" y="92" width="240" height="46" rx="8"/>
  <text class="code" x="230" y="121">ElectricBike.prototype</text>
  <rect class="box" x="110" y="164" width="240" height="46" rx="8"/>
  <text class="code" x="230" y="193">Bike.prototype</text>
  <path d="M230 56V84M230 138V156"/>
  <path class="solid" d="M230 92l-7-10h14zM230 164l-7-10h14z"/>
  <text class="start soft" x="360" y="121">price</text>
  <text class="start soft" x="360" y="193">receipt</text>
</svg>
== alt
The object links to ElectricBike.prototype, which has price, and that links to Bike.prototype, which has receipt.
@end

In a subclass, `super` means the class above. `super(...)` runs its constructor, and `super.price()` runs its version of a method, with the same `this`.

@spot js Making a Savings account stops with a ReferenceError. Which line?
== code
class Account {
  constructor(owner) { this.owner = owner; }  ~~ the parent has no parent, so this exists from the start
}
class Savings extends Account {
  constructor(owner, rate) {
    this.rate = rate; //!!
    super(owner);  ~~ the right call, but it comes too late
  }
}
new Savings("Mei", 0.03);
== why
In a subclass there is no `this` until `super` has run, because the parent's constructor is what creates the object. Swap the two lines.
@end

@code js An electric bike
`Bike` is done. Write `ElectricBike`. It costs the normal price plus 2 per hour, and its `receipt` must show that price without you writing `receipt` again.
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

A method is an ordinary function, so it loses `this` when you pass it without its object. A field holding an arrow keeps it, because the arrow was made while that object was being built.

@pic Where the two kinds live
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="10" width="200" height="100" rx="8"/>
  <text class="code" x="110" y="54">a</text>
  <text class="code" x="110" y="78">arrow = () =&gt; ...</text>
  <rect class="box" x="250" y="10" width="200" height="100" rx="8"/>
  <text class="code" x="350" y="54">b</text>
  <text class="code" x="350" y="78">arrow = () =&gt; ...</text>
  <rect class="main" x="130" y="122" width="200" height="44" rx="8"/>
  <text class="code" x="230" y="150">method()</text>
  <path class="dash open" d="M110 110L160 122M350 110L300 122"/>
</svg>
== alt
Each object, a and b, holds its own arrow function. Both share the one method on the prototype.
@end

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
`method` was taken off the object and called bare, so `this` is `undefined`. The arrow still points at `a`. The price is in the last line: every object gets its own arrow, while the method exists once.
@end

@rule Which to write
- A method, `save() {}`, by default. All objects share it.
- An arrow field, `save = () => {}`, when you'll hand it away on its own, for example to a timer.
- Or keep the method and wrap it where you pass it: `() => form.save()`.
@end

## Is a, or has a

`extends` says "a child **is a** parent". This is called **inheritance**. A sign for a shop window isn't a shape. It **has** a shape, and tomorrow it might have another one. Giving an object another object to work with is called **composition**.

@pic Extending a class, or holding an object
<svg viewBox="0 0 460 170">
  <rect class="box" x="30" y="10" width="150" height="46" rx="8"/>
  <text class="code" x="105" y="39">Shape</text>
  <rect class="box" x="30" y="114" width="150" height="46" rx="8"/>
  <text class="code" x="105" y="143">Circle</text>
  <path d="M105 114V66"/>
  <path class="solid" d="M105 56l-7 10h14z"/>
  <text class="start soft" x="118" y="90">is a</text>
  <rect class="main" x="270" y="10" width="170" height="150" rx="10"/>
  <text class="code" x="355" y="39">Sign</text>
  <rect class="box" x="290" y="62" width="130" height="78" rx="8"/>
  <text class="code" x="355" y="96">shape</text>
  <text class="soft" x="355" y="122">can be swapped</text>
</svg>
== alt
On the left Circle extends Shape. On the right a Sign holds a shape inside it, which can be swapped for another.
@end

@code js Shapes, and a sign that has one
`Shape` is done. Write `Circle(radius)` and `Rect(width, height)` as subclasses named `"circle"` and `"rectangle"`, each with an `area()` method. A circle's area is `Math.PI * radius ** 2`, where `**` means "to the power of".

Then write `Sign`, which is **not** a shape. It takes a shape and a colour. `describe()` returns text such as `"red circle with area 3.14"`, and `cost(rate)` is the area times the rate. Replacing `sign.shape` later must work.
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
Each shape calls `super("...")` first, stores its sizes and defines `area()`. It inherits `describe`.
== hint
`Sign` stores `this.shape` and asks it each time: `this.shape.area()`. Don't copy the answers in the constructor.
== why
An object can't change which class it extends, so composition fits a sign. Asking the shape each time means the sign can't go out of date. Deep family trees are also hard to follow, because a method may come from any level.
@end

@deep What survives a copy?
Spread, `{ ...bike }`, copies an object's own properties, and `JSON.stringify` writes only its own data. Neither keeps the prototype, so the methods are gone.

Data that comes back from storage or over a network is a plain object. Call the constructor again, `new Price(data.cents)`, to get a real instance.

`#name in object` asks whether an object has that private field. A class can use it to recognise its own objects.
@end

@why Why classes look like a layer on top
People asked for class syntax from the language's early years. Several larger designs came and went, and classes arrived in ES2015, the 2015 version of the language. The design that got through was deliberately small: a shorter way to set up constructors and prototypes.

So old and new code work together. It also means a JavaScript class isn't sealed: methods can still be borrowed, replaced or called with another `this`.
@end

@ask
? Do I need classes at all?
Plenty of code uses only functions, closures and plain objects. A class earns its place when many objects share behaviour and hold data that must stay consistent.
? Closures also give private data. Which should I use?
Both work. A closure makes new functions for every object, while `#` fields let all objects share their methods. In a class, use `#`.
? An interviewer asks: inheritance or composition?
Say you inherit when the child truly is the parent everywhere, and otherwise hold the other object. Then give an example where the part has to be swapped.
@end

@card Where does a class method live, and a field? :: The method is on the class's prototype, shared. A field is on each object.
@card What must a subclass constructor do before using <code>this</code>? :: Call <code>super(...)</code>, which runs the parent's constructor and creates the object.
@card What does <code>#name</code> give you that <code>_name</code> doesn't? :: Real privacy. The language refuses access from outside the class body.
