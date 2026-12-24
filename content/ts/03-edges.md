---
title: Data from outside
goal: Check outside data once at the edge, then trust its type everywhere inside.
min: 15
needs: ts/strictness, js/errors
---
@predict ts A form sends the age as text.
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
`as Patient` is a claim, not a check. The checker believed it, and nothing looked at the data. Types are gone by the time the code runs.
@end

Anything that crosses into your program is `unknown` until proved otherwise: request bodies, API responses, files, `localStorage`, environment variables. Prove it with code.

@code ts Write a type guard
A function returning `value is Booking` is a **type guard**: when it answers `true`, the checker narrows the value. Write `isBooking` so it accepts only an object with a text `guest` and a number `seats`.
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
Use `"guest" in value`, then `typeof value.guest === "string"`.
== why
The checker trusts your `value is Booking` completely. A guard that checks too little is as dangerous as `as`, and harder to spot.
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
It proves `beds` is an array, not that it holds strings. `[1, 2]` passes. Add `v.beds.every((b) => typeof b === "string")`.
@end

An **assertion function** checks and throws instead of answering. After the call, the type is narrowed for the rest of the block.

@code ts Fail loudly on bad settings
Write `assertPort(value, name)`. It returns nothing, throws an `Error` whose message contains `name` when `value` isn't a whole number from 1 to 65535, and otherwise narrows `value` to `number`.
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
check("too high", bad(70000), "refused");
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
Run checks like this when the program starts. A missing setting should stop the server at once, not at the first request that needs it.
@end

## Let a schema write the type

Hand-written guards drift from their types. A schema library such as **Zod** is one definition that both checks data and produces the type.

@web api Refuse bad orders
`POST /orders` accepts anything. Write the schema in `schema.ts`: `item` is text with at least one character, and `qty` is a whole number above zero. Bad bodies get status 400, good ones 201 with the parsed order, without any fields you didn't list.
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
`safeParse` returns either the data or the list of problems, without throwing. `z.object` also drops fields it doesn't know, so a sneaky `paid: true` never reaches your code.
@end

## Brands: same type, different meaning

Cents and seats are both `number`, so the checker lets you mix them. A **brand** is a pretend property that makes them different types. Only your checking function hands one out.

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
check("negative amounts", refused(-1), true);
check("fractions of a cent", refused(4.5), true);
const mistake = () => {
  // @ts-expect-error: a bare number isn't an amount
  charge(500);
};
== wrong
type Cents = number & { readonly __brand: "Cents" };
function toCents(n: number): Cents { return n as Cents; }
function charge(amount: Cents): string { return `charged ${amount}`; }
== hint
`type Cents = number & { readonly __brand: "Cents" }`. The property never exists at run time.
== hint
Check first, then `return n as Cents`. This is one of the few good uses of `as`.
== why
The `as` sits in one place, right after the check. Everywhere else, having a `Cents` is proof that the check happened.
@end

@ask
? Do I need to validate data between my own server and my own page?
The server must validate everything, since anyone can send requests to it. In the page, checking your own API catches version mismatches early. Sharing one schema between both sides makes that cheap.
? Which schema library?
Zod is a common choice, and Valibot and ArkType do the same job. Many tools accept any of them through the Standard Schema interface.
? Isn't checking everything slow?
It's usually tiny beside the network or database call next to it. Check at the edge once, and don't repeat it in every function.
@end

@card What does <code>as User</code> check at run time? :: Nothing.
@card Where should outside data be validated? :: Once, where it enters. Past that point, the type can be trusted.
@card What is a branded type for? :: Keeping values apart that share a type, such as cents and seats, and proving a check happened.
