---
title: Objects
goal: Keep named facts about one thing together, and read, change and add them.
min: 15
v: 2
---
You're putting a flat up for rent. It has a city, a rent, a number of rooms. You could keep them in an array, but then you'd have to remember that place 1 means the rent. It's clearer to give each fact a name.

@see js One flat, three facts
const flat = { city: "Porto", rent: 800, rooms: 2 };
console.log(flat.city);
console.log(flat);
== output
Porto
{ city: "Porto", rent: 800, rooms: 2 }
@end

This is an **object**. It's written with braces `{ }`, and each fact has a name, a colon and a value.

@pic An array numbers its values, an object names them
<svg viewBox="0 0 460 190">
  <text class="start soft" x="10" y="20">array</text>
  <rect class="box" x="10" y="30" width="130" height="40" rx="6"/>
  <text x="75" y="56">"Porto"</text>
  <rect class="box" x="150" y="30" width="130" height="40" rx="6"/>
  <text x="215" y="56">800</text>
  <text class="soft" x="75" y="90">0</text>
  <text class="soft" x="215" y="90">1</text>
  <text class="start soft" x="10" y="122">object</text>
  <rect class="main" x="10" y="132" width="130" height="40" rx="6"/>
  <text x="75" y="158">"Porto"</text>
  <rect class="main" x="150" y="132" width="130" height="40" rx="6"/>
  <text x="215" y="158">800</text>
  <text class="start code" x="300" y="152">city, rent</text>
  <text class="start soft" x="300" y="174">found by name</text>
  <text class="start soft" x="300" y="56">found by place</text>
</svg>
== alt
In the array, values are found by the places 0 and 1. In the object they are found by the names city and rent.
@end

@code js Add the rooms
This flat has 3 rooms. Add that to the object, under the name `rooms`.
== starter
const flat = { city: "Lagos", rent: 950 };
console.log(flat);
== solution
const flat = { city: "Lagos", rent: 950, rooms: 3 };
console.log(flat);
== tests
check("city, rent and 3 rooms", flat, { city: "Lagos", rent: 950, rooms: 3 });
== wrong
const flat = { city: "Lagos", rent: 950, room: 3 };
console.log(flat);
== wrong
const flat = { city: "Lagos", rent: 950, rooms: "3" };
console.log(flat);
== hint
It goes inside the braces, after `950`, with a comma first.
== hint
The form is name, colon, value: `rooms: 3`. A number has no quotes.
== why
Each pair is a name and its value, and commas separate the pairs.
@end

@word ~object, objects :: A group of named values written in braces, such as `{ city: "Porto", rent: 800 }`.

## Properties: a key and a value

Each named fact is a **property**. Its name is the **key**, and what's stored under it is the **value**. To read one, write the object, a dot, and the key.

@anatomy js One object
const flat = { city: "Porto", rent: 800 };
console.log(flat.rent);
== part city: :: Key | The name of a property. No quotes needed for a plain word.
== part "Porto" :: Value | What's stored under that name. It can be any kind of value.
== part rent: 800 :: Property | A key and its value together.
== part flat.rent :: Read | "The `rent` of `flat`", which is 800.
@end

@predict js The object has no key called floor
const flat = { city: "Porto", rent: 800 };
console.log(flat.rent);
console.log(flat.floor);
console.log(flat.Rent);
== options
800\nundefined\nundefined
800\nundefined\n800
800\nIt stops with an error
== output
800
undefined
undefined
== why
Reading a property that isn't there gives `undefined` and no error. `Rent` with a capital is a different key, so a typing slip looks exactly like a missing property.
@end

@word ~property, properties :: One named value in an object, such as `rent: 800`.
@word ~key, keys :: The name of a property, such as `rent`.
@word ~value, values :: What a property holds, such as `800`.

## Change it and add to it

Writing to a property with `=` changes it. If the object has no such key yet, the property is created.

@walk js The rent goes up
== code
const flat = { rent: 800 };
flat.rent = 850;
flat.pets = true;
console.log(flat);
== step 1
| row flat: rent: 800
One property.
== step 2
| row flat: rent: 850
The old value is replaced.
== step 3
| row flat: rent: 850 | pets: true
There was no `pets` yet, so it's added.
== step 4
| ask: Does const stop either of those changes? :: No, the object can still change | Yes, the second line fails | Yes, adding fails
| out: { rent: 850, pets: true }
`const` stops `flat` from being given a different object. What's inside can still change, as with arrays.
@end

@fill js The flat is now taken. Change the first property and add the second
== code
const flat = { free: true };
flat.[[free]] = false;
flat.tenant [[=]] "Noor";
console.log(flat);
== output
{ free: false, tenant: "Noor" }
== why
Both lines use `=`. The first key was there already and the second wasn't.
@end

## When the key is in a variable

Sometimes you don't know which property you need until the program runs. The visitor picks "rent" or "city", and the choice sits in a variable. For that, use square brackets.

@anatomy js Brackets work out what's inside first
const choice = "rent";
console.log(flat[choice]);
== part choice #2 :: Variable | It holds the text `"rent"`.
== part flat[choice] :: Read | Looks up the key that `choice` holds, so this is `flat["rent"]`.
@end

@pic A dot reads the word, brackets read the variable
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="170" height="44" rx="8"/>
  <text class="code" x="95" y="47">flat.choice</text>
  <path class="open" d="M180 42H230"/>
  <path class="solid" d="M240 42l-10-6v12z"/>
  <rect class="bad" x="248" y="20" width="202" height="44" rx="8"/>
  <text x="349" y="47">a key named choice</text>
  <rect class="box" x="10" y="90" width="170" height="44" rx="8"/>
  <text class="code" x="95" y="117">flat[choice]</text>
  <path class="open" d="M180 112H230"/>
  <path class="solid" d="M240 112l-10-6v12z"/>
  <rect class="good" x="248" y="90" width="202" height="44" rx="8"/>
  <text x="349" y="117">the key rent</text>
</svg>
== alt
flat.choice looks for a key called choice. flat[choice] looks for the key that the variable holds, which is rent.
@end

@spot js This should show 800 and shows undefined. Which line is wrong?
== code
const flat = { city: "Porto", rent: 800 };  ~~ a fine object
const choice = "rent";  ~~ keeping the wanted key in a variable is normal
console.log(flat.choice);  //!!
== why
After a dot comes the key itself, so this asks for a property spelled `choice`. Write `flat[choice]`.
@end

## Objects inside objects

A value can be another object. The flat has an owner, and the owner has facts of their own.

@pic An object inside an object
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="10" width="440" height="160" rx="12"/>
  <text class="start code" x="28" y="40">flat</text>
  <text class="start" x="28" y="76">rent: 800</text>
  <rect class="main" x="160" y="50" width="270" height="100" rx="10"/>
  <text class="start code" x="178" y="78">owner</text>
  <text class="start" x="178" y="108">name: "Ines"</text>
  <text class="start" x="178" y="134">phone: "555 019"</text>
</svg>
== alt
The object flat holds rent and owner. Owner is itself an object with a name and a phone number.
@end

@see js One dot for each step inwards
const flat = {
  rent: 800,
  owner: { name: "Ines", phone: "555 019" },
};
console.log(flat.owner.name);
== output
Ines
@end

Read it from the left: `flat.owner` is the inner object, and `.name` is read from that.

@quiz How do you read the owner's phone number?
+ `flat.owner.phone` | Right. First the inner object, then its `phone`.
- `flat.phone` | `flat` has no key called `phone`, so this gives `undefined`. The phone belongs to the owner.
- `owner.phone` | There's no variable called `owner`. It's a property, reached through `flat`.
@end

### A function as a property

A property can hold a function too. Then you call it with a dot, and it's a **method**, like `push` on an array.

@see js A flat that can work out a price
const flat = {
  rent: 800,
  costFor: (months) => months * 800,
};
console.log(flat.costFor(3));
== output
2400
== note
`console.log` is the same shape: an object called `console`, with a method called `log`.
@end

## On your own

@code js A card for your own flat
Make an object called `room` with these properties.

- `city` is `"Oslo"`
- `rent` is `600`
- `owner` is an object with a `name` of `"Kai"`
- `costFor` is an arrow function that takes a number of months and gives back the rent for them

Then show one line: `Oslo, owner Kai, 6 months: 3600`. Build it from the object's properties.
== starter

== solution
const room = {
  city: "Oslo",
  rent: 600,
  owner: { name: "Kai" },
  costFor: (months) => months * 600,
};
console.log(`${room.city}, owner ${room.owner.name}, 6 months: ${room.costFor(6)}`);
== tests
check("the line about the room", out(), "Oslo, owner Kai, 6 months: 3600");
check("city and rent", [room.city, room.rent], ["Oslo", 600]);
check("the owner is an object", room.owner, { name: "Kai" });
check("costFor works for any number of months", room.costFor(2), 1200);
== wrong
const room = { city: "Oslo", rent: 600, owner: { name: "Kai" }, costFor: (months) => 3600 };
console.log(`${room.city}, owner ${room.owner.name}, 6 months: ${room.costFor(6)}`);
== wrong
const room = { city: "Oslo", rent: 600, owner: "Kai", costFor: (months) => months * 600 };
console.log(`${room.city}, owner ${room.owner}, 6 months: ${room.costFor(6)}`);
== hint
Start with `const room = {`, put one property on each line with a comma after it, and close with `};`.
== hint
The owner is `owner: { name: "Kai" },`. In the template literal, `${room.owner.name}` and `${room.costFor(6)}` give the two looked up values.
== why
Everything about the room travels under one name. To describe another room, you make another object with the same keys.
@end

@ask
? When do I use an array and when an object?
An array for many things of one kind, where order matters, such as the names on a waiting list. An object for different facts about one thing.
? Do I ever need quotes around a key?
Only when it isn't a plain word, such as `"phone number"`. Then you have to read it with brackets too.
@end

@card How do you read the property <code>rent</code> of the object <code>flat</code>? :: <code>flat.rent</code>, or <code>flat["rent"]</code>.
@card When do you need brackets instead of a dot? :: When the key is held in a variable, as in <code>flat[choice]</code>.
@card What do you get for a property that doesn't exist? :: <code>undefined</code>, with no error.
