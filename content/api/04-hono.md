---
title: Hono and web standards
goal: Build an API from Request and Response, and compare frameworks fairly.
min: 30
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

**Hono** is a small framework built on these two objects. A handler gets a **context**, `c`. You read the request from `c.req`, and you **return** a response made with `c.json(...)` or `c.text(...)`.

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

In Express you act on a `res` object you were handed. Here there's none. The reply is the value your handler returns, the way `fetch` gives you a `Response` as a value.

@spot js Every booking that should work comes back as `404`. Which line is wrong?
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

## Middleware goes in and comes back out

Hono middleware is `async (c, next)`. `await next()` runs everything after it and comes back when the response exists. So the first function you register is the outermost layer: first in, last out.

@rule The order of two layers and a handler
1. Outer code before `await next()`.
2. Inner code before `await next()`.
3. The handler.
4. Inner code after `await next()`.
5. Outer code after `await next()`.

A middleware that returns a response instead of calling `next()` stops the inward trip. The layers outside it still finish.
@end

@walk js Two layers, line by line
== code
app.use(async (c, next) => { log('A in'); await next(); log('A out'); });
app.use(async (c, next) => { log('B in'); await next(); log('B out'); });
app.get('/', (c) => { log('handler'); return c.text('ok'); });
== step 1
| row Call stack: A
| row Log: A in
A was registered first, so it starts. At `await next()` it pauses and lets the rest run.
== step 2
| row Call stack: A | B
| row Log: A in | B in
B does the same.
== step 3
| row Call stack: A | B | handler
| row Log: A in | B in | handler
| ask: Which line is logged next? :: B out | A out
The handler returns a response, which now sits in `c.res`.
== step 2
| row Call stack: A | B
| row Log: A in | B in | handler | B out
B's `await` finishes, so B continues. It was the last to start waiting and is the first to finish.
== step 1
| row Call stack: A
| row Log: A in | B in | handler | B out | A out
Then A. Here A could read the status from `c.res.status` or add a header.
@end

@predict js The same shape without Hono, but the middle layer refuses. What does this print?
const layers = [
  async (next) => { console.log("log in"); await next(); console.log("log out"); },
  async (next) => { console.log("guard"); return "401"; },
  async () => { console.log("handler"); },
];
const run = (i) => layers[i](() => run(i + 1));
await run(0);
== options
log in\nguard\nhandler\nlog out
log in\nguard
log in\nguard\nlog out
== output
log in
guard
log out
== why
The guard never calls `next`, so the handler doesn't run. The logger is waiting on the guard, and the guard did return, so the logger still finishes. That's why a logger registered first also records refused requests.
@end

Layers hand values inward through the context: `c.set('user', user)` in a middleware, then `c.get('user')` further in. The value lives for this request only.

`app.use('/kitchen/*', ...)` covers `/kitchen` and the paths under it, and nothing else.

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

## A body can be read once

A `Request` body is a stream, and reading it uses it up.

@predict js What does this print?
const req = new Request("http://localhost/tips", { method: "POST", body: "five" });
console.log(req.bodyUsed);
console.log(await req.text());
try {
  await req.text();
} catch (err) {
  console.log("second read fails");
}
== options
false\nfive\nfive
false\nfive\nsecond read fails
true\nfive\nsecond read fails
== output
false
five
second read fails
== why
The pieces arrive once and aren't kept. Hono's `c.req.json()` and `c.req.text()` remember what they read, so calling them again works. Reading the raw object, `c.req.raw`, after that fails, which matters when you pass the request on to another library.
@end

## Refusing and failing

A **validator** is middleware that looks at one part of the request before your handler does. The part is called the target: `json`, `form`, `query`, `param`, `header` or `cookie`. Your function returns the cleaned value, or a response that stops things there. The handler reads the value with `c.req.valid(target)`.

```js
import { validator } from 'hono/validator';

const search = validator('query', (q, c) => {
  if (typeof q.city !== 'string') return c.json({ error: 'city is required' }, 400);
  return { city: q.city.trim() };
});

app.get('/shops', search, (c) => c.json({ in: c.req.valid('query').city }));
```

Two details catch people. If a request isn't labelled as JSON, the `json` target gives your function an empty object. Header names arrive in lower case.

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

For failures deeper inside, Hono has three tools:

- `throw new HTTPException(403, { message: 'Not yours' })` stops with that status.
- `app.onError((err, c) => ...)` catches any `Error` that is thrown. An `HTTPException` carries its own reply, which you get with `err.getResponse()`.
- `app.notFound((c) => ...)` sets the reply for unmatched paths.

## Three ways to write one endpoint

```js
// node:http: you take the URL apart and write the reply
if (req.method === 'GET' && url.pathname === '/ping') {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ pong: true }));
}
// Express: routing is done, and you act on res
app.get('/ping', (req, res) => res.json({ pong: true }));
// Hono: routing is done, and you return a value
app.get('/ping', (c) => c.json({ pong: true }));
```

The ideas from this unit carry across all three: a method and a path pick the code, the status says what happened, and order decides what runs. Now move a whole app from one to another.

@web api Move the trail app to Hono
`express.txt` holds a working Express app. Rebuild it in `server.js` with Hono, with the same behaviour. Use `c.set` for the walker's name, `HTTPException` for the missing trail, `onError` and `notFound`. An unexpected error must answer `500` without its message.
== lock express.txt
app.use((req, res, next) => {
  const walker = req.get('x-walker');
  if (!walker) return res.status(401).json({ error: 'Who are you?' });
  req.walker = walker;
  next();
});

app.get('/trails/:id', async (req, res) => {
  const trail = await findTrail(req.params.id);
  if (!trail) return res.status(404).json({ error: 'No such trail' });
  res.json({ ...trail, walker: req.walker });
});

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => res.status(500).json({ error: 'Something went wrong' }));
== lock trails.js
export async function findTrail(id) {
  if (id === '13') throw new Error('database password rejected');
  return id === '1' ? { id: '1', name: 'Ridge loop' } : undefined;
}
== file server.js
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { serve } from '@hono/node-server';
import { findTrail } from './trails.js';

const app = new Hono();

serve({ fetch: app.fetch, port: 3000 });
== solve server.js
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { serve } from '@hono/node-server';
import { findTrail } from './trails.js';

const app = new Hono();

app.use(async (c, next) => {
  const walker = c.req.header('x-walker');
  if (!walker) return c.json({ error: 'Who are you?' }, 401);
  c.set('walker', walker);
  await next();
});

app.get('/trails/:id', async (c) => {
  const trail = await findTrail(c.req.param('id'));
  if (!trail) throw new HTTPException(404, { message: 'No such trail' });
  return c.json({ ...trail, walker: c.get('walker') });
});

app.notFound((c) => c.json({ error: 'Not found' }, 404));
app.onError((err, c) => {
  if (err instanceof HTTPException) return c.json({ error: err.message }, err.status);
  console.error(err);
  return c.json({ error: 'Something went wrong' }, 500);
});

serve({ fetch: app.fetch, port: 3000 });
== wrong server.js | an onError that turns every HTTPException into a 500
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { serve } from '@hono/node-server';
import { findTrail } from './trails.js';

const app = new Hono();

app.use(async (c, next) => {
  const walker = c.req.header('x-walker');
  if (!walker) return c.json({ error: 'Who are you?' }, 401);
  c.set('walker', walker);
  await next();
});

app.get('/trails/:id', async (c) => {
  const trail = await findTrail(c.req.param('id'));
  if (!trail) throw new HTTPException(404, { message: 'No such trail' });
  return c.json({ ...trail, walker: c.get('walker') });
});

app.notFound((c) => c.json({ error: 'Not found' }, 404));
app.onError((err, c) => c.json({ error: 'Something went wrong' }, 500));

serve({ fetch: app.fetch, port: 3000 });
== tests
const me = { 'x-walker': 'Tomo' };
test('a trail comes back with the walker name', async () => {
  const r = await api.get('/trails/1', undefined, me);
  expect(r.status).toBe(200);
  expect(r.data).toEqual({ id: '1', name: 'Ridge loop', walker: 'Tomo' });
});
test('no x-walker header gets 401', async () => {
  expect((await api.get('/trails/1')).status).toBe(401);
});
test('a missing trail gets 404 with its message', async () => {
  const r = await api.get('/trails/7', undefined, me);
  expect(r.status).toBe(404);
  expect(r.data).toEqual({ error: 'No such trail' });
});
test('an unknown path gets 404', async () => {
  const r = await api.get('/lakes', undefined, me);
  expect(r.status).toBe(404);
  expect(r.data).toEqual({ error: 'Not found' });
});
test('an unexpected error gets a 500 that reveals nothing', async () => {
  const r = await api.get('/trails/13', undefined, me);
  expect(r.status).toBe(500);
  expect(r.data).toEqual({ error: 'Something went wrong' });
});
== hint
Go through the Express file from the top. The first block becomes `app.use`, with a `return` to refuse and `await next()` to pass.
== hint
In `onError`, ask `err instanceof HTTPException` first. It has `err.status` and `err.message`.
== why
The routing and order carry over line for line. What changed is where values travel: `c.set` in place of a property on `req`, and a returned response in place of calls on `res`.
@end

## Choosing a framework

Because Hono speaks `Request` and `Response`, the same app can run on Node, Bun, Deno or Cloudflare Workers, with a different last line. `Request` and `Response` are **web standards**: browsers and these **runtimes**, the programs that run JavaScript, all provide them.

On your own machine, install with `npm install hono @hono/node-server`. Hono 5 ships only as ES modules (the `import` kind) and needs Node 22.12 or newer.

@quiz Your Hono app reads price lists with `node:fs` and works on your laptop. You move it to an edge runtime, which runs your code in many data centres close to users. What should you expect?
+ The routing works, and the file reading may not | Right. Edge runtimes usually offer part of Node or none of it, and often have no disk of yours. Code that needs files or a local database ties you to a machine that has them.
- Everything works, because Hono runs everywhere | Hono does. Your own code and its other packages have their own needs.
- Nothing works until you rewrite it in another framework | The part written against `Request` and `Response` is the portable part.

@end

@why Why build on web standards
A framework that uses the standard objects gets to run wherever they exist, and what you learn about `Request` and `Response` is the same in the browser, in tests and on a server. The cost is that Node's older objects don't fit, so a library written for Express middleware won't drop straight in.
@end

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

@ask
? Do I need TypeScript for Hono?
No, it works in plain JavaScript. With TypeScript it can also check the names you pass to `c.get` and the shape `c.req.valid` returns.
? How do I test a Hono app without starting a server?
`await app.request('/ping')` calls it directly and gives you the `Response`.
@end

@card What must a Hono handler do to answer? :: Return a response, for example `return c.json(data, 201)`.
@card In what order do two middleware layers finish? :: The inner one first, the outer one last.
@card What matters more than benchmarks when picking a framework? :: Where it must run, what the team knows, and where your requests spend their time.
