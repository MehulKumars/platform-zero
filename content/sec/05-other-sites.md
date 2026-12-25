---
title: When another site acts through your visitor
goal: Stop forged requests and hidden framing.
min: 30
---
Ada is signed in to Toolshed. She opens a page on `other.example`, and that page contains this form:

```html
<form method="post" action="https://toolshed.example/account/email">
  <input type="hidden" name="email" value="someone@other.example">
  <button>Show the photos</button>
</form>
```

She presses the button. Her browser sends the request **to Toolshed**, so it attaches the cookies that the rules of the last lesson allow. If Toolshed accepts it, password reset mail now goes to a stranger.

This is **cross-site request forgery**, or CSRF: another site makes the visitor's browser send a change, and the visitor's sign-in goes along.

@rule When a request can be forged
All three must be true:

1. The browser proves who the visitor is **by itself**, usually with a cookie.
2. The request **changes something**.
3. Another site can **build the whole request**: every value in it is known or guessable.

Break any one of the three and the forgery fails.
@end

@quiz Ada is signed in with a cookie that has `SameSite=None`. Which of these can another site make her browser do? Choose all that apply.
+ `POST /loans/7/cancel` with no body | A form can send it, and nothing in it is secret. "It's only a POST" protects nothing.
+ `POST /account/email` with form fields | All three ingredients are there.
- `POST /account/password`, which needs the current password in the body | The other site doesn't know the password, so it can't build the request.
- `DELETE /loans/7`, where Toolshed sends no CORS headers | A `DELETE` needs a preflight, the preflight gets no permission, and the request is never sent.
- `GET /tools`, which lists the tools | It changes nothing, and the other page can't read the reply.
@end

## A GET must not change anything

`SameSite=Lax` still sends the cookie when another site moves the tab to your address with a `GET`. A link is enough. So a `GET` should only read.

@spot js Which route can another site use with nothing but a link?
== code
app.get('/loans', listLoans);  ~~ Reading. A forged visit changes nothing.
app.get('/loans/:id/cancel', cancelLoan); //!!
app.post('/loans', createLoan);  ~~ This one needs a defence too, but a link can't send a POST.
app.delete('/loans/:id', deleteLoan);  ~~ Another origin would need a preflight first.
== why
Cancelling is a change hiding behind `GET`. Make it a `POST`, and then defend the `POST`.
@end

## Ask where the request came from

Current browsers label each request to an `https` address with `Sec-Fetch-Site`, and page scripts can't set or change it.

| Value | The request was caused by |
|---|---|
| `same-origin` | a page of yours, same origin |
| `same-site` | another origin on your site, such as a sibling subdomain |
| `cross-site` | some other site |
| `none` | the visitor directly, for example from a bookmark |

When the header is missing, as with an old browser or plain `http`, fall back to `Origin`. Browsers send it with `POST`, `PUT`, `PATCH` and `DELETE`.

@web api Refuse changes from elsewhere
Protect `POST /account/email`. When `Sec-Fetch-Site` is present, accept only `same-origin` or `none`. When it's absent, accept only an `Origin` that is exactly `https://toolshed.example`. Refuse everything else with `403`, including a request with neither header. Reading with `GET /account` stays open to links from anywhere.
== file server.js
import express from 'express';

const app = express();
app.use(express.urlencoded({ extended: false }));
let email = 'ada@post.example';

app.get('/account', (req, res) => res.json({ email }));

app.post('/account/email', (req, res) => {
  email = req.body.email;
  res.json({ email });
});

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();
app.use(express.urlencoded({ extended: false }));
let email = 'ada@post.example';

function fromOurPages(req) {
  const site = req.get('sec-fetch-site');
  if (site) return site === 'same-origin' || site === 'none';
  return req.get('origin') === 'https://toolshed.example';
}

app.get('/account', (req, res) => res.json({ email }));

app.post('/account/email', (req, res) => {
  if (!fromOurPages(req)) return res.status(403).json({ error: 'Refused' });
  email = req.body.email;
  res.json({ email });
});

app.listen(3000);
== wrong server.js | refusing only cross-site, which trusts every sibling subdomain
import express from 'express';

const app = express();
app.use(express.urlencoded({ extended: false }));
let email = 'ada@post.example';

app.get('/account', (req, res) => res.json({ email }));

app.post('/account/email', (req, res) => {
  const site = req.get('sec-fetch-site');
  const origin = req.get('origin');
  const ok = site ? site !== 'cross-site' : origin === 'https://toolshed.example';
  if (!ok) return res.status(403).end();
  email = req.body.email;
  res.json({ email });
});

app.listen(3000);
== wrong server.js | letting the request through when there is nothing to check
import express from 'express';

const app = express();
app.use(express.urlencoded({ extended: false }));
let email = 'ada@post.example';

app.get('/account', (req, res) => res.json({ email }));

app.post('/account/email', (req, res) => {
  const site = req.get('sec-fetch-site');
  const origin = req.get('origin');
  if (site && site !== 'same-origin' && site !== 'none') return res.status(403).end();
  if (origin && origin !== 'https://toolshed.example') return res.status(403).end();
  email = req.body.email;
  res.json({ email });
});

app.listen(3000);
== tests
const change = (headers) => api.post('/account/email', 'email=new%40post.example', { 'content-type': 'application/x-www-form-urlencoded', ...headers });
const current = async () => (await api.get('/account')).data.email;

test('your own page can change the address', async () => {
  expect((await change({ 'sec-fetch-site': 'same-origin', origin: 'https://toolshed.example' })).status).toBe(200);
  expect(await current()).toBe('new@post.example');
});
test('an older browser with the right Origin can too', async () => {
  expect((await change({ origin: 'https://toolshed.example' })).status).toBe(200);
});
test('other sites and sibling subdomains are refused, and nothing changes', async () => {
  expect((await change({ 'sec-fetch-site': 'cross-site', origin: 'https://other.example' })).status).toBe(403);
  expect((await change({ 'sec-fetch-site': 'same-site', origin: 'https://blog.toolshed.example' })).status).toBe(403);
  expect(await current()).toBe('ada@post.example');
});
test('without the first header, only the exact Origin passes', async () => {
  for (const origin of ['https://other.example', 'https://toolshed.example.other.example', 'null']) {
    expect((await change({ origin })).status, origin + ' should be refused').toBe(403);
  }
});
test('a request with neither header is refused', async () => {
  expect((await change({})).status).toBe(403);
});
test('a link from another site can still open the account page', async () => {
  expect((await api.get('/account', undefined, { 'sec-fetch-site': 'cross-site' })).status).toBe(200);
});
== hint
Write one function that returns `true` or `false`, and call it at the top of the `POST` route.
== hint
If `req.get('sec-fetch-site')` has a value, decide from it alone. Otherwise compare `req.get('origin')` with your origin using `===`.
== why
The check names what's allowed, so a missing or strange value fails closed. A program such as curl can send any header it likes, and that doesn't matter here: it has no access to Ada's cookie. CSRF is about what **her browser** can be made to send, and page scripts can't change the label her browser puts on it.
@end

## A value the other site can't know

The second defence breaks ingredient 3. Your own page receives a **CSRF token** and sends it back with each change. Another site can't read your replies, so it can't learn the token.

The server can store a random token in each session and compare. To store nothing, it can **sign** one with HMAC: a fingerprint of some text that only someone with a secret key can compute. The token is a random part plus the HMAC of the session id and that part. A token made for one session then fails for every other.

A tempting shortcut is to put a random value in a cookie and accept any request whose header matches it. That's **naive double submit**. A sibling subdomain can plant a cookie for the whole site, so someone who controls one chooses both halves.

@web api Tokens bound to the session
`GET /token` should answer `{ token }`, made of a random part, a dot, and the HMAC-SHA256 (in hex) of `sessionId + '.' + random`. `POST /account/email` accepts a change only with a valid token for **this** session in the `x-csrf-token` header. No session gets `401`, a bad token `403`.
== file server.js
import express from 'express';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { sessionId } from './session.js';

const SECRET = 'in-a-real-app-this-comes-from-the-environment';
const app = express();
app.use(express.json());

app.get('/token', (req, res) => {
  res.json({ token: 'todo' });
});

app.post('/account/email', (req, res) => {
  if (!sessionId(req)) return res.status(401).json({ error: 'Sign in first' });
  res.json({ email: req.body.email });
});

app.listen(3000);
== lock session.js
// Real session ids are long and random. These are short so you can read them.
const sessions = new Set(['s-ada', 's-mal']);

export function sessionId(req) {
  const found = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie ?? '');
  return found && sessions.has(found[1]) ? found[1] : null;
}
== solve server.js
import express from 'express';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { sessionId } from './session.js';

const SECRET = 'in-a-real-app-this-comes-from-the-environment';
const app = express();
app.use(express.json());

const sign = (sid, random) => createHmac('sha256', SECRET).update(sid + '.' + random).digest('hex');

function valid(sid, token) {
  const [random, mac] = String(token).split('.');
  if (!random || !mac) return false;
  const want = Buffer.from(sign(sid, random));
  const got = Buffer.from(mac);
  return got.length === want.length && timingSafeEqual(got, want);
}

app.get('/token', (req, res) => {
  const sid = sessionId(req);
  if (!sid) return res.status(401).json({ error: 'Sign in first' });
  const random = randomBytes(16).toString('hex');
  res.json({ token: random + '.' + sign(sid, random) });
});

app.post('/account/email', (req, res) => {
  const sid = sessionId(req);
  if (!sid) return res.status(401).json({ error: 'Sign in first' });
  if (!valid(sid, req.get('x-csrf-token'))) return res.status(403).json({ error: 'Refused' });
  res.json({ email: req.body.email });
});

app.listen(3000);
== wrong server.js | signing the random part alone, so anyone's token works for everyone
import express from 'express';
import { createHmac, randomBytes } from 'node:crypto';
import { sessionId } from './session.js';

const app = express();
app.use(express.json());
const sign = (random) => createHmac('sha256', 'secret').update(random).digest('hex');

app.get('/token', (req, res) => {
  const random = randomBytes(16).toString('hex');
  res.json({ token: random + '.' + sign(random) });
});

app.post('/account/email', (req, res) => {
  if (!sessionId(req)) return res.status(401).end();
  const [random, mac] = String(req.get('x-csrf-token')).split('.');
  if (!random || sign(random) !== mac) return res.status(403).end();
  res.json({ email: req.body.email });
});

app.listen(3000);
== wrong server.js | naive double submit, comparing a cookie with the header
import express from 'express';
import { randomBytes } from 'node:crypto';
import { sessionId } from './session.js';

const app = express();
app.use(express.json());

app.get('/token', (req, res) => {
  const token = randomBytes(16).toString('hex');
  res.cookie('csrf', token);
  res.json({ token });
});

app.post('/account/email', (req, res) => {
  if (!sessionId(req)) return res.status(401).end();
  const cookie = /csrf=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  if (!cookie || cookie !== req.get('x-csrf-token')) return res.status(403).end();
  res.json({ email: req.body.email });
});

app.listen(3000);
== tests
const tokenFor = async (sid) => (await api.get('/token', undefined, { cookie: 'sid=' + sid })).data.token;
const change = (cookie, token) => api.post('/account/email', { email: 'new@post.example' }, { cookie, ...(token === undefined ? {} : { 'x-csrf-token': token }) });

test('your own token lets you change the address', async () => {
  const token = await tokenFor('s-ada');
  expect((await change('sid=s-ada', token)).status).toBe(200);
});
test('no token, a made up one or an edited one is refused', async () => {
  const token = await tokenFor('s-ada');
  const edited = token.slice(0, -1) + (token.endsWith('0') ? '1' : '0');
  for (const bad of [undefined, 'abc', 'abc.def', edited]) {
    expect((await change('sid=s-ada', bad)).status).toBe(403);
  }
});
test('a token made for another session is refused', async () => {
  const theirs = await tokenFor('s-mal');
  const header = theirs;
  expect((await change('sid=s-ada', header)).status).toBe(403);
});
test('a value planted as both cookie and header is refused', async () => {
  expect((await change('sid=s-ada; csrf=planted', 'planted')).status).toBe(403);
});
test('nobody signed in gets 401', async () => {
  expect((await change('', 'abc.def')).status).toBe(401);
});
== hint
`createHmac('sha256', SECRET).update(text).digest('hex')` computes the fingerprint. Put it in a small `sign(sid, random)` function and use it in both routes.
== hint
To check, split the token at the dot, sign the random part again **with the session id from the cookie**, and compare.
== hint
`timingSafeEqual` throws when the lengths differ, so compare lengths first.
== why
The server recomputes instead of remembering. `timingSafeEqual` takes the same time wherever the first difference is, so response times don't reveal how much of a guess was right.
@end

## Two more layers

If a change only accepts `application/json`, or requires a custom header such as `x-csrf-token`, another origin needs a preflight, and your strict CORS settings refuse it. This works only while the server refuses requests that lack them and CORS stays strict.

`SameSite` is the last layer and an extra one. It trusts sibling subdomains, and a browser's default may not be what you assume.

@walk text The forged email form meets each layer
== step
| row Checks: SameSite=Lax | Sec-Fetch-Site | token
The form from the top of the page posts from `other.example`.
== step
| cookie = not sent
`Lax` withholds the cookie from a cross-site `POST`, so Toolshed sees a stranger.
== step
| ask: The same form, now on blog.toolshed.example. Does Lax stop it? :: no, it's the same site | yes, it's another origin | yes, POST is never allowed
| cookie = sent
A sibling subdomain is the same site. This layer does nothing.
== step
| Sec-Fetch-Site = same-site, refused
The header check asks for `same-origin`, so it still refuses.
== step
| token = missing, refused
And if the header check had a bug, the form has no token and the blog can't read one.
@end

@quiz A teammate says: "We don't need CSRF defences. We have no CORS headers, so other sites are blocked." What's wrong?
- Nothing, CORS blocks other sites from calling the API | It blocks them from **reading**. A form post arrives and runs.
+ A simple request such as a form post is sent without asking, and the server acts on it | CORS guards replies and preflighted requests. Forgery only needs the request to arrive.
- CORS headers should be `*` to prevent CSRF | That loosens reading rules and defends nothing.
@end

Sign-in forms can be forged too. A stranger signs Ada's browser in to **their** account, and what she then types, such as her address, lands there. Give the sign-in request the same checks. And know the limit of all of this: a script injected into your own page is same-origin and can read tokens, so it walks past every CSRF defence.

## Clicks on a page you can't see

Another site can also put your real page in a **frame**, a window inside its own page, make it transparent, and place its own button underneath. The visitor thinks they're pressing that button and presses yours. This is **clickjacking**, and the request comes from your own page, so the header and token checks pass.

The fix is to say who may frame you, with the header `Content-Security-Policy: frame-ancestors 'none'`, or a list of allowed origins. Add `X-Frame-Options: DENY` for old browsers. It has to be a header, because `frame-ancestors` is ignored in a `<meta>` tag.

@web api Refuse frames, with one exception
No other page may frame Toolshed, and that goes for every reply, unknown addresses included. The one exception is `/widget/tools`, which `https://library.example` shows in a frame on its site. Old browsers can't express that exception with `X-Frame-Options`, so leave that header off the widget.
== file server.js
import express from 'express';

const app = express();

app.get('/account', (req, res) => res.send('<button>Delete my account</button>'));
app.get('/widget/tools', (req, res) => res.send('<p>12 tools free today</p>'));

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();

app.use((req, res, next) => {
  res.set('Content-Security-Policy', "frame-ancestors 'none'");
  res.set('X-Frame-Options', 'DENY');
  next();
});

app.get('/account', (req, res) => res.send('<button>Delete my account</button>'));

app.get('/widget/tools', (req, res) => {
  res.set('Content-Security-Policy', 'frame-ancestors https://library.example');
  res.removeHeader('X-Frame-Options');
  res.send('<p>12 tools free today</p>');
});

app.use((req, res) => res.status(404).send('Not found'));

app.listen(3000);
== wrong server.js | leaving unknown addresses to Express, whose own 404 page replaces your policy
import express from 'express';

const app = express();

app.use((req, res, next) => {
  res.set('Content-Security-Policy', "frame-ancestors 'none'");
  res.set('X-Frame-Options', 'DENY');
  next();
});

app.get('/account', (req, res) => res.send('<button>Delete my account</button>'));
app.get('/widget/tools', (req, res) => {
  res.set('Content-Security-Policy', 'frame-ancestors https://library.example');
  res.removeHeader('X-Frame-Options');
  res.send('<p>12 tools free today</p>');
});

app.listen(3000);
== wrong server.js | using default-src, which does not cover framing
import express from 'express';

const app = express();

app.use((req, res, next) => {
  res.set('Content-Security-Policy', "default-src 'none'");
  res.set('X-Frame-Options', 'DENY');
  next();
});

app.get('/account', (req, res) => res.send('<button>Delete my account</button>'));
app.get('/widget/tools', (req, res) => {
  res.set('Content-Security-Policy', 'frame-ancestors https://library.example');
  res.removeHeader('X-Frame-Options');
  res.send('<p>12 tools free today</p>');
});
app.use((req, res) => res.status(404).send('Not found'));

app.listen(3000);
== tests
test('pages, and unknown addresses, refuse all frames', async () => {
  for (const path of ['/account', '/nothing-here']) {
    const r = await api.get(path);
    expect(r.headers['content-security-policy'] ?? '', path).toContain("frame-ancestors 'none'");
    expect(r.headers['x-frame-options'], path).toBe('DENY');
  }
});
test('the library may frame the widget, and only the library', async () => {
  const r = await api.get('/widget/tools');
  expect(r.status).toBe(200);
  expect(r.headers['content-security-policy']).toMatch(/frame-ancestors https:\/\/library\.example\/?\s*(;|$)/);
});
test('the widget has no X-Frame-Options to block it', async () => {
  expect((await api.get('/widget/tools')).headers['x-frame-options']).toBeUndefined();
});
== hint
Set both headers in a middleware placed before the routes. A route can then change them with `res.set` and `res.removeHeader`.
== hint
For an unknown address Express writes its own page with its own `Content-Security-Policy`. Add your own `app.use` at the end that answers `404`.
== why
Start closed and open the one door you need. `default-src` has no say over framing, so a strict looking policy without `frame-ancestors` can still be framed by anyone.
@end

@web api Unit checkpoint: three holes in one server
This server has three separate problems from this unit. Fix all three. Only `https://kiosk.toolshed.example` may read replies from another origin, with cookies. Returning a loan becomes a `POST` that only Toolshed's own pages can make: `Sec-Fetch-Site: same-origin`, or, when that header is absent, the `Origin` `https://toolshed.example`. No page may frame any reply to the routes below.
== file server.js
import express from 'express';
import { loans, signedIn } from './data.js';

const app = express();

app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Access-Control-Allow-Credentials', 'true');
  }
  next();
});

app.get('/loans', (req, res) => {
  if (!signedIn(req)) return res.status(401).json({ error: 'Sign in first' });
  res.json(loans);
});

app.get('/loans/:id/return', (req, res) => {
  if (!signedIn(req)) return res.status(401).json({ error: 'Sign in first' });
  const loan = loans.find((l) => l.id === Number(req.params.id));
  if (!loan) return res.status(404).json({ error: 'No such loan' });
  loan.returned = true;
  res.json(loan);
});

app.listen(3000);
== lock data.js
export const loans = [{ id: 7, tool: 'Drill', returned: false }];
export const signedIn = (req) => /(^|;\s*)sid=s-ada(;|$)/.test(req.headers.cookie ?? '');
== solve server.js
import express from 'express';
import { loans, signedIn } from './data.js';

const app = express();

app.use((req, res, next) => {
  res.set('Content-Security-Policy', "frame-ancestors 'none'");
  res.set('X-Frame-Options', 'DENY');
  res.vary('Origin');
  if (req.get('origin') === 'https://kiosk.toolshed.example') {
    res.set('Access-Control-Allow-Origin', 'https://kiosk.toolshed.example');
    res.set('Access-Control-Allow-Credentials', 'true');
  }
  next();
});

function fromOurPages(req) {
  const site = req.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  return req.get('origin') === 'https://toolshed.example';
}

app.get('/loans', (req, res) => {
  if (!signedIn(req)) return res.status(401).json({ error: 'Sign in first' });
  res.json(loans);
});

app.post('/loans/:id/return', (req, res) => {
  if (!signedIn(req)) return res.status(401).json({ error: 'Sign in first' });
  if (!fromOurPages(req)) return res.status(403).json({ error: 'Refused' });
  const loan = loans.find((l) => l.id === Number(req.params.id));
  if (!loan) return res.status(404).json({ error: 'No such loan' });
  loan.returned = true;
  res.json(loan);
});

app.listen(3000);
== wrong server.js | changing GET to POST and believing that is enough
import express from 'express';
import { loans, signedIn } from './data.js';

const app = express();

app.use((req, res, next) => {
  res.set('Content-Security-Policy', "frame-ancestors 'none'");
  if (req.get('origin') === 'https://kiosk.toolshed.example') {
    res.set('Access-Control-Allow-Origin', 'https://kiosk.toolshed.example');
    res.set('Access-Control-Allow-Credentials', 'true');
  }
  next();
});

app.get('/loans', (req, res) => (signedIn(req) ? res.json(loans) : res.status(401).end()));

app.post('/loans/:id/return', (req, res) => {
  if (!signedIn(req)) return res.status(401).end();
  loans[0].returned = true;
  res.json(loans[0]);
});

app.listen(3000);
== wrong server.js | trusting the kiosk to make changes because it may read
import express from 'express';
import { loans, signedIn } from './data.js';

const app = express();
const OURS = ['https://toolshed.example', 'https://kiosk.toolshed.example'];

app.use((req, res, next) => {
  res.set('Content-Security-Policy', "frame-ancestors 'none'");
  if (req.get('origin') === 'https://kiosk.toolshed.example') {
    res.set('Access-Control-Allow-Origin', 'https://kiosk.toolshed.example');
    res.set('Access-Control-Allow-Credentials', 'true');
  }
  next();
});

app.get('/loans', (req, res) => (signedIn(req) ? res.json(loans) : res.status(401).end()));

app.post('/loans/:id/return', (req, res) => {
  if (!signedIn(req)) return res.status(401).end();
  if (req.get('sec-fetch-site') === 'cross-site' || !OURS.includes(req.get('origin'))) return res.status(403).end();
  loans[0].returned = true;
  res.json(loans[0]);
});

app.listen(3000);
== tests
const ada = { cookie: 'sid=s-ada' };
const KIOSK = 'https://kiosk.toolshed.example';
const OWN = { ...ada, 'sec-fetch-site': 'same-origin', origin: 'https://toolshed.example' };
const giveBack = (headers) => api.post('/loans/7/return', undefined, headers);
const returned = () => load('data.js').loans[0].returned;

test('your own page can return a loan', async () => {
  expect((await giveBack(OWN)).status).toBe(200);
  expect(returned()).toBe(true);
});
test('visiting an address no longer returns anything', async () => {
  await api.get('/loans/7/return', undefined, ada);
  expect(returned()).toBe(false);
});
test('posts from other sites and from the kiosk are refused', async () => {
  expect((await giveBack({ ...ada, 'sec-fetch-site': 'cross-site', origin: 'https://other.example' })).status).toBe(403);
  expect((await giveBack({ ...ada, 'sec-fetch-site': 'same-site', origin: KIOSK })).status).toBe(403);
  expect((await giveBack({ ...ada, origin: KIOSK })).status).toBe(403);
  expect((await giveBack(ada)).status).toBe(403);
  expect(returned()).toBe(false);
});
test('the kiosk can read the loans', async () => {
  const r = await api.get('/loans', undefined, { ...ada, origin: KIOSK });
  expect(r.headers['access-control-allow-origin']).toBe(KIOSK);
  expect(r.headers['access-control-allow-credentials']).toBe('true');
  expect(r.data).toHaveLength(1);
});
test('no other origin can read them', async () => {
  for (const origin of ['https://other.example', 'https://blog.toolshed.example']) {
    const r = await api.get('/loans', undefined, { ...ada, origin });
    expect(r.headers['access-control-allow-origin'], origin).toBeUndefined();
  }
});
test('the replies refuse to be framed', async () => {
  for (const r of [await api.get('/loans', undefined, ada), await giveBack(OWN)]) {
    expect(r.headers['content-security-policy'] ?? '').toContain("frame-ancestors 'none'");
  }
});
== hint
List the three: who may read, what a `GET` does, and who may frame. Fix them one at a time.
== hint
Compare the `Origin` with the kiosk's exactly before setting any CORS header. The return route needs `app.post` and its own check of where the request came from.
== hint
Who may read and who may change are two different lists.
== why
Each fix answers a different question, and none replaces another. Letting the kiosk read says nothing about letting it change things.
@end

@ask
? My API takes a token in an `Authorization` header, not a cookie. Do I need this?
Usually not for CSRF. The browser doesn't add a token from your script by itself (it does for Basic sign-in), so ingredient 1 is missing. It returns as soon as you accept a cookie as well.
? My framework has CSRF protection. Should I still write my own?
No. Turn on the framework's and check which routes it covers. Knowing the layers tells you what it does and what to look for in a review.
@end

@card What three things make a request forgeable? :: Automatic sign-in such as a cookie, a change of state, and a request another site can build completely.
@card Why is naive double submit weak? :: Someone who can plant a cookie, such as a sibling subdomain, sets both values. The token must be signed and bound to the session.
@card How do you stop other sites framing your page? :: Send Content-Security-Policy: frame-ancestors as a header, with X-Frame-Options for old browsers.
