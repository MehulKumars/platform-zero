---
title: What a type checker does
goal: Read a type error and annotate simple values.
min: 25
needs: js/collections
---
@predict ts The last line has a spelling mistake. What happens here?
const user = { name: "Meera", age: 30 };
console.log(user.name);
console.log(user.nmae);
== options
Meera\nundefined
Type error: Property 'nmae' does not exist on type '{ name: string; age: number; }'.
Meera, then an error when it reaches the last line
== output
Type error: Property 'nmae' does not exist on type '{ name: string; age: number; }'.
== why
Nothing printed, not even `Meera`. In JavaScript you'd get `Meera` and then `undefined`, and you might not notice for weeks. Here a program called the **type checker** read the whole file first, found the mistake and stopped before a single line ran.
@end

**TypeScript** is JavaScript with a way to write down what kind of value goes where. A **type** is that description, such as `number` for numbers. The checker reads your code without running it and looks for places where a value doesn't fit what the code does with it.

After checking, the types are cut out, and what runs is ordinary JavaScript.

```ts
const price: number = 40;   // what you write
const price = 40;           // what runs
```

The part after the colon, `: number`, is a **type annotation**. You're saying "`price` holds numbers", and the checker holds you to it.

@walk text From your file to a running program
== step
| row Stages: your file
You write a `.ts` file. It's JavaScript, plus annotations here and there.
== step
| row Stages: your file | check
The checker reads all of it and runs none of it. It collects every place where types don't fit, and gives each one a line number.
== step
| row Stages: your file | check | strip types
The annotations are removed. In a real project, checking and stripping can be done by separate tools, so a file with type errors can still be turned into JavaScript. The editor on this site refuses to run it.
== step
| ask: A server sends text where your types say number. Who notices while the program runs? :: nobody, unless your code checks | the type checker | JavaScript throws a type error
| row Stages: your file | check | strip types | run
The JavaScript runs. There are no types left in it, so nothing compares a value with a type now. The checker only ever knew about the code you wrote.
@end

## A type is a set of values

`number` is the set of all numbers. `string` is the set of all pieces of text. A type also decides what you may **do** with its values: a `string` has `.toUpperCase()`, and a `number` doesn't.

| Type | Its values | Note |
|---|---|---|
| `string` | `"tea"`, `""` | |
| `number` | `4`, `2.5`, `NaN` | one type for all of them |
| `boolean` | `true`, `false` | |
| `null` | `null` | deliberately nothing |
| `undefined` | `undefined` | never set |
| `number[]` | `[1, 2]`, `[]` | an array of numbers |
| `{ name: string; age: number }` | objects with those two properties | an **object type** |

Write the first five in **lower case**. `String` with a capital is a different type, which describes the wrapper objects JavaScript uses behind your back to give text its methods. You never want it in an annotation.

A `type` line gives a type a name, so you can write it once and use it again:

```ts
type Rider = { name: string; bikes: string[] };
const ravi: Rider = { name: "Ravi", bikes: ["roadster"] };
```

`null` and `undefined` count as separate types. A `number` can't quietly be `null`. To allow both, you write `number | null`, read "number or null". That `|` makes a **union**, a type with more than one kind of value in it.

@fill ts Annotate the four values.
== code
const title: [[string]] = "Night bus";
const seats: [[number]] = 42;
const stops: [[string]][] = ["Depot", "Harbour"];
const driver: string | [[null]] = null;
console.log(title, seats, stops.length, driver);
== output
Night bus 42 2 null
== why
`string[]` is an array whose items are strings. `driver` holds nothing yet and will hold a name later, so its type lists both.
@end

## The checker guesses from the value

You didn't annotate `user` in the first program, and the checker still knew it had `name` and `age`. Working out a type from a value is called **inference**.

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
A type can be a single value: `"tea"` is a type whose only member is the text `"tea"`. That's a **literal type**. `second` is a `const`, so it can never hold anything else and gets the type `"tea"`. `first` is a `let`, so the checker expects other text later and gives it `string`.
== step 1
| first = "tea" : string
`let` means the value may change. The inferred type is the wider one, `string`.
== step 2
| second = "tea" : "tea"
`const` can't be reassigned, so the narrow literal type is safe.
== step 3
| a = "tea" : "tea"
A `"tea"` goes where a `"tea"` is wanted. Fine.
== step 4
| ask: first has type string. May it go where only "tea" is allowed? :: no, some strings aren't "tea" | yes, it holds "tea" right now
The checker goes by the **type** of `first`, which is `string`. It doesn't follow the value here.
@end

Going from `"tea"` to `string` is called **widening**. It also happens to the properties of an object, even a `const` one.

@walk ts A const object still has changeable properties
== code
const drink = { name: "tea", sugar: 1 };
drink.name = "coffee";
const only: "tea" = drink.name;
== step 1
| drink = { name: string; sugar: number }
`const` stops you pointing `drink` at another object. The properties inside can still be changed, so they're widened to `string` and `number`.
== step 2
| drink.name = "coffee"
This is why. The line is ordinary JavaScript, and the type `string` allows it.
== step 3
| error = Type 'string' is not assignable to type '"tea"'.
`drink.name` has type `string`. After line 2 you can see how right the checker was to be careful.
@end

## An annotation is a promise it keeps checking

Once a variable has a type, inferred or written, **every later assignment** is checked against it.

@rule When may a value go somewhere?
"Type X is not assignable to type Y" means: a value of type X may not go where a Y is promised.

1. Find Y. It's the type of the place: the variable, property or parameter receiving the value.
2. Find X. It's the type of the value you're putting there.
3. It's allowed only if every value that X might be is also a Y.

`"tea"` fits in `string`. `string` doesn't fit in `"tea"`. `number` doesn't fit in `string`.
@end

A long message reads from the outside in. The first line says which big thing didn't fit. Each indented line goes one level deeper, and the **last line** is usually the real mistake.

```
Type '{ name: string; bike: { gears: string; }; }' is not assignable to type 'Rider'.
  The types of 'bike.gears' are incompatible between these types.
    Type 'string' is not assignable to type 'number'.
```

@spot ts The checker accepts all of this, and the last line prints 101 instead of 11. Which line makes the false promise?
== code
const saved = '{"stamps":"10"}';  ~~ The saved text is what it is. Data often arrives like this.
const stamps: number = JSON.parse(saved).stamps; //!!
const next: number = stamps + 1;  ~~ Given a real number this is right. The checker was told stamps is one.
console.log(next);  ~~ Printing is where you see the damage, not where it began.
== why
`JSON.parse` can give back anything, so the checker knows nothing about the result and accepts whatever you claim. The annotation says `number` and the value is the text `"10"`. A type never converts or checks a value while the program runs. Lessons 5 and 6 show how to close this hole.
@end

@why Why the checker is allowed to be wrong
TypeScript's published design goals ask it to catch constructs that are likely mistakes, to add no work at run time, and to leave JavaScript's behaviour as it is. They also list, as something it does **not** aim for, a type system that's provably correct in every case.

So you get a tool that finds most slips while you type and costs nothing when the program runs. The price is that there are holes, such as `JSON.parse`, where you can tell it something false and it believes you.
@end

## Where to write types

Annotating every line makes code noisy, and a written `string` on a `const` even throws away the narrower literal type. Write a type where information **enters**: function parameters, empty containers you'll fill later, and data from outside. Let the rest be inferred.

A function parameter is annotated like a variable: `function hello(name: string)`. The next lesson is all about functions.

@sort Would you write the type yourself, or let the checker infer it?
== buckets
Write it
Let it be inferred
== items
1 The `guests` parameter in `function seat(guests)` | Nothing tells the checker what callers will pass.
2 `const total = price * qty` | Both sides are known, so the result is too.
1 An empty array you'll fill later, `const queue = []` | There's no value to look at yet. Say what goes in.
2 `const city = "Pune"` | The value says it all, and more precisely than `string` would.
1 A variable declared now and filled later, `let winner` | With no value, there's nothing to infer from on that line.
2 `const count = names.length` | `length` is already known to be a number.
== why
An annotation earns its place when the checker can't work the type out, or when you want to state a promise that a later change mustn't break.
@end

@code ts Describe the order
Replace `any` in the `Order` type. `any` means "don't check", which is why nothing is caught now. An order has a text `id`, a list of `items` (each with a text `sku` and a number `qty`), a `status` that is only `"placed"`, `"shipped"` or `"delivered"`, and a text `note` that may be left out. Write `note?: string` for a property that may be missing.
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
List the fields one by one inside `{ }`.
== hint
A list of objects is written `{ sku: string; qty: number }[]`.
== hint
The three allowed words are joined with `|`, each in quotes.
== why
The tests include calls that **must not** compile. `any` lets them through, and a type that names exactly what's allowed refuses them.
@end

@code ts Four errors, one program
This market stall program has four type errors. The checker shows one at a time, so fix, run and read the next. Change the mistakes, and keep the annotations honest. `find` gives `undefined` when nothing matches, and `??` supplies a fallback for that.
== starter
type Item = { name: string; price: number };

const stock: Item[] = [
  { name: "mango", price: 30 },
  { name: "lime", price: "5" },
];

let sold: number = 0;
sold = "none";

function priceOf(name: string): number {
  const item = stock.find((i) => i.nmae === name);
  return item?.price;
}
== solution
type Item = { name: string; price: number };

const stock: Item[] = [
  { name: "mango", price: 30 },
  { name: "lime", price: 5 },
];

let sold: number = 0;
sold = 0;

function priceOf(name: string): number {
  const item = stock.find((i) => i.name === name);
  return item?.price ?? 0;
}
== tests
check("a mango", priceOf("mango"), 30);
check("a lime costs a number", priceOf("lime"), 5);
check("unknown fruit costs 0", priceOf("kiwi"), 0);
check("nothing sold yet", sold, 0);
typeIs<Equal<typeof sold, number>>();
typeIs<Equal<(typeof stock)[number]["price"], number>>();
== wrong
type Item = { name: string; price: any };
const stock: Item[] = [{ name: "mango", price: 30 }, { name: "lime", price: "5" }];
let sold: any = 0;
function priceOf(name: string): number {
  const item = stock.find((i) => i.name === name);
  return item?.price ?? 0;
}
== hint
The first two errors are values of the wrong type. Which is wrong, the value or the type? A price is a number.
== hint
`nmae` is a spelling mistake, the same kind as in the first program.
== hint
`item?.price` is `number | undefined`, and the function promises a `number`. Add `?? 0`.
== why
Three of these are slips that JavaScript would have run without complaint. The last one is different: the code was fine for fruit that exists, and the checker made you decide about fruit that doesn't.
@end

@ask
? Do types make the program slower?
No. They're removed before it runs, so there's nothing left to slow it down.
? If my code has a type error, is it broken?
Not always. The checker refuses what it can't show to be safe, so now and then correct code is refused. Usually, though, the message points at a real gap in your thinking, such as the missing fruit.
? Should I rename all my `.js` files today?
Not needed. A project can move one file at a time. Lesson 11 covers that.
@end

@card What happens to type annotations when the program runs? :: They've been removed. Nothing compares values with types at run time.
@card What does "Type X is not assignable to type Y" mean? :: A value of type X may not go where a Y is promised, because some value of X isn't a Y.
@card Why does <code>let s = "a"</code> get type <code>string</code> and <code>const s = "a"</code> get <code>"a"</code>? :: A let may be given other text later. A const can't, so the narrow literal type is safe.
@card <code>string</code> or <code>String</code> in an annotation? :: <code>string</code>. <code>String</code> describes wrapper objects, which you don't want.
