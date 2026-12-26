---
title: "Design: chat"
goal: Design one-to-one and group chat that keeps messages in order and delivers them to people who were away.
min: 22
v: 2
needs: sys/method, sys/realtime-search, sys/sharding, sys/delivery, api/live
---
Two friends are arranging lunch. Ben's phone clock is about a minute slow, and the app sorts messages by the time on each sender's phone.

@predict js What appears on the screen?
const messages = [
  // time is from the sender's own phone, in seconds
  { time: 100, from: "Asha", text: "Lunch at one?" },
  { time: 40, from: "Ben", text: "Yes, see you there" }, // sent 5 seconds later
];

messages.sort((a, b) => a.time - b.time);
for (const m of messages) console.log(`${m.from}: ${m.text}`);
== options
Asha: Lunch at one?\nBen: Yes, see you there
Ben: Yes, see you there\nAsha: Lunch at one?
== output
Ben: Yes, see you there
Asha: Lunch at one?
== why
The answer lands above the question. Clocks on different machines are never exactly equal, so a time written by one can't say what happened before what on another.
@end

@pic Two phones, two clocks
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="190" height="90" rx="12"/>
  <text x="105" y="50">Asha's phone</text>
  <text class="code" x="105" y="86">clock: 100</text>
  <rect class="mark" x="260" y="20" width="190" height="90" rx="12"/>
  <text x="355" y="50">Ben's phone</text>
  <text class="code" x="355" y="86">clock: 40</text>
  <text class="soft" x="230" y="142">the real moments are 5 seconds apart</text>
</svg>
== alt
Asha's phone clock says 100 while Ben's says 40, although their messages were sent 5 seconds apart.
@end

### Fix the scope

The brief is **"Add chat to our app."** You ask, and you're told: one-to-one chats and groups of up to 500, history kept, several devices per person, and a message reaches an online person within a second. A confirmed message is **never** lost. Calls, search and huge public channels are left out.

## Work out the size

Assume 50 million daily users who each send 40 messages, a peak of 3 times the average, and 300 bytes a message with its index. At the busiest moment 10 million apps are connected, and one server holds 100,000 open connections.

@fill js Work out the numbers
== code
const perDay = 50_000_000 * 40;
const perSecond = perDay / [[86_400||86400]];
const bytesPerDay = perDay * [[300]];
const servers = 10_000_000 / [[100_000||100000]];

console.log(Math.round(perSecond), "messages a second");
console.log(Math.round(perSecond * [[3]]), "at the peak");
console.log(bytesPerDay / 10 ** 9, "GB a day");
console.log(servers, "connection servers");
== output
23148 messages a second
69444 at the peak
600 GB a day
100 connection servers
== why
600 GB a day is about 220 TB a year before copies, so messages won't stay on one machine. And with 100 servers holding connections, sender and receiver are usually on different ones.
@end

@pic What the numbers decide
<svg viewBox="0 0 460 160">
  <rect class="main" x="10" y="20" width="215" height="80" rx="10"/>
  <text x="117" y="54">600 GB a day</text>
  <text class="soft" x="117" y="82">many machines</text>
  <rect class="main" x="235" y="20" width="215" height="80" rx="10"/>
  <text x="342" y="54">100 servers</text>
  <text class="soft" x="342" y="82">for connections</text>
  <text class="soft" x="117" y="134">so split the data</text>
  <text class="soft" x="342" y="134">so find people</text>
</svg>
== alt
600 GB a day means the data is split over many machines. 100 connection servers means the system must find which one a person is on.
@end

## Messages and their numbers

### What crosses the wire

Both sides need to send at any moment, so each app keeps a **WebSocket** open: one connection that stays up and carries messages both ways.

@flow Three kinds of message
== between Sender | Server | Receiver
== steps
1 > 2 `send`: conversation, `client_id`, text
2 > 1 `ack`: `client_id`, `seq`
2 > 3 `message`: conversation, `seq`, sender, text
== note
`client_id` is a random id the app makes before the first try.
@end

An **ack** is the server saying "I have it". `seq` is a **sequence number**: 1, 2, 3, counted separately in each conversation and given by the server as it stores the message. Everyone shows messages in `seq` order.

@word sequence number, sequence numbers :: A counter that grows by one with each item, so everyone can agree on the order.

@why Why each conversation counts for itself
Order only matters inside a conversation. Nobody can tell whether a message in your family group came before one between two strangers. One counter for the whole service would make 69,000 messages a second queue at one place. A counter per conversation lets millions move independently.
@end

### Where each message lives

@quiz The messages are split over many database machines. Which value picks the machine?
+ The conversation id | Right. A whole conversation lives together, so its history comes from one machine, which can also hand out its numbers.
- The sender's id | A group's history would be spread over every member's machine.
- The time the message was sent | All of today's writes would land on one machine while the others sit idle.
- A random message id | The load spreads evenly, and opening any chat has to ask every machine.
@end

The main table has the primary key `(conversation_id, seq)`. A second unique key on `(conversation_id, sender, client_id)` answers: have I stored this already? It will be asked, because an app that hears nothing sends again **with the same `client_id`**.

@code js Number and deduplicate
Finish `Conversation`. `send` stores a message and returns its `seq`. The same sender with the same `client_id` is a repeat: store nothing, and return the `seq` from the first time. `after(seq)` returns the texts of all later messages in order, for a device that has been away.
== starter
class Conversation {
  messages = []; // { seq, sender, text }

  send(sender, clientId, text) {
    const seq = this.messages.length + 1;
    this.messages.push({ seq, sender, text });
    return seq;
  }

  after(seq) {
    return this.messages.map((m) => m.text);
  }
}
== solution
class Conversation {
  messages = []; // { seq, sender, text }
  seen = new Map(); // "sender:clientId" -> seq

  send(sender, clientId, text) {
    const key = `${sender}:${clientId}`;
    if (this.seen.has(key)) return this.seen.get(key);
    const seq = this.messages.length + 1;
    this.messages.push({ seq, sender, text });
    this.seen.set(key, seq);
    return seq;
  }

  after(seq) {
    return this.messages.filter((m) => m.seq > seq).map((m) => m.text);
  }
}
== tests
const c = new Conversation();
check("numbers count up", [c.send("asha", "a1", "Hi"), c.send("ben", "b1", "Hello")], [1, 2]);
check("a retry gets the same number", c.send("asha", "a1", "Hi"), 1);
check("and is not stored again", c.messages.length, 2);
check("the same words sent on purpose are a new message", c.send("asha", "a2", "Hi"), 3);
check("two senders may pick the same client id", c.send("cleo", "a1", "Yo"), 4);
check("what was missed", c.after(2), ["Hi", "Yo"]);
check("nothing missed", c.after(4), []);
check("another conversation starts at 1", new Conversation().send("asha", "a1", "x"), 1);
== hint
Keep a `Map` from sender and client id to the number you gave it, and look there first.
== hint
The text can't tell you whether it's a repeat: people do send "ok" twice.
== wrong
class Conversation {
  messages = [];
  send(sender, clientId, text) {
    const old = this.messages.find((m) => m.sender === sender && m.text === text);
    if (old) return old.seq;
    const seq = this.messages.length + 1;
    this.messages.push({ seq, sender, text });
    return seq;
  }
  after(seq) { return this.messages.filter((m) => m.seq > seq).map((m) => m.text); }
}
== why
This makes the send **idempotent**: doing it twice has the effect of doing it once. In a real database the unique key plays the part of the `Map`, so two copies arriving at the same instant can't both get in.
@end

## The send path

The promise to keep is the one from the start: nothing confirmed is ever lost. That fixes the order of the steps.

@order text The server receives "send". In what order does it work?
== lines
Check that this client_id isn't stored yet
Give the next seq and store the message, with copies
Send the ack to the sender
Push to the members who are online
== extra
Send the ack as soon as the message arrives
Push first, and store when there's time
== why
The ack is a promise, so it comes only after the message is safely stored on more than one machine. A push needs no promise: whoever misses it later asks for everything after the last number they have.
@end

@pic Where the promise starts
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="30" width="100" height="56" rx="8"/>
  <text x="60" y="64">check</text>
  <rect class="box" x="124" y="30" width="100" height="56" rx="8"/>
  <text x="174" y="64">store</text>
  <rect class="main" x="238" y="30" width="100" height="56" rx="8"/>
  <text x="288" y="64">ack</text>
  <rect class="box" x="352" y="30" width="100" height="56" rx="8"/>
  <text x="402" y="64">push</text>
  <path class="open dash" d="M231 14v100"/>
  <text class="soft" x="117" y="128">may be retried</text>
  <text class="soft" x="344" y="128">never lost</text>
</svg>
== alt
Four steps: check, store, ack, push. A line between store and ack marks the point from which the message can never be lost.
@end

Now see the retry go wrong in a real app, and fix it. The server side of the socket is a `WebSocketServer`. It sends each ack with `sendAck`, from a file that loses the first one on purpose.

@web fullstack Send twice, show once
This chat loses its first ack, as a flaky phone network would. The app waits 300 ms and sends again, and at the moment that produces two copies. Fix the app **and** the server, so that each message is stored and shown once, while two messages a person really sends stay two.
== file src/App.jsx
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [shown, setShown] = useState([]);
  const [text, setText] = useState('');
  const socket = useRef(null);
  const timers = useRef(new Map()); // client id -> retry timer

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3000');
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'ack') clearTimeout(timers.current.get(data.clientId));
      if (data.type === 'message') setShown((list) => [...list, data]);
    };
    socket.current = ws;
    return () => ws.close();
  }, []);

  function transmit(body) {
    const clientId = crypto.randomUUID();
    socket.current.send(JSON.stringify({ clientId, text: body }));
    timers.current.set(clientId, setTimeout(() => transmit(body), 300));
  }

  function submit(event) {
    event.preventDefault();
    transmit(text);
    setText('');
  }

  return (
    <main>
      <ul>
        {shown.map((m, i) => (
          <li key={i}>{m.text}</li>
        ))}
      </ul>
      <form onSubmit={submit}>
        <label>
          Message <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button>Send</button>
      </form>
    </main>
  );
}
== file server/index.js
import express from 'express';
import { WebSocketServer } from 'ws';
import { sendAck } from './network.js';

const app = express();
const server = app.listen(3000);
const wss = new WebSocketServer({ server });
const messages = [];

app.get('/api/messages', (req, res) => res.json(messages));

wss.on('connection', (socket) => {
  socket.on('message', (data) => {
    const { clientId, text } = JSON.parse(data);
    const saved = { seq: messages.length + 1, clientId, text };
    messages.push(saved);
    for (const client of wss.clients) client.send(JSON.stringify({ type: 'message', ...saved }));
    sendAck(socket, { type: 'ack', clientId, seq: saved.seq });
  });
});
== lock server/network.js
let lost = false;

// The very first ack never arrives.
export function sendAck(socket, ack) {
  if (!lost) {
    lost = true;
    return;
  }
  socket.send(JSON.stringify(ack));
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [shown, setShown] = useState([]);
  const [text, setText] = useState('');
  const socket = useRef(null);
  const timers = useRef(new Map()); // client id -> retry timer

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3000');
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'ack') clearTimeout(timers.current.get(data.clientId));
      if (data.type === 'message') setShown((list) => [...list, data]);
    };
    socket.current = ws;
    return () => ws.close();
  }, []);

  function transmit(clientId, body) {
    socket.current.send(JSON.stringify({ clientId, text: body }));
    timers.current.set(clientId, setTimeout(() => transmit(clientId, body), 300));
  }

  function submit(event) {
    event.preventDefault();
    transmit(crypto.randomUUID(), text);
    setText('');
  }

  return (
    <main>
      <ul>
        {shown.map((m) => (
          <li key={m.seq}>{m.text}</li>
        ))}
      </ul>
      <form onSubmit={submit}>
        <label>
          Message <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button>Send</button>
      </form>
    </main>
  );
}
== solve server/index.js
import express from 'express';
import { WebSocketServer } from 'ws';
import { sendAck } from './network.js';

const app = express();
const server = app.listen(3000);
const wss = new WebSocketServer({ server });
const messages = [];

app.get('/api/messages', (req, res) => res.json(messages));

wss.on('connection', (socket) => {
  socket.on('message', (data) => {
    const { clientId, text } = JSON.parse(data);
    let saved = messages.find((m) => m.clientId === clientId);
    if (!saved) {
      saved = { seq: messages.length + 1, clientId, text };
      messages.push(saved);
      for (const client of wss.clients) client.send(JSON.stringify({ type: 'message', ...saved }));
    }
    sendAck(socket, { type: 'ack', clientId, seq: saved.seq });
  });
});
== wrong server/index.js | storing every copy, so a stable id alone changes nothing
import express from 'express';
import { WebSocketServer } from 'ws';
import { sendAck } from './network.js';

const app = express();
const server = app.listen(3000);
const wss = new WebSocketServer({ server });
const messages = [];

app.get('/api/messages', (req, res) => res.json(messages));

wss.on('connection', (socket) => {
  socket.on('message', (data) => {
    const { clientId, text } = JSON.parse(data);
    const saved = { seq: messages.length + 1, clientId, text };
    messages.push(saved);
    for (const client of wss.clients) client.send(JSON.stringify({ type: 'message', ...saved }));
    sendAck(socket, { type: 'ack', clientId, seq: saved.seq });
  });
});
== wrong src/App.jsx | making a new id for every attempt, so the server can't know it's a repeat
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [shown, setShown] = useState([]);
  const [text, setText] = useState('');
  const socket = useRef(null);
  const timers = useRef(new Map());

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3000');
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'ack') clearTimeout(timers.current.get(data.clientId));
      if (data.type === 'message') setShown((list) => [...list, data]);
    };
    socket.current = ws;
    return () => ws.close();
  }, []);

  function transmit(body) {
    const clientId = crypto.randomUUID();
    socket.current.send(JSON.stringify({ clientId, text: body }));
    timers.current.set(clientId, setTimeout(() => transmit(body), 300));
  }

  return (
    <main>
      <ul>{shown.map((m) => <li key={m.seq}>{m.text}</li>)}</ul>
      <form onSubmit={(e) => { e.preventDefault(); transmit(text); setText(''); }}>
        <label>Message <input value={text} onChange={(e) => setText(e.target.value)} /></label>
        <button>Send</button>
      </form>
    </main>
  );
}
== wrong server/index.js | treating equal text as a repeat, which swallows a second "ok"
import express from 'express';
import { WebSocketServer } from 'ws';
import { sendAck } from './network.js';

const app = express();
const server = app.listen(3000);
const wss = new WebSocketServer({ server });
const messages = [];

app.get('/api/messages', (req, res) => res.json(messages));

wss.on('connection', (socket) => {
  socket.on('message', (data) => {
    const { clientId, text } = JSON.parse(data);
    let saved = messages.find((m) => m.text === text);
    if (!saved) {
      saved = { seq: messages.length + 1, clientId, text };
      messages.push(saved);
      for (const client of wss.clients) client.send(JSON.stringify({ type: 'message', ...saved }));
    }
    sendAck(socket, { type: 'ack', clientId, seq: saved.seq });
  });
});
== tests
const say = async (text) => {
  await wait(100);
  await user.type(screen.getByLabelText('Message'), text);
  await user.click(screen.getByRole('button', { name: 'Send' }));
};

test('a message whose ack is lost is stored once', async () => {
  await say('Lunch?');
  await wait(900);
  expect((await api.get('/api/messages')).data).toHaveLength(1);
});
test('and it appears once on the screen', async () => {
  await say('Lunch?');
  await wait(900);
  expect(screen.queryAllByRole('listitem')).toHaveLength(1);
});
test('the same words sent twice are two messages', async () => {
  await say('ok');
  await wait(700);
  await say('ok');
  await wait(700);
  expect((await api.get('/api/messages')).data).toHaveLength(2);
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
});
== hint
The app's retry calls `transmit` again, and `transmit` makes a new id each time. Make the id once, where the person presses Send, and pass it along.
== hint
On the server, look for a stored message with the same `clientId` before adding one. A repeat still needs an ack, or the app never stops trying.
== why
Neither half is enough. The app has to give the same message the same id, and the server has to remember ids. The repeat is acked again with the **original** number and isn't pushed a second time. A real app also stops after some tries, shows "not sent", and keeps unsent messages on the phone so they survive closing it.
@end

## Ticks and unread counts

The sender wants ticks: delivered, then read. A "read" record for every message and every member would multiply 2 billion messages a day by the group size.

Messages are numbered, so each member needs only two numbers per conversation: **delivered up to** and **read up to**. They're called high-water marks, after the line a flood leaves on a wall.

@pic One number says it all
<svg viewBox="0 0 460 130">
  <rect class="good" x="10" y="40" width="80" height="50" rx="6"/>
  <text x="50" y="71">1</text>
  <rect class="good" x="100" y="40" width="80" height="50" rx="6"/>
  <text x="140" y="71">2</text>
  <rect class="good" x="190" y="40" width="80" height="50" rx="6"/>
  <text x="230" y="71">3</text>
  <rect class="box" x="280" y="40" width="80" height="50" rx="6"/>
  <text x="320" y="71">4</text>
  <rect class="box" x="370" y="40" width="80" height="50" rx="6"/>
  <text x="410" y="71">5</text>
  <text x="230" y="22">Ben's read mark: 3</text>
  <text class="soft" x="365" y="118">unread</text>
</svg>
== alt
Messages 1 to 5. Ben's read mark is 3, so messages 4 and 5 are unread.
@end

@word high-water mark, high-water marks :: One number saying "everything up to here has been delivered, or read".

@code js Unread counts from two numbers
`unread(user)` counts the messages above the user's read mark that someone else sent. `read(user, seq)` moves the mark. An old tablet may report a lower number after a phone reported a higher one, and the mark must never move back. `readByAll(seq)` says whether every member except the sender has read that message.
== starter
class Group {
  senders = []; // senders[0] sent seq 1
  marks = {}; // read up to
  constructor(members) {
    for (const m of members) this.marks[m] = 0;
  }
  send(sender) {
    this.senders.push(sender);
  }
  read(user, seq) {
    this.marks[user] = seq;
  }
  unread(user) {
    return this.senders.length - this.marks[user];
  }
  readByAll(seq) {
    return false;
  }
}
== solution
class Group {
  senders = []; // senders[0] sent seq 1
  marks = {}; // read up to
  constructor(members) {
    for (const m of members) this.marks[m] = 0;
  }
  send(sender) {
    this.senders.push(sender);
  }
  read(user, seq) {
    this.marks[user] = Math.max(this.marks[user], seq);
  }
  unread(user) {
    return this.senders.slice(this.marks[user]).filter((s) => s !== user).length;
  }
  readByAll(seq) {
    const sender = this.senders[seq - 1];
    return Object.entries(this.marks).every(([user, mark]) => user === sender || mark >= seq);
  }
}
== tests
const g = new Group(["asha", "ben", "cleo"]);
for (const who of ["asha", "asha", "ben", "asha"]) g.send(who);
check("everything from others is unread", g.unread("cleo"), 4);
check("your own messages don't count", g.unread("asha"), 1);
g.read("ben", 3);
check("after reading to 3", g.unread("ben"), 1);
g.read("ben", 1);
check("an old device can't move the mark back", g.unread("ben"), 1);
check("cleo has not read message 2", g.readByAll(2), false);
g.read("cleo", 2);
check("now everyone but the sender has", g.readByAll(2), true);
check("but not message 4", g.readByAll(4), false);
== hint
`this.senders.slice(n)` is every sender after sequence number n.
== hint
`Math.max` keeps the higher of the old mark and the new one.
== wrong
class Group {
  senders = [];
  marks = {};
  constructor(members) { for (const m of members) this.marks[m] = 0; }
  send(sender) { this.senders.push(sender); }
  read(user, seq) { this.marks[user] = seq; }
  unread(user) { return this.senders.slice(this.marks[user]).filter((s) => s !== user).length; }
  readByAll(seq) {
    const sender = this.senders[seq - 1];
    return Object.entries(this.marks).every(([user, mark]) => user === sender || mark >= seq);
  }
}
== why
Two numbers per member answer every question about ticks and badges, however many messages there are. `Math.max` also makes the update safe to repeat and to receive out of order.
@end

## Someone who is away

Connection servers hold the sockets, and a shared **registry** records which server each online person is on. Follow one message.

@pic The pieces of the design
<svg viewBox="0 0 460 230">
  <rect class="box" x="10" y="20" width="100" height="50" rx="8"/>
  <text x="60" y="51">Asha</text>
  <rect class="box" x="350" y="20" width="100" height="50" rx="8"/>
  <text x="400" y="51">Ben</text>
  <rect class="main" x="10" y="100" width="130" height="50" rx="8"/>
  <text x="75" y="131">server 3</text>
  <rect class="main" x="320" y="100" width="130" height="50" rx="8"/>
  <text x="385" y="131">server 17</text>
  <rect class="box" x="165" y="100" width="130" height="50" rx="8"/>
  <text x="230" y="131">registry</text>
  <rect class="mark" x="115" y="180" width="230" height="44" rx="8"/>
  <text x="230" y="208">message store</text>
  <path d="M60 70v30M400 70v30M140 125h25M320 125h-25M75 150l80 30M385 150l-80 30"/>
</svg>
== alt
Asha is connected to server 3 and Ben to server 17. A registry says who is on which server, and both servers use the message store.
@end

@walk text Asha writes to Ben, whose phone is off
Asha's app is connected to connection server 3. A shared **registry** records which server each online person is on.
== step
| row Path: Asha's app | server 3
| conversation 7 = last seq 41
Asha presses Send. Her app makes `client_id = k9` and sends the message up its WebSocket.
== step
| row Path: Asha's app | server 3 | message store
| conversation 7 = last seq 42
Server 3 passes it to the chat service, which finds no earlier `k9`, gives it `seq 42` and stores it with copies.
== step
| out: ack k9 = 42
Now the server acks. Asha sees one tick. The message can't be lost from here on.
== step
| row Path: Asha's app | server 3 | message store | registry
| ask: The registry has no server for Ben. What should happen? :: nothing is pushed, and a phone notification is queued | keep retrying the push until he returns | drop the message
| Ben = offline
Ben's entry is missing, so there's nothing to push to. A job goes on a queue for the phone maker's **push notification** service, which can wake a phone.
== step
| row Path: Ben's app | server 17 | registry
| Ben = on server 17
An hour later Ben's phone comes on. It connects, lands on server 17, and the registry records that.
== step
| row Path: Ben's app | server 17 | message store
| Ben delivered up to = 42
His app says "in conversation 7 I have up to 41". The server sends what comes after. The app reports `delivered 42`.
== step
| out: Asha sees two ticks
The new mark is pushed to Asha, through the registry and server 3.
@end

The system kept no queue of messages for Ben. The stored messages and his own "I have up to 41" were enough.

## Groups, limits and costs

In a group of 500, work grows with the members online: one stored copy, then one push each. For far bigger channels you'd stop pushing every message and let apps fetch when opened. That's **fan-out on read**. Photos and files go to object storage, and the message carries only their address.

@rule What this design costs
| Choice | What you gain | What you pay |
|---|---|---|
| Numbers per conversation | order without one bottleneck | no order across chats |
| Ack after storing | nothing confirmed is lost | a slower first tick |
| Push to each online member | instant delivery | work grows with group size |
| Marks, not receipts | tiny storage | no per-message read time |
@end

@chat Defend the ordering
Omar reviews your design. He thinks sequence numbers are extra work.
== goal
4
== script
[a] Omar: Every message already has a timestamp. Why not sort by that?
> Phone clocks disagree, so a reply can sort above its question. A number given where the message is stored is one that everyone agrees on. -> b (2) You named the failure and the fix.
> Use the server's clock, then. -> clocks (1) Better, and there's still a gap.
> Sequence numbers are best practice. -> a2 (-1) He'll ask what goes wrong without them.
[a2] Omar: Best practice for what? Show me what breaks.
> Ben's phone is a minute slow, so his "yes" appears before my question. -> b (1) A concrete case settles it.
> Trust me on this one. -> no (-2) A review needs reasons.
[clocks] Omar: Server time it is. What's wrong with that?
> Two servers' clocks differ by some milliseconds, two messages can share a time, and a device can't tell from times whether it missed one. With numbers, having 41 and 43 shows that 42 is missing. -> b (2) Gaps you can see are the part people forget.
> Nothing, really. -> no (-1) Then why did you propose numbers?
[b] Omar: One counter for the whole service, then? Simpler.
> No. Order only matters inside a conversation, and one counter would be a single queue for every message in the service. -> yes (2) You give up only an order nobody can see.
> Yes, a global order is stronger. -> no (-2) Stronger, and it puts 69,000 messages a second through one point.
[yes] Omar: Fine by me. Write that reasoning into the design doc.
END Approved. The next person won't have to ask.
[no] Omar: I'm not convinced yet. Come back with the failure written out.
END Not approved. Bring the case that breaks, then the fix.
@end

@open The company now wants channels of 100,000 members. Which parts of your design strain, and what do you change?
== model
Storage is fine: a message is still stored once. Pushing isn't: one message could mean tens of thousands of pushes, and a busy channel would keep connection servers occupied with it. I'd send channel messages once to each connection server that has members (publish/subscribe), and for very large channels send only "channel 9 is at seq 5012" or nothing until the channel is opened, then let apps fetch. Fetching the latest page is the same for everyone, so it caches well. Phone notifications only for mentions. Drop per-member read ticks for channels: keep each member's own read mark for their badge, and don't show the sender who read it. All messages of the channel still go through one counter, which is fine at a few hundred a second, and I'd limit how fast people may post.
== rubric
- Says the strain is in delivering, not in storing
- Changes pushing into fetching, or pushes once per server
- Drops or reduces ticks and notifications for big channels
- Keeps the per-conversation order
@end

@ask
? Doesn't the WebSocket already guarantee delivery?
It keeps bytes in order while the connection lives. When the connection drops, you can't know which of the last messages arrived, and it says nothing about whether the server stored them. Acks, ids and numbers cover that.
? Where does the next number come from?
From whatever stores the conversation: for instance a `last_seq` column in the conversation's row, raised by one in the same transaction that inserts the message. Because one machine leads for that conversation, there's one place to count.
? What if the registry is wrong and says Ben is still on server 17?
The push fails or goes nowhere, and nothing is lost. His app will ask for everything after its last number when it reconnects. Entries expire unless the connection keeps renewing them.
@end

@card Why can't clock times order chat messages? :: Different machines' clocks disagree, so a reply can sort before its question. Use a sequence number given per conversation by the server.
@card What must stay the same when a chat app retries a send? :: The client-made message id, so the server can recognise the repeat and store it once.
@card How do you track delivered and read without a record per message? :: One high-water mark each per member and conversation: everything up to that number.
