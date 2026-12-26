---
title: Talking to a server
goal: Fetch and send data, and report every outcome.
min: 20
v: 2
needs: dom/live-forms, js/async, js/errors
---
A support team's ticket page works on the office network. Then someone opens it on a train, and it shows nothing at all, with no hint why. Before fixing that, guess what this prints. `new Response()` makes a stand-in for a server's answer, so no server is needed.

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

@flow A request that "failed" and was still answered
== between Your code | Server
== steps
1 > 2 GET /tickets/99
2 > 1 404 Not Found
1 . fetch resolves, ok is false
@end

`fetch` separates "did I get an answer" from "did I like the answer". Your promise settles as soon as the **status and headers** arrive. The body may still be on its way, so reading it with `response.json()` is a second thing to wait for.

@why Why a 404 doesn't throw
A 404 or a 500 is still an answer, and it often has a body you want, such as a message saying which field was wrong. So `fetch` rejects only when there's no answer to give you, and leaves the judging to your code.
@end

## Five places to fail

A request can go wrong at five different points, and each one looks different to your code.

@pic Where a request can stop
<svg viewBox="0 0 460 320">
  <rect class="box" x="10" y="10" width="180" height="44" rx="8"/>
  <text x="100" y="37">1. get an answer</text>
  <rect class="box" x="10" y="74" width="180" height="44" rx="8"/>
  <text x="100" y="101">2. status is ok</text>
  <rect class="box" x="10" y="138" width="180" height="44" rx="8"/>
  <text x="100" y="165">3. body is JSON</text>
  <rect class="box" x="10" y="202" width="180" height="44" rx="8"/>
  <text x="100" y="229">4. body arrives</text>
  <rect class="box" x="10" y="266" width="180" height="44" rx="8"/>
  <text x="100" y="293">5. shape is right</text>
  <text class="start code" x="215" y="37">fetch rejects</text>
  <text class="start code" x="215" y="101">ok is false</text>
  <text class="start code" x="215" y="165">json() rejects</text>
  <text class="start code" x="215" y="229">json() rejects</text>
  <text class="start soft" x="215" y="293">nothing tells you</text>
</svg>
== alt
Five checks in a column. No answer makes fetch reject. A bad status makes ok false. A wrong or cut off body makes json reject. A wrong shape raises nothing.
@end

No answer means you're offline, the host is unknown, the browser blocked it, or you cancelled it. The most common reason for blocking is **CORS**, a rule about other sites, which is the next lesson.

Number 3 happens in real life: a hotel's Wi-Fi answers with a sign-in **page**, status 200, where you expected data.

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

A body can be **read once**. A second `json()` or `text()` on the same response rejects. If two parts of your code need it, call `response.clone()` before the first read.

In the next exercise, `Array.isArray()` says whether something is a list. A test written `a ? b : c` gives `b` when `a` is true and `c` when it isn't.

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

## Four states on screen

Any list from a server is **loading**, **empty**, **failed** or **showing items**. A blank screen leaves people unable to tell the first three apart.

@pic One list, four screens
<svg viewBox="0 0 460 160">
  <rect class="box" x="10" y="20" width="100" height="100" rx="10"/>
  <text x="60" y="75">Loading…</text>
  <rect class="box" x="124" y="20" width="100" height="100" rx="10"/>
  <text x="174" y="75">No tickets</text>
  <rect class="bad" x="238" y="20" width="100" height="100" rx="10"/>
  <text x="288" y="65">Could not</text>
  <text x="288" y="88">load</text>
  <rect class="main" x="352" y="20" width="100" height="100" rx="10"/>
  <text x="402" y="65">Refund</text>
  <text x="402" y="88">Invoice</text>
  <text class="soft" x="60" y="146">waiting</text>
  <text class="soft" x="174" y="146">empty</text>
  <text class="soft" x="288" y="146">failed</text>
  <text class="soft" x="402" y="146">items</text>
</svg>
== alt
Four versions of the same list: loading, no tickets, could not load with a way to retry, and two tickets.
@end

In the exercise, a failure needs a **Retry** button. Note where the status check sits: throwing for a bad status sends it to the same `catch` as a lost connection.

`Object.assign()` copies properties onto an object, here the text onto a new `li`. `console.warn()` logs the error for you, not for the visitor.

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

A request has a **method**. `GET` reads, `POST` creates something or starts an action, `PUT` replaces, `DELETE` removes.

@anatomy js A POST that sends JSON
fetch("/api/replies", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }),
});
== part method: "POST" :: Method | What you're asking the server to do.
== part "content-type": "application/json" :: Label | Says what kind of text the body is.
== part body: JSON.stringify({ text }) :: Body | The data itself, as a string.
@end

For a `FormData` or `URLSearchParams` body, the browser writes `content-type` for you, so leave it out. A `FormData` body needs a random divider named in that header, and yours wouldn't have it.

The reply box is a `textarea`, and `rows="3"` makes it three lines tall.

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

@word idempotent :: Said of a request that leaves the server the same whether it's sent once or twice, as `PUT` and `DELETE` are meant to and `POST` isn't.

## Trying again

Some failures pass: a lost connection, a 5xx status, or 429, which means "too many requests". Other 4xx answers will usually be the same next time, so retrying them is wasted work.

Wait longer after each failure, up to a limit, so a struggling server gets room. Take care with `POST`: it isn't **idempotent**, so sending it twice can mean two orders.

@pic Waits that double, then stop growing
<svg viewBox="0 0 460 170">
  <rect class="main" x="30" y="115" width="50" height="10" rx="3"/>
  <rect class="main" x="120" y="105" width="50" height="20" rx="3"/>
  <rect class="main" x="210" y="85" width="50" height="40" rx="3"/>
  <rect class="main" x="300" y="45" width="50" height="80" rx="3"/>
  <rect class="mark" x="390" y="25" width="50" height="100" rx="3"/>
  <path d="M20 125h430"/>
  <text x="55" y="152">0.5 s</text>
  <text x="145" y="152">1 s</text>
  <text x="235" y="152">2 s</text>
  <text x="325" y="152">4 s</text>
  <text x="415" y="152">5 s</text>
</svg>
== alt
Five bars for the waits: half a second, then 1, 2 and 4 seconds, then 5 seconds, the limit.
@end

A server can say how long to wait with a `Retry-After` header, as seconds or a date. In the exercise, `send()` stands in for `fetch`.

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
This is called **exponential backoff**. Use it for reads. Retry a `POST` only if the server can recognise a repeat, often by an **idempotency key**, a unique id you send with each order.
@end

## Cancelling and time limits

A search box sends a request per keystroke, and answers can come back in any order.

@flow A slow old answer lands last
== between Page | Server
== steps
1 > 2 search "r"
1 > 2 search "re"
2 > 1 results for "re"
2 > 1 results for "r", too late
1 . the screen shows the wrong list
@end

An `AbortController` cancels the request you no longer want.

@anatomy js Cancel it yourself, or after a second
controller = new AbortController();
const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(1000)]);
fetch(url, { signal });
== part new AbortController() :: Your switch | `controller.abort()` rejects the fetch with `AbortError`.
== part AbortSignal.timeout(1000) :: Time limit | Rejects with `TimeoutError` after a second.
== part AbortSignal.any :: Either one | Fires when the first of them does.
== part { signal } :: Connect it | Hands the signal to this request.
@end

A cancelled controller stays cancelled, so make a new one for each request. Don't count on `fetch` to give up quickly on its own.

`encodeURIComponent()` makes typed text safe to put in an address.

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
? Do I need axios?
No, `fetch` is built in. Extra tools that keep and refresh server data earn their place when many screens share it.
? Does cancelling a `POST` undo it?
No. The server may already have received it and acted. Cancelling only stops you waiting. So retry a `POST` only if the server can recognise a repeat, for example by a unique id you send with it.
@end

@card When does `fetch` reject? :: When there's no answer to give: network failure, a CORS block, a cancel or a time limit. A 404 or 500 resolves.
@card How many times can you read a response body? :: Once. Call `clone()` first if you need two reads.
@card Which failures are worth retrying? :: A lost connection, a 429 and 5xx statuses, with a growing wait and a limit. Take care with `POST`.
@card How do you give a `fetch` a time limit? :: Pass `signal: AbortSignal.timeout(ms)`. It rejects with a `TimeoutError`.
