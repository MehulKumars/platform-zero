---
title: Describing shapes
goal: Describe objects and arrays, and know what the checker lets through.
min: 20
v: 2
needs: ts/function-types
---
A food delivery app has a function that shows a dish's name. The same function is called twice, with two objects that look much alike.

@predict ts What happens?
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
The error points at the last line only. `soup` has a `price` too, and it went through. Both objects fit a `Dish`, and the second was refused for an extra reason.
== step 4
| soup: type = { name: string; price: number }
The inferred type has two properties.
== step 5
| ask: Does soup have everything a Dish needs? :: yes, a text name | no, it has too much
| fits = yes
A `Dish` needs a `name` that's a `string`. `soup` has one, and more properties do no harm.
== step 6
| error = 'price' does not exist in type 'Dish'
An object written right in the call gets one more check.
@end

## Shapes decide, names don't

Types of objects are compared by what's in them. An object fits `Dish` if it has every property a `Dish` has, with a fitting type. This is **structural typing**.

@pic soup fits Dish
<svg viewBox="0 0 460 190">
  <text x="105" y="28">Dish asks for</text>
  <rect class="dash" x="10" y="40" width="190" height="140" rx="12"/>
  <rect class="main" x="24" y="56" width="162" height="46" rx="8"/>
  <text class="code" x="105" y="85">name: string</text>
  <text x="355" y="28">soup has</text>
  <rect class="box" x="260" y="40" width="190" height="140" rx="12"/>
  <rect class="good" x="274" y="56" width="162" height="46" rx="8"/>
  <text class="code" x="355" y="85">name: "Soup"</text>
  <rect class="box" x="274" y="116" width="162" height="46" rx="8"/>
  <text class="code" x="355" y="145">price: 4</text>
  <path d="M260 79h-62"/>
  <path class="solid" d="M198 72l-12 7 12 7z"/>
</svg>
== alt
Dish asks for one property, name. soup has name and also price. name matches, and the extra price does no harm.
@end

### One extra check for literals

An **object literal** is an object written out with `{ }`. Put one straight into a place with a declared type, and it may not have properties the type doesn't list. This is the **excess property check**.

Once the object is stored in a variable, as `soup` was, the check no longer applies. A literal written on the spot is seen by nobody else, so an unknown property in it is most likely a typo, such as `colour` for `color`.

@word structural typing :: Comparing types by their properties, so any object with the right ones fits.
@word excess property check, excess property checks :: The extra refusal of unknown properties in an object literal put straight into a typed place.

@quiz `const tea = { name: "Tea", hot: true };` Which calls does the checker accept? Choose all.
+ `show(tea)` | `tea` is a variable, and it has a `name`.
+ `show({ name: "Tea" })` | A literal with exactly the listed property.
- `show({ name: "Tea", hot: true })` | A literal in the call may not have the unlisted `hot`.
- `show({ title: "Tea" })` | The required `name` is missing.
@end

## Two ways to name a shape

Both `interface` and `type` can describe an object. An `interface` builds on another with `extends`. A `type` joins types with `&`, meaning the value must be both at once. That's an **intersection**.

```ts
interface Staff { id: string; name: string }
interface Chef extends Staff { station: string }

type Waiter = Staff & { tables: number[] };
type Person = Chef | Waiter;   // only type can name a union
```

@pic A Chef is a Staff with one thing more
<svg viewBox="0 0 460 200">
  <rect class="main" x="10" y="10" width="440" height="180" rx="12"/>
  <text x="230" y="38">Chef</text>
  <rect class="box" x="30" y="56" width="250" height="112" rx="10"/>
  <text x="155" y="84">Staff</text>
  <text class="code" x="155" y="118">id: string</text>
  <text class="code" x="155" y="148">name: string</text>
  <rect class="mark" x="296" y="56" width="138" height="112" rx="10"/>
  <text class="soft" x="365" y="108">added:</text>
  <text class="code" x="365" y="136">station</text>
</svg>
== alt
The Chef shape contains everything in the Staff shape, id and name, and adds station.
@end

A second difference: two `interface` lines with the **same name** merge into one with the fields of both. Two `type` lines with one name are an error.

### When the two sides disagree

`extends` with a clashing property is refused on that line. `A & B` is accepted, and the property must be both types at once.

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
The `&` line raised no complaint. No value is both a `string` and a `number`, so `id` got the type `never`, which has no values. You find out only when you try to build one.
@end

@word ~intersection, intersections :: A type written with `&`, whose values have to fit both sides at once.

## Optional and read-only

`note?: string` means the property may be left out. `note: string | undefined` means it must be written, even if the value is `undefined`, so a caller can't forget it.

@fill ts Callers must always mention the discount, and may skip the gift note.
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

### readonly stops at the first level

`readonly` in front of a property forbids assigning to it through that name. It's a rule for the checker only, and nothing is frozen when the program runs.

@pic What a readonly property protects
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="35" width="210" height="80" rx="12"/>
  <text x="115" y="62">menu</text>
  <rect class="good" x="30" y="74" width="170" height="30" rx="6"/>
  <text class="code" x="115" y="94">readonly items</text>
  <path d="M206 89h70"/>
  <path class="solid" d="M276 82l12 7-12 7z"/>
  <rect class="bad" x="294" y="60" width="156" height="58" rx="10"/>
  <text class="code" x="372" y="94">["tea"]</text>
  <text class="soft" x="372" y="40">still changeable</text>
  <text class="soft" x="115" y="140">can't be replaced</text>
</svg>
== alt
The property items can't be pointed at a different array, but the array it points at can still be changed.
@end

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
You can't assign a new array to `menu.items`. The array itself has the ordinary type `string[]`, so `push` is allowed. Write `readonly items: readonly string[]` to protect both.
@end

A function that only reads a list should take `readonly string[]`. Every caller can pass its array, since the function promises to do less. A `readonly` array can't go where a changeable `string[]` is wanted.

## Pairs, and keys from data

A `string[]` says nothing about length. A **tuple** type fixes the length and gives each position its own type.

@anatomy ts A tuple
const entry: [string, number] = ["Asha", 3];
== part string :: Position 0 | Always text.
== part number :: Position 1 | Always a number.
== part ["Asha", 3] :: Two values | No more and no fewer.
@end

Reading `entry[2]` is an error. After a literal, `as const` asks for the narrowest reading: `["a", 1] as const` is a `readonly` tuple of those two exact values.

### When the keys are data

Sometimes the property names aren't known in advance, such as stock counts by product code. `Record<string, number>` says every text key holds a number. You may also see it as `{ [sku: string]: number }`, an **index signature**.

That claim is generous. `stock["no-such-code"]` is typed `number` and is `undefined` when it runs.

For the same reason `Object.keys(dish)` gives `string[]` and not the listed names: an object may carry more keys than its type says.

@word tuple, tuples :: An array type with a fixed length and a type for each position, such as `[string, number]`.
@word index signature, index signatures :: A type for all keys at once, written `{ [key: string]: number }`.

@code ts Return two things
`splitName(full)` returns a pair: the first word, and everything after the first space. A name with no space has `""` as the second part. Declare the return type as a tuple.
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
`split` returns `string[]`, which has any length, so it isn't accepted as a pair. Building the pair yourself makes the promise true. `as [string, string]` silences the checker and leaves one-word names broken.
@end

## Check a value and keep its type

An annotation checks a value, and from then on the checker knows only the annotation. The word `satisfies` checks a value against a type and **keeps** what was inferred.

@walk ts The same object, checked two ways
== code
type Colour = string | [number, number, number];
const a: Record<string, Colour> = { brand: "#0a7d5a" };
const b = { brand: "#0a7d5a" } satisfies Record<string, Colour>;
== step 2
| a: type = Record<string, Colour>
`a.brand` is a `Colour`, so `a.brand.toUpperCase()` is refused. And the typo `a.brnad` is accepted, since any text is a key.
== step 3
| ask: What type does the checker give b.brand? :: string | Colour
| b: type = { brand: string }
The value was checked, and the inferred type stayed. `b.brand.toUpperCase()` works, and `b.brnad` is an error.
@end

@code ts Keep what you know
This palette has one wrong colour, and the annotation hides it, because `Loose` allows a list of any length. Check it against `Colour` instead, so the checker keeps the exact names and knows `brand` is text. Then fix the value.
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

@deep readonly properties can still be changed from elsewhere
An object with a `readonly` property may be passed where a writable one is expected, and changed there. `readonly` catches slips in the code that uses that name, and it doesn't guard the value.
@end

@ask
? Should I use `type` or `interface`?
Follow the codebase. With no convention, many teams use `interface` for object shapes that others extend and `type` for the rest.
? Can I forbid extra properties everywhere?
No. An object may always have more than its type lists. If extras are dangerous, for instance when saving what a user sent, copy the fields you want.
? Can two types with the same shape be kept apart?
Not by giving them different names. A later lesson shows a technique called a brand that does it.
@end

@card What is structural typing? :: Types are compared by their properties. Names don't matter.
@card When are extra properties refused? :: When an object literal is put straight into a place with a declared type.
@card What does <code>satisfies</code> do that an annotation doesn't? :: It checks the value against the type and keeps the narrower inferred type.
@card Is <code>readonly</code> deep, and does it freeze anything? :: No and no. It stops assignment through that name, at check time only.
