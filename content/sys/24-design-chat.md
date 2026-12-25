---
title: "Design: chat"
goal: Design one-to-one and group chat that keeps messages in order and delivers them to people who were away.
min: 30
---
Two friends are arranging lunch. Ben's phone clock is about a minute slow, and the app sorts messages by the time written on each sender's phone.

@predict py What appears on the screen?
messages = [
    # (time on the sender's phone, sender, text)
    (100, "Asha", "Lunch at one?"),
    (40, "Ben", "Yes, see you there"),   # sent 5 seconds after Asha's
]

for when, sender, text in sorted(messages):
    print(f"{sender}: {text}")
== options
Asha: Lunch at one?\nBen: Yes, see you there
Ben: Yes, see you there\nAsha: Lunch at one?
== output
Ben: Yes, see you there
Asha: Lunch at one?
== why
The answer lands above the question. Clocks on phones and on servers are never exactly equal, so a time written by one machine can't say what happened before what on another. You'll fix this further down.
@end

The brief is: **"Add chat to our app."** Before designing anything, fix the scope.

@quiz Which question changes the design the most?
+ How many people can be in one conversation? | Yes. Pushing a message to 2 people and pushing it to 200,000 are different problems.
- Can messages contain emoji? | They're text like any other. Store UTF-8 and nothing else changes.
- What colour are my own messages? | That matters to the product and not at all to the system.
- Which database does the company already use? | Worth knowing later. Requirements come before products.
@end

Say you're told: one-to-one chats and groups of up to 500, history kept, several devices per person, and a message reaches an online person within a second. A message the server has confirmed must **never** be lost. Calls, search and huge public channels are left out.

## The numbers

Assume 50 million people use it daily, each sends 40 messages a day, the peak is 3 times the average, and a message takes 300 bytes with its index. At the busiest moment 10 million apps are connected, and one server can hold 100,000 open connections.

@fill py Work them out
== code
per_day = 50_000_000 * 40
per_second = per_day / [[86_400||86400]]
storage_per_day = per_day * [[300]]
servers = 10_000_000 // [[100_000||100000]]

print(round(per_second), "messages a second")
print(round(per_second * [[3]]), "at the peak")
print(storage_per_day // 10**9, "GB a day")
print(servers, "connection servers")
== output
23148 messages a second
69444 at the peak
600 GB a day
100 connection servers
== why
600 GB a day is about 220 TB a year before copies, so the messages won't stay on one machine. And about 100 servers holding connections means the sender and the receiver are usually on different ones.
@end

## The interface and the data

Both sides need to send at any moment, so each app keeps a **WebSocket** open: one connection that stays up and carries messages both ways. Three kinds of message cross it.

| Message | Direction | Fields |
|---|---|---|
| `send` | app to server | `conversation`, `client_id`, `text` |
| `ack` | server to sender | `client_id`, `seq` |
| `message` | server to members | `conversation`, `seq`, `sender`, `text` |

An **ack** (acknowledgement) is the server saying "I have it". The `client_id` is a random id the app makes for each message, before the first attempt. History is a normal request: "give me the 50 messages of conversation 7 before number 900".

The answer to the lunch problem is `seq`, a **sequence number**: 1, 2, 3 and so on, counted separately in each conversation, and given by the server as it stores the message. Everyone shows messages in `seq` order, so everyone sees the same order.

@why Why each conversation counts for itself
Order only matters inside a conversation. Nobody can tell whether a message in your family group came before or after one between two strangers. One counter for the whole service would make 69,000 messages a second queue at a single place. A counter per conversation lets millions of conversations move independently, and that independence is why the design can grow. What you give up is a single timeline across conversations, which chat doesn't need.
@end

@quiz The messages are split across many database machines. Which value decides the machine?
+ The conversation id | Right. A whole conversation lives together, so reading its history asks one machine, and one machine can hand out its numbers.
- The sender's id | A group's history would be spread over every member's machine.
- The time the message was sent | All of today's writes would land on one machine, while the others sit idle.
- A random message id | The load spreads evenly, and opening any chat has to ask every machine.
@end

So the main table has the primary key `(conversation_id, seq)`. A second unique key on `(conversation_id, sender, client_id)` answers the other question: have I stored this one already?

It will be asked. When an app sends and hears nothing, it can't tell whether the message was lost on the way there or the ack was lost on the way back. The only safe move is to send again, **with the same `client_id`**.

@code py Number and deduplicate
Finish `Conversation`. `send` stores a message and returns its `seq`. The same sender with the same `client_id` is a repeat: store nothing, and return the `seq` from the first time. `after(seq)` returns the texts of all later messages in order, for a device that has been away.
== starter
class Conversation:
    def __init__(self):
        self.messages = []   # (seq, sender, text)

    def send(self, sender, client_id, text):
        seq = len(self.messages) + 1
        self.messages.append((seq, sender, text))
        return seq

    def after(self, seq):
        return [text for s, sender, text in self.messages]
== solution
class Conversation:
    def __init__(self):
        self.messages = []   # (seq, sender, text)
        self.seen = {}       # (sender, client_id) -> seq

    def send(self, sender, client_id, text):
        key = (sender, client_id)
        if key in self.seen:
            return self.seen[key]
        seq = len(self.messages) + 1
        self.messages.append((seq, sender, text))
        self.seen[key] = seq
        return seq

    def after(self, seq):
        return [text for s, sender, text in self.messages if s > seq]
== tests
c = Conversation()
check("numbers count up", [c.send("asha", "a1", "Hi"), c.send("ben", "b1", "Hello")], [1, 2])
check("a retry gets the same number", c.send("asha", "a1", "Hi"), 1)
check("and is not stored again", len(c.messages), 2)
check("the same words sent on purpose are a new message", c.send("asha", "a2", "Hi"), 3)
check("two senders may pick the same client id", c.send("cleo", "a1", "Yo"), 4)
check("what was missed", c.after(2), ["Hi", "Yo"])
check("nothing missed", c.after(4), [])
check("another conversation starts at 1", Conversation().send("asha", "a1", "x"), 1)
== hint
Keep a dictionary from `(sender, client_id)` to the number you gave it, and look there first.
== hint
The text can't tell you whether it's a repeat: people do send "ok" twice.
== wrong
class Conversation:
    def __init__(self):
        self.messages = []

    def send(self, sender, client_id, text):
        for s, who, said in self.messages:
            if who == sender and said == text:
                return s
        seq = len(self.messages) + 1
        self.messages.append((seq, sender, text))
        return seq

    def after(self, seq):
        return [text for s, sender, text in self.messages if s > seq]
== why
This is an **idempotent** send: doing it twice has the effect of doing it once. In a real database the unique key plays the part of the dictionary, so two copies that arrive at the same instant can't both get in.
@end

## The send path

Now put the steps in order. The promise to keep is the one from the start: nothing confirmed is ever lost.

@order py The server receives "send". In what order does it work?
== lines
print("check client_id has not been stored")
print("give the next seq and store the message")
print("ack the sender")
print("push to members who are online")
== extra
print("ack as soon as it arrives")
print("push first, store when there is time")
== output
check client_id has not been stored
give the next seq and store the message
ack the sender
push to members who are online
== why
The ack is a promise, so it comes only after the message is safely stored (on more than one machine). Pushing can fail for many reasons and needs no promise: whoever misses a push asks later for everything after the last number they have.
@end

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

## Delivered and read

The sender wants ticks: delivered, then read. Storing a "read" record for every message and every member would multiply 2 billion messages by the size of each group. Since messages are numbered, each member needs two numbers per conversation: **delivered up to** and **read up to**. These are called high-water marks, after the line a flood leaves on a wall.

@code py Unread counts from two numbers
`unread(user)` counts the messages above the user's read mark that someone else sent. `read(user, seq)` moves the mark. A person's old tablet may report a lower number after their phone reported a higher one, and the mark must never move back. `read_by_all(seq)` says whether every member except the sender has read that message.
== starter
class Group:
    def __init__(self, members):
        self.senders = []                    # senders[0] sent seq 1
        self.mark = {m: 0 for m in members}  # read up to

    def send(self, sender):
        self.senders.append(sender)

    def read(self, user, seq):
        self.mark[user] = seq

    def unread(self, user):
        return len(self.senders) - self.mark[user]

    def read_by_all(self, seq):
        return False
== solution
class Group:
    def __init__(self, members):
        self.senders = []                    # senders[0] sent seq 1
        self.mark = {m: 0 for m in members}  # read up to

    def send(self, sender):
        self.senders.append(sender)

    def read(self, user, seq):
        self.mark[user] = max(self.mark[user], seq)

    def unread(self, user):
        return sum(1 for sender in self.senders[self.mark[user]:] if sender != user)

    def read_by_all(self, seq):
        sender = self.senders[seq - 1]
        return all(mark >= seq for user, mark in self.mark.items() if user != sender)
== tests
g = Group(["asha", "ben", "cleo"])
for who in ["asha", "asha", "ben", "asha"]: g.send(who)
check("everything from others is unread", g.unread("cleo"), 4)
check("your own messages don't count", g.unread("asha"), 1)
g.read("ben", 3)
check("after reading to 3", g.unread("ben"), 1)
g.read("ben", 1)
check("an old device can't move the mark back", g.unread("ben"), 1)
check("cleo has not read message 2", g.read_by_all(2), False)
g.read("cleo", 2)
check("now everyone but the sender has", g.read_by_all(2), True)
check("but not message 4", g.read_by_all(4), False)
== hint
`self.senders[n:]` is every sender after sequence number n.
== hint
`max` keeps the higher of the old mark and the new one.
== why
Two numbers per member answer every question about ticks and badges, however many messages there are. The `max` also makes the update safe to repeat and to receive out of order.
@end

## A message to someone who is away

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

Nothing was queued per person inside the chat system. The stored messages and Ben's own "I have up to 41" were enough.

In a group of 500, server work grows with the number of members online: one stored copy, then one push each. For far bigger channels you'd stop pushing every message and let apps fetch when they're opened, which is called **fan-out on read**. Photos and files go to object storage by upload, and the message carries only their address.

@deep What end-to-end encryption would change
With end-to-end encryption, messages are locked on the sender's phone and opened only on the receivers' phones. The server stores bytes it can't read. Ordering, acks and marks still work, because they use numbers that aren't secret.

Other things move. The server can't search messages, so search happens on the phone. It can't scan for abuse, so moderation relies on people reporting messages from their own device. A new phone can't read old history unless keys are carried over somehow. Decide this at the start, because adding it later changes all of these features.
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
