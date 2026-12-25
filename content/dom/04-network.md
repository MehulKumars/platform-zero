---
title: Talking to a server
goal: Fetch and send data, and report every outcome.
min: 30
needs: dom/live-forms, js/async, js/errors
---
A support team's ticket page works on the office network. Then someone opens it on a train, and it shows nothing at all, with no hint why. Before fixing that, guess what this prints.

@predict js What does this print?
// A stand-in for fetch: the server answers "404 Not Found".
const fakeFetch = async () => new Response('Not found', { status: 404 });

try {
  const response = await fakeFetch();
  console.log('got', response.status, response.ok);
} catch {
  console.log('failed');
}
== options
failed
got 404 false
got 404 true
== output
got 404 false
== why
A 404 is a **successful conversation**: you asked, the server answered. `fetch` only throws when there's no answer at all, such as no network or a cancelled request. Check `response.ok`, which is true for statuses 200 to 299.
@end
`fetch` separates "did I get an answer" from "did I like the answer". The promise from `fetch` settles as soon as the **status and headers** arrive. The body, the actual content, may still be on its way, and that's why reading it with `response.json()` is a second thing to wait for.

@why Why a 404 doesn't throw
A 404 or a 500 is still an answer from the server, and it often has a body you want, such as a message saying which field was wrong. If `fetch` threw for those, you'd lose the easy way to read it. So it rejects only when there's no answer to give you, and leaves the judging to your code.
@end

## Five places to fail

@rule What can happen to a request, in order
| | What happened | What your code sees |
|---|---|---|
| 1 | no answer: offline, unknown host, blocked by CORS | `fetch` rejects with a `TypeError` |
| 1 | you cancelled it, or your time limit ran out | `fetch` rejects with `AbortError` or `TimeoutError` |
| 2 | an answer with a bad status | it resolves, and `response.ok` is `false` |
| 3 | a body that isn't JSON | `response.json()` rejects with `SyntaxError` |
| 4 | the connection is lost or cancelled while the body is read | `response.json()` rejects with another error |
| 5 | valid JSON that isn't what you expected | nothing at all. You have to check |

`response.ok` is `true` for statuses 200 to 299.
@end

CORS is the browser's rule about reading answers from other sites, and it's the next lesson. Number 3 is common in real life: a hotel's Wi-Fi or an expired session answers with a sign-in **page**, status 200, where you expected data.

@walk js One function, one odd answer
The stand-in server returns a sign-in page with status 200.
== code
async function read(send) {
  let response;
  try { response = await send(); }
  catch { return 'no answer'; }
  if (!response.ok) return 'status ' + response.status;
  let data;
  try { data = await response.json(); }
  catch { return 'could not read the body'; }
  if (!Array.isArray(data)) return 'wrong shape';
  return data.length + ' tickets';
}
console.log(await read(async () => new Response('<h1>Sign in</h1>')));
== step 3
| response = status 200
An answer arrived, so the first `catch` is skipped.
== step 5
| ask: Does this line return? :: No, because the status is 200 | Yes, it returns status 200 | Yes, because the body is HTML
`ok` looks at the status only. It knows nothing about the body.
== step 7 8
The body starts with `<`, which can't start JSON, so `json()` rejects and this `catch` runs.
== step 12
| out: could not read the body
Each `return` names a different problem, so the screen can say something true.
@end

A body can be **read once**. A second `json()` or `text()` on the same response rejects. If two parts of your code both need it, call `response.clone()` before the first read.

@quiz The server sends status 400 with `{"error": "Name is taken"}`. Your code runs `if (!response.ok) console.log(await response.text());` and then `const data = await response.json();`. What happens at the second read?
+ It rejects, because the body was already used | Right. Read it once and keep the result, or clone first.
- It gives the object, since `text()` only looks | Reading consumes the stream of bytes. Nothing is left.
- It rejects, because a 400 has no JSON | The status doesn't limit what a body holds. This one is fine JSON.
@end

@code js Name what went wrong
`send()` stands in for `fetch`. Return `{ tickets }` when all is well. Otherwise return `{ problem }` with one of: `'offline'` (no answer, or cut off while reading), `'cancelled'`, `'timeout'`, `'status'`, `'format'` (not JSON) or `'shape'` (not an array where every item has a `title` string).
== starter
async function readTickets(send) {
  const response = await send();
  return { tickets: await response.json() };
}
== solution
const why = (error) =>
  error.name === 'AbortError' ? 'cancelled' : error.name === 'TimeoutError' ? 'timeout' : 'offline';

async function readTickets(send) {
  let response;
  try {
    response = await send();
  } catch (error) {
    return { problem: why(error) };
  }
  if (!response.ok) return { problem: 'status' };

  let data;
  try {
    data = await response.json();
  } catch (error) {
    return { problem: error.name === 'SyntaxError' ? 'format' : why(error) };
  }
  const fine = Array.isArray(data) && data.every((t) => typeof t?.title === 'string');
  return fine ? { tickets: data } : { problem: 'shape' };
}
== tests
const answer = (body, status = 200) => async () => new Response(body, { status });
const fail = (name) => async () => { const e = new Error("x"); e.name = name; throw e; };
const cut = async () => new Response(new ReadableStream({ start(c) { c.error(new TypeError("lost")); } }));
check("good data", await readTickets(answer('[{"title":"Refund"}]')), { tickets: [{ title: "Refund" }] });
check("an empty list is fine", await readTickets(answer("[]")), { tickets: [] });
check("no network", await readTickets(fail("TypeError")), { problem: "offline" });
check("cancelled", await readTickets(fail("AbortError")), { problem: "cancelled" });
check("too slow", await readTickets(fail("TimeoutError")), { problem: "timeout" });
check("a 500", await readTickets(answer("[]", 500)), { problem: "status" });
check("a sign-in page", await readTickets(answer("<h1>Sign in</h1>")), { problem: "format" });
check("cut off while reading", await readTickets(cut), { problem: "offline" });
check("an object where a list should be", await readTickets(answer('{"items":[]}')), { problem: "shape" });
check("a list with a bad item", await readTickets(answer('[{"title":"a"},null]')), { problem: "shape" });
== wrong
async function readTickets(send) {
  try {
    const response = await send();
    if (!response.ok) return { problem: 'status' };
    return { tickets: await response.json() };
  } catch {
    return { problem: 'offline' };
  }
}
== hint
Use two separate `try` blocks, one round `send()` and one round `response.json()`, so you know which step failed.
== hint
In a `catch`, `error.name` tells the cases apart: `'AbortError'`, `'TimeoutError'`, `'SyntaxError'`.
== hint
For the shape: `Array.isArray(data) && data.every((t) => typeof t?.title === 'string')`.
== why
One large `try` can't tell a lost train connection from a broken server. Checking the shape at the door means the drawing code never meets `undefined`.
@end

@sort The first digit of a status tells you what to do.
== buckets
2xx: it worked
4xx: change the request
5xx: the server failed
== items
1 201 Created | The new thing now exists.
2 401 Unauthorized | You need to sign in first.
2 404 Not Found | Nothing lives at that address.
3 500 Internal Server Error | A bug or crash on their side.
3 503 Service Unavailable | Overloaded or down. Trying later may work.
2 422 Unprocessable Content | The data you sent didn't pass their checks.
1 204 No Content | Done, with nothing to send back. Don't call `json()` on it.
== why
Offering "Try again" makes sense for a 5xx or a lost connection. For a 4xx, the same request will usually get the same answer.
@end
## Four states on screen

Any list from a server is **loading**, **empty**, **failed** or **showing items**. A blank screen leaves people unable to tell the first three apart.

@web html Say what's happening
`show(team)` fetches that team's tickets. Write it so `#status` says **Loading…** while waiting, **No tickets** for an empty list, and **Could not load** when the request fails, with a **Retry** button that asks again. Otherwise list the titles and leave the status empty.
== file app.js
const status = document.querySelector('#status');
const list = document.querySelector('#tickets');
const retry = document.querySelector('#retry');

async function show(team) {
  const response = await fetch(`/api/tickets?team=${team}`);
  const tickets = await response.json();
  list.replaceChildren(...tickets.map((t) => Object.assign(document.createElement('li'), { textContent: t.title })));
}

for (const button of document.querySelectorAll('[data-team]')) {
  button.addEventListener('click', () => show(button.dataset.team));
}
== file index.html
<button data-team="billing">Billing</button>
<button data-team="new">New team</button>
<button data-team="search">Search</button>
<p id="status" role="status"></p>
<button id="retry" hidden>Retry</button>
<ul id="tickets"></ul>
<script src="app.js"></script>
== lock server.js
import { createServer } from 'node:http';

let searchCalls = 0;
const data = { billing: [{ title: 'Charged twice' }, { title: 'No receipt' }], new: [], search: [{ title: 'Results are slow' }] };

createServer((req, res) => {
  const team = new URL(req.url, 'http://localhost').searchParams.get('team');
  setTimeout(() => {
    // The search team's first request always fails.
    if (team === 'search' && ++searchCalls === 1) return res.writeHead(500, { 'content-type': 'application/json' }).end('[]');
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(data[team] ?? []));
  }, 200);
}).listen(3000);
== solve app.js
const status = document.querySelector('#status');
const list = document.querySelector('#tickets');
const retry = document.querySelector('#retry');

async function show(team) {
  status.textContent = 'Loading…';
  retry.hidden = true;
  list.replaceChildren();
  try {
    const response = await fetch(`/api/tickets?team=${team}`);
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const tickets = await response.json();
    status.textContent = tickets.length ? '' : 'No tickets';
    list.replaceChildren(...tickets.map((t) => Object.assign(document.createElement('li'), { textContent: t.title })));
  } catch (error) {
    console.warn(error);
    status.textContent = 'Could not load the tickets.';
    retry.hidden = false;
    retry.onclick = () => show(team);
  }
}

for (const button of document.querySelectorAll('[data-team]')) {
  button.addEventListener('click', () => show(button.dataset.team));
}
== wrong app.js | relying on catch alone, so a 500 is treated as success
const status = document.querySelector('#status');
const list = document.querySelector('#tickets');
const retry = document.querySelector('#retry');

async function show(team) {
  status.textContent = 'Loading…';
  retry.hidden = true;
  list.replaceChildren();
  try {
    const response = await fetch(`/api/tickets?team=${team}`);
    const tickets = await response.json();
    status.textContent = tickets.length ? '' : 'No tickets';
    list.replaceChildren(...tickets.map((t) => Object.assign(document.createElement('li'), { textContent: t.title })));
  } catch {
    status.textContent = 'Could not load the tickets.';
    retry.hidden = false;
    retry.onclick = () => show(team);
  }
}

for (const button of document.querySelectorAll('[data-team]')) {
  button.addEventListener('click', () => show(button.dataset.team));
}
== tests
test('says it is loading, then lists the tickets', async () => {
  await user.click(screen.getByRole('button', { name: 'Billing' }));
  expect($('#status')).toHaveTextContent(/loading/i);
  await waitFor(() => expect($$('#tickets li')).toHaveLength(2));
  expect($('#status').textContent.trim()).toBe('');
});
test('an empty list says so', async () => {
  await user.click(screen.getByRole('button', { name: 'New team' }));
  await waitFor(() => expect($('#status')).toHaveTextContent(/no tickets/i));
});
test('a server error shows a message, and Retry recovers', async () => {
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await waitFor(() => expect($('#status')).toHaveTextContent(/could not load/i));
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  await waitFor(() => expect($('#tickets')).toHaveTextContent('Results are slow'));
  expect($('#retry')).not.toBeVisible();
});
== hint
Set "Loading…" before the `await`. Wrap the request in `try` and `catch`.
== hint
Inside `try`, throw when `!response.ok`, so bad statuses land in the same `catch`.
== why
Open the network panel and press Search. The request got its answer, and the answer was 500. Only your `ok` check noticed.
@end
## Sending data

A request has a **method**. `GET` reads. `POST` usually creates something or starts an action, `PUT` replaces the thing at an address, and `DELETE` removes it. Sending a `GET`, `PUT` or `DELETE` twice is meant to leave the server as sending it once would. That's called **idempotent**. `POST` isn't: two can mean two orders.

```js
fetch('/api/replies', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ text }),
});
```

The `content-type` header says what the body is. For a `URLSearchParams` or `FormData` body, the browser writes it for you. Cookies go along to your own origin by default (`credentials: 'same-origin'`).

@web html Send a reply without losing it
Send the reply with `POST`. On success (201), add it to the list and empty the box. On failure, show the server's `error` message, or **You seem to be offline** when there's no answer, and **keep what was typed**. Disable the button while sending.
== file app.js
const form = document.querySelector('#reply');
const box = document.querySelector('#text');
const button = form.querySelector('button');
const status = document.querySelector('#status');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  // send it
});
== file index.html
<ul id="replies"></ul>
<form id="reply">
  <label>Your reply <textarea id="text" rows="3"></textarea></label>
  <button>Send</button>
</form>
<p id="status" role="status"></p>
<script src="app.js"></script>
== lock server.js
import { createServer } from 'node:http';

createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const { text = '' } = JSON.parse(body || '{}');
  const send = (status, data) => res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));
  setTimeout(() => {
    if (!text.trim()) return send(400, { error: 'Write something before sending.' });
    if (text.length > 80) return send(400, { error: 'Keep replies under 80 characters.' });
    send(201, { text: text.trim() });
  }, 150);
}).listen(3000);
== solve app.js
const form = document.querySelector('#reply');
const box = document.querySelector('#text');
const button = form.querySelector('button');
const status = document.querySelector('#status');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch('/api/replies', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: box.value }),
    });
    const data = await response.json();
    if (response.ok) {
      document.querySelector('#replies').append(Object.assign(document.createElement('li'), { textContent: data.text }));
      box.value = '';
      status.textContent = '';
    } else {
      status.textContent = data.error;
    }
  } catch {
    status.textContent = 'You seem to be offline. Your reply is still here.';
  } finally {
    button.disabled = false;
  }
});
== wrong app.js | emptying the box before knowing the reply arrived
const form = document.querySelector('#reply');
const box = document.querySelector('#text');
const button = form.querySelector('button');
const status = document.querySelector('#status');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = box.value;
  box.value = '';
  button.disabled = true;
  try {
    const response = await fetch('/api/replies', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
    const data = await response.json();
    if (response.ok) document.querySelector('#replies').append(Object.assign(document.createElement('li'), { textContent: data.text }));
    else status.textContent = data.error;
  } catch {
    status.textContent = 'You seem to be offline.';
  } finally {
    button.disabled = false;
  }
});
== tests
test('a good reply is added, with the button disabled on the way', async () => {
  await user.type(screen.getByLabelText('Your reply'), 'Refund sent today.');
  await user.click(screen.getByRole('button', { name: 'Send' }));
  expect(screen.getByRole('button')).toBeDisabled();
  await waitFor(() => expect($('#replies')).toHaveTextContent('Refund sent today.'));
  expect(screen.getByLabelText('Your reply')).toHaveValue('');
  expect(screen.getByRole('button')).toBeEnabled();
});
test('a refusal shows the reason and keeps the text', async () => {
  const long = 'x'.repeat(90);
  await user.type(screen.getByLabelText('Your reply'), long);
  await user.click(screen.getByRole('button', { name: 'Send' }));
  await waitFor(() => expect($('#status')).toHaveTextContent('under 80'));
  expect(screen.getByLabelText('Your reply')).toHaveValue(long);
});
test('being offline is explained, and nothing is lost', async () => {
  network.offline(true);
  await user.type(screen.getByLabelText('Your reply'), 'On my way');
  await user.click(screen.getByRole('button', { name: 'Send' }));
  await waitFor(() => expect($('#status')).toHaveTextContent(/offline/i));
  expect(screen.getByLabelText('Your reply')).toHaveValue('On my way');
  expect(screen.getByRole('button')).toBeEnabled();
});
== hint
Disable the button first. Turn it back on in `finally`, which runs however things went.
== hint
`response.json()` works for the 400 too: the server sends `{ "error": "..." }`.
== why
If a send fails and the text is still there, trying again takes one click.
@end
@spot js The server says it can't find any fields in this upload. Which line is to blame?
== code
const data = new FormData(form);
data.append('sentAt', new Date().toISOString());  ~~ Adding a field to FormData is fine.
await fetch('/api/upload', {
  method: 'POST',  ~~ A file upload is a POST.
  headers: { 'content-type': 'multipart/form-data' }, //!!
  body: data,  ~~ FormData is a valid body.
});
== why
A multipart body separates its parts with a random marker, called the boundary, which must also be named in the header. The browser does both when you leave the header out. Yours has no boundary, so the server can't split the body.
@end

## Trying again

A lost connection, a 5xx or a 429 ("too many requests") may pass, so trying later can work. Other 4xx answers will usually be the same next time. Wait longer after each failure, up to a limit, so a struggling server gets room. A `Retry-After` header tells you how long it wants, as a number of seconds or a date.

@code js Retry, politely
`send()` makes one request and `sleep(ms)` waits. Write `getWithRetry(send, sleep, tries)`.
- Try again when `send` rejects, or the status is 429 or 500 and above. Don't retry an `AbortError`.
- Wait 500 ms, then 1000, 2000 and so on, never more than 5000.
- If the answer has `retry-after` in seconds, wait that long instead.
- After the last try, return the last response, or throw the last error.
== starter
async function getWithRetry(send, sleep, tries = 4) {
  return send();
}
== solution
async function getWithRetry(send, sleep, tries = 4) {
  for (let attempt = 1; ; attempt++) {
    let wait = Math.min(500 * 2 ** (attempt - 1), 5000);
    try {
      const response = await send();
      const again = response.status === 429 || response.status >= 500;
      if (!again || attempt === tries) return response;
      const asked = Number(response.headers.get('retry-after'));
      if (asked > 0) wait = asked * 1000;
    } catch (error) {
      if (error.name === 'AbortError' || attempt === tries) throw error;
    }
    await sleep(wait);
  }
}
== tests
let waits = [], calls = 0;
const nap = async (ms) => { waits.push(ms); };
const script = (...steps) => {
  waits = []; calls = 0;
  return async () => {
    const s = steps[Math.min(calls++, steps.length - 1)];
    if (s instanceof Error) throw s;
    return new Response(null, typeof s === "number" ? { status: s } : s);
  };
};
const down = new TypeError("offline");
let r = await getWithRetry(script(503, down, 200), nap);
check("succeeds on the third try", [r.status, calls], [200, 3]);
check("waits grow", waits, [500, 1000]);
r = await getWithRetry(script(404), nap);
check("a 404 is returned at once", [r.status, calls], [404, 1]);
r = await getWithRetry(script({ status: 429, headers: { "retry-after": "7" } }, 200), nap);
check("does what Retry-After asks", waits, [7000]);
r = await getWithRetry(script(500), nap, 6);
check("gives up with the last response", [r.status, calls], [500, 6]);
check("the waits stop growing at 5000", waits, [500, 1000, 2000, 4000, 5000]);
let got = "";
try { await getWithRetry(script(down), nap, 2); } catch (e) { got = e.message; }
check("throws the last error", [got, calls], ["offline", 2]);
const stop = new Error("stop"); stop.name = "AbortError";
try { await getWithRetry(script(stop, 200), nap); } catch (e) { got = e.message; }
check("a cancel isn't retried", [got, calls], ["stop", 1]);
== wrong
async function getWithRetry(send, sleep, tries = 4) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await send();
      if (response.ok || attempt === tries) return response;
    } catch (error) {
      if (attempt === tries) throw error;
    }
    await sleep(500 * attempt);
  }
}
== hint
A `for` loop counting attempts, with `try` and `catch` inside. Return as soon as a response needs no retry.
== hint
The wait for attempt 1, 2, 3 is `500 * 2 ** (attempt - 1)`. `Math.min` caps it.
== hint
`response.headers.get('retry-after')` is a string or `null`. `Number(null)` is 0, so check for more than 0.
== why
This is called **exponential backoff**. Use it for reads. Retry a `POST` only if the server can recognise a repeat, often by an idempotency key, a unique id you send with each order.
@end

## Cancelling and time limits

A search box sends a request per keystroke. Answers can come back in any order, so the one for "r" can land after the one for "re" and overwrite it. An `AbortController` cancels the request you no longer want: its `signal` goes to `fetch`, and `abort()` makes that fetch reject with an `AbortError`. A cancelled controller stays cancelled, so make a new one each time.

`fetch` has no short time limit of its own that you can count on. `AbortSignal.timeout(1000)` is a signal that gives up after a second, with a `TimeoutError`. `AbortSignal.any([a, b])` gives one signal that fires when either does.

@web html A search that behaves
Type quickly and old results overwrite new ones. Fix it, and:
1. Cancel the earlier request. A cancel you asked for shows **no** error.
2. Give up after 1 second. Write **The search took too long.** in `#status` and show **Retry**.
3. **Retry** searches for what's in the box again, and hides itself.
4. For any other failure, including a bad status, write **The search failed.** and show **Retry**.
== file app.js
const box = document.querySelector('#q');
const list = document.querySelector('#results');
const status = document.querySelector('#status');
const retry = document.querySelector('#retry');

async function search() {
  const response = await fetch(`/api/search?q=${encodeURIComponent(box.value)}`);
  const titles = await response.json();
  list.replaceChildren(...titles.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
}

box.addEventListener('input', search);
== file index.html
<label>Search tickets <input id="q" type="search"></label>
<p id="status" role="status"></p>
<button id="retry" hidden>Retry</button>
<ul id="results"></ul>
<script src="app.js"></script>
== lock server.js
import { createServer } from 'node:http';

const titles = ['Refund missing', 'Reset password', 'Router offline', 'Card declined'];
let cardCalls = 0;

createServer((req, res) => {
  const q = new URL(req.url, 'http://localhost').searchParams.get('q').toLowerCase();
  const found = titles.filter((t) => t.toLowerCase().startsWith(q));
  // Short searches take longer. The first search for "card" hangs.
  let wait = q.length < 3 ? 600 : 150;
  if (q === 'card' && ++cardCalls === 1) wait = 4000;
  setTimeout(() => res.end(JSON.stringify(found)), wait);
}).listen(3000);
== solve app.js
const box = document.querySelector('#q');
const list = document.querySelector('#results');
const status = document.querySelector('#status');
const retry = document.querySelector('#retry');
let controller;

async function search() {
  controller?.abort();
  controller = new AbortController();
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(1000)]);
  retry.hidden = true;
  status.textContent = '';
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(box.value)}`, { signal });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const titles = await response.json();
    list.replaceChildren(...titles.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  } catch (error) {
    if (error.name === 'AbortError') return;
    status.textContent = error.name === 'TimeoutError' ? 'The search took too long.' : 'The search failed.';
    retry.hidden = false;
  }
}

box.addEventListener('input', search);
retry.addEventListener('click', search);
== wrong app.js | cancelling old requests but never giving up on a slow one
const box = document.querySelector('#q');
const list = document.querySelector('#results');
const status = document.querySelector('#status');
let controller;
async function search() {
  controller?.abort();
  controller = new AbortController();
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(box.value)}`, { signal: controller.signal });
    const titles = await response.json();
    list.replaceChildren(...titles.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  } catch (error) {
    if (error.name !== 'AbortError') status.textContent = 'The search failed.';
  }
}
box.addEventListener('input', search);
== wrong app.js | reporting every cancel as a failure
const box = document.querySelector('#q');
const list = document.querySelector('#results');
const status = document.querySelector('#status');
const retry = document.querySelector('#retry');
let controller;
async function search() {
  controller?.abort();
  controller = new AbortController();
  retry.hidden = true;
  status.textContent = '';
  try {
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(1000)]);
    const response = await fetch(`/api/search?q=${encodeURIComponent(box.value)}`, { signal });
    const titles = await response.json();
    list.replaceChildren(...titles.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  } catch (error) {
    status.textContent = error.name === 'TimeoutError' ? 'The search took too long.' : 'The search failed.';
    retry.hidden = false;
  }
}
box.addEventListener('input', search);
retry.addEventListener('click', search);
== tests
const titles = () => $$('#results li').map((li) => li.textContent);
test('the results match what is in the box, with no error for the cancels', async () => {
  await user.type(screen.getByRole('searchbox'), 'res');
  await wait(900);
  expect(titles()).toEqual(['Reset password']);
  expect($('#status').textContent.trim()).toBe('');
  expect($('#retry')).not.toBeVisible();
});
test('a slow search gives up, and Retry finds the answer', async () => {
  await user.type(screen.getByRole('searchbox'), 'card');
  await wait(1500);
  expect($('#status')).toHaveTextContent(/took too long/i);
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  await waitFor(() => expect(titles()).toEqual(['Card declined']));
  expect($('#retry')).not.toBeVisible();
  expect($('#status').textContent.trim()).toBe('');
});
== hint
Keep one `controller` outside `search`. Abort it, then make a new one, before each request.
== hint
Pass `signal: AbortSignal.any([controller.signal, AbortSignal.timeout(1000)])`.
== hint
In `catch`, return early when `error.name` is `'AbortError'`. A `TimeoutError` is the one that gets the "too long" words.
== why
The two signals end a request for different reasons, and the error name keeps them apart: one is your own tidying, the other is news for the person.
@end

@ask
? Why does my request work in a tool but fail in the page with a CORS error?
The browser stops pages from reading another origin's answers unless that server allows it. The next lesson covers it.
? Do I need a library such as axios?
No, `fetch` is built in. Libraries for caching and refetching, such as TanStack Query, earn their place when many screens share server data.
? Does cancelling a `POST` undo it?
No. The server may already have received it and acted. Cancelling only stops you waiting for the answer.
@end

@card When does `fetch` reject? :: When there's no answer to give: network failure, a CORS block, a cancel or a time limit. A 404 or 500 resolves.
@card How many times can you read a response body? :: Once. Call `clone()` first if you need two reads.
@card Which failures are worth retrying? :: A lost connection, a 429 and 5xx statuses, with a growing wait and a limit. Take care with `POST`.
@card How do you give a `fetch` a time limit? :: Pass `signal: AbortSignal.timeout(ms)`. It rejects with a `TimeoutError`.
