---
title: Never trust input
goal: Check every request against a schema, and refuse bad ones with a reply that helps.
min: 16
needs: api/api-design
---
A hotel's booking form has a required date, a guest field limited to 1 to 8, and a disabled button until everything's filled in. The server saves whatever arrives. Is that all right?

@quiz Who can send a booking with 900 guests?
- Nobody, the form stops it | It stops people who use the form. Nothing obliges a caller to use it.
+ Anyone who can send an HTTP request | Right. A script or a command line talks to your server directly. Checks in the page are help for people, not protection.
- Only someone who has hacked the server | No break-in needed. The address is public.

@end

Check on the server, at the edge, before anything uses the data. Writing those checks by hand gets long, so describe the shape once with a **schema** and let a library test it. This platform uses **zod**.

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
Empty text becomes 0, and `NaN` fails every comparison, so a test like `if (guests > 8) reject()` lets it through. State what is allowed, not only what isn't.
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

Some values must never come from the caller at all.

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

## Limits and helpful replies

Cap everything: text length, list length, numbers, and the body itself. `express.json()` refuses bodies over 100 kB by default with status `413`, and you can lower that.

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

Query strings need the same care. Everything in them is text, so the schema has to convert first: `z.coerce.number()` runs `Number()` and then checks. Set the limits after it, or that `0` from an empty string gets in.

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

@ask
? Do I still validate in the browser?
Yes. It's faster and kinder for the person typing. It's an extra, and the server's check is the one that counts.
? Should the error say exactly what was wrong?
For the caller's own input, yes: which field and what's expected. Never echo passwords or internal details, and keep sign-in failures vague so nobody learns which accounts exist.
? Is a validated string safe to put into SQL or HTML?
No. A valid name can still contain a quote or a `<`. Use parameters for SQL and escape for HTML at the point of use.
@end

@card Why check on the server if the form already does? :: Anyone can send requests straight to the server, skipping the page.
@card How should money be stored? :: As a whole number of the smallest unit, such as cents, with its currency.
@card Which values never come from the caller? :: Ones the server already owns: prices, the user's id, their role.
