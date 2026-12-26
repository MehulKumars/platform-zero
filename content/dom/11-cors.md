---
title: Other origins and CORS
goal: Say what the browser sends to another origin, and why an answer is blocked.
min: 20
v: 2
needs: dom/network
---
You're building a shop. The page is served from `http://localhost:5173` and its **API**, the part that answers with data, runs at `http://localhost:3000`. The first `fetch` fails with a message about CORS. Yet the API works when you visit it directly.

@anatomy text The three parts of an origin
https://shop.example:443/cart
== part https :: Scheme | How the two sides talk.
== part shop.example :: Host | Which computer to ask.
== part 443 :: Port | Which door on it. `https` uses 443 when none is written.
== part /cart :: Path | Not part of the origin.
@end

An **origin** is the scheme, the host and the port. All three must match. So `localhost:5173` and `localhost:3000` are two origins.

@quiz Which of these have the **same origin** as `https://shop.example/cart`? Pick all that apply.
+ `https://shop.example/help/returns` | Only the path differs, and the path isn't part of an origin.
- `http://shop.example/cart` | The scheme differs, `http` against `https`.
- `https://api.shop.example/cart` | The host differs. A subdomain is another host.
- `https://shop.example:8443/cart` | The port differs. With `https` and no port written, the port is 443.
+ `https://shop.example:443/cart` | 443 is the `https` default, so this is the same port written out.
@end

@word ~origin, origins :: The scheme, host and port of an address, such as `https://shop.example`.

## Send much, read little

The browser's **same-origin policy** lets a page send many things to other origins and read very little back. A page can link anywhere, post a form anywhere, and show an image from anywhere. Its own code can't read another origin's answer.

@flow Why reading is the guarded part
== between Stranger's page | Your browser | Your bank
== steps
1 > 2 fetch my bank statement
2 > 3 request, with your sign-in cookie
3 > 2 the statement
2 > 1 blocked: you may not read it
@end

A **cookie** is a small value a site stores in your browser so it knows you're signed in. Without this rule, any page you opened could read what your bank sends you.

### How a server says yes

**CORS**, cross-origin resource sharing, is how a server relaxes the rule. It answers with **headers**, the labelled lines sent along with a request or a response. They say which origins may read, and the browser enforces it.

Every cross-origin `fetch` carries an `Origin` header. The browser writes it, and page code can't change it. The server answers with `Access-Control-Allow-Origin`, naming an origin, or `*` for any. If it doesn't match, `fetch` rejects with a `TypeError` that says nothing about why. The reason is in the console.

@word CORS :: The rules by which a server lets pages from other origins read its answers.

@quiz Your page sends a plain form-style `POST` to another origin to place an order. The server has no CORS headers, and your `fetch` rejects. Was the order placed?
+ Very likely yes. The request arrived and was handled, and only the answer was withheld | Right. CORS here guards the reading. Retrying would place a second order.
- No. The browser stopped the request before it left | Some requests are stopped early, as you'll see next, but this kind isn't.
- No. The server refused it because of the `Origin` header | A server with no CORS code doesn't look at it. It did what a `POST` asks.
@end

## Straight out, or ask first

Some requests could change things in ways no web page could before CORS existed. For those, the browser first sends an `OPTIONS` request to ask permission. This is the **preflight**.

@flow With a preflight
== between Browser | Server
== steps
1 > 2 OPTIONS: may I DELETE?
2 > 1 yes, this origin may
1 > 2 DELETE /orders/7
2 > 1 done, with Allow-Origin
@end

@rule No preflight only if all of these hold
1. The method is `GET`, `HEAD` or `POST`.
2. The only headers your code set are `Accept`, `Accept-Language`, `Content-Language`, `Content-Type`, or `Range` for a single range.
3. `Content-Type`, if set, is `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain`.
@end

Break any one and the browser asks first. Headers the browser adds itself don't count.

@word preflight, preflights :: An `OPTIONS` request the browser sends first, to ask whether the real one is allowed.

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

@why Why some requests are let through
HTML forms could send `GET` and `POST` to any origin long before `fetch`, with those same three content types. Servers already had to cope with them, so asking first would protect nothing. A `DELETE` or a JSON body might reach a server that never expected it from a stranger's page.
@end

## The whole conversation

A page at `app.shop.example` sends an order as JSON, with cookies, to `api.shop.example`. Cross-origin requests carry cookies only if you ask with `credentials: 'include'`, and then the server has to agree twice.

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
@end

A wildcard is a sign that stands for anything. With or without credentials, `*` in `Allow-Headers` never covers `Authorization`, the header that carries a sign-in **token**, a secret string.

@quiz The server's response has a header `X-Total-Count: 40` and allows your origin. Can your script read it?
+ Only if the server also lists it in `Access-Control-Expose-Headers` | Right. A script sees only a few basic headers, such as `Content-Type`, unless others are exposed.
- Yes, allowing the origin covers every header | It covers the body and the basic headers. The rest must be listed.
- No, custom headers can never be read across origins | They can, once the server exposes them.
@end

## The server's side

The fix for a CORS error is a change at the server being read, or a route through your own. A page can't grant itself access.

@anatomy js One header, set by the server
res.setHeader("Access-Control-Allow-Origin", "https://app.shop.example");
== part res.setHeader :: Add a header | `res` is the answer the server is writing.
== part "Access-Control-Allow-Origin" :: Which one | The permission to read.
== part "https://app.shop.example" :: Who | The exact origin of the page.
@end

In the next exercise you write that decision as a function. `Vary: Origin` tells **caches**, which keep copies of answers, not to hand one origin's answer to another.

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

In the code below, `app.use` runs a function for every request, `res.sendStatus(204)` answers with no body, and `next()` passes the request on.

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

## What CORS doesn't protect

Sooner or later someone suggests `mode: 'no-cors'`. It sends the request and hands you an **opaque** response: status 0, no headers you can see, no body.

@pic What no-cors gives you back
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="20" width="180" height="100" rx="12"/>
  <text x="100" y="55">your script</text>
  <text class="soft" x="100" y="90">status 0, no body</text>
  <rect class="box" x="270" y="20" width="180" height="100" rx="12"/>
  <text x="360" y="55">other server</text>
  <text class="soft" x="360" y="90">did get the request</text>
  <path d="M270 70h-80"/>
  <path class="solid" d="M202 62l-12 8 12 8z"/>
  <text class="soft" x="230" y="55">sealed</text>
</svg>
== alt
The other server receives the request and answers, but what reaches your script is sealed: status 0 and no body.
@end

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

CORS protects the person using the browser. Someone calling your API from their own program meets no browser, and can write any `Origin` they like. Your API still needs sign-in and permission checks.

@ask
? How do I find out why a request was blocked?
Read the console message, which names the missing or wrong header. Then check the network panel for the `OPTIONS` request and its status. A common cause is a server that demands sign-in on `OPTIONS`, which can't carry it.
? Why did it work before I added a header?
The header turned a simple request into a preflighted one, and the server doesn't answer `OPTIONS` properly.
? Do development servers have a way round this?
Many can **proxy**: the page calls `/api` on its own origin and the dev server passes it on. The browser then sees one origin, so set up production the same way or add CORS headers there.
? What's the difference between an origin and a site?
A site is wider: the scheme plus the part of the host you can buy, such as `shop.example`. `app.shop.example` and `api.shop.example` are two origins on one site. Cookie rules mostly go by site.
@end

@card What makes up an origin? :: Scheme, host and port.
@card Does a CORS error mean the request never reached the server? :: Not always. A simple request arrives and is handled, and only reading the answer is blocked. A failed preflight does stop the real request.
@card When does the browser send a preflight? :: When the method isn't GET, HEAD or POST, a header outside the safe list is set, or the content type isn't one a form can send.
@card With credentials, what must <code>Access-Control-Allow-Origin</code> be? :: The exact origin, never <code>*</code>, together with <code>Access-Control-Allow-Credentials: true</code>.
