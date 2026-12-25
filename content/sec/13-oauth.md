---
title: Signing in through someone else
goal: Explain the OAuth code flow and catch the usual mistakes.
min: 30
needs: api/express
---
Toolshed wants two things from a calendar service that members already use. Loan return dates should appear in their calendar. And it'd be nice if they didn't need a Toolshed password at all.

@quiz The bad old way is to ask the member for their calendar password. What goes wrong?
+ Toolshed could do anything the member can do there | A password opens the whole account: mail, files, settings. Toolshed only needed to add events.
+ The member can't withdraw it without changing the password | And changing it breaks every other place that has it.
+ A leak at Toolshed leaks calendar passwords | Toolshed would have to store them in a readable form to use them later.
- The calendar service would refuse to work with a copied password | A password is a password. The service can't tell who's typing it.
@end

**OAuth** is the standard way to give an app **limited** access to your account on another service, without giving it your password. It has four parties.

| Role | Here |
|---|---|
| User | the member, Dana |
| Client | Toolshed, the app asking for access |
| Authorisation server | the calendar company's sign-in and consent pages |
| API (resource server) | the calendar API that stores events |

## The authorisation code flow

Toolshed sends Dana's browser to the calendar company, she signs in **there** and agrees, and the browser comes back carrying a short-lived **code**. Toolshed's server then trades that code for an **access token**, a key to the API, over a direct server-to-server call.

The browser is a risky place: addresses get logged, and other software can see them. So the flow adds **PKCE** (said "pixy"), Proof Key for Code Exchange. Toolshed makes a random secret called the **verifier**, keeps it, and sends only its SHA-256 hash, the **challenge**, along at the start. To trade the code, you must show the verifier. A stolen code alone is useless.

@walk http Dana connects her calendar
The verifier and challenge here are the worked example from the PKCE specification.
== step
| verifier = dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
| state = af0ifj
Dana clicks "Connect calendar". Toolshed makes a fresh random verifier and a fresh random `state`, and stores both against her browser session.
== step
| challenge = E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
The challenge is the SHA-256 hash of the verifier, written in base64url.
== step
| row Messages: redirect to calendar
Toolshed redirects the browser to the authorisation server with `client_id` (which app), `redirect_uri` (where to come back), `scope=events.write` (what it wants), `state`, the challenge and `code_challenge_method=S256`.
== step
| row Messages: redirect to calendar | sign in and consent
Dana signs in on the calendar company's page. Toolshed never sees what she types.
== step
| ask: What comes back to Toolshed through the browser? :: A short-lived code and the state | An access token | Dana's password
| row Messages: redirect to calendar | sign in and consent | code and state
The browser is sent to `redirect_uri` with `code=SplxlO` and `state=af0ifj`.
== step
Toolshed compares `state` with what it stored for **this browser**, and uses it up. A response it didn't start stops here.
== step
| row Messages: redirect to calendar | sign in and consent | code and state | code plus verifier
Toolshed's server posts the code, the verifier and the `redirect_uri` to the token endpoint.
== step
The authorisation server hashes the verifier, finds it equals the challenge it saw at the start, and returns an access token.
@end

@order js Put the flow in order
== lines
console.log('app: store verifier and state');
console.log('browser: go to provider with challenge');
console.log('provider: user signs in and consents');
console.log('browser: return with code and state');
console.log('app: check state belongs to this browser');
console.log('server: send code and verifier');
console.log('provider: return access token');
== extra
console.log('browser: send password to app');
console.log('browser: return with access token');
== output
app: store verifier and state
browser: go to provider with challenge
provider: user signs in and consents
browser: return with code and state
app: check state belongs to this browser
server: send code and verifier
provider: return access token
== why
The token is never in the browser's address bar, and the password is never anywhere near Toolshed.
@end

@why Why a code, and not the token straight away
An early variant, the **implicit grant**, returned the access token in the redirect address itself. Addresses end up in history and logs, and nothing proved that the one holding the token was the one who asked. The code is a claim ticket: short-lived, single use, and worthless without the verifier that never left the app. That costs one extra request, from server to server, and it's the reason the flow has two halves. The app never sees the password, and the token takes the safer road.
@end

@fill js Make the challenge from the verifier
== code
const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
const bytes = new TextEncoder().encode(verifier);
const hash = await crypto.subtle.digest('[[SHA-256]]', bytes);
const challenge = btoa(String.fromCharCode(...new Uint8Array(hash)))
  .replaceAll('+', '[[-]]')
  .replaceAll('/', '[[_]]')
  .replaceAll('=', '');
console.log(challenge);
== output
E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
== why
This method is called `S256`. Base64url swaps the two characters that have a meaning in addresses and drops the padding. There's also a method called `plain`, where the challenge **is** the verifier, which gives the secret away in the first redirect. Use `S256`.
@end

## The mistakes that matter

RFC 9700, published in January 2025, is the current list of security rules for OAuth.

@rule What to insist on
1. **Redirect addresses match exactly**, character for character (a port on `localhost` may vary for native apps). No prefixes, no wildcards.
2. **PKCE with `S256`**, a new verifier every time.
3. **CSRF protection tied to the user's browser**: a single-use `state`, or PKCE doing the same job (OpenID Connect, below, has its `nonce` for this too).
4. **No implicit grant**, and never the **password grant**, where the app collects the password itself.
5. **No open redirectors**: no route that forwards to any address it's given.
6. Refresh tokens for apps that can't keep a secret (phones, single page apps) are **rotated** or bound to the sender.
7. Using several providers? Record which one each request went to and check that's who answered.
8. Ask for the **smallest scopes** that do the job, and use a maintained library.
@end

Rule 3 is the least obvious. Suppose Mallory starts connecting **her own** calendar, stops before the last redirect, and gets Dana to open that address. Without a check, Toolshed links Mallory's calendar to Dana's account, and Dana's return dates and pickup address start appearing in it.

@spot js Toolshed's own authorisation server, for the label printer app, checks where to send codes. Which line is wrong?
== code
function redirectAllowed(client, requested) {
  if (typeof requested !== 'string') return false;  ~~ Refusing a missing or repeated value is right.
  const registered = client.redirectUris;  ~~ The list was stored when the app was registered.
  return registered.some((uri) => requested.startsWith(uri)); //!!
}
== why
With `https://labels.example` registered, this also accepts `https://labels.example.attacker.test/cb`, which is a different site, and `https://labels.example/go?to=...`, any page on the real one. Either can deliver codes to someone else. Use `registered.includes(requested)`.
@end

@web api The callback
`/connect` is written. Finish `/callback`: find what was stored for **this browser** (the `flow` cookie), require the same `state`, use the record up, and exchange the code with the stored verifier. Answer `200` with `{ connected: true }`, or `400`.
== file server.js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { provider } from './provider.js';

const app = express();
const flows = new Map(); // flow cookie -> { state, verifier }
const REDIRECT = 'https://toolshed.example/callback';
const random = () => randomBytes(32).toString('base64url');

app.get('/connect', (req, res) => {
  const flow = random();
  const state = random();
  const verifier = random();
  flows.set(flow, { state, verifier });
  res.cookie('flow', flow, { httpOnly: true, secure: true, sameSite: 'lax' });
  const url = new URL('https://calendar.example/authorize');
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: 'toolshed',
    redirect_uri: REDIRECT,
    scope: 'events.write',
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  res.redirect(url.href);
});

app.get('/callback', (req, res) => {
  const flow = /(?:^|;\s*)flow=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  const token = provider.exchange({ code: req.query.code, verifier: '', redirectUri: REDIRECT });
  if (!token) return res.status(400).json({ error: 'Could not connect' });
  res.json({ connected: true });
});

app.listen(3000);
== lock provider.js
import { createHash } from 'node:crypto';

// A pretend calendar company.
const codes = new Map();
let n = 0;

export const provider = {
  // What happens when someone signs in there and agrees.
  authorize(challenge) {
    const code = `code-${++n}`;
    codes.set(code, challenge);
    return code;
  },
  exchange({ code, verifier, redirectUri }) {
    const challenge = codes.get(code);
    codes.delete(code);
    const hash = createHash('sha256').update(String(verifier)).digest('base64url');
    if (!challenge || hash !== challenge) return null;
    if (redirectUri !== 'https://toolshed.example/callback') return null;
    return { access_token: 'token-for-events' };
  },
};
== solve server.js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { provider } from './provider.js';

const app = express();
const flows = new Map(); // flow cookie -> { state, verifier }
const REDIRECT = 'https://toolshed.example/callback';
const random = () => randomBytes(32).toString('base64url');

app.get('/connect', (req, res) => {
  const flow = random();
  const state = random();
  const verifier = random();
  flows.set(flow, { state, verifier });
  res.cookie('flow', flow, { httpOnly: true, secure: true, sameSite: 'lax' });
  const url = new URL('https://calendar.example/authorize');
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: 'toolshed',
    redirect_uri: REDIRECT,
    scope: 'events.write',
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  res.redirect(url.href);
});

app.get('/callback', (req, res) => {
  const flow = /(?:^|;\s*)flow=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  const saved = flows.get(flow);
  if (!saved || req.query.state !== saved.state) return res.status(400).json({ error: 'Could not connect' });
  flows.delete(flow);
  const token = provider.exchange({ code: req.query.code, verifier: saved.verifier, redirectUri: REDIRECT });
  if (!token) return res.status(400).json({ error: 'Could not connect' });
  res.json({ connected: true });
});

app.listen(3000);
== wrong server.js | accepting any state that was issued to anyone
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { provider } from './provider.js';

const app = express();
const flows = new Map();
const REDIRECT = 'https://toolshed.example/callback';
const random = () => randomBytes(32).toString('base64url');

app.get('/connect', (req, res) => {
  const state = random();
  const verifier = random();
  flows.set(state, { state, verifier });
  res.cookie('flow', state, { httpOnly: true, secure: true, sameSite: 'lax' });
  const url = new URL('https://calendar.example/authorize');
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: 'toolshed',
    redirect_uri: REDIRECT,
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  res.redirect(url.href);
});

app.get('/callback', (req, res) => {
  const saved = flows.get(req.query.state);
  if (!saved) return res.status(400).json({ error: 'Could not connect' });
  flows.delete(req.query.state);
  const token = provider.exchange({ code: req.query.code, verifier: saved.verifier, redirectUri: REDIRECT });
  if (!token) return res.status(400).json({ error: 'Could not connect' });
  res.json({ connected: true });
});

app.listen(3000);
== wrong server.js | checking state but keeping the record, so it can be used again
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { provider } from './provider.js';

const app = express();
const flows = new Map();
const REDIRECT = 'https://toolshed.example/callback';
const random = () => randomBytes(32).toString('base64url');

app.get('/connect', (req, res) => {
  const flow = random();
  const state = random();
  const verifier = random();
  flows.set(flow, { state, verifier });
  res.cookie('flow', flow, { httpOnly: true, secure: true, sameSite: 'lax' });
  const url = new URL('https://calendar.example/authorize');
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: 'toolshed',
    redirect_uri: REDIRECT,
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  res.redirect(url.href);
});

app.get('/callback', (req, res) => {
  const flow = /(?:^|;\s*)flow=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  const saved = flows.get(flow);
  if (!saved || req.query.state !== saved.state) return res.status(400).json({ error: 'Could not connect' });
  const token = provider.exchange({ code: req.query.code, verifier: saved.verifier, redirectUri: REDIRECT });
  if (!token) return res.status(400).json({ error: 'Could not connect' });
  res.json({ connected: true });
});

app.listen(3000);
== tests
// Start a flow, then sign in at the pretend provider.
const start = async () => {
  const r = await api.get('/connect');
  const q = new URL(r.headers.location).searchParams;
  return { state: q.get('state'), code: load('provider.js').provider.authorize(q.get('code_challenge')) };
};
const back = ({ code, state }) => api.get(`/callback?code=${code}&state=${state}`);

test('the honest flow connects', async () => {
  const r = await back(await start());
  expect(r.status).toBe(200);
  expect(r.data).toEqual({ connected: true });
});
test('a wrong or missing state is refused', async () => {
  const flow = await start();
  expect((await back({ ...flow, state: 'something-else' })).status).toBe(400);
});
test('another browser\'s code and state are refused', async () => {
  const mallory = await start();
  await start(); // Dana's browser now holds its own flow cookie
  expect((await back(mallory)).status).toBe(400);
});
test('a state works only once', async () => {
  const flow = await start();
  await back(flow);
  const spy = load('provider.js').provider;
  let asked = 0;
  const real = spy.exchange;
  spy.exchange = (x) => {
    asked++;
    return real(x);
  };
  expect((await back(flow)).status).toBe(400);
  expect(asked, 'The second callback should be refused before asking the provider').toBe(0);
});
== hint
`flows.get(flow)` gives this browser's record. If there's none, or `req.query.state` differs, answer `400`.
== hint
Delete the record before exchanging, and pass `saved.verifier`.
== why
The `state` is looked up through the browser's own cookie, so one person's response can't be finished in another's browser. A shared set of "states we issued" wouldn't know whose was whose.
@end

## OAuth gives access, OpenID Connect says who

An access token says "the bearer may add events". It doesn't say who is sitting at the keyboard, and it may have been issued to a different app. Using "I got a token that works" as sign-in has let people into other people's accounts.

**OpenID Connect** is a layer on top of OAuth made for sign-in. Asking for the `openid` scope also returns an **ID token**, a signed JWT about the user, addressed to your app.

@quiz Toolshed's phone app sends an access token to the Toolshed server. The server calls the calendar API with it, the call works, and the server signs in the calendar's owner. What's wrong?
+ Another app the member once allowed could send its own token for them | Right. That token works at the calendar API too. Nothing showed it was issued to Toolshed, or that the sender is the member.
- Nothing, a working token proves the member is present | It proves that someone holds a token the API accepts. Any app the member connected holds one.
- The server should check that the token is long enough | Length says nothing about who the token was issued to.
@end

@rule Using an ID token
1. Verify the signature, as for any token. (In the code flow the spec also lets the direct HTTPS connection stand in for it. Libraries check it anyway.)
2. `iss` is the provider you sent the user to.
3. `aud` is your client id.
4. `exp` is in the future.
5. `nonce` equals the random value you sent with this sign-in request, so an old token can't be replayed.
6. Identify the account by **`iss` and `sub` together**. `sub` is the provider's permanent id for the person. An email address can change or be given to someone else.
@end

@code js Which account is this?
The signature has been verified. `accountFor(claims, expected, accounts)` returns the matching account, or a new one `{ iss, sub, email }` added to `accounts`, or `null` if a claim is wrong. `expected` is `{ iss, aud, nonce, now }`.
== starter
function accountFor(claims, expected, accounts) {
  return accounts.find((a) => a.email === claims.email) ?? null;
}
== solution
function accountFor(claims, expected, accounts) {
  if (claims.iss !== expected.iss || claims.aud !== expected.aud) return null;
  if (!(claims.exp > expected.now) || claims.nonce !== expected.nonce) return null;
  let account = accounts.find((a) => a.iss === claims.iss && a.sub === claims.sub);
  if (!account) {
    account = { iss: claims.iss, sub: claims.sub, email: claims.email };
    accounts.push(account);
  }
  return account;
}
== tests
const expected = { iss: 'https://calendar.example', aud: 'toolshed', nonce: 'n1', now: 1000 };
const claims = { iss: 'https://calendar.example', aud: 'toolshed', nonce: 'n1', exp: 2000, sub: '248', email: 'dana@post.example' };
const dana = { iss: 'https://calendar.example', sub: '248', email: 'dana@post.example' };
const run = (change, accounts = [{ ...dana }]) => accountFor({ ...claims, ...change }, expected, accounts);

check("Dana signs in", run({}), dana);
check("she changed her email, and is still herself", run({ email: 'dana@new.example' }), dana);
const list = [{ ...dana }];
check("a new person with Dana's old email is not Dana", run({ sub: '999' }, list).sub, '999');
check("and gets an account of their own", list.length, 2);
check("the same sub from another provider is refused here", run({ iss: 'https://other.example' }), null);
check("a token meant for another app", run({ aud: 'label-printer' }), null);
check("an expired token", run({ exp: 999 }), null);
check("no expiry at all", run({ exp: undefined }), null);
check("a nonce from another sign-in", run({ nonce: 'n0' }), null);
== wrong
function accountFor(claims, expected, accounts) {
  if (claims.iss !== expected.iss || claims.aud !== expected.aud) return null;
  if (!(claims.exp > expected.now) || claims.nonce !== expected.nonce) return null;
  let account = accounts.find((a) => a.sub === claims.sub || a.email === claims.email);
  if (!account) {
    account = { iss: claims.iss, sub: claims.sub, email: claims.email };
    accounts.push(account);
  }
  return account;
}
== hint
Refuse first, then look up. `!(claims.exp > expected.now)` is also true when `exp` is missing.
== hint
`accounts.find((a) => a.iss === claims.iss && a.sub === claims.sub)`. The email plays no part in finding it.
== why
Linking by email lets whoever controls that address at any provider you accept take the Toolshed account, including when the provider never checked that they own it. If you offer linking, have the person sign in to the existing account first.
@end

## Put the sign-in pages together

You now have the whole of "who someone is": stored passwords, sessions, second factors and delegated sign-in. A teammate sends this design. As in every exercise here, you're reviewing your own project's code, which you're allowed to test.

@open Find the five flaws and say how to fix each. "Passwords are stored as SHA-256. After sign-in we keep the session id the visitor already had. Staff get a text code, and the session is marked signed in as soon as the password is right. 'Sign in with Calendar' accepts any redirect address starting with https://toolshed.example, and links to an existing account when the email matches."
== model
1. SHA-256 is a fast hash, so a stolen table can be guessed quickly. Use a slow, salted password hash (Argon2id or scrypt) and rehash each person at their next sign-in.
2. Keeping the visitor's id allows session fixation. Create a new id at sign-in and destroy the old.
3. Marking the session signed in before the code means the second step can be skipped. Keep a half session that only the code route accepts, then issue a new full one. SMS is also the weakest choice here, so offer an authenticator app or passkeys.
4. Prefix matching accepts `https://toolshed.example.attacker.test`. Compare the whole address exactly with a registered list.
5. Matching by email can hand an account to whoever controls that address at the provider. Identify by `iss` and `sub`, and link only after the person signs in to the existing account.
== rubric
- Names the fast hash and proposes a slow salted one
- Asks for a new session id at sign-in
- Sees that the second step can be skipped
- Requires exact redirect matching
- Replaces email matching with issuer plus subject
- Each flaw comes with what could happen, not only the fix
@end

@ask
? Is "Sign in with X" safer than passwords of my own?
It can be: you store no password and the provider may offer strong second factors. You also depend on them. If they close someone's account, that person loses yours too unless you offer another way in.
? Do I need PKCE if my server has a client secret?
Yes, use it. It protects against a different problem (a stolen or injected code), and RFC 9700 recommends it for those apps too.
? Where should access and refresh tokens be kept?
On your server, tied to the member, encrypted if you can. The browser only needs its Toolshed session cookie.
@end

@card What's the difference between OAuth and OpenID Connect? :: OAuth grants an app limited access. OpenID Connect adds an ID token that says who signed in.
@card What does PKCE prove? :: That whoever exchanges the code is whoever started the flow, because only they have the verifier.
@card How must redirect addresses be compared? :: Exactly, as whole strings, against registered values.
@card What identifies a user from an ID token? :: The issuer and subject together, not the email.
