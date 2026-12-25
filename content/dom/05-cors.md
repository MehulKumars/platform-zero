---
title: Other origins and CORS
goal: Say what the browser sends to another origin, and why an answer is blocked.
min: 28
needs: dom/network
---
You're building a shop. The page is served from `http://localhost:5173`, its API runs at `http://localhost:3000`, and the first `fetch` fails with a message about CORS. The API works when you visit it directly.

@quiz Which of these have the **same origin** as `https://shop.example/cart`? Pick all that apply.
+ `https://shop.example/help/returns` | Only the path differs, and the path isn't part of an origin.
- `http://shop.example/cart` | The scheme differs, `http` against `https`.
- `https://api.shop.example/cart` | The host differs. A subdomain is another host.
- `https://shop.example:8443/cart` | The port differs. With `https` and no port written, the port is 443.
+ `https://shop.example:443/cart` | 443 is the `https` default, so this is the same port written out.
@end

An **origin** is the scheme, the host and the port of an address. All three must match. So `localhost:5173` and `localhost:3000` are two origins.

A **site** is a wider idea: the scheme plus the **registrable domain**, the part you can buy, such as `shop.example` or `bbc.co.uk`. `app.shop.example` and `api.shop.example` are different origins on the same site. Cookie rules mostly go by site, and reading rules go by origin.

## Send much, read little

The browser's **same-origin policy** lets a page send many things to other origins and read very little back. A page can link anywhere, post a form anywhere, and show an image or run a script from anywhere. Its own code can't read another origin's answer.

Picture why. You're signed in to your bank. You then open a stranger's page, and its script fetches your bank statement. Your browser would attach your cookies, the small values a site stores so it knows you're signed in, so without this rule the stranger could read what the bank sent.

**CORS**, cross-origin resource sharing, is how a server relaxes the rule. It answers with headers that say which origins may read. The browser enforces them.

## A request that goes straight out

Every cross-origin `fetch` carries an `Origin` header naming the page's origin. The browser writes it, and page code can't change it. The server answers with `Access-Control-Allow-Origin`, naming an origin or `*` for any. If it matches, your script gets the response. If not, `fetch` rejects with a `TypeError` that says nothing about why. The reason is printed in the console for you, the developer.

@quiz Your page sends a plain form-style `POST` to another origin to place an order. The server has no CORS headers, and your `fetch` rejects. Was the order placed?
+ Very likely yes. The request arrived and was handled, and only the answer was withheld | Right. CORS here guards the reading. Retrying would place a second order.
- No. The browser stopped the request before it left | Some requests are stopped early, as you'll see next, but this kind isn't.
- No. The server refused it because of the `Origin` header | A server with no CORS code doesn't look at it. It did what a `POST` asks.
@end

## Asking first

Some requests could change things in ways no web page could before CORS existed. For those, the browser first sends an `OPTIONS` request, the **preflight**, to ask permission.

@rule When there's a preflight
No preflight is needed only if **all** of these hold:
1. The method is `GET`, `HEAD` or `POST`.
2. The only headers your code set are `Accept`, `Accept-Language`, `Content-Language`, `Content-Type`, or `Range` asking for a single range.
3. `Content-Type`, if set, is `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain`.

Break any one and the browser asks first. Headers the browser adds itself don't count.
@end

(Two rarer things also force it, both about tracking or streaming an upload.)

@why Why some requests are let through
HTML forms could send `GET` and `POST` to any origin long before `fetch`, with those same three content types. Servers already had to cope with them, so asking first would protect nothing. Anything a form couldn't send, such as a `DELETE` or a JSON body, might reach a server that never expected it from a stranger's page. That kind must ask.
@end

@sort Does the browser send a preflight first? Each request goes to another origin.
== buckets
Goes straight out
Preflight first
== items
1 A `GET` with no extra headers | Method and headers are both on the list.
1 A `POST` with a `FormData` body | `multipart/form-data` is one of the three types.
2 A `POST` with `Content-Type: application/json` | JSON isn't one of the three, although the method is fine.
2 A `DELETE` | The method isn't `GET`, `HEAD` or `POST`.
2 A `GET` with an `Authorization` header | Your code set a header that isn't on the list.
1 A `POST` of a string, with no headers set | The browser labels it `text/plain`.
== why
The common case in real projects is a JSON API: nearly every write to it is preflighted.
@end

## The whole conversation

`app.shop.example` sends an order as JSON, with cookies, to `api.shop.example`. Cross-origin requests carry cookies only if you ask with `credentials: 'include'`, and then the server has to agree twice.

@walk http A JSON POST with cookies
Follow who says what.
== code
OPTIONS /orders HTTP/1.1
Origin: https://app.shop.example
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.shop.example
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: POST
Access-Control-Allow-Headers: content-type
Access-Control-Max-Age: 600

POST /orders HTTP/1.1
Origin: https://app.shop.example
Content-Type: application/json
Cookie: session=k3j9

HTTP/1.1 201 Created
Access-Control-Allow-Origin: https://app.shop.example
Access-Control-Allow-Credentials: true
== step 1 2
| row Sent so far: OPTIONS
The browser asks before sending anything of yours. It says who's asking.
== step 3 4
| ask: Does this first request carry the session cookie? :: No, a preflight never has credentials | Yes, because of credentials: include | Only if the server asks
It describes the request to come: the method, and the headers outside the safe list.
== step 6 7 8
| row Sent so far: OPTIONS | 204
The server names the origin and agrees to credentials. A `*` would not be accepted here.
== step 9 10 11
The method and header are allowed. `Max-Age` lets the browser remember this answer for 600 seconds. Without it, the memory lasts 5 seconds.
== step 13 14 15 16
| row Sent so far: OPTIONS | 204 | POST
Permission granted, so the real request goes, with its body and cookie.
== step 18 19 20
| row Sent so far: OPTIONS | 204 | POST | 201
The **real** response needs the two headers again. Without them the order has been made and your script can't read the reply.
@end

@rule Extra rules with credentials
1. The server sends `Access-Control-Allow-Credentials: true` on the preflight and on the real response.
2. `Access-Control-Allow-Origin` names the exact origin. `*` is refused.
3. In `Allow-Headers`, `Allow-Methods` and `Expose-Headers`, `*` doesn't work as a wildcard.

One rule holds with or without credentials: `*` in `Allow-Headers` never covers `Authorization`. It has to be listed by name.
@end

If a server picks the origin it names from the request, it should also send `Vary: Origin`, so that a cache doesn't hand one origin's answer to another.

Reading headers is limited too. Your script can see only a few basic response headers, such as `Content-Type` and `Cache-Control`. Any other, such as `X-Total-Count`, must be listed in `Access-Control-Expose-Headers`.

Cookies have their own rules on top. `credentials: 'include'` doesn't override a cookie's `SameSite` setting, and some browsers block cookies from other sites altogether.

@order js Build the exchange for a cross-origin DELETE, as a log of who sends what
== lines
console.log('page: fetch with method DELETE');
console.log('browser: OPTIONS, Request-Method: DELETE');
console.log('server: Allow-Origin and Allow-Methods');
console.log('browser: DELETE with Origin');
console.log('server: result, with Allow-Origin');
console.log('page: reads the response');
== extra
console.log('browser: OPTIONS, with the Cookie header');
console.log('server: result, no CORS headers needed now');
== output
page: fetch with method DELETE
browser: OPTIONS, Request-Method: DELETE
server: Allow-Origin and Allow-Methods
browser: DELETE with Origin
server: result, with Allow-Origin
page: reads the response
== why
A preflight never carries cookies, and passing it doesn't excuse the real response from naming the origin.
@end

@code js Will it ask first?
Write `needsPreflight(request)`, where `request` has a `method` and a `headers` object holding what your code set. Header names may be in any case. A content type may carry a setting after `;`, which doesn't count. You can leave `Range` out.
== starter
function needsPreflight(request) {
  return request.method !== 'GET';
}
== solution
function needsPreflight({ method, headers = {} }) {
  if (!['GET', 'HEAD', 'POST'].includes(method)) return true;
  const safe = ['accept', 'accept-language', 'content-language', 'content-type'];
  const types = ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'];
  return Object.entries(headers).some(([name, value]) => {
    const key = name.toLowerCase();
    if (!safe.includes(key)) return true;
    return key === 'content-type' && !types.includes(value.split(';')[0].trim().toLowerCase());
  });
}
== tests
check("a plain GET", needsPreflight({ method: "GET", headers: {} }), false);
check("a text POST", needsPreflight({ method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" } }), false);
check("a JSON POST", needsPreflight({ method: "POST", headers: { "content-type": "application/json" } }), true);
check("a DELETE", needsPreflight({ method: "DELETE", headers: {} }), true);
check("a GET with Authorization", needsPreflight({ method: "GET", headers: { Authorization: "Bearer x" } }), true);
check("Accept is fine", needsPreflight({ method: "GET", headers: { Accept: "application/json" } }), false);
check("a form POST", needsPreflight({ method: "POST", headers: { "CONTENT-TYPE": "application/x-www-form-urlencoded" } }), false);
== wrong
function needsPreflight({ method, headers = {} }) {
  if (!['GET', 'HEAD', 'POST'].includes(method)) return true;
  return headers['content-type'] === 'application/json';
}
== hint
Check the method first. Then look at every header your code set.
== hint
`Object.entries(headers).some(...)` answers "does any header break a rule?". Lower-case each name.
== hint
For the content type, keep the part before `;` with `value.split(';')[0].trim()`.
== why
The function is the rule box in code. The `Content-Type` case is the one people forget, because the method looks harmless.
@end

## The server's side

The fix for a CORS error is always a change at the server that's being read, or a route through your own. A page can't grant itself access.

@code js Answer with the right headers
Write `corsHeaders(request, allowed)` and return an object of response headers, with lower-case names.
- `request` has `method` and `origin`. A preflight is an `OPTIONS` request that also has `requestMethod`.
- `allowed` has `origins`, `methods`, `headers` (arrays) and `credentials` (true or false).
- Always send `vary: 'Origin'`. For an origin that isn't in the list, send nothing else.
- Otherwise name the origin, and add `access-control-allow-credentials: 'true'` if credentials are allowed.
- On a preflight also send `access-control-allow-methods` and `access-control-allow-headers`, joined with `, `, and `access-control-max-age: '600'`.
== starter
function corsHeaders(request, allowed) {
  return { 'access-control-allow-origin': '*' };
}
== solution
function corsHeaders(request, allowed) {
  const headers = { vary: 'Origin' };
  if (!allowed.origins.includes(request.origin)) return headers;
  headers['access-control-allow-origin'] = request.origin;
  if (allowed.credentials) headers['access-control-allow-credentials'] = 'true';
  if (request.method === 'OPTIONS' && request.requestMethod) {
    headers['access-control-allow-methods'] = allowed.methods.join(', ');
    headers['access-control-allow-headers'] = allowed.headers.join(', ');
    headers['access-control-max-age'] = '600';
  }
  return headers;
}
== tests
const allowed = { origins: ["https://app.shop.example", "http://localhost:5173"], methods: ["POST", "DELETE"], headers: ["content-type"], credentials: true };
const app = "https://app.shop.example";
check("a normal request", corsHeaders({ method: "POST", origin: app }, allowed), { vary: "Origin", "access-control-allow-origin": app, "access-control-allow-credentials": "true" });
check("a preflight", corsHeaders({ method: "OPTIONS", origin: app, requestMethod: "DELETE" }, allowed), { vary: "Origin", "access-control-allow-origin": app, "access-control-allow-credentials": "true", "access-control-allow-methods": "POST, DELETE", "access-control-allow-headers": "content-type", "access-control-max-age": "600" });
check("a stranger", corsHeaders({ method: "POST", origin: "https://evil.example" }, allowed), { vary: "Origin" });
check("a look-alike", corsHeaders({ method: "POST", origin: "https://app.shop.example.evil.example" }, allowed), { vary: "Origin" });
check("without credentials", corsHeaders({ method: "GET", origin: "http://localhost:5173" }, { ...allowed, credentials: false }), { vary: "Origin", "access-control-allow-origin": "http://localhost:5173" });
== wrong
function corsHeaders(request, allowed) {
  const headers = { vary: 'Origin', 'access-control-allow-origin': request.origin };
  if (allowed.credentials) headers['access-control-allow-credentials'] = 'true';
  if (request.method === 'OPTIONS') {
    headers['access-control-allow-methods'] = allowed.methods.join(', ');
    headers['access-control-allow-headers'] = allowed.headers.join(', ');
    headers['access-control-max-age'] = '600';
  }
  return headers;
}
== hint
Start with `{ vary: 'Origin' }` and return it early for an origin that isn't listed.
== hint
`allowed.origins.includes(request.origin)` compares the whole origin. Don't test with `startsWith`.
== why
Copying whatever `Origin` arrives into the answer, with credentials on, lets every site read your users' data. Compare with a list, and compare the whole string.
@end

@spot js The page sends cookies, and the browser blocks every answer. Which line?
== code
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); //!!
  res.setHeader('Access-Control-Allow-Credentials', 'true');  ~~ Needed when the page asks for credentials.
  res.setHeader('Access-Control-Allow-Headers', 'content-type');  ~~ An explicit list, as credentials require.
  if (req.method === 'OPTIONS') return res.sendStatus(204);  ~~ Answering the preflight here is right.
  next();  ~~ Real requests carry on to their handler, with the headers already set.
});
== why
With credentials the server must name the origin. A `*` is refused, which also stops a careless "allow everyone" from exposing signed-in data.
@end

Sooner or later someone suggests `mode: 'no-cors'`. It sends the request and hands you an **opaque** response: status 0, no headers you can see, no body.

@chat A colleague has a quick fix
You're reviewing a change together.
== goal
4
== script
[a] Colleague: The CORS error on the weather API is gone. I added `mode: 'no-cors'`.
> Can you show me the temperature it got? -> look (2) A question they can check beats a verdict.
> Never use no-cors, it's bad. -> why (0) Too sweeping, and it doesn't help them.
> Great, ship it. -> ship (-2) The page will show nothing.
[why] Colleague: But the error's gone. What's wrong with it?
> The response is opaque. Try logging its status and body. -> look (1) Now they can see it for themselves.
> It's not secure. -> ship (-1) That isn't the problem, so they won't be convinced.
[look] Colleague: Huh. Status is 0 and reading the body gives nothing. So how do we get the data?
> The API has to allow our origin. If it won't, our own server fetches it and passes it on. -> good (2) Both real routes, and servers aren't bound by CORS.
> Drop `no-cors` and add `Access-Control-Allow-Origin: *` to our request. -> bad (-2) That's a response header. On a request it grants nothing, and forces a preflight.
[good] Colleague: I'll write the route on our server and keep the API key there too.
END The data flows, and the key is no longer visible to visitors.
[bad] Colleague: Now there's a preflight and it still fails.
END Permission can only come from the server being read.
[ship] Colleague: (an hour later) The widget's blank in production.
END no-cors removes the error message along with the data.
== debrief
`no-cors` is for when you don't need to read the answer. To read it, the other server must allow you, or your own server must fetch it.
@end

## What CORS doesn't protect

CORS protects the person using the browser. It does nothing for your API against someone who calls it from a script or a terminal, where no browser enforces anything and `Origin` can say whatever they like. Your API still needs sign-in and permission checks. Forged requests from other sites are a separate danger, covered in the safety lesson.

@code js Be the browser
Write `verdict(request, preflight, response)` and return `'readable'`, `'blocked'` (sent, but the script can't read it) or `'not sent'` (the preflight failed).
- `request`: `origin` (the page's), `method`, `headers` (names your code set, lower case), `credentials` (true if sent with `include`), `simple` (true if no preflight is needed).
- `preflight` and `response`: `{ status, headers }`, header names in lower case. Ignore `preflight` when `request.simple`.
- Both answers must allow the origin: its exact name, or `*` without credentials. With credentials they also need `access-control-allow-credentials: 'true'`.
- A preflight needs a 2xx status. A method other than `GET`, `HEAD` and `POST` must be listed in `access-control-allow-methods`. Every name in `request.headers` must be listed in `access-control-allow-headers`. Lists are split by commas, ignore case, and `*` covers anything only without credentials.
- A 404 or 500 that allows the origin is still readable.
- No test uses the `Authorization` header, which has its own wildcard rule.
== starter
function verdict(request, preflight, response) {
  return response.headers['access-control-allow-origin'] ? 'readable' : 'blocked';
}
== solution
function allows(headers, request) {
  const origin = headers['access-control-allow-origin'];
  if (!request.credentials) return origin === '*' || origin === request.origin;
  return origin === request.origin && headers['access-control-allow-credentials'] === 'true';
}

function listed(list = '', name, request) {
  const names = list.split(',').map((item) => item.trim().toLowerCase());
  return names.includes(name.toLowerCase()) || (!request.credentials && names.includes('*'));
}

function passes(request, { status, headers }) {
  if (status < 200 || status > 299 || !allows(headers, request)) return false;
  const plain = ['GET', 'HEAD', 'POST'].includes(request.method);
  if (!plain && !listed(headers['access-control-allow-methods'], request.method, request)) return false;
  return request.headers.every((name) => listed(headers['access-control-allow-headers'], name, request));
}

function verdict(request, preflight, response) {
  if (!request.simple && !passes(request, preflight)) return 'not sent';
  return allows(response.headers, request) ? 'readable' : 'blocked';
}
== tests
const o = "https://app.example";
const yes = { "access-control-allow-origin": o };
const both = { ...yes, "access-control-allow-credentials": "true" };
const get = { origin: o, method: "GET", headers: [], credentials: false, simple: true };
const json = { origin: o, method: "POST", headers: ["content-type"], credentials: false, simple: false };
const res = (headers, status = 200) => ({ status, headers });
check("a simple GET, allowed", verdict(get, null, res(yes)), "readable");
check("no header at all", verdict(get, null, res({})), "blocked");
check("another origin's name", verdict(get, null, res({ "access-control-allow-origin": "https://other.example" })), "blocked");
check("a readable 404", verdict(get, null, res({ "access-control-allow-origin": "*" }, 404)), "readable");
check("star with cookies", verdict({ ...get, credentials: true }, null, res({ "access-control-allow-origin": "*", "access-control-allow-credentials": "true" })), "blocked");
check("cookies without Allow-Credentials", verdict({ ...get, credentials: true }, null, res(yes)), "blocked");
check("JSON, header not listed", verdict(json, res(yes, 204), res(yes)), "not sent");
check("JSON, all agreed", verdict(json, res({ ...yes, "access-control-allow-headers": "Content-Type" }, 204), res(yes, 201)), "readable");
check("allowed to send, not to read", verdict(json, res({ ...yes, "access-control-allow-headers": "*" }), res({}, 201)), "blocked");
check("a preflight that answers 401", verdict(json, res({ ...yes, "access-control-allow-headers": "content-type" }, 401), res(yes)), "not sent");
const del = { origin: o, method: "DELETE", headers: [], credentials: true, simple: false };
check("DELETE, star means nothing with cookies", verdict(del, res({ ...both, "access-control-allow-methods": "*" }), res(both)), "not sent");
check("DELETE, listed", verdict(del, res({ ...both, "access-control-allow-methods": "GET, DELETE" }), res(both)), "readable");
== wrong
function verdict(request, preflight, response) {
  const ok = (h) => h['access-control-allow-origin'] === '*' || h['access-control-allow-origin'] === request.origin;
  if (!request.simple && !ok(preflight.headers)) return 'not sent';
  return ok(response.headers) ? 'readable' : 'blocked';
}
== hint
Write one helper that answers "does this set of headers allow this origin, with or without credentials?". Use it on both answers.
== hint
Then a second helper for "is this name in the comma-separated list?". It gets `*` right only without credentials.
== hint
Order: if the request isn't simple, check the preflight's status, origin, method and headers, and return `'not sent'` on any failure. Then check the response's origin.
== why
`'not sent'` and `'blocked'` look the same to your script, a bare `TypeError`. The network panel is where you tell them apart, and it matters: after `'blocked'` the server has already done the work.
@end

@ask
? How do I find out why a request was blocked?
Read the console message, which names the missing or wrong header. Then check the network panel for the `OPTIONS` request and its status. A common cause is a server that demands sign-in on `OPTIONS`, which can't carry it.
? Why did it work before I added a header?
The header turned a simple request into a preflighted one, and the server doesn't answer `OPTIONS` properly.
? Do development servers have a way round this?
Many can **proxy**: the page calls `/api` on its own origin and the dev server passes it on. The browser then sees one origin, so set up production the same way or add CORS headers there.
@end

@card What makes up an origin? :: Scheme, host and port.
@card Does a CORS error mean the request never reached the server? :: Not always. A simple request arrives and is handled, and only reading the answer is blocked. A failed preflight does stop the real request.
@card When does the browser send a preflight? :: When the method isn't GET, HEAD or POST, a header outside the safe list is set, or the content type isn't one a form can send.
@card With credentials, what must <code>Access-Control-Allow-Origin</code> be? :: The exact origin, never <code>*</code>, together with <code>Access-Control-Allow-Credentials: true</code>.
