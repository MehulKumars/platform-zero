---
title: HTTP from the ground up
goal: Read and write a web request and its response.
min: 40
needs: work/computer
---
When you open a page, two programs have a short written exchange. Here is one side of it:

```
GET /books/7 HTTP/1.1
Host: api.books.example
Accept: application/json
```

@quiz Guess what this message asks for.
+ Send me book number 7 | Yes. `GET` asks to read, and `/books/7` says what.
- Delete book number 7 | There's a different word for that, `DELETE`, at the start of the line.
- Here are 7 new books | This message carries no books. It ends after its three lines.

@end

The program that asks is the **client**: your browser, a phone app or a script. The program that waits and answers is the **server**. A computer can run many servers, so each one listens on a numbered door called a **port**, and a request is sent to a computer and a port. The rules for writing these messages are **HTTP**, the Hypertext Transfer Protocol.

## The address

A **URL** packs where to go and what to ask for into one line:

```
https://shop.example:8443/books/search?author=Rao&page=2#reviews
```

| Part | Here | What it's for |
|---|---|---|
| scheme | `https` | how to talk |
| host | `shop.example` | which computer, by name |
| port | `8443` | which server on it. Left out, it's 80 for `http` and 443 for `https` |
| path | `/books/search` | which thing on that server |
| query | `author=Rao&page=2` | extra details, as `name=value` pairs |
| fragment | `reviews` | a spot in the page. The browser keeps it and doesn't send it |

@fill js Take a URL apart. JavaScript has a tool for it, called `URL`.
== code
const url = new URL("https://shop.example:8443/books/search?author=Rao&page=2#reviews");

console.log(url.[[hostname]]);
console.log(url.[[port]]);
console.log(url.[[pathname]]);
console.log(url.searchParams.get("[[page]]"));
== output
shop.example
8443
/books/search
2
== why
`hostname` is the name alone, while `host` would include `:8443`. `searchParams.get` looks up one name in the query and returns its value as text.
@end

## The two messages

@rule The shape of an HTTP message
1. A **first line**. A request has a method, a path and a version. A response has a version, a status number and a few words for it.
2. **Headers**, one per line, each `Name: value`. They describe the message.
3. **One blank line**. It marks the end of the headers.
4. An optional **body**: the data itself, such as a page, a picture or some text.
@end

@walk http One request from start to finish
A page runs `fetch("https://api.books.example/books/7")`. `fetch` is the JavaScript function that sends a request.
== code
GET /books/7 HTTP/1.1
Host: api.books.example
Accept: application/json
Authorization: Bearer k3y-91ab

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 29

{"id": 7, "title": "Monsoon"}
== step
| client = browser
The browser splits the URL. It looks up the number address for `api.books.example` (the next lesson), opens a connection to port 443 and sets up encryption.
== step 1
| method = GET
| path = /books/7
Now it writes the request. Only the path goes on the first line.
== step 2
| Host = api.books.example
The host name is repeated here, because one computer can serve many sites and needs to know which one you meant.
== step 3 4
`Accept` says which format the client would like back. `Authorization` carries proof of who's asking, here a **token**, a long secret string. The page's code added that one.
== step 5
| ask: What tells the server that the headers are over? :: the blank line | the word END | the Content-Type header
A blank line ends the headers. A `GET` normally has no body, so the request is complete.
== step 6
| status = 200
The server replies. `200` means it worked.
== step 7 8
`Content-Type` says how to read the body. `application/json` means **JSON**, a text format for data with names and values. `Content-Length` counts the body's bytes.
== step 10
| body = {"id": 7, "title": "Monsoon"}
After another blank line comes the data. The browser hands all of this to the code that called `fetch`.
@end

## Methods say what you want

| Method | Asks the server to | Safe | Idempotent |
|---|---|---|---|
| `GET` | send a thing | yes | yes |
| `HEAD` | send only the headers it would send for `GET` | yes | yes |
| `POST` | take this data and process it, often creating something | no | no |
| `PUT` | store this whole thing at exactly this address | no | yes |
| `PATCH` | change part of a thing | no | no promise |
| `DELETE` | remove the thing at this address | no | yes |

**Safe** means the client isn't asking for any change. **Idempotent** means that sending the same request twice is meant to leave the server as sending it once would.

@why Why the methods have fixed promises
A reply can get lost on the way back, and then the client doesn't know whether its request was carried out. If the method is idempotent, any program can send it again without knowing anything about your app. The same goes for a browser that keeps a copy of a `GET` reply to reuse, or a search engine that follows links, trusting `GET` to change nothing. The promises are yours to keep: nothing stops you writing a `GET` that deletes, and something will eventually visit it.
@end

@code js Make POST and PUT behave
`handle(notes, method, id, text)` works on a `Map` (a list of key and value pairs) of notes. `POST` ignores `id`, adds a note under the next free number and returns that number. `PUT` stores `text` under `id`. `DELETE` removes `id`. `GET` returns the text.
== starter
function handle(notes, method, id, text) {
  if (method === "GET") return notes.get(id);
  if (method === "PUT" || method === "POST") {
    notes.set(notes.size + 1, text);
    return notes.size;
  }
  if (method === "DELETE") notes.delete(id);
}
== solution
function handle(notes, method, id, text) {
  if (method === "GET") return notes.get(id);
  if (method === "PUT") {
    notes.set(id, text);
    return id;
  }
  if (method === "POST") {
    let next = 1;
    while (notes.has(next)) next += 1;
    notes.set(next, text);
    return next;
  }
  if (method === "DELETE") notes.delete(id);
}
== tests
const a = new Map();
handle(a, "PUT", 5, "milk");
handle(a, "PUT", 5, "milk");
check("two identical PUTs leave one note", a.size, 1);
check("PUT stores at the id you gave", a.get(5), "milk");
const b = new Map();
handle(b, "POST", null, "eggs");
handle(b, "POST", null, "eggs");
check("two identical POSTs make two notes", b.size, 2);
const c = new Map([[1, "a"], [2, "b"]]);
handle(c, "DELETE", 1);
handle(c, "DELETE", 1);
check("two identical DELETEs remove one note", c.size, 1);
const id = handle(c, "POST", null, "c");
check("POST never overwrites an old note", [c.size, c.get(2), c.get(id)], [2, "b", "c"]);
== wrong
function handle(notes, method, id, text) {
  if (method === "GET") return notes.get(id);
  if (method === "PUT") {
    notes.set(id, text);
    return id;
  }
  if (method === "POST") {
    notes.set(notes.size + 1, text);
    return notes.size;
  }
  if (method === "DELETE") notes.delete(id);
}
== hint
`PUT` and `POST` need separate branches. For `PUT` the client has chosen the number.
== hint
`notes.size + 1` can already be taken after a delete. Count up from 1 while `notes.has(next)`.
== why
With `PUT` the client names the address, so repeating it writes the same place. With `POST` the server picks, so every call makes something new. That's why a doubled `POST` can mean two payments.
@end

## Status numbers say how it went

The first digit is the class: **2** it worked, **3** look elsewhere, **4** something's wrong with the request, **5** the server failed.

| Status | Meaning |
|---|---|
| `200`, `201`, `204` | OK / created something / OK with no body |
| `301`, `302` | moved for good / moved for now, with the new address in a `Location` header |
| `304` | the copy you saved earlier is still current |
| `400`, `422` | the request is garbled / readable but its contents aren't acceptable |
| `401`, `403` | I don't know who you are / you're not allowed |
| `404`, `409` | no such thing / it clashes with the current state |
| `429` | too many requests, slow down |
| `500`, `502`, `503` | something failed inside the server / a server in between got a bad reply / not available right now |

@sort Who has to act first?
== buckets
The client should change its request
The server's owners should look
== items
1 400 | The server couldn't make sense of what was sent.
2 500 | Something broke while handling it.
1 404 | The address asked for isn't there. (If your own server should have it, then it's your bug too.)
2 502 | A server passing the request along got a broken answer from the one behind it.
1 429 | Send fewer requests.
1 401 | Sign in, or send the token.
== why
The class tells a program what to do even with a number it has never seen: repeating an unchanged request after a 4xx usually gets the same answer, while a 5xx may pass.
@end

@quiz Meera is signed in and opens the admin page, which is for staff only. Which status fits?
- 401 | Its official name is "Unauthorized", which misleads. It means the server doesn't know who you are, and signing in again won't make Meera staff.
+ 403 | Right. The server knows who she is and refuses.
- 500 | Nothing broke. The server did its job by refusing.

@end

## Write a server

The servers you write here run your function once for every request. In the exercises below, `req.method` and `req.url` hold the method and path, `res.writeHead(status, headers)` sets the first line and headers, and `res.end(text)` sends the body. `JSON.stringify` turns a value into JSON text, and `JSON.parse` does the reverse.

@web api Answer for one book
Make `GET /books/1` and `GET /books/2` reply `200` with that book as JSON, labelled `content-type: application/json`. Any other path gets `404`.
== file server.js
import { createServer } from 'node:http';

const books = [
  { id: 1, title: 'Tides' },
  { id: 2, title: 'Monsoon' },
];

createServer((req, res) => {
  res.end('hello');
}).listen(3000);
== solve server.js
import { createServer } from 'node:http';

const books = [
  { id: 1, title: 'Tides' },
  { id: 2, title: 'Monsoon' },
];

createServer((req, res) => {
  const book = books.find((b) => req.url === `/books/${b.id}`);
  if (!book) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify(book));
}).listen(3000);
== wrong server.js | sending 200 with an error message for a book that isn't there
import { createServer } from 'node:http';

const books = [
  { id: 1, title: 'Tides' },
  { id: 2, title: 'Monsoon' },
];

createServer((req, res) => {
  const book = books.find((b) => req.url === `/books/${b.id}`);
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify(book ?? { error: 'Not found' }));
}).listen(3000);
== tests
test('book 1 and book 2 come back as JSON', async () => {
  for (const [id, title] of [[1, 'Tides'], [2, 'Monsoon']]) {
    const r = await api.get(`/books/${id}`);
    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toContain('application/json');
    expect(r.data).toEqual({ id, title });
  }
});
test('a book that does not exist gets 404', async () => {
  expect((await api.get('/books/9')).status).toBe(404);
  expect((await api.get('/films/1')).status).toBe(404);
});
== hint
`books.find((b) => ...)` returns the first book for which the test is true, or `undefined`.
== hint
Compare `req.url` with `` `/books/${b.id}` ``. If nothing matches, `writeHead(404)` and stop with `return res.end()`.
== why
The status is what programs check first. A `200` with "Not found" inside would look like success to them.
@end

@web api Accept a sign-up
`POST /signups` takes JSON such as `{"email": "ben@example.org"}`. Reply `201` with the same data as JSON. If the body isn't valid JSON, or `email` isn't text containing `@`, reply `400`.
== file server.js
import { createServer } from 'node:http';

createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/signups') {
    res.writeHead(404);
    return res.end();
  }
  // Collect the body, which arrives in pieces.
  let body = '';
  for await (const piece of req) body += piece;

  const data = JSON.parse(body);
  res.end('thanks');
}).listen(3000);
== solve server.js
import { createServer } from 'node:http';

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/signups') {
    res.writeHead(404);
    return res.end();
  }
  let body = '';
  for await (const piece of req) body += piece;

  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return send(res, 400, { error: 'Send valid JSON' });
  }
  if (typeof data?.email !== 'string' || !data.email.includes('@')) {
    return send(res, 400, { error: 'email is required' });
  }
  send(res, 201, { email: data.email });
}).listen(3000);
== wrong server.js | trusting that the body is always good JSON with an email in it
import { createServer } from 'node:http';

createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/signups') {
    res.writeHead(404);
    return res.end();
  }
  let body = '';
  for await (const piece of req) body += piece;
  const data = JSON.parse(body);
  res.writeHead(201, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
}).listen(3000);
== tests
test('a good sign-up gets 201 and comes back', async () => {
  const r = await api.post('/signups', { email: 'ben@example.org' });
  expect(r.status).toBe(201);
  expect(r.data).toEqual({ email: 'ben@example.org' });
});
test('broken JSON gets 400', async () => {
  const r = await api.post('/signups', '{"email', { 'content-type': 'application/json' });
  expect(r.status).toBe(400);
});
test('a missing or wrong email gets 400', async () => {
  for (const bad of [{}, { email: 5 }, { email: 'ben' }]) {
    expect((await api.post('/signups', bad)).status).toBe(400);
  }
});
== hint
`JSON.parse` throws an error on broken text. Wrap it in `try { ... } catch { ... }`.
== hint
After parsing, check `typeof data?.email !== 'string'` and `data.email.includes('@')`.
== why
Anyone can send your server anything, with no page and no form in the way. Every check has to be on the server.
@end

## Each request stands alone

HTTP is **stateless**: the server isn't required to remember anything about your previous request. To keep you signed in, a response can carry `Set-Cookie: session=8f2a`. The browser stores this **cookie** and sends `Cookie: session=8f2a` with later requests to that site. The server looks up `8f2a` and knows it's you, so whoever copies the cookie can act as you.

## What the lock in the address bar means

**HTTPS** is HTTP sent over **TLS**, a layer that encrypts the connection. People on the same network can't read or change the path, headers or body, and the client checks a **certificate** showing that the server really holds that name. They can still see which computer you connected to, and usually the host name too. A newer extension, Encrypted Client Hello, hides the name when both ends support it. HTTPS says nothing about whether the site's owner is honest.

@deep HTTP/1.1, HTTP/2 and HTTP/3
The methods, statuses and headers are the same in all three. HTTP/1.1 sends them as readable text, as above. HTTP/2 packs them into binary pieces, so many requests can share one connection at once. But that connection uses TCP, the internet's usual way of carrying data, which delivers bytes strictly in order, so one lost packet holds up every request behind it. HTTP/3 runs over QUIC, a transport in which a loss only delays the request it belongs to. Browsers' developer tools show all three in the same readable form, on the Network tab.
@end

## A last server, and a browser rule

@web api A notes API
Finish it. `GET /notes` lists the notes. `POST /notes` with `{"text": "..."}` replies `201`, a `location` header such as `/notes/2`, and the new note. `GET /notes/1` sends one note. An unknown path or note gets `404`. A known address with another method gets `405`, with an `allow` header listing the methods it does take.
== file server.js
import { createServer } from 'node:http';

const notes = [{ id: 1, text: 'Water the ferns' }];

createServer(async (req, res) => {
  let body = '';
  for await (const piece of req) body += piece;

  res.writeHead(404);
  res.end();
}).listen(3000);
== solve server.js
import { createServer } from 'node:http';

const notes = [{ id: 1, text: 'Water the ferns' }];

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  let body = '';
  for await (const piece of req) body += piece;

  if (req.url === '/notes') {
    if (req.method === 'GET') return send(res, 200, notes);
    if (req.method !== 'POST') return send(res, 405, { error: 'Use GET or POST' }, { allow: 'GET, POST' });
    let data;
    try {
      data = JSON.parse(body);
    } catch {
      return send(res, 400, { error: 'Send valid JSON' });
    }
    if (typeof data?.text !== 'string') return send(res, 400, { error: 'text is required' });
    const note = { id: notes.length + 1, text: data.text };
    notes.push(note);
    return send(res, 201, note, { location: `/notes/${note.id}` });
  }

  const note = notes.find((n) => req.url === `/notes/${n.id}`);
  if (!note) return send(res, 404, { error: 'Not found' });
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET' }, { allow: 'GET' });
  send(res, 200, note);
}).listen(3000);
== wrong server.js | answering 404 when the address exists and only the method is wrong
import { createServer } from 'node:http';

const notes = [{ id: 1, text: 'Water the ferns' }];

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  let body = '';
  for await (const piece of req) body += piece;
  if (req.url === '/notes' && req.method === 'GET') return send(res, 200, notes);
  if (req.url === '/notes' && req.method === 'POST') {
    const note = { id: notes.length + 1, text: JSON.parse(body).text };
    notes.push(note);
    return send(res, 201, note, { location: `/notes/${note.id}` });
  }
  const note = notes.find((n) => req.url === `/notes/${n.id}`);
  if (note && req.method === 'GET') return send(res, 200, note);
  send(res, 404, { error: 'Not found' });
}).listen(3000);
== tests
test('GET lists the notes', async () => {
  const r = await api.get('/notes');
  expect(r.status).toBe(200);
  expect(r.data).toEqual([{ id: 1, text: 'Water the ferns' }]);
});
test('POST creates a note that can then be read', async () => {
  const r = await api.post('/notes', { text: 'Feed the cat' });
  expect(r.status).toBe(201);
  expect(r.headers.location).toBe('/notes/2');
  expect(r.data).toEqual({ id: 2, text: 'Feed the cat' });
  expect((await api.get('/notes/2')).data).toEqual({ id: 2, text: 'Feed the cat' });
});
test('unknown notes and paths get 404', async () => {
  expect((await api.get('/notes/9')).status).toBe(404);
  expect((await api.get('/nothing')).status).toBe(404);
});
test('a wrong method gets 405 and says what is allowed', async () => {
  const list = await api.delete('/notes');
  expect(list.status).toBe(405);
  expect(list.headers.allow).toContain('GET');
  expect(list.headers.allow).toContain('POST');
  const one = await api.put('/notes/1', { text: 'x' });
  expect(one.status).toBe(405);
  expect(one.headers.allow).toContain('GET');
});
== hint
Decide by address first, and by method second. Handle `/notes`, then a single note, then everything else.
== hint
A `405` also needs an `allow` header, such as `{ allow: 'GET, POST' }`.
== why
Choosing by address first lets you tell "there's nothing here" apart from "there is, but you can't do that to it", and each answer points the caller at a different fix.
@end

A browser adds one more rule. A page's JavaScript can't read a reply from a different **origin** (scheme, host and port together) unless that server's headers permit it. The permission system is called **CORS**.

@quiz Your API sends no CORS headers. A stranger writes a script on their own computer that calls it and deletes notes. Does CORS stop them?
- Yes, because their script is on a different origin | A script outside a browser has no origin rule to obey. It sends what it likes and reads every reply.
+ No. The server must check who is asking, itself | Right. CORS is something browsers enforce to protect their users from other web pages. It doesn't guard your server.
- Yes, as long as the API uses HTTPS | HTTPS keeps others from reading the connection. It doesn't decide who may call.

@end

[HTTP has rules](#/learn/api/http), in the API course, goes further into caching and CORS.

@ask
? Where can I see these messages for real?
Open your browser's developer tools, choose the Network tab and reload a page. Click any line to see its method, status and headers.
? What's an API?
A set of addresses that programs, rather than people, are meant to call. The replies are usually JSON instead of pages.
? Is a `POST` body hidden, unlike a query in the URL?
It doesn't show in the address bar or in most logs, which is why passwords go there. Over plain HTTP anyone on the path can still read it. HTTPS is what hides it.
@end

@card What are the four parts of an HTTP message? :: A first line, headers, a blank line, and an optional body.
@card What does idempotent mean, and which of POST and PUT is? :: Sending it twice leaves the server as sending it once would. PUT is, POST isn't.
@card 401 or 403? :: 401: the server doesn't know who you are. 403: you're not allowed.
@card Who enforces CORS? :: The browser. The server still has to check who is asking.
