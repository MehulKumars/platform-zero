---
title: Never trust input
goal: Turn unknown input into a value you can rely on, or into a refusal that helps.
min: 20
v: 2
needs: api/api-design
---
A hotel's booking form has a required date, a guest field limited to 1 to 8, and a button that stays off until everything is filled in. The server saves whatever arrives. Is that all right?

@flow The form is only one way in
== between Visitor | Your form | Your server
== steps
1 > 2 types 900 guests
2 . the form says no
1 > 3 sends 900 guests straight from a script
3 . saves it
== note
Checks in the page run on the visitor's computer. The visitor controls that computer.
@end

@quiz Who can send a booking with 900 guests?
- Nobody, the form stops it | It stops people who use the form. Nothing obliges a caller to use it.
+ Anyone who can send an HTTP request | Right. A script or a terminal command talks to your server directly. Checks in the page are help for people, not protection.
- Only someone who has hacked the server | No break-in needed. The address is public.

@end

## Check once, at the edge

Everything from outside your program is **input**: the body, the query, path parameters, headers, cookies and uploaded files. Replies from other companies' services are input too. None of it has a type you can rely on until you've checked it.

@pic Cheapest checks first
<svg viewBox="0 0 460 290">
  <rect class="box" x="10" y="8" width="340" height="34" rx="6"/>
  <text x="180" y="31">size: too big?</text>
  <text class="code" x="405" y="31">413</text>
  <rect class="box" x="10" y="48" width="340" height="34" rx="6"/>
  <text x="180" y="71">format: can I read it?</text>
  <text class="code" x="405" y="71">415</text>
  <rect class="box" x="10" y="88" width="340" height="34" rx="6"/>
  <text x="180" y="111">parse: is it valid JSON?</text>
  <text class="code" x="405" y="111">400</text>
  <rect class="main" x="10" y="128" width="340" height="34" rx="6"/>
  <text x="180" y="151">shape: fields and types</text>
  <text class="code" x="405" y="151">400</text>
  <rect class="main" x="10" y="168" width="340" height="34" rx="6"/>
  <text x="180" y="191">ranges: lengths and limits</text>
  <text class="code" x="405" y="191">400</text>
  <rect class="main" x="10" y="208" width="340" height="34" rx="6"/>
  <text x="180" y="231">across fields: end after start</text>
  <text class="code" x="405" y="231">400</text>
  <rect class="mark" x="10" y="248" width="340" height="34" rx="6"/>
  <text x="180" y="271">rules: is the room free?</text>
  <text class="code" x="405" y="271">409</text>
</svg>
== alt
Checks from top to bottom: size 413, format 415, parse 400, then shape, ranges and cross-field rules 400, and last the business rules 409.
@end

Name what is **allowed** and refuse the rest. A list of forbidden things always misses one.

Writing the middle steps by hand gets long. A **schema** describes the shape once, and a library tests values against it. Here the library is **zod**.

@anatomy js A schema
const Booking = z.object({ name: z.string().min(1), guests: z.number().int().max(8) });
== part z.object :: An object | With these keys.
== part z.string() :: Text | Anything else is refused.
== part min(1) :: At least | For text, the length.
== part int() :: Whole | No fractions.
== part max(8) :: At most | For a number, its value.
@end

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
| `z.object({...})` | an object. Unknown keys are **stripped**, left out of the result |
| `z.strictObject({...})` | an object with no unknown keys at all |
| `.optional()` | the value, or `undefined` |
| `.nullable()` | the value, or `null` |
| `.default('en')` | the value, and `'en'` when it is `undefined` |
| `z.enum(['s', 'm'])` | exactly one of these |
| `.refine(test, { message })` | your own rule, after the shape is right |

`parse` returns the value or throws. `safeParse` returns a result instead, which suits a handler, since bad input is expected.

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

## Converting on purpose

Everything in a query string is text, so a schema has to convert. `z.coerce.number()` runs `Number()` first and then checks. It follows JavaScript's conversion rules, surprises included.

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

### Traps after converting

| Input | What happens |
|---|---|
| `Number('')` | `0`, so set a minimum |
| `Number('2 rooms')` | `NaN`, and `NaN > 8` is `false` |
| `new Date('2026-02-30')` | rolls into March. Check with `z.iso.date()` |
| `1.15 * 100` | `114.99999999999999`. Keep money in whole cents |

For the words `"true"` and `"false"`, use `z.stringbool()`.

The server below makes its 120 products with `Array.from`.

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

Some values are valid and still must not come from outside. In the checkout below, `.positive()` means above zero, and `findProduct` looks a product up in the database.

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
The value is a valid number, and it's still wrong. Take the price, the user's id and their role from your own database and sign-in records.
@end

@pic Build the record yourself
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="190" height="100" rx="10"/>
  <text class="soft" x="105" y="46">req.body</text>
  <text class="code" x="105" y="74">name: "Ada"</text>
  <text class="code" x="105" y="100">role: "admin"</text>
  <rect class="main" x="260" y="20" width="190" height="100" rx="10"/>
  <text class="soft" x="355" y="46">your record</text>
  <text class="code" x="355" y="74">name: "Ada"</text>
  <text class="code" x="355" y="100">role: "user"</text>
  <path d="M204 68h40"/>
  <path class="solid" d="M244 60l12 8-12 8z"/>
  <text x="230" y="158">checked fields + what the server decides</text>
</svg>
== alt
The request body holds a name and a role. The saved record takes the checked name, and the server sets the role.
@end

The same danger hides in `{ ...req.body }`, which copies `role` or `price` if the caller adds them. Build the record from the fields your schema returns, plus the ones your server decides.

## Build the endpoint

One method and path, such as `POST /bookings`, is often called an **endpoint**. Cap everything: text length, list length, numbers and the body itself. `express.json()` refuses bodies over 100 kB by default with `413`, and you can lower that. Say which field was wrong, so a form can show the message beside it.

In the reply, `z.flattenError` sorts the problems into `fieldErrors` and `formErrors`.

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

A schema library looks like a lot of machinery. Its core is small enough to write. `Array.isArray` tells you whether a value is a list, and `continue` in a loop skips to the next round.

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

@deep Why check at the edge
If every request is checked as it enters, the code further in can trust what it receives. It never asks again whether `guests` is a number, and there's one place to read to learn what is accepted. Checks scattered where values are used always have a gap somewhere.
@end

@ask
? Do I still validate in the browser?
Yes. It's quicker and kinder for the person typing. It's an extra, and the server's check is the one that counts.
? If the name passes the schema, is it safe to use anywhere?
No. It checked shape and size. A name can still hold quotes or HTML, so pass it to a database apart from the query text, and escape it in pages.
? Should unknown fields be refused or dropped?
Refusing catches a misspelt field early. Dropping lets newer callers talk to an older server. Choose per API, and never keep them.
@end

@card Why check on the server if the form already does? :: Anyone can send requests straight to the server, skipping the page.
@card What does `z.coerce.boolean()` make of `"false"`? :: `true`, because any non-empty string is truthy.
@card Which values never come from the caller? :: Ones the server already owns: prices, the user's id, their role.
