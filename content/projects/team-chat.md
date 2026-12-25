---
kind: capstone
title: Team chat
pitch: Rooms, live messages and who's online, on a connection that drops, without losing a line or saying it twice.
line: api
kit: fullstack
level: 3
hours: 8
skills: WebSockets, SQLite, reconnection, idempotency, rate limits, React effects
needs: api/live, react/state
stretch: Show messages still waiting to send, greyed out; Show who is typing; Load older messages on scroll; Get the name from a login session instead of a text box
---
Nisha runs the kitchen of a busy restaurant. Orders that change, a delivery at the back door and a table with a nut allergy are all announced by shouting.

> We tried a group on someone's phone. Half the staff aren't in it, and it's mixed with holiday photos. I want three rooms: kitchen, front and office. Write a line, everyone in the room sees it. The wifi by the cold store is terrible, so it has to cope. And if it says it sent, it sent. Once.

The screens are tablets on the wall and phones in apron pockets. They sleep, wake and lose signal all day.

The messages between page and server are JSON. You'll build the protocol up a milestone at a time, and the checks speak it directly, pretending to be other people.

@start
== file server/index.js
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

server.listen(3000);
== file src/App.jsx
import { useState } from 'react';

const ROOMS = ['kitchen', 'front', 'office'];

export default function App() {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('kitchen');

  return (
    <main>
      <h1>Back of house</h1>
      <form onSubmit={(e) => e.preventDefault()}>
        <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label>
          Room
          <select value={room} onChange={(e) => setRoom(e.target.value)}>
            {ROOMS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        <button type="submit">Join</button>
      </form>
    </main>
  );
}
== file src/style.css
/* Back of house: dark like the pass at night, one amber heat lamp, quick to read from across the kitchen. */
:root { color-scheme: dark; --bg: #16191a; --side: #0e1011; --raised: #202526; --ink: #eceae5; --muted: #9da7a6; --line: #30383a; --field: #6c7879; --lamp: #f5b84b; --lamp-ink: #241700; --on: #5fd58f; --bad: #ffa1a1; --ease: 160ms cubic-bezier(0.3, 0.7, 0.3, 1); }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 1rem/1.45 system-ui, sans-serif; }
h1, h2, p { margin: 0; }
h1 { font-size: 1.05rem; letter-spacing: -0.01em; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

input, select, button { font: inherit; color: inherit; min-height: 2.75rem; border: 1px solid var(--field); border-radius: 0.5rem; background: var(--raised); padding: 0.4rem 0.8rem; transition: background-color var(--ease), border-color var(--ease), color var(--ease); }
input:hover, select:hover { border-color: var(--muted); }
button { cursor: pointer; border-color: var(--line); }
button:hover { border-color: var(--field); background: #2b3233; }
button[type='submit'] { background: var(--lamp); border-color: var(--lamp); color: var(--lamp-ink); font-weight: 700; }
button[type='submit']:hover { background: #ffcb6b; }
:focus-visible { outline: 3px solid var(--lamp); outline-offset: 2px; }
label { display: grid; gap: 0.3rem; min-width: 0; font-size: 0.875rem; color: var(--muted); }
input, select { width: 100%; min-width: 0; font-size: 1rem; color: var(--ink); }

/* Before joining: a small card under the lamp. */
main { max-width: 24rem; margin: 0 auto; padding: 12vh 1rem 1rem; display: grid; gap: 1rem; align-content: start; }
main > h1 { font-size: 1.75rem; }
main:not(:has(.messages)) > form { display: grid; gap: 0.9rem; padding: 1.25rem; background: var(--raised); border-top: 3px solid var(--lamp); border-radius: 0.75rem; box-shadow: 0 -1.5rem 3rem -1.5rem rgb(245 184 75 / 0.35); }
main:not(:has(.messages)) > form input, main:not(:has(.messages)) > form select { background: var(--side); }
main:not(:has(.messages)) > form button { margin-top: 0.25rem; }

/* In a room: rooms and people in a side column, the talk beside them. One column on a phone. */
main:has(.messages) { max-width: none; height: 100vh; height: 100dvh; padding: 0; gap: 0; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto auto auto auto minmax(0, 1fr) auto auto; grid-template-areas: 'title' 'rooms' 'bar' 'state' 'people' 'messages' 'notice' 'composer'; }
main:has(.messages) > h1 { grid-area: title; font-size: 1.05rem; padding: 0.75rem 1rem 0.25rem; background: var(--side); }
.rooms { grid-area: rooms; display: flex; gap: 0.25rem; padding: 0.25rem 0.75rem 0.6rem; background: var(--side); overflow-x: auto; }
.rooms button { flex: none; min-height: 2.25rem; text-align: left; text-transform: capitalize; background: transparent; border-color: transparent; color: var(--muted); }
.rooms button::before { content: '#'; margin-right: 0.5rem; opacity: 0.6; }
.rooms button:hover:enabled { background: var(--raised); color: var(--ink); }
.rooms button[aria-current] { background: var(--raised); color: var(--ink); font-weight: 700; box-shadow: inset 3px 0 0 var(--lamp); }
.rooms button:disabled { cursor: default; }
.rooms button:disabled:not([aria-current]) { opacity: 0.55; }
.bar { grid-area: bar; display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.5rem 1rem; border-bottom: 1px solid var(--line); }
.bar h2 { font-size: 1.25rem; text-transform: capitalize; }
.bar button { min-height: 2.25rem; }
[role='status'] { grid-area: state; display: flex; align-items: center; gap: 0.5rem; padding: 0.3rem 1rem; font-size: 0.8rem; color: var(--muted); }
[role='status']::before { content: ''; width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--on); transition: background-color var(--ease); }
[role='status']:not([data-state='Connected']) { color: var(--lamp); }
[role='status']:not([data-state='Connected'])::before { background: var(--lamp); animation: blink 1s ease-in-out infinite; }
@keyframes blink { 50% { opacity: 0.3; } }
.people { grid-area: people; list-style: none; margin: 0; padding: 0.25rem 1rem 0.5rem; display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; font-size: 0.9rem; min-width: 0; overflow-wrap: anywhere; }
.people li { display: flex; align-items: center; gap: 0.5rem; }
.people li::before { content: ''; flex: none; width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--on); }

.messages { grid-area: messages; list-style: none; margin: 0; padding: 0.5rem 1rem 0.75rem; overflow-y: auto; overflow-wrap: anywhere; min-height: 0; display: flex; flex-direction: column; }
.messages li { margin-top: 0.9rem; padding: 0 0.6rem; border-radius: 0.35rem; transition: background-color var(--ease); animation: arrive 200ms ease-out; }
.messages li { flex: none; }
.messages li:first-child { margin-top: auto; }
.messages li:hover { background: var(--raised); }
.messages li.same { margin-top: 0.1rem; }
.messages strong { display: block; font-size: 0.85rem; color: var(--on); }
.messages .mine strong { color: var(--lamp); }
.messages .same strong { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes arrive { from { opacity: 0.4; transform: translateY(4px); } }

.error { grid-area: notice; margin: 0 1rem; padding: 0.5rem 0.8rem; border-left: 3px solid var(--bad); background: #35191b; color: var(--bad); border-radius: 0.35rem; }
.composer { grid-area: composer; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.5rem; padding: 0.75rem 1rem 1rem; }
.composer label { font-size: 0; }
.composer input { min-height: 3.25rem; }
.composer button { min-width: 5rem; }

@media (min-width: 44rem) {
  main:has(.messages) { grid-template-columns: 15rem minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr) auto auto; grid-template-areas: 'title bar' 'rooms messages' 'people messages' 'state notice' 'state composer'; background: linear-gradient(90deg, var(--side) 15rem, var(--bg) 15rem); }
  main:has(.messages) > h1 { align-self: stretch; display: flex; align-items: center; padding: 0 1.25rem; border-bottom: 1px solid var(--line); }
  .rooms { flex-direction: column; padding: 0.75rem 0.6rem; overflow: visible; background: none; }
  .bar { padding: 0.75rem 1.5rem; box-shadow: inset 0 3px 0 var(--lamp); background: linear-gradient(rgb(245 184 75 / 0.09), transparent); }
  .people { flex-direction: column; flex-wrap: nowrap; align-content: start; overflow-y: auto; min-height: 0; padding: 0.75rem 1.25rem; border-top: 1px solid var(--line); }
  .people::before { content: 'Here now'; font-size: 0.8rem; color: var(--muted); margin-bottom: 0.25rem; }
  [role='status'] { align-self: end; padding: 0 1.25rem 1.9rem; }
  .messages { padding: 1rem 1.5rem; }
  .error { margin: 0 1.5rem; }
  .composer { padding: 0.75rem 1.5rem 1.25rem; }
}
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
== lock server/clock.js
// Read the time from here, so the checks can move it.
export const clock = { now: () => Date.now() };
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Rooms and live messages
The page opens a WebSocket to `ws://localhost:3000`. After **Join** it shows a list named **Messages** (each item reads `Asha: Behind you`), a box labelled **Message**, a button **Send** and a button **Leave**.

The protocol:
- page to server: `{"type":"join","room":"kitchen","name":"Asha"}`
- page to server: `{"type":"send","clientId":"x1","text":"Behind you"}`
- server to everyone in the room, sender included: `{"type":"message","message":{"id":1,"room":"kitchen","name":"Asha","text":"Behind you","clientId":"x1"}}`

The `id` is a number that grows. `clientId` is a label the page makes up for each message. Ignore bad JSON, unknown rooms, blank names or text, and anything sent before joining.

Classes ready to use: `messages` and `composer` (the list and the form), `bar` (the room's heading and **Leave**), `mine` and `same` on a message (yours, or from the same person as the one above), and `sr` to hide text from the eye but not from screen readers.

The `ws` package in this page gives you `WebSocketServer` only. To see whether a connection is open, compare `socket.readyState` with `socket.OPEN`.
== tests
{
/* Each hop between page and server is a timer. A few short waits in a row always come after it, however slow the machine. */
const delivered = async () => {
  for (let i = 0; i < 8; i++) await wait(5);
};
const person = async (name, room = 'kitchen', extra = {}) => {
  const socket = new WebSocket('ws://localhost:3000');
  const got = [];
  socket.onmessage = (e) => got.push(JSON.parse(e.data));
  await new Promise((open) => (socket.onopen = open));
  socket.send(JSON.stringify({ type: 'join', room, name, ...extra }));
  await delivered();
  let n = 0;
  return {
    socket,
    got,
    say: async (text, clientId = `${name}-${++n}`) => {
      socket.send(JSON.stringify({ type: 'send', clientId, text }));
      await delivered();
    },
    texts: () => got.flatMap((d) => (d.type === 'history' ? d.messages : d.type === 'message' ? [d.message] : [])).map((m) => m.text),
    last: (type) => got.filter((d) => d.type === type).at(-1),
  };
};
const join = async (name = 'Asha', room = 'kitchen') => {
  await user.type(screen.getByLabelText('Your name'), name);
  await user.selectOptions(screen.getByLabelText('Room'), room);
  await user.click(screen.getByRole('button', { name: 'Join' }));
  await screen.findByRole('list', { name: 'Messages' });
  await delivered();
};
const type = async (text) => {
  await user.type(screen.getByLabelText('Message'), text);
  await user.click(screen.getByRole('button', { name: 'Send' }));
};
const shown = () => within(screen.getByRole('list', { name: 'Messages' })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim());

test('a message reaches everyone in the room, with its id and name', async () => {
  const sunil = await person('Sunil');
  const jo = await person('Jo');
  await sunil.say('Two dosas', 'a1');
  expect(jo.last('message').message).toMatchObject({ room: 'kitchen', name: 'Sunil', text: 'Two dosas', clientId: 'a1' });
  expect(typeof jo.last('message').message.id).toBe('number');
  expect(sunil.texts()).toEqual(['Two dosas']);
});
test('other rooms hear nothing', async () => {
  const sunil = await person('Sunil');
  const desk = await person('Priya', 'front');
  await sunil.say('Gas is low');
  expect(desk.texts()).toEqual([]);
});
test('rubbish is ignored and the server carries on', async () => {
  const sunil = await person('Sunil');
  sunil.socket.send('not json');
  sunil.socket.send('null');
  sunil.socket.send('{"type":"send","clientId":"b","text":7}');
  const stranger = new WebSocket('ws://localhost:3000');
  await new Promise((open) => (stranger.onopen = open));
  stranger.send('{"type":"send","clientId":"c","text":"who am I"}');
  stranger.send('{"type":"join","room":"cellar","name":"x"}');
  await sunil.say('Still here');
  expect(sunil.texts()).toEqual(['Still here']);
  expect(errors()).toEqual([]);
});
test('the page sends and shows messages', async () => {
  await join('Asha');
  const sunil = await person('Sunil');
  await type('Behind you');
  await waitFor(() => expect(shown()).toEqual(['Asha: Behind you']));
  expect(screen.getByLabelText('Message')).toHaveValue('');
  await sunil.say('Heard');
  await waitFor(() => expect(shown()).toEqual(['Asha: Behind you', 'Sunil: Heard']));
});
}
== hint
Remember the name and room on the socket itself when it joins. To send to a room, filter `wss.clients` by that property.
== hint
In React, open the socket in a `useEffect` that depends on name and room, and return `() => ws.close()`.
== hint
`JSON.parse('null')` succeeds and gives `null`, so guard it with `?? {}` as well as `try`.
== solve server/index.js
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';

const ROOMS = ['kitchen', 'front', 'office'];
let nextId = 1;

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;
      broadcast(socket.room, { type: 'message', message: { id: nextId++, room: socket.room, name: socket.name, text, clientId } });
    }
  });
});

server.listen(3000);
== solve src/App.jsx
import { useEffect, useRef, useState } from 'react';

const ROOMS = ['kitchen', 'front', 'office'];

function Chat({ name, room, onRoom, onLeave }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socket = useRef(null);
  const end = useRef(null);

  useEffect(() => {
      const ws = new WebSocket('ws://localhost:3000');
      socket.current = ws;
      ws.onopen = () => ws.send(JSON.stringify({ type: 'join', room, name }));
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        const incoming = data.type === 'history' ? data.messages : data.type === 'message' ? [data.message] : [];
        setMessages((all) => [...all, ...incoming.filter((m) => !all.some((old) => old.id === m.id))]);
      };
      return () => ws.close();
  }, [name, room]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  function submit(event) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if (socket.current.readyState !== WebSocket.OPEN) return;
    socket.current.send(JSON.stringify({ type: 'send', clientId, text: body }));
    setText('');
  }

  return (
    <>
      <nav className="rooms" aria-label="Rooms">
        {ROOMS.map((r) => (
          <button key={r} type="button" aria-current={r === room ? 'page' : undefined} onClick={() => onRoom(r)}>{r}</button>
        ))}
      </nav>
      <div className="bar">
        <h2>{room}</h2>
        <button type="button" onClick={onLeave}>Leave</button>
      </div>
      <ul className="messages" aria-label="Messages">
        {messages.map((m, i) => (
          <li key={m.id} ref={end} className={[m.name === name && 'mine', m.name === messages[i - 1]?.name && 'same'].filter(Boolean).join(' ')}>
            <strong>{m.name}</strong><span className="sr">: </span>{m.text}
          </li>
        ))}
      </ul>
      <form className="composer" onSubmit={submit}>
        <label>Message <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder={`Message ${room}`} /></label>
        <button type="submit">Send</button>
      </form>
    </>
  );
}

export default function App() {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('kitchen');
  const [joined, setJoined] = useState(false);

  function join(event) {
    event.preventDefault();
    if (name.trim()) setJoined(true);
  }

  return (
    <main>
      <h1>Back of house</h1>
      {joined ? (
        <Chat key={room} name={name.trim()} room={room} onRoom={setRoom} onLeave={() => setJoined(false)} />
      ) : (
        <form onSubmit={join}>
          <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>
            Room
            <select value={room} onChange={(e) => setRoom(e.target.value)}>
              {ROOMS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <button type="submit">Join</button>
        </form>
      )}
    </main>
  );
}
== wrong server/index.js | sending every message to every connection
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';

const ROOMS = ['kitchen', 'front', 'office'];
let nextId = 1;

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;
      broadcast(socket.room, { type: 'message', message: { id: nextId++, room: socket.room, name: socket.name, text, clientId } });
    }
  });
});

server.listen(3000);
== why
The server decides who hears what, and stamps each message with a name it remembered at join time, never one sent along with the message. A name typed into a box is still only a claim. A real app takes it from the login session, as in the lesson on sessions.
@end

@milestone History from the database
Keep messages in SQLite, in a table called `messages`. On joining, the server first sends `{"type":"history","messages":[...]}`: the latest **50** messages of that room, oldest first, each shaped like `message` above. The page shows them.
== tests
{
/* Each hop between page and server is a timer. A few short waits in a row always come after it, however slow the machine. */
const delivered = async () => {
  for (let i = 0; i < 8; i++) await wait(5);
};
const person = async (name, room = 'kitchen', extra = {}) => {
  const socket = new WebSocket('ws://localhost:3000');
  const got = [];
  socket.onmessage = (e) => got.push(JSON.parse(e.data));
  await new Promise((open) => (socket.onopen = open));
  socket.send(JSON.stringify({ type: 'join', room, name, ...extra }));
  await delivered();
  let n = 0;
  return {
    socket,
    got,
    say: async (text, clientId = `${name}-${++n}`) => {
      socket.send(JSON.stringify({ type: 'send', clientId, text }));
      await delivered();
    },
    texts: () => got.flatMap((d) => (d.type === 'history' ? d.messages : d.type === 'message' ? [d.message] : [])).map((m) => m.text),
    last: (type) => got.filter((d) => d.type === type).at(-1),
  };
};
const join = async (name = 'Asha', room = 'kitchen') => {
  await user.type(screen.getByLabelText('Your name'), name);
  await user.selectOptions(screen.getByLabelText('Room'), room);
  await user.click(screen.getByRole('button', { name: 'Join' }));
  await screen.findByRole('list', { name: 'Messages' });
  await delivered();
};
const type = async (text) => {
  await user.type(screen.getByLabelText('Message'), text);
  await user.click(screen.getByRole('button', { name: 'Send' }));
};
const shown = () => within(screen.getByRole('list', { name: 'Messages' })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim());

test('a late arrival sees what was said, oldest first', async () => {
  const sunil = await person('Sunil');
  await sunil.say('One');
  await sunil.say('Two');
  const jo = await person('Jo');
  expect(jo.last('history').messages.map((m) => m.text)).toEqual(['One', 'Two']);
  expect(jo.last('history').messages[0]).toMatchObject({ name: 'Sunil', room: 'kitchen', clientId: 'Sunil-1' });
});
test('history is per room and stored in the database', async () => {
  const sunil = await person('Sunil');
  await sunil.say('Kitchen only');
  const desk = await person('Priya', 'front');
  expect(desk.last('history').messages).toEqual([]);
  expect(db('select count(*) as n from messages')[0].n).toBe(1);
});
test('only the latest 50 are sent', async () => {
  const sunil = await person('Sunil');
  for (let i = 1; i <= 5; i++) await sunil.say('old ' + i);
  db("with recursive k(i) as (select 1 union all select i + 1 from k where i < 55) insert into messages (room, name, text, client_id) select 'kitchen', 'bot', 'n' || i, 'k' || i from k");
  const jo = await person('Jo');
  const texts = jo.last('history').messages.map((m) => m.text);
  expect(texts).toHaveLength(50);
  expect([texts[0], texts[49]]).toEqual(['n6', 'n55']);
});
test('the page shows the history', async () => {
  const sunil = await person('Sunil');
  await sunil.say('Fridge door is open');
  await join('Asha');
  await waitFor(() => expect(shown()).toEqual(['Sunil: Fridge door is open']));
});
}
== hint
Columns for `id`, `room`, `name`, `text` and `client_id` are enough. Select `client_id as clientId` so the shape matches.
== hint
"The latest 50, oldest first" is two sorts: take them `order by id desc limit 50`, then wrap that in a query that orders by `id`.
== hint
The page handles `history` and `message` the same way: add the messages it doesn't have yet, by `id`.
== solve server/index.js
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { DatabaseSync } from 'node:sqlite';

const ROOMS = ['kitchen', 'front', 'office'];

const db = new DatabaseSync('chat.db');
db.exec(`create table if not exists messages (
  id integer primary key,
  room text not null,
  name text not null,
  text text not null,
  client_id text not null,
  unique (name, client_id)
)`);
const insert = db.prepare('insert into messages (room, name, text, client_id) values (?, ?, ?, ?)');
const find = db.prepare('select id, room, name, text, client_id as clientId from messages where name = ? and client_id = ?');
const latest = db.prepare(`select * from (
  select id, room, name, text, client_id as clientId from messages where room = ? order by id desc limit 50
) order by id`);

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
      send(socket, { type: 'history', messages: latest.all(data.room) });
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;

      const stored = find.get(socket.name, clientId);
      if (stored) return send(socket, { type: 'message', message: stored });

      insert.run(socket.room, socket.name, text, clientId);
      broadcast(socket.room, { type: 'message', message: find.get(socket.name, clientId) });
    }
  });
});

server.listen(3000);
== wrong server/index.js | taking the first 50 ever written
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { DatabaseSync } from 'node:sqlite';

const ROOMS = ['kitchen', 'front', 'office'];

const db = new DatabaseSync('chat.db');
db.exec(`create table if not exists messages (
  id integer primary key,
  room text not null,
  name text not null,
  text text not null,
  client_id text not null,
  unique (name, client_id)
)`);
const insert = db.prepare('insert into messages (room, name, text, client_id) values (?, ?, ?, ?)');
const find = db.prepare('select id, room, name, text, client_id as clientId from messages where name = ? and client_id = ?');
const latest = db.prepare('select id, room, name, text, client_id as clientId from messages where room = ? order by id limit 50');

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
      send(socket, { type: 'history', messages: latest.all(data.room) });
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;

      const stored = find.get(socket.name, clientId);
      if (stored) return send(socket, { type: 'message', message: stored });

      insert.run(socket.room, socket.name, text, clientId);
      broadcast(socket.room, { type: 'message', message: find.get(socket.name, clientId) });
    }
  });
});

server.listen(3000);
== why
History with a limit keeps joining fast when the table has a year of shouting in it. An index on `(room, id)` would keep the query fast too, and is worth adding once the table is large.
@end

@milestone Who's online
Whenever someone joins or leaves a room, send everyone in it `{"type":"presence","names":[...]}`: the names connected to that room, sorted, each **once** even with two tablets open. Show them in a list named **Online**. The class `people` gives each a green dot.
== tests
{
/* Each hop between page and server is a timer. A few short waits in a row always come after it, however slow the machine. */
const delivered = async () => {
  for (let i = 0; i < 8; i++) await wait(5);
};
const person = async (name, room = 'kitchen', extra = {}) => {
  const socket = new WebSocket('ws://localhost:3000');
  const got = [];
  socket.onmessage = (e) => got.push(JSON.parse(e.data));
  await new Promise((open) => (socket.onopen = open));
  socket.send(JSON.stringify({ type: 'join', room, name, ...extra }));
  await delivered();
  let n = 0;
  return {
    socket,
    got,
    say: async (text, clientId = `${name}-${++n}`) => {
      socket.send(JSON.stringify({ type: 'send', clientId, text }));
      await delivered();
    },
    texts: () => got.flatMap((d) => (d.type === 'history' ? d.messages : d.type === 'message' ? [d.message] : [])).map((m) => m.text),
    last: (type) => got.filter((d) => d.type === type).at(-1),
  };
};
const join = async (name = 'Asha', room = 'kitchen') => {
  await user.type(screen.getByLabelText('Your name'), name);
  await user.selectOptions(screen.getByLabelText('Room'), room);
  await user.click(screen.getByRole('button', { name: 'Join' }));
  await screen.findByRole('list', { name: 'Messages' });
  await delivered();
};
const type = async (text) => {
  await user.type(screen.getByLabelText('Message'), text);
  await user.click(screen.getByRole('button', { name: 'Send' }));
};
const shown = () => within(screen.getByRole('list', { name: 'Messages' })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim());

test('everyone learns who is here', async () => {
  const sunil = await person('Sunil');
  await person('Jo');
  expect(sunil.last('presence').names).toEqual(['Jo', 'Sunil']);
});
test('one person on two screens is listed once', async () => {
  const phone = await person('Jo');
  const tablet = await person('Jo');
  expect(phone.last('presence').names).toEqual(['Jo']);
  tablet.socket.close();
  await delivered();
  expect(phone.last('presence').names).toEqual(['Jo']);
});
test('leaving takes you off the list', async () => {
  const sunil = await person('Sunil');
  const jo = await person('Jo');
  jo.socket.close();
  await delivered();
  expect(sunil.last('presence').names).toEqual(['Sunil']);
});
test('the page shows who is online and updates', async () => {
  await join('Asha');
  const sunil = await person('Sunil');
  const online = () => within(screen.getByRole('list', { name: 'Online' })).getAllByRole('listitem').map((li) => li.textContent.trim());
  await waitFor(() => expect(online()).toEqual(['Asha', 'Sunil']));
  sunil.socket.close();
  await waitFor(() => expect(online()).toEqual(['Asha']));
  await user.click(screen.getByRole('button', { name: 'Leave' }));
  expect(screen.getByLabelText('Your name')).toBeVisible();
});
}
== hint
Don't keep a separate list of names. Work it out from the open connections each time.
== hint
`new Set(names)` drops repeats, and a `close` listener on each socket is the moment to send the new list.
== hint
Count only sockets whose `readyState` is `OPEN`, so the one that's closing isn't included.
== solve server/index.js
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { DatabaseSync } from 'node:sqlite';

const ROOMS = ['kitchen', 'front', 'office'];

const db = new DatabaseSync('chat.db');
db.exec(`create table if not exists messages (
  id integer primary key,
  room text not null,
  name text not null,
  text text not null,
  client_id text not null,
  unique (name, client_id)
)`);
const insert = db.prepare('insert into messages (room, name, text, client_id) values (?, ?, ?, ?)');
const find = db.prepare('select id, room, name, text, client_id as clientId from messages where name = ? and client_id = ?');
const latest = db.prepare(`select * from (
  select id, room, name, text, client_id as clientId from messages where room = ? order by id desc limit 50
) order by id`);

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));
const presence = (room) =>
  broadcast(room, { type: 'presence', names: [...new Set(inRoom(room).map((c) => c.name))].sort() });

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
      send(socket, { type: 'history', messages: latest.all(data.room) });
      presence(data.room);
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;

      const stored = find.get(socket.name, clientId);
      if (stored) return send(socket, { type: 'message', message: stored });

      insert.run(socket.room, socket.name, text, clientId);
      broadcast(socket.room, { type: 'message', message: find.get(socket.name, clientId) });
    }
  });

  socket.on('close', () => socket.room && presence(socket.room));
});

server.listen(3000);
== solve src/App.jsx
import { useEffect, useRef, useState } from 'react';

const ROOMS = ['kitchen', 'front', 'office'];

function Chat({ name, room, onRoom, onLeave }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [online, setOnline] = useState([]);
  const socket = useRef(null);
  const end = useRef(null);

  useEffect(() => {
      const ws = new WebSocket('ws://localhost:3000');
      socket.current = ws;
      ws.onopen = () => ws.send(JSON.stringify({ type: 'join', room, name }));
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'presence') setOnline(data.names);
        const incoming = data.type === 'history' ? data.messages : data.type === 'message' ? [data.message] : [];
        setMessages((all) => [...all, ...incoming.filter((m) => !all.some((old) => old.id === m.id))]);
      };
      return () => ws.close();
  }, [name, room]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  function submit(event) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if (socket.current.readyState !== WebSocket.OPEN) return;
    socket.current.send(JSON.stringify({ type: 'send', clientId, text: body }));
    setText('');
  }

  return (
    <>
      <nav className="rooms" aria-label="Rooms">
        {ROOMS.map((r) => (
          <button key={r} type="button" aria-current={r === room ? 'page' : undefined} onClick={() => onRoom(r)}>{r}</button>
        ))}
      </nav>
      <div className="bar">
        <h2>{room}</h2>
        <button type="button" onClick={onLeave}>Leave</button>
      </div>
      <ul className="people" aria-label="Online">
        {online.map((person) => <li key={person}>{person}</li>)}
      </ul>
      <ul className="messages" aria-label="Messages">
        {messages.map((m, i) => (
          <li key={m.id} ref={end} className={[m.name === name && 'mine', m.name === messages[i - 1]?.name && 'same'].filter(Boolean).join(' ')}>
            <strong>{m.name}</strong><span className="sr">: </span>{m.text}
          </li>
        ))}
      </ul>
      <form className="composer" onSubmit={submit}>
        <label>Message <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder={`Message ${room}`} /></label>
        <button type="submit">Send</button>
      </form>
    </>
  );
}

export default function App() {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('kitchen');
  const [joined, setJoined] = useState(false);

  function join(event) {
    event.preventDefault();
    if (name.trim()) setJoined(true);
  }

  return (
    <main>
      <h1>Back of house</h1>
      {joined ? (
        <Chat key={room} name={name.trim()} room={room} onRoom={setRoom} onLeave={() => setJoined(false)} />
      ) : (
        <form onSubmit={join}>
          <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>
            Room
            <select value={room} onChange={(e) => setRoom(e.target.value)}>
              {ROOMS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <button type="submit">Join</button>
        </form>
      )}
    </main>
  );
}
== wrong server/index.js | keeping a list of names and removing the name when any of its screens closes
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { DatabaseSync } from 'node:sqlite';

const ROOMS = ['kitchen', 'front', 'office'];

const db = new DatabaseSync('chat.db');
db.exec(`create table if not exists messages (
  id integer primary key,
  room text not null,
  name text not null,
  text text not null,
  client_id text not null,
  unique (name, client_id)
)`);
const insert = db.prepare('insert into messages (room, name, text, client_id) values (?, ?, ?, ?)');
const find = db.prepare('select id, room, name, text, client_id as clientId from messages where name = ? and client_id = ?');
const latest = db.prepare(`select * from (
  select id, room, name, text, client_id as clientId from messages where room = ? order by id desc limit 50
) order by id`);

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));
const here = new Map();
const presence = (room) => broadcast(room, { type: 'presence', names: [...(here.get(room) ?? [])].sort() });

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
      send(socket, { type: 'history', messages: latest.all(data.room) });
      here.set(data.room, (here.get(data.room) ?? new Set()).add(name));
      presence(data.room);
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;

      const stored = find.get(socket.name, clientId);
      if (stored) return send(socket, { type: 'message', message: stored });

      insert.run(socket.room, socket.name, text, clientId);
      broadcast(socket.room, { type: 'message', message: find.get(socket.name, clientId) });
    }
  });

  socket.on('close', () => { here.get(socket.room)?.delete(socket.name); if (socket.room) presence(socket.room); });
});

server.listen(3000);
== why
Presence is worked out, not recorded. A stored list has to be corrected on every path, including the ones you forget, such as two tabs. On a real network a phone that loses signal may not close at all for minutes, so servers also ping each connection and drop the silent ones.
@end

@milestone Lose nothing, say nothing twice
When the connection drops, show `Reconnecting` in an element with `role="status"` and try again after half a second, then doubling up to 8 seconds. When it's back, show `Connected` and join again.

- Join may carry `"after": 17`, the highest id the page has. The history then holds only newer messages.
- A message typed while disconnected is sent after reconnecting.
- If the server already has a message with this name and `clientId`, it doesn't store it again. It sends the stored `message` back to the sender only.

Keep `export const wss` in the server: the checks close connections through it.
== tests
{
/* Each hop between page and server is a timer. A few short waits in a row always come after it, however slow the machine. */
const delivered = async () => {
  for (let i = 0; i < 8; i++) await wait(5);
};
const person = async (name, room = 'kitchen', extra = {}) => {
  const socket = new WebSocket('ws://localhost:3000');
  const got = [];
  socket.onmessage = (e) => got.push(JSON.parse(e.data));
  await new Promise((open) => (socket.onopen = open));
  socket.send(JSON.stringify({ type: 'join', room, name, ...extra }));
  await delivered();
  let n = 0;
  return {
    socket,
    got,
    say: async (text, clientId = `${name}-${++n}`) => {
      socket.send(JSON.stringify({ type: 'send', clientId, text }));
      await delivered();
    },
    texts: () => got.flatMap((d) => (d.type === 'history' ? d.messages : d.type === 'message' ? [d.message] : [])).map((m) => m.text),
    last: (type) => got.filter((d) => d.type === type).at(-1),
  };
};
const join = async (name = 'Asha', room = 'kitchen') => {
  await user.type(screen.getByLabelText('Your name'), name);
  await user.selectOptions(screen.getByLabelText('Room'), room);
  await user.click(screen.getByRole('button', { name: 'Join' }));
  await screen.findByRole('list', { name: 'Messages' });
  await delivered();
};
const type = async (text) => {
  await user.type(screen.getByLabelText('Message'), text);
  await user.click(screen.getByRole('button', { name: 'Send' }));
};
const shown = () => within(screen.getByRole('list', { name: 'Messages' })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim());

const drop = () => {
  for (const c of load('server/index.js').wss.clients) c.close(1012);
};
const status = () => screen.getByRole('status').textContent.trim();
const stored = (text) => db('select count(*) as n from messages where text = ?', text)[0].n;

test('a resent message is stored once and others see it once', async () => {
  const sunil = await person('Sunil');
  const jo = await person('Jo');
  await sunil.say('86 the soup', 'z9');
  await sunil.say('86 the soup', 'z9');
  expect(stored('86 the soup')).toBe(1);
  expect(jo.texts()).toEqual(['86 the soup']);
  expect(sunil.texts()).toEqual(['86 the soup', '86 the soup']);
});
test('join can ask for only what is new', async () => {
  const sunil = await person('Sunil');
  await sunil.say('One');
  await sunil.say('Two');
  const first = sunil.got.find((d) => d.type === 'message').message.id;
  const jo = await person('Jo', 'kitchen', { after: first });
  expect(jo.last('history').messages.map((m) => m.text)).toEqual(['Two']);
});
test('the page says it is reconnecting, then connected', async () => {
  await join('Asha');
  await waitFor(() => expect(status()).toBe('Connected'));
  drop();
  await waitFor(() => expect(status()).toBe('Reconnecting'));
  await waitFor(() => expect(status()).toBe('Connected'), { timeout: 3000 });
});
test('messages missed while away arrive, without repeats', async () => {
  await join('Asha');
  await type('Before');
  await waitFor(() => expect(shown()).toEqual(['Asha: Before']));
  drop();
  const sunil = await person('Sunil');
  await sunil.say('While you were out');
  await waitFor(() => expect(shown()).toEqual(['Asha: Before', 'Sunil: While you were out']), { timeout: 3000 });
  await wait(200);
  expect(shown()).toEqual(['Asha: Before', 'Sunil: While you were out']);
});
test('something typed while disconnected is delivered once', async () => {
  await join('Asha');
  drop();
  await waitFor(() => expect(status()).toBe('Reconnecting'));
  await type('Lid');
  await waitFor(() => expect(shown()).toEqual(['Asha: Lid']), { timeout: 3000 });
  await wait(200);
  expect(stored('Lid')).toBe(1);
});
}
== hint
Keep an outbox of messages the server hasn't confirmed, keyed by `clientId`. Remove one when your own `message` with that `clientId` arrives. Resend the rest after joining.
== hint
Store the last id and the outbox in `useRef`, so a new socket inside the same effect can read them without restarting it.
== hint
Put the socket and its handlers in a `connect()` function, call `setTimeout(connect, delay)` from `onclose`, and set a flag in the cleanup so leaving doesn't reconnect.
== solve server/index.js
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { DatabaseSync } from 'node:sqlite';

const ROOMS = ['kitchen', 'front', 'office'];

const db = new DatabaseSync('chat.db');
db.exec(`create table if not exists messages (
  id integer primary key,
  room text not null,
  name text not null,
  text text not null,
  client_id text not null,
  unique (name, client_id)
)`);
const insert = db.prepare('insert into messages (room, name, text, client_id) values (?, ?, ?, ?)');
const find = db.prepare('select id, room, name, text, client_id as clientId from messages where name = ? and client_id = ?');
const since = db.prepare(`select * from (
  select id, room, name, text, client_id as clientId from messages where room = ? and id > ? order by id desc limit 50
) order by id`);

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));
const presence = (room) =>
  broadcast(room, { type: 'presence', names: [...new Set(inRoom(room).map((c) => c.name))].sort() });

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
      send(socket, { type: 'history', messages: since.all(data.room, Number(data.after) || 0) });
      presence(data.room);
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;

      const stored = find.get(socket.name, clientId);
      if (stored) return send(socket, { type: 'message', message: stored });

      insert.run(socket.room, socket.name, text, clientId);
      broadcast(socket.room, { type: 'message', message: find.get(socket.name, clientId) });
    }
  });

  socket.on('close', () => socket.room && presence(socket.room));
});

server.listen(3000);
== solve src/App.jsx
import { useEffect, useRef, useState } from 'react';

const ROOMS = ['kitchen', 'front', 'office'];

function Chat({ name, room, onRoom, onLeave }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [online, setOnline] = useState([]);
  const [status, setStatus] = useState('Connecting');
  const last = useRef(0);
  const outbox = useRef(new Map()); // clientId -> text, until the server has it
  const socket = useRef(null);
  const end = useRef(null);

  const transmit = (clientId, body) => socket.current.send(JSON.stringify({ type: 'send', clientId, text: body }));

  useEffect(() => {
    let ws;
    let timer;
    let delay = 500;
    let leaving = false;

    function connect() {
      ws = new WebSocket('ws://localhost:3000');
      socket.current = ws;
      ws.onopen = () => {
        delay = 500;
        setStatus('Connected');
        ws.send(JSON.stringify({ type: 'join', room, name, after: last.current }));
        for (const [clientId, body] of outbox.current) transmit(clientId, body);
      };
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'presence') setOnline(data.names);
        const incoming = data.type === 'history' ? data.messages : data.type === 'message' ? [data.message] : [];
        for (const m of incoming) {
          last.current = Math.max(last.current, m.id);
          if (m.name === name) outbox.current.delete(m.clientId);
        }
        setMessages((all) => [...all, ...incoming.filter((m) => !all.some((old) => old.id === m.id))]);
      };
      ws.onclose = () => {
        if (leaving) return;
        setStatus('Reconnecting');
        timer = setTimeout(connect, delay);
        delay = Math.min(delay * 2, 8000);
      };
    }

    connect();
    return () => {
      leaving = true;
      clearTimeout(timer);
      ws.close();
    };
  }, [name, room]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  function submit(event) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    outbox.current.set(clientId, body);
    if (socket.current.readyState === WebSocket.OPEN) transmit(clientId, body);
    setText('');
  }

  return (
    <>
      <nav className="rooms" aria-label="Rooms">
        {ROOMS.map((r) => (
          <button key={r} type="button" aria-current={r === room ? 'page' : undefined} disabled={status !== 'Connected' && r !== room} onClick={() => onRoom(r)}>{r}</button>
        ))}
      </nav>
      <div className="bar">
        <h2>{room}</h2>
        <button type="button" onClick={onLeave}>Leave</button>
      </div>
      <p role="status" data-state={status}>{status}</p>
      <ul className="people" aria-label="Online">
        {online.map((person) => <li key={person}>{person}</li>)}
      </ul>
      <ul className="messages" aria-label="Messages">
        {messages.map((m, i) => (
          <li key={m.id} ref={end} className={[m.name === name && 'mine', m.name === messages[i - 1]?.name && 'same'].filter(Boolean).join(' ')}>
            <strong>{m.name}</strong><span className="sr">: </span>{m.text}
          </li>
        ))}
      </ul>
      <form className="composer" onSubmit={submit}>
        <label>Message <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder={`Message ${room}`} /></label>
        <button type="submit">Send</button>
      </form>
    </>
  );
}

export default function App() {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('kitchen');
  const [joined, setJoined] = useState(false);

  function join(event) {
    event.preventDefault();
    if (name.trim()) setJoined(true);
  }

  return (
    <main>
      <h1>Back of house</h1>
      {joined ? (
        <Chat key={room} name={name.trim()} room={room} onRoom={setRoom} onLeave={() => setJoined(false)} />
      ) : (
        <form onSubmit={join}>
          <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>
            Room
            <select value={room} onChange={(e) => setRoom(e.target.value)}>
              {ROOMS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <button type="submit">Join</button>
        </form>
      )}
    </main>
  );
}
== wrong server/index.js | storing every copy that arrives
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { DatabaseSync } from 'node:sqlite';

const ROOMS = ['kitchen', 'front', 'office'];

const db = new DatabaseSync('chat.db');
db.exec(`create table if not exists messages (
  id integer primary key,
  room text not null,
  name text not null,
  text text not null,
  client_id text not null
)`);
const insert = db.prepare('insert into messages (room, name, text, client_id) values (?, ?, ?, ?)');
const find = db.prepare('select id, room, name, text, client_id as clientId from messages where name = ? and client_id = ?');
const since = db.prepare(`select * from (
  select id, room, name, text, client_id as clientId from messages where room = ? and id > ? order by id desc limit 50
) order by id`);

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));
const presence = (room) =>
  broadcast(room, { type: 'presence', names: [...new Set(inRoom(room).map((c) => c.name))].sort() });

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
      send(socket, { type: 'history', messages: since.all(data.room, Number(data.after) || 0) });
      presence(data.room);
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;

      insert.run(socket.room, socket.name, text, clientId);
      broadcast(socket.room, { type: 'message', message: find.get(socket.name, clientId) });
    }
  });

  socket.on('close', () => socket.room && presence(socket.room));
});

server.listen(3000);
== wrong src/App.jsx | sending only when the line is up and forgetting the rest
import { useEffect, useRef, useState } from 'react';

const ROOMS = ['kitchen', 'front', 'office'];

function Chat({ name, room, onRoom, onLeave }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [online, setOnline] = useState([]);
  const [status, setStatus] = useState('Connecting');
  const last = useRef(0);
  const outbox = useRef(new Map()); // clientId -> text, until the server has it
  const socket = useRef(null);
  const end = useRef(null);

  const transmit = (clientId, body) => socket.current.send(JSON.stringify({ type: 'send', clientId, text: body }));

  useEffect(() => {
    let ws;
    let timer;
    let delay = 500;
    let leaving = false;

    function connect() {
      ws = new WebSocket('ws://localhost:3000');
      socket.current = ws;
      ws.onopen = () => {
        delay = 500;
        setStatus('Connected');
        ws.send(JSON.stringify({ type: 'join', room, name, after: last.current }));
        for (const [clientId, body] of outbox.current) transmit(clientId, body);
      };
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'presence') setOnline(data.names);
        const incoming = data.type === 'history' ? data.messages : data.type === 'message' ? [data.message] : [];
        for (const m of incoming) {
          last.current = Math.max(last.current, m.id);
          if (m.name === name) outbox.current.delete(m.clientId);
        }
        setMessages((all) => [...all, ...incoming.filter((m) => !all.some((old) => old.id === m.id))]);
      };
      ws.onclose = () => {
        if (leaving) return;
        setStatus('Reconnecting');
        timer = setTimeout(connect, delay);
        delay = Math.min(delay * 2, 8000);
      };
    }

    connect();
    return () => {
      leaving = true;
      clearTimeout(timer);
      ws.close();
    };
  }, [name, room]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  function submit(event) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if (socket.current.readyState === WebSocket.OPEN) transmit(clientId, body);
    setText('');
  }

  return (
    <>
      <nav className="rooms" aria-label="Rooms">
        {ROOMS.map((r) => (
          <button key={r} type="button" aria-current={r === room ? 'page' : undefined} disabled={status !== 'Connected' && r !== room} onClick={() => onRoom(r)}>{r}</button>
        ))}
      </nav>
      <div className="bar">
        <h2>{room}</h2>
        <button type="button" onClick={onLeave}>Leave</button>
      </div>
      <p role="status" data-state={status}>{status}</p>
      <ul className="people" aria-label="Online">
        {online.map((person) => <li key={person}>{person}</li>)}
      </ul>
      <ul className="messages" aria-label="Messages">
        {messages.map((m, i) => (
          <li key={m.id} ref={end} className={[m.name === name && 'mine', m.name === messages[i - 1]?.name && 'same'].filter(Boolean).join(' ')}>
            <strong>{m.name}</strong><span className="sr">: </span>{m.text}
          </li>
        ))}
      </ul>
      <form className="composer" onSubmit={submit}>
        <label>Message <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder={`Message ${room}`} /></label>
        <button type="submit">Send</button>
      </form>
    </>
  );
}

export default function App() {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('kitchen');
  const [joined, setJoined] = useState(false);

  function join(event) {
    event.preventDefault();
    if (name.trim()) setJoined(true);
  }

  return (
    <main>
      <h1>Back of house</h1>
      {joined ? (
        <Chat key={room} name={name.trim()} room={room} onRoom={setRoom} onLeave={() => setJoined(false)} />
      ) : (
        <form onSubmit={join}>
          <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>
            Room
            <select value={room} onChange={(e) => setRoom(e.target.value)}>
              {ROOMS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <button type="submit">Join</button>
        </form>
      )}
    </main>
  );
}
== why
A sender can't know whether a message arrived when the line drops just after sending. It can give up, and sometimes lose one, or send again, and sometimes double one. Resending **and** having the server recognise the `clientId` gets both right. Doing the same thing twice with the effect of once is called being **idempotent**. One gap is left: a tablet that was away for more than 50 messages gets only the latest 50. Loading older ones closes it.
@end

@milestone Limits
One stuck key or one bored new starter shouldn't bury the room.

- At most 500 characters of text.
- At most 5 messages in any 10 seconds per **name**, across all their screens. Read the time from `clock.now()` in `server/clock.js`.
- A refused message isn't stored or shown. The sender gets `{"type":"error","reason":"...","clientId":"..."}`.
- Resending a message the server already has isn't counted.

The page shows the reason with `role="alert"` (class `error`) and puts the refused text back in the box.
== tests
{
/* Each hop between page and server is a timer. A few short waits in a row always come after it, however slow the machine. */
const delivered = async () => {
  for (let i = 0; i < 8; i++) await wait(5);
};
const person = async (name, room = 'kitchen', extra = {}) => {
  const socket = new WebSocket('ws://localhost:3000');
  const got = [];
  socket.onmessage = (e) => got.push(JSON.parse(e.data));
  await new Promise((open) => (socket.onopen = open));
  socket.send(JSON.stringify({ type: 'join', room, name, ...extra }));
  await delivered();
  let n = 0;
  return {
    socket,
    got,
    say: async (text, clientId = `${name}-${++n}`) => {
      socket.send(JSON.stringify({ type: 'send', clientId, text }));
      await delivered();
    },
    texts: () => got.flatMap((d) => (d.type === 'history' ? d.messages : d.type === 'message' ? [d.message] : [])).map((m) => m.text),
    last: (type) => got.filter((d) => d.type === type).at(-1),
  };
};
const join = async (name = 'Asha', room = 'kitchen') => {
  await user.type(screen.getByLabelText('Your name'), name);
  await user.selectOptions(screen.getByLabelText('Room'), room);
  await user.click(screen.getByRole('button', { name: 'Join' }));
  await screen.findByRole('list', { name: 'Messages' });
  await delivered();
};
const type = async (text) => {
  await user.type(screen.getByLabelText('Message'), text);
  await user.click(screen.getByRole('button', { name: 'Send' }));
};
const shown = () => within(screen.getByRole('list', { name: 'Messages' })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim());

test('a message over 500 characters is refused', async () => {
  const sunil = await person('Sunil');
  await sunil.say('x'.repeat(500), 'ok');
  await sunil.say('x'.repeat(501), 'long');
  expect(sunil.last('error')).toMatchObject({ clientId: 'long' });
  expect(db('select count(*) as n from messages')[0].n).toBe(1);
});
test('the sixth message in ten seconds is refused, on any screen', async () => {
  const { clock } = load('server/clock.js');
  clock.now = () => 50000;
  const phone = await person('Jo');
  const tablet = await person('Jo');
  const sunil = await person('Sunil');
  for (let i = 1; i <= 5; i++) await phone.say('m' + i, 'p' + i);
  await tablet.say('m6', 't6');
  expect(tablet.last('error')).toMatchObject({ clientId: 't6' });
  expect(sunil.texts()).toHaveLength(5);
  await sunil.say('mine is fine');
  expect(sunil.texts()).toHaveLength(6);
});
test('after ten seconds you can talk again, and resends are free', async () => {
  const { clock } = load('server/clock.js');
  clock.now = () => 50000;
  const jo = await person('Jo');
  for (let i = 1; i <= 5; i++) await jo.say('m' + i, 'p' + i);
  await jo.say('m5', 'p5');
  expect(jo.last('error')).toBeUndefined();
  clock.now = () => 60001;
  await jo.say('back', 'p6');
  expect(jo.texts().at(-1)).toBe('back');
});
test('the page explains a refusal and keeps the words', async () => {
  const { clock } = load('server/clock.js');
  clock.now = () => 50000;
  await join('Asha');
  for (let i = 1; i <= 6; i++) await type('n' + i);
  expect(await screen.findByRole('alert')).toBeVisible();
  await waitFor(() => expect(screen.getByLabelText('Message')).toHaveValue('n6'));
  expect(shown()).toHaveLength(5);
});
}
== hint
Keep, for each name, the times of recent messages. Drop those older than 10 seconds before counting.
== hint
Check for an already stored `clientId` first, then length, then rate.
== hint
On `error`, the page still has the text in its outbox under that `clientId`. Put it back in the box and delete it, or it will be resent forever.
== solve server/index.js
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { DatabaseSync } from 'node:sqlite';
import { clock } from './clock.js';

const ROOMS = ['kitchen', 'front', 'office'];
const MAX_LENGTH = 500;
const MAX_PER_WINDOW = 5;
const WINDOW = 10_000;
const recent = new Map(); // name -> times of the latest messages

const db = new DatabaseSync('chat.db');
db.exec(`create table if not exists messages (
  id integer primary key,
  room text not null,
  name text not null,
  text text not null,
  client_id text not null,
  unique (name, client_id)
)`);
const insert = db.prepare('insert into messages (room, name, text, client_id) values (?, ?, ?, ?)');
const find = db.prepare('select id, room, name, text, client_id as clientId from messages where name = ? and client_id = ?');
const since = db.prepare(`select * from (
  select id, room, name, text, client_id as clientId from messages where room = ? and id > ? order by id desc limit 50
) order by id`);

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));
const presence = (room) =>
  broadcast(room, { type: 'presence', names: [...new Set(inRoom(room).map((c) => c.name))].sort() });

function tooFast(name) {
  const now = clock.now();
  const times = (recent.get(name) ?? []).filter((t) => now - t < WINDOW);
  const full = times.length >= MAX_PER_WINDOW;
  if (!full) times.push(now);
  recent.set(name, times);
  return full;
}

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
      send(socket, { type: 'history', messages: since.all(data.room, Number(data.after) || 0) });
      presence(data.room);
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;

      const stored = find.get(socket.name, clientId);
      if (stored) return send(socket, { type: 'message', message: stored });

      const refuse = (reason) => send(socket, { type: 'error', reason, clientId });
      if (text.length > MAX_LENGTH) return refuse(`Keep it under ${MAX_LENGTH} characters.`);
      if (tooFast(socket.name)) return refuse('Too many messages. Wait a few seconds.');

      insert.run(socket.room, socket.name, text, clientId);
      broadcast(socket.room, { type: 'message', message: find.get(socket.name, clientId) });
    }
  });

  socket.on('close', () => socket.room && presence(socket.room));
});

server.listen(3000);
== solve src/App.jsx
import { useEffect, useRef, useState } from 'react';

const ROOMS = ['kitchen', 'front', 'office'];

function Chat({ name, room, onRoom, onLeave }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [online, setOnline] = useState([]);
  const [status, setStatus] = useState('Connecting');
  const last = useRef(0);
  const outbox = useRef(new Map()); // clientId -> text, until the server has it
  const [notice, setNotice] = useState('');
  const socket = useRef(null);
  const end = useRef(null);

  const transmit = (clientId, body) => socket.current.send(JSON.stringify({ type: 'send', clientId, text: body }));

  useEffect(() => {
    let ws;
    let timer;
    let delay = 500;
    let leaving = false;

    function connect() {
      ws = new WebSocket('ws://localhost:3000');
      socket.current = ws;
      ws.onopen = () => {
        delay = 500;
        setStatus('Connected');
        ws.send(JSON.stringify({ type: 'join', room, name, after: last.current }));
        for (const [clientId, body] of outbox.current) transmit(clientId, body);
      };
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'presence') setOnline(data.names);
        if (data.type === 'error') {
          setNotice(data.reason);
          const refused = outbox.current.get(data.clientId);
          if (refused) setText((typed) => typed || refused);
          outbox.current.delete(data.clientId);
        }
        const incoming = data.type === 'history' ? data.messages : data.type === 'message' ? [data.message] : [];
        for (const m of incoming) {
          last.current = Math.max(last.current, m.id);
          if (m.name === name) outbox.current.delete(m.clientId);
        }
        setMessages((all) => [...all, ...incoming.filter((m) => !all.some((old) => old.id === m.id))]);
      };
      ws.onclose = () => {
        if (leaving) return;
        setStatus('Reconnecting');
        timer = setTimeout(connect, delay);
        delay = Math.min(delay * 2, 8000);
      };
    }

    connect();
    return () => {
      leaving = true;
      clearTimeout(timer);
      ws.close();
    };
  }, [name, room]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  function submit(event) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    outbox.current.set(clientId, body);
    if (socket.current.readyState === WebSocket.OPEN) transmit(clientId, body);
    setNotice('');
    setText('');
  }

  return (
    <>
      <nav className="rooms" aria-label="Rooms">
        {ROOMS.map((r) => (
          <button key={r} type="button" aria-current={r === room ? 'page' : undefined} disabled={status !== 'Connected' && r !== room} onClick={() => onRoom(r)}>{r}</button>
        ))}
      </nav>
      <div className="bar">
        <h2>{room}</h2>
        <button type="button" onClick={onLeave}>Leave</button>
      </div>
      <p role="status" data-state={status}>{status}</p>
      <ul className="people" aria-label="Online">
        {online.map((person) => <li key={person}>{person}</li>)}
      </ul>
      <ul className="messages" aria-label="Messages">
        {messages.map((m, i) => (
          <li key={m.id} ref={end} className={[m.name === name && 'mine', m.name === messages[i - 1]?.name && 'same'].filter(Boolean).join(' ')}>
            <strong>{m.name}</strong><span className="sr">: </span>{m.text}
          </li>
        ))}
      </ul>
      {notice && <p role="alert" className="error">{notice}</p>}
      <form className="composer" onSubmit={submit}>
        <label>Message <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder={`Message ${room}`} /></label>
        <button type="submit">Send</button>
      </form>
    </>
  );
}

export default function App() {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('kitchen');
  const [joined, setJoined] = useState(false);

  function join(event) {
    event.preventDefault();
    if (name.trim()) setJoined(true);
  }

  return (
    <main>
      <h1>Back of house</h1>
      {joined ? (
        <Chat key={room} name={name.trim()} room={room} onRoom={setRoom} onLeave={() => setJoined(false)} />
      ) : (
        <form onSubmit={join}>
          <label>Your name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>
            Room
            <select value={room} onChange={(e) => setRoom(e.target.value)}>
              {ROOMS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <button type="submit">Join</button>
        </form>
      )}
    </main>
  );
}
== wrong server/index.js | counting per connection, so a second tablet doubles the limit
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { DatabaseSync } from 'node:sqlite';
import { clock } from './clock.js';

const ROOMS = ['kitchen', 'front', 'office'];
const MAX_LENGTH = 500;
const MAX_PER_WINDOW = 5;
const WINDOW = 10_000;
const recent = new Map(); // name -> times of the latest messages

const db = new DatabaseSync('chat.db');
db.exec(`create table if not exists messages (
  id integer primary key,
  room text not null,
  name text not null,
  text text not null,
  client_id text not null,
  unique (name, client_id)
)`);
const insert = db.prepare('insert into messages (room, name, text, client_id) values (?, ?, ?, ?)');
const find = db.prepare('select id, room, name, text, client_id as clientId from messages where name = ? and client_id = ?');
const since = db.prepare(`select * from (
  select id, room, name, text, client_id as clientId from messages where room = ? and id > ? order by id desc limit 50
) order by id`);

const server = createServer((req, res) => {
  res.writeHead(404);
  res.end();
});
export const wss = new WebSocketServer({ server });

const inRoom = (room) => [...wss.clients].filter((c) => c.room === room && c.readyState === c.OPEN);
const send = (socket, data) => socket.send(JSON.stringify(data));
const broadcast = (room, data) => inRoom(room).forEach((c) => send(c, data));
const presence = (room) =>
  broadcast(room, { type: 'presence', names: [...new Set(inRoom(room).map((c) => c.name))].sort() });

function tooFast(name) {
  const now = clock.now();
  const times = (recent.get(name) ?? []).filter((t) => now - t < WINDOW);
  const full = times.length >= MAX_PER_WINDOW;
  if (!full) times.push(now);
  recent.set(name, times);
  return full;
}

function parse(raw) {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}
const word = (x) => (typeof x === 'string' ? x.trim() : '');

wss.on('connection', (socket) => {
  socket.on('message', (raw) => {
    const data = parse(raw);

    if (data.type === 'join') {
      const name = word(data.name);
      if (!name || !ROOMS.includes(data.room)) return;
      socket.name = name;
      socket.room = data.room;
      send(socket, { type: 'history', messages: since.all(data.room, Number(data.after) || 0) });
      presence(data.room);
    }

    if (data.type === 'send' && socket.room) {
      const text = word(data.text);
      const clientId = word(data.clientId);
      if (!text || !clientId) return;

      const stored = find.get(socket.name, clientId);
      if (stored) return send(socket, { type: 'message', message: stored });

      const refuse = (reason) => send(socket, { type: 'error', reason, clientId });
      if (text.length > MAX_LENGTH) return refuse(`Keep it under ${MAX_LENGTH} characters.`);
      if (tooFast(socket)) return refuse('Too many messages. Wait a few seconds.');

      insert.run(socket.room, socket.name, text, clientId);
      broadcast(socket.room, { type: 'message', message: find.get(socket.name, clientId) });
    }
  });

  socket.on('close', () => socket.room && presence(socket.room));
});

server.listen(3000);
== why
Limits belong on the server, because anyone can write their own page. Counting per name stops the second-tablet trick, and counting before storing keeps the table clean. Someone who writes their own page can still join under a new name, so a limit that must hold counts by login. The counts live in memory, so a restart forgives everyone and two servers would each allow five. For a restaurant that's fine, and worth knowing.
@end
