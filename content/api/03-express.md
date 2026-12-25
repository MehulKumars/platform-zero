---
title: Express
goal: Build routes, middleware and one error handler in Express 5, in the right order.
min: 16
needs: api/first-server
---
A vet's booking server has two bugs, and both are about **order**. Find them before you read on.

@web api Why is the booking empty?
`POST /bookings` should echo the name back with status `201`, and `GET /hours` should work. Fix the server without rewriting the handlers.
== file server.js
import express from 'express';

const app = express();

app.post('/bookings', (req, res) => {
  res.status(201).json({ booked: req.body?.name ?? null });
});

app.use(express.json());

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.get('/hours', (req, res) => {
  res.json({ open: '08:00', close: '17:00' });
});

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();

app.use(express.json());

app.post('/bookings', (req, res) => {
  res.status(201).json({ booked: req.body?.name ?? null });
});

app.get('/hours', (req, res) => {
  res.json({ open: '08:00', close: '17:00' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(3000);
== wrong server.js | moving the body parser but leaving the 404 above a route
import express from 'express';

const app = express();

app.use(express.json());

app.post('/bookings', (req, res) => {
  res.status(201).json({ booked: req.body?.name ?? null });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.get('/hours', (req, res) => {
  res.json({ open: '08:00', close: '17:00' });
});

app.listen(3000);
== tests
test('a booking echoes the name with 201', async () => {
  const r = await api.post('/bookings', { name: 'Farah' });
  expect(r.status).toBe(201);
  expect(r.data.booked).toBe('Farah');
});
test('GET /hours answers', async () => {
  expect((await api.get('/hours')).data).toEqual({ open: '08:00', close: '17:00' });
});
test('unknown paths still get 404', async () => {
  expect((await api.get('/nowhere')).status).toBe(404);
});
== hint
Express tries your functions from top to bottom, and stops at the first one that answers.
== hint
The body parser must run before the route that reads `req.body`. The catch-all must come after every route.
== why
Without a parser, `req.body` is `undefined`. And a catch-all answers everything that reaches it, so a route below it is never tried.
@end

## A line of functions

**Express** is a library on top of `node:http`. You give it a list of functions, and each request walks down the list. A function placed there with `app.use` is **middleware**: it can answer, or do a bit of work and call `next()` to pass the request on.

`app.get('/hours', ...)` is the same thing, only picky about the method and path. `express.json()` is middleware that reads a body labelled as JSON, parses it and puts the result on `req.body`.

@predict js A tiny model of the line. What does this print?
const stack = [
  (req, next) => { console.log("log"); next(); console.log("done"); },
  (req, next) => { console.log("check"); if (req.user) next(); },
  (req) => { console.log("handler"); },
];
const run = (req, i = 0) => stack[i](req, () => run(req, i + 1));
run({ user: null });
== options
log\ncheck\nhandler\ndone
log\ncheck\ndone
log\ncheck
== output
log
check
done
== why
The check didn't call `next()`, so the handler never ran. The logger got control back. In real Express that request would now hang, because nobody answered it.
@end

@spot js Requests to this server never finish. Which line is at fault?
== code
const app = express();

function logger(req, res, next) {
  console.log(req.method, req.url);  ~~ Logging is a normal job for middleware.
  return; //!!
}

app.use(logger);  ~~ Registering it first means it sees every request. That's intended.
app.get('/', (req, res) => res.send('hello'));  ~~ A correct route. It's never reached.
== why
The function returns without calling `next()` or sending a response. Middleware must do one of the two.
@end

## Routers, parameters and errors

A **router** is a small app for one area. Mount it with a prefix, and its paths are relative to that:

```js
const pets = express.Router();
pets.get('/:id', (req, res) => res.json({ id: Number(req.params.id) }));
app.use('/pets', pets); // answers GET /pets/7
```

`:id` is a **route parameter**. It always arrives as a string, so convert it and check it.

An **error handler** is middleware with **four** arguments, `(err, req, res, next)`. Express counts them. Put it last. When a handler throws, Express 5 skips to it, and that includes a rejected `async` handler. Express 4 didn't catch those, which is why older code wraps every route in a helper.

@web api Pets, with one place for errors
Mount the router at `/pets`. `GET /pets/:id` answers with the pet, or `404`. Add an error handler that logs the error and answers `500` with `{"error": "Something went wrong"}`, without leaking the message.
== file server.js
import express from 'express';
import { pets } from './pets.js';

const app = express();

app.listen(3000);
== file pets.js
import express from 'express';
import { findPet } from './db.js';

export const pets = express.Router();

pets.get('/:id', (req, res) => {
  // findPet returns a promise
});
== lock db.js
const rows = [{ id: 1, name: 'Miso', species: 'cat' }];

export async function findPet(id) {
  if (id === 13) throw new Error('disk /var/data/pets is unreadable');
  return rows.find((pet) => pet.id === id);
}
== solve server.js
import express from 'express';
import { pets } from './pets.js';

const app = express();

app.use('/pets', pets);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(3000);
== solve pets.js
import express from 'express';
import { findPet } from './db.js';

export const pets = express.Router();

pets.get('/:id', async (req, res) => {
  const pet = await findPet(Number(req.params.id));
  if (!pet) return res.status(404).json({ error: 'No such pet' });
  res.json(pet);
});
== wrong server.js | three arguments, so Express doesn't treat it as an error handler
import express from 'express';
import { pets } from './pets.js';

const app = express();

app.use('/pets', pets);

app.use((err, req, res) => {
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(3000);
== wrong pets.js | passing the string from the address straight to a lookup that wants a number
import express from 'express';
import { findPet } from './db.js';

export const pets = express.Router();

pets.get('/:id', async (req, res) => {
  const pet = await findPet(req.params.id);
  if (!pet) return res.status(404).json({ error: 'No such pet' });
  res.json(pet);
});
== tests
test('GET /pets/1 sends Miso', async () => {
  const r = await api.get('/pets/1');
  expect(r.status).toBe(200);
  expect(r.data.name).toBe('Miso');
});
test('a missing pet gets 404', async () => {
  expect((await api.get('/pets/99')).status).toBe(404);
});
test('a failure gets 500 with a safe message', async () => {
  const r = await api.get('/pets/13');
  expect(r.status).toBe(500);
  expect(r.data).toEqual({ error: 'Something went wrong' });
});
test('the real error is in the server log', async () => {
  await api.get('/pets/13');
  expect(logs().join('\n')).toContain('unreadable');
});
== hint
`req.params.id` is the string `"1"`, and the rows hold the number `1`.
== hint
Make the handler `async` and `await findPet(...)`. You don't need `try` here.
== hint
The error handler goes after `app.use('/pets', pets)` and takes all four arguments, even if you don't use `next`.
== why
The caller learns that it failed. The path on your disk stays in your log, where it helps you and nobody else.
@end

@quiz Which of these errors reaches your Express error handler on its own?
+ One thrown after an `await` inside an `async` handler | Right. The handler's promise rejects, and Express 5 passes that on.
- One thrown inside a `setTimeout` callback in a handler | The handler already returned, so Express can't see it. In Node it crashes the process unless you catch it and call `next(err)`.
+ One thrown directly in an ordinary handler | Right. Express wraps the call.

@end

@ask
? Why did my `/files/*` route stop working after an upgrade?
Express 5 wants wildcards to have a name: `/files/*splat`. Optional parts use braces, as in `/:file{.:ext}`. Older tutorials use the old forms.
? Is Express still a sensible choice?
It's what you're most likely to meet in existing Node code, and version 5 is maintained. For new projects people also pick Hono, Fastify or NestJS.
? Where does the query string go?
`req.query`. A value can be a string or, if the key repeats, an array. Check the type before you use it.
@end

@card How does Express know a function is an error handler? :: It takes four arguments: `(err, req, res, next)`.
@card What happens if middleware neither answers nor calls `next()`? :: The request hangs.
@card What changed for async handlers in Express 5? :: A rejected promise goes to the error handler by itself.
