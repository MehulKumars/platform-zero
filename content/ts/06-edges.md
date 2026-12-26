---
title: Data from outside
goal: Check outside data once, where it enters, then trust its type.
min: 20
v: 2
needs: ts/strictness, js/errors
---
A clinic's sign-up form sends what was typed as text. The program expects a number for the age, and says so.

@predict ts What prints?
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
== step 3
| patient.age = "41"
`JSON.parse` builds an object from the text. The quotes around 41 make it a string.
== step 3
| patient: type = Patient
`as Patient` tells the checker what to believe. No code is produced for those two words.
== step 4
| ask: The checker thinks age is a number. What does + do with the value it really holds? :: joins it with 1 | adds 1 to 41 | throws
| out: 411
The value is text, so `+` joins. The mistake shows here, though it was made on line 3.
@end

## Check at the door

Types are removed before the program runs. So anything from a network, a file, a form or the browser's storage is unchecked unless **your code** checks it. Call it `unknown` until you've looked.

@pic Outside data passes one check
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="110" height="40" rx="8"/>
  <text x="65" y="46">network</text>
  <rect class="box" x="10" y="75" width="110" height="40" rx="8"/>
  <text x="65" y="101">files</text>
  <rect class="box" x="10" y="130" width="110" height="40" rx="8"/>
  <text x="65" y="156">forms</text>
  <path d="M126 40l50 40M126 95h50M126 150l50-40"/>
  <rect class="mark" x="180" y="55" width="100" height="80" rx="12"/>
  <text x="230" y="92">your</text>
  <text x="230" y="114">check</text>
  <path d="M286 95h36"/>
  <path class="solid" d="M322 88l12 7-12 7z"/>
  <rect class="main" x="340" y="50" width="110" height="90" rx="12"/>
  <text x="395" y="90">typed</text>
  <text x="395" y="114">code</text>
</svg>
== alt
Data from the network, files and forms goes through one check before the rest of the program uses it with a type.
@end

### A type guard takes your word

A **type guard** is a function that returns `value is T`. When it answers `true`, the checker treats the value as a `T`. It doesn't read your tests to see whether they justify that.

@anatomy ts The shape of a guard
function isText(v: unknown): v is string {}
== part v: unknown :: Anything | No claim is made yet.
== part v is string :: The promise | If it returns `true`, `v` is a `string`.
@end

@word type guard, type guards :: A function returning `value is T`, which the checker trusts when it answers `true`.

@code ts Write a type guard
Write `isBooking` so it accepts only an object with a text `guest` and a number `seats`. `"guest" in value` asks whether the property exists, and needs `value` to be a non-null object first.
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

### Lists need every item checked

`Array.isArray` proves you have a list. It says nothing about what's inside. `list.every(test)` is `true` when the test passes for each item.

@spot ts This guard lets bad data through. Which line?
== code
type Room = { number: number; beds: string[] };
function isRoom(v: unknown): v is Room {
  if (typeof v !== "object" || v === null) return false;  ~~ Rules out non-objects and null.
  if (!("number" in v) || typeof v.number !== "number") return false;  ~~ Checks presence and type.
  return "beds" in v && Array.isArray(v.beds); //!!
}
== why
It proves `beds` is an array and says nothing about what's in it, so `[1, 2]` passes. Add `v.beds.every((b) => typeof b === "string")`.
@end

## Checks that throw

An **assertion function** checks and throws instead of answering. Its return type is `asserts value is T`. After a call, the value has that type for the rest of the block.

@walk ts After the call, the type has changed
== code
function assertText(v: unknown): asserts v is string {
  if (typeof v !== "string") throw new Error("Not text");
}
const name: unknown = "Meera";
assertText(name);
console.log(name.toUpperCase());
== step 4
| name: type = unknown
Nothing may be done with it yet.
== step 5
| name: type = string
The call would have thrown for anything else, so below it `name` is a `string`.
== step 6
| out: MEERA
No `if` is needed. Run checks like this when a program starts, so a wrong setting stops it at once.
@end

@word assertion function, assertion functions :: A function that throws unless a value has a type, written `asserts value is T`.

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
A **port** number says which program on a computer a message is for, so it's a common setting. Checking it at start-up means a typo in a setting is reported at once, with its name.
@end

### Some guards write themselves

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
`x !== undefined` is true for exactly the numbers, so it's read as `x is number`. `!!x` is also false for `0`, which is a number, so `false` wouldn't mean "not a number". Line 3 gets no guard and is refused.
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

## Let a schema write the type

A guard and its type are written twice and can drift apart. A **schema** tool such as Zod takes one description and gives you both the check and the type.

```ts
const Guest = z.object({ name: z.string(), nights: z.number() });
type Guest = z.infer<typeof Guest>;   // { name: string; nights: number }
const result = Guest.safeParse(input);
```

`safeParse` doesn't throw. It returns `{ success: true, data }` or `{ success: false, error }`. `z.object` also leaves out any property you didn't list. Extra checks chain on, such as `.int()` for whole numbers and `.positive()` for above zero.

@word ~schema, schemas :: One description of a value that a program can use to check it, and to give it a type.

### A server that checks orders

A **server** is a program that waits for messages from other programs and answers them. Each message is a **request**, and each answer starts with a status code.

@flow One order, checked at the door
== between Customer | Server
== steps
1 > 2 POST /orders with JSON
2 . the schema checks the body
2 > 1 201 and the order, or 400
== note
201 means "created" and 400 means "your request was wrong".
@end

The exercise uses Express, a package for writing servers. `express.json()` turns a JSON body into `req.body`. `app.post('/orders', ...)` runs a function for each order sent to that address, and `res.status(400).json(...)` answers. `app.listen(3000)` starts it.

@web api Refuse bad orders
`POST /orders` accepts anything. Write the schema in `schema.ts`: `item` is text with at least one character, and `qty` is a whole number above zero. Bad bodies get 400, good ones 201 with the order, without fields you didn't list.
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

## Same type, different meaning

Cents and seats are both `number`, so the checker lets you mix them. A **brand** is a property that exists only in the type, and it keeps the two apart.

@pic A plain number doesn't fit
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="20" width="130" height="50" rx="10"/>
  <text class="code" x="75" y="51">500</text>
  <rect class="box" x="10" y="110" width="130" height="50" rx="10"/>
  <text class="code" x="75" y="141">toCents(500)</text>
  <rect class="main" x="310" y="60" width="140" height="60" rx="10"/>
  <text class="code" x="380" y="96">charge()</text>
  <path d="M146 45l158 35"/>
  <path d="M146 135l158-35"/>
  <rect class="bad" x="196" y="28" width="66" height="28" rx="6"/>
  <text x="229" y="48">no</text>
  <rect class="good" x="196" y="124" width="66" height="28" rx="6"/>
  <text x="229" y="144">yes</text>
</svg>
== alt
charge refuses the plain number 500 and accepts the result of toCents(500).
@end

You write it `number & { readonly __brand: "Cents" }`. A plain number has no `__brand`, so it doesn't fit. You make a `Cents` with `as`, inside the function that does the checking. The property is never really created.

@word ~brand, branded :: A made-up property in a type that keeps two kinds of number or text apart.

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

@why Why the types don't check data for you
TypeScript's design goals rule out adding work while the program runs, or carrying type information into it. So the output is ordinary JavaScript with no extra cost. The price is this gap: the checker proves your code agrees with itself, and it can't see what another computer will send.
@end

@ask
? Does `as User` validate anything?
No. It's removed with the other types. To check data, run code: a guard, an assertion function or a schema.
? Do I need to check data between my own server and my own page?
The server must check everything, since anyone can send it messages. In the page, checking your own replies catches version mismatches early, and a shared schema makes that cheap.
? Isn't checking everything slow?
It's usually tiny beside the network call next to it. Check once where data enters, and don't repeat it in every function.
@end

@card What does <code>as User</code> check at run time? :: Nothing.
@card Does the checker verify the body of a <code>value is T</code> guard? :: No. It trusts the guard, so the tests inside must be complete.
@card Which filter test narrows the list: <code>x !== undefined</code> or <code>!!x</code>? :: <code>x !== undefined</code>. Truthiness also drops 0 and "", so no guard is inferred.
@card What is a branded type for? :: Keeping values apart that share a type, such as cents and seats, and showing a check happened.
