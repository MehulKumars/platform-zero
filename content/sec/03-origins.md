---
title: Origins and who may read what
goal: Predict whether the browser lets one page read from another.
min: 20
v: 2
needs: api/express, sec/risk
---
You're signed in to Toolshed in one tab. In another you open a recipe page. Its script asks your browser for your loans, with your Toolshed cookie.

```js
fetch('https://toolshed.example/loans', { credentials: 'include' });
```

@flow A recipe page asks for your loans
== between Recipe page | Your browser | Toolshed
== steps
1 > 2 `fetch` your Toolshed loans
2 > 3 the request, with your cookie
3 > 2 your list of loans
2 . decides if the recipe page may see it
@end

@quiz Toolshed has no special settings for this. What does the recipe page's script get?
- Your list of loans, because your browser is signed in | If this worked, any page you visited could read your mail and bank balance too.
+ An error, with no way to see the reply | The browser is the guard here. It keeps the answer from a script that came from somewhere else.
- Your list of loans, but only if the recipe site also uses HTTPS | **HTTPS** encrypts the journey. It gives a page no right to read another site's answers.
@end

The browser tells the two pages apart by their **origin**, and this lesson is about what it lets one origin do to another.

## What makes an origin

An origin is three parts of an address: the **scheme**, the **host** and the **port**, which is the numbered door on the server.

@anatomy text The three parts that count
https://app.toolshed.example:443/loans
== part https :: Scheme | How the browser and server talk.
== part app.toolshed.example :: Host | Which machine, by name.
== part 443 :: Port | Which door. Left out, it's 443 for `https` and 80 for `http`.
== part /loans :: Path | Not part of the origin.
@end

@word ~origin, origins :: The scheme, host and port of an address. Two addresses have the same origin only when all three are equal.

If all three are equal, two addresses have the same origin. If any one differs, they don't.

### Five pairs, compared

@walk text Five pairs, compared part by part
All of them are compared with `https://toolshed.example/loans`.
== step
| other = https://toolshed.example/tools?page=2
| verdict = same origin
Scheme, host and port match. Only the path and query differ.
== step
| other = http://toolshed.example/loans
| verdict = different: scheme
`http` and `https` are two origins. The port differs too, 80 against 443.
== step
| other = https://app.toolshed.example/loans
| verdict = different: host
Hosts must be equal character for character. A subdomain is another host.
== step
| ask: What about https://toolshed.example:443/loans? :: same origin | different, one names a port | different, the port is invisible in the first
| other = https://toolshed.example:443/loans
| verdict = same origin
443 is what `https` means when nothing is written, so both use port 443.
== step
| other = https://toolshed.example:8443/loans
| verdict = different: port
The same machine, the same name, and still another origin.
@end

### Let a parser do it

Addresses can be written in odd ways. In `https://toolshed.example@other.example/`, everything before `@` is a user name, so the host is `other.example`. `new URL(address).origin` reads that correctly.

@code js Same origin or not
Write `sameOrigin(a, b)` for two full `http` or `https` addresses. Default ports, capitals in the host and paths must all be handled.
== starter
function sameOrigin(a, b) {
  return a.split('/')[2] === b.split('/')[2];
}
== solution
function sameOrigin(a, b) {
  return new URL(a).origin === new URL(b).origin;
}
== tests
check("only the path differs", sameOrigin("https://toolshed.example/a", "https://toolshed.example/b/c?d=1"), true);
check("a written default port", sameOrigin("https://toolshed.example:443/", "https://toolshed.example/"), true);
check("capitals in the host", sameOrigin("https://Toolshed.example/", "https://toolshed.example/"), true);
check("another scheme", sameOrigin("http://toolshed.example/", "https://toolshed.example/"), false);
check("a subdomain", sameOrigin("https://app.toolshed.example/", "https://toolshed.example/"), false);
check("another port", sameOrigin("http://localhost:3000/", "http://localhost:5173/"), false);
check("a name in front of an @", sameOrigin("https://toolshed.example@other.example/", "https://toolshed.example/"), false);
== wrong
function sameOrigin(a, b) {
  return new URL(a).hostname === new URL(b).hostname;
}
== wrong
function sameOrigin(a, b) {
  const front = (address) => address.split('/').slice(0, 3).join('/');
  return front(a) === front(b);
}
== hint
The starter cuts the text apart itself and ignores the scheme. Something built into JavaScript already reads addresses.
== hint
`new URL(address).origin` gives scheme, host and port as one tidy string.
== why
Hand-cut strings miss default ports and capitals, and can be fooled by odd but valid addresses. Parse first, then compare.
@end

## Reading is blocked, sending isn't

The rule that protects you is the **same origin policy**. It's narrower than people expect.

@pic What a page may do to another origin
<svg viewBox="0 0 460 220">
  <rect class="box" x="10" y="20" width="130" height="180" rx="10"/>
  <text x="75" y="104">a page on</text>
  <text x="75" y="126">recipes</text>
  <rect class="main" x="320" y="20" width="130" height="180" rx="10"/>
  <text x="385" y="115">Toolshed</text>
  <path d="M146 60h162"/>
  <path class="solid" d="M306 52l12 8-12 8z"/>
  <text x="230" y="44">send: yes</text>
  <text class="soft" x="230" y="84">links, forms, images</text>
  <path class="dash" d="M314 160H152"/>
  <path class="solid" d="M154 152l-12 8 12 8z"/>
  <text x="230" y="144">read: no</text>
  <text class="soft" x="230" y="184">replies, page, storage</text>
</svg>
== alt
A page on another origin can send requests to Toolshed by links, forms and images. It can't read Toolshed's replies, page contents or storage.
@end

@word same origin policy :: The browser's rule that a page's script can't read another origin's replies, page or stored data.

A page's script **can't read** another origin's replies, page contents or `localStorage`. It **can still send** requests there. It can even show what comes back, such as a picture, without reading it as data.

@quiz Another site's page sends a form `POST` to `https://toolshed.example/loans/3/return`. Toolshed sends no CORS headers. What happens?
- The browser blocks the request before it leaves | It's a simple request, so it goes. There is no preflight to stop it.
+ Toolshed receives it and may act on it. The other page only can't read the reply | The damage of a change is done when the server acts. Stopping that is the lesson after next.
- Toolshed receives it but Express ignores requests from other origins | Servers accept requests from anywhere unless their code checks.
@end

## Some requests ask first

A request is **simple**, and sent at once, when all of these hold.

| Part | Allowed without asking |
|---|---|
| Method | `GET`, `HEAD` or `POST` |
| Headers set by the script | only `Accept`, `Accept-Language`, `Content-Language`, `Content-Type` |
| `Content-Type` | `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain` |

Anything else needs permission first. The browser sends an `OPTIONS` request that describes what it wants, called a **preflight**.

@word preflight, preflights :: An `OPTIONS` request the browser sends first, to ask whether the real request may be sent.

@sort From a page on another origin: preflight or not?
== buckets
Sent at once
Preflight first
== items
1 A `GET` with no extra headers | A safe-listed method and nothing added.
1 A form `POST`, sent as `application/x-www-form-urlencoded` | Forms have always been able to do this.
2 A `POST` with `Content-Type: application/json` | JSON isn't one of the three content types.
2 A `DELETE` with no headers at all | The method alone is enough.
2 A `GET` with an `Authorization` header | That header isn't on the list.
1 A `POST` with `Content-Type: text/plain` whose body happens to be JSON | The browser judges the label, not what's inside.
== why
Keep the last one in mind. A server that parses any body as JSON, whatever its label, can be sent "JSON" with no preflight.
@end

### A DELETE, step by step

@walk http A DELETE with a JSON body, from app.toolshed.example to api.toolshed.example
Two hosts, so two origins.
== step
| row Sent: OPTIONS /loans/3
The script asks for a `DELETE` labelled `application/json`. That isn't simple, so the browser sends a preflight with `Origin: https://app.toolshed.example`, `Access-Control-Request-Method: DELETE` and `Access-Control-Request-Headers: content-type`. No cookies go with it.
== step
| row Answer: 204, allow this origin, DELETE and Content-Type
The server replies with `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods: DELETE` and `Access-Control-Allow-Headers: Content-Type`. Status 204 means success with nothing in the body.
== step
| ask: What if the answer had no Access-Control headers? :: the DELETE is never sent | the DELETE is sent but the reply is hidden | the DELETE is sent without cookies
| row Sent: OPTIONS /loans/3 | DELETE /loans/3
Permission was given, so now the real request goes. Without it, the server would have seen only the `OPTIONS`.
== step
| row Answer: 204, allow origin app.toolshed.example | 200
The real reply needs `Access-Control-Allow-Origin` **too**, or the loan is deleted and the script can't read the result.
@end

## Letting a page read

A server can relax the reading rule. It adds `Access-Control-Allow-Origin` to a reply, naming an origin that may read it. This system is **CORS**, cross-origin resource sharing.

@word CORS :: The reply headers a server uses to let pages of another origin read its answers.

@flow One header opens the reply
== between A page on app. | The API on api.
== steps
1 > 2 `GET /loans` with `Origin: https://app.toolshed.example`
2 > 1 the loans, plus `Access-Control-Allow-Origin`
1 . the browser sees its origin named, and lets the script read
@end

### With cookies, it agrees twice

A cross-origin `fetch` sends no cookies unless the script says `credentials: 'include'`. The server then needs both headers.

| Reply header | Value |
|---|---|
| `Access-Control-Allow-Origin` | the exact origin, never `*` (which means any page) |
| `Access-Control-Allow-Credentials` | `true` |

@code js Can the script read the reply?
Write `canRead(request, headers)`. `request` has `page` (the page's address), `url` (what it fetches) and `cookies` (`true` when it sent `credentials: 'include'`). `headers` are the reply's headers, with lower-case names. Judge the reply only, and leave preflights aside.
== starter
function canRead(request, headers) {
  return headers['access-control-allow-origin'] !== undefined;
}
== solution
function canRead(request, headers) {
  const from = new URL(request.page).origin;
  if (from === new URL(request.url).origin) return true;
  const allowed = headers['access-control-allow-origin'];
  if (request.cookies) return allowed === from && headers['access-control-allow-credentials'] === 'true';
  return allowed === from || allowed === '*';
}
== tests
const page = "https://app.toolshed.example/desk";
const api = "https://api.toolshed.example/loans";
const exact = { "access-control-allow-origin": "https://app.toolshed.example" };
const both = { ...exact, "access-control-allow-credentials": "true" };
check("same origin needs no headers", canRead({ page, url: "https://app.toolshed.example/loans", cookies: true }, {}), true);
check("cross origin with no header", canRead({ page, url: api, cookies: false }, {}), false);
check("any page may read", canRead({ page, url: api, cookies: false }, { "access-control-allow-origin": "*" }), true);
check("the star is refused with cookies", canRead({ page, url: api, cookies: true }, { "access-control-allow-origin": "*", "access-control-allow-credentials": "true" }), false);
check("with cookies the second header is needed", canRead({ page, url: api, cookies: true }, exact), false);
check("both headers", canRead({ page, url: api, cookies: true }, both), true);
check("allowed for somebody else", canRead({ page, url: api, cookies: false }, { "access-control-allow-origin": "https://toolshed.example" }), false);
== wrong
function canRead(request, headers) {
  const from = new URL(request.page).origin;
  if (from === new URL(request.url).origin) return true;
  const allowed = headers['access-control-allow-origin'];
  return allowed === from || allowed === '*';
}
== hint
Three questions in order: is it the same origin, were cookies sent, and what exactly does the header say?
== hint
The header holds an origin, not a whole page address. Compare it with `new URL(request.page).origin`.
== why
The same rules decide what you see in a real browser's console. A CORS failure tells the script nothing beyond "it failed", so you work it out from these headers in the network panel.
@end

### Allow a list, and nothing else

CORS is a rule browsers apply to pages. Another program can request anything and read it all, so CORS never replaces sign-in or permission checks.

A reply made for one origin mustn't be saved and handed to another. `res.vary('Origin')` adds `Vary: Origin`, which tells caches the reply depends on who asked. The starter code uses `findIndex()` to find the loan to delete.

@web api Let the two Toolshed pages in, and nobody else
This API lives at `api.toolshed.example`. Pages on `https://app.toolshed.example` and `https://admin.toolshed.example` call it with cookies. Allow exactly those two, answer their preflights (`DELETE`, with a `Content-Type` header), and tell caches that replies depend on the `Origin`, by adding `Vary: Origin` to every reply.
== file server.js
import express from 'express';

const app = express();
const loans = [{ id: 3, tool: 'Drill' }];

app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  next();
});

app.get('/loans', (req, res) => res.json(loans));

app.delete('/loans/:id', (req, res) => {
  const at = loans.findIndex((l) => l.id === Number(req.params.id));
  if (at >= 0) loans.splice(at, 1);
  res.status(204).end();
});

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();
const loans = [{ id: 3, tool: 'Drill' }];
const ALLOWED = ['https://app.toolshed.example', 'https://admin.toolshed.example'];

app.use((req, res, next) => {
  res.vary('Origin');
  const origin = req.get('origin');
  if (ALLOWED.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Access-Control-Allow-Credentials', 'true');
    if (req.method === 'OPTIONS') {
      res.set('Access-Control-Allow-Methods', 'GET, DELETE');
      res.set('Access-Control-Allow-Headers', 'Content-Type');
    }
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

app.get('/loans', (req, res) => res.json(loans));

app.delete('/loans/:id', (req, res) => {
  const at = loans.findIndex((l) => l.id === Number(req.params.id));
  if (at >= 0) loans.splice(at, 1);
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | sending back whatever Origin arrived, which allows every site
import express from 'express';

const app = express();
const loans = [{ id: 3, tool: 'Drill' }];

app.use((req, res, next) => {
  res.vary('Origin');
  res.set('Access-Control-Allow-Origin', req.get('origin') ?? '*');
  res.set('Access-Control-Allow-Credentials', 'true');
  res.set('Access-Control-Allow-Methods', 'GET, DELETE');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

app.get('/loans', (req, res) => res.json(loans));
app.delete('/loans/:id', (req, res) => res.status(204).end());

app.listen(3000);
== wrong server.js | answering the preflight properly but leaving the real reply without headers
import express from 'express';

const app = express();
const loans = [{ id: 3, tool: 'Drill' }];
const ALLOWED = ['https://app.toolshed.example', 'https://admin.toolshed.example'];

app.use((req, res, next) => {
  res.vary('Origin');
  const origin = req.get('origin');
  if (req.method !== 'OPTIONS') return next();
  if (ALLOWED.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Access-Control-Allow-Credentials', 'true');
    res.set('Access-Control-Allow-Methods', 'GET, DELETE');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
  }
  res.status(204).end();
});

app.get('/loans', (req, res) => res.json(loans));
app.delete('/loans/:id', (req, res) => res.status(204).end());

app.listen(3000);
== wrong server.js | forgetting Vary, so a cache may hand one origin's reply to another
import express from 'express';

const app = express();
const loans = [{ id: 3, tool: 'Drill' }];
const ALLOWED = ['https://app.toolshed.example', 'https://admin.toolshed.example'];

app.use((req, res, next) => {
  const origin = req.get('origin');
  if (ALLOWED.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Access-Control-Allow-Credentials', 'true');
    res.set('Access-Control-Allow-Methods', 'GET, DELETE');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

app.get('/loans', (req, res) => res.json(loans));
app.delete('/loans/:id', (req, res) => res.status(204).end());

app.listen(3000);
== tests
const APP = 'https://app.toolshed.example';
const ADMIN = 'https://admin.toolshed.example';
const OTHERS = ['https://recipes.example', 'https://nottoolshed.example', 'https://app.toolshed.example.other.example', 'http://app.toolshed.example', 'null'];
const get = (origin) => api.get('/loans', undefined, origin ? { origin } : {});
const preflight = (origin) => api.options('/loans/3', undefined, { origin, 'access-control-request-method': 'DELETE', 'access-control-request-headers': 'content-type' });

test('both Toolshed pages can read, with cookies', async () => {
  for (const origin of [APP, ADMIN]) {
    const r = await get(origin);
    expect(r.headers['access-control-allow-origin']).toBe(origin);
    expect(r.headers['access-control-allow-credentials']).toBe('true');
  }
});
test('their preflight allows DELETE with a Content-Type', async () => {
  const r = await preflight(APP);
  expect(r.status).toBeLessThan(300);
  expect(r.headers['access-control-allow-origin']).toBe(APP);
  expect(r.headers['access-control-allow-credentials']).toBe('true');
  expect(r.headers['access-control-allow-methods']).toContain('DELETE');
  expect(r.headers['access-control-allow-headers'].toLowerCase()).toContain('content-type');
});
test('other origins are not allowed to read or to delete', async () => {
  for (const origin of OTHERS) {
    for (const r of [await get(origin), await preflight(origin)]) {
      expect(r.headers['access-control-allow-origin'], origin + ' should not be allowed').toBeUndefined();
    }
  }
});
test('every reply says it varies by Origin', async () => {
  for (const r of [await get(APP), await get('https://recipes.example'), await get()]) {
    expect(r.headers['vary'] ?? '').toContain('Origin');
  }
});
test('a program that sends no Origin still gets an answer', async () => {
  expect((await get()).data).toHaveLength(1);
});
== hint
Keep a list of the two full origins and check `ALLOWED.includes(req.get('origin'))`. Set the headers only when it's true.
== hint
`res.vary('Origin')` adds the header. Do it before any `if`, so no reply misses it.
== hint
The preflight needs the two `Allow` headers for the origin, plus methods and headers, and can end with `res.status(204).end()`. Other requests call `next()`.
== why
`Vary: Origin` matters because a cache, which saves replies between your server and the browser, could otherwise store the reply made for `app` and serve it to `admin`, header and all. Copying any `Origin` back is the worst setting there is: it looks like a list of one, and lets every site read your members' data with their cookies.
@end

### Match the whole origin

It's tempting to check only how a host name ends, with `endsWith()`.

@spot js A colleague's version allows "our subdomains". Which line lets a stranger in?
== code
function corsHeaders(origin) {
  if (!origin) return {};  ~~ A request without the header needs no CORS headers.
  const host = new URL(origin).hostname;  ~~ Parsing before comparing is good.
  if (!host.endsWith('toolshed.example')) return {}; //!!
  return {
    'Access-Control-Allow-Origin': origin,  ~~ Fine, if the check above is right.
    'Access-Control-Allow-Credentials': 'true',
    Vary: 'Origin',  ~~ Needed whenever the value depends on the request.
  };
}
== why
`nottoolshed.example` ends with `toolshed.example`, and anyone can register it. Compare the whole origin with a list. If you truly need every subdomain, require the dot, `.toolshed.example`, check the scheme, and know that you now trust whatever runs on any of them.
@end

@deep A few edges
A browser may remember a preflight's answer for as long as `Access-Control-Max-Age` says, in seconds. Without the header it's 5 seconds.

Some pages have no usable origin, such as a sandboxed frame or a file opened from disk. They send `Origin: null`, and many unrelated pages share that word, so never put `null` in your list.

Pages on different origins can still talk on purpose, with `window.postMessage`. The receiver has to check `event.origin` against its list, for the same reasons as here.
@end

@ask
? I see a CORS error while developing. Should I set `*`?
Only for data that anyone at all may read and that needs no cookies. Otherwise name your development origin, such as `http://localhost:5173`, in the development settings.
? Does `mode: 'no-cors'` fix it?
No. Only simple requests can be sent that way, and the reply is sealed. You get no status and no body.
? Can I try these rules on other people's sites?
Test only what you own or have written permission to test. Your own preview and your own projects are enough to see everything here.
@end

@card What makes two addresses the same origin? :: Equal scheme, host and port. The path doesn't count.
@card Does CORS stop a request from reaching the server? :: Not a simple one. It's sent, and only reading the reply is refused.
@card What must a server send for a cross-origin request with cookies to be readable? :: The exact origin in Access-Control-Allow-Origin, and Access-Control-Allow-Credentials: true.
