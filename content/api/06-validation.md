---
title: Never trust input
goal: Turn unknown input into a value you can rely on, or into a refusal that helps.
min: 30
needs: api/api-design
---
A hotel's booking form has a required date, a guest field limited to 1 to 8, and a button that stays disabled until everything is filled in. The server saves whatever arrives. Is that all right?

@quiz Who can send a booking with 900 guests?
- Nobody, the form stops it | It stops people who use the form. Nothing obliges a caller to use it.
+ Anyone who can send an HTTP request | Right. A script or a command line talks to your server directly. Checks in the page are help for people, not protection.
- Only someone who has hacked the server | No break-in needed. The address is public.

@end

Everything that comes from outside your program is **input**: the body, the query, the path parameters, headers, cookies and uploaded files. Replies from other companies' services are input too. None of it has a type you can rely on until you've checked it.

## Check once, at the edge

@rule The order of checks
1. **Size.** Refuse a body that's too big before parsing it (`413`).
2. **Content type.** Is it the format you read (`415`)?
3. **Parse.** Is it valid JSON at all (`400`)?
4. **Shape.** Are the right fields there, with the right types?
5. **Ranges.** Lengths, minimums, maximums, allowed values.
6. **Across fields.** Does the end come after the start?
7. **Business rules.** Is the room free? These need your data, so they come last and often answer `409`.

Name what is **allowed**, and refuse everything else. A list of forbidden things always misses one.
@end

Writing steps 4 to 6 by hand gets long. A **schema** describes the shape once, and a library tests values against it. This platform uses **zod**.

@demo api What a schema reports
Send `{"name": " Ada ", "guests": 2}`, then break it in different ways and read the reply.
== file server.js
import express from 'express';
import { z } from 'zod';

const Booking = z.object({
  name: z.string().trim().min(1),
  guests: z.number().int().min(1).max(8),
});

const app = express();
app.use(express.json());

app.post('/bookings', (req, res) => {
  const result = Booking.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: z.flattenError(result.error) });
  }
  res.status(201).json(result.data);
});

app.listen(3000);
== tests
test('good input is cleaned, bad input is explained per field', async () => {
  const good = await api.post('/bookings', { name: ' Ada ', guests: 2, vip: true });
  expect(good.data).toEqual({ name: 'Ada', guests: 2 });
  const bad = await api.post('/bookings', { name: '', guests: 900 });
  expect(bad.status).toBe(400);
  expect(Object.keys(bad.data.errors.fieldErrors)).toEqual(['name', 'guests']);
});
== why
`safeParse` returns a result instead of throwing. `result.data` is the cleaned value: the name is trimmed, and the unknown `vip` field is gone. Use that, not `req.body`.
@end

## What a schema can say

| Written | Accepts |
|---|---|
| `z.object({...})` | an object. Unknown keys are **stripped**, meaning left out of the result |
| `z.strictObject({...})` | an object with no unknown keys at all |
| `z.string().optional()` | a string, or nothing (`undefined`) |
| `z.string().nullable()` | a string, or `null` |
| `z.string().default('en')` | a string, and `'en'` when the value is `undefined` |
| `z.enum(['s', 'm', 'l'])` | exactly one of these |
| `.refine(test, { message })` | your own rule, checked after the shape is right |

`parse` returns the value or throws. `safeParse` returns `{ success, data }` or `{ success, error }`, which suits a handler, since bad input is expected.

@walk js One bad booking, check by check
== code
const Stay = z.strictObject({
  name: z.string().trim().min(1),
  guests: z.number().int().min(1).max(8),
  nights: z.number().int().min(1),
});
Stay.safeParse({ name: '  ', guests: '2', pet: 'cat' });
== step 6
| input = { name: '  ', guests: '2', pet: 'cat' }
The body has been parsed from JSON. Its size and content type were fine.
== step 2
| errors.name = too small
The name is a string. `trim` cuts the spaces, leaving `''`, which is shorter than 1.
== step 3
| errors.guests = expected number
| ask: What happens with guests, which is the text "2"? :: It is refused | It becomes the number 2 | It is left out
Zod doesn't convert unless you ask. `'2'` is a string, and the range checks aren't even tried.
== step 4
| errors.nights = expected number
`nights` is missing, so its value is `undefined`. All problems are collected, not only the first.
== step 1
| errors.form = unrecognized key "pet"
| result.success = false
A strict object also refuses `pet`. That problem belongs to no expected field, so `z.flattenError` puts it in `formErrors`, and the others in `fieldErrors`.
@end

## Traps that pass a quick check

@predict js A guest count arrives from a query string. What does this print?
console.log(Number(""));
console.log(Number("2 rooms"));
console.log(NaN > 8);
== options
NaN\n2\ntrue
0\nNaN\nfalse
0\n2\nfalse
== output
0
NaN
false
== why
Empty text becomes 0, and `>`, `<` and `===` are all false for `NaN`, so a test like `if (guests > 8) reject()` lets it through. State what is allowed, not only what isn't.
@end

@predict js And these two, a date and a price?
console.log(new Date("2026-02-30").toISOString().slice(0, 10));
console.log(1.15 * 100);
== options
Invalid Date\n115
2026-03-02\n114.99999999999999
2026-02-30\n115
== output
2026-03-02
114.99999999999999
== why
JavaScript can roll an impossible date into the next month, and most decimals can't be stored exactly. Check dates with `z.iso.date()`. Keep money as a whole number of the smallest unit, such as cents, next to its currency.
@end

## Converting on purpose

Everything in a query string is text, so a schema has to convert. `z.coerce.number()` runs `Number()` first and then checks. Coercion uses JavaScript's conversion rules, surprises included.

@predict js These are the conversions behind z.coerce. What does this print?
console.log(Boolean("false"));
console.log(Number(null), Number("  "), Number(true));
console.log(String(undefined));
== options
false\nNaN NaN NaN\n
true\n0 0 1\nundefined
true\nNaN 0 1\n
== output
true
0 0 1
undefined
== why
Any non-empty text is truthy, so `z.coerce.boolean()` turns `"false"` into `true`. For words like that, use `z.stringbool()`. `null` and blank text become 0, so set a minimum after coercing. A missing value becomes the word "undefined" under `z.coerce.string()`, which then passes as a string.
@end

@web api Pages of products
`GET /products?page=2&limit=5` returns `{page, limit, items}`. `page` is a whole number from 1 (default 1). `limit` is from 1 to 50 (default 10). Anything else gets `400`.
== file server.js
import express from 'express';
import { z } from 'zod';

const products = Array.from({ length: 120 }, (_, i) => `product ${i + 1}`);
const app = express();

app.get('/products', (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  res.json({ page, limit, items: products.slice((page - 1) * limit, page * limit) });
});

app.listen(3000);
== solve server.js
import express from 'express';
import { z } from 'zod';

const Query = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const products = Array.from({ length: 120 }, (_, i) => `product ${i + 1}`);
const app = express();

app.get('/products', (req, res) => {
  const result = Query.safeParse(req.query);
  if (!result.success) return res.status(400).json({ fields: z.flattenError(result.error).fieldErrors });
  const { page, limit } = result.data;
  res.json({ page, limit, items: products.slice((page - 1) * limit, page * limit) });
});

app.listen(3000);
== wrong server.js | converting the text but setting no upper limit
import express from 'express';
import { z } from 'zod';

const Query = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
});

const products = Array.from({ length: 120 }, (_, i) => `product ${i + 1}`);
const app = express();

app.get('/products', (req, res) => {
  const result = Query.safeParse(req.query);
  if (!result.success) return res.status(400).json({});
  const { page, limit } = result.data;
  res.json({ page, limit, items: products.slice((page - 1) * limit, page * limit) });
});

app.listen(3000);
== tests
test('defaults are page 1 with 10 items', async () => {
  const r = await api.get('/products');
  expect(r.data).toMatchObject({ page: 1, limit: 10 });
  expect(r.data.items).toHaveLength(10);
});
test('page 2 with limit 5 starts at product 6', async () => {
  expect((await api.get('/products?page=2&limit=5')).data.items[0]).toBe('product 6');
});
test('empty, zero, negative, fractional, word and oversized values get 400', async () => {
  for (const q of ['page=', 'page=0', 'page=-1', 'limit=2.5', 'limit=ten', 'limit=100000']) {
    expect((await api.get('/products?' + q)).status, q + ' should be refused').toBe(400);
  }
});
== hint
Describe both with `z.coerce.number().int().min(1)`, add `.max(50)` to the limit, and give each a `.default(...)`.
== hint
Run `safeParse(req.query)` and use `result.data` from then on.
== why
Without a maximum, one request can ask for the whole table. A limit is part of the check, the same as the type.
@end

## Values the caller never chooses

Some values are valid and still must not come from outside.

@spot js A shop's checkout. Which line lets a customer name their own price?
== code
const Order = z.object({
  productId: z.number().int().positive(),  ~~ Which product is the customer's choice.
  qty: z.number().int().min(1).max(20),  ~~ Bounded on both sides. Good.
  cents: z.number().int().positive(), //!!
});
const order = Order.parse(req.body);
const product = await findProduct(order.productId);  ~~ Looking the product up on the server is what you want.
== why
The value is a valid number, and it's still wrong. Take the price, the user's id and their role from your own database and session.
@end

The same danger hides in `{ ...req.body }`. Copying the whole body into a record copies `role`, `ownerId` or `price` if the caller adds them. Build the record from the fields your schema returns, plus the ones your server decides.

@quiz A schema accepts `name` as any string of 1 to 60 characters. Which of these are still true? Choose all.
+ The name can hold `'; drop table users; --` | Right. It's a fine string of under 60 characters. SQL parameters, in the next lesson, keep it from being run as SQL.
+ The name can hold `<img src=x onerror=alert(1)>` | Right. It must be escaped, so shown as text, wherever it goes into HTML.
- Validation has made the name safe to use anywhere | It checked shape and size. What is dangerous depends on where the value is used.
+ `record = { role: 'user', ...req.body }` lets a caller pick their role | Right. Whatever is spread later wins, and checking `name` does nothing to the rest of `req.body`.

@end

## Limits and helpful replies

Cap everything: text length, list length, numbers and the body itself. `express.json()` refuses bodies over 100 kB by default with `413`, and you can lower that. Say which field was wrong, so a form can show the message beside it.

@web api The booking endpoint
`POST /bookings` takes `name` (1 to 60 characters after trimming), `email`, `checkIn` and `checkOut` (real dates, check-out later). Reply `201` with the cleaned data, or `400` with `{ fields: { fieldName: [messages] } }`. Refuse unknown fields with `400`, and bodies over 2 kB with `413`.
== file server.js
import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json());

app.post('/bookings', (req, res) => {
  res.status(201).json(req.body);
});

app.listen(3000);
== solve server.js
import express from 'express';
import { z } from 'zod';

const Booking = z
  .strictObject({
    name: z.string().trim().min(1).max(60),
    email: z.email(),
    checkIn: z.iso.date(),
    checkOut: z.iso.date(),
  })
  .refine((b) => b.checkOut > b.checkIn, {
    path: ['checkOut'],
    message: 'Check-out must be after check-in',
  });

const app = express();
app.use(express.json({ limit: '2kb' }));

app.post('/bookings', (req, res) => {
  const result = Booking.safeParse(req.body);
  if (!result.success) {
    const { formErrors, fieldErrors } = z.flattenError(result.error);
    return res.status(400).json({ fields: fieldErrors, form: formErrors });
  }
  res.status(201).json(result.data);
});

app.listen(3000);
== wrong server.js | forgetting that the two dates have to be in order
import express from 'express';
import { z } from 'zod';

const Booking = z.strictObject({
  name: z.string().trim().min(1).max(60),
  email: z.email(),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
});

const app = express();
app.use(express.json({ limit: '2kb' }));

app.post('/bookings', (req, res) => {
  const result = Booking.safeParse(req.body);
  if (!result.success) return res.status(400).json({ fields: z.flattenError(result.error).fieldErrors });
  res.status(201).json(result.data);
});

app.listen(3000);
== tests
const good = { name: 'Ines', email: 'ines@example.com', checkIn: '2027-03-01', checkOut: '2027-03-04' };
test('a good booking is saved, with the name trimmed', async () => {
  const r = await api.post('/bookings', { ...good, name: '  Ines ' });
  expect(r.status).toBe(201);
  expect(r.data).toEqual(good);
});
test('each bad field is named in the reply', async () => {
  const r = await api.post('/bookings', { ...good, name: '   ', email: 'ines', checkIn: '2027-02-30' });
  expect(r.status).toBe(400);
  expect(Object.keys(r.data.fields).sort()).toEqual(['checkIn', 'email', 'name']);
});
test('check-out must be after check-in', async () => {
  const r = await api.post('/bookings', { ...good, checkOut: '2027-03-01' });
  expect(r.status).toBe(400);
  expect(r.data.fields.checkOut).toBeTruthy();
});
test('unknown fields are refused', async () => {
  expect((await api.post('/bookings', { ...good, price: 1 })).status).toBe(400);
});
test('a huge body gets 413', async () => {
  expect((await api.post('/bookings', { ...good, name: 'x'.repeat(5000) })).status).toBe(413);
});
== hint
`z.strictObject` refuses extra keys. `z.email()` and `z.iso.date()` check those formats.
== hint
A rule about two fields goes after the object: `.refine(check, { path: ['checkOut'], message: '...' })`. Dates written `YYYY-MM-DD` compare correctly as text.
== hint
The size limit is an option of the parser: `express.json({ limit: '2kb' })`.
== why
One schema now documents the request, cleans it and produces messages a form can show next to the right box.
@end

@why Why check at the edge
If every request is checked as it enters, the code further in can trust what it receives. It doesn't need to ask again whether `guests` is a number, and there's one place to read to learn what is accepted. The alternative, checks scattered where values are used, always has a gap somewhere.
@end

A schema library looks like a lot of machinery. Its core is small enough to write.

@code js Write a schema checker
Write `validate(schema, input)`. Each schema field has a `type` (`'string'`, `'number'` or `'boolean'`) and may have `optional`, `default`, `min` and `max` (length for strings, value for numbers). Return `{ ok: true, value }` with only the schema's fields, or `{ ok: false, errors }` listing the names of the bad fields. A field is missing only when the object has no such key of its own, or it is `undefined`. An input that isn't a plain object gives `errors: ['body']`.
== starter
function validate(schema, input) {
}
== solution
function validate(schema, input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: ["body"] };
  }
  const value = {};
  const errors = [];
  for (const [name, rule] of Object.entries(schema)) {
    const given = Object.hasOwn(input, name) ? input[name] : undefined;
    if (given === undefined) {
      if (rule.default !== undefined) value[name] = rule.default;
      else if (!rule.optional) errors.push(name);
      continue;
    }
    const size = rule.type === "string" ? given?.length : given;
    if (
      typeof given !== rule.type ||
      Number.isNaN(given) ||
      (rule.min !== undefined && size < rule.min) ||
      (rule.max !== undefined && size > rule.max)
    ) {
      errors.push(name);
    } else {
      value[name] = given;
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, value };
}
== tests
const schema = {
  title: { type: "string", min: 1, max: 5 },
  seats: { type: "number", min: 0, max: 8 },
  vip: { type: "boolean", default: false },
  note: { type: "string", optional: true },
};
check("good input, default filled, extras dropped", validate(schema, { title: "Gala", seats: 0, role: "admin" }), { ok: true, value: { title: "Gala", seats: 0, vip: false } });
check("given values are kept", validate(schema, { title: "Gala", seats: 2, vip: true, note: "" }), { ok: true, value: { title: "Gala", seats: 2, vip: true, note: "" } });
check("every bad field is listed", validate(schema, { title: "", seats: "2", vip: "false" }), { ok: false, errors: ["title", "seats", "vip"] });
check("too long and too big", validate(schema, { title: "Matinee", seats: 9 }), { ok: false, errors: ["title", "seats"] });
check("NaN is not a number of seats", validate(schema, { title: "Gala", seats: NaN }), { ok: false, errors: ["seats"] });
check("null is not missing", validate(schema, { title: "Gala", seats: 1, note: null }), { ok: false, errors: ["note"] });
check("null input", validate(schema, null), { ok: false, errors: ["body"] });
check("an array is not an object", validate(schema, []), { ok: false, errors: ["body"] });
check("a field named like a built-in", validate({ constructor: { type: "string", optional: true } }, {}), { ok: true, value: {} });
== hint
Deal with inputs that aren't objects first. `typeof null` and `typeof []` are both `'object'`.
== hint
Loop over the schema, not the input. That drops unknown fields without extra work.
== hint
Test for `undefined`, not for a falsy value, so that 0, `false` and `''` are kept. `Object.hasOwn` ignores inherited names, and `NaN` has the type `number`.
== wrong
function validate(schema, input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return { ok: false, errors: ["body"] };
  const value = {};
  const errors = [];
  for (const [name, rule] of Object.entries(schema)) {
    const given = input[name] || rule.default;
    if (!given) {
      if (!rule.optional) errors.push(name);
      continue;
    }
    const size = rule.type === "string" ? given.length : given;
    if (typeof given !== rule.type || size < rule.min || size > rule.max) errors.push(name);
    else value[name] = given;
  }
  return errors.length ? { ok: false, errors } : { ok: true, value };
}
== wrong
function validate(schema, input) {
  const value = { ...input };
  const errors = [];
  for (const [name, rule] of Object.entries(schema)) {
    if (value[name] === undefined) {
      if (rule.default !== undefined) value[name] = rule.default;
      else if (!rule.optional) errors.push(name);
    } else if (typeof value[name] !== rule.type) errors.push(name);
  }
  return errors.length ? { ok: false, errors } : { ok: true, value };
}
== why
You loop over what you expect, so anything else never gets through. The traps are the same ones real handlers fall into: a falsy value taken for a missing one, and `typeof` calling `null` and arrays objects, and `NaN` a number.
@end

@ask
? Do I still validate in the browser?
Yes. It's quicker and kinder for the person typing. It's an extra, and the server's check is the one that counts.
? Should the error say exactly what was wrong?
For the caller's own input, yes: which field and what's expected. Never echo passwords or internal details, and keep sign-in failures vague so nobody learns which accounts exist.
? Should unknown fields be refused or dropped?
Refusing catches a misspelt field early. Dropping lets newer callers talk to an older server. Choose per API, and never keep them.
@end

@card Why check on the server if the form already does? :: Anyone can send requests straight to the server, skipping the page.
@card What does `z.coerce.boolean()` make of `"false"`? :: `true`, because any non-empty string is truthy.
@card Which values never come from the caller? :: Ones the server already owns: prices, the user's id, their role.
