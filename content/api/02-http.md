---
title: HTTP has rules
goal: Choose the method, status and headers from the rules, and answer a cross-origin request.
min: 20
v: 2
needs: api/first-server
---
A shop's server answers every request with status `200`, and puts the bad news in the body. A customer presses "Buy", `saveOrder` fails on the server, and the app says "Order placed".

@spot js Which line makes a failure look like a success?
== code
const saved = await saveOrder(order);
if (!saved) {
  res.writeHead(200, { 'content-type': 'application/json' });  //!!
  res.end(JSON.stringify({ ok: false, error: 'Could not save' }));  ~~ A helpful body is good. The status line above it is what misleads.
  return;  ~~ Stops here, so there's only one answer.
}
res.writeHead(201, { 'content-type': 'application/json' });  ~~ 201 means something new was created, which is true on this line.
== why
The caller's code checks the status first, and `fetch` sets `response.ok` to `true` for any status from 200 to 299. So the app shows "Order placed". Logs and monitoring count it as a success too.
@end

@pic Who reads the status without reading your body
<svg viewBox="0 0 460 230">
  <rect class="main" x="150" y="10" width="160" height="52" rx="10"/>
  <text x="230" y="42">your server</text>
  <path d="M230 62v46M80 108h300M80 108v30M230 108v30M380 108v30"/>
  <text class="code" x="282" y="92">status 200</text>
  <rect class="box" x="10" y="138" width="140" height="70" rx="10"/>
  <text x="80" y="168">the app</text>
  <text class="soft" x="80" y="192">response.ok</text>
  <rect class="box" x="160" y="138" width="140" height="70" rx="10"/>
  <text x="230" y="168">a cache</text>
  <text class="soft" x="230" y="192">keeps a copy</text>
  <rect class="box" x="310" y="138" width="140" height="70" rx="10"/>
  <text x="380" y="168">monitoring</text>
  <text class="soft" x="380" y="192">counts errors</text>
</svg>
== alt
The status goes from your server to the app, to caches and to monitoring tools, which all act on it without reading the body.
@end

A method, a status and a header each have an agreed meaning. Programs that know nothing about your shop act on them, including **caches**, which keep a copy of a reply to use again.

## Methods are promises you keep

You've met the two words. A method is **safe** when the caller isn't asking for a change. It's **idempotent** when sending the request twice is meant to leave the server as sending it once would.

| Method | Safe | Idempotent |
|---|---|---|
| `GET`, `HEAD`, `OPTIONS`, `TRACE` | yes | yes |
| `PUT`, `DELETE` | no | yes |
| `POST`, `PATCH` | no | no |

Now you're the one who keeps them. Nothing stops you writing a `GET` that deletes, and then the first link checker that visits it empties your table.

@sort The reply was lost. Is it safe to send the same request again?
== buckets
Safe to repeat
Might do it twice
== items
1 GET /books/7 | Reading changes nothing.
1 DELETE /holds/4 | The second reply may be 404, but the server ends up in the same state. Idempotent is about the state, not the reply.
1 PUT /members/3 with the whole member | It stores the same values again.
2 POST /loans | Each one creates another loan.
2 PATCH /cards/3 with {"add": 10} | Two of these add 20.
1 PATCH /cards/3 with {"city": "Pune"} | Setting the same value twice is harmless. PATCH itself promises nothing, so it depends on the contents.
== why
For `GET`, `PUT` and `DELETE` the method alone answers the question. For `POST` and `PATCH` you have to know what this particular server does, and when in doubt, don't repeat.
@end

## Pick the status

Say what happened, as precisely as a caller can act on. The first digit is the class, and a program that doesn't know a code can still act on it.

### Refusals, in the order you check

@pic Each check has its own refusal
<svg viewBox="0 0 460 290">
  <text class="start" x="10" y="29">1. Is there anything at this path?</text>
  <rect class="bad" x="360" y="8" width="90" height="32" rx="6"/>
  <text class="code" x="405" y="30">404</text>
  <text class="start" x="10" y="75">2. Does it take this method?</text>
  <rect class="bad" x="360" y="54" width="90" height="32" rx="6"/>
  <text class="code" x="405" y="76">405</text>
  <text class="start" x="10" y="121">3. Do I know who's asking?</text>
  <rect class="bad" x="360" y="100" width="90" height="32" rx="6"/>
  <text class="code" x="405" y="122">401</text>
  <text class="start" x="10" y="167">4. May they do this?</text>
  <rect class="bad" x="360" y="146" width="90" height="32" rx="6"/>
  <text class="code" x="405" y="168">403</text>
  <text class="start" x="10" y="213">5. Can I read this body format?</text>
  <rect class="bad" x="360" y="192" width="90" height="32" rx="6"/>
  <text class="code" x="405" y="214">415</text>
  <text class="start" x="10" y="259">6. Are the contents right?</text>
  <rect class="bad" x="360" y="238" width="90" height="32" rx="6"/>
  <text class="code" x="405" y="260">400</text>
</svg>
== alt
A list of checks in order: path 404, method 405, identity 401, permission 403, format 415, contents 400.
@end

A `405` lists the right methods in an `Allow` header. A `401` comes with `WWW-Authenticate`, which says how to identify yourself.

### Success and elsewhere

| Status | Use it when |
|---|---|
| `201` | created. Put the new address in `Location` |
| `202`, `204` | accepted but not done yet, or done with no body |
| `301`, `302` | moved. Browsers may turn a `POST` into a `GET` |
| `307`, `308` | moved, and the method and body stay |
| `303` | now `GET` this other address, as after a form post |
| `409`, `422` | clashes with what's there, or readable but unacceptable |
| `429`, `503` | too many requests, or not now. `Retry-After` says when |
| `500`, `502`, `504` | you broke, or a server behind you gave a bad answer or none |

@quiz Which of these replies fit the rules? Choose all that do.
+ Nobody signed in, and someone asks for `GET /me`: 401 | Right. The server can't tell who is asking.
- A signed-in member opens the admin report: 401 | The server knows who this is. Signing in again changes nothing, so it's 403.
+ Someone asks for another person's private file: 404 | Right. 403 is also allowed, but it admits that the file exists.
- A video upload is queued for processing: 200 | It's not done yet. 202 says so.
+ A form post succeeds and the browser should show the new page: 303 | Right. The browser follows with a GET, so reloading doesn't post again.

@end

## Headers describe the message

A header is a name and a value, and names ignore capitals. `Content-Type` says what format **this** body is in. `Accept` says what the caller would like **back**.

The browser's `Headers` and `Response` objects follow the same rules, so you can try them without a server.

@predict js What does this print?
const res = new Response("<p>No such page</p>", {
  status: 404,
  headers: { "Content-Type": "text/html" },
});
console.log(res.ok, res.headers.get("content-type"));

const h = new Headers();
h.append("Accept", "text/html");
h.append("accept", "application/json");
console.log(h.get("ACCEPT"));
== options
false text/html\ntext/html, application/json
true text/html\napplication/json
false null\ntext/html, application/json
== output
false text/html
text/html, application/json
== why
`ok` is true only from 200 to 299. Capitals don't matter in header names, so all three spellings are one header. Appending a second value joins them with a comma.
@end

### Saving a download

A server can label a reply with an `ETag`, a short code for that version. The caller sends it back, and if nothing changed, no body travels.

@flow A request with a condition
== between Browser | Server
== steps
1 > 2 GET /menu
2 > 1 200 + ETag: "v7" + the list
1 > 2 GET /menu + If-None-Match: "v7"
2 > 1 304, no body
== note
The browser uses the copy it already has.
@end

@web api Say what was wrong
`/notes` accepts `GET` (the list) and `POST` (JSON with `text`). A `POST` replies `201`, with a `location` header such as `/notes/2`. Refuse a body that isn't labelled `application/json` with `415`, broken JSON or a missing `text` with `400`, and any other method with `405` and `allow`.
== file server.js
import { createServer } from 'node:http';

const notes = [{ id: 1, text: 'Water the ferns' }];

createServer(async (req, res) => {
  if (req.url !== '/notes') {
    res.writeHead(404);
    return res.end();
  }
  if (req.method === 'GET') return res.end(JSON.stringify(notes));

  let body = '';
  for await (const chunk of req) body += chunk;
  const { text } = JSON.parse(body);
  notes.push({ id: notes.length + 1, text });
  res.end('ok');
}).listen(3000);
== solve server.js
import { createServer } from 'node:http';

const notes = [{ id: 1, text: 'Water the ferns' }];

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  if (req.url !== '/notes') return send(res, 404, { error: 'Not found' });
  if (req.method === 'GET') return send(res, 200, notes);
  if (req.method !== 'POST') return send(res, 405, { error: 'Use GET or POST' }, { allow: 'GET, POST' });

  const type = (req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') return send(res, 415, { error: 'Send application/json' });

  let body = '';
  for await (const chunk of req) body += chunk;
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return send(res, 400, { error: 'The body is not valid JSON' });
  }
  if (typeof data?.text !== 'string') return send(res, 400, { error: 'text is required' });
  const note = { id: notes.length + 1, text: data.text };
  notes.push(note);
  send(res, 201, note, { location: `/notes/${note.id}` });
}).listen(3000);
== wrong server.js | comparing the whole Content-Type, so "application/json; charset=utf-8" is refused
import { createServer } from 'node:http';

const notes = [{ id: 1, text: 'Water the ferns' }];

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  if (req.url !== '/notes') return send(res, 404, {});
  if (req.method === 'GET') return send(res, 200, notes);
  if (req.method !== 'POST') return send(res, 405, {}, { allow: 'GET, POST' });
  if (req.headers['content-type'] !== 'application/json') return send(res, 415, {});
  let body = '';
  for await (const chunk of req) body += chunk;
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return send(res, 400, {});
  }
  if (typeof data?.text !== 'string') return send(res, 400, {});
  const note = { id: notes.length + 1, text: data.text };
  notes.push(note);
  send(res, 201, note, { location: `/notes/${note.id}` });
}).listen(3000);
== tests
test('GET lists the notes', async () => {
  const r = await api.get('/notes');
  expect(r.status).toBe(200);
  expect(r.data).toHaveLength(1);
});
test('a JSON note is created, with 201 and its address', async () => {
  const r = await api.post('/notes', { text: 'Feed the cat' });
  expect(r.status).toBe(201);
  expect(r.headers.location).toBe('/notes/2');
});
test('a content type with a charset is still JSON', async () => {
  const r = await api.post('/notes', '{"text":"Post the letter"}', { 'content-type': 'application/json; charset=utf-8' });
  expect(r.status).toBe(201);
});
test('plain text gets 415 and adds nothing', async () => {
  expect((await api.post('/notes', 'hello')).status).toBe(415);
  expect((await api.get('/notes')).data).toHaveLength(1);
});
test('broken JSON and a missing text get 400', async () => {
  expect((await api.post('/notes', '{"te', { 'content-type': 'application/json' })).status).toBe(400);
  expect((await api.post('/notes', {})).status).toBe(400);
});
test('DELETE gets 405 and lists GET and POST', async () => {
  const r = await api.delete('/notes');
  expect(r.status).toBe(405);
  expect(r.headers.allow).toContain('GET');
  expect(r.headers.allow).toContain('POST');
});
== hint
Check in this order: path, method, content type, then parse.
== hint
The header can carry extras after a semicolon. Compare only the part before it.
== why
Each refusal has its own status, so the caller knows what to fix: the method, the format or the contents.
@end

## Answer another origin

You've seen CORS from the page's side: the browser asks, and blocks what wasn't allowed. Now the answers are your job. A **preflight** is an `OPTIONS` request your server has to reply to.

The page on `https://shop.example` saves a profile with a JSON `PUT`, sending its login cookie.

@walk http A preflight, then the real request
== code
OPTIONS /profile HTTP/1.1
Origin: https://shop.example
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: content-type

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://shop.example
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: PUT
Access-Control-Allow-Headers: content-type

PUT /profile HTTP/1.1
Origin: https://shop.example
Content-Type: application/json
== step 1
| page = https://shop.example
`PUT` isn't simple, and neither is a JSON content type. So rule 3 applies, and the browser writes an `OPTIONS` request by itself. No cookie goes with it.
== step 2 3 4
The browser says who is asking and what it wants to do next.
== step 6 7 8 9 10
| ask: Your server replies 404 to OPTIONS. What happens to the PUT? :: It is never sent | It is sent but its reply is hidden | It is sent as normal
The server grants this origin, with cookies, this method and this header. With a 404, the preflight fails and the `PUT` never leaves the browser.
== step 12 13 14
| sent = PUT with cookie
Permission granted, so the real request goes, with the cookie. **Its reply needs `Access-Control-Allow-Origin` and `Access-Control-Allow-Credentials` too**, or the page can't read it.
@end

### What your code has to send

| On | Headers |
|---|---|
| the preflight | allowed origin, credentials, methods, headers |
| the real reply | allowed origin, credentials |

With cookies, the origin must be named exactly, never `*`. When you pick it from the request, add `Vary: Origin`, so a cache knows the reply differs between origins. `res.setHeader` sets one header before you send.

@quiz A server's **API**, the set of addresses programs call, sends no CORS headers. What does that protect it from?
- Every request that doesn't come from its own site | A script or a terminal command ignores CORS entirely. Only browsers enforce it.
- Every request from other websites in a browser | Simple requests are still sent and carried out. A form on any site can POST to you, and only reading the reply is blocked.
+ Other sites' scripts reading its replies in your users' browsers | Right. That is what CORS controls. Deciding who may do what is your server's own job.

@end

@web api Answer the preflight
The page at `https://shop.example` uses `GET` and JSON `PUT` on `/profile`, with cookies. Let that origin, and no other, do so. A preflight gets `204`. Requests with no `Origin` header must keep working.
== file server.js
import { createServer } from 'node:http';

let profile = { name: 'Priya' };

createServer(async (req, res) => {
  if (req.url !== '/profile') {
    res.writeHead(404);
    return res.end();
  }
  if (req.method === 'PUT') {
    let body = '';
    for await (const chunk of req) body += chunk;
    profile = JSON.parse(body);
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify(profile));
}).listen(3000);
== solve server.js
import { createServer } from 'node:http';

const ALLOWED = 'https://shop.example';
let profile = { name: 'Priya' };

createServer(async (req, res) => {
  res.setHeader('vary', 'Origin');
  if (req.headers.origin === ALLOWED) {
    res.setHeader('access-control-allow-origin', ALLOWED);
    res.setHeader('access-control-allow-credentials', 'true');
  }
  if (req.url !== '/profile') {
    res.writeHead(404);
    return res.end();
  }
  if (req.method === 'OPTIONS') {
    if (req.headers.origin === ALLOWED) {
      res.setHeader('access-control-allow-methods', 'GET, PUT');
      res.setHeader('access-control-allow-headers', 'content-type');
    }
    res.writeHead(204);
    return res.end();
  }
  if (req.method === 'PUT') {
    let body = '';
    for await (const chunk of req) body += chunk;
    profile = JSON.parse(body);
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify(profile));
}).listen(3000);
== wrong server.js | answering with *, which browsers reject when cookies are involved
import { createServer } from 'node:http';

let profile = { name: 'Priya' };

createServer(async (req, res) => {
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-methods', 'GET, PUT');
  res.setHeader('access-control-allow-headers', 'content-type');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  if (req.method === 'PUT') {
    let body = '';
    for await (const chunk of req) body += chunk;
    profile = JSON.parse(body);
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify(profile));
}).listen(3000);
== wrong server.js | echoing whatever origin asks, which lets any site read a signed-in user's data
import { createServer } from 'node:http';

let profile = { name: 'Priya' };

createServer(async (req, res) => {
  res.setHeader('access-control-allow-origin', req.headers.origin ?? '');
  res.setHeader('access-control-allow-credentials', 'true');
  res.setHeader('access-control-allow-methods', 'GET, PUT');
  res.setHeader('access-control-allow-headers', 'content-type');
  res.setHeader('vary', 'Origin');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  if (req.method === 'PUT') {
    let body = '';
    for await (const chunk of req) body += chunk;
    profile = JSON.parse(body);
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify(profile));
}).listen(3000);
== wrong server.js | granting the preflight and forgetting the headers on the real reply
import { createServer } from 'node:http';

let profile = { name: 'Priya' };

createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, req.headers.origin === 'https://shop.example' ? {
      'access-control-allow-origin': 'https://shop.example',
      'access-control-allow-credentials': 'true',
      'access-control-allow-methods': 'GET, PUT',
      'access-control-allow-headers': 'content-type',
      vary: 'Origin',
    } : {});
    return res.end();
  }
  if (req.method === 'PUT') {
    let body = '';
    for await (const chunk of req) body += chunk;
    profile = JSON.parse(body);
  }
  res.writeHead(200, { 'content-type': 'application/json', vary: 'Origin' });
  res.end(JSON.stringify(profile));
}).listen(3000);
== tests
const shop = { origin: 'https://shop.example' };
test('the preflight from the shop is granted', async () => {
  const r = await api.options('/profile', undefined, { ...shop, 'access-control-request-method': 'PUT', 'access-control-request-headers': 'content-type' });
  expect(r.status).toBe(204);
  expect(r.headers['access-control-allow-origin']).toBe(shop.origin);
  expect(r.headers['access-control-allow-credentials']).toBe('true');
  expect(r.headers['access-control-allow-methods']).toContain('PUT');
  expect(r.headers['access-control-allow-headers'].toLowerCase()).toContain('content-type');
});
test('the real replies let the shop read them', async () => {
  for (const r of [await api.get('/profile', undefined, shop), await api.put('/profile', { name: 'P' }, shop)]) {
    expect(r.status).toBe(200);
    expect(r.headers['access-control-allow-origin']).toBe(shop.origin);
    expect(r.headers['access-control-allow-credentials']).toBe('true');
    expect(r.headers.vary).toContain('Origin');
  }
});
test('another origin is not granted anything', async () => {
  const bad = { origin: 'https://evil.example' };
  const pre = await api.options('/profile', undefined, { ...bad, 'access-control-request-method': 'PUT' });
  expect(pre.headers['access-control-allow-origin']).toBeUndefined();
  const get = await api.get('/profile', undefined, bad);
  expect(get.headers['access-control-allow-origin']).toBeUndefined();
});
test('a request with no origin still works', async () => {
  expect((await api.get('/profile')).data).toEqual({ name: 'Priya' });
});
== hint
The preflight and the real reply both need the origin and credentials headers. Set those first, with `res.setHeader`, for any request from the shop.
== hint
Only the `OPTIONS` answer needs the lists of allowed methods and headers. Answer it before touching the profile.
== why
You compare the origin with a list you chose. In real projects a small CORS library does this, and you still have to give it the right list.
@end

@ask
? Why does my request work in a terminal and fail in the browser?
Because only the browser enforces CORS. Look in the network panel for the `OPTIONS` request and see which allow header is missing or wrong.
? 400 or 422?
Both are used for bad values. 400 says the request is wrong. 422 says it was readable but its contents aren't acceptable. Pick one rule and keep it.
? Does `HEAD` need its own code?
`HEAD` should send the same headers as `GET`, with no body. Frameworks usually do this from your `GET` route.
@end

@card Which methods are idempotent? :: GET, HEAD, OPTIONS, TRACE, PUT and DELETE. POST and PATCH are not by definition.
@card 401 or 403? :: 401: the server doesn't know who you are. 403: it refuses, whoever you are.
@card Who enforces CORS, and what does it guard? :: The browser. It decides which other origins' scripts may send non-simple requests and read replies.
