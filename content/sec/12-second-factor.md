---
title: Second factors and passkeys
goal: Add a second sign-in step, and a way back in that isn't a back door.
min: 30
needs: api/express
---
Passwords get reused, guessed and typed into fake pages. Toolshed's staff can see members' home addresses and refund deposits, so one leaked staff password shouldn't be enough to get in.

@quiz Which of these sign-ins uses two factors?
- A password, then a second password | Both are things you know. Whatever leaks one of them tends to leak the other.
- A password, then "What was your first pet's name?" | Still two things you know, and the second is often easier to find out than the first.
+ A password, then a code from an app on your phone | One thing you know and one thing you have. Stealing the password doesn't get anyone your phone.
- A fingerprint, then a face scan | Both are things you are.
@end

A **factor** is a kind of proof: something you **know** (password, PIN), something you **have** (phone, security key), something you **are** (fingerprint, face). **Multi-factor authentication** means two different kinds, so that one mishap doesn't give away both.

## Codes from an authenticator app

The six digits in an authenticator app are usually **TOTP**, time-based one-time passwords. When you set it up, the server makes a random secret and shows it to your app, often as a QR code. From then on both sides hold the same secret, and each can work out the current code without talking to the other.

@rule How a TOTP code is made
1. Take the time in seconds since 1970 and divide by 30, dropping the remainder. This is the **step** number.
2. Compute an HMAC of the step number, written as 8 bytes, keyed with the shared secret. An HMAC is a fingerprint that needs the key to make. Authenticator apps normally use the SHA-1 kind.
3. Look at the last half byte of the result. It's a number from 0 to 15, the **offset**.
4. Read 4 bytes starting at the offset, and clear the top bit.
5. Keep the last 6 digits of that number, padding with zeros on the left.
@end

@walk text The code at second 59
The secret is the 20 characters `12345678901234567890`, the test secret from the specification. A real one is random.
== step
| time = 59
| step = 1
59 divided by 30 is 1 and a bit. Everyone computes step 1 from second 30 to second 59.
== step
| hmac = 75a48a19d4cbe100644e8ac1397eea747a2d33ab
HMAC-SHA1 of the number 1 with the secret gives 20 bytes, shown here as 40 hex digits.
== step
| ask: The last byte is ab. What is the offset? :: 11 | 171 | 10
| offset = 11
Only the last half byte counts, and hex `b` is 11.
== step
| four bytes = c1397eea
Counting from 0, byte 11 is `c1`, and four bytes from there are `c1 39 7e ea`.
== step
| number = 1094287082
Clearing the top bit turns `c1397eea` into `41397eea`, which is 1094287082.
== step
| code = 287082
The last six digits. Both sides get 287082, and at second 60 the step becomes 2 and the code changes.
@end

@predict js Which of these times share a code?
const step = (seconds) => Math.floor(seconds / 30);
console.log(step(60), step(89), step(90));
== options
2 2 3
2 3 3
2 2 2
== output
2 2 3
== why
A step runs from a multiple of 30 up to one second before the next. A code read at second 89 is one second from being old, which is why a server has to allow a little slack.
@end

Clocks differ a bit and people type slowly, so the server also accepts a neighbouring step. The specification recommends at most one step for delay. Every extra step is another code a guesser could hit.

@web api Compute the codes
Write `totp(secret, seconds, digits)` in `totp.js`, following the five steps. The checks use the test values published in RFC 6238, which ask for 8 digits.
== file totp.js
import { createHmac } from 'node:crypto';

export function totp(secret, seconds, digits = 6) {
  const counter = Buffer.alloc(8);
  // write the step number into counter, then HMAC, offset, 4 bytes, digits
  return '';
}
== lock server.js
import express from 'express';
import { totp } from './totp.js';

const app = express();

// A demo route. A real server never hands out the code.
app.get('/code', (req, res) => {
  res.json({ code: totp('12345678901234567890', Math.floor(Date.now() / 1000)) });
});

app.listen(3000);
== solve totp.js
import { createHmac } from 'node:crypto';

export function totp(secret, seconds, digits = 6) {
  const counter = Buffer.alloc(8);
  counter.writeUInt32BE(Math.floor(seconds / 30), 4);
  const hmac = createHmac('sha1', secret).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 15;
  const number = hmac.readUInt32BE(offset) & 0x7fffffff;
  return String(number % 10 ** digits).padStart(digits, '0');
}
== wrong totp.js | forgetting to pad, so codes that start with 0 come out short
import { createHmac } from 'node:crypto';

export function totp(secret, seconds, digits = 6) {
  const counter = Buffer.alloc(8);
  counter.writeUInt32BE(Math.floor(seconds / 30), 4);
  const hmac = createHmac('sha1', secret).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 15;
  const number = hmac.readUInt32BE(offset) & 0x7fffffff;
  return String(number % 10 ** digits);
}
== wrong totp.js | rounding to the nearest step
import { createHmac } from 'node:crypto';

export function totp(secret, seconds, digits = 6) {
  const counter = Buffer.alloc(8);
  counter.writeUInt32BE(Math.round(seconds / 30), 4);
  const hmac = createHmac('sha1', secret).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 15;
  const number = hmac.readUInt32BE(offset) & 0x7fffffff;
  return String(number % 10 ** digits).padStart(digits, '0');
}
== tests
const code = (t, d = 8) => load('totp.js').totp('12345678901234567890', t, d);

test('second 59 gives 94287082', () => {
  expect(code(59)).toBe('94287082');
});
test('a code that starts with 0 keeps it', () => {
  expect(code(1111111109)).toBe('07081804');
});
test('the other published times match', () => {
  expect(code(1111111111)).toBe('14050471');
  expect(code(1234567890)).toBe('89005924');
  expect(code(2000000000)).toBe('69279037');
});
test('six digits are the last six of the same number', () => {
  expect(code(59, 6)).toBe('287082');
});
== hint
`counter.writeUInt32BE(step, 4)` writes the step into the last four of the eight bytes. That's enough for any time you'll meet.
== hint
`offset = hmac[19] & 15`, then `hmac.readUInt32BE(offset) & 0x7fffffff`.
== hint
`number % 10 ** digits` keeps the last digits. `String(...).padStart(digits, '0')` puts the zeros back.
== why
`& 15` keeps the last four bits and `& 0x7fffffff` drops the top bit, so no language reads the number as negative.
@end

## Checking a code is where it goes wrong

The maths is the small part. A six digit code has a million values, and a script can try them all if you let it. A code someone watched you type also stays valid for a little while.

@rule Accepting a code
1. Compare with the current step and at most one step either side.
2. **Never accept a step twice.** Remember the last step accepted for this account, and refuse that one and any earlier one.
3. **Limit failures** per account. After a few wrong codes, make them wait.
4. Protect the stored secret. It must be readable to compute codes, so it can't be hashed: encrypt it, with the key kept elsewhere.
@end

@web api No replays, five tries
Finish `checkCode(account, code)`. It returns `'ok'`, `'wrong'` or `'locked'`. Five wrong codes in a row lock the account for 15 minutes, during which even the right code gets `'locked'`. A success clears the count. A used step never works again. `totp` and `clock` are given.
== file check.js
import { totp } from './totp.js';
import { clock } from './clock.js';

// account is { secret, lastStep: 0, failures: 0, lockedUntil: 0 }
export function checkCode(account, code) {
  const now = Math.floor(clock.now() / 1000);
  for (const drift of [-1, 0, 1]) {
    if (totp(account.secret, now + drift * 30) === code) return 'ok';
  }
  return 'wrong';
}
== lock totp.js
import { createHmac } from 'node:crypto';

export function totp(secret, seconds) {
  const counter = Buffer.alloc(8);
  counter.writeUInt32BE(Math.floor(seconds / 30), 4);
  const hmac = createHmac('sha1', secret).update(counter).digest();
  const number = hmac.readUInt32BE(hmac[19] & 15) & 0x7fffffff;
  return String(number % 1000000).padStart(6, '0');
}
== lock clock.js
let fixed = 3000000000; // a fixed starting time in milliseconds
export const clock = {
  now: () => fixed,
  advance: (seconds) => {
    fixed += seconds * 1000;
  },
};
== lock server.js
import express from 'express';
import { checkCode } from './check.js';

const app = express();
app.use(express.json());

const account = { secret: '12345678901234567890', lastStep: 0, failures: 0, lockedUntil: 0 };
app.post('/code', (req, res) => res.json({ result: checkCode(account, req.body.code) }));

app.listen(3000);
== solve check.js
import { totp } from './totp.js';
import { clock } from './clock.js';

export function checkCode(account, code) {
  const now = Math.floor(clock.now() / 1000);
  if (clock.now() < account.lockedUntil) return 'locked';
  for (const drift of [-1, 0, 1]) {
    const step = Math.floor(now / 30) + drift;
    if (step > account.lastStep && totp(account.secret, step * 30) === code) {
      account.lastStep = step;
      account.failures = 0;
      return 'ok';
    }
  }
  account.failures += 1;
  if (account.failures >= 5) {
    account.failures = 0;
    account.lockedUntil = clock.now() + 15 * 60 * 1000;
  }
  return 'wrong';
}
== wrong check.js | remembering the last code text, so an older one still works
import { totp } from './totp.js';
import { clock } from './clock.js';

export function checkCode(account, code) {
  const now = Math.floor(clock.now() / 1000);
  if (clock.now() < account.lockedUntil) return 'locked';
  for (const drift of [-1, 0, 1]) {
    if (code !== account.lastCode && totp(account.secret, now + drift * 30) === code) {
      account.lastCode = code;
      account.failures = 0;
      return 'ok';
    }
  }
  account.failures += 1;
  if (account.failures >= 5) {
    account.failures = 0;
    account.lockedUntil = clock.now() + 15 * 60 * 1000;
  }
  return 'wrong';
}
== wrong check.js | counting failures but never resetting them after a success
import { totp } from './totp.js';
import { clock } from './clock.js';

export function checkCode(account, code) {
  const now = Math.floor(clock.now() / 1000);
  if (clock.now() < account.lockedUntil) return 'locked';
  for (const drift of [-1, 0, 1]) {
    const step = Math.floor(now / 30) + drift;
    if (step > account.lastStep && totp(account.secret, step * 30) === code) {
      account.lastStep = step;
      return 'ok';
    }
  }
  account.failures += 1;
  if (account.failures >= 5) account.lockedUntil = clock.now() + 15 * 60 * 1000;
  return 'wrong';
}
== tests
const secret = '12345678901234567890';
const fresh = () => ({ secret, lastStep: 0, failures: 0, lockedUntil: 0 });
const nowCode = (offset = 0) => load('totp.js').totp(secret, Math.floor(load('clock.js').clock.now() / 1000) + offset);
const check = (a, c) => load('check.js').checkCode(a, c);
const later = (s) => load('clock.js').clock.advance(s);
const wrong = (a, n) => { for (let i = 0; i < n; i++) check(a, 'nope'); };

test('the current code and the one just before are accepted', () => {
  expect(check(fresh(), nowCode())).toBe('ok');
  expect(check(fresh(), nowCode(-30))).toBe('ok');
});
test('a code from two minutes ago is wrong', () => {
  expect(check(fresh(), nowCode(-120))).toBe('wrong');
});
test('the same code does not work twice', () => {
  const account = fresh();
  const code = nowCode();
  check(account, code);
  expect(check(account, code)).toBe('wrong');
});
test('after a newer code, an older one does not work', () => {
  const account = fresh();
  const older = nowCode(-30);
  check(account, nowCode());
  expect(check(account, older)).toBe('wrong');
});
test('five wrong codes lock it, even against the right one', () => {
  const account = fresh();
  wrong(account, 5);
  expect(check(account, nowCode())).toBe('locked');
});
test('the lock ends after 15 minutes', () => {
  const account = fresh();
  wrong(account, 5);
  later(16 * 60);
  expect(check(account, nowCode())).toBe('ok');
});
test('a success clears the count of failures', () => {
  const account = fresh();
  wrong(account, 4);
  check(account, nowCode());
  wrong(account, 4);
  later(60);
  expect(check(account, nowCode())).toBe('ok');
});
== hint
Check the lock before looking at the code at all.
== hint
Work with step numbers: `Math.floor(now / 30) + drift`. Accept only if the step is greater than `account.lastStep`, then store it.
== hint
`totp(account.secret, step * 30)` gives the code for a step. On failure add 1, and at 5 set `lockedUntil`.
== why
The limit is per account because a guesser can change address. It's only reached after the password was right, so a stranger can't lock a member out with the name alone.
@end

## Half signed in

Between the password and the code, the person has proved one thing of two. If your session already says "signed in" at that point, the second step is decoration: they can skip the code page and ask for any other address.

@web api Not signed in until the code passes
Staff with `needsCode` get a session that can only be used on `/login/code`. Make `/addresses` refuse it. When the code is right, give a **new** session id that is fully signed in, and end the half one.
== file server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { sessions, sidFrom, staff } from './data.js';

const app = express();
app.use(express.json());

function start(res, data) {
  const sid = randomBytes(32).toString('hex');
  sessions.set(sid, data);
  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });
}

app.post('/login', (req, res) => {
  const user = staff[req.body?.name];
  if (!user || user.password !== req.body?.password) return res.status(401).json({ error: 'Wrong name or password' });
  start(res, { name: req.body.name });
  res.json({ next: user.needsCode ? 'code' : 'done' });
});

app.post('/login/code', (req, res) => {
  const session = sessions.get(sidFrom(req));
  if (!session) return res.status(401).json({ error: 'Sign in first' });
  if (req.body?.code !== staff[session.name].code) return res.status(401).json({ error: 'Wrong code' });
  res.json({ next: 'done' });
});

app.get('/addresses', (req, res) => {
  if (!sessions.get(sidFrom(req))) return res.status(401).json({ error: 'Sign in first' });
  res.json(['4 Mill Lane', '18 Harbour Road']);
});

app.listen(3000);
== lock data.js
export const sessions = new Map();

// The fixed code stands in for a real TOTP check.
export const staff = {
  priya: { password: 'walnut-bridge-morning', needsCode: true, code: '246810' },
  owen: { password: 'silver-meadow-ticket', needsCode: false },
};

export const sidFrom = (req) => /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
== solve server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { sessions, sidFrom, staff } from './data.js';

const app = express();
app.use(express.json());

function start(res, data) {
  const sid = randomBytes(32).toString('hex');
  sessions.set(sid, data);
  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });
}

app.post('/login', (req, res) => {
  const user = staff[req.body?.name];
  if (!user || user.password !== req.body?.password) return res.status(401).json({ error: 'Wrong name or password' });
  start(res, { name: req.body.name, full: !user.needsCode });
  res.json({ next: user.needsCode ? 'code' : 'done' });
});

app.post('/login/code', (req, res) => {
  const sid = sidFrom(req);
  const session = sessions.get(sid);
  if (!session) return res.status(401).json({ error: 'Sign in first' });
  if (req.body?.code !== staff[session.name].code) return res.status(401).json({ error: 'Wrong code' });
  sessions.delete(sid);
  start(res, { name: session.name, full: true });
  res.json({ next: 'done' });
});

app.get('/addresses', (req, res) => {
  if (!sessions.get(sidFrom(req))?.full) return res.status(401).json({ error: 'Sign in first' });
  res.json(['4 Mill Lane', '18 Harbour Road']);
});

app.listen(3000);
== wrong server.js | upgrading the same session id in place
import express from 'express';
import { randomBytes } from 'node:crypto';
import { sessions, sidFrom, staff } from './data.js';

const app = express();
app.use(express.json());

function start(res, data) {
  const sid = randomBytes(32).toString('hex');
  sessions.set(sid, data);
  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });
}

app.post('/login', (req, res) => {
  const user = staff[req.body?.name];
  if (!user || user.password !== req.body?.password) return res.status(401).json({ error: 'Wrong name or password' });
  start(res, { name: req.body.name, full: !user.needsCode });
  res.json({ next: user.needsCode ? 'code' : 'done' });
});

app.post('/login/code', (req, res) => {
  const session = sessions.get(sidFrom(req));
  if (!session) return res.status(401).json({ error: 'Sign in first' });
  if (req.body?.code !== staff[session.name].code) return res.status(401).json({ error: 'Wrong code' });
  session.full = true;
  res.json({ next: 'done' });
});

app.get('/addresses', (req, res) => {
  if (!sessions.get(sidFrom(req))?.full) return res.status(401).json({ error: 'Sign in first' });
  res.json(['4 Mill Lane', '18 Harbour Road']);
});

app.listen(3000);
== tests
const priya = { name: 'priya', password: 'walnut-bridge-morning' };
const sidOf = (r) => /^sid=([^;]*)/.exec(r.cookies[0] ?? '')?.[1];

test('the password alone does not open the addresses', async () => {
  await api.post('/login', priya);
  expect((await api.get('/addresses')).status).toBe(401);
});
test('password then code does', async () => {
  await api.post('/login', priya);
  expect((await api.post('/login/code', { code: '246810' })).status).toBe(200);
  expect((await api.get('/addresses')).status).toBe(200);
});
test('a wrong code opens nothing', async () => {
  await api.post('/login', priya);
  await api.post('/login/code', { code: '000000' });
  expect((await api.get('/addresses')).status).toBe(401);
});
test('passing the code gives a new id and ends the old one', async () => {
  const half = sidOf(await api.post('/login', priya));
  const full = sidOf(await api.post('/login/code', { code: '246810' }));
  expect(full).toBeTruthy();
  expect(full).not.toBe(half);
  expect(load('data.js').sessions.has(half)).toBe(false);
});
test('staff without a second step still get in', async () => {
  await api.post('/login', { name: 'owen', password: 'silver-meadow-ticket' });
  expect((await api.get('/addresses')).status).toBe(200);
});
== hint
Store a flag such as `full` in the session. Which routes should insist on it?
== hint
After a correct code: `sessions.delete(sid)`, then `start(res, { name, full: true })`.
== why
The session's rights grew, so it gets a new id, as at any sign-in.
@end

## Some second factors can be phished

**Phishing** is a fake page that asks for your details. If it asks for your six digits, you read them off your phone and type them in, and the fake page passes them to the real site within the 30 seconds. Nothing about a typed code says where it was meant to go.

Codes by SMS have that weakness and more: the number can be moved to someone else's SIM card. NIST, the US standards body, marks codes sent over the phone network as **restricted**. It doesn't allow email at all for sending sign-in codes. Apps that ask "Was this you?" with one Approve button train people to tap it, so an attacker with the password can send requests until one is approved.

## Passkeys

A **passkey** is a pair of keys made by your device for one site. The **private key** signs and stays with you (on the device, or synced between your devices). The **public key** can only check signatures, and that's all the server stores. The standard behind it is called **WebAuthn**.

@walk text A passkey sign-in, message by message
== step
| row Server: challenge c9f2 issued
Priya asks to sign in. The server makes a random **challenge**, remembers it and sends it.
== step
| row Browser: c9f2 for toolshed.example
The browser hands it to the device. The browser, not the page, writes down which **origin** is asking.
== step
| row Device: finds the key for toolshed.example
The device looks for a key made for this site's name, the **relying party id**. A page on `too1shed.example` gets no key.
== step
| row Device: asks for touch, finger or PIN
Priya touches the sensor. This unlocks the private key locally. The fingerprint never leaves the device.
== step
| ask: What travels back to the server? :: A signature over the challenge, origin and site facts | Priya's fingerprint | The private key
| row Browser: signature, origin, flags
The device signs the data. The signature goes back with the facts it covers.
== step
| row Server: c9f2 used up
The server checks each fact and verifies the signature with the stored public key.
@end

@rule What the server checks
1. The response type is `webauthn.get`, meaning a sign-in.
2. The challenge is one **you** issued and hasn't been used.
3. The origin is exactly yours.
4. The hash of the relying party id is that of your site name.
5. The **user present** flag is set: a person touched something. (A second flag says they were also verified, by finger or PIN. Require it if the passkey is the only factor.)
6. The signature verifies with the public key on file.
@end

@why Why the browser names the site
A person can't reliably check an address. `toolshed.example` and `too1shed.example` look alike on a small screen, late in the day. Software compares every character, so WebAuthn has the browser record the origin and the device pick the key by site name. A look-alike page receives nothing it can use on the real site, however convinced the person is. The cost: passkeys are tied to your domain name, and a person who loses every device needs another way back.
@end

@code js Check a sign-in response
The signature maths is done for you: `signatureIsValid(response)` says whether it matches. Return `true` only if all the checks pass. `issued` is a `Set` of challenges waiting to be answered. A challenge that's accepted must be removed from it.
== starter
function checkSignIn(response, issued, signatureIsValid) {
  return signatureIsValid(response);
}
== solution
function checkSignIn(response, issued, signatureIsValid) {
  if (response.type !== 'webauthn.get') return false;
  if (!issued.has(response.challenge)) return false;
  if (response.origin !== 'https://toolshed.example') return false;
  if (response.rpId !== 'toolshed.example' || !response.userPresent) return false;
  if (!signatureIsValid(response)) return false;
  issued.delete(response.challenge);
  return true;
}
== tests
const good = { type: 'webauthn.get', challenge: 'c9f2', origin: 'https://toolshed.example', rpId: 'toolshed.example', userPresent: true };
const yes = () => true;
const run = (change, sig = yes) => checkSignIn({ ...good, ...change }, new Set(['c9f2']), sig);

check("a good response", run({}), true);
check("a registration response is not a sign-in", run({ type: 'webauthn.create' }), false);
check("a challenge you never issued", run({ challenge: 'zzzz' }), false);
check("a look-alike origin", run({ origin: 'https://too1shed.example' }), false);
check("an origin that only starts like yours", run({ origin: 'https://toolshed.example.net' }), false);
check("another site name", run({ rpId: 'example.net' }), false);
check("nobody touched anything", run({ userPresent: false }), false);
check("a bad signature", run({}, () => false), false);
const issued = new Set(['c9f2']);
checkSignIn(good, issued, yes);
check("the same response a second time", checkSignIn(good, issued, yes), false);
const kept = new Set(['c9f2']);
checkSignIn(good, kept, () => false);
check("a failed attempt leaves the challenge usable", kept.has('c9f2'), true);
== wrong
function checkSignIn(response, issued, signatureIsValid) {
  return response.type === 'webauthn.get' && issued.has(response.challenge) &&
    response.origin.startsWith('https://toolshed.example') &&
    response.rpId === 'toolshed.example' && response.userPresent && signatureIsValid(response);
}
== hint
One `if` with `return false` for each line of the rule. Compare the origin with `!==`.
== hint
`issued.has(x)` asks whether it's there, `issued.delete(x)` uses it up. Delete only after everything else passed.
== why
A real response carries the relying party id as a hash inside a block of bytes, and libraries unpack that for you. Use one. The decisions they need from you are these: which origin, which site name, which challenge.
@end

@sort Can a fake sign-in page relay it to the real site?
== buckets
It can be phished
It resists phishing
== items
1 A six digit code from an authenticator app | You can type it anywhere, and it works for whoever sends it to the real site in time.
1 A code sent by text message | The same, with the added risk of the number being taken over.
1 A single-use recovery code | It's typed by hand too. That's why these are for emergencies.
2 A passkey | The key is picked by site name and the origin is signed.
1 A push message with an Approve button | The fake page starts the real sign-in, and you approve it.
2 A hardware security key used with WebAuthn | The same protocol as a passkey, so the same binding.
== why
The dividing line is whether software ties the proof to the site. If a person carries the proof across, they can carry it to the wrong place.
@end

## The way back in

Phones get lost. Whatever lets someone recover is another door into the account, and it's as strong as its weakest version. "Email us and we'll switch it off" undoes every passkey you ever set up.

Give **recovery codes** at setup: a handful of random single-use values, stored **hashed** like passwords. Adding, removing or replacing a factor needs a fresh sign-in with an existing one, and the owner is told afterwards, so a change they didn't make doesn't stay quiet.

@quiz Priya has lost her phone and has no recovery codes. Which way back is sound?
- She emails the desk, and whoever reads it switches the second factor off | Anyone who can send mail in her name, or who has taken her mailbox, now gets past the factor.
- She answers two questions about her account, such as the date she joined | Those facts can be found out or guessed. The second step becomes two more things to know.
+ A manager confirms who she is in person, resets the factor, and Priya and the managers are notified | Right. It takes a proof that's hard to fake, and it leaves a trace people will see. It's slow, which is the price of having no codes.
- A link to her email address turns the factor off at once | Then her mailbox alone is enough, so the account has one factor.
@end

@spot js Priya's open laptop is enough to remove her second factor. Which line is to blame?
== code
app.post('/factors/remove', requireSession, async (req, res) => { //!!
  const member = req.session.member;  ~~ Identity comes from the session, which is right.
  await factors.remove(member.id, req.body.factorId);  ~~ Removing only from this member's own factors is right.
  await mail.send(member.email, 'A sign-in factor was removed');  ~~ Telling the owner is what you want.
  await log.write('factor removed', member.id);  ~~ A record with no secrets in it helps later.
  res.status(204).end();
});
== why
A live session proves someone signed in some time ago, not who's at the keyboard now. The route asks only for a session. It should also demand a recent re-authentication with one of the existing factors, for example a `requireRecentProof` step beside `requireSession`.
@end

@ask
? Does the server ever see my fingerprint?
No. Your device checks it and then uses the private key. The server gets a flag saying a user was verified, and a signature.
? Is a password plus a TOTP code still worth having if it can be phished?
Yes. It stops reused and leaked passwords from being enough, which is very common. Offer passkeys as the stronger choice and require them for the riskiest accounts.
? Should recovery codes be hashed with a slow hash?
They're random, so guessing is far harder than for passwords. NIST draws the line at 112 bits: codes that long can use a fast hash, and shorter ones need a salted, slow password hash. Either way, limit wrong tries.
@end

@card What makes sign-in multi-factor? :: Two different kinds of proof: know, have, are. Two passwords are one kind.
@card What are the two rules for checking a TOTP code, besides the maths? :: Never accept a used time step, and limit wrong tries.
@card Why does a passkey resist phishing? :: The browser records the origin and the key only works for its own site, so no person has to judge the address.
@card What does a change of sign-in factors require? :: A fresh authentication with an existing factor, and a notice to the owner.
