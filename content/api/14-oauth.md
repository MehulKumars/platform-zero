---
title: OAuth and OpenID Connect
goal: Write the sign-in-with-a-provider sequence and check every value in it.
min: 30
needs: api/passwords-tokens, api/sessions
---
@quiz A meal planner wants to put dinners into your online calendar. Which way of letting it in can you live with?
- You give the meal planner your calendar password | It can now read your mail, change the password and keep doing so after you stop using it. You can't take back one permission.
+ The calendar service asks you, then gives the planner a limited pass of its own | Right. It can do the one thing you agreed to, and you can cancel it without changing your password.
- The meal planner promises to use the password only for the calendar | A promise isn't enforced by anything, and a breach at the planner leaks your password.

@end

The limited pass is what **OAuth 2.0** provides. It's a standard for letting one app act for you at another service without ever seeing your password there.

OAuth names four parties:

- The **user**: you.
- The **client**: the app that wants access, here the meal planner's server.
- The **authorization server**: where you sign in and agree. It hands out tokens.
- The **resource server**: holds the data, here the calendar.

The pass is an **access token**. The client sends it to the resource server, which decides what it allows.

OAuth says what an app may do. It doesn't tell the app who you are. **OpenID Connect** (OIDC) adds that: ask for the scope `openid`, and you also get an **ID token**, a signed JWT that says who signed in. A **scope** is a word naming a permission you're asking for. "Sign in with ..." buttons are OpenID Connect.

## The authorization code flow

The browser is a poor place to hand over tokens: addresses end up in history and logs, and other code may see them. So the browser only carries a **code**, a short-lived one-time ticket. Your server swaps it for tokens in a direct call to the provider.

Before sending the user away, your server makes three random values:

| Value | What it's for |
|---|---|
| `state` | proves the reply belongs to a login **this browser** started |
| `nonce` | comes back inside the ID token, so an old token can't be replayed |
| `code_verifier` | 43 to 128 characters; proves that whoever swaps the code is whoever started |

The last one is **PKCE** (say "pixie"). You send only its **challenge**, `base64url(SHA-256(verifier))`, and keep the verifier until the swap.

@rule The flow, step by step
1. Your server makes `state`, `nonce` and `code_verifier`, and remembers them for this browser.
2. It redirects the browser to the provider with `response_type=code`, `client_id`, `redirect_uri`, `scope` (including `openid`), `state`, `nonce`, `code_challenge` and `code_challenge_method=S256`.
3. The user signs in **at the provider** and agrees.
4. The provider redirects back to your `redirect_uri` with `code` and `state`.
5. Your server compares `state` with what it remembered. Different or missing: stop.
6. Your server POSTs to the provider's token address: `grant_type=authorization_code`, `code`, `redirect_uri`, `code_verifier`, and its `client_id` and client secret.
7. The provider checks them all and returns an access token and an ID token.
8. Your server validates the ID token, then starts **its own** session.
@end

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
The hash is written as base64url: `+` becomes `-`, `/` becomes `_`, and the `=` padding is dropped, so it can travel in an address. The provider will hash the verifier you send later and compare.
@end

## One login, watched by a thief

The planner is `planner.example` and the provider is `id.example.com`. Values are shortened.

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

@why Why so many values, when one secret would do
Each closes a different hole. The client secret shows the provider which app is calling, but an app in a browser or on a phone can't keep one. The verifier ties the code to the login that started, without any secret built into the app. `state` stops an attacker making your browser finish **their** login, which would leave you working inside their account. The provider also sends replies only to a `redirect_uri` you registered, compared character for character.
@end

Two older shortcuts are gone from current advice (RFC 9700). The **implicit** flow put the access token straight into the redirect address, and you shouldn't use it. The **password grant** had the app collect your password, and it must not be used.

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

## Reading the ID token

The ID token is a JWT, so the rules from the last lesson apply, with two additions.

@rule Accept an ID token only if
1. its signature verifies, with an algorithm you chose,
2. `iss` is exactly your provider,
3. `aud` includes your `client_id`,
4. `exp` is in the future,
5. `nonce` equals the one you made for this login.

Then identify the person by **`iss` together with `sub`**.
@end

`sub` is the provider's permanent id for the person, unique only within that provider. An email address can change, and it can be given to somebody else later.

(When the token comes straight from the token endpoint over HTTPS, the standard lets you rely on that connection instead of the signature. Checking it anyway is the habit that stays right when a token arrives some other way. Providers usually sign with a private key and publish the public half; these exercises use a shared-secret HMAC.)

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

Here are three broken pieces. Each has one line that lets an attacker in.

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

@spot js Which line can sign an attacker into someone else's account?
== code
const claims = checkIdToken(tokens.id_token, login.nonce);  ~~ Signature and claims are checked here.
if (!claims) return res.status(400).end();  ~~ Refusing is right.
const user = users.findByEmail(claims.email); //!!
createSession(res, user.id);  ~~ Your own session, with a new id.
== why
Email is not the identity. An address can be reassigned, and a second provider may let somebody set any address without proving it. Look up by `claims.iss` and `claims.sub`. Linking a new provider to an existing account should need the user to be signed in already.
@end

@spot js The front end posts the ID token to the server. Which line is to blame?
== code
app.post('/session', (req, res) => {
  const part = String(req.body.idToken).split('.')[1];  ~~ Taking the middle piece is only the first half of reading it.
  const claims = JSON.parse(Buffer.from(part, 'base64url')); //!!
  if (claims.aud !== CLIENT_ID) return res.status(400).end();  ~~ A needed check, but of a value the caller wrote.
  createSession(res, findUser(claims.iss, claims.sub).id);  ~~ The right pair of fields.
});
== why
Decoding isn't verifying. Anyone can write that middle part with any `sub` they like. Verify the signature before reading a single claim.
@end

@ask
? Do I write this flow myself?
Use a maintained OpenID Connect library for your framework. It builds the addresses, fetches the provider's keys and checks the token. You need to know the steps to configure it and to notice when one is switched off.
? Why make my own session after all that?
The provider told you once who signed in. From then on it's your app, your logout and your expiry, which is what the sessions lesson covers. Don't use their access token as your session.
? What about an app with no server?
It's a **public client**: it has no secret, so PKCE carries the whole weight and is required. The rest of the flow is the same.
@end

@card What does OAuth do, and what does OpenID Connect add? :: OAuth grants an app limited access. OpenID Connect adds an ID token that says who signed in.
@card What does PKCE stop? :: A stolen authorization code being used: only whoever holds the verifier behind the challenge can swap it.
@card What identifies a user from an ID token? :: The pair of issuer and sub, never the email address.
