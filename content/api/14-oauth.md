---
title: OAuth and OpenID Connect
goal: Write the sign-in-with-a-provider sequence and check every value in it.
min: 20
v: 2
needs: api/passwords-tokens, api/sessions
---
You use a meal planner, and it wants to put dinners into your online calendar. The calendar is another company's service, with your password and your whole life in it.

@quiz A meal planner wants to put dinners into your online calendar. Which way of letting it in can you live with?
- You give the meal planner your calendar password | It can now read your mail, change the password and keep doing so after you stop using it. You can't take back one permission.
+ The calendar service asks you, then gives the planner a limited pass of its own | Right. It can do the one thing you agreed to, and you can cancel it without changing your password.
- The meal planner promises to use the password only for the calendar | A promise isn't enforced by anything, and a breach at the planner leaks your password.

@end

The limited pass is what **OAuth** provides (version 2.0 today). It's a standard for letting one app act for you at another service without ever seeing your password there.

@pic The password goes to one place only
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="20" width="120" height="56" rx="10"/>
  <text x="70" y="54">you</text>
  <rect class="main" x="310" y="20" width="140" height="56" rx="10"/>
  <text x="380" y="54">calendar co.</text>
  <rect class="box" x="160" y="140" width="140" height="56" rx="10"/>
  <text x="230" y="174">meal planner</text>
  <path d="M130 48h168"/>
  <path class="solid" d="M298 40l12 8-12 8z"/>
  <text class="soft" x="220" y="38">password</text>
  <path d="M360 76l-60 60"/>
  <path class="solid" d="M300 123v13h13z"/>
  <text class="soft" x="390" y="120">limited pass</text>
  <path class="dash" d="M80 76l80 64"/>
  <text class="soft" x="60" y="130">no password</text>
</svg>
== alt
Your password goes only to the calendar company. The meal planner gets a limited pass from the calendar company, and no password from you.
@end

### Four parties

OAuth has names for everyone in that picture. The **user** is you. The calendar company has two jobs, so it appears twice.

| Name | Who it is here | What it holds |
|---|---|---|
| client | the meal planner's server | its own **client secret** |
| **authorization** server | the calendar company's sign-in | your password |
| **resource server** | the calendar's data | your events |

@word ~client, clients, OAuth client :: In OAuth, the app that wants access to your data somewhere else, such as a meal planner asking for your calendar.
@word authorization server :: The server where you sign in and agree, and which then hands out tokens to the app.
@word access token, access tokens :: A limited pass an app sends to the service that holds your data.
@word ~scope, scopes :: A word naming one permission an app asks for, such as `calendar.write`.

The client asks for **scopes**, you agree at the authorization server, and it hands the client an **access token**. The resource server reads the token and decides what it allows.

### Saying who you are

OAuth says what an app may do. It doesn't tell the app who you are. **OpenID Connect** (OIDC) adds that: ask for the scope `openid` and you also get an **ID token**, a signed JWT that says who signed in.

@word ID token, ID tokens :: A signed token from the sign-in provider that tells your app who just signed in.

"Sign in with ..." buttons are OpenID Connect. The company you sign in with is called the **provider**.

## The code takes the long way round

The browser is a poor place to hand over tokens: addresses end up in history and logs. So the browser only carries a **code**, a short-lived one-time ticket. Your server swaps it for tokens in a direct call.

@flow Sign in with a provider
== between Browser | Planner server | Provider
== steps
1 > 2 I want to sign in
2 > 1 go to the provider (a redirect)
1 > 3 the user signs in there and agrees
3 > 1 go back to the planner, with `code`
1 > 2 here's the `code`
2 > 3 swap: `code` + client secret
3 > 2 access token and ID token
== note
The last two arrows never touch the browser.
@end

Two older shortcuts are gone from current advice (the standard called RFC 9700). The **implicit** flow put the access token in the redirect address. The **password grant** had the app collect your password. Use neither.

### Three values made first

Before sending the user away, your server makes three random values and remembers them for this browser.

| Value | What it's for |
|---|---|
| `state` | proves the reply belongs to a login **this browser** started |
| `nonce` | comes back inside the ID token, so an old token can't be replayed |
| `code_verifier` | 43 to 128 characters. Proves that whoever swaps the code is whoever started |

The last one is **PKCE** (say "pixie"). You send only a **challenge**, a hash of the verifier, and keep the verifier until the swap.

@word PKCE :: A check that only whoever started a login can finish it: send a hash of a secret first, and the secret itself later.

@pic The secret stays home until the end
<svg viewBox="0 0 460 190">
  <rect class="main" x="10" y="24" width="170" height="56" rx="10"/>
  <text class="code" x="95" y="58">verifier</text>
  <path d="M180 52h88"/>
  <path class="solid" d="M268 44l12 8-12 8z"/>
  <text class="soft" x="228" y="40">SHA-256</text>
  <rect class="box" x="280" y="24" width="170" height="56" rx="10"/>
  <text class="code" x="365" y="58">challenge</text>
  <text class="soft" x="95" y="112">stays on your server</text>
  <text class="soft" x="365" y="112">goes first, in the open</text>
  <rect class="mark" x="60" y="134" width="340" height="44" rx="10"/>
  <text x="230" y="161">provider: does hash(verifier) match?</text>
</svg>
== alt
The verifier is hashed into the challenge. The challenge is sent at the start in the open. The verifier is sent only at the swap, and the provider checks that its hash matches.
@end

In the browser you can hash with `crypto.subtle.digest`, which gives bytes. `new TextEncoder().encode(text)` turns your text into bytes first, and `btoa` turns bytes, written as characters by `String.fromCharCode`, into base64. `.replaceAll` swaps every copy of a character for another. `new Uint8Array(...)` lets you read the hash byte by byte.

@fill js Make the PKCE challenge for this verifier, the example from the standard
== code
const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
const bytes = new TextEncoder().encode(verifier);
const digest = await crypto.subtle.digest([['SHA-256'||"SHA-256"]], bytes);
const challenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
  .replaceAll('+', [['-'||"-"]])
  .replaceAll('/', [['_'||"_"]])
  .replaceAll('=', [[''||""]]);
console.log(challenge);
== output
E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
== why
The hash is written as base64url: `+` becomes `-`, `/` becomes `_`, and the `=` signs at the end are dropped, so it can travel in an address. The provider will hash the verifier you send later and compare.
@end

The redirect that sends the user away carries all of it in the address.

@anatomy http The first redirect, shortened
https://id.example.com/authorize?response_type=code&client_id=planner&scope=openid&state=s81&code_challenge=E9Me
== part response_type=code :: A code, please | Not tokens.
== part client_id=planner :: Which app | Public. The provider also checks your registered `redirect_uri`.
== part scope=openid :: Permissions | `openid` asks for an ID token too.
== part state=s81 :: This browser | Comes back unchanged.
== part code_challenge=E9Me :: Hash | Of the verifier. A real one is 43 characters.
@end

### What a stolen code is worth

@walk http Every address, and what a stolen code is worth
== step
| row Browser goes to: https://id.example.com/authorize?response_type=code&client_id=planner
| row ...also: &redirect_uri=https://planner.example/callback&scope=openid&state=s81&nonce=n07
| row ...also: &code_challenge=E9Me...&code_challenge_method=S256
Everything here is visible to the browser, and that's fine. The challenge is a hash, so it doesn't reveal the verifier.
== step
| row Provider redirects to: https://planner.example/callback?code=c55&state=s81
The user has signed in and agreed. The code now travels through the browser, where it can leak into a log or an extension.
== step
| row Thief sends to /token: code=c55, verifier=guess
| row Provider: refused
The thief has the code and not the verifier. The provider hashes the guess, it doesn't match `E9Me...`, and no token comes out.
== step
| ask: The thief starts their own login at the planner and pastes c55 into their own callback. What stops it? :: the planner sends the thief's verifier, which doesn't match | the code has the user's password in it | nothing, the planner has the client secret
| row Planner sends to /token: code=c55, verifier of the thief's login
| row Provider: refused
The planner does know the client secret, but it sends the verifier belonging to **this** browser's login. The code was made for the user's challenge, so the two don't fit.
== step
| row Planner sends to /token: code=c55, verifier of the user's login, client secret
| row Provider: access token, ID token
The honest swap happens server to server over HTTPS. The code is now used up, and a second attempt fails.
@end

## Build the login

First put the whole thing in order.

@order js Put the login in order, as a program that prints each step
== lines
console.log("make state, nonce and verifier");
console.log("redirect the browser with the challenge");
console.log("user signs in at the provider");
console.log("browser returns with code and state");
console.log("compare state");
console.log("swap code and verifier for tokens");
console.log("check the ID token");
console.log("start your own session");
== extra
console.log("collect the user's provider password");
console.log("send the access token in the redirect address");
== output
make state, nonce and verifier
redirect the browser with the challenge
user signs in at the provider
browser returns with code and state
compare state
swap code and verifier for tokens
check the ID token
start your own session
== why
Each value must exist before it's sent, and `state` is checked before the code is used for anything. Your app never handles the provider password.
@end

In the build, `GET /login` redirects and `GET /callback` finishes. `URLSearchParams` writes the `?name=value&...` part of an address, `new URL` holds the address, and a `Map` remembers what you made for each browser.

The fake provider's `provider.token({...})` is the swap. `checkIdToken(token, nonce)` is written for you. To send the browser away, Express has `res.redirect(address)`.

@web api Start and finish a login safely
`GET /login` must send all of step 2 and remember the three values **for this browser only**, using a cookie named `login`. `GET /callback` accepts a reply once, only from the browser that started it, and only with the right `state`. Then it swaps the code, checks the ID token with `checkIdToken(token, nonce)` and sets a session. Any failure is `400`. The fake provider is in `provider.js`.
== file server.js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { provider } from './provider.js';
import { checkIdToken } from './idtoken.js';
import { readCookie } from './cookies.js';

const app = express();
const sessions = new Map();
const random = () => randomBytes(32).toString('base64url');

app.get('/login', (req, res) => {
  const url = new URL(provider.authorizeEndpoint);
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: provider.clientId,
    redirect_uri: provider.redirectUri,
    scope: 'openid',
  });
  res.redirect(url.href);
});

app.get('/callback', (req, res) => {
  const tokens = provider.token({
    grant_type: 'authorization_code',
    code: req.query.code,
    redirect_uri: provider.redirectUri,
    client_id: provider.clientId,
    client_secret: provider.clientSecret,
  });
  if (!tokens.id_token) return res.status(400).json({ error: 'Login failed' });
  const id = random();
  sessions.set(id, JSON.parse(Buffer.from(tokens.id_token.split('.')[1], 'base64url')));
  res.cookie('sid', id, { httpOnly: true, secure: true, sameSite: 'lax' });
  res.redirect('/me');
});

app.get('/me', (req, res) => {
  const claims = sessions.get(readCookie(req, 'sid'));
  if (!claims) return res.status(401).json({ error: 'Log in first' });
  res.json({ sub: claims.sub });
});

app.listen(3000);
== lock provider.js
// A pretend identity provider. A real one is another company's server.
import { createHash, createHmac, randomBytes } from 'node:crypto';

const codes = new Map();
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

export const provider = {
  issuer: 'https://id.example.com',
  authorizeEndpoint: 'https://id.example.com/authorize',
  clientId: 'planner',
  clientSecret: 'kept-in-the-environment',
  redirectUri: 'http://localhost:3000/callback',
  tokenRequests: 0,

  // The user signs in and agrees. Returns the address the browser is sent back to.
  approve(address, { sub = 'u-42', nonce } = {}) {
    const q = new URL(address).searchParams;
    for (const name of ['response_type', 'client_id', 'redirect_uri', 'scope', 'state', 'nonce', 'code_challenge']) {
      if (!q.get(name)) throw new Error('The provider refused the request: ' + name + ' is missing');
    }
    if (q.get('code_challenge_method') !== 'S256') throw new Error('The provider refused: use S256');
    const code = randomBytes(16).toString('hex');
    codes.set(code, { challenge: q.get('code_challenge'), nonce: nonce ?? q.get('nonce'), sub });
    return '/callback?' + new URLSearchParams({ code, state: q.get('state') });
  },

  // The token endpoint.
  token(body) {
    provider.tokenRequests++;
    const saved = codes.get(body.code);
    codes.delete(body.code);
    const challenge = createHash('sha256').update(String(body.code_verifier)).digest('base64url');
    if (!saved || body.grant_type !== 'authorization_code' || body.client_secret !== provider.clientSecret
      || body.redirect_uri !== provider.redirectUri || saved.challenge !== challenge) {
      return { error: 'invalid_grant' };
    }
    const claims = { iss: provider.issuer, sub: saved.sub, aud: provider.clientId, nonce: saved.nonce, exp: Math.floor(Date.now() / 1000) + 300 };
    const text = encode({ alg: 'HS256' }) + '.' + encode(claims);
    const signature = createHmac('sha256', provider.clientSecret).update(text).digest('base64url');
    return { access_token: randomBytes(16).toString('hex'), token_type: 'Bearer', id_token: text + '.' + signature };
  },
};
== lock idtoken.js
import { createHmac } from 'node:crypto';
import { provider } from './provider.js';

// Returns the claims, or null. You write checks like these in the next exercise.
export function checkIdToken(token, nonce) {
  const [head, body, signature] = String(token).split('.');
  if (signature !== createHmac('sha256', provider.clientSecret).update(head + '.' + body).digest('base64url')) return null;
  const c = JSON.parse(Buffer.from(body, 'base64url').toString());
  const ok = c.iss === provider.issuer && c.aud === provider.clientId && c.exp * 1000 > Date.now() && nonce && c.nonce === nonce;
  return ok ? c : null;
}
== lock cookies.js
export function readCookie(req, name) {
  const pairs = (req.headers.cookie ?? '').split(';').map((pair) => pair.trim());
  return pairs.find((pair) => pair.startsWith(name + '='))?.slice(name.length + 1);
}
== solve server.js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { provider } from './provider.js';
import { checkIdToken } from './idtoken.js';
import { readCookie } from './cookies.js';

const app = express();
const sessions = new Map();
const pending = new Map();
const random = () => randomBytes(32).toString('base64url');
const cookie = { httpOnly: true, secure: true, sameSite: 'lax' };

app.get('/login', (req, res) => {
  const id = random();
  const login = { state: random(), nonce: random(), verifier: random() };
  pending.set(id, login);
  res.cookie('login', id, { ...cookie, maxAge: 10 * 60 * 1000 });
  const url = new URL(provider.authorizeEndpoint);
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: provider.clientId,
    redirect_uri: provider.redirectUri,
    scope: 'openid',
    state: login.state,
    nonce: login.nonce,
    code_challenge: createHash('sha256').update(login.verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  res.redirect(url.href);
});

app.get('/callback', (req, res) => {
  const key = readCookie(req, 'login');
  const login = pending.get(key);
  pending.delete(key);
  if (!login || req.query.state !== login.state) return res.status(400).json({ error: 'Login failed' });
  const tokens = provider.token({
    grant_type: 'authorization_code',
    code: req.query.code,
    redirect_uri: provider.redirectUri,
    client_id: provider.clientId,
    client_secret: provider.clientSecret,
    code_verifier: login.verifier,
  });
  const claims = tokens.id_token && checkIdToken(tokens.id_token, login.nonce);
  if (!claims) return res.status(400).json({ error: 'Login failed' });
  const id = random();
  sessions.set(id, claims);
  res.clearCookie('login', cookie);
  res.cookie('sid', id, cookie);
  res.redirect('/me');
});

app.get('/me', (req, res) => {
  const claims = sessions.get(readCookie(req, 'sid'));
  if (!claims) return res.status(401).json({ error: 'Log in first' });
  res.json({ sub: claims.sub });
});

app.listen(3000);
== wrong server.js | remembering the values on the server but not which browser they belong to
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { provider } from './provider.js';
import { checkIdToken } from './idtoken.js';
import { readCookie } from './cookies.js';

const app = express();
const sessions = new Map();
const pending = new Map();
const issued = new Map();
const random = () => randomBytes(32).toString('base64url');
const cookie = { httpOnly: true, secure: true, sameSite: 'lax' };

app.get('/login', (req, res) => {
  const id = random();
  const login = { state: random(), nonce: random(), verifier: random() };
  issued.set(login.state, login);
  const url = new URL(provider.authorizeEndpoint);
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: provider.clientId,
    redirect_uri: provider.redirectUri,
    scope: 'openid',
    state: login.state,
    nonce: login.nonce,
    code_challenge: createHash('sha256').update(login.verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  res.redirect(url.href);
});

app.get('/callback', (req, res) => {
  const login = issued.get(req.query.state);
  issued.delete(req.query.state);
  if (!login) return res.status(400).json({ error: 'Login failed' });
  const tokens = provider.token({
    grant_type: 'authorization_code',
    code: req.query.code,
    redirect_uri: provider.redirectUri,
    client_id: provider.clientId,
    client_secret: provider.clientSecret,
    code_verifier: login.verifier,
  });
  const claims = tokens.id_token && checkIdToken(tokens.id_token, login.nonce);
  if (!claims) return res.status(400).json({ error: 'Login failed' });
  const id = random();
  sessions.set(id, claims);
  res.clearCookie('login', cookie);
  res.cookie('sid', id, cookie);
  res.redirect('/me');
});

app.get('/me', (req, res) => {
  const claims = sessions.get(readCookie(req, 'sid'));
  if (!claims) return res.status(401).json({ error: 'Log in first' });
  res.json({ sub: claims.sub });
});

app.listen(3000);
== wrong server.js | keeping the values after use, so a reply can be sent again
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { provider } from './provider.js';
import { checkIdToken } from './idtoken.js';
import { readCookie } from './cookies.js';

const app = express();
const sessions = new Map();
const pending = new Map();
const random = () => randomBytes(32).toString('base64url');
const cookie = { httpOnly: true, secure: true, sameSite: 'lax' };

app.get('/login', (req, res) => {
  const id = random();
  const login = { state: random(), nonce: random(), verifier: random() };
  pending.set(id, login);
  res.cookie('login', id, { ...cookie, maxAge: 10 * 60 * 1000 });
  const url = new URL(provider.authorizeEndpoint);
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: provider.clientId,
    redirect_uri: provider.redirectUri,
    scope: 'openid',
    state: login.state,
    nonce: login.nonce,
    code_challenge: createHash('sha256').update(login.verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  res.redirect(url.href);
});

app.get('/callback', (req, res) => {
  const key = readCookie(req, 'login');
  const login = pending.get(key);
  if (!login || req.query.state !== login.state) return res.status(400).json({ error: 'Login failed' });
  const tokens = provider.token({
    grant_type: 'authorization_code',
    code: req.query.code,
    redirect_uri: provider.redirectUri,
    client_id: provider.clientId,
    client_secret: provider.clientSecret,
    code_verifier: login.verifier,
  });
  const claims = tokens.id_token && checkIdToken(tokens.id_token, login.nonce);
  if (!claims) return res.status(400).json({ error: 'Login failed' });
  const id = random();
  sessions.set(id, claims);
  res.clearCookie('login', cookie);
  res.cookie('sid', id, cookie);
  res.redirect('/me');
});

app.get('/me', (req, res) => {
  const claims = sessions.get(readCookie(req, 'sid'));
  if (!claims) return res.status(401).json({ error: 'Log in first' });
  res.json({ sub: claims.sub });
});

app.listen(3000);
== tests
const begin = async () => (await api.get('/login')).headers.location;
const provider = () => load('provider.js').provider;

test('the redirect carries everything, and no secret', async () => {
  const url = new URL(await begin());
  const q = url.searchParams;
  expect(url.origin).toBe('https://id.example.com');
  expect(q.get('response_type')).toBe('code');
  expect(q.get('scope')).toContain('openid');
  expect(q.get('code_challenge_method')).toBe('S256');
  expect(q.get('code_challenge')).toHaveLength(43);
  expect(String(q.get('state')).length).toBeGreaterThanOrEqual(20);
  expect(String(q.get('nonce')).length).toBeGreaterThanOrEqual(20);
  expect(q.get('client_secret')).toBeNull();
  expect(q.get('code_verifier')).toBeNull();
});
test('every login has new values', async () => {
  const a = new URL(await begin()).searchParams;
  const b = new URL(await begin()).searchParams;
  for (const name of ['state', 'nonce', 'code_challenge']) expect(a.get(name)).not.toBe(b.get(name));
});
test('an honest login ends signed in', async () => {
  const back = provider().approve(await begin());
  expect((await api.get(back)).status).toBeLessThan(400);
  expect((await api.get('/me')).data.sub).toBe('u-42');
});
test('a wrong state is refused before the code is used', async () => {
  const back = provider().approve(await begin());
  expect((await api.get(back.replace(/state=[^&]+/, 'state=forged'))).status).toBe(400);
  expect(provider().tokenRequests).toBe(0);
});
test('a reply to a login this browser did not start is refused', async () => {
  const someoneElses = provider().approve(await begin(), { sub: 'attacker' });
  await begin();
  expect((await api.get(someoneElses)).status).toBe(400);
  expect((await api.get('/me')).status).toBe(401);
});
test('a reply works only once, even one that failed', async () => {
  const back = provider().approve(await begin(), { nonce: 'from-an-old-login' });
  await api.get(back);
  expect((await api.get(back)).status).toBe(400);
  expect(provider().tokenRequests).toBe(1);
});
test('an ID token with another nonce is refused', async () => {
  const back = provider().approve(await begin(), { nonce: 'from-an-old-login' });
  expect((await api.get(back)).status).toBe(400);
  expect((await api.get('/me')).status).toBe(401);
});
== hint
At `/login`, keep `{ state, nonce, verifier }` in a `Map` under a random key, and put only that key in the `login` cookie.
== hint
The callback is a cross-site navigation with a GET, so the cookie must be `SameSite=Lax`. `Strict` would leave it behind.
== hint
In `/callback`: read the pending entry, delete it straight away, compare `state`, and only then call `provider.token` with `code_verifier`.
== hint
Pass the remembered nonce to `checkIdToken`, and make the session only if it returns claims.
== why
The values are tied to a browser by the cookie, so a reply stolen from somebody else's login finds nothing to match. Deleting the entry before doing anything else makes it single use even when a later step fails.
@end

@why Why so many values
The client secret shows the provider which app is calling, but an app in a browser or on a phone can't keep one. The verifier ties the code to the login that started. `state` stops an attacker making your browser finish **their** login, which would leave you working inside their account.
@end

## Who just signed in?

The ID token is a JWT, so the rules for checking one apply, with one addition: the `nonce`.

@rule Accept an ID token only if
1. its signature verifies, with an algorithm you chose,
2. `iss` is exactly your provider,
3. `aud` includes your `client_id`,
4. `exp` is in the future,
5. `nonce` equals the one you made for this login.

Then identify the person by **`iss` together with `sub`**.
@end

`sub` is the provider's permanent id for the person, unique only within that provider. An email address can change, and can later be given to somebody else.

@pic Which field finds the account
<svg viewBox="0 0 460 150">
  <rect class="good" x="20" y="20" width="270" height="52" rx="10"/>
  <text class="code" x="155" y="52">iss + sub</text>
  <text class="start" x="310" y="52">never changes</text>
  <rect class="bad" x="20" y="88" width="270" height="52" rx="10"/>
  <text class="code" x="155" y="120">email</text>
  <text class="start" x="310" y="120">can move</text>
</svg>
== alt
Look accounts up by issuer and subject, which never change. An email address can move to someone else.
@end

`jwt.js` below has already dealt with the signature: `verified(token)` returns the claims, or `null`. You write the rest.

@web api Who is this, really?
`jwt.js` has already dealt with the signature. Write `signIn(token, expected)` where `expected` is `{ issuer, clientId, nonce, now }` (`now` in seconds). Apply rules 2 to 5, then return the local user's id: the account with this `iss` and `sub`, created if there's none. Keep its email up to date. Return `null` for a refused token. `aud` may be a string or a list.
== file signin.js
import { db } from './db.js';
import { verified } from './jwt.js';

export function signIn(token, { issuer, clientId, nonce, now }) {
  const claims = verified(token);
  if (!claims) return null;
  const user = db.prepare('select id from users where email = ?').get(claims.email);
  if (user) return user.id;
  return Number(db.prepare('insert into users (issuer, sub, email) values (?, ?, ?)')
    .run(claims.iss, claims.sub, claims.email).lastInsertRowid);
}
== lock jwt.js
import { createHmac } from 'node:crypto';

const KEY = 'shared-with-the-provider';
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const mac = (text) => createHmac('sha256', KEY).update(text).digest('base64url');

export function make(claims) {
  const text = encode({ alg: 'HS256' }) + '.' + encode(claims);
  return text + '.' + mac(text);
}

// The claims if the signature is good, otherwise null. No claim is checked.
export function verified(token) {
  const [head, body, signature] = String(token).split('.');
  if (!body || signature !== mac(head + '.' + body)) return null;
  return JSON.parse(Buffer.from(body, 'base64url').toString());
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, issuer text not null, sub text not null, email text, unique (issuer, sub));
  insert into users values (1, 'https://id.example.com', 'u-1', 'ada@example.com');
`);
== lock server.js
import express from 'express';
import { make } from './jwt.js';
import { signIn } from './signin.js';

const app = express();
app.get('/try', (req, res) => {
  const now = Math.floor(Date.now() / 1000);
  const token = make({ iss: 'https://id.example.com', aud: 'planner', sub: 'u-1', email: 'ada@example.com', nonce: 'n', exp: now + 60 });
  res.json({ userId: signIn(token, { issuer: 'https://id.example.com', clientId: 'planner', nonce: 'n', now }) });
});
app.listen(3000);
== solve signin.js
import { db } from './db.js';
import { verified } from './jwt.js';

export function signIn(token, { issuer, clientId, nonce, now }) {
  const c = verified(token);
  if (!c) return null;
  if (c.iss !== issuer || ![c.aud].flat().includes(clientId)) return null;
  if (!(c.exp > now) || !nonce || c.nonce !== nonce) return null;
  const user = db.prepare('select id from users where issuer = ? and sub = ?').get(c.iss, c.sub);
  if (user) {
    db.prepare('update users set email = ? where id = ?').run(c.email ?? null, user.id);
    return user.id;
  }
  return Number(db.prepare('insert into users (issuer, sub, email) values (?, ?, ?)')
    .run(c.iss, c.sub, c.email ?? null).lastInsertRowid);
}
== wrong signin.js | matching on sub alone, so two providers can collide
import { db } from './db.js';
import { verified } from './jwt.js';

export function signIn(token, { issuer, clientId, nonce, now }) {
  const c = verified(token);
  if (!c) return null;
  if (c.iss !== issuer || ![c.aud].flat().includes(clientId)) return null;
  if (!(c.exp > now) || !nonce || c.nonce !== nonce) return null;
  const user = db.prepare('select id from users where sub = ?').get(c.sub);
  if (user) {
    db.prepare('update users set email = ? where id = ?').run(c.email ?? null, user.id);
    return user.id;
  }
  return Number(db.prepare('insert into users (issuer, sub, email) values (?, ?, ?)')
    .run(c.iss, c.sub, c.email ?? null).lastInsertRowid);
}
== wrong signin.js | never looking at the nonce, so an old token signs in again
import { db } from './db.js';
import { verified } from './jwt.js';

export function signIn(token, { issuer, clientId, nonce, now }) {
  const c = verified(token);
  if (!c) return null;
  if (c.iss !== issuer || ![c.aud].flat().includes(clientId)) return null;
  if (!(c.exp > now)) return null;
  const user = db.prepare('select id from users where issuer = ? and sub = ?').get(c.iss, c.sub);
  if (user) {
    db.prepare('update users set email = ? where id = ?').run(c.email ?? null, user.id);
    return user.id;
  }
  return Number(db.prepare('insert into users (issuer, sub, email) values (?, ?, ?)')
    .run(c.iss, c.sub, c.email ?? null).lastInsertRowid);
}
== tests
const want = { issuer: 'https://id.example.com', clientId: 'planner', nonce: 'n1', now: 1000 };
const base = { iss: 'https://id.example.com', aud: 'planner', sub: 'u-1', email: 'ada@example.com', nonce: 'n1', exp: 2000 };
const go = (claims, expected = want) => load('signin.js').signIn(load('jwt.js').make({ ...base, ...claims }), expected);

test('a returning person gets their own account', () => {
  expect(go({})).toBe(1);
  expect(go({ aud: ['planner', 'other'] })).toBe(1);
});
test('a changed email is still the same account', () => {
  expect(go({ email: 'ada@newjob.example' })).toBe(1);
  expect(db('select email from users where id = 1')[0].email).toBe('ada@newjob.example');
});
test('someone else holding the old email gets a new account', () => {
  expect(go({ sub: 'u-9' })).not.toBe(1);
});
test('the same sub from another provider is another person', () => {
  const other = 'https://login.other.example';
  const id = go({ iss: other, email: 'x@other.example' }, { ...want, issuer: other });
  expect(typeof id).toBe('number');
  expect(id).not.toBe(1);
});
test('wrong issuer, audience, expiry or nonce is refused', () => {
  expect(go({ iss: 'https://evil.test' })).toBeNull();
  expect(go({ aud: 'another-app' })).toBeNull();
  expect(go({ exp: 900 })).toBeNull();
  expect(go({ nonce: 'n0' })).toBeNull();
  expect(db('select count(*) as n from users')[0].n).toBe(1);
});
== hint
Do every refusal before you touch the table.
== hint
Look the account up `where issuer = ? and sub = ?`. The email is something to store, never something to search by.
== why
Matching by email would hand an account to whoever holds that address at whichever provider you accept. The pair of `iss` and `sub` can't be claimed by anybody else.
@end

@quiz A mobile app signs in with a provider, gets an **access token**, and sends it to your server as proof of who the user is. Your server asks the provider's profile address who the token belongs to. What's wrong?
- Nothing, the provider vouches for the user | It vouches for who the token was issued for, and doesn't say that it was issued to **your** app.
+ Any other app the user once signed into holds a token like that and could send it to you | Right. An access token is a pass for the resource server, not a statement to your app. An ID token names its audience, so use that, with your nonce.
- Access tokens are encrypted, so the server can't read it | The server isn't reading it here, and nothing requires them to be encrypted.

@end

One more check is on the provider's side. `URL.canParse` asks whether a text is a readable address.

@spot js The provider checks where to send the code. Which line is too loose?
== code
function checkRedirect(client, uri) {
  if (!client) return false;  ~~ Unknown clients must be refused.
  if (!URL.canParse(uri)) return false;  ~~ Refusing nonsense is fine.
  return uri.startsWith(client.redirectUri); //!!
}
== why
A prefix allows any longer address. With `https://planner.example/callback` registered, `.../callback/../share` passes, and with `https://planner.example` registered, so does `https://planner.example.evil.test`. The codes go wherever this says yes. Compare with `===`.
@end

@deep Signatures, public clients and keys
When the token comes straight from the token endpoint over HTTPS, the standard lets you rely on that connection instead of the signature. Checking it anyway stays right when a token arrives some other way.

Providers usually sign with a private key and publish the public half. These exercises use a shared-secret HMAC.

An app with no server is a **public client**: it has no secret, so PKCE carries the whole weight and is required.
@end

@ask
? Do I write this flow myself?
Use a maintained OpenID Connect library for your framework. You need to know the steps to configure it and to notice when one is switched off.
? Why make my own session after all that?
The provider told you once who signed in. From then on it's your app, your logout and your expiry. Don't use their access token as your session.
? An interviewer asks how OAuth differs from OpenID Connect. What do you say?
"OAuth lets an app do things for you. OpenID Connect adds an ID token, so the app also learns who you are." Then expect a question about PKCE.
@end

@card What does OAuth do, and what does OpenID Connect add? :: OAuth grants an app limited access. OpenID Connect adds an ID token that says who signed in.
@card What does PKCE stop? :: A stolen authorization code being used: only whoever holds the verifier behind the challenge can swap it.
@card What identifies a user from an ID token? :: The pair of issuer and sub, never the email address.
