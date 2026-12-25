---
title: Your first server
goal: Follow one request from the address bar to the response, and write the code that answers it.
min: 30
needs: work/http, js/async
---
You've sent requests from your browser and your own JavaScript. Now you're the one answering them.

@quiz A friend says "our server is down". What exactly has stopped?
- A special kind of computer that only companies own | Servers are often big machines in a rack, but the laptop you're on can run one too.
+ A program that was waiting for requests, or the machine or network it needs | Right. "Server" first means the program. People use the word for the machine as well, which is why "down" can mean either.
- The website's HTML files | Files don't answer anything. Some program has to read them and send them.

@end

## A program that waits

A **server** is a program that starts, asks the operating system for a **port**, and then waits. A port is a number from 1 to 65535 that says which program on a machine a message is for. When a request arrives at that number, the program's code runs, sends an answer, and goes back to waiting.

**Node** is a program that runs JavaScript outside a browser, so your code can do this. Here is a server for a café. Ask it for `GET /`, then for `GET /anything/else`.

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

On your own machine you'd save this as `server.js`, run `node server.js`, and open `http://localhost:3000`. `localhost` is the name every machine has for itself.

## One request, from the address bar and back

Suppose the café's server is public, at `kettle.example`, and someone types `https://kettle.example/menu?veg=1`. A lot happens before your function is called.

@walk text What happens between Enter and the page
== step
| browser has = https://kettle.example/menu?veg=1
The browser takes the address apart. The scheme is `https`, the name is `kettle.example`, the path is `/menu` and the query is `veg=1`. No port is written, so it uses the default for `https`, which is 443.
== step
| IP address = 203.0.113.7
Networks deliver to numbers, called **IP addresses**, and not to names. The browser asks **DNS**, the internet's directory of names, which address belongs to `kettle.example`. It remembers the answer for a while, so it doesn't ask every time.
== step
| connection = TCP to 203.0.113.7, port 443
The browser opens a **TCP connection**: a two-way channel between two programs that delivers bytes in order and resends any that get lost. The two machines exchange a few messages to set it up.
== step
| connection = TCP + TLS
Because the scheme is `https`, the two sides now do a **TLS** handshake, an opening exchange that secures the connection. The server shows a certificate that proves it really is `kettle.example`, and both agree on keys. Everything after this is encrypted.
== step
| sent = request line, headers, blank line
The browser writes the request as text into the channel. The first line says what is wanted, **headers** add details, and a blank line says the headers are over. A `GET` usually has no **body**, the content after that blank line.
== step
| server program = accepts the connection
On the server machine, the operating system sees traffic for port 443 and hands the connection to the program listening there. Node reads the text and builds the `req` object from it.
== step
| your function = called with req and res
Node's **event loop**, the part that waits for things to happen and then runs the matching JavaScript, calls your function. Nothing ran for this request before this moment.
== step
| sent back = status line, headers, blank line, body
`res.writeHead` and `res.end` send the reply: a **status** saying how it went, headers, a blank line and the body.
== step
| connection = still open
The browser shows the reply. The connection usually stays open for the next request, so DNS, TCP and TLS aren't paid again for each file.
@end

On your own machine the address is `http://localhost:3000`, so there's nothing to look up, the port is written out, and there's no TLS. A real site often has another program in front that does the TLS and passes plain HTTP to your Node program.

@order js Put the journey in order. Each line needs something an earlier line made
== lines
const url = new URL("https://kettle.example/menu");
const ip = { "kettle.example": "203.0.113.7" }[url.hostname];
const tcp = "TCP to " + ip;
const tls = "TLS over " + tcp;
console.log("GET " + url.pathname + " sent through " + tls);
== output
GET /menu sent through TLS over TCP to 203.0.113.7
== why
The name is needed to look up the address, the address to connect, the connection to encrypt, and the encrypted channel to send the request. The path is only read by the server at the very end. DNS never sees it.
@end

## The two texts

Here is that exchange as it travels in HTTP/1.1, after TLS has been removed.

@walk text One request and its reply
== code
GET /menu?veg=1 HTTP/1.1
Host: kettle.example
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 69

[{"name":"Lentil soup","veg":true},{"name":"Carrot cake","veg":true}]
== step 1
| req.method = 'GET'
| req.url = '/menu?veg=1'
The **request line**: method, then path with query, then the protocol version. The scheme and host name aren't part of `req.url`.
== step 2 3
| req.headers = { host: 'kettle.example', accept: 'application/json' }
Each header is a name, a colon and a value. `Host` says which site was asked for, because one machine can serve many. Node gives you the names in lower case.
== step 4
The blank line ends the request. There is no body.
== step 5
| res.statusCode = 200
The **status line** of the reply. 200 means it worked.
== step 6 7
| ask: The connection stays open. How does the browser know where this body stops? :: A header gives its length | The server closes the connection | The body ends at a blank line
`Content-Length` counts the bytes in the body. Without it the browser couldn't tell where this reply ends and the next one begins.
== step 9
The body: exactly 69 bytes.
@end

When a server doesn't know the length in advance, it sends the body **chunked** instead: each piece is preceded by its size, and a piece of size 0 says that's all. Node adds `Content-Length` or chunking for you.

@quiz A handler runs `console.log("A")` at the top of the file and `console.log("B")` inside the request function. The server starts once and gets three requests. What is printed?
- A and B three times each | The file is run once, when you start the program. Only the function runs again.
+ A once, then B three times | Right. Starting the program and handling a request are different moments. A database connection made at the top is made once and shared.
- A once and B once | The function is called for every request, not only for the first.

@end

@why Why HTTP looks like this
Each exchange stands alone: the request carries what the server needs, and the protocol itself remembers nothing from the last one. So a server can be restarted, or copied onto ten machines, between two requests. The price is that a caller has to say who it is every single time.

In HTTP/1.1 the messages are also readable text, so anything that can open a connection and write lines can be a client, and you can read a broken exchange with your own eyes.
@end

## One process, many requests

A running program is called a **process**. One process serves every visitor, and Node runs your JavaScript on one **thread**, which means one line at a time. So what happens when a second request arrives while the first is still being handled?

@walk js Two requests that overlap
== code
createServer(async (req, res) => {
  const order = await loadOrder(req.url);
  res.end(order);
});
== step 1
| row Waiting:
The program is idle, waiting for something to arrive.
== step 2
| row Running: request A
A arrives. The function starts, calls `loadOrder` and reaches `await`. The database hasn't answered yet.
== step 2
| row Running:
| row Waiting: request A
`await` puts the rest of A aside and gives the thread back. Nothing is running now.
== step 2
| row Running: request B
| ask: B's order is found first. Which gets its reply first? :: B | A | Both at once
B arrives, and the same function starts again with its own `req`, `res` and `order`.
== step 3
| row Waiting: request A
| row Running: request B
B's data is ready, so B carries on after its `await` and replies.
== step 3
| row Waiting:
| row Running: request A
Then A's data arrives and A replies. `await` paused A's function only, never the server.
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

The one thread is a trade. You never have two lines running at the same instant and changing the same value, and waiting on thousands of slow callers is cheap. Heavy calculation blocks everyone, so long jobs are moved to another thread or process.

Variables outside your function are shared by all requests and last until the program restarts.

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

## Choosing what to answer

`req.url` holds the path **and** the query: `/menu?veg=1`. Take it apart with `new URL(req.url, 'http://localhost')` and look at `.pathname` and `.searchParams`. The second argument is there because `URL` needs a full address, and only the path part is used here.

@rule Answering a request
1. Every path through your function ends the response, with `res.end`.
2. It ends it once. After an early answer, `return`.
3. Set the status and headers before the body.
4. An unknown path gets `404`. A known path with a method it doesn't support gets `405`, with an `allow` header listing the ones it does.
@end

@quiz Someone deletes a `res.end(...)` line. What does the caller of that route see?
- An empty page with status 200 | The status is set, but the reply isn't finished until you end it.
+ The request hangs until someone gives up | Right. Node never ends an answer for you. A request that spins forever is often a path through your code that forgot to.
- An error saying the response is missing | Nothing throws, which is why this bug is slow to find.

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
Path, then method, then input, and each branch answers once. A **framework** is a library that handles routine work like this for you. You'll meet two soon, and they exist largely so you don't write these `if`s by hand.
@end

## Reading a body

A request body doesn't arrive in one piece. `req` is a **stream**, something that hands you data in pieces as they come in, so you collect the pieces and parse once you have them all:

```js
req.setEncoding('utf8'); // a letter split across two pieces stays whole
let text = '';
for await (const chunk of req) text += chunk;
const order = JSON.parse(text); // throws if the caller sent rubbish
```

Two things can go wrong. The caller can send something enormous and fill your memory, so you count the bytes and stop keeping them past a limit, answering `413` (too large). And `node:http` doesn't catch errors from an `async` function: by default, an unhandled rejected promise stops the whole process. One bad body could take the café offline.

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

@deep Newer versions of HTTP
HTTP/2 and HTTP/3 keep the same methods, statuses and headers but send them in a binary form, and they can carry many requests at once over one connection. HTTP/3 runs over a different transport, called QUIC, in place of TCP. Your handler sees the same ideas in all three.
@end

@ask
? Why port 3000?
Habit. Any free port works on your own machine. Ports below 1024 often need extra rights, and in production the host usually tells you which port to use, through an environment variable such as `process.env.PORT`.
? Why can't two programs use the same port?
The system has to know which one gets an incoming connection. The second program fails to start with `EADDRINUSE`, which often means an old copy of your server is still running.
? Is this how companies write servers?
Mostly they use a framework on top of this. Knowing what's below helps when the framework does something you didn't expect.
@end

@card What happens if a Node handler never calls `res.end`? :: The request hangs. Every path through the code has to finish the response once.
@card Why is data for one request kept inside the handler? :: One process serves everyone, so outer variables are shared and another request can overwrite them during an `await`.
@card What does `await` pause in a server? :: Only that request's function. A long calculation, with no waiting, blocks every request.
