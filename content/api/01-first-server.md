---
title: Your first server
goal: Follow one request from the address bar to the response, and write the code that answers it.
min: 20
v: 2
needs: work/http, js/async
---
A café wants its menu on its website, and the same list in an app. You've written the part that asks for it, with `fetch`. Nobody has written the part that answers. That part is yours now.

@pic Where each piece of code runs
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="30" width="190" height="160" rx="12"/>
  <text x="105" y="60">Visitor's browser</text>
  <rect class="box" x="30" y="90" width="150" height="50" rx="8"/>
  <text class="code" x="105" y="121">fetch('/menu')</text>
  <text class="soft" x="105" y="170">what you've written</text>
  <rect class="main" x="260" y="30" width="190" height="160" rx="12"/>
  <text x="355" y="60">The café's computer</text>
  <rect class="mark" x="280" y="90" width="150" height="50" rx="8"/>
  <text x="355" y="121">your server</text>
  <text class="soft" x="355" y="170">what you'll write</text>
  <path d="M204 105h40"/>
  <path class="solid" d="M244 97l12 8-12 8z"/>
  <path d="M256 128h-40"/>
  <path class="solid" d="M216 120l-12 8 12 8z"/>
</svg>
== alt
On the left, the visitor's browser runs the fetch you wrote. On the right, the café's computer runs your server, which answers it.
@end

@quiz A friend says "our server is down". What has stopped?
- A special kind of computer that only companies own | Servers are often big machines in a rack, but the laptop you're on can run one too.
+ A program that was waiting for requests, or the machine or network it needs | Right. "Server" first means the program. People use the word for the machine as well, which is why "down" can mean either.
- The website's HTML files | Files don't answer anything. Some program has to read them and send them.
@end

## A program that waits

A **server** is a program that starts, asks the operating system for a port, and then waits. When a request arrives at that port, the program's code runs, sends an answer, and goes back to waiting.

**Node** is the program that runs JavaScript outside a browser, so your code can do this. Here is a server for the café.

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
`createServer` keeps your function and `listen(3000)` takes port 3000. From then on, every request calls that one function, whatever its path. It gets two objects: `req`, what arrived, and `res`, the answer you're writing.
@end

### The pieces

@anatomy js The whole idea in one line
createServer((req, res) => res.end('hi')).listen(3000);
== part createServer :: Make a server | Keeps your function for later.
== part req :: What arrived | The method, the address, the headers and the body.
== part res :: The answer | You fill it in and send it.
== part end :: Send | Finishes the response.
== part listen(3000) :: Wait | Take port 3000 and start.
@end

`res.writeHead` sets the status and headers in one go.

On your own computer, save the demo as `server.js`, run `node server.js`, and open `http://localhost:3000`. The name `localhost` means "this computer".

@quiz A handler runs `console.log("A")` at the top of the file and `console.log("B")` inside the request function. The server starts once and gets three requests. What is printed?
- A and B three times each | The file is run once, when you start the program. Only the function runs again.
+ A once, then B three times | Right. Starting the program and handling a request are different moments. A database connection made at the top is made once and shared.
- A once and B once | The function is called for every request, not only for the first.

@end

## From Enter to your function

Suppose the café's server is public and someone types `https://kettle.example/menu?veg=1`. A lot happens before your function is called.

@flow Before any of your code runs
== between Browser | DNS | Café's computer
== steps
1 > 2 where is kettle.example?
2 > 1 203.0.113.7
1 > 3 connect, then secure the connection
1 > 3 GET /menu?veg=1 and headers
3 . your function is called
3 > 1 status, headers, body
@end

Networks deliver to a number, the machine's **IP address**, so the browser first asks **DNS** for the one behind the name. Then it opens a **TCP** connection, a two-way channel that delivers bytes in order. For `https` it sets up TLS on top.

@pic What happens on the café's computer
<svg viewBox="0 0 460 250">
  <rect class="dash" x="10" y="10" width="440" height="230" rx="12"/>
  <text class="soft" x="230" y="34">the café's computer</text>
  <rect class="box" x="30" y="50" width="400" height="44" rx="8"/>
  <text x="230" y="77">operating system: traffic for port 443</text>
  <rect class="box" x="30" y="112" width="400" height="112" rx="8"/>
  <text x="230" y="138">Node: reads the text, builds req and res</text>
  <rect class="main" x="90" y="156" width="280" height="50" rx="8"/>
  <text x="230" y="187">your function</text>
  <path d="M230 94v10"/>
  <path class="solid" d="M223 102l7 10 7-10z"/>
</svg>
== alt
The operating system receives the traffic for the port and hands it to Node, which builds req and res and calls your function.
@end

When your function answers, the connection usually stays open, so the next file doesn't pay for DNS and set-up again. Node adds a `Content-Length` header, or sends the body in sized pieces, so the browser knows where it ends.

@order text Put the journey in order, from the address bar to your reply.
== lines
The browser asks DNS for the address of `kettle.example`
The browser opens a connection to that address
The two sides set up TLS
The browser sends the request line and headers
Node builds `req` and `res` and calls your function
Your function ends the response
== why
Each step needs the one before. The path is only read by your program at the very end, and DNS never sees it.
@end

## One program, many requests

A running program is a **process**. One process serves every visitor, and Node runs your JavaScript on one **thread**, which means one line at a time.

So what happens when a second request arrives while the first is waiting for a **database**, the program that stores your data?

@flow Two requests that overlap
== between Request A | Your server | Request B
== steps
1 > 2 GET /orders/1
2 . await: A is set aside
3 > 2 GET /orders/2
2 . await: B is set aside
2 > 3 B's data came first: reply
2 > 1 A's data arrives: reply
== note
`await` pauses one request's function. The server stays free.
@end

@predict js This time one handler calculates and doesn't wait. What does this print?
async function handle(name, work) {
  console.log("start " + name);
  await work();
  console.log("answer " + name);
}
const database = () => new Promise((done) => setTimeout(done, 10));
const bigSum = async () => { const end = Date.now() + 100; while (Date.now() < end) {} };
handle("A", database);
handle("B", bigSum);
await sleep(200);
== options
start A\nstart B\nanswer A\nanswer B
start A\nstart B\nanswer B\nanswer A
start A\nanswer A\nstart B\nanswer B
== output
start A
start B
answer B
answer A
== why
A's data was ready after 10 milliseconds, but B's loop held the only thread for 100. A function marked `async` still runs on that thread until it waits for something. While one request calculates, every other request stands still.
@end

### What is shared

One thread is a trade. Two lines never run at the same instant, and waiting on thousands of slow callers is cheap. A heavy calculation blocks everyone.

Variables **outside** your function are shared by all requests and last until the program restarts. Below, `saveVisit` stands for a slow write to the database.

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
`name` belongs to one request but lives where all requests can reach it. During the `await`, the next request overwrites it. Declare it with `const` inside the function.
@end

## Choose what to answer

`req.url` holds the path **and** the query. To take it apart, give it to `URL` with a made-up base, since `URL` needs a full address.

@anatomy js Reading the address
const url = new URL(req.url, 'http://localhost');
== part req.url :: What arrived | Such as `/menu?veg=1`.
== part 'http://localhost' :: Base | Only there to make it a full address.
== part url :: Result | `url.pathname` is `/menu`, and `url.searchParams.get('veg')` is `'1'`.
@end

@rule Answering a request
1. Every path through your function ends the response, with `res.end`.
2. It ends it once. After an early answer, `return`.
3. Set the status and headers before the body.
4. An unknown path gets `404`. A known path with a method it doesn't support gets `405`, with an `allow` header listing the ones it does.
@end

@web api The café menu
Make `GET /menu` answer with the `menu` list as JSON. With `?veg=1`, send only the vegetarian dishes. Follow the rule above for other paths and methods.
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
Path, then method, then input, and each branch answers once. A **framework** is a library that handles routine work like this for you. You'll meet one soon that does this, so you don't write these `if`s by hand.
@end

## Read the body

A body doesn't arrive in one piece. `req` is a **stream**: it hands you the data in pieces as they come in. Collect them all, then parse.

@pic The body arrives in pieces
<svg viewBox="0 0 460 160">
  <rect class="box" x="10" y="20" width="110" height="44" rx="8"/>
  <text class="code" x="65" y="47">{"drin</text>
  <rect class="box" x="175" y="20" width="110" height="44" rx="8"/>
  <text class="code" x="230" y="47">k": "c</text>
  <rect class="box" x="340" y="20" width="110" height="44" rx="8"/>
  <text class="code" x="395" y="47">hai"}</text>
  <path d="M65 68v24h330v-24M230 68v36"/>
  <path class="solid" d="M223 104l7 10 7-10z"/>
  <rect class="main" x="110" y="116" width="240" height="36" rx="8"/>
  <text class="code" x="230" y="139">{"drink": "chai"}</text>
</svg>
== alt
Three pieces of text arrive one after another and are joined into the whole body.
@end

```js
req.setEncoding('utf8'); // keeps a letter split across pieces whole
let text = '';
for await (const chunk of req) text += chunk;
const order = JSON.parse(text); // throws on bad text
```

Two things can go wrong. A caller can send something huge and fill your memory, so count bytes with `Buffer.byteLength` and answer `413` past a limit. And `node:http` doesn't catch errors from an `async` function: an unhandled rejection stops the whole process.

@web api Take an order
`POST /orders` receives JSON such as `{"drink": "chai"}`. Reply `201` (created) with `{"id": 1, "drink": "chai"}`, counting up. A body that isn't valid JSON, or has no `drink` text, gets `400`, and a body over 1000 **bytes** gets `413`. Another method on `/orders` gets `405` with an `allow` header, and another path gets `404`.
== file server.js
import { createServer } from 'node:http';
import { Buffer } from 'node:buffer'; // Buffer.byteLength(text) counts bytes

let nextId = 1;

createServer((req, res) => {
  const order = JSON.parse(req.body);
  res.end(JSON.stringify(order));
}).listen(3000);
== solve server.js
import { createServer } from 'node:http';
import { Buffer } from 'node:buffer';

const LIMIT = 1000;
let nextId = 1;

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname !== '/orders') return send(res, 404, { error: 'Not found' });
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST' }, { allow: 'POST' });

  req.setEncoding('utf8');
  let text = '';
  let size = 0;
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk);
    if (size <= LIMIT) text += chunk;
  }
  if (size > LIMIT) return send(res, 413, { error: 'The order is too large' });

  let order;
  try {
    order = JSON.parse(text);
  } catch {
    return send(res, 400, { error: 'The body is not valid JSON' });
  }
  if (typeof order?.drink !== 'string') return send(res, 400, { error: 'drink is required' });
  send(res, 201, { id: nextId++, drink: order.drink });
}).listen(3000);
== wrong server.js | parsing without a try, so a broken body is never answered
import { createServer } from 'node:http';
import { Buffer } from 'node:buffer';

let nextId = 1;

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  if (req.url !== '/orders') return send(res, 404, {});
  if (req.method !== 'POST') return send(res, 405, {}, { allow: 'POST' });
  let text = '';
  for await (const chunk of req) text += chunk;
  if (Buffer.byteLength(text) > 1000) return send(res, 413, {});
  const order = JSON.parse(text);
  if (typeof order?.drink !== 'string') return send(res, 400, {});
  send(res, 201, { id: nextId++, drink: order.drink });
}).listen(3000);
== wrong server.js | counting characters, when one character can be several bytes
import { createServer } from 'node:http';

let nextId = 1;

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  if (req.url !== '/orders') return send(res, 404, {});
  if (req.method !== 'POST') return send(res, 405, {}, { allow: 'POST' });
  req.setEncoding('utf8');
  let text = '';
  for await (const chunk of req) text += chunk;
  if (text.length > 1000) return send(res, 413, {});
  let order;
  try {
    order = JSON.parse(text);
  } catch {
    return send(res, 400, {});
  }
  if (typeof order?.drink !== 'string') return send(res, 400, {});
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
  expect((await api.post('/orders', 'null')).status).toBe(400);
});
test('a body over 1000 bytes gets 413, even with fewer than 1000 characters', async () => {
  expect((await api.post('/orders', { drink: 'x'.repeat(3000) })).status).toBe(413);
  expect((await api.post('/orders', { drink: 'é'.repeat(600) })).status).toBe(413);
});
test('GET /orders gets 405 and names POST', async () => {
  const r = await api.get('/orders');
  expect(r.status).toBe(405);
  expect(r.headers.allow).toContain('POST');
});
test('other paths get 404', async () => {
  expect((await api.get('/nothing')).status).toBe(404);
});
== hint
Check the path and method before reading anything. Then make the function `async` and collect the body with `for await`.
== hint
Add `Buffer.byteLength(chunk)` to a running total, and only keep the chunk while the total is within the limit.
== hint
Put `JSON.parse` inside `try` and answer `400` from the `catch`. The text `null` parses fine, so read the drink with `order?.drink`.
== why
400 and 413 tell the caller that their request is the problem and they can fix it. Everyone else is still being served. The letter `é` takes two bytes in UTF-8, so a limit on memory has to count bytes.
@end

@deep Settings, package.json and newer HTTP
On your computer, `process.env` holds the environment variables, always as text. `process.env.PORT ?? 3000` lets the host choose the port. `node --env-file=.env server.js` reads a `.env` file first.

A project's `package.json` can name commands: `"scripts": { "dev": "node --watch --env-file=.env server.js" }` runs with `npm run dev`, and `"type": "module"` says your files use `import`.

HTTP/2 and HTTP/3 keep the same methods, statuses and headers in a binary form. Your handler sees the same ideas in all three.
@end

@ask
? Why can't two programs use the same port?
The system has to know which one gets a connection. The second fails to start with `EADDRINUSE`, which often means an old copy of your server is still running.
? An interviewer asks how Node serves many users on one thread. What do you say?
Waiting doesn't occupy the thread: at each `await` the request is set aside and others run. Then add the limit: a long calculation blocks everyone, so it belongs in a worker or another process.
? Is this how companies write servers?
Mostly they use a framework on top of this. Knowing what's below helps when the framework surprises you.
@end

@card What happens if a Node handler never calls `res.end`? :: The request hangs. Every path through the code has to finish the response once.
@card Why is data for one request kept inside the handler? :: One process serves everyone, so outer variables are shared and another request can overwrite them during an `await`.
@card What does `await` pause in a server? :: Only that request's function. A long calculation, with no waiting, blocks every request.
