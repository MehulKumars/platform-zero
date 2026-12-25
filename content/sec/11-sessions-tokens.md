---
title: Sessions and tokens
goal: Manage a session's whole life and verify a signed token properly.
min: 30
needs: api/express, sql/select
---
Amara signs in to Toolshed, the neighbourhood tool library, on a shared computer at the community hall. Later she clicks "Sign out". The code behind the button is short.

@quiz The sign-out route runs `res.clearCookie('sid')` and nothing else. Someone had copied the `sid` value before she clicked. What can they do now?
- Nothing, because the cookie has been cleared | It was cleared in **her browser**. The copy is a piece of text somewhere else, and the server never heard that it should stop accepting it.
+ Carry on as Amara until the server stops accepting that value | Right. Only the server can end a session, by deleting or marking its own record of it.
- Nothing, because `HttpOnly` cookies can't be copied | `HttpOnly` stops page scripts from reading the cookie. A person at an unlocked computer can still read it in the developer tools.
@end

After sign-in, the browser doesn't send the password again. It sends a **session id**: a value the server made up, stored, and linked to one member. Whoever presents that value is treated as that member, so everything here is about who can get it and how long it stays good.

## A session id nobody can guess or plant

The id has to be impossible to guess. **Entropy** measures that: a value with 64 bits of entropy was picked evenly from 2 to the power of 64 possibilities. Member numbers, timestamps and `Math.random()` don't qualify, because each can be predicted or narrowed down. `randomBytes` from `node:crypto` is made for secrets.

@rule A session from start to end
1. **Make** the id with a cryptographically secure random generator, with at least 64 bits of entropy. Use 128 or more: `randomBytes(32)` gives 256.
2. **Store** on the server who it belongs to and when it ends.
3. **Send** it in a cookie with `HttpOnly`, `Secure` and `SameSite`. Never in a URL, never in a log.
4. **Replace** it at sign-in and at every change of rights, and destroy the old one.
5. **Expire** it on the server: an idle limit and a total limit.
6. **Revoke** it on sign-out, password change and password reset.
@end

Rule 4 is the one people find odd. Why throw away a perfectly random id? Because a random id is only private if nobody else had it first. Follow what happens when an attacker manages to put an id of their choice into Bo's browser before Bo signs in (through a sibling subdomain that can set cookies, say). This is called **session fixation**.

@walk text The planted id, with and without a fresh one
== step
| row Attacker knows: X1
| row Sessions: X1 is nobody
The attacker visits Toolshed and receives an id, X1. Nobody is signed in on it yet.
== step
| row Bo's cookie: X1
The attacker gets X1 into Bo's browser. To Bo, nothing looks different.
== step
| row Sessions: X1 is Bo
| ask: Bo signs in, and the server keeps the id he arrived with. Who is signed in when the attacker sends X1? :: Bo | Nobody | The attacker, under their own name
**Without a new id:** the server attaches Bo to X1. The attacker already has X1, so they're now Bo too. They never learned his password.
== step
| row Sessions: X1 deleted | Q7 is Bo
| row Bo's cookie: Q7
**With a new id:** at sign-in the server deletes X1, makes Q7 and sends Q7 to Bo only.
== step
The attacker sends X1 and gets `401`. The one value they know is worth nothing, because it never became a signed-in session.
@end

"Change of rights" covers more than the first sign-in: entering a password again for a staff area, or being made staff while signed in. Each time, the old id stops and a new one starts.

@web api A new id at every sign-in
The server talks to its database with `db.prepare(sql)`: `.get` returns one row and `.run` makes a change, with your values filling the `?` marks. `/login` adopts whatever `sid` the caller arrives with. Change it so that every successful sign-in creates a new random id (32 bytes, as hex) and deletes the session the caller arrived with, if there was one. A wrong password must change nothing.
== file server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkPassword, sidFrom } from './helpers.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const member = checkPassword(req.body?.name, req.body?.password);
  if (!member) return res.status(401).json({ error: 'Wrong name or password' });

  const sid = sidFrom(req) ?? randomBytes(32).toString('hex');
  db.prepare('insert or replace into sessions (id, member_id) values (?, ?)').run(sid, member.id);

  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });
  res.json({ name: member.name });
});

app.get('/me', (req, res) => {
  const row = db.prepare(
    'select members.name from sessions join members on members.id = sessions.member_id where sessions.id = ?'
  ).get(sidFrom(req) ?? null);
  if (!row) return res.status(401).json({ error: 'Sign in first' });
  res.json(row);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table members (id integer primary key, name text unique not null);
  create table sessions (id text primary key, member_id integer not null);
  insert into members values (1, 'amara'), (2, 'bo');
`);
== lock helpers.js
import { db } from './db.js';

// A stand-in for real password checking, which has its own lesson.
const passwords = { amara: 'copper-kettle-orchard', bo: 'lantern-pebble-violin' };

export function checkPassword(name, password) {
  if (!password || passwords[name] !== password) return undefined;
  return db.prepare('select id, name from members where name = ?').get(name);
}

export function sidFrom(req) {
  return /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
}
== solve server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkPassword, sidFrom } from './helpers.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const member = checkPassword(req.body?.name, req.body?.password);
  if (!member) return res.status(401).json({ error: 'Wrong name or password' });

  db.prepare('delete from sessions where id = ?').run(sidFrom(req) ?? null);
  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id, member_id) values (?, ?)').run(sid, member.id);

  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });
  res.json({ name: member.name });
});

app.get('/me', (req, res) => {
  const row = db.prepare(
    'select members.name from sessions join members on members.id = sessions.member_id where sessions.id = ?'
  ).get(sidFrom(req) ?? null);
  if (!row) return res.status(401).json({ error: 'Sign in first' });
  res.json(row);
});

app.listen(3000);
== wrong server.js | a new id, but the old session stays alive
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { checkPassword, sidFrom } from './helpers.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const member = checkPassword(req.body?.name, req.body?.password);
  if (!member) return res.status(401).json({ error: 'Wrong name or password' });

  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (id, member_id) values (?, ?)').run(sid, member.id);

  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });
  res.json({ name: member.name });
});

app.get('/me', (req, res) => {
  const row = db.prepare(
    'select members.name from sessions join members on members.id = sessions.member_id where sessions.id = ?'
  ).get(sidFrom(req) ?? null);
  if (!row) return res.status(401).json({ error: 'Sign in first' });
  res.json(row);
});

app.listen(3000);
== tests
const amara = { name: 'amara', password: 'copper-kettle-orchard' };
const sidOf = (r) => /^sid=([^;]*)/.exec(r.cookies[0] ?? '')?.[1];
const ids = () => db('select id from sessions').map((row) => row.id);

test('signing in still works', async () => {
  await api.post('/login', amara);
  expect((await api.get('/me')).data.name).toBe('amara');
});
test('an id the caller brought is never signed in', async () => {
  const r = await api.post('/login', amara, { cookie: 'sid=planted-by-someone-else' });
  expect(sidOf(r)).not.toBe('planted-by-someone-else');
  expect(ids()).not.toContain('planted-by-someone-else');
});
test('signing in again ends the earlier session', async () => {
  const first = sidOf(await api.post('/login', amara));
  const second = sidOf(await api.post('/login', amara));
  expect(second).not.toBe(first);
  expect(ids()).toEqual([second]);
});
test('the id is long and random', async () => {
  expect(sidOf(await api.post('/login', amara))).toMatch(/^[0-9a-f]{64}$/);
});
test('a wrong password leaves the session alone', async () => {
  await api.post('/login', amara);
  await api.post('/login', { name: 'amara', password: 'guess' });
  expect((await api.get('/me')).status).toBe(200);
});
== hint
`sidFrom(req)` is the id the caller arrived with. It should be used to delete, never to create.
== hint
After the password check: delete `where id = ?` with the old id (or `null`), then insert a row with a fresh `randomBytes(32).toString('hex')`.
== why
The delete sits after the password check, so a stranger's failed attempt can't sign anyone out. Frameworks often call this step "regenerate the session", and many don't do it unless you ask.
@end

## Two clocks

A session that never ends turns one copied cookie into permanent access. So the server keeps two limits. The **idle timeout** ends a session nobody has used for a while. The **absolute timeout** ends it a fixed time after sign-in, however busy it is.

You need both. A thief who sends one request every few minutes keeps an idle timer happy for ever, and only the total limit stops them. A cookie's `Max-Age` asks the browser to forget, which a copy ignores, so these checks belong in your table.

@web api Idle for 30 minutes, 8 hours at most
`findSession` must return `undefined` when more than 30 minutes have passed since `last_seen`, or more than 8 hours since `created_at`. A live session has `last_seen` moved to now. A dead one is deleted. Take the time from `clock.now()`, which the checks can move forward.
== file sessions.js
import { db } from './db.js';
import { clock } from './clock.js';

const IDLE = 30 * 60 * 1000;
const TOTAL = 8 * 60 * 60 * 1000;

export function findSession(id) {
  const session = db.prepare('select * from sessions where id = ?').get(id ?? null);
  if (!session) return undefined;
  // check the two limits, then record that it was used
  return session;
}
== lock server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { clock } from './clock.js';
import { findSession } from './sessions.js';

const app = express();

// Signing in is shortened here: this route is about the timers.
app.post('/login', (req, res) => {
  const sid = randomBytes(32).toString('hex');
  db.prepare('insert into sessions values (?, 1, ?, ?)').run(sid, clock.now(), clock.now());
  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });
  res.json({ ok: true });
});

app.get('/loans', (req, res) => {
  const sid = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  if (!findSession(sid)) return res.status(401).json({ error: 'Sign in again' });
  res.json(['cordless drill', 'hedge trimmer']);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table sessions (id text primary key, member_id integer, created_at integer, last_seen integer)');
== lock clock.js
let skew = 0;
export const clock = {
  now: () => Date.now() + skew,
  advance: (minutes) => {
    skew += minutes * 60 * 1000;
  },
};
== solve sessions.js
import { db } from './db.js';
import { clock } from './clock.js';

const IDLE = 30 * 60 * 1000;
const TOTAL = 8 * 60 * 60 * 1000;

export function findSession(id) {
  const session = db.prepare('select * from sessions where id = ?').get(id ?? null);
  if (!session) return undefined;
  const now = clock.now();
  if (now - session.last_seen > IDLE || now - session.created_at > TOTAL) {
    db.prepare('delete from sessions where id = ?').run(session.id);
    return undefined;
  }
  db.prepare('update sessions set last_seen = ? where id = ?').run(now, session.id);
  return session;
}
== wrong sessions.js | only an idle limit, so a busy session never ends
import { db } from './db.js';
import { clock } from './clock.js';

const IDLE = 30 * 60 * 1000;

export function findSession(id) {
  const session = db.prepare('select * from sessions where id = ?').get(id ?? null);
  if (!session) return undefined;
  const now = clock.now();
  if (now - session.last_seen > IDLE) {
    db.prepare('delete from sessions where id = ?').run(session.id);
    return undefined;
  }
  db.prepare('update sessions set last_seen = ? where id = ?').run(now, session.id);
  return session;
}
== wrong sessions.js | marking the session as used before checking how long it sat unused
import { db } from './db.js';
import { clock } from './clock.js';

const IDLE = 30 * 60 * 1000;
const TOTAL = 8 * 60 * 60 * 1000;

export function findSession(id) {
  const now = clock.now();
  db.prepare('update sessions set last_seen = ? where id = ?').run(now, id ?? null);
  const session = db.prepare('select * from sessions where id = ?').get(id ?? null);
  if (!session) return undefined;
  if (now - session.last_seen > IDLE || now - session.created_at > TOTAL) return undefined;
  return session;
}
== tests
const later = (minutes) => load('clock.js').clock.advance(minutes);
const status = async () => (await api.get('/loans')).status;

test('use every 20 minutes keeps you signed in', async () => {
  await api.post('/login');
  for (let i = 0; i < 4; i++) {
    later(20);
    expect(await status()).toBe(200);
  }
});
test('31 quiet minutes ends the session', async () => {
  await api.post('/login');
  later(31);
  expect(await status()).toBe(401);
});
test('after 8 hours it ends, however busy', async () => {
  await api.post('/login');
  for (let i = 0; i < 24; i++) {
    later(20);
    await status();
  }
  later(20);
  expect(await status()).toBe(401);
});
test('a dead session is removed from the table', async () => {
  await api.post('/login');
  later(31);
  await status();
  expect(db('select count(*) as n from sessions')[0].n).toBe(0);
});
== hint
Work out `now` once. Compare `now - session.last_seen` with `IDLE` and `now - session.created_at` with `TOTAL`.
== hint
The order matters. Check the old `last_seen` first, and only then write the new one.
== why
The right limits depend on what's at stake. OWASP gives 15 to 30 minutes idle as common for low risk applications and a few minutes for high value ones. A tool library can be kinder than a bank, as long as somebody chose the numbers.
@end

Revoking is rule 6. Sign-out deletes this session's row. A password change or reset deletes **all** of that member's rows, because the usual reason to change a password is that someone else may be signed in.

Where the id travels matters as much. A cookie with `HttpOnly` is better than `localStorage`, which any script on your page can read. A URL ends up in history, server logs and shared screenshots.

@spot js Which line hands sessions to anyone who can read the logs?
== code
app.get('/loans', (req, res) => {
  const sid = readCookie(req, 'sid');  ~~ Reading the id from the cookie is how it should arrive.
  const session = findSession(sid);  ~~ The lookup happens on the server, with its own expiry checks.
  console.log('loans requested', { sid, path: req.path }); //!!
  if (!session) return res.status(401).json({ error: 'Sign in again' });  ~~ Refusing without a live session is right.
  console.log('member', session.member_id, 'listed their loans');  ~~ A member number identifies who acted without letting anyone become them.
  res.json(loansOf(session.member_id));
});
== why
The log now holds live session ids. Logs are copied to other services and read by more people than the database is. Log the member id, or a hash of the session id if you need to tie lines together.
@end

## Signed tokens

A **JWT** (JSON Web Token) is three pieces of text joined by dots: `header.payload.signature`. The header says how it was signed, the payload holds **claims** such as who it's about, and both are only base64url encoded, a way of writing bytes as letters. Anyone holding the token can read them.

The signature is what a server can trust. With the algorithm called HS256 it's an HMAC: a fingerprint of the first two parts that can only be made with a secret key. Change one character of the payload and the signature no longer matches.

@why Why anyone gives up the lookup
With a session, every request costs a look in a table that all your servers must reach. A signed token carries its own facts, so a second service can check it with a key and no database. The price is that a token stays good until it expires. To withdraw one early you need a list of withdrawn tokens, which is the lookup you were avoiding. So access tokens are kept short, often minutes. A JWT isn't safer than a session. It solves a different problem.
@end

@quiz Toolshed is one server with one database. Which of these are good reasons to use a signed token somewhere? Choose all that fit.
+ A separate label-printing service must check who's asking, and can't reach the database | It can verify the signature itself. This is the problem tokens solve.
- The members' website should be more secure | A JWT in place of a session adds rules you can get wrong and takes away instant sign-out.
+ A link in an email should let someone confirm a booking within ten minutes | A signed, short-lived value works without storing anything. If it must work only once, you still need a record.
- A staff member who is dismissed must lose access immediately | That's the case tokens handle badly. A session row can be deleted now.
@end

Verifying means more than checking the signature. A token made by you for another purpose also has a good signature.

@rule Checking a token, in order
1. It has exactly three parts.
2. The header's `alg` is on a list **you** chose. Never `none`, and never "whatever the token says".
3. The signature matches, computed with your key and compared with `timingSafeEqual`, which takes the same time however much of it matches, so timing gives nothing away.
4. `iss`, the issuer, is who you expect.
5. `aud`, the audience, is your service.
6. `exp`, the expiry in seconds, exists and is in the future.
7. The type is the one this route wants, so a refresh token can't be used as an access token.

Fail any one and the answer is no. The key must be long and random, not a password.
@end

@walk json One token at the loans API
The API expects issuer `toolshed`, audience `loans-api` and type `access`. The time is 1000.
== code
{ "alg": "HS256", "typ": "JWT" }
{ "iss": "toolshed",
  "aud": "label-printer",
  "sub": "member-7",
  "use": "access",
  "exp": 1600 }
== step 1
| alg = HS256, on the list
Three parts arrived. The header names HS256, which is on the API's list of one.
== step 1 2
| signature = matches
The API computes the HMAC of the first two parts with its own key. It matches, so these claims were written by someone holding the key.
== step 2
| iss = toolshed, expected
The issuer is `toolshed`, as expected.
== step 3
| ask: The signature and issuer are right. What happens now? :: Refused, the audience is another service | Accepted, the signature was right | Accepted, but logged
| aud = label-printer, refused
The audience is `label-printer`. This token was made for the label service, which must not be able to borrow tools with it. Refused.
@end

@web api Verify, don't decode
`verify(token, now)` in `verify.js` only decodes. Make it return the payload for a good HS256 access token and `null` for everything else, without ever throwing. The claim `use` holds the type. `now` is in seconds.
== file verify.js
import { createHmac, timingSafeEqual } from 'node:crypto';
import { KEY } from './key.js';

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString());

export function verify(token, now) {
  const [header, payload, signature] = token.split('.');
  return decode(payload);
}
== lock key.js
// In a real app this comes from a secret store, not from the code.
export const KEY = 'pRr4Zk0qV9mHf2cYb7sLx1TnWd6eJuAo';
== lock mint.js
import { createHmac } from 'node:crypto';
import { KEY } from './key.js';

const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

export function mint(claims = {}, header = {}) {
  const head = part({ alg: 'HS256', typ: 'JWT', ...header });
  const body = part({ iss: 'toolshed', aud: 'loans-api', use: 'access', sub: 'member-7', exp: 1600, ...claims });
  const signature = createHmac('sha256', KEY).update(`${head}.${body}`).digest('base64url');
  return `${head}.${body}.${signature}`;
}
== lock server.js
import express from 'express';
import { verify } from './verify.js';
import { mint } from './mint.js';

const app = express();

app.get('/token', (req, res) => {
  res.json({ token: mint({ exp: Math.floor(Date.now() / 1000) + 300 }) });
});

app.get('/loans', (req, res) => {
  const claims = verify((req.headers.authorization ?? '').replace('Bearer ', ''), Math.floor(Date.now() / 1000));
  if (!claims) return res.status(401).json({ error: 'Not accepted' });
  res.json({ member: claims.sub });
});

app.listen(3000);
== solve verify.js
import { createHmac, timingSafeEqual } from 'node:crypto';
import { KEY } from './key.js';

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString());

export function verify(token, now) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    if (decode(header).alg !== 'HS256') return null;
    const expected = createHmac('sha256', KEY).update(`${header}.${payload}`).digest();
    const given = Buffer.from(signature, 'base64url');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    const claims = decode(payload);
    if (claims.iss !== 'toolshed' || claims.aud !== 'loans-api' || claims.use !== 'access') return null;
    if (typeof claims.exp !== 'number' || claims.exp <= now) return null;
    return claims;
  } catch {
    return null;
  }
}
== wrong verify.js | checking the signature and believing every claim
import { createHmac, timingSafeEqual } from 'node:crypto';
import { KEY } from './key.js';

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString());

export function verify(token, now) {
  try {
    const [header, payload, signature] = token.split('.');
    const expected = createHmac('sha256', KEY).update(`${header}.${payload}`).digest();
    const given = Buffer.from(signature, 'base64url');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    return decode(payload);
  } catch {
    return null;
  }
}
== wrong verify.js | letting the token decide whether it needs a signature
import { createHmac, timingSafeEqual } from 'node:crypto';
import { KEY } from './key.js';

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString());

export function verify(token, now) {
  try {
    const [header, payload, signature] = token.split('.');
    if (decode(header).alg !== 'none') {
      const expected = createHmac('sha256', KEY).update(`${header}.${payload}`).digest();
      const given = Buffer.from(signature, 'base64url');
      if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    }
    const claims = decode(payload);
    if (claims.iss !== 'toolshed' || claims.aud !== 'loans-api' || claims.use !== 'access') return null;
    if (typeof claims.exp !== 'number' || claims.exp <= now) return null;
    return claims;
  } catch {
    return null;
  }
}
== tests
const check = (token) => load('verify.js').verify(token, 1000);
const mint = (claims, header) => load('mint.js').mint(claims, header);

test('a good token is accepted', () => {
  expect(check(mint())).toMatchObject({ sub: 'member-7' });
});
test('a changed payload is refused', () => {
  const [head, , signature] = mint().split('.');
  const [, other] = mint({ sub: 'member-1' }).split('.');
  expect(check(`${head}.${other}.${signature}`)).toBeNull();
});
test('an unsigned token that says alg none is refused', () => {
  const [head, body] = mint({}, { alg: 'none' }).split('.');
  expect(check(`${head}.${body}.`)).toBeNull();
});
test('a header naming another algorithm is refused', () => {
  expect(check(mint({}, { alg: 'HS512' }))).toBeNull();
});
test('an expired token, or one with no expiry, is refused', () => {
  expect(check(mint({ exp: 999 }))).toBeNull();
  expect(check(mint({ exp: undefined }))).toBeNull();
});
test('another issuer is refused', () => {
  expect(check(mint({ iss: 'someone-else' }))).toBeNull();
});
test('a token for another service is refused', () => {
  expect(check(mint({ aud: 'label-printer' }))).toBeNull();
});
test('a refresh token is refused here', () => {
  expect(check(mint({ use: 'refresh' }))).toBeNull();
});
test('nonsense is refused without crashing', () => {
  expect(check('')).toBeNull();
  expect(check('a.b')).toBeNull();
  expect(check('a.b.c')).toBeNull();
});
== hint
Follow the seven checks in the rule, returning `null` at the first failure. Wrap it all in `try` and `catch`, since decoding rubbish throws.
== hint
The expected signature is `createHmac('sha256', KEY).update(header + '.' + payload).digest()`. Compare bytes with `timingSafeEqual`, after checking the lengths match.
== why
At work, use a maintained JWT library and pass it the algorithm list, issuer and audience. Writing it once shows you which of those a bare "verify" call might skip.
@end

## Staying signed in with short tokens

Phone apps often get a short access token plus a long-lived **refresh token**, which is exchanged for new tokens. The refresh token is stored on the server, so it can be revoked.

With **rotation**, each refresh token works once and returns its replacement. All the tokens descended from one sign-in form a **family**. If a used token shows up again, two parties are holding copies, and the server can't tell which is the thief. So it ends the whole family and both must sign in.

@web api Rotate, detect reuse, sign out everywhere
`/refresh` exchanges a refresh token. Make it work once per token: mark it used and issue the next one in the same family. A used token coming back deletes every token in its family. `revokeMember(memberId)` deletes all of a member's tokens, for "sign out everywhere" and password changes.
== file tokens.js
import { randomBytes } from 'node:crypto';
import { db } from './db.js';

const newValue = () => randomBytes(32).toString('hex');

export function startFamily(memberId) {
  const token = newValue();
  db.prepare('insert into refresh (token, member_id, family) values (?, ?, ?)').run(token, memberId, newValue());
  return token;
}

// Return the next token, or null to refuse.
export function rotate(token) {
  const row = db.prepare('select * from refresh where token = ?').get(token ?? null);
  if (!row) return null;
  return token;
}

export function revokeMember(memberId) {}
== lock server.js
import express from 'express';
import { startFamily, rotate } from './tokens.js';

const app = express();
app.use(express.json());

// Password checking is left out: the body names the member.
app.post('/login', (req, res) => res.json({ refresh: startFamily(req.body.memberId) }));

app.post('/refresh', (req, res) => {
  const next = rotate(req.body?.refresh);
  if (!next) return res.status(401).json({ error: 'Sign in again' });
  res.json({ refresh: next });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table refresh (
    token text primary key,
    member_id integer not null,
    family text not null,
    used integer not null default 0
  )
`);
== solve tokens.js
import { randomBytes } from 'node:crypto';
import { db } from './db.js';

const newValue = () => randomBytes(32).toString('hex');

export function startFamily(memberId) {
  const token = newValue();
  db.prepare('insert into refresh (token, member_id, family) values (?, ?, ?)').run(token, memberId, newValue());
  return token;
}

export function rotate(token) {
  const row = db.prepare('select * from refresh where token = ?').get(token ?? null);
  if (!row) return null;
  if (row.used) {
    db.prepare('delete from refresh where family = ?').run(row.family);
    return null;
  }
  db.prepare('update refresh set used = 1 where token = ?').run(token);
  const next = newValue();
  db.prepare('insert into refresh (token, member_id, family) values (?, ?, ?)').run(next, row.member_id, row.family);
  return next;
}

export function revokeMember(memberId) {
  db.prepare('delete from refresh where member_id = ?').run(memberId);
}
== wrong tokens.js | deleting used tokens, so a second use looks like any unknown value
import { randomBytes } from 'node:crypto';
import { db } from './db.js';

const newValue = () => randomBytes(32).toString('hex');

export function startFamily(memberId) {
  const token = newValue();
  db.prepare('insert into refresh (token, member_id, family) values (?, ?, ?)').run(token, memberId, newValue());
  return token;
}

export function rotate(token) {
  const row = db.prepare('select * from refresh where token = ?').get(token ?? null);
  if (!row) return null;
  db.prepare('delete from refresh where token = ?').run(token);
  const next = newValue();
  db.prepare('insert into refresh (token, member_id, family) values (?, ?, ?)').run(next, row.member_id, row.family);
  return next;
}

export function revokeMember(memberId) {
  db.prepare('delete from refresh where member_id = ?').run(memberId);
}
== wrong tokens.js | on reuse, signing the member out of every device
import { randomBytes } from 'node:crypto';
import { db } from './db.js';

const newValue = () => randomBytes(32).toString('hex');

export function startFamily(memberId) {
  const token = newValue();
  db.prepare('insert into refresh (token, member_id, family) values (?, ?, ?)').run(token, memberId, newValue());
  return token;
}

export function rotate(token) {
  const row = db.prepare('select * from refresh where token = ?').get(token ?? null);
  if (!row) return null;
  if (row.used) {
    revokeMember(row.member_id);
    return null;
  }
  db.prepare('update refresh set used = 1 where token = ?').run(token);
  const next = newValue();
  db.prepare('insert into refresh (token, member_id, family) values (?, ?, ?)').run(next, row.member_id, row.family);
  return next;
}

export function revokeMember(memberId) {
  db.prepare('delete from refresh where member_id = ?').run(memberId);
}
== tests
const login = async (memberId = 1) => (await api.post('/login', { memberId })).data.refresh;
const refresh = (token) => api.post('/refresh', { refresh: token });

test('a refresh token is exchanged for a new one', async () => {
  const first = await login();
  const r = await refresh(first);
  expect(r.status).toBe(200);
  expect(r.data.refresh).not.toBe(first);
  expect((await refresh(r.data.refresh)).status).toBe(200);
});
test('a used token is refused', async () => {
  const first = await login();
  await refresh(first);
  expect((await refresh(first)).status).toBe(401);
});
test('reusing a token also ends its newest descendant', async () => {
  const first = await login();
  const second = (await refresh(first)).data.refresh;
  await refresh(first);
  expect((await refresh(second)).status).toBe(401);
});
test('a separate sign-in on another device survives that', async () => {
  const phone = await login();
  const laptop = await login();
  await refresh(phone);
  await refresh(phone);
  expect((await refresh(laptop)).status).toBe(200);
});
test('revoking a member ends all their families and nobody else\'s', async () => {
  const phone = await login(1);
  const laptop = await login(1);
  const other = await login(2);
  load('tokens.js').revokeMember(1);
  expect((await refresh(phone)).status).toBe(401);
  expect((await refresh(laptop)).status).toBe(401);
  expect((await refresh(other)).status).toBe(200);
});
== hint
To notice reuse, the used row has to still be there. Mark it with `used = 1` in place of deleting it.
== hint
Three cases: no row (refuse), a used row (delete `where family = ?`, refuse), a fresh row (mark used, insert the next with the same family).
== why
Reuse detection turns a silent theft into a forced sign-in, which the real member notices. In a real app, store a hash of each refresh token, as with reset links, so a stolen table holds nothing usable.
@end

As everywhere in this course: try these weaknesses only on code you own or have written permission to test.

@deep Keys named by the token
A header can carry `kid`, a key id, or `jku`, a URL where keys are listed. Both arrive before you've verified anything, so they're ordinary untrusted input. Look `kid` up in your own list, never by pasting it into a query or a file path, and fetch key URLs only if they're on a list you wrote. Another trap: a server that accepts both RS256 (checked with a public key) and HS256 can be tricked by some libraries into using that public key, which everyone knows, as the HMAC secret. A fixed algorithm per key closes it. RFC 8725 collects these.
@end

@ask
? Sessions or JWTs for my next project?
Sessions, if one application with one database serves the users. Reach for signed tokens when something has to verify identity without asking you, and keep them short.
? Does a new password need to end the current session too?
Give the person making the change a new session and end every other one. They stay signed in, and anyone else is out.
? Is putting a JWT in a cookie allowed?
Yes. How you carry a value and what's inside it are separate choices. A cookie still needs CSRF protection, whatever it holds.
@end

@card Why issue a new session id at sign-in? :: So an id someone planted or saw before sign-in never becomes a signed-in one (session fixation).
@card Why two session timeouts? :: Idle ends forgotten sessions. Absolute ends a copied one that's being kept busy.
@card What must be checked on a JWT besides the signature? :: An algorithm from your own list, issuer, audience, expiry and the token's type.
@card What does a reused refresh token mean, and what do you do? :: Two parties hold copies. Revoke the whole family.
