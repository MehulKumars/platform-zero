---
title: What a type checker does
goal: Read a type error and add simple types to your code.
min: 20
v: 2
needs: js/async
---
A cinema's booking page greets people by name. Somebody typed `nmae` instead of `name`, and JavaScript ran the program anyway.

@see js One typo, and no complaint
const booking = { name: "Meera", seats: 2 };
console.log("Hello " + booking.nmae);
console.log("Seats: " + booking.seats);
== output
Hello undefined
Seats: 2
@end

Meera would be greeted as `undefined`, and you might not hear of it for weeks. The same lines can be given to **TypeScript**, which is JavaScript with a way to say what kind of value goes where.

@predict ts TypeScript gets these three lines. What happens?
const booking = { name: "Meera", seats: 2 };
console.log("Hello " + booking.nmae);
console.log("Seats: " + booking.seats);
== options
Hello undefined\nSeats: 2
Type error: Property 'nmae' does not exist on type '{ name: string; seats: number; }'.
Hello Meera\nSeats: 2
== output
Type error: Property 'nmae' does not exist on type '{ name: string; seats: number; }'.
== why
Nothing was printed. The whole file was checked first, the typo was found, and not one line ran. The message names the property and describes the object it looked in.
@end

## Checked first, then run

### Two separate moments

A program called the **type checker** reads your file without running it. It looks for places where a value doesn't fit what the code does with it.

After the check, everything about types is cut out. What runs is ordinary JavaScript. The editor on this site won't run a file that fails the check, although some tools will.

@pic From your file to a running program
<svg viewBox="0 0 460 392">
  <rect class="box" x="60" y="10" width="340" height="62" rx="10"/>
  <text x="230" y="37">1. your .ts file</text>
  <text class="soft" x="230" y="59">JavaScript with types</text>
  <path d="M230 78v22"/>
  <path class="solid" d="M223 100l7 10 7-10z"/>
  <rect class="mark" x="60" y="116" width="340" height="62" rx="10"/>
  <text x="230" y="143">2. the type checker reads it</text>
  <text class="soft" x="230" y="165">nothing runs yet</text>
  <path d="M230 184v22"/>
  <path class="solid" d="M223 206l7 10 7-10z"/>
  <rect class="box" x="60" y="222" width="340" height="62" rx="10"/>
  <text x="230" y="249">3. the types are removed</text>
  <text class="soft" x="230" y="271">plain JavaScript is left</text>
  <path d="M230 290v22"/>
  <path class="solid" d="M223 312l7 10 7-10z"/>
  <rect class="main" x="60" y="328" width="340" height="54" rx="10"/>
  <text x="230" y="361">4. it runs</text>
</svg>
== alt
Four steps from top to bottom: your TypeScript file, the type checker reads it without running it, the types are removed, and the JavaScript runs.
@end

### The part you write

A **type** describes a kind of value, such as `number` for numbers. You can write one after a name, with a colon. That's called a **type annotation**.

@anatomy ts A variable with its type
const seats: number = 2;
== part seats :: Name | The variable, as in JavaScript.
== part number :: Type annotation | The colon and the type after it. This variable holds numbers.
== part 2 :: Value | What goes in. The checker compares it with the type.
@end

@word ~type, types :: A description of a kind of value and what you may do with it, such as `number` or `string`.
@word type checker :: The program that reads your code without running it and reports values that don't fit their types.
@word type annotation, annotation, annotations :: A type you write after a name, such as `: number` in `let seats: number`.

@quiz The types say a price is a number, but the data that arrives holds the text `"40"`. Who notices while the program runs?
- The type checker | It did its work before the program started, and it has never seen what arrives.
+ Nobody, unless your code looks at the value | Right. The types are gone by then. Checking data from outside is your code's job, and a later lesson shows how.
- JavaScript throws a type error | JavaScript never saw the annotation. It will use the text wherever the code says.
@end

## What a type is

### A set of values

The type `number` is every number there is. `string` is every piece of text. The type also decides what you may **do** with a value: a string has `.toUpperCase()` and a number doesn't.

@pic Three types and some of their values
<svg viewBox="0 0 460 190">
  <rect class="main" x="10" y="10" width="140" height="170" rx="14"/>
  <text class="code" x="80" y="40">number</text>
  <text class="code" x="80" y="82">4</text>
  <text class="code" x="80" y="116">2.5</text>
  <text class="code" x="80" y="150">NaN</text>
  <rect class="main" x="160" y="10" width="140" height="170" rx="14"/>
  <text class="code" x="230" y="40">string</text>
  <text class="code" x="230" y="82">"Meera"</text>
  <text class="code" x="230" y="116">"40"</text>
  <text class="code" x="230" y="150">""</text>
  <rect class="main" x="310" y="10" width="140" height="170" rx="14"/>
  <text class="code" x="380" y="40">boolean</text>
  <text class="code" x="380" y="82">true</text>
  <text class="code" x="380" y="116">false</text>
</svg>
== alt
number holds values such as 4, 2.5 and NaN. string holds text, including "40" and the empty text. boolean holds only true and false.
@end

### The ones you'll write most

| You write | It holds |
|---|---|
| `string`, `number`, `boolean` | text, numbers, `true` or `false` |
| `null`, `undefined` | that one value |
| `number[]` | an array of numbers |
| `{ name: string; seats: number }` | an object with those two properties |

Write them in lower case. `String` with a capital is a different type, and you don't want it.

### One of several, and a name for a type

A `number` can't be `null`. To allow both, write `number | null` and read it "number or `null`". The `|` makes a **union**. A `type` line gives any type a name, so you write it once:

```ts
type Booking = { name: string; seats: number };
const booking: Booking = { name: "Meera", seats: 2 };
let discount: number | null = null;
```

@word ~union, unions :: A type that allows any of several types, written with `|`, such as `number | null`.

@fill ts Fill in the four types.
== code
const film: [[string]] = "Night Bus";
const seats: [[number]] = 42;
const stops: [[string]][] = ["Depot", "Harbour"];
let coupon: string | [[null]] = null;
console.log(film, seats, stops.length, coupon);
== output
Night Bus 42 2 null
== why
`string[]` is an array of strings. `coupon` holds nothing yet and will hold a code later, so its type lists both.
@end

## The checker can work it out

You didn't annotate `booking` in the first example, and the checker still knew its properties. Working out a type from a value is called **inference**. It depends a little on how you declare the variable.

@predict ts Both variables hold "tea". Which line is refused?
let first = "tea";
const second = "tea";
const a: "tea" = second;
const b: "tea" = first;
console.log(a, b);
== options
tea tea
Type error: Type 'string' is not assignable to type '"tea"'.
Type error: Type '"tea"' is not assignable to type 'string'.
== output
Type error: Type 'string' is not assignable to type '"tea"'.
== why
A type can be one single value. `"tea"` is a type that only the text `"tea"` belongs to, a **literal type**. A `const` can't change, so `second` gets that narrow type. A `let` may hold other text later, so `first` gets `string`, and a `string` isn't always `"tea"`.
== step 1
| first: type = string
`let` means the value may change, so the checker picks the wider type.
== step 2
| second: type = "tea"
`const` can't be reassigned, so the literal type is safe.
== step 3
| a: type = "tea"
A `"tea"` goes where a `"tea"` is wanted.
== step 4
| ask: first has type string. May it go where only "tea" is allowed? :: no, some strings aren't "tea" | yes, it holds "tea" right now
The checker goes by the **type** of `first`, not by the value it happens to hold here.
@end

### Properties can still change

A `const` object is a special case. You can't point the name at another object, but you can change what's inside. So its properties get the wider types.

@walk ts A const object with changeable properties
== code
const drink = { name: "tea", sugar: 1 };
drink.name = "coffee";
const only: "tea" = drink.name;
== step 1
| drink: type = { name: string; sugar: number }
The properties are inferred as `string` and `number`, not as `"tea"` and `1`.
== step 2
| drink.name = "coffee"
This line is why. It's ordinary JavaScript, and `string` allows it.
== step 3
| ask: What does the checker say about line 3? :: a string may not go into "tea" | nothing, drink is a const
| error = Type 'string' is not assignable to type '"tea"'.
`drink.name` is a `string`. After line 2 you can see the checker was right to be careful.
@end

@word ~inference, inferred :: The checker working out a type from the value, so you don't have to write it.
@word literal type, literal types :: A type with one value in it, such as `"tea"` or `200`.

## Reading a type error

Every error of this kind says the same thing: a value of one type was put where another type is promised. A long one reads from the outside in, and each indented line goes one level deeper.

@pic One error, three levels
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="10" width="440" height="190" rx="12"/>
  <text class="start" x="28" y="40">this object is not a Rider</text>
  <rect class="box" x="40" y="58" width="396" height="126" rx="10"/>
  <text class="start" x="58" y="88">because bike.gears doesn't fit</text>
  <rect class="mark" x="70" y="106" width="352" height="62" rx="8"/>
  <text class="start" x="88" y="133">because a string is not a number</text>
  <text class="soft start" x="88" y="156">start reading here</text>
</svg>
== alt
Three boxes inside each other. The outer one says the object is not a Rider, the middle one says the property bike.gears does not fit, and the inner one gives the real cause: a string is not a number.
@end

In the checker's own words, that error looks like this. The **last line** is usually the thing to fix.

```text
Type '{ name: string; bike: { gears: string; }; }' is not assignable to type 'Rider'.
  The types of 'bike.gears' are incompatible between these types.
    Type 'string' is not assignable to type 'number'.
```

"Type X is not assignable to type Y" means: some value of type X wouldn't be a valid Y. So `"tea"` fits in `string`, and `string` doesn't fit in `"tea"`.

### When it believes something false

`JSON.parse` can give back anything at all. The checker doesn't know what, so it accepts whatever you claim about the result.

@spot ts The checker accepts all of this, and it prints 101 where 11 was wanted. Which line makes the false claim?
== code
const saved = '{"stamps":"10"}';  ~~ The saved text is what it is. Data often arrives like this.
const stamps: number = JSON.parse(saved).stamps; //!!
const next = stamps + 1;  ~~ Given a real number this is right. The checker was told stamps is one.
console.log(next);  ~~ Printing is where you see the damage, not where it began.
== why
The annotation says `number` and the value is the text `"10"`, so `+` joined instead of adding. A type never converts or checks a value while the program runs.
@end

@why Why the checker can be fooled
TypeScript's published design goals ask it to catch likely mistakes, to add no work while the program runs, and to leave JavaScript's behaviour as it is. They also name something it doesn't aim for: a type system that's provably correct in every case. So it finds most slips, costs nothing at run time, and has holes like this one.
@end

## Your turn to type

### Where to write them

Don't annotate everything. Write a type where information **enters** and the checker can't see it: a function's parameters, an empty array you'll fill later, data from outside. Let the rest be inferred.

@pic Write types at the doors
<svg viewBox="0 0 460 200">
  <rect class="mark" x="10" y="20" width="130" height="46" rx="8"/>
  <text x="75" y="49">parameters</text>
  <rect class="mark" x="10" y="77" width="130" height="46" rx="8"/>
  <text x="75" y="106">empty lists</text>
  <rect class="mark" x="10" y="134" width="130" height="46" rx="8"/>
  <text x="75" y="163">outside data</text>
  <path d="M146 43l52 40M146 100h52M146 157l52-40"/>
  <rect class="main" x="204" y="45" width="246" height="110" rx="12"/>
  <text x="327" y="96">your code</text>
  <text class="soft" x="327" y="122">types are inferred here</text>
</svg>
== alt
Parameters, empty lists and outside data lead into your code. Annotate those, and let the checker infer the types inside.
@end

@sort Would you write the type, or let the checker infer it?
== buckets
Write it
Let it be inferred
== items
1 The `guests` parameter in `function seat(guests)` | Nothing tells the checker what callers will pass.
2 `const total = price * qty`, with both known | Both sides have types, so the result does too.
1 `const queue = []`, to be filled later | There's no value to look at yet. Say what goes in.
2 `const city = "Pune"` | The value says it all, and more exactly than `string` would.
1 `let winner;`, filled in later | With no value, there's nothing to infer from on that line.
2 `const count = names.length` | The checker knows `length` is a number.
== why
An annotation earns its place when the checker can't work the type out, or when you want a later change to be refused if it breaks your promise.
@end

### Object types

An object type lists each property with its type. A `?` after a name means the property may be left out. To allow only a few exact words, join literal types with `|`.

```ts
type Ticket = {
  film: string;
  size: "adult" | "child";
  note?: string;
};
```

@code ts Describe the order
`Order` is `any` right now, which means "don't check", so wrong orders get through. An order has a text `id`, an array of `items` (each with a text `sku` and a number `qty`), a `status` that is only `"placed"`, `"shipped"` or `"delivered"`, and a text `note` that may be left out.
== starter
type Order = any;

function summary(o: Order): string {
  return `${o.id}: ${o.items.length} items, ${o.status}`;
}
== solution
type Order = {
  id: string;
  items: { sku: string; qty: number }[];
  status: "placed" | "shipped" | "delivered";
  note?: string;
};

function summary(o: Order): string {
  return `${o.id}: ${o.items.length} items, ${o.status}`;
}
== tests
check("works", summary({ id: "A1", items: [{ sku: "x", qty: 2 }], status: "shipped" }), "A1: 1 items, shipped");
// @ts-expect-error: a status nobody defined
summary({ id: "A1", items: [], status: "lost" });
// @ts-expect-error: qty must be a number
summary({ id: "A1", items: [{ sku: "x", qty: "2" }], status: "placed" });
// @ts-expect-error: id is required
summary({ items: [], status: "placed" });
summary({ id: "A2", items: [], status: "placed", note: "ring twice" });
== wrong
type Order = { id: string; items: { sku: string; qty: number }[]; status: string; note?: string };
function summary(o: Order): string { return `${o.id}: ${o.items.length} items, ${o.status}`; }
== wrong
type Order = { id: string; items: { sku: string; qty: number }[]; status: "placed" | "shipped" | "delivered"; note: string };
function summary(o: Order): string { return `${o.id}: ${o.items.length} items, ${o.status}`; }
== hint
List the properties one by one inside `{ }`.
== hint
An array of objects is written `{ sku: string; qty: number }[]`.
== hint
The three allowed words are joined with `|`, each in quotes.
== why
The tests include calls that **must not** compile, meaning the checker has to refuse them. `any` lets them through, and a type that names exactly what's allowed doesn't.
@end

@ask
? Do types make the program slower?
No. They're removed before it runs, so there's nothing left to slow it down.
? If my code has a type error, is it broken?
Not always. The checker refuses what it can't show to be safe, so now and then correct code is refused. Usually, though, the message points at a real gap.
? What does TypeScript add that tests don't?
It checks every line, including the ones no test runs, while you type. It can't check what the values will be, so you still need both.
@end

@card What happens to type annotations when the program runs? :: They've been removed. Nothing compares values with types at run time.
@card What does "Type X is not assignable to type Y" mean? :: A value of type X may not go where a Y is promised, because some value of X isn't a Y.
@card Why does <code>let s = "a"</code> get type <code>string</code> and <code>const s = "a"</code> get <code>"a"</code>? :: A let may be given other text later. A const can't, so the narrow literal type is safe.
@card Where should you write type annotations? :: Where information enters and can't be inferred: parameters, empty lists, outside data.
