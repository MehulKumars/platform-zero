---
title: Live updates
goal: Push updates to open pages, and build a channel that catches up after it drops.
min: 30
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
Polling is simple, and fine for something that may be a minute old. For a kitchen it's a choice between late orders and a stream of requests that mostly say "nothing new". With 50 screens asking twice a second, that's 100 requests every second.
@end

**Long polling** wastes less. The server doesn't answer straight away. It holds the request until there's news, or until a time limit such as 30 seconds, then replies, and the page immediately asks again. News arrives at once, but every message costs a whole request.

## One response that never ends

**Server-sent events** (SSE) go a step further: the server sends one response with the content type `text/event-stream`, keeps it open, and writes to it whenever there's news. The body is plain text.

```
id: 7
event: order
data: {"item": "Soup"}

retry: 10000
: still here

```

@rule The lines of an event stream
| Line | Meaning |
|---|---|
| `data: text` | the message. Several `data` lines are joined with newlines |
| `id: 7` | remembered by the browser as the last event it got |
| `event: order` | a name for this event. Without it the name is `message`, which is what `onmessage` hears |
| `retry: 10000` | wait this many milliseconds before reconnecting |
| `: anything` | a comment, ignored |
| empty line | **the end of an event**. Only now is it delivered |
@end

In the browser, `new EventSource('/events')` reads this. If the connection drops, the browser reconnects by itself and sends the last `id` it saw in a `Last-Event-ID` header, so you can send what was missed.

@quiz The server writes `data: Soup\ndata: Toast\n\ndata: Cake\n` and then nothing more. What has `onmessage` received?
+ One message: `Soup`, a newline, `Toast` | Right. The empty line ends the first event. `Cake` has none after it yet, so it's still waiting.
- Three messages: `Soup`, `Toast`, `Cake` | A line isn't a message. An empty line is what ends one.
- Two messages: `Soup` with `Toast`, then `Cake` | `Cake` needs an empty line after it. Forgetting the second `\n` is the usual reason a stream seems dead.

@end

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
Without the cleanup, every page ever opened stays in the set and you keep writing to dead connections. `flushHeaders` sends the headers at once, so a screen with nothing to catch up on still knows it's connected. Writing each new order to every open response is called **broadcasting**.
@end

A proxy between you and the browser may cut a connection that stays quiet, and a phone that leaves the network may never say goodbye. So servers send a **heartbeat**, a tiny message at a steady pace, such as the comment `: ping` every 15 seconds. A failed or unanswered heartbeat shows that the connection is dead.

## Both directions

SSE goes one way. A **WebSocket** is a single connection where both sides can send at any time, which suits chat, shared editing and games. It starts as an HTTP request asking to change protocol.

```http
GET /kitchen HTTP/1.1
Host: cafe.example
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
Origin: https://cafe.example

HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

`101` means "agreed, we now speak something else". The `Accept` value is worked out from the key, which shows the server understood the request. After the empty line, the same connection carries **messages** both ways, with no headers on each.

The server groups connections into **rooms** so that a message reaches the right people.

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

## Who is on the line?

The first request is the moment to check identity. A browser sends your site's cookies with it, so read the session there and close the connection if there's none.

It also sends `Origin`, the site the page came from. **CORS does not apply to WebSockets**: a page on another site can open one to your server and read everything that comes back. If your cookie goes along, that page is acting as your user. Compare `Origin` with your own addresses and refuse the rest.

@quiz Your socket server checks the session cookie and nothing else. You've set strict CORS headers on every route. A page on `evil.example` opens a WebSocket to you in a victim's browser, and the cookie is sent. What happens?
+ It's accepted, and the page can send and read as the victim | Right. The cookie is valid and nobody looked at `Origin`.
- The browser blocks it because of the CORS headers | CORS covers `fetch` and friends. The browser lets the socket through and leaves the decision to you.
- It fails because another site can't open sockets | Any page may try. The server decides.

@end

Whether a cookie goes along depends on its `SameSite` setting, from the sessions lesson. It's a second defence, and it doesn't separate subdomains of one site, so keep the `Origin` check.

## Staying connected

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

A silent cut may not fire `close` at all. The `ws` package's heartbeat is a **ping** frame that the other end answers automatically with a **pong**. On your own server, ping every 30 seconds, and `terminate()` any socket that hasn't answered the previous one. Here the preview has no ping.

The opposite problem is a connection that's alive but slow. `send` doesn't wait: what can't go out yet piles up in your server's memory. This is **backpressure**. Check `socket.bufferedAmount`, the bytes still waiting, and when it grows large, drop updates that a newer one replaces, or close that connection and let it catch up later.

## More than one server

Each server knows only its own connections. If an order arrives at server A, a screen connected to server B hears nothing. The servers need a shared go-between that they **publish** messages to and **subscribe** to, such as Redis publish and subscribe.

@code js Write a publish and subscribe hub
`createHub()` returns `subscribe(topic, fn)`, which returns a function that unsubscribes, and `publish(topic, message)`, which calls every subscriber of that topic and returns how many succeeded. A subscriber that throws must not stop the others. Unsubscribing twice does no harm.
== starter
function createHub() {
  const topics = new Map();
  return {
    subscribe(topic, fn) {
      topics.set(topic, fn);
      return () => topics.delete(topic);
    },
    publish(topic, message) {
      topics.get(topic)?.(message);
      return 1;
    },
  };
}
== solution
function createHub() {
  const topics = new Map();
  return {
    subscribe(topic, fn) {
      if (!topics.has(topic)) topics.set(topic, new Set());
      topics.get(topic).add(fn);
      return () => topics.get(topic).delete(fn);
    },
    publish(topic, message) {
      let delivered = 0;
      for (const fn of topics.get(topic) ?? []) {
        try {
          fn(message);
          delivered++;
        } catch {
          // One broken subscriber is its own problem.
        }
      }
      return delivered;
    },
  };
}
== tests
const hub = createHub();
const a = [];
const b = [];
const leaveA = hub.subscribe("orders", (m) => a.push(m));
hub.subscribe("orders", () => { throw new Error("closed socket"); });
hub.subscribe("orders", (m) => b.push(m));
check("everyone on the topic hears it", [hub.publish("orders", "Soup"), a, b], [2, ["Soup"], ["Soup"]]);
check("another topic has no one", hub.publish("bar", "Tea"), 0);
leaveA();
leaveA();
hub.publish("orders", "Cake");
check("after leaving, no more messages", [a, b], [["Soup"], ["Soup", "Cake"]]);
== hint
One topic has many subscribers, so the map's values need to be collections. A `Set` makes removing one straightforward.
== hint
Put the `try` inside the loop, around a single call.
== why
A shared hub works the same way across a network: each server subscribes once and passes what it hears to its own sockets. Redis publish and subscribe doesn't keep messages, so a server that's away misses them.
@end

## Catching up

No channel here promises delivery. A message written just as the network drops is gone, and `send` doesn't tell you. What saves you is numbering: give every change a **sequence number** that counts up, keep the recent ones, and let a returning client say where it got to.

@walk text Three events missed
== step
| server = seq 4, keeps 1 to 4
| client = has up to 4
Both sides agree.
== step
| client = offline, has up to 4
The phone enters a lift.
== step
| server = seq 7, keeps 3 to 7
Orders 5, 6 and 7 arrive. The server keeps only the last five.
== step
| client = reconnects, lastSeen=4
The client says the last number it applied.
== step
| ask: What should the server send? :: events 5, 6 and 7 | everything it keeps, 3 to 7 | only event 7
| client = has up to 7
Numbers 5 to 7 are all still kept, so it replays exactly those.
== step
| server = seq 20, keeps 16 to 20
| client = reconnects, lastSeen=7
After a long absence, events 8 to 15 are gone. Replaying 16 to 20 would leave a hole nobody notices.
== step
| client = replaced with the current list, at 20
So the server sends a **snapshot**, the whole current state with its sequence number, and the client replaces what it had.
@end

@web api Resume where you left off
A client connects to `ws://localhost:3000/?lastSeen=4`. If every event after 4 is still in `history`, send each one as `{"type":"event","seq":5,"item":"..."}`, and nothing if it missed none. Otherwise send `{"type":"snapshot","seq":7,"items":[...]}`: when events are gone, when there's no `lastSeen`, or when it's higher than your own `seq` (the server restarted). After that, every client gets new events.
== file server.js
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
app.use(express.json());
const server = app.listen(3000);
const wss = new WebSocketServer({ server });

const items = [];   // the whole current list
const history = []; // the last 5 events only
let seq = 0;

app.post('/orders', (req, res) => {
  const event = { type: 'event', seq: ++seq, item: req.body.item };
  items.push(event.item);
  history.push(event);
  if (history.length > 5) history.shift();
  for (const client of wss.clients) client.send(JSON.stringify(event));
  res.status(201).json(event);
});

wss.on('connection', (socket, req) => {
  const lastSeen = new URL(req.url, 'http://localhost').searchParams.get('lastSeen');
  for (const event of history) socket.send(JSON.stringify(event));
});
== solve server.js
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
app.use(express.json());
const server = app.listen(3000);
const wss = new WebSocketServer({ server });

const items = [];   // the whole current list
const history = []; // the last 5 events only
let seq = 0;

app.post('/orders', (req, res) => {
  const event = { type: 'event', seq: ++seq, item: req.body.item };
  items.push(event.item);
  history.push(event);
  if (history.length > 5) history.shift();
  for (const client of wss.clients) client.send(JSON.stringify(event));
  res.status(201).json(event);
});

wss.on('connection', (socket, req) => {
  const asked = new URL(req.url, 'http://localhost').searchParams.get('lastSeen');
  const lastSeen = Number(asked);
  const oldest = history[0]?.seq ?? seq + 1;

  if (asked === null || lastSeen > seq || lastSeen < oldest - 1) {
    socket.send(JSON.stringify({ type: 'snapshot', seq, items }));
    return;
  }
  for (const event of history) {
    if (event.seq > lastSeen) socket.send(JSON.stringify(event));
  }
});
== wrong server.js | replaying whatever is left, which hides a hole after a long absence
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
app.use(express.json());
const server = app.listen(3000);
const wss = new WebSocketServer({ server });
const items = [];
const history = [];
let seq = 0;

app.post('/orders', (req, res) => {
  const event = { type: 'event', seq: ++seq, item: req.body.item };
  items.push(event.item);
  history.push(event);
  if (history.length > 5) history.shift();
  for (const client of wss.clients) client.send(JSON.stringify(event));
  res.status(201).json(event);
});

wss.on('connection', (socket, req) => {
  const asked = new URL(req.url, 'http://localhost').searchParams.get('lastSeen');
  if (asked === null || Number(asked) > seq) return socket.send(JSON.stringify({ type: 'snapshot', seq, items }));
  for (const event of history) if (event.seq > Number(asked)) socket.send(JSON.stringify(event));
});
== wrong server.js | sending a snapshot every time, which works but resends everything after every blip
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
app.use(express.json());
const server = app.listen(3000);
const wss = new WebSocketServer({ server });
const items = [];
let seq = 0;

app.post('/orders', (req, res) => {
  const event = { type: 'event', seq: ++seq, item: req.body.item };
  items.push(event.item);
  for (const client of wss.clients) client.send(JSON.stringify(event));
  res.status(201).json(event);
});

wss.on('connection', (socket) => socket.send(JSON.stringify({ type: 'snapshot', seq, items })));
== wrong server.js | trusting a lastSeen from before a restart, so the client waits for numbers it thinks it has
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
app.use(express.json());
const server = app.listen(3000);
const wss = new WebSocketServer({ server });
const items = [];
const history = [];
let seq = 0;

app.post('/orders', (req, res) => {
  const event = { type: 'event', seq: ++seq, item: req.body.item };
  items.push(event.item);
  history.push(event);
  if (history.length > 5) history.shift();
  for (const client of wss.clients) client.send(JSON.stringify(event));
  res.status(201).json(event);
});

wss.on('connection', (socket, req) => {
  const asked = new URL(req.url, 'http://localhost').searchParams.get('lastSeen');
  const oldest = history[0]?.seq ?? seq + 1;
  if (asked === null || Number(asked) < oldest - 1) return socket.send(JSON.stringify({ type: 'snapshot', seq, items }));
  for (const event of history) if (event.seq > Number(asked)) socket.send(JSON.stringify(event));
});
== tests
const order = async (...names) => { for (const item of names) await api.post('/orders', { item }); };
const join = async (query) => {
  const socket = new WebSocket('ws://localhost:3000/' + query);
  const got = [];
  socket.onmessage = (e) => got.push(JSON.parse(e.data));
  await new Promise((open) => (socket.onopen = open));
  await wait(60);
  return got;
};
const seqs = (got) => got.map((m) => m.type + ' ' + m.seq);
const seven = () => order('a', 'b', 'c', 'd', 'e', 'f', 'g');

test('a returning client gets exactly what it missed', async () => {
  await seven();
  expect(seqs(await join('?lastSeen=4'))).toEqual(['event 5', 'event 6', 'event 7']);
  expect(seqs(await join('?lastSeen=2'))).toEqual(['event 3', 'event 4', 'event 5', 'event 6', 'event 7']);
  expect(await join('?lastSeen=7')).toEqual([]);
});
test('a client that missed too much gets a snapshot', async () => {
  await seven();
  expect(await join('?lastSeen=1')).toEqual([{ type: 'snapshot', seq: 7, items: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] }]);
});
test('a new client gets a snapshot', async () => {
  await order('a');
  expect(await join('')).toEqual([{ type: 'snapshot', seq: 1, items: ['a'] }]);
});
test('a number from before a restart gets a snapshot', async () => {
  await order('a');
  expect(seqs(await join('?lastSeen=40'))).toEqual(['snapshot 1']);
});
test('new events still arrive afterwards', async () => {
  await order('a');
  const got = await join('?lastSeen=1');
  await order('b');
  await wait(60);
  expect(seqs(got)).toEqual(['event 2']);
});
== hint
The oldest event you still hold is `history[0].seq`. A client is fine if it has everything before that one.
== hint
Snapshot when `lastSeen` is missing, greater than `seq`, or less than `history[0].seq - 1`.
== why
This works because the server replays and then adds the client to the live flow without any `await` in between, so nothing can slip into the gap. With a database, subscribe first and hold the new events, then load, and have the client skip numbers it already has.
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

@why Why there are several ways
HTTP was built so that the client asks and the server replies, and caches, proxies and logs all understand that shape. SSE stays inside it: one long reply, so your usual tools keep working, at the price of one direction. A WebSocket leaves HTTP after the first exchange, which buys cheap messages both ways, and you take on reconnecting, authentication of the channel and catching up yourself.
@end

@ask
? Does a sequence number make delivery certain?
It makes a gap visible, so the client can ask again. You still have to keep the events, or a snapshot, long enough to answer.
? Can I send a header with a browser WebSocket?
No. The browser's `WebSocket` doesn't let you set headers, so use the session cookie, or send a token as the first message.
? Is there a limit on SSE?
Over HTTP/1.1 a browser opens only about six connections per site, shared between tabs. HTTP/2 carries many streams on one connection, which removes that in practice.
@end

@card SSE or WebSocket? :: SSE when only the server sends. WebSocket when both sides send often.
@card What ends an event in an SSE stream? :: An empty line.
@card Does CORS protect a WebSocket server? :: No. The server must check the <code>Origin</code> header itself.
@card How does a client catch up after a disconnect? :: It sends its last sequence number, and gets the missed events or a fresh snapshot.
