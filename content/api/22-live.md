---
title: Live updates
goal: Push updates to open pages, and build a channel that catches up after it drops.
min: 20
v: 2
needs: api/express, js/async
---
A café's kitchen screen must show each new order. In ordinary HTTP the page asks and the server answers. The server can't speak first.

@flow The server waits to be asked
== between Kitchen screen | Server | Till
== steps
3 > 2 new order: soup
2 . knows, but can't tell the screen
1 > 2 anything new?
2 > 1 yes, soup
@end

The oldest way round that is to keep asking, which is called **polling**.

@word polling :: Asking the server again and again at a steady pace to find out whether anything has changed.

The demo asks twice a second and stops after ten seconds, using `clearInterval()`. Watch the network panel. No order is ever placed.

@demo html Asking again and again
== file index.html
<p id="status">Checking...</p>
<script src="app.js"></script>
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

@quiz 50 screens each ask twice a second. How many requests does the server answer every second, when nothing is happening?
+ 100 | Right. 50 screens times 2. Each one costs work to say "nothing new".
- 50 | That would be once a second each.
- 0, because there are no orders | The server can't know that the screen has nothing to learn until it has answered.
@end

A gentler kind is **long polling**. The server holds the request until there's news, or about 30 seconds pass, then replies, and the page asks again. News arrives at once, but every message still costs a whole request.

## One reply that never ends

**Server-sent events** (SSE) go a step further. The server sends one response, keeps it open, and writes into it whenever there's news. Its content type is `text/event-stream`, and the body is plain text.

@word server-sent events, SSE :: One HTTP response that stays open, into which the server writes a message whenever something happens.

@anatomy text One event in the stream
id: 7
event: order
data: {"item": "Soup"}
== part id: 7 :: The id | The browser remembers the last one it got.
== part event: order :: A name | Without it the name is `message`, which `onmessage` hears.
== part data: {"item": "Soup"} :: The message | Several `data` lines are joined with newlines.
@end

An **empty line** ends the event, and only then is it delivered. Two other lines exist: `retry: 10000` sets the milliseconds to wait before reconnecting, and a line starting with `:` is a comment, ignored.

@quiz The server writes `data: Soup\ndata: Toast\n\ndata: Cake\n` and then nothing more. What has `onmessage` received?
+ One message: `Soup`, a newline, `Toast` | Right. The empty line ends the first event. `Cake` has none after it yet, so it's still waiting.
- Three messages: `Soup`, `Toast`, `Cake` | A line isn't a message. An empty line is what ends one.
- Two messages: `Soup` with `Toast`, then `Cake` | `Cake` needs an empty line after it. Forgetting the second `\n` is the usual reason a stream seems dead.

@end

In the browser, `new EventSource('/events')` reads the stream. If the connection drops, it reconnects by itself and sends the last `id` it saw in a `Last-Event-ID` header, so you can send what was missed.

@walk text A screen loses the network for a moment
== step
| row Server has: 1 | 2
| row Screen has: 1 | 2
The screen is connected and up to date.
== step
| row Server has: 1 | 2 | 3
| row Screen has: 1 | 2
The connection drops, and order 3 arrives meanwhile.
== step
| ask: What does the browser send when it reconnects? :: Last-Event-ID: 2 | Last-Event-ID: 3 | nothing, the server remembers
The browser reconnects with `Last-Event-ID: 2`.
== step
| row Screen has: 1 | 2 | 3
The server sends only what's newer than 2.
@end

@web html Send orders to every screen
`GET /events` must stay open. It sends the orders newer than `Last-Event-ID` (all of them without it), then each new one as it arrives, with `id` and JSON `data`. `res.write(text)` sends a piece and leaves the response open. Forget a screen when its response closes. `GET /screens` answers `{"open": 2}`, the number of screens connected now.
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

## Both directions

SSE goes one way. A **WebSocket** is one connection where both sides can send at any time, which suits chat, shared editing and games. It starts as an HTTP request asking to change protocol.

@word ~WebSocket, WebSockets :: A connection that stays open, on which the browser and the server can both send at any time.

@flow The upgrade
== between Browser | Server
== steps
1 > 2 `GET /kitchen`, `Upgrade: websocket`
2 > 1 `101 Switching Protocols`
1 > 2 a message
2 > 1 a message
2 > 1 another, unasked
@end

After `101`, the same connection carries **messages** both ways, with no headers on each. With Node's `ws` package, `new WebSocketServer({ server })` accepts them.

### Rooms, and more than one server

A server groups its connections into **rooms**, so a message reaches the right people: keep the path, such as `/bar`, on each socket, and send only to matching ones.

Each server knows only its own connections. With two, they need a shared go-between that they **publish** to and **subscribe** to, such as Redis. It doesn't keep messages, so a server that's away misses them.

@pic An order on server A reaches a screen on B
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="100" width="130" height="50" rx="8"/>
  <text x="75" y="130">till</text>
  <rect class="box" x="10" y="14" width="130" height="50" rx="8"/>
  <text x="75" y="44">server A</text>
  <rect class="main" x="170" y="14" width="120" height="50" rx="8"/>
  <text x="230" y="44">go-between</text>
  <rect class="box" x="320" y="14" width="130" height="50" rx="8"/>
  <text x="385" y="44">server B</text>
  <rect class="box" x="320" y="100" width="130" height="50" rx="8"/>
  <text x="385" y="130">screen</text>
  <path d="M75 100V64M140 39h30M290 39h30M385 64v36"/>
</svg>
== alt
The till talks to server A, which publishes to a go-between. Server B hears it and passes it to its screen.
@end

### Who is on the line?

The first request is the moment to check identity. The browser sends your cookies with it, so read the session there and close the connection if there's none.

It also sends `Origin`, the site the page came from. **CORS does not apply to WebSockets.** A page on another site can open one to you, and if your cookie goes along, it acts as your user. Compare `Origin` with your own addresses and refuse the rest. `SameSite` cookies help, but don't separate subdomains, so keep this check.

@quiz Your socket server checks the session cookie and nothing else. You've set strict CORS headers on every route. A page on `evil.example` opens a WebSocket to you in a victim's browser, and the cookie is sent. What happens?
+ It's accepted, and the page can send and read as the victim | Right. The cookie is valid and nobody looked at `Origin`.
- The browser blocks it because of the CORS headers | CORS covers `fetch` and friends. The browser lets the socket through and leaves the decision to you.
- It fails because another site can't open sockets | Any page may try. The server decides.

@end

## Staying connected

Phones change networks and servers restart for each deploy. `EventSource` reconnects for you. A `WebSocket` doesn't, so you write it: on `close`, wait and open a new one.

@pic Wait longer each time
<svg viewBox="0 0 460 130">
  <rect class="mark" x="10" y="40" width="34" height="40" rx="5"/>
  <text class="soft" x="27" y="102">0.5 s</text>
  <rect class="mark" x="70" y="40" width="50" height="40" rx="5"/>
  <text class="soft" x="95" y="102">1 s</text>
  <rect class="mark" x="146" y="40" width="72" height="40" rx="5"/>
  <text class="soft" x="182" y="102">2 s</text>
  <rect class="mark" x="244" y="40" width="96" height="40" rx="5"/>
  <text class="soft" x="292" y="102">4 s</text>
  <rect class="mark" x="366" y="40" width="84" height="40" rx="5"/>
  <text class="soft" x="408" y="102">8 s, the most</text>
  <text class="soft" x="230" y="20">the wait before each new try</text>
</svg>
== alt
The waits double from half a second up to a maximum of eight seconds.
@end

In the exercise's form handler, `event.preventDefault()` stops the form reloading the page.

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

### Silent and slow connections

A cut connection may never say goodbye. So servers send a **heartbeat**, a tiny message at a steady pace. With `ws` that's a **ping** which the other end answers with a **pong**. Ping every 30 seconds, and terminate a socket that hasn't answered. The preview here has no ping.

A slow connection is the other risk. `send` doesn't wait, so what can't go out piles up in your server's memory. This is **backpressure**. Watch `socket.bufferedAmount`, and drop updates a newer one replaces, or close and let it catch up.

@word heartbeat, heartbeats :: A tiny message sent at a steady pace so that both ends can tell the connection is still alive.

## Catching up

No channel here promises delivery. A message written just as the network drops is gone, and `send` doesn't tell you. What saves you is numbering each change with a **sequence number** and keeping the recent ones.

@word sequence number, sequence numbers :: A number that counts up with each change, so a client can say which one it saw last.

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
Numbers 5 to 7 are all still kept, so it replays those.
== step
| server = seq 20, keeps 16 to 20
| client = reconnects, lastSeen=7
After a long absence, events 8 to 15 are gone. Replaying 16 to 20 would leave a hole nobody notices.
== step
| client = replaced with the current list, at 20
So the server sends a **snapshot**, the whole current state with its sequence number, and the client replaces what it had.
@end

@word ~snapshot, snapshots :: The whole current state sent at once, to replace what the client had.

In the exercise, `history.shift()` drops the oldest of the five events kept.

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
HTTP was built so that the client asks and the server replies, and caches, proxies and logs all understand that shape. SSE stays inside it: one long reply, so your usual tools keep working, at the price of one direction. 

A WebSocket leaves HTTP after the first exchange, which buys cheap messages both ways, and you take on reconnecting, authentication of the channel and catching up yourself.
@end

@ask
? Does a sequence number make delivery certain?
It makes a gap visible, so the client can ask again. You still have to keep the events, or a snapshot, long enough to answer.
? Can I send a header with a browser WebSocket?
No. The browser's `WebSocket` doesn't let you set headers, so use the session cookie, or send a token as the first message.
? Is there a limit on SSE?
Over HTTP/1.1 a browser opens only about six connections per origin, shared between tabs. HTTP/2 carries many streams on one connection, which removes that in practice.
@end

@card SSE or WebSocket? :: SSE when only the server sends. WebSocket when both sides send often.
@card What ends an event in an SSE stream? :: An empty line.
@card Does CORS protect a WebSocket server? :: No. The server must check the <code>Origin</code> header itself.
@card How does a client catch up after a disconnect? :: It sends its last sequence number, and gets the missed events or a fresh snapshot.
