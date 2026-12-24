---
title: Your first server
goal: Write a Node server that answers each request with the right status, headers and body.
min: 16
needs: work/http, js/async
---
You've sent requests. Now you're the one answering them. This server runs for a café. Ask it for `GET /`, then for `GET /anything/else`, and compare what comes back.

@demo api A server in nine lines
Send a few different paths and methods, and read the server's log. Then change the text and send again.
== file server.js
import { createServer } from 'node:http';

const server = createServer((req, res) => {
  console.log(req.method, req.url);
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('Kettle Café is open');
});

server.listen(3000);
== tests
test('every path and method gets the same answer', async () => {
  const a = await api.get('/');
  const b = await api.delete('/anything/else');
  expect(a.text).toBe('Kettle Café is open');
  expect(b.status).toBe(200);
  expect(logs()).toContain('DELETE /anything/else');
});
== why
The server has one function, and every request goes to it. It doesn't know about pages or routes. Deciding what a path means is your job.
@end

**Node** is a program that runs JavaScript outside a browser, so your code can listen on a **port** (a numbered door on the machine) instead of drawing a page. `node:http` is built into it. You'd run this file with `node server.js`.

Your function gets two objects. `req` is what arrived: `req.method`, `req.url`, `req.headers`. `res` is the answer you're writing: a **status**, some **headers**, then the **body**.

@quiz Someone deletes the `res.end(...)` line. What does the caller see?
- An empty page with status 200 | The status is set, but nothing goes out until you write or end the response.
+ Nothing: the request hangs until someone gives up | Right. Node never ends an answer for you. A request that "spins forever" is often a path through your code that forgot to.
- An error saying the response is missing | Nothing throws. That's why this bug is slow to find.

@end

## One process, many requests

There's one copy of your program, and it serves everyone.

@predict js Two people order at almost the same moment. What does this print?
async function handle(name, ms) {
  console.log("start " + name);
  await new Promise((done) => setTimeout(done, ms)); // waiting for a database
  console.log("answer " + name);
}
handle("Asha", 20);
handle("Ben", 5);
await sleep(40);
== options
start Asha\nanswer Asha\nstart Ben\nanswer Ben
start Asha\nstart Ben\nanswer Ben\nanswer Asha
start Asha\nstart Ben\nanswer Asha\nanswer Ben
== output
start Asha
start Ben
answer Ben
answer Asha
== why
While Asha's request waits, Node starts Ben's. Waiting costs almost nothing. Calculating does: a long loop in one handler makes everyone wait.
@end

Because it's one process, a variable outside the handler is shared by all requests, and it stays until the program restarts.

@spot js This server sometimes greets one customer with another's name. Which line causes it?
== code
import { createServer } from 'node:http';

let visits = 0;  ~~ Shared on purpose. A counter for all visitors belongs out here.
let name;  //!!

createServer(async (req, res) => {
  visits += 1;  ~~ No await between reading and writing, so no request can cut in.
  const number = visits;  ~~ Copied into this request's own variable before any waiting.
  name = new URL(req.url, 'http://localhost').searchParams.get('name');
  await saveVisit(name);
  res.end(`Hello ${name}, you are visitor ${number}`);  ~~ It only prints what it's given.
}).listen(3000);
== why
`name` belongs to one request but lives where all requests can reach it. During the `await`, the next request overwrites it. Declare it with `const` inside the handler.
@end

## Choosing what to answer

`req.url` is the path **and** the query string: `/menu?veg=1`. Take it apart with `new URL(req.url, 'http://localhost')`, then look at `.pathname` and `.searchParams`.

@web api The café menu
Make `GET /menu` answer with the `menu` list as JSON. With `?veg=1`, send only vegetarian dishes. An unknown path gets `404`, and another method on `/menu` gets `405` with an `allow: GET` header.
== file server.js
import { createServer } from 'node:http';

const menu = [
  { name: 'Lentil soup', veg: true },
  { name: 'Ham toastie', veg: false },
  { name: 'Carrot cake', veg: true },
];

createServer((req, res) => {
  if (req.url === '/menu') {
    res.end(menu);
  }
}).listen(3000);
== solve server.js
import { createServer } from 'node:http';

const menu = [
  { name: 'Lentil soup', veg: true },
  { name: 'Ham toastie', veg: false },
  { name: 'Carrot cake', veg: true },
];

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname !== '/menu') return send(res, 404, { error: 'Not found' });
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET' }, { allow: 'GET' });
  const veg = url.searchParams.get('veg') === '1';
  send(res, 200, veg ? menu.filter((dish) => dish.veg) : menu);
}).listen(3000);
== wrong server.js | comparing the whole of req.url, so a query string turns into a 404
import { createServer } from 'node:http';

const menu = [
  { name: 'Lentil soup', veg: true },
  { name: 'Ham toastie', veg: false },
  { name: 'Carrot cake', veg: true },
];

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer((req, res) => {
  if (req.url !== '/menu') return send(res, 404, { error: 'Not found' });
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET' }, { allow: 'GET' });
  send(res, 200, menu);
}).listen(3000);
== tests
test('GET /menu sends all three dishes as JSON', async () => {
  const r = await api.get('/menu');
  expect(r.status).toBe(200);
  expect(r.headers['content-type']).toContain('application/json');
  expect(r.data).toHaveLength(3);
});
test('?veg=1 sends only the vegetarian ones', async () => {
  const r = await api.get('/menu?veg=1');
  expect(r.data.map((d) => d.name)).toEqual(['Lentil soup', 'Carrot cake']);
});
test('an unknown path gets 404', async () => {
  expect((await api.get('/wine')).status).toBe(404);
});
test('POST /menu gets 405 and says what is allowed', async () => {
  const r = await api.post('/menu', {});
  expect(r.status).toBe(405);
  expect(r.headers.allow).toContain('GET');
});
== hint
A body is text or bytes. Turn the list into text with `JSON.stringify`, and set the `content-type` header so the caller knows what it is.
== hint
Build the URL first: `const url = new URL(req.url, 'http://localhost');`. Check `url.pathname`, then `req.method`.
== hint
Put `return` in front of each early answer, so the code below doesn't also try to answer.
== why
Path, then method, then input. Every branch ends the response exactly once. Frameworks exist largely so you don't write these `if`s by hand, and you'll meet one next.
@end

## Reading a body

A request body doesn't arrive in one piece. `req` is a **stream**, so you collect its chunks and parse once they're all here:

```js
req.setEncoding('utf8'); // so a letter split across two chunks stays whole
let text = '';
for await (const chunk of req) text += chunk;
const order = JSON.parse(text); // throws if the caller sent rubbish
```

A real server also stops reading past a size limit, or one huge body can fill its memory.

An error thrown in an `async` handler isn't caught by `node:http`. By default an unhandled rejection stops the whole process, so one bad body could take the café offline.

@web api Take an order
`POST /orders` receives JSON such as `{"drink": "chai"}`. Reply `201` with `{"id": 1, "drink": "chai"}`, counting up for each order. A body that isn't valid JSON, or has no `drink`, gets `400`, and the server keeps running. Any other request gets `404`.
== file server.js
import { createServer } from 'node:http';

let nextId = 1;

createServer((req, res) => {
  const order = JSON.parse(req.body);
  res.end(JSON.stringify(order));
}).listen(3000);
== solve server.js
import { createServer } from 'node:http';

let nextId = 1;

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/orders') return send(res, 404, { error: 'Not found' });
  let text = '';
  for await (const chunk of req) text += chunk;
  let order;
  try {
    order = JSON.parse(text);
  } catch {
    return send(res, 400, { error: 'The body is not valid JSON' });
  }
  if (!order?.drink) return send(res, 400, { error: 'drink is required' });
  send(res, 201, { id: nextId++, drink: order.drink });
}).listen(3000);
== wrong server.js | parsing without a try, so a broken body is never answered
import { createServer } from 'node:http';

let nextId = 1;

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/orders') return send(res, 404, { error: 'Not found' });
  let text = '';
  for await (const chunk of req) text += chunk;
  const order = JSON.parse(text);
  if (!order.drink) return send(res, 400, { error: 'drink is required' });
  send(res, 201, { id: nextId++, drink: order.drink });
}).listen(3000);
== tests
test('a good order gets 201 and a number that counts up', async () => {
  const a = await api.post('/orders', { drink: 'chai' });
  const b = await api.post('/orders', { drink: 'mocha' });
  expect(a.status).toBe(201);
  expect(a.data).toEqual({ id: 1, drink: 'chai' });
  expect(b.data.id).toBe(2);
});
test('broken JSON gets 400 and the server keeps answering', async () => {
  const bad = await api.post('/orders', '{"drink": ', { 'content-type': 'application/json' });
  expect(bad.status).toBe(400);
  expect((await api.post('/orders', { drink: 'chai' })).status).toBe(201);
});
test('an order without a drink gets 400', async () => {
  expect((await api.post('/orders', {})).status).toBe(400);
});
test('other requests get 404', async () => {
  expect((await api.get('/orders')).status).toBe(404);
});
== hint
Make the handler `async`, and collect the text with `for await (const chunk of req)`.
== hint
Put `JSON.parse` inside `try`, and `return` a `400` from the `catch`.
== why
400 means "your request is wrong". The caller can fix it, and everyone else is still being served.
@end

@ask
? Why port 3000?
Habit. Any free port works on your own machine. Ports below 1024 often need extra rights, and in production the host usually tells you which port to use, through `process.env.PORT`.
? Is this how real companies write servers?
Mostly they use a framework on top of this, or of a similar API. Knowing what's below helps when the framework does something you didn't expect.
? Why can't two programs use the same port?
The system needs to know which program gets an incoming connection. The second one fails to start with `EADDRINUSE`, which usually means an old copy of your server is still running.
@end

@card What happens if a Node handler never calls `res.end`? :: The request hangs. Every path through the code has to finish the response once.
@card Why is data for one request kept inside the handler? :: One process serves everyone, so outer variables are shared and another request can overwrite them during an `await`.
@card What does `req.url` contain for `/menu?veg=1`? :: The path and the query string together. Use `new URL` to separate them.
