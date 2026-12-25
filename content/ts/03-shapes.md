---
title: Describing shapes
goal: Choose how to describe an object, and know what the checker will let through.
min: 13
needs: ts/strictness
---
@predict ts The same object, passed two ways.
type Dish = { name: string };
const show = (d: Dish) => d.name;

const soup = { name: "Soup", price: 4 };
console.log(show(soup));
console.log(show({ name: "Bread", price: 2 }));
== options
Soup\nBread
Type error: Object literal may only specify known properties, and 'price' does not exist in type 'Dish'.
== output
Type error: Object literal may only specify known properties, and 'price' does not exist in type 'Dish'.
== why
The first call is fine: `soup` has everything a `Dish` needs, and extras don't matter. That's **structural typing**: only the shape counts, not the type's name. The second is an object written on the spot, where an extra field is usually a typo, so it gets an **excess property check**.
@end

`interface` and `type` both describe objects. An interface uses `extends` to build on another. A type alias uses `&`, and can also name unions, tuples and anything else.

```ts
interface Staff { id: string; name: string }
interface Chef extends Staff { station: string }

type Waiter = Staff & { tables: number[] };
type Person = Chef | Waiter;          // only type can name a union
```

@quiz Two declarations named `interface Settings` sit in the same file. What happens?
+ They merge into one, with the fields of both | Right. This is how libraries let you add fields to their types.
- It's an error, as with two `type Settings` | That's true for type aliases. Interfaces are the exception.
- The second replaces the first | Nothing is thrown away.

@end

## Optional is not the same as undefined

`note?: string` means the property may be left out. `note: string | undefined` means it must be written, even if the value is `undefined`. The second makes a forgetful caller say so.

@fill ts Make the compiler ask about the discount every time, while a gift note may be skipped.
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
A patch for a booking may set a new note, clear the note, or not mention it at all. In `apply`, a missing `note` keeps the old one, and `note: undefined` removes it. Give back a new object.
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
check("not mentioned keeps the note", apply(b, { guest: "Noor" }), { guest: "Noor", note: "window" });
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
`patch.note` is `undefined` in both cases. Something else has to tell them apart.
== hint
`"note" in patch` is true when the property was written, even with the value `undefined`.
== why
The type `note?: string` reads the same for both, but the object differs. Spread copies every property that was written, even an `undefined` one, and skips missing ones. JSON has no `undefined`, so over a network use `null` to mean "clear it".
@end

@predict ts The array is inside a readonly property.
const menu: { readonly items: string[] } = { items: ["tea"] };
menu.items.push("cake");
console.log(menu.items.length);
== options
2
Type error: Property 'push' does not exist on type 'readonly string[]'.
== output
2
== why
`readonly` stops you assigning `menu.items`. It's shallow, so the array itself can still change. To forbid that, write `readonly string[]`. And it's only a compile-time rule: nothing is frozen when the code runs.
@end

When the keys are data, use an index signature, `{ [sku: string]: number }`, or `Record<string, number>`. Both claim that every string has a number, so look things up with care.

## Check without forgetting

An annotation such as `: Record<string, Colour>` checks a value and then **forgets** what was in it. `satisfies` checks and keeps the precise type. `as const` keeps literal values and makes the whole thing readonly.

@code ts Keep what you know
The palette has one mistake, and the annotation hides which colour has which form. Fix the value, and keep the check against `Colour` while the checker still knows the exact names and that `brand` is text and `ink` is three numbers.
== starter
type Colour = string | [number, number, number];

const palette: Record<string, Colour> = {
  brand: "#0a7d5a",
  ink: [20, 30, 40],
  muted: "#888",
  alert: [200, 40],
};

const banner = () => palette.brand.toUpperCase();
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
check("three numbers", palette.ink.length, 3);
check("the mistake is fixed", palette.alert.length, 3);
const red: number = palette.ink[0];
typeIs<Equal<keyof typeof palette, "brand" | "ink" | "muted" | "alert">>();
const typo = () => {
  // @ts-expect-error: no such colour
  return palette.brnad;
};
== wrong
type Colour = string | [number, number, number];
const palette: Record<string, any> = {
  brand: "#0a7d5a",
  ink: [20, 30, 40],
  muted: "#888",
  alert: [200, 40, 40],
};
const banner = () => palette.brand.toUpperCase();
== hint
Remove the annotation after `palette`. Where else can the check go?
== hint
Write `} satisfies Record<string, Colour>;` after the closing brace.
== why
With the annotation, any key was accepted, so `palette.brnad` compiled. With `satisfies`, the list of keys is part of the type, and each value keeps its own form.
@end

@ask
? So which do I use, `type` or `interface`?
Follow the codebase. With no convention, many teams use `interface` for object shapes that others extend and `type` for the rest. Arguing about it costs more than either choice.
? Can I forbid extra properties everywhere?
Not in the type system. Shapes are open: an object may always have more than the type lists. If extras are dangerous, for instance when saving a request body, copy the fields you want or validate with a strict schema.
? Why does `Object.keys` give `string[]` and not the key names?
Because of that openness. The object might have more keys than its type says, so the checker can't promise which names you'll get.
@end

@card What does <code>satisfies</code> do that an annotation doesn't? :: It checks the value against the type and keeps the more precise inferred type.
@card What is structural typing? :: Values are compatible when their shapes match. Type names don't matter.
