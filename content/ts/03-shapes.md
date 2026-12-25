---
title: Describing shapes
goal: Describe objects and know what the checker lets through.
min: 30
needs: ts/function-types
---
@predict ts The same function, called two ways. What happens?
type Dish = { name: string };
const show = (d: Dish) => d.name;

const soup = { name: "Soup", price: 4 };
console.log(show(soup));
console.log(show({ name: "Bread", price: 2 }));
== options
Soup\nBread
Type error: Argument of type '{ name: string; price: number; }' is not assignable to parameter of type 'Dish'.
Type error: Object literal may only specify known properties, and 'price' does not exist in type 'Dish'.
== output
Type error: Object literal may only specify known properties, and 'price' does not exist in type 'Dish'.
== why
The error points at the last line only. `soup` also has a `price`, and it went through. Both objects fit the shape of a `Dish`, and the second one was refused for an extra reason.
== step 4
| soup: type = { name: string; price: number }
The inferred type has two properties.
== step 5
| ask: Does soup have everything a Dish needs? :: yes, a text name | no, it has too much
| fits = yes
A `Dish` needs a `name` that's a `string`. `soup` has one. More properties do no harm.
== step 6
| error = 'price' does not exist in type 'Dish'
An object written directly in the call gets one more check.
@end

## Shapes decide, names don't

TypeScript compares types by what's in them. This is **structural typing**. An object fits `Dish` if it has every property of `Dish` with a fitting type, whether or not anyone ever called it a dish.

@rule When an object fits an object type
1. Every required property is there.
2. Each property's type fits the declared one.
3. Extra properties are allowed.
4. One exception: an **object literal** (written with `{ }`) put straight into a place with a declared type may not have properties the type doesn't list. This is the **excess property check**.
@end

Rule 4 applies only to a fresh literal. Once the object has been stored in a variable, as `soup` was, it's no longer fresh. The reason is practical: a literal written right there is seen by nobody else, so an unknown property in it is most likely a mistake, usually a typo such as `colour` for `color`.

@why Why shapes and not names
JavaScript code creates plain objects all the time, from literals, from `JSON.parse`, from libraries, and none of them carry a type name. If a `Dish` had to be declared as one, most existing code couldn't be typed. Comparing shapes lets the checker describe the code people already write.

The cost: two types with the same properties are interchangeable, even when they mean different things.
@end

## interface and type

Both can describe an object. An `interface` builds on another with `extends`. A `type` combines types with `&`, called an **intersection**: the value must be both at once. A `type` can also name things that aren't objects, such as a union.

```ts
interface Staff { id: string; name: string }
interface Chef extends Staff { station: string }

type Waiter = Staff & { tables: number[] };
type Person = Chef | Waiter;          // only type can name a union
```

One difference shows when the two sides disagree about a property. `interface B extends A` with a clashing property is refused on that line. `A & B` is accepted, and the property gets the type "both at once". No value is both a `string` and a `number`, so its type is `never`, and you find out only when you try to build one.

@predict ts Two types disagree about id. Where does it go wrong?
type Badge = { id: string } & { id: number };
const b: Badge = { id: 7 };
console.log(b.id);
== options
7
Type error: Type 'number' is not assignable to type 'never'.
Type error: Type 'number' is not assignable to type 'string'.
== output
Type error: Type 'number' is not assignable to type 'never'.
== why
The `&` line raised no complaint. `id` has to be a `string` and a `number`, which leaves `never`, the type with no values. A text `id` would be refused too.
@end

@quiz Two declarations named `interface Settings` sit in the same file. What happens?
+ They merge into one type with the fields of both | Right. It's called declaration merging, and it lets you add fields to a library's interface.
- It's an error, the same as two `type Settings` lines | That's true for type aliases. Interfaces are the exception.
- The second one replaces the first one | Nothing is thrown away. Both sets of fields are required.
@end

## Optional is not the same as undefined

`note?: string` means the property may be left out. `note: string | undefined` means it must be written, even if the value is `undefined`. The second makes a forgetful caller say something.

@fill ts Make callers always mention the discount, while the gift note may be skipped.
== code
type Order = {
  id: string;
  giftNote[[?]]: string;
  discount: number | [[undefined]];
};
const order: Order = { id: "A7", discount: undefined };
console.log("giftNote" in order, "discount" in order);
== output
false true
== why
An optional property can be absent from the object. A required one that allows `undefined` is there, holding nothing.
@end

@code ts Leave it, or clear it
A patch for a booking may set a new note, clear the note, or not mention it. A patch without `note` keeps the old one. A patch with `note: undefined` removes it. `{ ...booking, ...patch }` builds a new object with the properties of both, the patch winning. Return a new object.
== starter
type Booking = { guest: string; note?: string };
type Patch = { guest?: string; note?: string };

function apply(booking: Booking, patch: Patch): Booking {
  return { ...booking, note: patch.note ?? booking.note };
}
== solution
type Booking = { guest: string; note?: string };
type Patch = { guest?: string; note?: string };

function apply(booking: Booking, patch: Patch): Booking {
  const next = { ...booking, ...patch };
  if ("note" in patch && patch.note === undefined) delete next.note;
  return { ...next, guest: patch.guest ?? booking.guest };
}
== tests
const b: Booking = { guest: "Ines", note: "window" };
check("a patch without a note keeps it", apply(b, { guest: "Noor" }), { guest: "Noor", note: "window" });
check("undefined clears it", apply(b, { note: undefined }).note, undefined);
check("a new note", apply(b, { note: "quiet" }).note, "quiet");
check("the old booking is untouched", b.note, "window");
== wrong
type Booking = { guest: string; note?: string };
type Patch = { guest?: string; note?: string };
function apply(booking: Booking, patch: Patch): Booking {
  return { ...booking, note: patch.note || booking.note };
}
== hint
`patch.note` reads as `undefined` in both cases. Something else has to tell them apart.
== hint
`"note" in patch` is true when the property was written, even with the value `undefined`.
== why
Reading the property can't separate the two cases, though the objects differ. JSON has no `undefined`, so over a network use `null` to mean "clear it".
@end

## Lists: tuples and readonly

An array type such as `string[]` says nothing about length. A **tuple** type fixes the length and gives each position its own type. (`push` still gets past the checker unless the tuple is `readonly`.)

```ts
const entry: [string, number] = ["Asha", 3];
entry[0].toUpperCase();   // position 0 is a string
entry[2];                 // error: there's no third position
```

`readonly` in front of a property, or `readonly string[]` for an array, forbids changes **through that name**. It's a rule for the checker only. Nothing is frozen when the program runs.

@predict ts The array is inside a readonly property.
const menu: { readonly items: string[] } = { items: ["tea"] };
menu.items.push("cake");
console.log(menu.items.length);
== options
1
2
Type error: Property 'push' does not exist on type 'readonly string[]'.
== output
2
== why
`readonly` stops you assigning a new array to `menu.items`. It's **shallow**: the array itself has the ordinary type `string[]`, so `push` is allowed. Write `readonly items: readonly string[]` to protect both.
@end

The checker lets a `string[]` go where a `readonly string[]` is wanted, since the receiver only promises to do less. The other direction is refused. So a function that only reads a list should take `readonly string[]`, and then every caller can use it.

Object properties are looser. An object with a `readonly` property may be passed where a writable one is expected, and changed there. `readonly` catches slips in the code that uses that name, and it doesn't guard the value.

`as const` after a literal asks for the narrowest reading: literal types, everything `readonly`, arrays as tuples. So `["a", 1] as const` has type `readonly ["a", 1]`.

## When the keys are data

Sometimes you don't know the property names in advance, such as stock counts by product code. An **index signature**, `{ [sku: string]: number }`, says every string key holds a number. `Record<string, number>` means the same.

That claim is generous. `stock["no-such-code"]` has type `number` and is `undefined` when the program runs, so check before you rely on it.

The same openness explains why `Object.keys(dish)` gives `string[]` and not `"name"[]`: the object may carry more keys than its type lists, as `soup` did.

@code ts Return two things
`splitName(full)` returns a pair: the first word, and everything after the first space. A name with no space has `""` as the second part. Declare the return type as a tuple so callers get two strings and can't ask for a third.
== starter
function splitName(full: string): string[] {
  return full.split(" ");
}
== solution
function splitName(full: string): [string, string] {
  const [first, ...rest] = full.split(" ");
  return [first, rest.join(" ")];
}
== tests
check("two words", splitName("Mina Okafor"), ["Mina", "Okafor"]);
check("three words", splitName("Ana de Souza"), ["Ana", "de Souza"]);
check("one word", splitName("Cher"), ["Cher", ""]);
typeIs<Equal<ReturnType<typeof splitName>, [string, string]>>();
== wrong
function splitName(full: string): [string, string] {
  const [first, second = ""] = full.split(" ");
  return [first, second];
}
== wrong
function splitName(full: string): [string, string] {
  return full.split(" ") as [string, string];
}
== hint
The return type is written `[string, string]`.
== hint
Take the first word with `const [first, ...rest] = full.split(" ")`, then join `rest` with spaces.
== why
`split` returns `string[]`, which has any length, so the checker won't accept it as a pair. Building the pair yourself makes the promise true. `as [string, string]` silences the complaint and leaves one-word names broken.
@end

## Checking without forgetting

An annotation checks a value, and from then on the checker knows only the annotation. `satisfies` checks the value against a type and **keeps** the inferred type.

@walk ts The same object, checked two ways
== code
type Colour = string | [number, number, number];
const a: Record<string, Colour> = { brand: "#0a7d5a" };
const b = { brand: "#0a7d5a" } satisfies Record<string, Colour>;
== step 2
| a = Record<string, Colour>
With the annotation, `a.brand` is a `Colour`, text or three numbers. `a.brand.toUpperCase()` is refused. And `a.brnad` is accepted, since any string is a key.
== step 3
| ask: What will the checker think b.brand is? :: string | Colour
| b = { brand: string }
The value was checked against the record, and the type stayed the one inferred from the literal. `b.brand.toUpperCase()` works, and `b.brnad` is an error.
@end

@code ts Keep what you know
This palette has one mistake, and the annotation hides it, because `alert` is a `number[]` of any length in `Loose`. Keep a check against `Colour`, use it so the checker still knows the exact names and that `brand` is text, and fix the value.
== starter
type Loose = string | number[];
type Colour = string | [number, number, number];

const palette: Record<string, Loose> = {
  brand: "#0a7d5a",
  ink: [20, 30, 40],
  muted: "#888",
  alert: [200, 40],
};

const banner = () => String(palette.brand).toUpperCase();
== solution
type Colour = string | [number, number, number];

const palette = {
  brand: "#0a7d5a",
  ink: [20, 30, 40],
  muted: "#888",
  alert: [200, 40, 40],
} satisfies Record<string, Colour>;

const banner = () => palette.brand.toUpperCase();
== tests
check("text colour", banner(), "#0A7D5A");
check("three numbers", palette.alert.length, 3);
const upper: string = palette.brand.toUpperCase();
typeIs<Equal<keyof typeof palette, "brand" | "ink" | "muted" | "alert">>();
typeIs<Equal<typeof palette.alert, [number, number, number]>>();
== wrong
type Colour = string | [number, number, number];
const palette: Record<string, any> = { brand: "#0a7d5a", ink: [20, 30, 40], muted: "#888", alert: [200, 40, 40] };
const banner = () => palette.brand.toUpperCase();
== wrong
type Colour = string | [number, number, number];
const palette: Record<"brand" | "ink" | "muted" | "alert", Colour> = { brand: "#0a7d5a", ink: [20, 30, 40], muted: "#888", alert: [200, 40, 40] };
const banner = () => String(palette.brand).toUpperCase();
== hint
Remove the annotation after `palette`. Where else can the check go?
== hint
Write `} satisfies Record<string, Colour>;` after the closing brace.
== why
With `satisfies`, the list of keys is part of the type, each value keeps its own form, and a colour with two numbers no longer passes.
@end

@ask
? So which do I use, `type` or `interface`?
Follow the codebase. With no convention, many teams use `interface` for object shapes that others extend and `type` for the rest.
? Can I forbid extra properties everywhere?
No. Object types are open, and an object may always have more than its type lists. If extras are dangerous, for instance when saving what a user sent, copy the fields you want.
? Can two types with the same shape be kept apart?
Not by giving them different names. Lesson 6 shows a trick called a brand that does it.
@end

@card What is structural typing? :: Types are compared by their properties. Names don't matter.
@card When are extra properties refused? :: When an object literal is put straight into a place with a declared type.
@card What does <code>satisfies</code> do that an annotation doesn't? :: It checks the value against the type and keeps the narrower inferred type.
@card Is <code>readonly</code> deep, and does it freeze anything? :: No and no. It stops assignment through that name, at check time only.
