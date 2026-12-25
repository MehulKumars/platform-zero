---
title: Live updates
goal: Push updates to open pages with server-sent events or WebSockets, and pick the right one.
min: 16
needs: api/express, js/async
---
A café's kitchen screen must show each new order. In ordinary HTTP the page asks and the server answers. The server can't speak first. The oldest way round that is to keep asking, which is called **polling**.

@demo html Asking again and again
Watch the network panel. No order is ever placed.
== file index.html
<!doctype html>
<html lang="en">
  <head><title>Kitchen</title></head>
  <body>
    <p id="status">Checking...</p>
    <script src="app.js"></script>
  </body>
</html>
== file app.js
const status = document.querySelector('#status');

const timer = setInterval(async () => {
  const orders = await (await fetch('/orders')).json();
  status.textContent = orders.length + ' orders';
}, 500);

setTimeout(() => clearInterval(timer), 10000);
== file server.js
import express from 'express';

let asked = 0;
const app = express();

app.get('/orders', (req, res) => {
  console.log('request', ++asked);
  res.json([]);
});

app.listen(3000);
== tests
test('the page keeps asking although nothing changes', async () => {
  await wait(1700);
  expect(logs()).toContain('request 3');
});
== why
Polling is simple, and fine for something that may be a minute old. For a kitchen it's a choice between late orders and a stream of requests that mostly say "nothing new".
@end

**Server-sent events** (SSE) keep one response open and write to it whenever there's news. Each message is a few lines of text ending in a blank line:

```
id: 7
data: {"item": "Soup"}

```

In the browser, `new EventSource('/events')` reads it. If the line drops, the browser reconnects by itself and sends the last `id` it saw in a `Last-Event-ID` header, so you can send what was missed.

@web html Send orders to every screen
`GET /events` must stay open. It sends the orders newer than `Last-Event-ID` (all of them without it), then each new one as it arrives, with `id` and JSON `data`. Forget a screen when its response closes. `GET /screens` answers `{"open": 2}`, the number of screens connected now.
== file server.js
import express from 'express';

const orders = [];
const app = express();
app.use(express.json());

app.get('/events', (req, res) => {
  res.json(orders);
});

app.post('/orders', (req, res) => {
  const order = { id: orders.length + 1, item: req.body.item };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(3000);
== lock index.html
<!doctype html>
<html lang="en">
  <head><title>Kitchen</title></head>
  <body>
    <form>
      <label>Item <input name="item" required></label>
      <button>Order</button>
    </form>
    <ul id="orders"></ul>
    <script src="app.js"></script>
  </body>
</html>
== lock app.js
const list = document.querySelector('#orders');

new EventSource('/events').onmessage = (event) => {
  const order = JSON.parse(event.data);
  const line = document.createElement('li');
  line.textContent = '#' + order.id + ' ' + order.item;
  list.append(line);
};

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  fetch('/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ item: event.target.elements.item.value }),
  });
  event.target.reset();
});
== solve server.js
import express from 'express';

const orders = [];
const screens = new Set();
const app = express();
app.use(express.json());

const send = (res, order) => res.write(`id: ${order.id}\ndata: ${JSON.stringify(order)}\n\n`);

app.get('/events', (req, res) => {
  res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
  const last = Number(req.get('last-event-id') ?? 0);
  res.flushHeaders(); // tell the browser it's connected, even with nothing to send
  for (const order of orders) if (order.id > last) send(res, order);
  screens.add(res);
  res.on('close', () => screens.delete(res));
});

app.get('/screens', (req, res) => res.json({ open: screens.size }));

app.post('/orders', (req, res) => {
  const order = { id: orders.length + 1, item: req.body.item };
  orders.push(order);
  for (const screen of screens) send(screen, order);
  res.status(201).json(order);
});

app.listen(3000);
== wrong server.js | remembering only the newest screen
import express from 'express';

const orders = [];
let screen;
const app = express();
app.use(express.json());
const send = (res, order) => res.write(`id: ${order.id}\ndata: ${JSON.stringify(order)}\n\n`);

app.get('/events', (req, res) => {
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  const last = Number(req.get('last-event-id') ?? 0);
  for (const order of orders) if (order.id > last) send(res, order);
  screen = res;
  res.on('close', () => { screen = undefined; });
});

app.get('/screens', (req, res) => res.json({ open: screen ? 1 : 0 }));

app.post('/orders', (req, res) => {
  const order = { id: orders.length + 1, item: req.body.item };
  orders.push(order);
  if (screen) send(screen, order);
  res.status(201).json(order);
});

app.listen(3000);
== wrong server.js | sending the whole history to a screen that only missed a little
import express from 'express';

const orders = [];
const screens = new Set();
const app = express();
app.use(express.json());
const send = (res, order) => res.write(`id: ${order.id}\ndata: ${JSON.stringify(order)}\n\n`);

app.get('/events', (req, res) => {
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  for (const order of orders) send(res, order);
  screens.add(res);
  res.on('close', () => screens.delete(res));
});

app.get('/screens', (req, res) => res.json({ open: screens.size }));
== wrong server.js | never forgetting a screen that has gone
import express from 'express';

const orders = [];
const screens = new Set();
const app = express();
app.use(express.json());
const send = (res, order) => res.write(`id: ${order.id}\ndata: ${JSON.stringify(order)}\n\n`);

app.get('/events', (req, res) => {
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  const last = Number(req.get('last-event-id') ?? 0);
  for (const order of orders) if (order.id > last) send(res, order);
  screens.add(res);
});

app.get('/screens', (req, res) => res.json({ open: screens.size }));

app.post('/orders', (req, res) => {
  const order = { id: orders.length + 1, item: req.body.item };
  orders.push(order);
  for (const screen of screens) send(screen, order);
  res.status(201).json(order);
});

app.listen(3000);
== tests
const listen = () => {
  const got = [];
  new EventSource('/events').onmessage = (e) => got.push(JSON.parse(e.data).item);
  return got;
};
const order = (item) => api.post('/orders', { item });
const read = async (headers) => {
  const reader = (await fetch('/events', { headers })).body.getReader();
  const decoder = new TextDecoder();
  const enough = wait(300);
  let text = '';
  for (;;) {
    const chunk = await Promise.race([reader.read(), enough]);
    if (!chunk || chunk.done) return text;
    text += decoder.decode(chunk.value);
  }
};

test('two open screens both get a new order', async () => {
  const kitchen = listen();
  const counter = listen();
  await wait(50);
  await order('Soup');
  await waitFor(() => expect([kitchen, counter]).toEqual([['Soup'], ['Soup']]));
});
test('each message has an id and JSON data', async () => {
  await order('Soup');
  const text = await read({});
  expect(text).toMatch(/^id: 1$/m);
  expect(text).toMatch(/^data: \{.*"Soup".*\}\n$/m);
});
test('a screen that comes back gets only what it missed', async () => {
  await order('Soup');
  await order('Toast');
  await order('Cake');
  const text = await read({ 'last-event-id': '1' });
  expect(text).toContain('Toast');
  expect(text).toContain('Cake');
  expect(text).not.toContain('Soup');
});
test('closed screens are removed', async () => {
  const open = async () => (await api.get('/screens')).data.open;
  await wait(100);
  const before = await open(); // the page's own screen
  const one = new EventSource('/events');
  const two = new EventSource('/events');
  await wait(100);
  await waitFor(async () => expect(await open()).toBe(before + 2));
  one.close();
  two.close();
  await wait(100);
  await waitFor(async () => expect(await open()).toBe(before));
});
== hint
Start with `res.writeHead(200, { 'content-type': 'text/event-stream' })`, and don't call `end`.
== hint
Keep a `Set` of open responses. A new order is written to every one of them.
== hint
`res.write('id: 1\ndata: ...\n\n')`. The missed orders are those with `id` above `Number(req.get('last-event-id') ?? 0)`.
== why
Without the cleanup, every page ever opened stays in the set and you keep writing to dead connections. `flushHeaders` sends the headers at once, so a screen with nothing to catch up on still knows it's connected. Behind a proxy, also send a comment line such as `: ping` now and then, so the quiet connection isn't cut.
@end

SSE goes one way. A **WebSocket** is a single connection where both sides can send at any time, which suits chat, shared editing and games. The server groups connections into **rooms** so that a message reaches the right people.

@web html Two rooms
The path picks the room: `/kitchen` or `/bar`. A message `{"text": "..."}` goes to everyone in the sender's room, sender included, in the same shape. Ignore anything that isn't that.
== file server.js
import express from 'express';
import { WebSocketServer } from 'ws';

const server = express().listen(3000);
const wss = new WebSocketServer({ server });

wss.on('connection', (socket, req) => {
  socket.on('message', (data) => {
    const { text } = JSON.parse(data);
    for (const client of wss.clients) client.send(JSON.stringify({ text }));
  });
});
== lock index.html
<!doctype html>
<html lang="en">
  <head><title>Staff chat</title></head>
  <body>
    <p>You're in the kitchen.</p>
    <form><label>Message <input name="text" required></label> <button>Send</button></form>
    <ul id="messages"></ul>
    <script src="app.js"></script>
  </body>
</html>
== lock app.js
const socket = new WebSocket('ws://localhost:3000/kitchen');

socket.onmessage = (event) => {
  const line = document.createElement('li');
  line.textContent = JSON.parse(event.data).text;
  document.querySelector('#messages').append(line);
};

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  socket.send(JSON.stringify({ text: event.target.elements.text.value }));
  event.target.reset();
});
== solve server.js
import express from 'express';
import { WebSocketServer } from 'ws';

const server = express().listen(3000);
const wss = new WebSocketServer({ server });

wss.on('connection', (socket, req) => {
  socket.room = req.url;
  socket.on('message', (data) => {
    let message;
    try {
      message = JSON.parse(data);
    } catch {
      return;
    }
    if (typeof message?.text !== 'string') return;

    for (const client of wss.clients) {
      if (client.room === socket.room && client.readyState === client.OPEN) {
        client.send(JSON.stringify({ text: message.text }));
      }
    }
  });
});
== wrong server.js | sending every message to every connection
import express from 'express';
import { WebSocketServer } from 'ws';

const server = express().listen(3000);
const wss = new WebSocketServer({ server });

wss.on('connection', (socket) => {
  socket.on('message', (data) => {
    let message;
    try { message = JSON.parse(data); } catch { return; }
    if (typeof message?.text !== 'string') return;
    for (const client of wss.clients) client.send(JSON.stringify({ text: message.text }));
  });
});
== wrong server.js | trusting every message to be good JSON
import express from 'express';
import { WebSocketServer } from 'ws';

const server = express().listen(3000);
const wss = new WebSocketServer({ server });

wss.on('connection', (socket, req) => {
  socket.on('message', (data) => {
    const { text } = JSON.parse(data);
    socket.room = req.url;
    for (const client of wss.clients) client.send(JSON.stringify({ text }));
  });
});
== tests
const join = async (room) => {
  const socket = new WebSocket('ws://localhost:3000/' + room);
  const got = [];
  socket.onmessage = (e) => got.push(JSON.parse(e.data).text);
  await new Promise((open) => (socket.onopen = open));
  return { socket, got };
};
const say = (who, text) => who.socket.send(JSON.stringify({ text }));

test('everyone in a room hears it, the sender too', async () => {
  const a = await join('bar');
  const b = await join('bar');
  say(a, 'Two teas');
  await waitFor(() => expect([a.got, b.got]).toEqual([['Two teas'], ['Two teas']]));
});
test('the other room hears nothing', async () => {
  const bar = await join('bar');
  const kitchen = await join('kitchen');
  say(bar, 'Out of ice');
  await wait(50);
  expect(kitchen.got).toEqual([]);
  expect(bar.got).toEqual(['Out of ice']);
});
test('a broken message is ignored without an error', async () => {
  const a = await join('bar');
  a.socket.send('not json');
  a.socket.send('{"text": 5}');
  say(a, 'Still here');
  await waitFor(() => expect(a.got).toEqual(['Still here']));
  expect(errors()).toEqual([]);
});
== hint
`req.url` is the path the socket connected with. Remember it on the socket, as `socket.room`.
== hint
Put `JSON.parse` in `try`, and check that `text` is a string before sending it on.
== why
A real Node server crashes on an error thrown in a message handler, so one bad message would disconnect everyone. On your own server, also listen for each socket's `error` event, and set `maxPayload`, because `ws` accepts very large messages by default. A `Set` per room saves looping over all clients once there are many.
@end

Connections drop: phones change networks and servers restart for each deploy. `EventSource` reconnects for you. A `WebSocket` doesn't.

@web html Come back after a restart
When the connection closes, show `Reconnecting` and open a new one: after half a second, then twice as long each time, at most 8 seconds. Once connected, start again from half a second. After **Leave**, stay away and show `Left`.
== file app.js
const status = document.querySelector('#status');
const socket = new WebSocket('ws://localhost:3000');

socket.onopen = () => { status.textContent = 'Connected'; };
socket.onclose = () => { status.textContent = 'Disconnected'; };
socket.onmessage = (event) => {
  const line = document.createElement('li');
  line.textContent = event.data;
  document.querySelector('#messages').append(line);
};

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  socket.send(event.target.elements.text.value);
  event.target.reset();
});

document.querySelector('#leave').addEventListener('click', () => {
});
== lock index.html
<!doctype html>
<html lang="en">
  <head><title>Order chat</title></head>
  <body>
    <p id="status" role="status">Connecting</p>
    <form><label>Message <input name="text" required></label> <button>Send</button></form>
    <button id="leave" type="button">Leave</button>
    <ul id="messages"></ul>
    <script src="app.js"></script>
  </body>
</html>
== lock server.js
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
const server = app.listen(3000);
const wss = new WebSocketServer({ server });

wss.on('connection', (socket) => socket.on('message', (data) => socket.send('echo: ' + data)));

// Pretend to deploy: drop everybody.
app.post('/restart', (req, res) => {
  for (const client of wss.clients) client.close(1012);
  res.end();
});
app.get('/count', (req, res) => res.json({ open: wss.clients.size }));
== solve app.js
const status = document.querySelector('#status');
let socket;
let delay = 500;
let timer;
let leaving = false;

function connect() {
  socket = new WebSocket('ws://localhost:3000');
  socket.onopen = () => {
    delay = 500;
    status.textContent = 'Connected';
  };
  socket.onmessage = (event) => {
    const line = document.createElement('li');
    line.textContent = event.data;
    document.querySelector('#messages').append(line);
  };
  socket.onclose = () => {
    if (leaving) {
      status.textContent = 'Left';
      return;
    }
    status.textContent = 'Reconnecting';
    timer = setTimeout(connect, delay);
    delay = Math.min(delay * 2, 8000);
  };
}

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (socket.readyState !== WebSocket.OPEN) return;
  socket.send(event.target.elements.text.value);
  event.target.reset();
});

document.querySelector('#leave').addEventListener('click', () => {
  leaving = true;
  clearTimeout(timer); // we may be waiting to reconnect
  status.textContent = 'Left';
  socket.close();
});

connect();
== wrong app.js | opening a new socket without giving it any handlers
const status = document.querySelector('#status');
let socket = new WebSocket('ws://localhost:3000');
let leaving = false;

socket.onopen = () => { status.textContent = 'Connected'; };
socket.onmessage = (event) => {
  const line = document.createElement('li');
  line.textContent = event.data;
  document.querySelector('#messages').append(line);
};
socket.onclose = () => {
  if (leaving) { status.textContent = 'Left'; return; }
  status.textContent = 'Reconnecting';
  setTimeout(() => { socket = new WebSocket('ws://localhost:3000'); }, 500);
};

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  socket.send(event.target.elements.text.value);
});
document.querySelector('#leave').addEventListener('click', () => { leaving = true; socket.close(); });
== wrong app.js | reconnecting even when the person chose to leave
const status = document.querySelector('#status');
let socket;

function connect() {
  socket = new WebSocket('ws://localhost:3000');
  socket.onopen = () => { status.textContent = 'Connected'; };
  socket.onmessage = (event) => {
    const line = document.createElement('li');
    line.textContent = event.data;
    document.querySelector('#messages').append(line);
  };
  socket.onclose = () => { status.textContent = 'Reconnecting'; setTimeout(connect, 500); };
}

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  socket.send(event.target.elements.text.value);
});
document.querySelector('#leave').addEventListener('click', () => { status.textContent = 'Left'; socket.close(); });
connect();
== tests
const status = () => $('#status').textContent;
const connected = () => waitFor(() => expect(status()).toBe('Connected'));
const restart = async () => {
  await connected();
  await api.post('/restart');
  await wait(100);
};

test('it connects', async () => {
  await connected();
});
test('it connects again after a restart', async () => {
  await restart();
  expect(status()).toBe('Reconnecting');
  await connected();
});
test('messages still work afterwards', async () => {
  await restart();
  await connected();
  await user.type(screen.getByLabelText('Message'), 'table 4');
  await user.click(screen.getByRole('button', { name: 'Send' }));
  await waitFor(() => expect($('#messages')).toHaveTextContent('echo: table 4'));
});
test('after Leave it stays away', async () => {
  await connected();
  await user.click(screen.getByRole('button', { name: 'Leave' }));
  await wait(1200);
  expect(status()).toBe('Left');
  expect((await api.get('/count')).data.open).toBe(0);
});
test('Leave also works while it is waiting to reconnect', async () => {
  await restart();
  await user.click(screen.getByRole('button', { name: 'Leave' }));
  await wait(1200);
  expect(status()).toBe('Left');
  expect((await api.get('/count')).data.open).toBe(0);
});
== hint
Put the socket and all its handlers inside a function `connect()`, so that every new socket gets them.
== hint
In `onclose`, call `setTimeout(connect, delay)` and then double `delay`. A flag set by **Leave** tells `onclose` not to.
== hint
**Leave** can be pressed while a timer is waiting. Keep what `setTimeout` returns, so you can `clearTimeout` it.
== why
Waiting longer each time spares a server that's struggling to come back. Messages sent while you were away are gone unless the server keeps them and you ask for them after reconnecting.
@end

@sort Which would you use?
== buckets
Polling
Server-sent events
WebSocket
== items
1 A report that's rebuilt once an hour | Asking now and then costs next to nothing.
2 A parcel's status on a tracking page | News flows one way, and reconnecting comes built in.
3 Two people drawing on the same board | Both send constantly.
2 A build log that scrolls while it runs | A one-way stream of text.
3 A multiplayer card game | Moves go both ways and must arrive quickly.
== why
Take the simplest one that's fast enough. SSE is ordinary HTTP, so your cookies, logs and proxies treat it normally.
@end

@ask
? How do I know who is on a socket?
Check the session cookie when the connection is made, and close it if it's missing. Also check the `Origin` header. Another site's page can open a WebSocket to yours, CORS doesn't stop it, and your user's cookie may go with it.
? What changes with several servers?
Each one only knows its own connections. A shared channel, often Redis publish and subscribe, passes messages between them.
? Is there a limit on SSE?
Over HTTP/1.1 a browser opens only about six connections per site, shared between tabs. HTTP/2 removes that in practice.
@end

@card SSE or WebSocket? :: SSE when only the server sends. WebSocket when both sides send often.
@card What does `Last-Event-ID` do? :: It tells the server where a reconnecting stream stopped, so it can send what was missed.
@card How should a client reconnect? :: After a delay that grows each time, and not after it left on purpose.
