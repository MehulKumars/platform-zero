---
title: Talking to a server
goal: Fetch and send data, and show loading, empty and failure states honestly.
min: 16
needs: dom/live-forms, js/async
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

So a careful request has two places to fail:

```js
const response = await fetch('/api/tickets');        // throws: no answer
if (!response.ok) throw new Error(response.status);  // answered, with bad news
const tickets = await response.json();               // the text, read as JSON
```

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

## Four states, not one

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

## When answers arrive out of order

A search box sends a request per keystroke. Nothing promises the answers come back in order, so the answer for "r" can land after the answer for "re" and overwrite it. This is a **race**.

An `AbortController` lets you cancel the request you no longer want. Its `signal` goes to `fetch`, and `abort()` makes that fetch throw an `AbortError`.

@web html Only the latest search counts
Type "re" quickly: the results for "r" arrive late and replace the right ones. Cancel the earlier request before starting the next, and don't show an error for a cancel.
== file app.js
const box = document.querySelector('#q');
const list = document.querySelector('#results');
const status = document.querySelector('#status');

box.addEventListener('input', async () => {
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(box.value)}`);
    const titles = await response.json();
    list.replaceChildren(...titles.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    status.textContent = '';
  } catch {
    status.textContent = 'Something went wrong.';
  }
});
== file index.html
<label>Search tickets <input id="q" type="search"></label>
<p id="status" role="status"></p>
<ul id="results"></ul>
<script src="app.js"></script>
== lock server.js
import { createServer } from 'node:http';

const titles = ['Refund missing', 'Reset password', 'Router offline', 'Card declined'];

createServer((req, res) => {
  const q = new URL(req.url, 'http://localhost').searchParams.get('q').toLowerCase();
  const found = titles.filter((t) => t.toLowerCase().startsWith(q));
  // Short searches match more, and take longer.
  setTimeout(() => res.end(JSON.stringify(found)), q.length < 2 ? 700 : 300);
}).listen(3000);
== solve app.js
const box = document.querySelector('#q');
const list = document.querySelector('#results');
const status = document.querySelector('#status');
let controller;

box.addEventListener('input', async () => {
  controller?.abort();
  controller = new AbortController();
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(box.value)}`, { signal: controller.signal });
    const titles = await response.json();
    list.replaceChildren(...titles.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    status.textContent = '';
  } catch (error) {
    if (error.name !== 'AbortError') status.textContent = 'Something went wrong.';
  }
});
== wrong app.js | cancelling, then reporting the cancel as a failure
const box = document.querySelector('#q');
const list = document.querySelector('#results');
const status = document.querySelector('#status');
let controller;

box.addEventListener('input', async () => {
  controller?.abort();
  controller = new AbortController();
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(box.value)}`, { signal: controller.signal });
    const titles = await response.json();
    list.replaceChildren(...titles.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    status.textContent = '';
  } catch {
    status.textContent = 'Something went wrong.';
  }
});
== tests
test('the results match what is in the box', async () => {
  await user.type(screen.getByRole('searchbox'), 'res');
  await wait(1000);
  expect($$('#results li').map((li) => li.textContent)).toEqual(['Reset password']);
});
test('cancelling is not reported as an error', async () => {
  await user.type(screen.getByRole('searchbox'), 'ro');
  expect($('#status').textContent).toBe('');
  await wait(1000);
  expect($('#results')).toHaveTextContent('Router offline');
});
== hint
Keep one `controller` outside the listener. Abort it, then make a new one.
== hint
A controller can't be used again once aborted. In `catch`, ignore errors whose `name` is `'AbortError'`.
== why
Cancelling also saves the download. `AbortSignal.timeout(8000)` gives you a signal that gives up by itself, which is worth adding to any request.
@end

## Sending data

A `POST` carries a body. Say what it is with a header, and turn your object into text:

```js
fetch('/api/replies', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ text }),
});
```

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
People forgive a failed send. They don't forgive retyping it.
@end

@ask
? Can I retry failed requests automatically?
Reading with `GET`, yes, a few times and with growing pauses. Retrying a `POST` can create two of something, unless the server can recognise a repeat, often by an idempotency key you send.
? Why does my request work in a tool but fail in the page with a CORS error?
The browser stops pages from reading another site's answers unless that site allows it. The safety lesson on this line covers it.
? Do I need a library such as axios?
No, `fetch` is built in. Libraries for caching and refetching, such as TanStack Query, earn their place when many screens share server data.
@end

@card When does `fetch` throw? :: When there's no usable answer: network failure or a cancel. A 404 or 500 doesn't throw.
@card Name the four states of a list from a server. :: Loading, empty, failed and showing items.
@card How do you cancel a `fetch`? :: Pass an `AbortController`'s `signal`, then call `abort()`.
