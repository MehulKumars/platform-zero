---
title: Copies and references
goal: Predict what changes when you assign, pass or copy a value.
min: 30
needs: js/arrays, js/objects, js/functions
---
@predict js Guess both lines
let a = 5;
let b = a;
b = b + 1;
console.log(a, b);
const home = { city: "Surat" };
const work = home;
work.city = "Indore";
console.log(home.city, work.city);
== options
5 6\nSurat Indore
5 6\nIndore Indore
6 6\nIndore Indore
== output
5 6
Indore Indore
== why
The two halves look alike and behave differently. With the number, `b` got its own 5. With the object, `work` didn't get its own object. Both names lead to one.
@end

A **primitive**, such as a number, string or boolean, is held by the variable directly. An object, and that includes every array and function, lives elsewhere in memory, and the variable holds a **reference** to it: something that says which object.

@rule What gets copied
1. `=`, passing an argument and `return` all copy **what the variable holds**.
2. For a primitive, that's the value.
3. For an object, that's the reference. You now have two ways to the **same** object. No object is copied.
4. **Changing** an object (`x.city = ...`, `x.push(...)`) is seen through every reference to it.
5. **Reassigning** a variable (`x = ...`) changes that one variable and nothing else.
@end

Rules 4 and 5 settle almost every surprise, so look at which one a line is doing.

@walk text Names on the left, objects on the right
== step
| row code: b = a
| a = → object 1
| b = → object 1
| object 1 = { x: 1 }
We start with `const a = { x: 1 }` and `let b = a`. There's one object and two names pointing at it.
== step
| row code: b.x = 2
| object 1 = { x: 2 }
A dot on the left of `=` means "change something inside the object". Neither arrow moves.
== step
| ask: What is a.x now? :: 2 | 1 | undefined
| row code: a.x
`a` leads to object 1, which now says 2.
== step
| row code: b = { x: 3 }
| b = → object 2
| object 2 = { x: 3 }
A bare name on the left of `=` moves that name's arrow. `{ x: 3 }` makes a new object.
== step
| row code: a.x, b.x
| out: 2 3
`a` still points at object 1.
@end

## Functions get the same treatment

A parameter is a new variable, filled with a copy of what the argument holds. So a function handed an object can change it, but can't make your variable point somewhere else.

@predict js
function addItem(cart) {
  cart.push("tea");
}
function empty(cart) {
  cart = [];
}
const basket = ["rice"];
addItem(basket);
empty(basket);
console.log(basket);
== options
[ "rice" ]
[ "rice", "tea" ]
[]
== output
[ "rice", "tea" ]
== why
`addItem` changes the one array that both `basket` and `cart` lead to (rule 4). `empty` points its own `cart` at a new array (rule 5), and `basket` never hears of it.
== step 8
| basket = → ["rice"]
One array is made, and `basket` holds a reference to it.
== step 2
| cart = → the same array
| basket = → ["rice", "tea"]
`push` changes the array itself.
== step 5
| cart = → a new array []
Only the parameter moves. When `empty` ends, `cart` is gone and nothing leads to the new array.
@end

You may read that objects are "passed by reference". The phrase suggests that assigning to the parameter would change the caller's variable, and you've seen that it doesn't. The reference itself is copied.

## Comparing, const and freeze

`===` between two objects asks whether both sides are the **same object**. Their contents aren't looked at.

```js
const p = [1, 2];
const q = [1, 2];
p === q;   // false, two arrays
p === p;   // true
```

`const` fixes which object a name holds. The object can still be changed. `Object.freeze(obj)` locks the object's own properties: in strict mode, which this course's code runs in, writing to one throws a `TypeError`.

@predict js
const shop = Object.freeze({ name: "Corner", hours: { open: 9 } });
shop.hours.open = 7;
console.log(shop.hours.open);
try {
  shop.name = "Centre";
} catch (err) {
  console.log(err.name);
}
== options
9\nTypeError
7\nTypeError
TypeError only
== output
7
TypeError
== why
`freeze` goes **one level** deep. `shop` can't be given a new `name` or `hours`, but `hours` leads to a second object that nobody froze.
@end

## Making a real copy

A **shallow** copy is a new object or array whose properties hold what the old ones held. These all make one:

```js
const obj2 = { ...obj };
const list2 = [...list];
const list3 = list.slice();
const obj3 = Object.assign({}, obj);
```

`...` here is called **spread**: it lays out the contents of one object or array inside a new one. Later entries win, so `{ ...user, age: 31 }` is a copy with one change.

Apply rule 3 to each property. A nested object is a reference, so the copy and the original **share** it.

@spot js The draft should be editable without touching the saved profile, but the saved city changes. Which line is the cause?
== code
const saved = { name: "Mo", address: { city: "Agra" } };  ~~ ordinary nested data
const draft = { ...saved };  //!!
draft.name = "Moh";  ~~ this is safe: name is a property of the new outer object
draft.address.city = "Delhi";  ~~ the change shows here, but it would be fine if draft had its own address
console.log(saved.address.city);  ~~ reading changes nothing
== why
The spread made a new outer object only. `draft.address` and `saved.address` are one object. Copy that level too: `{ ...saved, address: { ...saved.address } }`.
@end

A **deep** copy duplicates every level. `structuredClone(value)` is built in for this. It copies nested objects, arrays, dates, maps and sets, and copes with an object that contains itself. It can't copy functions, and throws a `DataCloneError`. An object made from your own class comes out as a plain object, without the class's methods.

You may also see `JSON.parse(JSON.stringify(x))`. It loses whatever JSON can't say: dates turn into strings, `undefined` properties disappear, `NaN` becomes `null`.

@quiz A settings object holds nested objects, a `Date` of the last save, and no functions. You need a fully separate copy. What fits?
- `{ ...settings }` | The nested objects would still be shared.
- `JSON.parse(JSON.stringify(settings))` | Deep, but the `Date` comes back as a string.
+ `structuredClone(settings)` | Deep, and a `Date` stays a `Date`.
- `const copy = settings` | No copy at all, only a second name.
@end

## Changing without changing

Many programs, React ones among them, treat data as fixed: to change something, you build a new version. Copy each object **on the path** to the change, and reuse the rest. That's cheaper than a deep copy, and anyone can tell what changed by comparing with `===`.

@code js Add without touching the original
Return a new array with `task` added at the end. The array passed in must stay as it was.
== starter
function withTask(tasks, task) {
  tasks.push(task);
  return tasks;
}
== solution
function withTask(tasks, task) {
  return [...tasks, task];
}
== tests
const before = ["wash"];
const after = withTask(before, "cook");
check("the new list", after, ["wash", "cook"]);
check("the old list is unchanged", before, ["wash"]);
check("from empty", withTask([], "a"), ["a"]);
== wrong
function withTask(tasks, task) {
  const copy = tasks;
  copy.push(task);
  return copy;
}
== hint
`const copy = tasks;` wouldn't help. Why not?
== hint
Make a new array that spreads the old one, then lists the task.
== why
`[...tasks, task]` is a new array. The elements are copied into it and the old array is only read.
@end

@code js Move house, safely
`moveTo(user, city)` returns a new user whose `profile.address.city` is `city`. The old user must be completely unchanged. Objects that don't need to change, such as `user.prefs`, should be reused: the **same** object, with no copy.
== starter
function moveTo(user, city) {
  const next = { ...user };
  next.profile.address.city = city;
  return next;
}
== solution
function moveTo(user, city) {
  return {
    ...user,
    profile: {
      ...user.profile,
      address: { ...user.profile.address, city },
    },
  };
}
== tests
const user = { id: 1, prefs: { dark: true }, profile: { name: "Tia", address: { city: "Goa", pin: "403" } } };
const next = moveTo(user, "Pune");
check("the city is new", next.profile.address.city, "Pune");
check("the old city is unchanged", user.profile.address.city, "Goa");
check("the rest is kept", [next.id, next.profile.name, next.profile.address.pin], [1, "Tia", "403"]);
check("a new user object", next === user, false);
check("a new profile", next.profile === user.profile, false);
check("untouched parts are reused", next.prefs === user.prefs, true);
== wrong
function moveTo(user, city) {
  const next = structuredClone(user);
  next.profile.address.city = city;
  return next;
}
== hint
List the objects you pass through to reach `city`: the user, then which two?
== hint
Each of those three needs to be a new object. Spread the old one, then override one property.
== hint
`{ ...user, profile: { ...user.profile, address: ... } }`
== why
Three objects lie on the path, so three new ones are built. `prefs` isn't on the path and is shared, which is safe as long as everyone follows the same habit of not changing data in place. A deep clone would copy it for nothing.
@end

@predict js One more, with an array of objects
const team = [{ name: "Al", pts: 1 }, { name: "Bo", pts: 2 }];
const copy = [...team];
copy[0].pts = 10;
copy[1] = { name: "Cy", pts: 3 };
copy.push({ name: "Di", pts: 4 });
console.log(team.length, team[0].pts, team[1].name);
== output
2 10 Bo
== why
The copy is a new array holding the same two references. Line 3 reaches into a shared object, so `team` sees 10. Line 4 replaces a slot in the new array only, and `push` lengthens only the new array.
== step 2
| team = [ → Al, → Bo ]
| copy = [ → Al, → Bo ]
Two arrays, two objects.
== step 3
| Al = { pts: 10 }
Both arrays lead to this object.
== step 4
| copy = [ → Al, → Cy ]
A slot in `copy` now points elsewhere.
== step 5
| copy = [ → Al, → Cy, → Di ]
| out: 2 10 Bo
`team` still has two slots, pointing at Al and Bo.
@end

@why Why objects aren't copied for you
An object can be huge: a list of a hundred thousand rows. If `=` and function calls copied it each time, ordinary programs would spend their time and memory copying. Handing over a reference costs the same whatever the size, and it lets a function update something you gave it. The price is what this lesson is about: you have to know when two names lead to one object.
@end

@ask
? Are strings copied or shared?
You can't tell, and it doesn't matter. Primitives can't be changed, so sharing one could never surprise you.
? Should I deep copy everything, to be safe?
No. It costs time on every call and hides which parts change. Copy the path you change.
@end

@card What does <code>b = a</code> copy when <code>a</code> holds an object? :: The reference. Both names then lead to the same object.
@card A function reassigns its object parameter. Does the caller see it? :: No. Only the parameter changes. Changing the object's contents is seen.
@card How deep are spread, <code>slice</code> and <code>Object.freeze</code>? :: One level. Nested objects are still shared, or still changeable.
