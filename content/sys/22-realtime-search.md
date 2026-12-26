---
title: Live updates
goal: Choose how the server tells the client, and reach the right connection among many servers.
min: 20
v: 2
needs: sys/scaling, sys/queues, api/live, react/refs
---
A food delivery app shows "your rider is 4 minutes away". The rider moves, and the screen has to follow. You know the tools from the lesson on live updates in one server. Now there are a million phones and many servers.

@pic Who knows, and who needs to know
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="35" width="110" height="60" rx="10"/>
  <text x="65" y="71">rider</text>
  <path d="M120 65h38"/>
  <path class="solid" d="M158 57l12 8-12 8z"/>
  <rect class="main" x="175" y="35" width="110" height="60" rx="10"/>
  <text x="230" y="71">server</text>
  <path class="dash" d="M285 65h38"/>
  <path class="solid" d="M323 57l12 8-12 8z"/>
  <rect class="box" x="340" y="35" width="110" height="60" rx="10"/>
  <text x="395" y="71">customer</text>
  <text class="soft" x="312" y="24">how?</text>
</svg>
== alt
The rider's position reaches the server. The question is how it gets from the server to the customer's phone.
@end

### What asking costs

Before choosing anything clever, count what **polling**, asking again and again, would cost you.

@code js What polling costs
`pollingLoad(users, interval, changesPerHour)` returns a pair: requests per second, and the percentage of those requests that bring news, rounded to 1 decimal. `interval` is in seconds. Each change is picked up by one request.
== starter
function pollingLoad(users, interval, changesPerHour) {
  return [users, 100];
}
== solution
function pollingLoad(users, interval, changesPerHour) {
  const perSecond = users / interval;
  const newsPerSecond = (users * changesPerHour) / 3600;
  const useful = Math.min(100, (newsPerSecond / perSecond) * 100);
  return [perSecond, Math.round(useful * 10) / 10];
}
== tests
check("50,000 people asking every 5 s", pollingLoad(50000, 5, 12), [10000, 1.7]);
check("asking less often", pollingLoad(50000, 30, 12)[1], 10);
check("news can't be in more than every reply", pollingLoad(100, 60, 600), [100 / 60, 100]);
== hint
Each user sends one request every `interval` seconds.
== hint
News arrives at `users * changesPerHour / 3600` a second. Divide that by the request rate.
== why
With 50,000 people asking every 5 seconds and 12 changes an hour each, that's 10,000 requests a second, and more than 98 in 100 say "nothing new". Asking less often saves load and makes news later, by half the interval on average.
@end

## The simplest way that's fast enough

@viz The same two updates, three ways
Bars are requests or connections over 20 seconds. News happens at second 7 and second 13.
== draw
show(spans([(0, 0.5, "ask: nothing"), (5, 5.5, "ask: nothing"), (10, 10.5, "ask: news from 7"), (15, 15.5, "ask: news from 13"), (19.5, 20, "")]), note="**Polling every 5 s.** The news of second 7 arrives at second 10. Most requests carry nothing.")
show(spans([(0, 7, "held, answers at 7"), (7.2, 13, "held, answers at 13"), (13.2, 20, "held")]), note="**Long polling.** The server waits before answering, so news arrives at once. Each message costs a new request.")
show(spans([(0, 20, "one open response"), (7, 7.4, "message"), (13, 13.4, "message")], ok=0), note="**Server-sent events or WebSocket.** One connection stays open, and messages travel down it as they happen.")
@end

@rule How the server can tell the client
| Way | How it works | Direction |
|---|---|---|
| **Polling** | ask every N seconds | client asks |
| **Long polling** | the server holds the request until there's news | client asks |
| **Server-sent events** (SSE) | one response that never ends | server to client |
| **WebSocket** | one connection, either side sends any time | both |
@end

SSE is ordinary HTTP, and the browser's `EventSource` reconnects by itself. Over HTTP/1.1 a browser allows only 6 connections per domain, shared by all tabs, so serve SSE over HTTP/2. A WebSocket doesn't reconnect by itself.

@sort Which way would you send it?
== buckets
Polling
Server-sent events
WebSocket
== items
1 A tax form's processing status, which changes once in some days | Asking now and then costs almost nothing, and nobody needs it within a second.
2 Live scores shown to readers | One direction, and reconnecting comes built in.
3 A shared drawing board | Every participant sends and receives many small messages.
2 Progress of a video being converted | News flows from server to client only.
3 A multiplayer quiz where answers are timed | Both directions, with little delay.
1 A dashboard rebuilt by a job each night | A refresh when the page opens is enough.
== why
Take the simplest that's fast enough. Polling is a good design when changes are rare or lateness is fine.
@end

## Which server holds Ben?

With SSE or WebSockets, each user is connected to **one particular server**. Say you have 20 servers. A message for Ben arrives at server 3, and Ben's connection is on server 17.

@pic The message is in the wrong place
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="20" width="110" height="54" rx="10"/>
  <text x="65" y="53">Asha</text>
  <rect class="box" x="340" y="20" width="110" height="54" rx="10"/>
  <text x="395" y="53">Ben</text>
  <rect class="main" x="10" y="110" width="110" height="54" rx="10"/>
  <text x="65" y="143">server 3</text>
  <rect class="main" x="340" y="110" width="110" height="54" rx="10"/>
  <text x="395" y="143">server 17</text>
  <path d="M65 74v36M395 74v36"/>
  <path class="open dash" d="M120 137h220"/>
  <text class="big" x="230" y="126">?</text>
</svg>
== alt
Asha is connected to server 3 and Ben to server 17. Something has to carry her message from one server to the other.
@end

@quiz Your load balancer uses sticky sessions, so each user always reaches the same server. Does that get the message to Ben?
- Yes, stickiness keeps Ben on server 17 | It does, and that doesn't help server 3, which has to hand the message to 17 somehow.
+ No, server 3 still needs a way to find and reach server 17 | Right. Stickiness decides where Ben's requests go. It does nothing for messages that start elsewhere.
- Yes, if Asha and Ben share a server | You can't arrange that for every pair, and a group chat makes it impossible.
@end

### Two ways across

A **registry** is a shared table from user to server, kept in a fast store: server 3 looks Ben up and calls server 17. With **publish/subscribe**, each server **subscribes** to a channel for every user connected to it. Server 3 **publishes** to Ben's channel without knowing who listens.

@word registry :: A shared table that says which server each connected user is on.
@word publish/subscribe :: Senders publish to a named channel, and whoever has subscribed to it receives the message.

@viz From server 3 to Ben, online and then offline
The broker holds the channels. Watch where the message is stored before anything is pushed.
== draw
at = {"Asha": (0, 0), "server 3": (1.3, 0), "database": (2.6, -0.1), "broker": (2.6, 1), "server 17": (1.3, 2), "Ben": (0, 2)}
edges = [("Asha", "server 3"), ("server 3", "database"), ("server 3", "broker"), ("broker", "server 17"), ("server 17", "Ben")]
g = lambda path=None, bad=None, ok=None: graph(edges, at=at, directed=True, path=path, bad=bad, ok=ok)
show(g(), queue(["ben -> server 17"], name="subscriptions"), note="Ben connected to server 17, so server 17 subscribed to the channel `ben`.")
show(g([("Asha", "server 3"), ("server 3", "database")]), queue(["#41 for ben"], name="database"), note="Asha's message reaches server 3, which **stores it first**, with the next number for Ben: 41.")
show(g([("server 3", "broker"), ("broker", "server 17")]), queue(["#41 for ben"], name="database"), note="Then it publishes to channel `ben`. Only server 17 is listening.")
show(g([("server 17", "Ben")], ok="Ben"), queue(["#41 for ben"], name="database"), note="Server 17 writes it to Ben's connection.")
show(g(bad="Ben"), queue([], name="subscriptions"), queue(["#41 for ben", "#42 for ben"], name="database"), note="Later Ben's phone loses signal, and Asha sends #42. It's stored, published, and **nobody is listening**. A publish that nobody hears is gone.")
show(g([("server 17", "Ben")], ok="Ben"), queue(["#41 for ben", "#42 for ben"], name="database"), note="Ben reconnects and says: my last was 41. The server reads everything after 41 from the database and sends it. Nothing is missed.")
@end

## Store first, then push

@rule Delivering live messages
1. **Store first, then push.** The stored copy is the truth, the push a shortcut.
2. Number messages per recipient or conversation, going up.
3. On connecting, the client sends the last number it has and gets everything after it.
4. The client ignores numbers it already has.
5. With no connection, send a phone notification or nothing. The message waits.
@end

A connection delivers in order **while it's alive**. When it breaks, you don't know which of the last messages arrived. Rules 3 and 4 close that gap.

@code js A publish and subscribe router
`subscribe(user, server)` records where a user is connected, and `unsubscribe` removes it. `send(user, text)` stores the message with the user's next number, starting at 1, and pushes `[user, number, text]` to the inbox of every subscribed server (a user may have several devices). `since(user, number)` returns the stored `[number, text]` pairs after `number`.
== starter
class Router {
  subs = new Map(); // user -> Set of server names
  log = new Map(); // user -> array of [number, text]
  inbox = new Map(); // server name -> array of pushed messages

  subscribe(user, server) {}
  unsubscribe(user, server) {}
  send(user, text) {}
  since(user, number) {
    return [];
  }
}
== solution
class Router {
  subs = new Map();
  log = new Map();
  inbox = new Map();

  subscribe(user, server) {
    if (!this.subs.has(user)) this.subs.set(user, new Set());
    this.subs.get(user).add(server);
  }
  unsubscribe(user, server) {
    this.subs.get(user)?.delete(server);
  }
  send(user, text) {
    const messages = this.log.get(user) ?? [];
    const number = messages.length + 1;
    messages.push([number, text]);
    this.log.set(user, messages);
    for (const server of this.subs.get(user) ?? []) {
      const box = this.inbox.get(server) ?? [];
      box.push([user, number, text]);
      this.inbox.set(server, box);
    }
  }
  since(user, number) {
    return (this.log.get(user) ?? []).filter(([n]) => n > number);
  }
}
== tests
const r = new Router();
r.subscribe("ben", "s17");
r.send("ben", "hi");
check("pushed to Ben's server", r.inbox.get("s17"), [["ben", 1, "hi"]]);
r.subscribe("ben", "s4");
r.send("ben", "there?");
check("both devices get it", [r.inbox.get("s17").length, r.inbox.get("s4")], [2, [["ben", 2, "there?"]]]);
r.unsubscribe("ben", "s17");
r.unsubscribe("ben", "s4");
r.send("ben", "call me");
check("nothing pushed while away", r.inbox.get("s17").length, 2);
check("but it can be fetched", r.since("ben", 2), [[3, "call me"]]);
check("a new user has nothing", r.since("cy", 0), []);
== hint
`send` does two things, in this order: store in `log`, then push to each server in `subs`.
== hint
The next number is one more than the length of that user's array.
== wrong
class Router {
  subs = new Map(); log = new Map(); inbox = new Map();
  subscribe(user, server) { if (!this.subs.has(user)) this.subs.set(user, new Set()); this.subs.get(user).add(server); }
  unsubscribe(user, server) { this.subs.get(user)?.delete(server); }
  send(user, text) {
    const servers = this.subs.get(user);
    if (!servers || servers.size === 0) return;
    const messages = this.log.get(user) ?? [];
    const n = messages.length + 1;
    messages.push([n, text]);
    this.log.set(user, messages);
    for (const s of servers) { const box = this.inbox.get(s) ?? []; box.push([user, n, text]); this.inbox.set(s, box); }
  }
  since(user, number) { return (this.log.get(user) ?? []).filter(([n]) => n > number); }
}
== why
If you store only when someone is listening, messages sent while Ben is away are lost.
@end

### The client's half

@flow Coming back after a drop
== between Phone | Server
== steps
1 . has updates up to number 2
1 . the connection drops
2 . stores 3 and 4
1 > 2 reconnects, asks: after 2?
2 > 1 3 and 4
2 > 1 then new ones, live
@end

@web fullstack No gaps, no doubles
The order page shows each status once, in order. The server drops the connection now and then, and `GET /api/updates?after=N` returns every update with a number above `N`. The `WebSocket` only carries **new** ones. Finish `App.jsx`: on each open connection, fetch what you're missing, reconnect after 300 ms when it closes, and never show a number twice.
== file src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:3000');
    socket.onmessage = (event) => {
      const update = JSON.parse(event.data);
      setUpdates((list) => [...list, update]);
    };
    return () => socket.close();
  }, []);

  return (
    <ol>
      {updates.map((u) => (
        <li key={u.n}>{u.text}</li>
      ))}
    </ol>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock server/index.js
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
app.use(express.json());
const server = app.listen(3000);
const wss = new WebSocketServer({ server });
const updates = [{ n: 1, text: 'Order placed' }];

app.get('/api/updates', (req, res) => {
  res.json(updates.filter((u) => u.n > Number(req.query.after ?? 0)));
});
app.post('/api/add', (req, res) => {
  const update = { n: updates.length + 1, text: req.body.text };
  updates.push(update);
  for (const client of wss.clients) client.send(JSON.stringify(update));
  res.end();
});
app.post('/api/drop', (req, res) => {
  for (const client of wss.clients) client.close();
  res.end();
});
== solve src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    let socket;
    let timer;
    let stopped = false;
    let last = 0;

    const add = (incoming) => {
      setUpdates((list) => {
        const byNumber = new Map(list.map((u) => [u.n, u]));
        for (const u of incoming) byNumber.set(u.n, u);
        return [...byNumber.values()].sort((a, b) => a.n - b.n);
      });
    };

    function connect() {
      socket = new WebSocket('ws://localhost:3000');
      socket.onopen = async () => {
        const missed = await (await fetch('/api/updates?after=' + last)).json();
        if (missed.length) last = Math.max(last, missed[missed.length - 1].n);
        add(missed);
      };
      socket.onmessage = (event) => {
        const update = JSON.parse(event.data);
        add([update]);
        if (update.n === last + 1) last = update.n;
      };
      socket.onclose = () => {
        if (!stopped) timer = setTimeout(connect, 300);
      };
    }

    connect();
    return () => {
      stopped = true;
      clearTimeout(timer);
      socket.close();
    };
  }, []);

  return (
    <ol>
      {updates.map((u) => (
        <li key={u.n}>{u.text}</li>
      ))}
    </ol>
  );
}
== wrong src/App.jsx | reconnecting without asking for what was sent meanwhile
import { useEffect, useState } from 'react';

export default function App() {
  const [updates, setUpdates] = useState([]);
  useEffect(() => {
    let socket, timer, stopped = false, first = true;
    function connect() {
      socket = new WebSocket('ws://localhost:3000');
      socket.onopen = async () => {
        if (!first) return;
        first = false;
        const all = await (await fetch('/api/updates?after=0')).json();
        setUpdates(all);
      };
      socket.onmessage = (e) => setUpdates((list) => [...list, JSON.parse(e.data)]);
      socket.onclose = () => { if (!stopped) timer = setTimeout(connect, 300); };
    }
    connect();
    return () => { stopped = true; clearTimeout(timer); socket.close(); };
  }, []);
  return <ol>{updates.map((u) => <li key={u.n}>{u.text}</li>)}</ol>;
}
== wrong src/App.jsx | adding the whole history again on every reconnect
import { useEffect, useState } from 'react';

export default function App() {
  const [updates, setUpdates] = useState([]);
  useEffect(() => {
    let socket, timer, stopped = false;
    function connect() {
      socket = new WebSocket('ws://localhost:3000');
      socket.onopen = async () => {
        const all = await (await fetch('/api/updates?after=0')).json();
        setUpdates((list) => [...list, ...all]);
      };
      socket.onmessage = (e) => setUpdates((list) => [...list, JSON.parse(e.data)]);
      socket.onclose = () => { if (!stopped) timer = setTimeout(connect, 300); };
    }
    connect();
    return () => { stopped = true; clearTimeout(timer); socket.close(); };
  }, []);
  return <ol>{updates.map((u) => <li key={u.n}>{u.text}</li>)}</ol>;
}
== tests
const shown = () => $$('li').map((li) => li.textContent);
const add = (text) => api.post('/api/add', { text });

test('what happened before you arrived is shown', async () => {
  await waitFor(() => expect(shown()).toEqual(['Order placed']));
});
test('new updates arrive live', async () => {
  await waitFor(() => expect(shown()).toHaveLength(1));
  await add('Cooking');
  await waitFor(() => expect(shown()).toEqual(['Order placed', 'Cooking']));
});
test('nothing is missed or doubled across a dropped connection', async () => {
  await waitFor(() => expect(shown()).toHaveLength(1));
  await api.post('/api/drop');
  await add('Cooking');
  await add('On the way');
  await wait(800);
  await add('Arrived');
  await waitFor(() => expect(shown()).toEqual(['Order placed', 'Cooking', 'On the way', 'Arrived']));
});
== hint
Write `connect()` with all the handlers, and call it again from `onclose` with `setTimeout`.
== hint
In `onopen`, fetch `/api/updates?after=` the last number you're sure of.
== hint
A live message and the fetch can bring the same update. Merge by number `n`, for example with a `Map`, and sort.
== why
`last` only moves past numbers with no gap before them, so a live message that overtakes the fetch can't make you skip the ones in between. The `Map` makes a repeat harmless.
@end

## When there are many connections

Four things go wrong at scale that never show on your laptop.

@pic Four troubles and their fixes
<svg viewBox="0 0 460 230">
  <rect class="box" x="10" y="10" width="215" height="100" rx="10"/>
  <text x="117" y="46">dead connection</text>
  <text class="soft" x="117" y="80">heartbeat</text>
  <rect class="box" x="235" y="10" width="215" height="100" rx="10"/>
  <text x="342" y="46">who is online?</text>
  <text class="soft" x="342" y="80">key with expiry</text>
  <rect class="box" x="10" y="120" width="215" height="100" rx="10"/>
  <text x="117" y="156">reconnect storm</text>
  <text class="soft" x="117" y="190">random delay</text>
  <rect class="box" x="235" y="120" width="215" height="100" rx="10"/>
  <text x="342" y="156">slow reader</text>
  <text class="soft" x="342" y="190">capped buffer</text>
</svg>
== alt
A dead connection is found by a heartbeat. Who is online is a key with an expiry. A reconnect storm is spread by random delays. A slow reader is limited by a capped buffer.
@end

### Dead and present

A phone that drives into a tunnel sends no goodbye. Each side sends a small **heartbeat** now and then, and closes the connection when nothing comes back. **Presence** ("Ben is online") is a key that expires after, say, 60 seconds, renewed by each heartbeat.

### Storms and slow readers

Restart a server holding 50,000 connections and 50,000 clients return at once. Give them a random delay (jitter) and empty servers a few at a time.

If a client reads slower than you write, messages pile up in the server's memory. Cap the buffer per connection. When it's full, drop what can be dropped or close the connection, and let rule 3 catch them up.

@open Design the "Asha is typing" indicator for a chat app with many servers. What is sent, what is stored, and what happens when messages are lost?
== model
While Asha types, her app sends "typing" over the WebSocket at most once every few seconds, not per key. Her server publishes it to the conversation's channel, and servers with other members connected push it on. Nothing is written to the database, and there are no numbers or replays: an old typing notice is worthless. Each receiver shows it for about 5 seconds and hides it if no new one comes, so a lost "stopped typing", a dead phone or a crashed server all fix themselves. A real message hides it at once. In big groups I'd switch it off or show "several people", because every notice is multiplied by the number of members.
== rubric
- Limits how often it's sent
- Doesn't store it or replay it
- It expires on the receiver without needing a "stopped" message
- Thinks about the cost in large groups
@end

@ask
? Do I need WebSockets for chat?
It's the usual choice, but SSE for receiving plus ordinary `POST` for sending works too, and it keeps sending on plain HTTP with its status codes and retries.
? How many connections can one server hold?
An idle connection costs some memory and a file descriptor (a handle the operating system gives out), so a tuned server can hold a great many, often far more than the requests it could handle at once. Measure yours, since buffers and heartbeats add up.
? Which broker should carry the publishes?
Redis publish and subscribe is common. It forgets messages nobody is listening for, which is acceptable here because the database holds the truth.
@end

@card Why store a message before pushing it? :: A push can be lost. A client that reconnects can fetch everything after its last number from storage.
@card What don't sticky sessions solve for live messages? :: A message that starts on another server still has to find the recipient's server.
@card How does a server notice a dead connection? :: Heartbeats that stop getting answers.
