---
title: Data from outside
goal: Check outside data once, where it enters, then trust its type.
min: 30
needs: ts/strictness, js/errors
---
@predict ts A form sends the age as text. What prints?
type Patient = { age: number };
const body = '{"age":"41"}';
const patient = JSON.parse(body) as Patient;
console.log(patient.age + 1);
== options
42
411
Type error: Type 'string' is not assignable to type 'number'.
== output
411
== why
`as Patient` is a claim. The checker believed it, and nothing looked at the data.
@end

@walk ts Where the claim goes wrong
== code
type Patient = { age: number };
const body = '{"age":"41"}';
const patient = JSON.parse(body) as Patient;
console.log(patient.age + 1);
== step 3
| patient.age = "41"
`JSON.parse` builds an object from the text. The quotes around 41 make it a string.
== step 3
| patient: type = Patient
`as Patient` gives the checker a type for it. No code is produced for these two words.
== step 4
| ask: The checker thinks age is a number. What does + do with the value it really holds? :: joins it with 1 | adds 1 to 41 | throws
| out: 411
The value is text, so `+` joins. The mistake surfaces here, though it was made on line 3.
@end

Types are removed before the program runs. So anything that comes from a network, a file, a form or saved browser storage is unchecked unless **your code** checks it. Call it `unknown` until you've looked.

@why Why the types don't check it for you
TypeScript's design goals rule out adding work at run time or carrying type information into the running program. That keeps the output as ordinary JavaScript with no extra cost.

The price is this gap. The checker proves that your code agrees with itself, and it can't see what another computer will send.
@end

## A guard is only as good as its code

A **type guard** is a function returning `value is T`. When it answers `true`, the checker narrows the value to `T`. It doesn't read your tests to see whether they justify that. It takes your word.

@code ts Write a type guard
Write `isBooking` so it accepts only an object with a text `guest` and a number `seats`. `"guest" in value` asks whether the property exists, and it needs `value` to be a non-null object first.
== starter
type Booking = { guest: string; seats: number };

function isBooking(value: unknown): value is Booking {
  return typeof value === "object";
}
== solution
type Booking = { guest: string; seats: number };

function isBooking(value: unknown): value is Booking {
  return (
    typeof value === "object" &&
    value !== null &&
    "guest" in value &&
    typeof value.guest === "string" &&
    "seats" in value &&
    typeof value.seats === "number"
  );
}
== tests
check("a good one", isBooking({ guest: "Ines", seats: 2 }), true);
check("null is an object too", isBooking(null), false);
check("seats as text", isBooking({ guest: "Ines", seats: "2" }), false);
check("guest missing", isBooking({ seats: 2 }), false);
check("plain text", isBooking("Ines"), false);
const use = (x: unknown): number => (isBooking(x) ? x.seats : 0);
== wrong
type Booking = { guest: string; seats: number };
function isBooking(value: unknown): value is Booking {
  return !!value && typeof value === "object" && "guest" in value && "seats" in value;
}
== hint
`typeof null` is `"object"`, so rule out `null` as well.
== hint
Write `"guest" in value`, then `typeof value.guest === "string"`.
== why
A guard that checks too little is as dangerous as `as`, and harder to spot, because it looks like a check.
@end

@spot ts This guard lets bad data through. Which line?
== code
type Room = { number: number; beds: string[] };
function isRoom(v: unknown): v is Room {
  if (typeof v !== "object" || v === null) return false;  ~~ Rules out non-objects and null.
  if (!("number" in v) || typeof v.number !== "number") return false;  ~~ Checks presence and type.
  return "beds" in v && Array.isArray(v.beds); //!!
}
== why
It proves `beds` is an array and says nothing about what's in it, so `[1, 2]` passes. An array needs its items checked one by one, with `v.beds.every(...)`.
@end

`every` returns `true` when the test passes for each item. For a list of objects, run a guard on each element, and a list inside an element needs its own loop.

@code ts Check the whole order list
`isOrderList(value)` must accept only an array where every item is an object with a number `id` and `tags` that is an array of strings.
== starter
type Order = { id: number; tags: string[] };

function isOrderList(value: unknown): value is Order[] {
  return Array.isArray(value);
}
== solution
type Order = { id: number; tags: string[] };

function isOrder(v: unknown): v is Order {
  return (
    typeof v === "object" && v !== null &&
    "id" in v && typeof v.id === "number" &&
    "tags" in v && Array.isArray(v.tags) &&
    v.tags.every((t) => typeof t === "string")
  );
}

function isOrderList(value: unknown): value is Order[] {
  return Array.isArray(value) && value.every(isOrder);
}
== tests
check("a good list", isOrderList([{ id: 1, tags: ["rush"] }, { id: 2, tags: [] }]), true);
check("an empty list", isOrderList([]), true);
check("not a list", isOrderList({ id: 1, tags: [] }), false);
check("a bad second item", isOrderList([{ id: 1, tags: [] }, { id: "2", tags: [] }]), false);
check("a number among the tags", isOrderList([{ id: 1, tags: ["a", 3] }]), false);
check("null inside", isOrderList([null]), false);
== wrong
type Order = { id: number; tags: string[] };
function isOrderList(value: unknown): value is Order[] {
  return Array.isArray(value) && value.every((v) => typeof v === "object" && v !== null && "id" in v && typeof v.id === "number" && "tags" in v && Array.isArray(v.tags));
}
== hint
First write `isOrder` for one item.
== hint
Then `Array.isArray(value) && value.every(isOrder)`.
== why
Every level of nesting needs its own check. This is why hand-written guards get long, and why schema libraries exist.
@end

## Predicates the checker writes itself

Since TypeScript 5.5, a short function can get a `value is T` type without you writing it, when the checker can prove that `true` and `false` split the types exactly.

@predict ts Two filters. Which line is refused?
const raw = [3, undefined, 0];
const defined: number[] = raw.filter((x) => x !== undefined);
const truthy: number[] = raw.filter((x) => !!x);
console.log(defined, truthy);
== options
[ 3, 0 ] [ 3 ]
Type error: Type '(number | undefined)[]' is not assignable to type 'number[]'.
== output
Type error: Type '(number | undefined)[]' is not assignable to type 'number[]'.
== why
`x !== undefined` is true for exactly the numbers, so it's inferred as `x is number`, and line 2 is fine. `!!x` is also false for `0`, which is a number, so `false` wouldn't mean "not a number". No predicate is inferred, and line 3 is refused.
== step 1
| raw: type = (number | undefined)[]
The list mixes numbers and `undefined`.
== step 2
| defined: type = number[]
The test is exact, so `filter` returns a narrower list.
== step 3
| error = (number | undefined)[] is not number[]
A truthiness test tells the checker too little.
@end

## Assertion functions

An **assertion function** checks and throws instead of answering. Its return type is `asserts value is T`. After a call, the value is narrowed for the rest of the block.

@code ts Fail loudly on bad settings
Write `assertPort(value, name)`. It throws an `Error` whose message contains `name` unless `value` is a whole number from 1 to 65535, and otherwise narrows `value` to `number`.
== starter
function assertPort(value: unknown, name: string): void {
}
== solution
function assertPort(value: unknown, name: string): asserts value is number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`${name} must be a port number`);
  }
}
== tests
const good: unknown = 3000;
assertPort(good, "PORT");
const next: number = good + 1;
check("a good port passes", next, 3001);
const bad = (v: unknown) => { try { assertPort(v, "PORT"); return "passed"; } catch (e) { return String((e as Error).message).includes("PORT") ? "refused" : "unnamed"; } };
check("text is refused", bad("3000"), "refused");
check("zero is refused", bad(0), "refused");
check("too high is refused", bad(70000), "refused");
check("fractions are refused", bad(1.5), "refused");
== wrong
function assertPort(value: unknown, name: string): asserts value is number {
  if (typeof value !== "number") throw new Error(`${name} must be a port number`);
}
== hint
The return type is `asserts value is number`.
== hint
`Number.isInteger` rules out fractions and `NaN`. Then check the range.
== why
Run checks like this when a program starts, so a wrong setting stops it at once.
@end

## Let a schema write the type

A guard and its type are written twice and can drift apart. A schema library such as **Zod** takes one description and gives you both the check and the type.

```ts
const Guest = z.object({ name: z.string(), nights: z.number() });
type Guest = z.infer<typeof Guest>;      // { name: string; nights: number }
const result = Guest.safeParse(input);
```

`safeParse` doesn't throw. It returns `{ success: true, data }` or `{ success: false, error }`. `z.object` also leaves out any property you didn't list.

The exercise below is a tiny web server using **Express**. `express()` creates the server, `app.use(express.json())` turns a JSON request body into `req.body`, `app.post('/orders', ...)` runs a function for each order sent to that address, `res.status(400).json(...)` answers with a code and some JSON, and `app.listen(3000)` starts it. Code 201 means "created" and 400 means "your request was wrong".

@web api Refuse bad orders
`POST /orders` accepts anything. Write the schema in `schema.ts`: `item` is text with at least one character, and `qty` is a whole number above zero. Bad bodies get 400, good ones 201 with the parsed order, without fields you didn't list.
== file schema.ts
import { z } from 'zod';

export const Order = z.object({
  item: z.any(),
  qty: z.any(),
});

export type Order = z.infer<typeof Order>;
== lock server.js
import express from 'express';
import { Order } from './schema.ts';

const app = express();
app.use(express.json());

app.post('/orders', (req, res) => {
  const result = Order.safeParse(req.body);
  if (!result.success) return res.status(400).json({ problems: result.error.issues });
  res.status(201).json(result.data);
});

app.listen(3000);
== solve schema.ts
import { z } from 'zod';

export const Order = z.object({
  item: z.string().min(1),
  qty: z.number().int().positive(),
});

export type Order = z.infer<typeof Order>;
== wrong schema.ts | checking the types but not the values
import { z } from 'zod';

export const Order = z.object({
  item: z.string(),
  qty: z.number(),
});

export type Order = z.infer<typeof Order>;
== tests
test('a good order is accepted', async () => {
  const r = await api.post('/orders', { item: 'Soup', qty: 2 });
  expect(r.status).toBe(201);
  expect(r.data).toEqual({ item: 'Soup', qty: 2 });
});
test('a quantity sent as text is refused', async () => {
  expect((await api.post('/orders', { item: 'Soup', qty: '2' })).status).toBe(400);
});
test('zero and fractions are refused', async () => {
  expect((await api.post('/orders', { item: 'Soup', qty: 0 })).status).toBe(400);
  expect((await api.post('/orders', { item: 'Soup', qty: 1.5 })).status).toBe(400);
});
test('an empty item is refused', async () => {
  expect((await api.post('/orders', { item: '', qty: 1 })).status).toBe(400);
});
test('extra fields are dropped', async () => {
  const r = await api.post('/orders', { item: 'Soup', qty: 1, paid: true });
  expect(r.data).toEqual({ item: 'Soup', qty: 1 });
});
== hint
`z.string().min(1)` refuses empty text.
== hint
For the quantity, chain `.int()` and `.positive()` onto `z.number()`.
== why
A wrong type isn't the only bad input. `-3` is a fine `number` and a useless quantity, so the schema states the limits too.
@end

## Brands: same type, different meaning

Cents and seats are both `number`, so the checker lets you mix them. A **brand** is a property that exists only in the type, and it makes the two different. You write `number & { readonly __brand: "Cents" }`. A plain number has no such property, so it doesn't fit, and you make a `Cents` with an `as` inside your checking function. The property is never created.

@code ts Only real amounts
Make `Cents` a branded number. `toCents(n)` returns one for whole numbers of zero or more, and throws otherwise. `charge` must refuse a plain number.
== starter
type Cents = number;

function toCents(n: number): Cents {
  return n;
}

function charge(amount: Cents): string {
  return `charged ${amount}`;
}
== solution
type Cents = number & { readonly __brand: "Cents" };

function toCents(n: number): Cents {
  if (!Number.isInteger(n) || n < 0) throw new Error("Not an amount");
  return n as Cents;
}

function charge(amount: Cents): string {
  return `charged ${amount}`;
}
== tests
check("works through toCents", charge(toCents(450)), "charged 450");
const refused = (n: number) => { try { toCents(n); return false; } catch { return true; } };
check("negative amounts are refused", refused(-1), true);
check("fractions of a cent are refused", refused(4.5), true);
const mistake = () => {
  // @ts-expect-error: a bare number isn't an amount
  charge(500);
};
== wrong
type Cents = number & { readonly __brand: "Cents" };
function toCents(n: number): Cents { return n as Cents; }
function charge(amount: Cents): string { return `charged ${amount}`; }
== hint
`type Cents = number & { readonly __brand: "Cents" }`.
== hint
Check first, then `return n as Cents`. This is one of the few good uses of `as`.
== why
The `as` sits in one place, right after the check. Everywhere else, holding a `Cents` shows that the check happened.
@end

@ask
? Do I need to validate data between my own server and my own page?
The server must validate everything, since anyone can send it requests. In the page, checking your own API catches version mismatches early, and one shared schema makes that cheap.
? Which schema library?
Zod is a common choice, and Valibot and ArkType do the same job.
? Isn't checking everything slow?
It's usually tiny beside the network or database call next to it. Check once at the edge and don't repeat it in every function.
@end

@card What does <code>as User</code> check at run time? :: Nothing.
@card Does the checker verify the body of a <code>value is T</code> guard? :: No. It trusts the guard, so the tests inside must be complete.
@card Which filter test narrows the list: <code>x !== undefined</code> or <code>!!x</code>? :: <code>x !== undefined</code>. Truthiness also drops 0 and "", so no predicate is inferred.
@card What is a branded type for? :: Keeping values apart that share a type, such as cents and seats, and showing a check happened.
