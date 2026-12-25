---
title: HTTP has rules
goal: Choose the method, status and headers from the rules, and answer a cross-origin request.
min: 30
needs: api/first-server
---
A shop's server answers every request with status `200`, and puts the bad news in the body. One line in its code will cost a customer an order. Find it.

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

A method, a status and a header each have an agreed meaning. Programs that know nothing about your app act on those meanings: browsers, **caches** (which keep a copy of a reply to use again) and **proxies** (programs that pass requests along).

## What a method promises

@rule Safe and idempotent
| Method | Safe | Idempotent | Usual job |
|---|---|---|---|
| `GET`, `HEAD` | yes | yes | read (`HEAD` gets headers only) |
| `OPTIONS` | yes | yes | ask what is allowed |
| `TRACE` | yes | yes | echo the request, usually switched off |
| `PUT` | no | yes | store this whole thing at this address |
| `DELETE` | no | yes | remove what is at this address |
| `POST` | no | no | do something with this data, often create |
| `PATCH` | no | no | change part of something |

**Safe** means the caller isn't asking for any change. **Idempotent** means that sending the request twice is meant to leave the server as sending it once would.
@end

Idempotent matters when a connection drops and the caller can't tell whether the work was done. An idempotent request can be sent again. `POST` and `PATCH` make no such promise, though a particular one may happen to be harmless to repeat.

These are promises your code has to keep. Nothing stops you writing a `GET` that deletes, and then the first link checker that visits it empties your table.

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

## What a status says

The first digit is the class, and a program that doesn't know a code can still act on the class: **2xx** it worked, **3xx** look elsewhere, **4xx** the request has a problem, **5xx** the server failed.

| Status | Meaning and what goes with it |
|---|---|
| `200` / `201` | done / created, with the new thing's address in `Location` |
| `202` / `204` | accepted but not done yet / done, and there is no body |
| `301`, `302` | moved, for good or for now. Browsers may turn a `POST` into a `GET` when following |
| `307`, `308` | the same, for now or for good, but the method and body stay |
| `303` | go and `GET` this other address, for example after a form post |
| `304` | your saved copy is still good, so no body is sent |
| `400` | the request is malformed |
| `401` / `403` | I don't know who you are / I know, or don't care, and the answer is no |
| `404` | nothing here, or I won't say whether there is |
| `405` / `415` | wrong method (list the right ones in `Allow`) / body in a format I don't read |
| `409` / `422` | clashes with the current state / readable, but the contents aren't acceptable |
| `429` | too many requests, slow down |
| `500` | something broke in the server |
| `502`, `504` | a server in front got a bad reply, or none in time, from the one behind it |
| `503` | not able to serve right now. `Retry-After` can say when to try |

`401` must come with a `WWW-Authenticate` header saying how to identify yourself. Its official name, "Unauthorized", misleads: it means unidentified.

`304` answers a **conditional request**. A server can label a reply with an `ETag`, a short code for that version. The caller sends it back in `If-None-Match`, and if nothing changed, the server replies `304` and saves sending the body.

@quiz Which of these replies fit the rules? Choose all that do.
+ No login token was sent to `GET /me`: 401 | Right. The server can't tell who is asking.
- A signed-in member opens the admin report: 401 | The server knows who this is. Signing in again changes nothing, so it's 403.
+ Someone asks for another person's private file: 404 | Right. 403 is also allowed, but it admits that the file exists.
- A video upload is queued for processing: 200 | It's not done yet. 202 says so.
+ A form post succeeds and the browser should show the new page: 303 | Right. The browser follows with a GET, so reloading doesn't post again.

@end

## Headers

A header is a name and a value. Names ignore capitals. Two of them describe bodies:

- `Content-Type` says what format **this** message's body is in, such as `application/json; charset=utf-8`.
- `Accept` is sent with a request and says which formats the caller would like **back**.

The browser's `Headers`, `Request` and `Response` objects follow these rules, and you can try them without a server.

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

## Requests from another site

An **origin** is the scheme, host and port together. `https://shop.example` and `https://api.shop.example` are different origins. By default, a browser won't let a page's JavaScript read a reply from another origin. **CORS** (cross-origin resource sharing) is the set of headers a server uses to permit it.

@rule What the browser does with a cross-origin fetch
1. Is it **simple**? That means `GET`, `HEAD` or `POST`, no headers you added beyond a short safelist (such as `Accept`), and any `Content-Type` is one of the three a plain HTML form can send: `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain`.
2. If so, send it. Then let the page read the reply only if `Access-Control-Allow-Origin` names its origin or is `*`.
3. If not, first send a **preflight**: an `OPTIONS` request asking permission. Send the real request only if the answer is 2xx and allows the origin, the method and the headers.
4. A **cookie** is a small value the browser stores for a site and sends back with later requests, often to show who is signed in. Cookies go to another origin only if the page asks (`credentials: 'include'`). Then the replies must name the exact origin, never `*`, and add `Access-Control-Allow-Credentials: true`.
@end

The page on `https://shop.example` saves a profile with a JSON `PUT`, sending the login cookie.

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

When the allowed origin is chosen from the request, also send `Vary: Origin`, which tells caches that the reply differs from one origin to another.

@quiz An API sends no CORS headers at all. What does that protect it from?
- Every request that doesn't come from its own site | A script or a command line ignores CORS entirely. Only browsers enforce it.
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
? Why does my request work in a terminal tool and fail in the browser?
Because only the browser enforces CORS. Look in the network panel for the `OPTIONS` request and see which allow header is missing or wrong.
? 400 or 422?
Both are used for bad values. 400 says the request is wrong. 422 says it was readable but its contents aren't acceptable. Pick one rule and keep it.
? Does `HEAD` need its own code?
`HEAD` should send the same headers as `GET`, with no body. Frameworks usually do this for you from your `GET` route.
@end

@card Which methods are idempotent? :: GET, HEAD, OPTIONS, TRACE, PUT and DELETE. POST and PATCH are not by definition.
@card 401 or 403? :: 401: the server doesn't know who you are. 403: it refuses, whoever you are.
@card Who enforces CORS, and what does it guard? :: The browser. It decides which other origins' scripts may send non-simple requests and read replies.
