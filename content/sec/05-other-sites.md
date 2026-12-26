---
title: When another site acts through your visitor
goal: Stop forged requests and hidden framing.
min: 20
v: 2
needs: sec/cookies, api/express
---
Ada is signed in to Toolshed. She opens a page on `other.example`, and it has a button that says "Show the photos". This is what's behind it.

```html
<form method="post" action="https://toolshed.example/account/email">
  <input type="hidden" name="email" value="someone@other.example">
  <button>Show the photos</button>
</form>
```

@flow She presses the button
== between other.example | Ada's browser | Toolshed
== steps
1 > 2 a page with a hidden form
2 . Ada presses the button
2 > 3 `POST /account/email`, with her cookie
3 . changes her email address
== note
Password reset mail now goes to a stranger.
@end

This is **cross-site request forgery**, or CSRF: another site makes the visitor's browser send a change, and her sign-in goes along.

@quiz How does Toolshed see this request?
- As coming from the other site's server, with no cookie | The request is sent by Ada's own browser, so her cookie goes by the usual rules.
+ As a request from Ada's browser, carrying her cookie | Right. A look at the cookie says it's Ada. It can't say she meant it.
- It never arrives, because the browser blocks other sites | Forms have always been able to send to anywhere.
@end

@word CSRF :: Cross-site request forgery: another site makes your visitor's browser send a change to your site, signed in as them.

## Three things a forgery needs

@pic All three, or no forgery
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="135" height="90" rx="10"/>
  <text x="77" y="54">browser signs</text>
  <text x="77" y="76">in by itself</text>
  <text x="154" y="72">+</text>
  <rect class="box" x="163" y="20" width="135" height="90" rx="10"/>
  <text x="230" y="54">request</text>
  <text x="230" y="76">changes data</text>
  <text x="307" y="72">+</text>
  <rect class="box" x="316" y="20" width="134" height="90" rx="10"/>
  <text x="383" y="54">other site can</text>
  <text x="383" y="76">write all of it</text>
  <path d="M230 116v24"/>
  <path class="solid" d="M223 138l7 10 7-10z"/>
  <text x="230" y="174">forged request</text>
</svg>
== alt
A forgery needs all three: the browser proves who the visitor is by itself, the request changes something, and another site can build the whole request.
@end

"By itself" usually means a cookie. "Write all of it" means every value in the request is known or guessable. Break any one and the forgery fails.

@quiz Ada is signed in with a cookie that has `SameSite=None`. Which of these can another site make her browser do? Choose all that apply.
+ `POST /loans/7/cancel` with no body | A form can send it, and nothing in it is secret. "It's only a `POST`" protects nothing.
+ `POST /account/email` with form fields | All three ingredients are there.
- `POST /account/password`, which needs the current password in the body | The other site doesn't know the password, so it can't build the request.
- `DELETE /loans/7`, where Toolshed sends no CORS headers | A `DELETE` needs a preflight, the preflight gets no permission, and the request is never sent.
- `GET /tools`, which lists the tools | It changes nothing, and the other page can't read the reply.
@end

### A GET must not change anything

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

@flow The browser says who asked
== between Some page | Browser | Toolshed
== steps
1 > 2 send this form to Toolshed
2 > 3 the form, plus `Sec-Fetch-Site: cross-site`
3 . refuses: not one of our pages
3 > 2 `403`
@end

Current browsers label each request to an `https` address with a header called `Sec-Fetch-Site`. Page scripts can't set or change it.

| Value | The request was caused by |
|---|---|
| `same-origin` | a page of yours, same origin |
| `same-site` | another origin on your site, such as a sibling subdomain |
| `cross-site` | some other site |
| `none` | the visitor directly, for example from a bookmark |

When the header is missing, as with an old browser or plain `http`, fall back to `Origin`. Browsers send it with `POST`, `PUT`, `PATCH` and `DELETE`.

The starter reads form fields with `express.urlencoded()`.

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

The second defence breaks the third ingredient. Your page receives a **CSRF token** and sends it back with each change. Another site can't read your replies, so it can't learn it.

@flow A token, there and back
== between Your page | Toolshed
== steps
1 > 2 `GET /token`
2 > 1 a token made for this session
1 > 2 `POST`, with the token in a header
2 . checks the token, then changes
@end

@word CSRF token, token :: A secret value your page sends with each change, which another site has no way to read.

### Signed, so nothing is stored

The server can keep a random token in each session and compare. To store nothing, it **signs** one with **HMAC**: a fingerprint only someone with a secret key can compute.

The token is a random part plus the HMAC of the session id and that part. A token from one session fails in every other.

A tempting shortcut is **naive double submit**: a random value in a cookie, and any request whose header matches is accepted. A sibling subdomain can plant a cookie for the whole site, and then chooses both halves.

`timingSafeEqual` compares two values in the same time wherever they differ.

| Code in the exercise | What it does |
|---|---|
| `sessionId(req)` | returns this request's session id, or `null` |
| `createHmac('sha256', secret).update(text).digest('hex')` | makes the HMAC of the text |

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

### Each layer in turn

A change that only accepts `application/json`, or needs a custom header, forces a preflight that your CORS settings refuse. `SameSite` is one more layer, never the only one.

@walk text The forged email form meets each layer
== step
| row Checks: SameSite=Lax | Sec-Fetch-Site | token
The form from the top of the page is sent from `other.example`.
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
- Nothing, CORS blocks other sites from calling the API | It blocks them from **reading**. A form `POST` arrives and runs.
+ A simple request such as a form `POST` is sent without asking, and the server acts on it | CORS guards replies and preflighted requests. Forgery only needs the request to arrive.
- CORS headers should be `*` to prevent CSRF | That loosens reading rules and defends nothing.
@end

Sign-in forms can be forged too: a stranger signs Ada's browser in to **their** account, and what she types lands there. Check them the same way. A script injected into your own page passes every CSRF defence, because it can read the token.

## Clicks on a page you can't see

Another site can also put your real page in a **frame**, a window inside its page, make it see-through and put its own button underneath.

@pic What she sees, and what she clicks
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="20" width="200" height="140" rx="10"/>
  <text class="soft" x="110" y="52">their page</text>
  <rect class="main" x="45" y="80" width="130" height="44" rx="8"/>
  <text x="110" y="108">Win a drill</text>
  <text x="110" y="192">what she sees</text>
  <rect class="box" x="250" y="20" width="200" height="140" rx="10"/>
  <text class="soft" x="350" y="52">their page</text>
  <rect class="dash" x="262" y="66" width="176" height="78" rx="8"/>
  <rect class="bad" x="285" y="80" width="130" height="44" rx="8"/>
  <text x="350" y="108">Delete</text>
  <text x="350" y="192">what gets the click</text>
</svg>
== alt
On the left, the button the visitor sees. On the right, an invisible frame holding Toolshed's Delete button lies over it and gets the click.
@end

This is **clickjacking**. The request comes from your own page, so the origin and token checks pass.

@word clickjacking :: Showing someone's page invisibly inside yours, so that a click meant for your button presses theirs.

The fix is to say who may frame you, with a **header**.

```http
Content-Security-Policy: frame-ancestors 'none'
X-Frame-Options: DENY
```

The second line is for old browsers. It must be a header: `frame-ancestors` is ignored inside `<meta>`. `default-src` has no say over framing.

A route can take a header off again with `res.removeHeader()`.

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

## Unit checkpoint

@pic Three questions, three fixes
<svg viewBox="0 0 460 170">
  <rect class="main" x="10" y="30" width="140" height="90" rx="10"/>
  <text x="80" y="66">who may</text>
  <text class="soft" x="80" y="92">read?</text>
  <rect class="main" x="160" y="30" width="140" height="90" rx="10"/>
  <text x="230" y="66">who may</text>
  <text class="soft" x="230" y="92">change?</text>
  <rect class="main" x="310" y="30" width="140" height="90" rx="10"/>
  <text x="380" y="66">who may</text>
  <text class="soft" x="380" y="92">frame?</text>
  <text x="80" y="150">CORS</text>
  <text x="230" y="150">CSRF</text>
  <text x="380" y="150">headers</text>
</svg>
== alt
Three separate questions: who may read, which CORS answers, who may change, which the CSRF check answers, and who may frame, which headers answer.
@end

One server, three holes from the last three lessons. No new ideas here. Its `signedIn(req)` says whether the request carries Ada's session.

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
