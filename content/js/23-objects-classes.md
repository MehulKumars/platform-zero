---
title: Objects, prototypes and classes
goal: Say where a method really lives, and build classes that protect their own data.
min: 13
needs: js/functions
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
Neither bike holds `ride`. There's one copy of the method, on an object called `Bike.prototype`, and both bikes look it up there.
@end

Almost every object has a hidden link to another object, its **prototype**. When you read a property that the object doesn't have, JavaScript follows the link and looks there, then follows that object's link, and so on. That walk is the **prototype chain**.

@predict js
const base = { greet() { return "Hi from " + this.name; } };
const shop = Object.create(base);   // shop's prototype is base
shop.name = "Harbour Bikes";
console.log(shop.greet());
console.log(Object.hasOwn(shop, "greet"), "greet" in shop);
== output
Hi from Harbour Bikes
false true
== why
`greet` is found on `base`, but `this` is still `shop`: the object before the dot. `Object.hasOwn` asks about the object alone. `in` walks the chain.
@end

`class` is a tidier way to write this. It doesn't add a second kind of object.

```js
class Rental {
  static rate = 4;            // on the class itself: Rental.rate
  #minutes = 0;               // private: only code inside Rental can touch it
  constructor(rider) { this.rider = rider; }
  add(m) { this.#minutes += m; }
  get cost() { return Math.ceil(this.#minutes / 60) * Rental.rate; }
}
```

`new Rental("Noor")` makes an empty object, links it to `Rental.prototype`, and runs the constructor with `this` set to it. A `get` method is read like a property: `rental.cost`, no brackets.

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
A field whose name starts with `#` is private. Declare it at the top of the class, then use `this.#ids`.
== hint
`[...ids]` makes a copy. `count` is a getter: `get count() { ... }`.
== why
An underscore (`_ids`) is only a polite request. `#ids` is enforced by the language: outside the class, `dock.#ids` is a syntax error.
@end

@quiz `shop.greet` reads `this.name`. In a module, what happens with `const greet = shop.greet; greet();`?
+ It throws, because `this` is `undefined` inside `greet` | Right. `this` comes from how the function is called, and a bare call has no object before the dot.
- It works, because the function remembers it came from `shop` | Closures remember variables. They don't remember which object a method was read from.
- `this` becomes `base`, where the function is defined | Where it's defined doesn't matter for a normal function. Only the call does.

@end

@spot js Ana adds a bell to her basket, and Ben's basket has it too. Which line is the reason?
== code
class Basket {
  add(item) { this.items.push(item); }  ~~ A normal method. It uses whatever `this.items` is.
}
Basket.prototype.items = []; //!!
const ana = new Basket();
const ben = new Basket();  ~~ A new, separate object each time.
ana.add("bell");
== why
There's one array, on the prototype, and both baskets find it by walking the chain. Data that belongs to one object is set in its constructor or as a class field: `items = [];`.
@end

## Inheritance, used sparingly

`extends` links one prototype to another. `super` reaches the parent's version.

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
`receipt` calls `this.price`, and `this` is the electric bike, so its own `price` is found first on the chain. Keep such trees shallow. Three levels deep, nobody can tell which method runs, and passing an object in as a part is often clearer.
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
Spread and JSON keep the object's own data and drop the prototype. Data that comes back from a server or from storage is a plain object, so call `new Price(data.cents)` if you want the methods.
@end

@ask
? Do I need classes at all?
Plenty of code uses only functions and plain objects. A class earns its place when many objects share behaviour and have data that must stay consistent. You'll meet classes in error types, in the DOM and in many libraries.
? Why does my method lose `this` as an event handler?
You passed it as a bare function. Wrap it in an arrow, or declare it as a field: `onClick = () => this.save();`. A field like that is made again for every object, so it costs a little more memory.
? Can I add a method to `Array.prototype`?
You can, and every array in the program gets it, including arrays inside libraries. A later version of the language may also use the same name. Write a function instead.
@end

@card Where does a class method live? :: On the class's prototype, shared by every instance. Instances hold only their own data.
@card What does <code>#name</code> give you that <code>_name</code> doesn't? :: Real privacy. The language refuses access from outside the class.
@card What happens to methods after <code>JSON.parse</code> or spread? :: They're gone. Only own data is copied, not the prototype.
