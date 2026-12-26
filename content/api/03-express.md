---
title: Routing and middleware
goal: Predict which functions Express runs for a request, and in what order.
min: 20
v: 2
needs: api/http
---
In your first server, you checked the path and the method with `if`s, collected the body by hand and set every header yourself. A vet's booking system has thirty routes. Nobody wants to write that thirty times.

**Express** is a library on top of `node:http` that does this routine work. Change the text below and send requests.

@demo api A booking server
Send `GET /hours`, then a `POST /bookings` with `{"name": "Farah"}`.
== file server.js
import express from 'express';

const app = express();
app.use(express.json());

app.get('/hours', (req, res) => {
  res.json({ open: '08:00' });
});

app.post('/bookings', (req, res) => {
  res.status(201).json({ booked: req.body.name });
});

app.listen(3000);
== tests
test('hours and bookings answer', async () => {
  expect((await api.get('/hours')).data).toEqual({ open: '08:00' });
  const r = await api.post('/bookings', { name: 'Farah' });
  expect(r.status).toBe(201);
  expect(r.data).toEqual({ booked: 'Farah' });
});
== why
`express()` makes the app. `express.json()` reads a JSON body onto `req.body`, and `res.json` sets the content type and sends.
@end

@anatomy js One route
app.post('/bookings', (req, res) => res.status(201).json(req.body));
== part post :: Method | Also `get`, `put`, `patch` and `delete`.
== part '/bookings' :: Path | It has to match the whole path.
== part status(201) :: Status | Left out, it is 200.
== part json(req.body) :: Reply | Turns the value into JSON and ends the response.
@end

## A line of functions

You hand Express functions, and it keeps them in a list, in the order you added them. A request walks down that list.

@pic One request walks down the list
<svg viewBox="0 0 460 300">
  <text x="230" y="22">request</text>
  <path d="M230 30v18"/>
  <path class="solid" d="M223 46l7 10 7-10z"/>
  <rect class="box" x="90" y="56" width="280" height="44" rx="8"/>
  <text class="code" x="230" y="83">app.use(logger)</text>
  <path d="M230 100v18"/>
  <path class="solid" d="M223 116l7 10 7-10z"/>
  <rect class="box" x="90" y="126" width="280" height="44" rx="8"/>
  <text class="code" x="230" y="153">app.use(express.json())</text>
  <path d="M230 170v18"/>
  <path class="solid" d="M223 186l7 10 7-10z"/>
  <rect class="main" x="90" y="196" width="280" height="44" rx="8"/>
  <text class="code" x="230" y="223">app.post('/notes', save)</text>
  <path d="M230 240v18"/>
  <path class="solid" d="M223 256l7 10 7-10z"/>
  <text x="230" y="290">response</text>
</svg>
== alt
A request passes a logger, then a JSON parser, then the route, which sends the response.
@end

A function added with `app.use` is **middleware**: it can answer, or do some work and call `next()` to pass the request on. One added with `app.get` or `app.post` is a **route**, picky about method and path.

@rule How Express finds what to run
1. Start at the top of the list.
2. `app.use(path, fn)` matches when the request path **starts with** that path, whole segments only. With no path, it matches everything.
3. A route matches the method and the **whole** path.
4. Run the first match. Nothing else happens until it calls `next()` or answers.
5. `next(err)` skips to the next **error handler**, a function with four arguments.
6. If the list runs out, Express answers `404`, or `500` after an error.
@end

### Order is up to you

Here the list includes a **router**, a smaller list of its own, made with `express.Router()`. It is mounted at a prefix, such as `/notes`.

@walk js One request through the whole list
== code
app.use(logger);
app.use(express.json());
const notes = express.Router();
notes.post('/', saveNote);
app.use('/notes', notes);
app.use(notFound);
app.use((err, req, res, next) => { res.status(500).json({ error: 'Failed' }); });
== step 1
| request = POST /notes
| row Chain: logger
Rule 2: no path, so the logger matches. It logs and calls `next()`.
== step 2
| row Chain: logger | json
| req.body = { text: 'hi' }
`express.json()` reads the body, because it is labelled as JSON, parses it onto `req.body` and calls `next()`. Without this step, `req.body` is `undefined`.
== step 5
| row Chain: logger | json | router
| req.url = '/'
A **router** is a smaller list of its own. Mounted at `/notes`, it matches by prefix, and inside it the prefix is cut off, so the path is now `/`.
== step 4
| row Chain: logger | json | router | saveNote
| ask: saveNote throws an error. What runs next? :: the four-argument handler | notFound | nothing, the server stops
The method is `POST` and the whole remaining path is `/`, so `saveNote` runs. It throws.
== step 7
| row Chain: logger | json | router | saveNote | error handler
| res = 500
Express catches the error and behaves as if `next(err)` had been called. `notFound` has three arguments, so it is passed over.
@end

A `404` handler of your own is ordinary middleware placed after every route. The error handler goes after that.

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

## After next() and after you answer

A request gets one reply. Once the headers are sent, another attempt throws `Cannot set headers after they are sent`. Sending doesn't end your function.

@quiz A request has no name. What happens?
```js
app.post('/pets', (req, res) => {
  if (!req.body?.name) res.status(400).json({ error: 'name is required' });
  savePet(req.body);
  res.status(201).json(req.body);
});
```
- The caller gets 400 and the function stops there | `res.json` sends the reply, but it's an ordinary call. The next line still runs.
+ The caller gets 400, the pet is saved anyway, and then an error is thrown | Right. The worst part is the saving. Write `return res.status(400)...`.
- The caller gets 201, because it is sent last | The first reply has already gone and can't be replaced.

@end

### next() comes back

`next()` is an ordinary function call. It runs the functions below and then returns. If one of them is `async`, the call returns at its first `await`, before the work is done.

@predict js A model of a timing logger. What does this print?
async function handler() {
  console.log("handler starts");
  await sleep(10);
  console.log("handler replies");
}
function timer(next) {
  console.log("timer starts");
  next();
  console.log("after next()");
}
timer(() => handler());
await sleep(30);
== options
timer starts\nhandler starts\nhandler replies\nafter next()
timer starts\nhandler starts\nafter next()\nhandler replies
timer starts\nafter next()\nhandler starts\nhandler replies
== output
timer starts
handler starts
after next()
handler replies
== why
The handler runs up to its `await` and hands control back, so the line after `next()` runs before the reply. In Express, a logger that wants the final status or the time taken listens for the reply being finished: `res.on('finish', () => ...)`.
@end

A logger that wants the final status or the time taken listens for the end: `res.on('finish', () => ...)`.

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

## Errors and request data

When a handler throws, Express goes to the error handler. In Express 5 that includes an `async` handler whose promise rejects, so you need no `try` for it.

@flow Where a failure goes
== between Handler | Express | Error handler
== steps
1 . await findPet() throws
1 > 2 the promise rejects
2 > 3 next(err)
3 . logs it, answers 500
== note
An error thrown later inside a `setTimeout` callback isn't seen. Catch it and call `next(err)`.
@end

A route parameter such as `/pets/:id` puts `req.params.id` there, always a string. The query arrives as `req.query`, where a value is a string, or an **array** if the key appears twice. In the next exercise, `findPet` looks a pet up.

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

## Write the list yourself

Express feels like magic until you've written the walking part yourself. It is about fifteen lines.

@walk text What the walker does
== step
| row Stack: parse | check | save
| i = 0
`next()` takes the function at position `i` and moves `i` on by one.
== step
| row Stack: check | save
| i = 1
A function calls `next()`, and the same thing happens again.
== step
| ask: check calls next(new Error()). What happens to save? :: it is skipped | it runs with the error | it runs as normal
| row Stack: save
With an error, functions with fewer than four arguments are passed over.
== step
| row Stack:
| end = done(err)
When the list runs out, the walker hands the error, if any, to `done`.
@end

@code js Write the walker
Write `run(stack, req, res, done)`. Call the functions in `stack` in order as `fn(req, res, next)`. `next(err)` with an error skips to the next function that takes **four** arguments, called as `fn(err, req, res, next)`, and those are skipped when there's no error. A function that throws counts as `next(thrownError)`. When the list runs out, call `done(err)`.
== starter
function run(stack, req, res, done) {
}
== solution
function run(stack, req, res, done) {
  let i = 0;
  function next(err) {
    const fn = stack[i++];
    if (!fn) return done(err);
    try {
      if (err && fn.length === 4) fn(err, req, res, next);
      else if (!err && fn.length < 4) fn(req, res, next);
      else next(err);
    } catch (thrown) {
      next(thrown);
    }
  }
  next();
}
== tests
const go = (stack) => {
  const res = [];
  let end = "not called";
  run(stack, {}, res, (err) => { end = err ? err.message : "clean"; });
  return res.join(" ") + " | " + end;
};
const a = (req, res, next) => { res.push("a"); next(); res.push("a-after"); };
const b = (req, res, next) => { res.push("b"); next(); };
const stop = (req, res) => { res.push("stop"); };
const fail = (req, res, next) => { next(new Error("bad")); };
const boom = () => { throw new Error("boom"); };
const catcher = (err, req, res, next) => { res.push("caught:" + err.message); };
const passOn = (err, req, res, next) => { res.push("saw"); next(err); };
const recover = (err, req, res, next) => { res.push("fixed"); next(); };
check("runs in order, and next() returns", go([a, b, stop]), "a b stop a-after | not called");
check("a function that does not call next ends it", go([stop, b]), "stop | not called");
check("falling off the end calls done", go([b]), "b | clean");
check("next(err) skips ordinary functions", go([fail, b, catcher]), "caught:bad | not called");
check("error handlers are skipped without an error", go([catcher, stop]), "stop | not called");
check("a throw becomes an error", go([boom, b, catcher]), "caught:boom | not called");
check("an unhandled error reaches done", go([fail, b]), " | bad");
check("an error handler can pass it on", go([boom, passOn, b, catcher]), "saw caught:boom | not called");
check("next() from an error handler goes back to normal", go([fail, recover, catcher, stop]), "fixed stop | not called");
== hint
Keep an index outside `next`. Each call to `next` takes one function and moves the index on.
== hint
`fn.length` is the number of parameters a function declares.
== hint
There are three cases: an error and a 4-argument function (call it), no error and a shorter one (call it), anything else (call `next(err)` to skip). Wrap the calls in `try`.
== wrong
function run(stack, req, res, done) {
  let i = 0;
  function next(err) {
    const fn = stack[i++];
    if (!fn) return done(err);
    if (err && fn.length === 4) fn(err, req, res, next);
    else if (!err && fn.length < 4) fn(req, res, next);
    else next(err);
  }
  next();
}
== wrong
function run(stack, req, res, done) {
  let i = 0;
  function next(err) {
    const fn = stack[i++];
    if (!fn) return done(err);
    try {
      if (err) {
        if (fn.length === 4) fn(err, req, res, next);
        else next(err);
      } else fn(req, res, next);
    } catch (thrown) {
      next(thrown);
    }
  }
  next();
}
== why
That is the core of Express's router. Path and method matching are a filter in front of the call. Express 5 also watches for a returned promise and passes its rejection to `next`.
@end

@deep Wildcards in Express 5
Tutorials written for Express 4 use a bare `*`. Express 5 refuses it and wants a name: `/files/*splat` matches `/files/a/b`, and `/files/{*splat}` matches `/files/` as well. Optional parts go in braces: `/:file{.:ext}`.
@end

@why Why one small shape
Every step is a function of the request, the response and "carry on". Logging, parsing, sign-in checks and your own routes all fit it, so people publish them as packages and you stack them in any order. The price is that order becomes your job: nothing warns you that a check sits below the route it was meant to guard.
@end

@ask
? Is Express still a sensible choice?
It's what you're most likely to meet in existing Node code, and version 5 is maintained. New projects also pick Hono, Fastify or NestJS.
? When do I use a router?
When a group of routes shares a prefix or some middleware, such as everything under `/admin`. It usually gets its own file.
? An error happens after part of the reply is sent. Now what?
The status can't change any more. In your error handler, check `res.headersSent` and call `next(err)` if it is true. Express then closes the connection.
@end

@card How does Express know a function is an error handler? :: It takes four arguments: `(err, req, res, next)`.
@card What happens if middleware neither answers nor calls `next()`? :: The request hangs.
@card Does sending a reply stop the handler? :: No. Use `return`, or a second send will throw.
