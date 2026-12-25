---
title: Hono and web standards
goal: Build the same API in Hono, and compare frameworks by what matters for your project.
min: 16
needs: api/express
---
Your browser already has objects for a request and a response: `Request` and `Response`. They aren't only for browsers. Guess what one of them says about itself.

@predict js What does this print?
const res = new Response(JSON.stringify({ ok: true }), { status: 201 });
console.log(res.status, res.ok);
console.log(res.headers.get("content-type"));
== options
201 true\napplication/json
201 true\ntext/plain;charset=UTF-8
200 true\napplication/json
== output
201 true
text/plain;charset=UTF-8
== why
`ok` means any 2xx status. The body is a string, so it's labelled as text. Nobody looks inside to see that it's JSON. `Response.json(data)` sets the right header for you.
@end

**Hono** is a small framework built on these two objects. A handler gets a **context**, `c`. Read the request from `c.req`, and **return** a response made with `c.json(...)` or `c.text(...)`.

@demo api A swimming pool, in Hono
Ask for `/hours`, `/lanes/2` and `/nothing`. Check the response headers.
== file server.js
import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();

app.use(async (c, next) => {
  await next();                        // the handler runs here
  c.header('x-pool', 'Lido');   // then we touch the response
});

app.get('/hours', (c) => c.json({ open: '08:00' }));
app.get('/lanes/:id', (c) => c.json({ id: Number(c.req.param('id')) }));
app.notFound((c) => c.json({ error: 'Not found' }, 404));

serve({ fetch: app.fetch, port: 3000 });
== tests
test('routes, parameters and the header added after the handler', async () => {
  const r = await api.get('/lanes/2');
  expect(r.data).toEqual({ id: 2 });
  expect(r.headers['x-pool']).toBe('Lido');
  expect((await api.get('/nothing')).status).toBe(404);
});
== why
Middleware wraps the handler: code before `await next()` runs on the way in, code after it on the way out. The last lines hand `app.fetch`, a function from `Request` to `Response`, to Node.
@end

The difference that catches Express users: there's no `res` to write to. If your handler doesn't return a response, there isn't one, and Hono reports an error.

@spot js The route answers `500` for every booking that works. Which line is wrong?
== code
app.post('/bookings', async (c) => {
  const body = await c.req.json();  ~~ Reading the body takes time, so the await is needed.
  if (!body.name) {
    return c.json({ error: 'name is required' }, 400);  ~~ Returns the response. Correct.
  }
  c.json({ booked: body.name }, 201); //!!
});
== why
`c.json` builds a response, it doesn't send one. Without `return`, the handler returns nothing.
@end

## Stopping a request early

Middleware can also refuse. If it returns a response instead of calling `await next()`, the handler never runs. `app.use('/kitchen/*', ...)` covers only the paths under `/kitchen`.

@web api Staff only
Requests under `/kitchen/` need the header `x-kitchen-key` to equal `KITCHEN_KEY`. Without it, reply `401` and don't run the handler. `/menu` stays open to everyone.
== file server.js
import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();
const KITCHEN_KEY = 'ladle-42'; // in a real app this comes from the environment
const tickets = ['2 soups', '1 toastie'];

app.get('/menu', (c) => c.json(['soup', 'toastie']));
app.get('/kitchen/tickets', (c) => c.json(tickets));
app.delete('/kitchen/tickets', (c) => {
  tickets.length = 0;
  return c.body(null, 204);
});

serve({ fetch: app.fetch, port: 3000 });
== solve server.js
import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();
const KITCHEN_KEY = 'ladle-42'; // in a real app this comes from the environment
const tickets = ['2 soups', '1 toastie'];

app.use('/kitchen/*', async (c, next) => {
  if (c.req.header('x-kitchen-key') !== KITCHEN_KEY) return c.json({ error: 'Staff only' }, 401);
  await next();
});

app.get('/menu', (c) => c.json(['soup', 'toastie']));
app.get('/kitchen/tickets', (c) => c.json(tickets));
app.delete('/kitchen/tickets', (c) => {
  tickets.length = 0;
  return c.body(null, 204);
});

serve({ fetch: app.fetch, port: 3000 });
== wrong server.js | guarding every path, so customers can't read the menu
import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();
const tickets = ['2 soups', '1 toastie'];

app.use(async (c, next) => {
  if (c.req.header('x-kitchen-key') !== 'ladle-42') return c.json({ error: 'Staff only' }, 401);
  await next();
});

app.get('/menu', (c) => c.json(['soup', 'toastie']));
app.get('/kitchen/tickets', (c) => c.json(tickets));
app.delete('/kitchen/tickets', (c) => {
  tickets.length = 0;
  return c.body(null, 204);
});

serve({ fetch: app.fetch, port: 3000 });
== tests
test('the menu is open to everyone', async () => {
  expect((await api.get('/menu')).status).toBe(200);
});
test('without the right key the kitchen answers 401', async () => {
  expect((await api.get('/kitchen/tickets')).status).toBe(401);
  expect((await api.get('/kitchen/tickets', undefined, { 'x-kitchen-key': 'spoon' })).status).toBe(401);
});
test('a refused delete removes nothing', async () => {
  await api.delete('/kitchen/tickets');
  const r = await api.get('/kitchen/tickets', undefined, { 'x-kitchen-key': 'ladle-42' });
  expect(r.data).toHaveLength(2);
});
== hint
Register the middleware with `app.use('/kitchen/*', ...)`, above the routes.
== hint
Read the header with `c.req.header('x-kitchen-key')`. Return the `401`, otherwise `await next()`.
== why
One guard covers every kitchen route, including ones added later. Signing people in properly, instead of sharing one key, comes later in this line.
@end

## Check the input on the way in

A **validator** is middleware that looks at one part of the request before your handler does. It returns the cleaned value, or a response that stops things there. The handler reads the result with `c.req.valid(...)`.

```js
import { validator } from 'hono/validator';

const search = validator('query', (q, c) => {
  if (!q.city) return c.json({ error: 'city is required' }, 400);
  return { city: q.city.trim() };
});

app.get('/shops', search, (c) => c.json({ in: c.req.valid('query').city }));
```

@web api Bike rental bookings
`POST /rentals` takes `{"bikeId": 3, "hours": 2}`. Both must be whole numbers above 0, with `hours` at most 24. Reply `201` with `{id, bikeId, hours, cents}` at 300 cents an hour, or `400` with an `error`. `GET /rentals/:id` returns one, or `404`.
== file server.js
import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { serve } from '@hono/node-server';

const app = new Hono();
const rentals = new Map();

app.post('/rentals', async (c) => {
  const body = await c.req.json();
  c.json(body);
});

serve({ fetch: app.fetch, port: 3000 });
== solve server.js
import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { serve } from '@hono/node-server';

const app = new Hono();
const rentals = new Map();

const whole = (n) => Number.isInteger(n) && n > 0;

const rentalBody = validator('json', (body, c) => {
  const { bikeId, hours } = body ?? {};
  if (!whole(bikeId) || !whole(hours) || hours > 24) {
    return c.json({ error: 'bikeId and hours must be whole numbers, hours at most 24' }, 400);
  }
  return { bikeId, hours };
});

app.post('/rentals', rentalBody, (c) => {
  const { bikeId, hours } = c.req.valid('json');
  const rental = { id: rentals.size + 1, bikeId, hours, cents: hours * 300 };
  rentals.set(rental.id, rental);
  return c.json(rental, 201);
});

app.get('/rentals/:id', (c) => {
  const rental = rentals.get(Number(c.req.param('id')));
  return rental ? c.json(rental) : c.json({ error: 'No such rental' }, 404);
});

serve({ fetch: app.fetch, port: 3000 });
== wrong server.js | checking only that the values are there, so "2" and -5 get through
import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { serve } from '@hono/node-server';

const app = new Hono();
const rentals = new Map();

const rentalBody = validator('json', (body, c) => {
  if (!body.bikeId || !body.hours || body.hours > 24) return c.json({ error: 'missing' }, 400);
  return body;
});

app.post('/rentals', rentalBody, (c) => {
  const { bikeId, hours } = c.req.valid('json');
  const rental = { id: rentals.size + 1, bikeId, hours, cents: hours * 300 };
  rentals.set(rental.id, rental);
  return c.json(rental, 201);
});

app.get('/rentals/:id', (c) => {
  const rental = rentals.get(Number(c.req.param('id')));
  return rental ? c.json(rental) : c.json({ error: 'No such rental' }, 404);
});

serve({ fetch: app.fetch, port: 3000 });
== tests
test('a good booking gets 201 and a price', async () => {
  const r = await api.post('/rentals', { bikeId: 3, hours: 2 });
  expect(r.status).toBe(201);
  expect(r.data).toMatchObject({ bikeId: 3, hours: 2, cents: 600 });
});
test('the booking can be read back', async () => {
  const made = await api.post('/rentals', { bikeId: 5, hours: 1 });
  const r = await api.get('/rentals/' + made.data.id);
  expect(r.data.bikeId).toBe(5);
});
test('text, negative, fractional and oversized values are refused', async () => {
  for (const bad of [{ bikeId: 3, hours: '2' }, { bikeId: 3, hours: -5 }, { bikeId: 3, hours: 1.5 }, { bikeId: 3, hours: 25 }, { hours: 2 }, {}]) {
    const r = await api.post('/rentals', bad);
    expect(r.status, 'This should be refused: ' + JSON.stringify(bad)).toBe(400);
  }
});
test('an unknown rental gets 404', async () => {
  expect((await api.get('/rentals/99')).status).toBe(404);
});
== hint
`Number.isInteger(value)` is false for text, fractions and missing values. Then check it's above 0.
== hint
The validator goes between the path and the handler: `app.post('/rentals', rentalBody, handler)`.
== hint
Build the rental, save it with `rentals.set(id, rental)`, and `return c.json(rental, 201)`.
== why
The handler can now trust its input, because nothing else gets that far. Real projects usually describe the shape with a schema library, which you'll do in the lesson on validation.
@end

## Choosing a framework

Because Hono speaks `Request` and `Response`, the same app can run on Node, Bun, Deno or Cloudflare Workers, with a different last line. Code that uses `node:fs` or a local database file still ties you to a machine that has them.

On your own machine: `npm install hono @hono/node-server`. Hono 5 is ES modules only and needs Node 22.12 or newer.

@sort Which fits the description best?
== buckets
Express
Hono
Fastify
NestJS
== items
1 The one you'll find in most existing Node projects and tutorials | It's been the default for years.
2 Built on web-standard objects, so it also runs at the edge | Its core needs only `Request` and `Response`.
3 Node server that uses JSON Schema to check input and speed up output | Schemas are central to how Fastify works.
4 Prescribes modules, controllers and dependency injection, mostly in TypeScript | NestJS gives a large team one shape to follow. It runs on Express by default.
== why
None of these is the right one. Ask where it has to run, what your team knows, and how much structure you want handed to you.
@end

@quiz A friend wants to move a working Express app to another framework because it's faster in a benchmark. Each request spends 80 ms in the database and under 1 ms in Express. What do you say?
+ Measure first: nearly all the time is in the database, so the move would barely show | Right. Fix the slow query. A rewrite costs weeks and brings new bugs.
- Move, since faster is always better | It would save part of 1 ms out of 81.
- Frameworks all perform the same | They differ. It only matters when the framework is a real share of the time.

@end

@ask
? What does "edge" mean?
Running your code in many data centres, close to users. These places usually offer a restricted runtime without the whole of Node, and are often far from your database.
? Do I need TypeScript for Hono or NestJS?
Hono works in plain JavaScript. NestJS is designed around TypeScript. Both get much more helpful with types.
@end

@card What must a Hono handler do to answer? :: Return a response, for example `return c.json(data, 201)`.
@card What does "web-standard" mean for a server framework? :: It works with `Request` and `Response`, so it isn't tied to Node.
@card What matters more than benchmarks when picking a framework? :: Where it must run, what the team knows, and where your requests really spend their time.
